import numpy as np
import pytest
from scipy.sparse import csr_matrix

from recommender.item_based import rated_both, similarity

ALIEN, ALIENS, AMELIE, FLOP, SEQUEL = range(5)

# One row for each person, whose average is always 3.
RATINGS = csr_matrix(
    np.array(
        [
            [5, 5, 3, 1, 1],
            [5, 5, 3, 1, 1],
            [3, 3, 5, 2, 2],
            [5, 2, 5, 1, 2],
        ],
        dtype=np.float32,
    )
)


def test_matches_scores_worked_out_by_hand():
    # Above the average, Alien is (2, 2, 0, 2), Aliens is (2, 2, 0, 0) and Amelie is (0, 0, 2, 2).
    scores = similarity(RATINGS, doubt=0)

    assert scores[ALIEN, ALIENS] == pytest.approx(8 / (12 * 8) ** 0.5)
    assert scores[ALIEN, AMELIE] == pytest.approx(4 / (12 * 8) ** 0.5)


def test_movies_that_the_same_people_dislike_are_not_a_match():
    assert similarity(RATINGS)[FLOP, SEQUEL] == 0


def test_a_pair_with_few_raters_is_marked_down():
    sure = similarity(RATINGS, doubt=0)[ALIEN, ALIENS]

    # Four people rated both, so a doubt of 4 halves the score.
    assert similarity(RATINGS, doubt=4)[ALIEN, ALIENS] == pytest.approx(sure / 2)


def test_counts_people_who_rated_both():
    ratings = csr_matrix(np.array([[3, 3, 0], [5, 3, 0], [4, 0, 4]], dtype=np.float32))

    assert rated_both(ratings).tolist() == [[3, 2, 1], [2, 2, 0], [1, 0, 1]]


def test_movies_nobody_rated_together_score_0():
    ratings = csr_matrix(np.array([[5, 1, 0, 0], [0, 0, 5, 1]], dtype=np.float32))

    assert similarity(ratings)[0, 2] == 0
