**Functional (what it does)**
- **FR1:** Browse a home page with search and rows of movies, such as most-rated and by genre.
- **FR2:** Search for a movie by typing part of its title, and pick from up to 8 suggestions.
- **FR3:** Open a movie page with its year, genres, director and cast.
- **FR4:** Compare three kinds of recommendations on that page: "Similar movies" (content-based), "Fans also liked" (item-based or SVD, whichever scores better) and "Best of both" (hybrid).
- **FR5:** See why each movie was recommended, such as "Same director".
- **FR6:** Read how the four models work and how well each one scores, on a "How it works" page.
- **FR7:** Do all of this with only a keyboard.

**Non-functional (how well)**

| Area | Target |
|---|---|
| Performance | LCP (when the main content becomes visible) under 2.5s; Lighthouse performance score of 90 or more |
| Accessibility | WCAG 2.2 AA (the standard accessibility checklist), with zero axe violations; Lighthouse score of 100 |
| Security | CSP (a list of what a page may load) and other security headers; search input checked on the server |
| Scale | About 5,000 movies, with pages built from saved results, so no model runs on the live site |
| SEO | JSON-LD (movie facts that search engines can read) on movie pages, a sitemap; Lighthouse score of 100 |
| Platform support | Current Chrome, Firefox and Safari, from phone to desktop sizes |
| Observability | Error tracking and real page speed (Sentry), and a short test of the live site after each release |
| Honest results | Every score comes from real ratings (MovieLens) that the model never saw, and is compared with a simple baseline |

