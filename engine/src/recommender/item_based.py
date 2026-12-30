"""Item-based recommendations: movies that the same people like."""

import numpy as np
from scipy.sparse import csr_matrix
from sklearn.metrics.pairwise import cosine_similarity

from recommender.ratings import above_average

# A pair that this many people rated keeps half of its score. With ten times as many, it keeps 91%.
DOUBT = 50


def similarity(ratings: csr_matrix, doubt: int = DOUBT) -> np.ndarray:
    """Score every pair of movies, from 0 (no fans in common) to 1 (liked by the same people)."""
    fans = cosine_similarity(liked(ratings).T, dense_output=False).toarray()
    people = rated_both(ratings)
    return fans * (people / (people + doubt))


def liked(ratings: csr_matrix) -> csr_matrix:
    """Keep only what each person rated above their own average.

    With the low ratings left in, movies that the same people dislike match each other too, and more
    than a third of the picks were movies that fans of the first one had rated below their average.
    """
    result = above_average(ratings)
    result.data = np.maximum(result.data, 0)
    result.eliminate_zeros()
    return result


def rated_both(ratings: csr_matrix) -> np.ndarray:
    """Count the people who rated both movies, for every pair."""
    rated = ratings.copy()
    rated.data = np.ones_like(rated.data)
    return (rated.T @ rated).toarray()
