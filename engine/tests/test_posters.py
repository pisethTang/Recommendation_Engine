import pandas as pd
import pytest
import requests

from recommender.posters import find_posters


class FakeTmdb:
    """Answers like TMDB, from a table of movies."""

    def __init__(self, movies: dict[int, dict], status: int = 200):
        self.movies, self.status = movies, status

    def get(self, url: str, timeout: int) -> requests.Response:
        movie = self.movies.get(int(url.rpartition("/")[2]))
        response = requests.Response()
        response.status_code = 404 if movie is None else self.status
        response.json = lambda: movie
        return response


def table(**ids: float | None) -> pd.DataFrame:
    return pd.DataFrame({"slug": list(ids), "tmdbId": pd.Series(ids.values(), dtype=float), "year": 1995})


def test_finds_posters_and_skips_movies_that_have_none():
    tmdb = FakeTmdb(
        {
            1: {"release_date": "1995-12-15", "poster_path": "/heat.jpg"},
            2: {"release_date": "1996-02-01", "poster_path": "/late.jpg"},
            3: {"release_date": "1995-01-01", "poster_path": None},
        }
    )

    posters = find_posters(tmdb, table(heat=1, late=2, plain=3, removed=4, unknown=None))

    assert posters == {"heat": "/heat.jpg", "late": "/late.jpg"}


def test_skips_a_poster_that_belongs_to_another_movie():
    tmdb = FakeTmdb(
        {
            1: {"release_date": "2013-05-01", "poster_path": "/remake.jpg"},
            2: {"release_date": "", "poster_path": "/no-date.jpg"},
        }
    )

    assert find_posters(tmdb, table(heat=1, seven=2)) == {}


def test_stops_when_tmdb_refuses_the_key():
    tmdb = FakeTmdb({1: {}}, status=401)

    with pytest.raises(requests.HTTPError):
        find_posters(tmdb, table(heat=1))
