# Decisions

Each entry says what was chosen, why, and what it costs. The newest is at the bottom.

## 1. Work out the results beforehand, and save them as files (28 Dec 2026)

**Chosen:** the Python code in `engine/` runs on a laptop and writes JSON (plain data files) to `web/data/`. The site is built from those files, with no database.

**Why:** recommendations only change when the models run again. Every visitor to a movie page gets the same lists, so there is nothing to work out or look up during a visit. The live site needs no Python.

**Cost:** new movies or ratings only show up after someone runs the export and releases the site again. There are no accounts, and no recommendations from a visitor's own history.

## 2. Next.js, with every page built beforehand, on Vercel (28 Dec 2026)

**Chosen:** Next.js makes one ready HTML page for each movie when the site is built. Vercel hosts it.

**Why:** a ready page is fast to send and easy for search engines to read. Vercel gives every pull request its own test link, can go back to an earlier version in one click, and is free for sites that don't make money.

**Cost:** each build makes all 4,985 movie pages, even for a one-word change, and they take up about 440 MB of the 10 GB that the free plan stores. Decision 13 keeps that in check. The free plan also rules out commercial use, and so does the MovieLens licence.

## 3. MovieLens and Wikidata in place of the 2023 data (28 Dec 2026)

**Chosen:** ratings come from MovieLens 32M, and facts from Wikidata. The two are matched by IMDb ID. The site covers the 5,000 movies with the most ratings, less 15 that had no match, genre, director or year.

**Why:** the 2023 ratings were random numbers from Excel, and no model can learn taste from those. MovieLens has 32 million ratings by real people. Its makers say that the small version isn't suitable for published results, so this uses the large one. Wikidata is in the public domain.

**Cost:**
- The newest movie is from 2023, when the ratings were collected.
- Wikidata has no themes for 54% of the movies. It also doesn't say who the lead actors are, so the site estimates them.
- MovieLens can't be used commercially, and that applies to `web/data/` too.

## 4. Covers drawn in code in place of posters (28 Dec 2026)

**Chosen:** each card shows the title over a drawing. The main genre sets the colours.

**Why:** TMDB, where the 2023 version got its posters, doesn't allow its content in machine-learning apps without permission. Drawn covers also have no picture files to download, and a test can check that the text is readable on every colour.

**Cost:** visitors don't see the poster they may know a movie by. Decision 15 adds posters on top of these covers.

## 5. Search runs on the server (28 Dec 2026)

**Chosen:** the search box asks `/api/search`, which checks the text and sends back up to 8 movies.

**Why:** the full list of movies is 1.3 MB. This way the browser never downloads it.

**Cost:** search is the one part of the site that needs a running server, and each search waits for an answer from it.

## 6. Notebooks to explore, tested files for the site (28 Dec 2026)

**Chosen:** `engine/notebooks/` is for trying ideas and drawing charts. Everything the site depends on is in `engine/src/recommender/`, with tests.

**Why:** a notebook shows results next to the code, which helps when looking at new data. Its cells can also run in any order, so the same notebook can give different results. A file with tests gives the same answer every time.

**Cost:** an idea that works has to be written a second time, as a tested function.

## 7. Shared components live in their own library (28 Dec 2026)

**Chosen:** the card, the scrolling row, the tabs and the skip link come from [@tenfoot-stream/ui](https://github.com/pisethTang/tenfoot-stream). This repo adds the colours, the sizes and the links.

**Why:** two projects use these components. In the library, each one is built, tested and fixed once. Building them here first showed which options they needed, such as a cover drawn in code.

**Cost:** a fix takes two steps: release it in the library, then update the version here.

## 8. One prediction rule for every model (30 Dec 2026)

**Chosen:** to compare the models, about 20% of the ratings of 50,000 people are hidden. Every model predicts them the same way: start from the movie's usual rating, then adjust it by how that person rated the 100 closest movies. Half of the hidden ratings are for making choices. The other half gives the final scores.

**Why:** the only difference between two models is which movies they call close, so a difference in the scores comes from the models. A choice made on some ratings can't be scored fairly on the same ones, which is why there are two halves. Using no model at all is scored too, as a line to beat.

**Cost:**
- SVD can also predict ratings directly, in its own way. This test doesn't measure that.
- The hidden ratings are drawn at random, so a model may learn from ratings that are newer than the ones it predicts.

## 9. Item-based makes "Fans also liked" (30 Dec 2026)

**Chosen:** item-based over SVD. It counts only the ratings above a person's own average.

**Why:** a hidden favourite (a movie someone liked, whose rating was kept from the model) is in the first ten picks of item-based twice as often as in those of SVD: 6.8% against 3.3%, on the ratings kept for choices. With low ratings counted too, movies that the same people disliked matched each other. That made 36% of the picks movies that fans of the first one had rated below their average. Now it's 14%.

**Cost:** SVD predicts ratings slightly better (0.794 against 0.799 stars off) and picks less famous movies. Item-based also takes longer to run: 55 seconds against 11.

## 10. The hybrid is 30% facts and 70% taste (30 Dec 2026)

**Chosen:** 0.3 × content-based + 0.7 × SVD, after putting both scores on the same scale.

**Why:** of the 11 blends tried, from 0% to 100% content-based, this one was best on all three measures of prediction: the error in stars (RMSE), the ROC curve and the precision-recall curve. The two scores need the same scale because SVD's are much higher, and it would count for more than its share.

**Cost:** the lead over SVD is small, at 0.005 stars. A hidden favourite is also in its first ten picks less often: 2.7%, against 3.4% for SVD and 6.9% for item-based.

## 11. Security headers that work with ready-made pages (30 Dec 2026)

**Chosen:** every answer carries a CSP (Content Security Policy), a list of what the page may load. It allows files from this site only, plus the small scripts and styles that sit inside the page itself (`'unsafe-inline'`). The two exceptions are Sentry, which gets the errors (decision 14), and TMDB, which has the posters (decision 15). The rules are in [next.config.ts](../web/next.config.ts).

**Why:** Next.js puts small scripts inside every page. The strict way to allow them is a new random code for each visit, so every page would have to be made again each time. That gives up the ready-made pages of decision 2, and their speed. The risk is low here: there are no accounts, and nothing that one visitor types is shown to another.

**Cost:** if someone found a way to put their own code inside a page, this CSP wouldn't stop it. It does still block scripts from other sites, and stops other sites from showing this one inside a frame. Accounts or comments would change this decision.

## 12. The charts are our own component (30 Dec 2026)

**Chosen:** [LineChart.tsx](../web/src/components/LineChart.tsx) draws both charts on "How it works", with no chart library.

**Why:** the page needs one kind of chart, twice. An invisible slider over the chart lets the arrow keys and screen readers reach every value, and the same numbers are in a table. The browser downloads no extra library for it.

**Cost:** it only draws lines of percentages, up to three and one to compare them with. Another kind of chart would mean more code, or a library after all.

## 13. Smaller releases, and only when the site changes (30 Dec 2026)

**Chosen:**
- The server sends four facts for each card (address, title, year and genres) and the reason for the pick. The browser draws the cover from them, in [LinkCard.tsx](../web/src/components/LinkCard.tsx).
- Vercel skips a change that touches nothing in `web/`. The rule is in [vercel.json](../web/vercel.json).

**Why:** Vercel keeps a full copy of the site for every pull request and every release. The free 10 GB ran out after 22 copies, and 8 of those were for changes to Python or docs. Each page also held every cover twice: once as the finished drawing and once as the data behind it. Sending only the facts took a release from 814 MB to 436 MB, and the pages look the same.

**Cost:**
- The browser downloads the code that draws covers, which is 1.5 KB on the first visit.
- On a new branch, the rule only looks at the last commit. If that one only changes docs, the pull request gets no test link, even when an earlier commit changed the site. Merging still releases the site, because the rule then compares with the last release that worked.
- Over the limit, Vercel deletes older copies early. It always keeps the last three releases. The free plan only goes back one release in a click, so that is enough (see [releasing.md](releasing.md)).

## 14. Sentry's small package, loaded after the page (30 Dec 2026)

**Chosen:** Sentry collects errors and page speed from real visitors. The site uses `@sentry/browser`, and loads it once the page has finished ([monitoring.ts](../web/src/lib/monitoring.ts)). Errors from before that wait in a list, and are sent when Sentry starts.

**Why:** Sentry's package for Next.js came to 173 KB compressed in a trial, next to 184 KB for all the scripts of a movie page. The browser package is 50 KB, and loading it late keeps it out of the way: Lighthouse still gives 100, with the main content after 0.9 seconds.

Sentry also records each visitor's IP address and browser. The address shows roughly where they are, and helps to tell one visitor with a problem from many. The How it works page tells visitors about it. Cookies and search words are left out.

The site publishes its source maps, the files that turn an error in the built code back into the line we wrote. Vercel blocks these files for new projects, so that is switched off ([releasing.md](releasing.md) lists the settings). The code is already public, so nothing new is revealed, and no secret key is needed to send them to Sentry.

**Cost:**
- Errors on the server aren't reported by the server itself. Only the search runs there, and the browser reports when a search fails.
- An error from before any of the site's code has loaded is missed.
- Some ad blockers stop Sentry, so the numbers leave those visitors out.
- An IP address is personal data under EU rules, so there is now something to look after. To stop collecting it, set `userInfo` to `false` in [sentry.ts](../web/src/lib/sentry.ts) and change the How it works page.

## 15. Posters from TMDB, on top of the drawn covers (31 Dec 2026)

**Chosen:** a card shows the movie's poster, with the title under it. The drawn cover from decision 4 stays underneath. It shows while the poster loads, if it fails, and for movies without a poster.

**Why:** people know many movies by their poster. The pictures come straight from TMDB, which already has them at the right size, because Vercel's free plan limits how many pictures it resizes.

Posters made the home page too slow at first, so three things keep them light:
- The first three load straight away. The rest wait until the page has loaded and their card is about to come into view ([Poster.tsx](../web/src/components/Poster.tsx)). A phone gets 12 posters (347 KB) on the home page, where Chrome alone would load 77 (2.1 MB).
- Closed tabs don't load any.
- Only the font file with the common letters loads early. The one with rarer letters was 85 KB on every page, for 105 movies.

The site only uses a poster if TMDB's release year is within two years of ours, because a few of the IDs in MovieLens could point to another movie.

**Cost:**
- On a simulated slow phone, the main content of the home page takes 2.4 seconds, where it took 0.9 with drawn covers. The target is 2.5.
- TMDB's terms ask for permission before its content is used with machine learning, and this site doesn't have it yet. The models use nothing from TMDB. Only the cards do.
- TMDB gets the IP address of every visitor. The How it works page says so.
- TMDB lets a site keep its data for six months, so the addresses need a fresh run of [posters.py](../engine/src/recommender/posters.py) before 30 June 2027.
- If TMDB is down, visitors see the drawn covers.

To take the posters off the site, replace what's in `web/data/posters.json` with `{}`. This is the one time to edit that file by hand.
