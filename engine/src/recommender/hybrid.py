"""Hybrid recommendations: a blend of the facts that movies share and the tastes they appeal to."""

import numpy as np

# How much of the score comes from content-based. The rest comes from SVD.
# Of the eleven blends that evaluate.py tries, this one predicts hidden ratings best.
CONTENT_SHARE = 0.3
BEST = 10


def similarity(content_scores: np.ndarray, svd_scores: np.ndarray, content_share: float = CONTENT_SHARE) -> np.ndarray:
    """Blend the scores of two models for every pair of movies."""
    return content_share * same_scale(content_scores) + (1 - content_share) * same_scale(svd_scores)


def same_scale(scores: np.ndarray) -> np.ndarray:
    """Change the scores so that 1 means as close as a movie's ten best matches usually are.

    SVD gives much higher scores than content-based. Without this, SVD would count for more than its share.
    """
    others = scores.copy()
    np.fill_diagonal(others, -np.inf)
    best = min(BEST, len(scores) - 1)
    return scores / np.partition(others, -best, axis=1)[:, -best:].mean()
