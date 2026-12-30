import pandas as pd

from recommender.movies import combine, leads_first, make_slugs, most_rated, rarest_first, slugify, tidy_title


def person(name, wikipedias=0):
    return {"name": name, "wikipedias": wikipedias}


def facts(title, year=1995, directors=("Michael Mann",)):
    return {
        "title": title, "year": year, "directors": list(directors), "cast": [person("Al Pacino")],
        "styles": [], "themes": [], "series": [],
    }


def test_keeps_the_movies_with_the_most_ratings():
    movies = pd.DataFrame({"title": ["A", "B", "C"], "imdbId": ["1", "2", "3"]}, index=[10, 20, 30])
    ratings = pd.DataFrame({"movieId": [20, 30, 30, 20, 30, 10]})

    top = most_rated(movies, ratings, 2)

    assert list(top["title"]) == ["C", "B"]
    assert list(top["imdbId"]) == ["tt3", "tt2"]


def test_joins_both_sources_and_leaves_out_movies_with_gaps():
    movies = pd.DataFrame(
        {
            "title": ["Heat (1995)", "No Director (2001)", "Not on Wikidata (2002)", "Godfather, The (1972)", "Moonlight"],
            "genres": ["Action|Crime|IMAX", "Drama", "Drama", "Crime", "Drama"],
            "imdbId": ["tt1", "tt2", "tt3", "tt4", "tt5"],
            "ratings": [5, 4, 3, 2, 1],
        }
    )
    found = {
        "tt1": facts("Heat", year=1996), "tt2": facts("No Director", directors=[]),
        "tt4": facts(None), "tt5": facts("Moonlight", year=2016),
    }

    table = combine(movies, found)

    assert list(table["title"]) == ["Heat", "The Godfather", "Moonlight"]
    assert list(table["year"]) == [1995, 1972, 2016]
    assert set(table["genres"][0]) == {"Action", "Crime"}
    assert table["cast"][0] == ["Al Pacino"]


def test_movies_from_one_year_that_share_a_title_get_the_longer_one():
    movies = pd.DataFrame(
        {
            "title": ["Nymphomaniac: Volume I (2013)", "Nymphomaniac: Volume II (2013)", "Emma (1996)", "Emma (2020)"],
            "genres": "Drama",
            "imdbId": ["tt1", "tt2", "tt3", "tt4"],
            "ratings": [4, 3, 2, 1],
        }
    )
    found = {"tt1": facts("Nymphomaniac"), "tt2": facts("Nymphomaniac"), "tt3": facts("Emma."), "tt4": facts("Emma.")}

    table = combine(movies, found)

    assert list(table["title"]) == ["Nymphomaniac: Volume I", "Nymphomaniac: Volume II", "Emma.", "Emma."]
    assert list(table["slug"])[:2] == ["nymphomaniac-volume-i", "nymphomaniac-volume-ii"]


def test_tidies_movielens_titles():
    assert tidy_title("Godfather, The (1972)") == "The Godfather"
    assert tidy_title("Seven Samurai (Shichinin no samurai) (1954)") == "Seven Samurai"
    assert tidy_title("Moonlight") == "Moonlight"


def test_puts_the_rarest_genre_first():
    genres = pd.Series([["Action", "Sci-Fi"], ["Action"], ["Action", "Drama"], ["Drama"]])

    assert rarest_first(genres)[0] == ["Sci-Fi", "Action"]


def test_leads_are_well_known_and_near_the_top():
    cast = [person("Kotto", 46), person("Skerritt", 44), person("Weaver", 123), person("Hurt", 66), person("Extra", 0)]
    cameo = person("Famous cameo", 70)

    assert leads_first([*cast, cameo]) == ["Weaver", "Hurt", "Kotto", "Skerritt"]


def test_slugs_are_readable_and_never_repeat():
    assert slugify("Amélie") == "amelie"
    assert slugify("Schindler's List") == "schindlers-list"

    movies = pd.DataFrame({"title": ["Alien", "Emma", "Emma", "Emma", "八"], "year": [1979, 1996, 2020, 2020, 1998]})
    assert list(make_slugs(movies)) == ["alien", "emma-1996", "emma-2020", "emma-2020-2", "1998"]
