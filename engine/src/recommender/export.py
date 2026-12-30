"""Work out the recommendations and save them where the site reads them."""

import json
from pathlib import Path

import numpy as np
import pandas as pd

from recommender import content, hybrid, item_based, svd
from recommender.movies import load_movies
from recommender.ratings import load_ratings

SITE_DATA = Path(__file__).parents[3] / "web" / "data"
SHOWN = ["slug", "title", "year", "genres", "directors", "cast", "series", "themes"]
PICKS = 12
DATASET = "ml-32m"


def export(movies: pd.DataFrame, scores: dict[str, np.ndarray], folder: Path) -> None:
    """Write movies.json, most-rated first, and recommendations.json, with one list of picks for each model."""
    slugs = list(movies["slug"])
    matches = {kind: content.best_matches(table, PICKS) for kind, table in scores.items()}
    picks = {
        slug: {kind: [slugs[other] for other in rows[row]] for kind, rows in matches.items()}
        for row, slug in enumerate(slugs)
    }

    write_json(folder / "movies.json", movies[SHOWN].to_dict("records"))
    write_json(folder / "recommendations.json", picks)


def write_json(path: Path, data: list | dict) -> None:
    """Write one movie per line, so that a change to one movie shows up as one line in git."""
    if isinstance(data, dict):
        lines = [f"{json.dumps(key)}: {json.dumps(value, ensure_ascii=False)}" for key, value in data.items()]
        opening, closing = "{", "}"
    else:
        lines = [json.dumps(item, ensure_ascii=False) for item in data]
        opening, closing = "[", "]"
    path.write_text(f"{opening}\n" + ",\n".join(lines) + f"\n{closing}\n", encoding="utf-8")


if __name__ == "__main__":
    movies = load_movies(DATASET, how_many=5000)
    ratings = load_ratings(DATASET, movies)
    similar = content.similarity(movies)
    scores = {
        "similar": similar,
        # SVD predicts ratings about as well, but item-based has a person's other favourites in its picks twice as often.
        "fans": item_based.similarity(ratings),
        "both": hybrid.similarity(similar, svd.similarity(ratings)),
    }
    export(movies, scores, SITE_DATA)
    print(f"Saved {len(movies):,} movies to {SITE_DATA}")
