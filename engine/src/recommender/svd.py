"""SVD recommendations: movies that appeal to the same tastes, even when few people rated both."""

import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import svds
from sklearn.metrics.pairwise import cosine_similarity

from recommender.ratings import liked

PATTERNS = 50


def similarity(ratings: csr_matrix, patterns: int = PATTERNS) -> np.ndarray:
    """Score every pair of movies, from 0 or below (different tastes) to 1 (the same tastes)."""
    return cosine_similarity(movie_patterns(ratings, patterns))


def movie_patterns(ratings: csr_matrix, patterns: int) -> np.ndarray:
    """Return one row for each movie, with its score on each pattern.

    SVD (singular value decomposition) finds the patterns of taste that explain the most about who
    likes what. On MovieLens, one of the strongest runs from new blockbusters to old classics, and
    another from adventures to dark dramas. Nobody names them: they come from the ratings alone.
    """
    # The seed makes every run give the same answer.
    _, strengths, movies = svds(liked(ratings), k=patterns, random_state=0)
    # A strong pattern explains more of the ratings, so it counts for more.
    return movies.T * strengths
