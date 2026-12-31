# Movie Recommender

Pick a movie you like, and see what to watch next and why.

**Live site: [move-recommender.vercel.app](https://move-recommender.vercel.app)**

[![The page for The Godfather, with a row of similar movies and the reason under each one](docs/write-up/assets/movie-page.jpg)](https://move-recommender.vercel.app/movie/the-godfather)

| Home page | On a phone |
|---|---|
| <img src="docs/write-up/assets/home-page.jpg" alt="The home page, with a search box and a row of the most rated movies" width="640"> | <img src="docs/write-up/assets/phone.jpg" alt="The page for The Godfather on a phone, with two similar movies in view" width="169"> |

Every one of the 4,985 movies has a page with three lists. A different model makes each list. A model is a set of rules for deciding which movies belong together.

| List | Model | What it compares |
|---|---|---|
| Similar movies | Content-based | Facts: directors, actors, series, themes and genres |
| Fans also liked | Item-based | Ratings: two movies match when the same people liked both |
| Best of both | Hybrid | 30% facts and 70% SVD, a fourth model that finds 50 patterns of taste in the ratings |

## The story

Around three years ago, I led a group of students at ITC (the Institute of Technology of Cambodia) on a movie recommender for our *Programming for Data Science* course. I was there for about 75% of the way, then handed the work to a teammate.

The project was finished, but it felt incomplete to me because I wasn't there to the end. In December 2026 I came back to rebuild it from scratch and take it all the way through.

| | 2023, as a group | 2026 rebuild |
|---|---|---|
| Data | Movies scraped from IMDb, with random ratings made in Excel | 29 million real ratings from MovieLens, and facts from Wikidata |
| Models | One: nearest neighbours on the words that describe a movie | Four, compared with using no model at all |
| Tested by | A survey of users | 721,039 real ratings that the models never saw |
| Site | Streamlit | Next.js and TypeScript |

In 2023 I wrote most of the notebook. Teammates built the text processing and the nearest-neighbours model.

In the rebuild I used AI tools for brainstorming, some code generation and writing the test suites. [AGENTS.md](AGENTS.md) has the rules they follow in this repo.

## How it works

The models run on a laptop, and their results are saved as files. The site is built from those files, so no model runs while someone visits.

```
engine/     Python: MovieLens + Wikidata ──► four models ──► scores
                                                  │
web/data/                                   JSON files
                                                  │
web/        Next.js: a ready-made page for every movie ──► visitor
```

Only the search runs on a server. There is no database. [docs/adr.md](docs/adr.md) explains these choices and what each one costs, and [docs/data-model.md](docs/data-model.md) describes the files.

## Which model is best?

| Model | Typical error in stars (RMSE), lower is better | Puts a liked movie above a disliked one (ROC area) | Has a hidden favourite in its first ten picks (hit rate) | Different movies picked |
|---|---|---|---|---|
| Hybrid | **0.791** | **75.7%** | 2.7% | **4,955** |
| SVD | 0.796 | 75.3% | 3.4% | 4,945 |
| Item-based | 0.800 | 75.1% | 6.9% | 4,614 |
| Content-based | 0.827 | 72.6% | 1.4% | 4,900 |
| No model | 0.869 | 69.2% | **7.2%** | 11 |

- **The hybrid predicts ratings best,** by a small margin over SVD.
- **Item-based has the highest hit rate of the four models,** so it makes "Fans also liked".
- **Using no model hits most often** because it shows nearly the same ten famous movies on every page, and most people have rated famous movies. Item-based comes close with 4,614 different movies.

A hidden favourite is a movie that someone liked, whose rating was kept from the models. The numbers come from [scores.json](web/data/scores.json), which [evaluate.py](engine/src/recommender/evaluate.py) writes. [How it works](https://move-recommender.vercel.app/how-it-works) explains the models on the site itself, with charts. The full report, with the method and the limits, is in [docs/write-up/](docs/write-up/main.tex).

## How it's built

| Goal | What was done | What checks it on every pull request |
|---|---|---|
| Speed | Movie pages are built beforehand, and posters load as they come near the screen, over a cover drawn in code | [Lighthouse](web/e2e/lighthouse.spec.ts), on a simulated slow phone: a performance score of 90 or more, and the main content within 2.5 seconds |
| Accessibility | A whole visit works with only a keyboard, and text is readable on every cover colour | [axe](web/e2e/accessibility.spec.ts), a tool that finds accessibility mistakes: none allowed. Also [that visit by keyboard](web/e2e/visit.spec.ts), and [a contrast test](web/src/lib/genres.test.ts) for all 18 genres |
| Security | Pages may only load files from this site, plus posters from TMDB, and search text is checked on the server | [Header checks](web/e2e/site.spec.ts), and an attempt to load a script from another site, which has to fail |
| Finding problems | Sentry reports errors and page speed from real visitors, and [How it works](https://move-recommender.vercel.app/how-it-works#visitors) tells them what it collects. [Undoing a release](docs/releasing.md) takes a few clicks | [A visit to the live site](.github/workflows/live.yml), which runs after every release |
| Reuse | The cards, scrolling rows, tabs and skip link come from [tenfoot-stream](https://github.com/pisethTang/tenfoot-stream), a component library shared with another project | [The visit](web/e2e/visit.spec.ts) uses them in Chrome, Firefox, Safari's engine and at phone size |

## Run the site

You need Node 22 and [pnpm](https://pnpm.io). The data is already in the repo.

```bash
cd web
pnpm install
pnpm dev        # then open http://localhost:3000
```

To run every check:

```bash
pnpm lint && pnpm typecheck && pnpm test

pnpm exec playwright install chromium firefox webkit    # once
pnpm build                                              # the tests below use the built site
pnpm test:browsers
pnpm test:lighthouse
```

## Run the models

You need [uv](https://docs.astral.sh/uv/), which installs Python and the packages.

```bash
cd engine
uv run pytest                            # each model, on small tables with known answers
uv run python -m recommender.export      # writes the movies and recommendations
uv run python -m recommender.evaluate    # scores the models, in a few minutes
uv run python -m recommender.posters     # finds the posters, in a few minutes
```

The posters need a free [TMDB API key](https://www.themoviedb.org/settings/api). Save it in `engine/.env` as `TMDB_API_KEY=your_key`. Git ignores that file.

The first export takes about 15 minutes. It downloads MovieLens 32M, which takes up about 900 MB, and looks up 5,000 movies on Wikidata. After that it uses the saved copies and takes about two minutes. Wikidata changes over time, so a new download can give slightly different picks.

## What's in the repo

| Folder | What's in it |
|---|---|
| [engine/](engine) | The models, their tests and the notebooks |
| [web/](web) | The site |
| [docs/](docs) | [The to-do list](docs/TODO.md), [requirements](docs/requirements.md), [decisions](docs/adr.md), [data files](docs/data-model.md), [how to release](docs/releasing.md) and [the report](docs/write-up/main.tex) |

## Licences

- **The new code and docs** (`engine/`, `docs/`, and `web/` except `web/data/`) are under the [MIT licence](LICENSE).
- **The data in `web/data/`** keeps the MovieLens conditions, which include no commercial use. [Its README](web/data/README.md) has the details and the credits.
- **The posters and the TMDB logo** belong to their owners. The site loads the posters from [TMDB](https://www.themoviedb.org/), and the only copies in this repo are in the screenshots.

The ratings come from [MovieLens](https://grouplens.org/datasets/movielens/32m/):

> F. Maxwell Harper and Joseph A. Konstan. 2015. The MovieLens Datasets: History and Context. ACM Transactions on Interactive Intelligent Systems (TiiS) 5, 4: 19:1–19:19. https://doi.org/10.1145/2827872

The titles, directors, cast, series and themes come from [Wikidata](https://www.wikidata.org/), which is in the public domain.
