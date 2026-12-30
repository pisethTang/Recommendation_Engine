import numpy as np
import pytest
from scipy.sparse import csr_matrix

from recommender.evaluate import SHARES, Exam, favourite_pairs, split, top_picks, try_blends

ALIEN, ALIENS, HEAT = range(3)

# The first two people have opposite tastes, and the third gives Heat an average rating.
LEARNED = csr_matrix(np.array([[5, 1, 0], [1, 5, 0], [0, 0, 3]], dtype=np.float32))
HIDDEN = csr_matrix(np.array([[0, 0, 5], [0, 0, 1], [0, 0, 0]], dtype=np.float32))


def table(rows):
    return csr_matrix(np.array(rows, dtype=np.float32))


def test_every_rating_lands_in_one_part():
    ratings = csr_matrix(np.random.default_rng(1).integers(1, 6, size=(100, 50)).astype(np.float32))

    learned, choosing, final = split(ratings, people=40)

    assert (learned + choosing + final != ratings).nnz == 0
    assert learned.nnz + choosing.nnz + final.nnz == ratings.nnz
    # 40 people with 50 ratings each, and a tenth in each hidden part.
    assert choosing.nnz == pytest.approx(200, abs=50)
    assert final.nnz == pytest.approx(200, abs=50)
    assert np.count_nonzero(np.diff((choosing + final).indptr)) == 40


def test_splits_the_same_way_every_time():
    first, second = split(LEARNED, people=2), split(LEARNED, people=2)

    assert all((a != b).nnz == 0 for a, b in zip(first, second))


def test_everyone_counts_the_same_however_much_they_rated():
    known = table([[1, 1, 0], [1, 0, 0], [0, 0, 1]])
    hidden = table([[0, 0, 1], [0, 1, 1], [0, 0, 0]])

    pairs = favourite_pairs(known, hidden)

    # The third person has no hidden favourite. The other two share the total of 1, half each.
    assert pairs[ALIEN, HEAT] == pytest.approx(0.25 + 0.25)
    assert pairs[ALIENS, HEAT] == pytest.approx(0.25)
    assert pairs[ALIEN, ALIENS] == pytest.approx(0.25)
    assert pairs.sum() == pytest.approx(1)


def test_a_movie_never_picks_itself():
    scores = np.array([[1, 0.2, 0.5], [0.2, 1, 0.1], [0.5, 0.1, 1]])

    assert top_picks(scores, how_many=1).ravel().tolist() == [HEAT, ALIEN, ALIEN]


def test_predicts_from_the_closest_movies():
    alien_is_like_heat = np.array([[1, 0, 1], [0, 1, 0], [1, 0, 1]], dtype=np.float32)
    exam = Exam(LEARNED, HIDDEN)

    # Alien and Heat score 1 and the average pick scores 1/3, so Alien weighs 3. It got 2 stars more than
    # the first person's average: 3 * 2 / (3 + 1) = 1.5.
    predicted = exam.predict(alien_is_like_heat)
    assert predicted == pytest.approx([1.5, -1.5])

    marks = exam.mark(alien_is_like_heat, predicted)
    assert marks["rmse"] == pytest.approx(0.5)
    assert marks["rocArea"] == 1
    assert marks["prArea"] == 1


def test_without_a_model_everyone_gets_the_usual_rating():
    exam = Exam(LEARNED, HIDDEN)
    marks = exam.mark(*exam.without_a_model())

    # Heat usually lands on people's averages, so both predictions are 3 stars, and both are off by 2.
    assert marks["rmse"] == pytest.approx(2)
    assert marks["rocArea"] == 0.5


def test_draws_both_curves_from_0_to_100_percent():
    curves = Exam(LEARNED, HIDDEN).curves(np.array([1.5, -1.5]))

    # The one liked movie scores highest, so it's found before any mistake, and every pick is right until then.
    assert curves["roc"] == [1] * 51
    assert curves["precisionRecall"] == [1] * 51


def test_tries_every_blend():
    same = np.eye(3, dtype=np.float32) + 0.5

    assert [marks["contentShare"] for marks in try_blends(Exam(LEARNED, HIDDEN), same, same)] == SHARES
