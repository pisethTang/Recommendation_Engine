# Movie data

These files are written by `engine/`, so change them there. From that folder, `uv run python -m recommender.export` writes the first two, `uv run python -m recommender.posters` writes the posters, and `uv run python -m recommender.evaluate` writes the scores.

| File | What is in it |
|---|---|
| `movies.json` | The movies on the site, with the most-rated first |
| `recommendations.json` | For each movie, the slugs of the movies to recommend, best first |
| `posters.json` | The last part of each poster's address on TMDB |
| `scores.json` | How well each model did on ratings it never saw, the points of its two curves, and the blends that were tried for the hybrid |

## Sources

- **[MovieLens 32M](https://grouplens.org/datasets/movielens/32m/):** which movies are included, their order, years and genres. These files are shared under the same conditions as MovieLens: research use, no commercial use, and no suggestion that the University of Minnesota or GroupLens endorses this site. See [its license](https://files.grouplens.org/datasets/movielens/ml-32m-README.html).
- **[Wikidata](https://www.wikidata.org/)** (public domain, CC0): titles, directors, cast, series and themes.
- **[TMDB](https://www.themoviedb.org/)**: the addresses of the posters, under [its API terms](https://www.themoviedb.org/api-terms-of-use). This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

> F. Maxwell Harper and Joseph A. Konstan. 2015. The MovieLens Datasets: History and Context. ACM Transactions on Interactive Intelligent Systems (TiiS) 5, 4: 19:1–19:19. https://doi.org/10.1145/2827872
