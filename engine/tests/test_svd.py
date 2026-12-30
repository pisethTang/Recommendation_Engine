import numpy as np
import pytest
from scipy.sparse import csr_matrix

from recommender import item_based
from recommender.svd import movie_patterns, similarity

ALIEN, ALIENS, PREDATOR, AMELIE, NOTTING_HILL = range(5)

# One row for each person, and 0 for a movie they haven't rated.
# Four people like action, and two like romance. Only the fifth person rated both Alien and Predator.
RATINGS = csr_matrix(
    np.array(
        [
            [5, 5, 0, 2, 0],
            [5, 4, 0, 0, 1],
            [0, 5, 5, 1, 0],
            [0, 4, 5, 0, 2],
            [1, 0, 2, 5, 5],
            [2, 0, 0, 4, 5],
        ],
        dtype=np.float32,
    )
)


def test_links_movies_that_almost_nobody_rated_together():
    assert item_based.similarity(RATINGS)[ALIEN, PREDATOR] == 0
    assert similarity(RATINGS, patterns=2)[ALIEN, PREDATOR] > 0.7


def test_different_tastes_do_not_match():
    assert similarity(RATINGS, patterns=2)[ALIEN, NOTTING_HILL] < 0.1


def test_finds_the_patterns_that_were_put_in():
    # Two people like the first two movies, by 1 and 2 stars more than their average. The third likes the others.
    tastes = np.array([[4, 4, 2, 2], [5, 5, 1, 1], [2, 2, 4, 4]], dtype=np.float32)
    patterns = np.abs(movie_patterns(csr_matrix(tastes), patterns=1)[:, 0])

    # The strongest pattern is the first two movies, with a size of 1 + 4 = 5.
    assert patterns == pytest.approx([5**0.5, 5**0.5, 0, 0], abs=1e-3)


def test_gives_the_same_answer_every_time():
    assert (similarity(RATINGS, patterns=2) == similarity(RATINGS, patterns=2)).all()
