import pandas as pd
import pytest

from recommender.ratings import above_average, liked, rating_table

RATINGS = pd.DataFrame(
    {
        "userId": [7, 7, 7, 9, 9],
        "movieId": [10, 20, 99, 20, 30],
        "rating": [5.0, 3.0, 1.0, 2.0, 4.0],
    }
)


@pytest.fixture
def table():
    return rating_table(RATINGS, pd.Series([30, 20, 10]))


def test_columns_follow_the_order_of_the_movies_and_skip_the_rest(table):
    assert table.toarray().tolist() == [[0, 3, 5], [4, 2, 0]]


def test_subtracts_each_persons_own_average(table):
    assert above_average(table).toarray().tolist() == [[0, -1, 1], [1, -1, 0]]
    assert table.toarray().tolist() == [[0, 3, 5], [4, 2, 0]], "the original must stay as it was"


def test_keeps_only_what_people_rated_above_their_average(table):
    assert liked(table).toarray().tolist() == [[0, 0, 1], [1, 0, 0]]
    assert liked(table).nnz == 2
