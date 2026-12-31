# Data files

The site reads four files in `web/data/`. The Python code writes them, so any change starts there.

```
engine/                                  web/data/                 web/src/lib/
recommender.export    ──writes──►  movies.json           ──┐
                      ──writes──►  recommendations.json  ──┼──►  catalogue.ts ──► pages and search
recommender.posters   ──writes──►  posters.json          ──┘
recommender.evaluate  ──writes──►  scores.json           ─────►  scores.ts    ──► "How it works"
```

A slug is the last part of a web address. It's also how one file points to a movie in another: `the-godfather` is the page `/movie/the-godfather`.

## movies.json

A list of 4,985 movies, with the most-rated first. The rows on the home page keep that order. Search uses it too: when two titles match equally well, the more-rated movie comes first.

| Field | Type | What it is |
|---|---|---|
| `slug` | text | Made from the title: small letters, numbers and hyphens. Movies with the same title get their year added, such as `titanic-1997` |
| `title` | text | The English title from Wikidata. The MovieLens title takes its place if there is none, or if two movies from the same year share it |
| `year` | number | From the MovieLens title, or from Wikidata if it's missing there. From 1902 to 2023 |
| `genres` | list of text | From MovieLens, 18 kinds. The rarest comes first, because it says the most about a movie. It also picks the card's colour. At least one |
| `directors` | list of text | From Wikidata. At least one |
| `cast` | list of text | From Wikidata, up to 4 people. Wikidata doesn't say who the leads are, so this is an estimate. Empty for 42 movies |
| `series` | list of text | From Wikidata, such as "The Godfather". Empty for 4,087 movies |
| `themes` | list of text | What the movie is about, from Wikidata. Empty for 2,678 movies |

```json
{
  "slug": "the-godfather",
  "title": "The Godfather",
  "year": 1972,
  "genres": ["Crime", "Drama"],
  "directors": ["Francis Ford Coppola"],
  "cast": ["Marlon Brando", "Al Pacino", "Robert Duvall", "James Caan"],
  "series": ["The Godfather"],
  "themes": ["organized crime"]
}
```

The models also use two facts that aren't in this file: Wikidata's own list of styles, and the ratings.

## recommendations.json

One entry for each movie, under its slug. Each entry has three lists of 12 slugs, with the best match first.

| Field | Tab on the movie page | Model |
|---|---|---|
| `similar` | Similar movies | Content-based |
| `fans` | Fans also liked | Item-based |
| `both` | Best of both | Hybrid |

This example is cut to three of the 12:

```json
{
  "the-godfather": {
    "similar": ["the-godfather-part-ii", "the-godfather-part-iii", "the-irishman"],
    "fans": ["the-godfather-part-ii", "goodfellas", "apocalypse-now"],
    "both": ["the-godfather-part-ii", "the-godfather-part-iii", "goodfellas"]
  }
}
```

The reason under each card isn't in the file. [explain.ts](../web/src/lib/explain.ts) works it out from the facts that two movies share.

## posters.json

The last part of a poster's address on TMDB, under the movie's slug. The site puts `https://image.tmdb.org/t/p/w342` in front, which asks for a picture 342 pixels wide. It has 4,965 of the 4,985 movies. The other 20 get a drawn cover.

```json
{
  "the-godfather": "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg"
}
```

## scores.json

How well each model did on ratings that it never saw. Shares go from 0 to 1, so 0.0686 is 6.9%.

| Field | Type | What it is |
|---|---|---|
| `people` | number | How many people had some of their ratings hidden: 50,000 |
| `ratings` | number | How many hidden ratings gave the final scores: 721,039 |
| `models` | five entries | `none` (no model), `content`, `item`, `svd` and `hybrid`, each with the fields below |
| `blends` | list of 11 | One for each mix that was tried for the hybrid |

Each entry in `models`:

| Field | Type | What it is |
|---|---|---|
| `hitRate` | share | Take a person, a movie they are known to like, and one of their hidden favourites. How often is that favourite among the movie's ten best matches? |
| `moviesPicked` | number | How many different movies the ten best matches cover, over all the movies |
| `rmse` | number | How many stars the predictions are off by, with big misses counting for more. Lower is better |
| `rocArea` | share | Of one liked and one disliked movie, how often the liked one scores higher. Guessing gets 0.5 |
| `prArea` | share | The area under the precision-recall curve. Guessing gets 0.54, the share of the hidden ratings that were liked |
| `roc` | 51 shares | The ROC curve: the liked movies found when 0%, 2%, 4% and so on of the disliked ones have been picked by mistake |
| `precisionRecall` | 51 shares | The precision-recall curve: the picks that were liked when 0%, 2%, 4% and so on of the liked movies have been found. With nothing found yet there are no picks, so the first value is always 1 |

Each entry in `blends` has a `contentShare`, which is how much of the mix is content-based, and the first five fields above. Blends were scored on the ratings kept for making choices, so the 0.3 blend differs a little from `models.hybrid`:

```json
{
  "contentShare": 0.3,
  "hitRate": 0.027092844233577235,
  "moviesPicked": 4955,
  "rmse": 0.7888405919075012,
  "rocArea": 0.7578655490148987,
  "prArea": 0.7714799444940675
}
```

[03-draw-scores.ipynb](../engine/notebooks/03-draw-scores.ipynb) reads this file too, for the figure in the report.

## What gets checked

The site checks the files with Zod, a library that checks that data has the right shape. A file that fails stops the build, so the mistake never goes online.

| File | Checked in | What has to be true |
|---|---|---|
| `movies.json` | [catalogue.ts](../web/src/lib/catalogue.ts) | Every field is there with the right type, slugs have the right letters and are all different, years are 1870 or later, and every genre has a card colour |
| `recommendations.json` | [catalogue.ts](../web/src/lib/catalogue.ts) | Every slug is a real movie, and no movie recommends itself. A list that's missing counts as empty, and its tab stays hidden |
| `scores.json` | [scores.ts](../web/src/lib/scores.ts) | All five models are there, shares are between 0 and 1, and both curves have 51 points. For the blends, it reads only `contentShare` and `rmse` |

[scores.test.ts](../web/src/lib/scores.test.ts) also checks that what "How it works" says in words still matches the numbers, such as which model predicts best.
