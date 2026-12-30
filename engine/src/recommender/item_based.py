"""Item-based recommendations: movies that the same people like."""

import numpy as np
from scipy.sparse import csr_matrix
from sklearn.metrics.pairwise import cosine_similarity

from recommender.ratings import liked

# A pair that this many people rated keeps half of its score. With ten times as many, it keeps 91%.
DOUBT = 50


def similarity(ratings: csr_matrix, doubt: int = DOUBT) -> np.ndarray:
    """Score every pair of movies, from 0 (no fans in common) to 1 (liked by the same people)."""
    fans = cosine_similarity(liked(ratings).T, dense_output=False).toarray()
    people = rated_both(ratings)
    return fans * (people / (people + doubt))


def rated_both(ratings: csr_matrix) -> np.ndarray:
    """Count the people who rated both movies, for every pair."""
    rated = ratings.copy()
    rated.data = np.ones_like(rated.data)
    return (rated.T @ rated).toarray()
