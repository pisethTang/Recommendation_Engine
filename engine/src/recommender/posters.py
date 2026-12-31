"""Find each movie's poster on TMDB, and save the addresses where the site reads them."""

import os
import sys
from concurrent.futures import ThreadPoolExecutor
from itertools import repeat

import pandas as pd
import requests
from dotenv import load_dotenv

from recommender.download import download
from recommender.export import DATASET, SITE_DATA, write_json
from recommender.movies import load_movies
from recommender.wikidata import connect

MOVIES = "https://api.themoviedb.org/3/movie"


def find_posters(session: requests.Session, movies: pd.DataFrame) -> dict[str, str]:
    """Return the last part of each poster's address, by slug. A movie without one keeps its drawn cover."""
    with ThreadPoolExecutor(8) as pool:
        paths = list(pool.map(find_poster, repeat(session), movies["tmdbId"], movies["year"]))
    return {slug: path for slug, path in zip(movies["slug"], paths, strict=True) if path}


def find_poster(session: requests.Session, tmdb_id: float, year: int) -> str | None:
    if pd.isna(tmdb_id):
        return None
    response = session.get(f"{MOVIES}/{int(tmdb_id)}", timeout=30)
    # TMDB removes a movie now and then.
    if response.status_code == 404:
        return None
    response.raise_for_status()

    movie = response.json()
    released = (movie.get("release_date") or "")[:4]
    # A few IDs in MovieLens point to another movie. Countries can be a year or two apart.
    if not released or abs(int(released) - year) > 2:
        return None
    return movie.get("poster_path")


if __name__ == "__main__":
    load_dotenv()
    key = os.environ.get("TMDB_API_KEY")
    if not key:
        sys.exit("Set TMDB_API_KEY to the API Key from https://www.themoviedb.org/settings/api")

    movies = load_movies(DATASET, how_many=5000)
    links = pd.read_csv(download(DATASET) / "links.csv", index_col="movieId")
    movies["tmdbId"] = movies["movieId"].map(links["tmdbId"])
    with connect() as session:
        session.params = {"api_key": key}
        try:
            posters = find_posters(session, movies)
        except requests.RequestException as error:
            # The full message has the address in it, and that has the key.
            reason = type(error).__name__ if error.response is None else error.response.status_code
            sys.exit(f"TMDB didn't give the posters: {reason}")

    write_json(SITE_DATA / "posters.json", posters)
    print(f"Saved {len(posters):,} posters. The other {len(movies) - len(posters):,} movies keep their drawn covers")
