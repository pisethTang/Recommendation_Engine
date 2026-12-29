import json

import pandas as pd

from recommender.export import export


def test_writes_files_the_site_can_read(tmp_path):
    shared = {"year": 1972, "genres": ["Crime"], "directors": ["Francis Ford Coppola"], "cast": [], "series": [], "themes": []}
    movies = pd.DataFrame(
        [{"slug": slug, "title": slug, "styles": [], "ratings": 9} | shared for slug in ("the-godfather", "part-ii")]
    )

    export(movies, tmp_path)

    assert json.loads((tmp_path / "movies.json").read_text())[0] == {
        "slug": "the-godfather", "title": "the-godfather", **shared
    }
    assert json.loads((tmp_path / "recommendations.json").read_text()) == {
        "the-godfather": {"similar": ["part-ii"]}, "part-ii": {"similar": ["the-godfather"]}
    }
