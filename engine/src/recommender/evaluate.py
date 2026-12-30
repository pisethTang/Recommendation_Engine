"""Score each model on ratings that it never saw."""

from concurrent.futures import ThreadPoolExecutor

import numpy as np
import pandas as pd
from scipy.sparse import csr_matrix
from sklearn.metrics import average_precision_score, roc_auc_score, root_mean_squared_error

from recommender import content, item_based, svd
from recommender.export import DATASET
from recommender.movies import load_movies
from recommender.ratings import above_average, averages, load_ratings

PEOPLE = 50_000
PICKS = 10
NEIGHBOURS = 100
BATCH = 2_000


def split(ratings: csr_matrix, people: int = PEOPLE, seed: int = 0) -> tuple[csr_matrix, csr_matrix, csr_matrix]:
    """Split the ratings into a part to learn from, a part to choose with, and a part for the final scores.

    The last two are each about 10% of the ratings of some people, drawn at random. A choice made with the
    second part can't be scored on it too, because it was made to do well there.
    """
    random = np.random.default_rng(seed)
    everyone = ratings.shape[0]
    tested = np.zeros(everyone, dtype=bool)
    tested[random.choice(everyone, min(people, everyone), replace=False)] = True

    draw = random.random(ratings.nnz)
    hidden = np.repeat(tested, np.diff(ratings.indptr)) & (draw < 0.2)
    return only(ratings, ~hidden), only(ratings, hidden & (draw < 0.1)), only(ratings, hidden & (draw >= 0.1))


def only(ratings: csr_matrix, keep: np.ndarray) -> csr_matrix:
    """Keep some of the ratings, in a table of the same size."""
    row_starts = np.concatenate([[0], np.cumsum(keep)])[ratings.indptr]
    return csr_matrix((ratings.data[keep], ratings.indices[keep], row_starts), shape=ratings.shape)


class Exam:
    """Marks any table that scores every pair of movies, whichever model made it."""

    def __init__(self, learned: csr_matrix, hidden: csr_matrix):
        tested = (np.diff(learned.indptr) > 0) & (np.diff(hidden.indptr) > 0)
        distance = above_average(learned)
        ratings_per_movie = np.bincount(distance.indices, minlength=distance.shape[1])
        # How far above or below people's averages each movie usually lands.
        self.usual = np.asarray(distance.sum(axis=0)).ravel() / np.maximum(ratings_per_movie, 1)
        self.fans = np.bincount(distance.indices[distance.data > 0], minlength=distance.shape[1])

        self.known = distance[tested]
        self.hidden = hidden[tested]
        self.average = np.repeat(averages(learned)[tested], np.diff(self.hidden.indptr))
        self.liked = self.hidden.data > self.average
        self.pairs = favourite_pairs(only(self.known, self.known.data > 0), only(self.hidden, self.liked))

    def mark(self, scores: np.ndarray) -> dict[str, float]:
        """Return one model's marks."""
        return self.marks(scores, self.predict(scores))

    def baseline(self) -> dict[str, float]:
        """Return the marks for no model at all: the most-liked movies on every page, and each movie's usual rating."""
        same_on_every_page = np.tile(self.fans.astype(np.float32), (len(self.fans), 1))
        return self.marks(same_on_every_page, self.usual[self.hidden.indices])

    def marks(self, scores: np.ndarray, predicted: np.ndarray) -> dict[str, float]:
        picks = top_picks(scores)
        stars = np.clip(self.average + predicted, 0.5, 5)
        return {
            # Someone opens the page of a movie they liked. How often is a hidden favourite in its ten picks?
            "hit rate": float(np.take_along_axis(self.pairs, picks, axis=1).sum()),
            "movies picked": len(np.unique(picks)),
            # How many stars the predictions are off by. A big miss counts for more than two small ones.
            "RMSE": root_mean_squared_error(self.hidden.data, stars),
            # Take one movie that people liked and one that they didn't. How often does the liked one score higher?
            "ROC area": roc_auc_score(self.liked, predicted),
            # Go down the list from the highest score. What share is liked, averaged over all the liked ones?
            "PR area": average_precision_score(self.liked, predicted),
        }

    def predict(self, scores: np.ndarray) -> np.ndarray:
        """Predict each hidden rating, in stars above or below that person's average.

        It starts from the movie's usual rating. If the person liked the closest movies more than most
        people do, it goes up, and if they liked them less, it goes down.
        """
        close = nearest(scores)
        surprise = self.known.copy()
        surprise.data = surprise.data - self.usual[surprise.indices]
        rated = self.known.copy()
        rated.data = np.ones_like(rated.data)
        rows = np.repeat(np.arange(self.hidden.shape[0]), np.diff(self.hidden.indptr))

        def batch(start: int) -> np.ndarray:
            stop = min(start + BATCH, self.hidden.shape[0])
            wanted = slice(self.hidden.indptr[start], self.hidden.indptr[stop])
            cells = rows[wanted] - start, self.hidden.indices[wanted]
            total = (surprise[start:stop] @ close).toarray()[cells]
            weight = (rated[start:stop] @ close).toarray()[cells]
            # The extra 1 stands for one more close movie with no surprise, so that a single rating can't decide.
            return total / (weight + 1)

        with ThreadPoolExecutor(max_workers=4) as pool:
            changes = list(pool.map(batch, range(0, self.hidden.shape[0], BATCH)))
        return self.usual[self.hidden.indices] + np.concatenate(changes)


def favourite_pairs(known: csr_matrix, hidden: csr_matrix) -> np.ndarray:
    """Draw a person, then one movie they are known to like and one hidden favourite: return the chance of each pair.

    Drawing the person first makes everyone count the same, however many movies they rated.
    """
    both = (np.diff(known.indptr) > 0) & (np.diff(hidden.indptr) > 0)
    known, hidden = (equal_shares(table[both]) for table in (known, hidden))
    return (known.T @ hidden).toarray() / max(both.sum(), 1)


def equal_shares(table: csr_matrix) -> csr_matrix:
    """Give each movie in a row the same share, adding up to 1."""
    how_many = np.diff(table.indptr)
    return csr_matrix((1 / np.repeat(how_many, how_many), table.indices, table.indptr), shape=table.shape)


def top_picks(scores: np.ndarray, how_many: int = PICKS) -> np.ndarray:
    """Return the best picks for each movie, in no special order. A movie never picks itself."""
    scores = scores.copy()
    np.fill_diagonal(scores, -np.inf)
    how_many = min(how_many, len(scores) - 1)
    return np.argpartition(-scores, how_many - 1, axis=1)[:, :how_many]


def nearest(scores: np.ndarray, how_many: int = NEIGHBOURS) -> csr_matrix:
    """Keep the closest movies to each movie, one column for each. A score of 1 is as close as its usual pick.

    The models' scores have different sizes, and this puts them on the same scale.
    """
    size = len(scores)
    picks = top_picks(scores, how_many)
    columns = np.repeat(np.arange(size), picks.shape[1])
    close = np.maximum(np.take_along_axis(scores, picks, axis=1), 0)
    usual_pick = np.take_along_axis(scores, top_picks(scores), axis=1).mean()
    return csr_matrix((close.ravel() / usual_pick, (picks.ravel(), columns)), shape=(size, size), dtype=np.float32)


if __name__ == "__main__":
    movies = load_movies(DATASET, how_many=5000)
    learned, choosing, _ = split(load_ratings(DATASET, movies))
    exam = Exam(learned, choosing)
    marks = {
        "no model": exam.baseline(),
        "content-based": exam.mark(content.similarity(movies)),
        "item-based": exam.mark(item_based.similarity(learned)),
        "SVD": exam.mark(svd.similarity(learned)),
    }
    print(f"{choosing.nnz:,} hidden ratings by {PEOPLE:,} people")
    print(pd.DataFrame(marks).T.round(4).astype({"movies picked": int}))
