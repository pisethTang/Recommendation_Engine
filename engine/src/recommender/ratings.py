"""Put the ratings in a table with one row for each person and one column for each movie."""

import numpy as np
import pandas as pd
from scipy.sparse import csr_matrix

from recommender.download import download


def load_ratings(dataset: str, movies: pd.DataFrame) -> csr_matrix:
    """Return the ratings of these movies, with the columns in the same order as the movies."""
    ratings = pd.read_csv(
        download(dataset) / "ratings.csv",
        usecols=["userId", "movieId", "rating"],
        dtype={"userId": "int32", "movieId": "int32", "rating": "float32"},
    )
    return rating_table(ratings, movies["movieId"])


def rating_table(ratings: pd.DataFrame, movie_ids: pd.Series) -> csr_matrix:
    """Most people rate few movies, so this only stores the ratings that exist (a sparse matrix)."""
    ratings = ratings[ratings["movieId"].isin(movie_ids)]
    rows, people = pd.factorize(ratings["userId"])
    columns = pd.Index(movie_ids).get_indexer(pd.Index(ratings["movieId"]))
    return csr_matrix((ratings["rating"], (rows, columns)), shape=(len(people), len(movie_ids)), dtype=np.float32)


def above_average(ratings: csr_matrix) -> csr_matrix:
    """Subtract each person's average, so that 4 stars from a harsh rater says more than from a generous one."""
    result = ratings.copy()
    result.data -= np.repeat(averages(ratings), np.diff(ratings.indptr))
    return result


def averages(ratings: csr_matrix) -> np.ndarray:
    """Return each person's average rating, or 0 for someone with no ratings."""
    how_many = np.diff(ratings.indptr)
    return (np.asarray(ratings.sum(axis=1)).ravel() / np.maximum(how_many, 1)).astype(np.float32)


def liked(ratings: csr_matrix) -> csr_matrix:
    """Keep only what each person rated above their own average.

    With the low ratings left in, movies that the same people dislike match each other too, and more
    than a third of the picks were movies that fans of the first one had rated below their average.
    """
    result = above_average(ratings)
    result.data = np.maximum(result.data, 0)
    result.eliminate_zeros()
    return result
