"""Content-based recommendations: movies that share facts, such as a director, an actor or a theme."""

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

FACTS = ["genres", "directors", "cast", "styles", "themes", "series"]


def similarity(movies: pd.DataFrame) -> np.ndarray:
    """Score every pair of movies from 0 (nothing in common) to 1 (the same facts).

    TF-IDF gives a fact more weight when fewer movies have it, so sharing a director counts for more
    than sharing "Drama". Cosine similarity then measures how much of two movies' weight overlaps.
    """
    # The analyzer hands over whole facts. By default scikit-learn would split them into words,
    # and every Frank would match every other Frank.
    vectorizer = TfidfVectorizer(analyzer=list, dtype=np.float32)
    return cosine_similarity(vectorizer.fit_transform(facts_of(movies)))


def facts_of(movies: pd.DataFrame) -> list[list[str]]:
    """List each movie's facts, labelled so that Clint Eastwood the actor and the director stay apart."""
    return [
        [f"{column}: {value}" for column in FACTS for value in movie[column]]
        for movie in movies.to_dict("records")
    ]


def best_matches(scores: np.ndarray, how_many: int) -> list[list[int]]:
    """Return the rows of the closest movies to each movie, best first. A movie never matches itself."""
    scores = scores.copy()
    np.fill_diagonal(scores, 0)
    order = np.argsort(-scores, axis=1, kind="stable")[:, :how_many]
    return [[int(other) for other in row if scores[movie, other] > 0] for movie, row in enumerate(order)]
