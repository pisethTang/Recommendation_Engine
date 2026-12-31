# TODO

Do these in number order. Each entry says what it is, why, and the steps. Finished entries are at the bottom, newest first.

```
engine/   Python, runs on a laptop: works out the recommendations and scores each model
  └─► web/data/*.json   the saved results
        └─► web/   the live site (Next.js), with components from @tenfoot-stream/ui
```

## Open

### Part 4: nice to have

- [ ] **15. Posters** (added 28 Dec): show TMDB posters on the cards.

  > **Why:** people know many movies by their poster.

  - [x] Find the posters. TMDB has one for 4,965 of the 4,985 movies, and the others keep their drawn cover. A sample of 80 all matched their titles.
  - [x] Show them, with TMDB's logo and the credit it requires.
  - [x] Stay within the speed target. The home page went over it at first, because Chrome loaded 77 posters at once. Decision 15 in `adr.md` has the fix.
  - [x] Retake the README's screenshots, so they show the posters.
  - [ ] Get TMDB's permission. Its terms ask for it when a site uses machine learning.
  - [ ] Run `recommender.posters` again before 30 June 2027, because TMDB lets a site keep its data for six months.

- [ ] **16. Pick three movies you love** (added 28 Dec): get one list of recommendations from all three.

  > **Why:** three movies say more about someone's taste than one.

- [ ] **17. TV layout** (added 28 Dec): a layout for TV screens that works with only a remote.

  > **Why:** it tests the shared components from across the room, where text and focus have to be much larger.

- [ ] **18. Remake the 2023 charts** (added 28 Dec): the ratings and genre charts from the 2023 write-up, drawn from MovieLens.

  > **Why:** the 2023 ratings were generated in Excel, so those charts don't show what people think. MovieLens has real ratings.

## Done

- [x] **12. Whole-site checks** (added 28 Dec): test the whole visit, from search to the next movie, for speed, accessibility, security and search engines.

  > **Why:** each part can pass its own tests and still fail together, for example when the keyboard gets stuck between the search box and the tabs.

  - [x] Run the visit with a mouse and with only the keyboard, at phone and desktop sizes. The keyboard one also runs on a screen 320 px wide, which is what someone sees who zooms in to 400%.
  - [x] Reach zero axe problems on every page, and Lighthouse scores of 90 or more for performance and 100 for accessibility and SEO.
  - [x] Add security headers, including a CSP (a list of what the page may load). Decision 11 in `adr.md` says why it isn't stricter.
  - [x] Give every page its own title, description and address, and add a sitemap, a robots file and JSON-LD (movie facts that search engines can read).
  - [x] Fix the reasons that read badly: "Both about serial killer" is now "Same theme: serial killer".
  - [x] Go through the whole site by hand, looking for what the tests miss, and fix what turned up. Tests now cover the first five:
    - Text enlarged to 200% was cut off on most movie pages, on phones and on very wide screens.
    - High-contrast mode didn't show which tab or search result was selected.
    - "How it works" could scroll sideways on small phones, and its covers were too small to read there.
    - Search missed common spellings, such as "spiderman" and "thelma and louise".
    - Both volumes of *Nymphomaniac* had the same name.
    - The focus ring covered the first and last letter of a tab's name.
    - Printed pages lost the colours behind pale text.
  - [x] Try the site with a screen reader (Narrator, on Windows) and on a real phone (Samsung Galaxy A36). Neither turned up anything to fix.

- [x] **13. Release 1.0.0 and monitor it** (added 28 Dec): get told when the live site breaks, and be able to undo a release.

  > **Why:** without monitoring, the first person to find a broken page is a visitor, and most visitors leave without saying so.

  - [x] Stay within Vercel's free storage, so that new releases aren't blocked. A release went from 814 MB to 436 MB, and changes outside `web/` no longer make one. Decision 13 in `adr.md` has the details.
  - [x] Set up Sentry, which reports errors and real page speed. A search that was broken on purpose led to an email within a few minutes, with the right line of `SearchBox.tsx`.
  - [x] Show a page that says what happened when something breaks, with a way to try again.
  - [x] Tell visitors what the site collects about them, on the How it works page.
  - [x] Run a short Playwright test against the live site after each release.
  - [x] Write down how to go back to the previous version: [releasing.md](releasing.md).
  - [x] Go back once for practice.
  - [x] Remove the 2023 project, so that this repo only holds the new version.
  - [x] Tag 1.0.0, with release notes.

- [x] **14. README and the remaining docs** (added 28 Dec): write each choice down on the day it is made, and finish the rest here.

  > **Why:** the code shows what was built. The docs show why, and what each choice cost.

  - [x] README: live link, screenshot, how it works, scores, how to run it, and who built what in 2023.
  - [x] `adr.md`: each choice, its reason and its cost.
  - [x] `data-model.md`: what is in each JSON file.
  - [x] `resources.md`: the pages that helped, and what each one was for.
  - [x] `AGENTS.md`: commands and rules for AI coding tools.
  - [x] Licenses: MIT for the code. The recommendation data keeps the MovieLens conditions.

- [x] **11. Home and "How it works" pages** (added 28 Dec): search and a few rows of movies on the home page. The other page explains the four models in plain words and shows their scores.

  > **Why:** a visitor needs somewhere to start, and a way to check how good the recommendations are.

  - [x] Home page: the most-rated movies, then one row for each of six genres. A genre's row leaves out what the first row already shows.
  - [x] "How it works", with the curves as a chart and the same numbers in a table. A test fails when new scores no longer match what the page says in words.
  - [x] Credit MovieLens and Wikidata.
  - [x] Link to it at the top of every page. The search box moved to the right, so that the Tab key follows the order on the screen.

- [x] **10. Hybrid, scores and the new conclusion** (added 28 Dec): blend content-based with SVD, then score all four models on ratings they never saw.

  > **Why:** the write-up asks which technique performs best. This answers it with measured numbers.
  >
  > **Watch out for:** the ratings that choose the blend can't also score it, or the hybrid is marked on answers it has already seen.

  - [x] Check whether content-based picks movies with few known facts too often. It doesn't: movies with fewer than 8 facts are 4.3% of all movies and 4.7% of the picks. "A Grand Day Out" is in the picks of 167 movies, and its 12 facts are the usual number. Lowering the scores of movies with few facts changed the hit rate by only 0.1 points, so content-based stays as it is.
  - [x] Score the models and a simple baseline on hidden ratings (`uv run python -m recommender.evaluate`, a few minutes).
  - [x] Give "Fans also liked" to item-based or SVD, whichever scores better. Item-based keeps it: a hidden favourite is in its picks twice as often (6.8% against 3.3%), and its predicted ratings are nearly as close (off by 0.799 stars against 0.794). Also, 14% of its picks are movies that fans rated below their own average, against about 30% for SVD.
  - [x] Build the hybrid, and try every blend from 0.0 to 1.0 in steps of 0.1. The best is 0.3 content-based and 0.7 SVD, on RMSE and on both curves. It fills the "Best of both" tab.
  - [x] Score all four models on the last part of the ratings, which nothing had used before, and save the scores and curves in `web/data/scores.json` for "How it works". The hybrid predicts ratings best (off by 0.791 stars, against 0.796 for SVD, 0.800 for item-based, 0.827 for content-based and 0.869 without a model). Item-based has a hidden favourite in its picks most often (6.9%, against 2.7% for the hybrid).
  - [x] Explain the baseline's hit rate next to the scores. The same ten famous movies on every page score 7.2%, about as much as item-based (6.9%), because people mostly rate famous movies. Item-based gets there with 4,614 different movies.
  - [x] Write the new Results and Conclusion from these numbers. The figure comes from `engine/notebooks/03-draw-scores.ipynb`.

- [x] **6. Card, SkipLink, Tabs and Rail in tenfoot-stream** (added 28 Dec): move them from `web/src/components/` to the shared library (entry 7 in [its list](https://github.com/pisethTang/tenfoot-stream/blob/main/docs/TODO.md)), then install them here. SkipLink is a link that jumps past the menu. Rail is a row that scrolls sideways with the arrow keys.

  > **Why there:** a component that two projects use only has to be built, tested and fixed once. Building them here first shows which options they need.
  >
  > **Watch out for:** Card has to accept a Next.js link and image from outside, so that the library doesn't depend on Next.js.

  - [x] SkipLink and Tabs: install version 0.3.0 and use the library's versions.
  - [x] Card: the library's version needed a picture file. Ours are drawn in code, so it got an option for that, and one to hide the title.
  - [x] Rail: the library's version got buttons for people with a mouse, and an option to hide the title.
  - [x] Install version 0.4.0, which has those options, and use its Card and Rail.

- [x] **4. Put a bare site online, with checks on every PR** (added 28 Dec): a plain movie page with about 20 sample movies, on a public link. The checks are unit tests, Playwright (a robot browser), axe (a tool that finds accessibility mistakes) and Lighthouse (a tool that scores page quality).

  > **Why now, with nothing to show yet:** if something in the setup doesn't work, there is one page to fix. Every PR after this gets its own test link, and mistakes are caught before the merge.

  - [x] Create `web/` with Next.js and TypeScript.
  - [x] Add the sample movies to `web/data/`, and check them with Zod (a library that checks that data has the right shape). The pages can then be built before the models are ready.
  - [x] Show a movie page (entry 7 was built at the same time).
  - [x] Add `checks.yml`, which runs lint, typecheck, unit tests and the build on every PR.
  - [x] Add Playwright, axe and Lighthouse to it. The robot browser makes a whole visit in Chrome, Firefox, Safari's engine and at phone size, once with the mouse and once with only the keyboard.
  - [x] Test two bugs that a person had to spot: drawings cut off on wide screens, and tabs that moved when they changed.
  - [x] Block merging until it passes.
  - [x] Connect Vercel, which hosts the site, to the `web/` folder.

- [x] **9. Item-based and SVD recommendations** (added 28 Dec): "Fans also liked", found from ratings alone. Item-based compares two movies by the people who rated both. SVD squeezes all the ratings into about 50 hidden patterns and compares movies by those.

  > **Why both:** item-based is easy to explain, but needs people who rated both movies. SVD can link two movies that few people have both rated.

  - [x] Item-based, with pairs that few people rated marked down, so that three people can't create a strong match. On MovieLens 32M (29 million ratings of the site's movies), the export takes about 80 seconds.
  - [x] Count only what people rated above their own average. With every rating, 36% of the picks were movies that fans of the first one had rated below their average, because movies that the same people dislike match too. Now it's 14%.
  - [x] SVD, with 50 patterns. It takes 11 seconds on the same ratings, and item-based takes 55.
  - [x] Test both on tiny tables whose answers are known.
  - [x] Compare their picks in `02-compare-fans-models.ipynb`. They agree on 4.8 of 12 on average, and SVD picks less popular movies. The site uses item-based until entry 10 scores both.

- [x] **5. Content-based recommendations** (added 28 Dec): "Similar movies", found by comparing director, cast, genre and theme. Rare features count for more than common ones.

  > **Why this model first:** it only needs facts about the movies, so it works before the rating-based models exist.
  >
  > **Watch out for:** the 2023 version treated numbers such as vote counts as words, and split directors into first and last names, so every "Frank" looked related.

  - [x] Look up each movie's details on Wikidata, using the IMDb IDs that MovieLens lists. They find 4,993 of the 5,000 most-rated movies, and TMDB IDs find 4,978.
  - [x] Score how alike each pair of movies is, with tests on a tiny table whose answers are known.
  - [x] Save the best matches to `web/data/`.

- [x] **3. Finish the docs and protect `main`** (added 28 Dec): bring the 2023 write-up in line with what is in this repo, write down what the site has to do, and only let changes into `main` through a PR.

  > **Why:** the docs are the first thing a visitor reads, so they should only describe work that exists. The rules on `main` matter once the site is live, because every merge there also updates it.

  - [x] Write this list.
  - [x] Cut the Results, Conclusion and Further work sections from the write-up. Entry 10 writes new ones from measured scores.
  - [x] Cut the old introduction and background, and the template instructions that were left in.
  - [x] Write a new introduction.
  - [x] Write [requirements.md](requirements.md): what the site does, and its targets for speed and accessibility.
  - [x] Merge the `revision` branch into `main` ([#1](https://github.com/pisethTang/Recommendation_Engine/pull/1)).
  - [x] Protect `main` with the same rules as [tenfoot-stream](https://github.com/pisethTang/tenfoot-stream).
  - [x] Open the PR for `feat/movielens-download` (entry 2).

- [x] **8. Search** (added 28 Dec): find any movie by typing, with or without a mouse.

  > **Why:** it is the quickest way to reach a movie someone knows, which is the best place to judge the recommendations from.

  - [x] Build the search box with the standard accessible pattern for suggestions (the ARIA combobox).
  - [x] Add `/api/search`, which checks the input and returns the top 8 matches, so the browser never downloads the whole list.

- [x] **7. Movie page** (added 28 Dec): the movie's details, with a tab for each kind of recommendation: "Similar movies", "Fans also liked" and "Best of both". Each card says why the movie was picked, such as "Same director".

  > **Why:** seeing the models side by side, with reasons, shows how they differ. One list without reasons asks people to trust it.

  - [x] Build the page, and hide a tab that has no data yet.
  - [x] Write the reason under each card.
  - [x] Design cards that look finished without posters, coloured by genre, and test that the text is readable on every colour.

- [x] **2. Download MovieLens** (added 28 Dec): one command downloads the ratings and checks that they arrived intact: `uv run python -m recommender.download ml-latest-small`, run from `engine/`. A first notebook, `01-explore-movielens.ipynb`, looks at what is in them.

  > **Why MovieLens:** it has real ratings from real people. It also lists a TMDB ID for all but 8 of the 9,742 movies in the small set, where the 2023 data had none for 3,659 of 9,497.
  >
  > **Why a script and a notebook:** the notebook is for trying ideas. Anything the site depends on goes in `engine/src/recommender/`, where it can be tested and run again.

- [x] **1. Make room for the new version** (added 28 Dec): move the 2023 project into its own folder, move the Python settings into `engine/`, and remove Streamlit, which ran the old app's page.

  > **Why:** a visitor can see at a glance what is new and what is from 2023.
