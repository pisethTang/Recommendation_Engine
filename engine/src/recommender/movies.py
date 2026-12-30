"""Choose the movies for the site, and put everything we know about each one in a single table."""

import re
import unicodedata

import pandas as pd

from recommender.download import DATA, download
from recommender.wikidata import look_up

STARS = 4  # How many actors a movie page names, and the only ones that count as a match.


def load_movies(dataset: str, how_many: int) -> pd.DataFrame:
    """Return the movies with the most ratings, one row each, with their facts from Wikidata."""
    folder = download(dataset)
    ratings = pd.read_csv(folder / "ratings.csv", usecols=["movieId"])
    listed = pd.read_csv(folder / "movies.csv", index_col="movieId")
    links = pd.read_csv(folder / "links.csv", index_col="movieId", dtype={"imdbId": str})

    movies = most_rated(listed.join(links), ratings, how_many)
    facts = look_up(list(movies["imdbId"]), DATA / f"wikidata-{dataset}-{how_many}.json")
    return combine(movies, facts)


def most_rated(movies: pd.DataFrame, ratings: pd.DataFrame, how_many: int) -> pd.DataFrame:
    counts = ratings["movieId"].value_counts()
    movies = movies.assign(ratings=counts, imdbId="tt" + movies["imdbId"])
    return movies.nlargest(how_many, "ratings")


def combine(movies: pd.DataFrame, facts: dict[str, dict]) -> pd.DataFrame:
    """Join MovieLens and Wikidata. A movie needs a genre, a director and a year to get a page."""
    details = pd.DataFrame.from_dict(facts, orient="index")
    joined = movies.join(details.rename(columns={"title": "name", "year": "released"}), on="imdbId", how="inner")

    # The year in a MovieLens title is the one people know. Wikidata fills the gaps.
    joined["year"] = joined["title"].str.extract(r"\((\d{4})\)\s*$")[0].astype("Int64")
    joined["year"] = joined["year"].fillna(joined["released"].astype("Int64"))
    tidy = joined["title"].map(tidy_title)
    joined["title"] = joined["name"].fillna(tidy)
    # Wikidata calls both volumes of "Nymphomaniac" the same, and nobody could tell their cards apart.
    joined["title"] = joined["title"].mask(joined.duplicated(["title", "year"], keep=False), tidy)
    joined["genres"] = joined["genres"].map(split_genres)
    joined["cast"] = joined["cast"].map(leads_first)

    complete = joined["year"].notna() & joined["genres"].astype(bool) & joined["directors"].astype(bool)
    joined = joined[complete].astype({"year": int})
    joined["genres"] = rarest_first(joined["genres"])
    joined["slug"] = make_slugs(joined)
    return joined[
        ["slug", "title", "year", "genres", "directors", "cast", "styles", "themes", "series", "ratings"]
    ].reset_index()


def tidy_title(title: str) -> str:
    """Turn "Godfather, The (1972)" into "The Godfather"."""
    title = re.sub(r"\s*\(.*\)\s*$", "", title)
    return re.sub(r"^(.*), (The|A|An)$", r"\2 \1", title)


def split_genres(genres: str) -> list[str]:
    # IMAX is a kind of screen.
    return [genre for genre in genres.split("|") if genre not in ("IMAX", "(no genres listed)")]


def rarest_first(genres: pd.Series) -> pd.Series:
    """MovieLens lists genres by alphabet. The rarest says the most about a movie, so it goes first."""
    counts = genres.explode().value_counts()

    def sort(names: list[str]) -> list[str]:
        return sorted(names, key=lambda name: counts[name])

    return genres.map(sort)


def leads_first(cast: list[dict]) -> list[str]:
    """Wikidata doesn't say who the leads are. They are usually well known and near the top of its list."""
    by_fame = sorted(cast, key=lambda person: -person["wikipedias"])
    leads = sorted(by_fame, key=lambda person: by_fame.index(person) + cast.index(person))[:STARS]
    return [person["name"] for person in by_fame if person in leads]


def make_slugs(movies: pd.DataFrame) -> pd.Series:
    """Make the last part of each web address. Movies with the same title get their year added."""
    slugs = movies["title"].map(slugify)
    repeated = slugs.duplicated(keep=False) | (slugs == "")
    slugs = slugs.where(~repeated, (slugs + "-" + movies["year"].astype(str)).str.strip("-"))
    # Same title and same year.
    copies = slugs.groupby(slugs).cumcount()
    return slugs.where(copies == 0, slugs + "-" + (copies + 1).astype(str))


def slugify(title: str) -> str:
    plain = unicodedata.normalize("NFKD", title.replace("'", "").replace("’", ""))
    plain = "".join(letter for letter in plain if not unicodedata.combining(letter)).lower()
    return re.sub(r"[^a-z0-9]+", "-", plain).strip("-")
