import pandas as pd
import pytest

from recommender.content import best_matches, similarity

GODFATHER, PART_II, HEAT, NEMO = range(4)


def movie(directors=(), cast=(), genres=(), styles=(), themes=(), series=()):
    return {
        "directors": directors, "cast": cast, "genres": genres, "styles": styles, "themes": themes, "series": series
    }


@pytest.fixture
def scores():
    return similarity(
        pd.DataFrame(
            [
                movie(["Francis Ford Coppola"], ["Al Pacino"], ["Crime", "Drama"]),
                movie(["Francis Ford Coppola"], ["Al Pacino", "Robert De Niro"], ["Crime", "Drama"]),
                movie(["Michael Mann"], ["Al Pacino", "Robert De Niro"], ["Crime", "Drama"]),
                movie(["Andrew Stanton"], [], ["Animation"]),
            ]
        )
    )


def test_scores_run_from_0_for_nothing_shared_to_1_for_the_same_movie(scores):
    assert scores[GODFATHER, NEMO] == 0
    assert scores[GODFATHER, GODFATHER] == pytest.approx(1)


def test_matches_a_score_worked_out_by_hand(scores):
    # scikit-learn's weight for a fact is ln((1 + movies) / (1 + movies with it)) + 1.
    # Coppola and De Niro are in 2 of the 4 movies: 1.5108. Pacino, Crime and Drama are in 3: 1.2231.
    shared = 1.5108**2 + 3 * 1.2231**2
    lengths = (shared * (shared + 1.5108**2)) ** 0.5

    assert scores[GODFATHER, PART_II] == pytest.approx(shared / lengths, abs=0.001)


def test_the_closest_movie_comes_first_and_strangers_are_left_out(scores):
    assert best_matches(scores, how_many=3) == [[PART_II, HEAT], [GODFATHER, HEAT], [PART_II, GODFATHER], []]


def test_a_rare_fact_counts_for_more_than_a_common_one():
    scores = similarity(
        pd.DataFrame(
            [
                movie(["Jane Campion"], genres=["Drama"]),
                movie(["Jane Campion"], genres=["Western"]),
                movie(["Someone"], genres=["Drama"]),
                movie(["Another"], genres=["Drama"]),
            ]
        )
    )

    assert scores[0, 1] > scores[0, 2]


def test_people_match_by_full_name_and_by_job():
    scores = similarity(
        pd.DataFrame([movie(["Frank Capra"]), movie(["Frank Darabont"]), movie(cast=["Frank Capra"])])
    )

    assert scores[0, 1] == 0
    assert scores[0, 2] == 0
