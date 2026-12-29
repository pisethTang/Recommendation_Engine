"""Work out the recommendations and save them where the site reads them."""

import json
from pathlib import Path

import pandas as pd

from recommender.content import best_matches, similarity
from recommender.movies import load_movies

SITE_DATA = Path(__file__).parents[3] / "web" / "data"
SHOWN = ["slug", "title", "year", "genres", "directors", "cast", "series", "themes"]
PICKS = 12


def export(movies: pd.DataFrame, folder: Path) -> None:
    """Write movies.json, most-rated first, and recommendations.json."""
    slugs = list(movies["slug"])
    similar = best_matches(similarity(movies), PICKS)
    picks = {slug: {"similar": [slugs[row] for row in rows]} for slug, rows in zip(slugs, similar, strict=True)}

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
    movies = load_movies("ml-32m", how_many=5000)
    export(movies, SITE_DATA)
    print(f"Saved {len(movies):,} movies to {SITE_DATA}")
