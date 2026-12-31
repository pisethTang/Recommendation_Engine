# Resources

The pages that helped to build this, and what each one was for. [adr.md](adr.md) has the decisions they led to.

## Data

- [MovieLens 32M](https://grouplens.org/datasets/movielens/32m/) and [its README](https://files.grouplens.org/datasets/movielens/ml-32m-README.html): what the ratings contain, and the conditions for using them.
- [README of the small MovieLens set](https://files.grouplens.org/datasets/movielens/ml-latest-small-README.html): why published scores need the big set.
- [TMDB's API terms](https://www.themoviedb.org/api-terms-of-use): why the covers are drawn in code, and don't use TMDB's posters.
- [Movie on schema.org](https://schema.org/Movie): how to describe a movie so that search engines can read it.

## Next.js

- [Server and client components](https://nextjs.org/docs/app/getting-started/server-and-client-components): which code runs in the browser.
- [generateStaticParams](https://nextjs.org/docs/app/api-reference/functions/generate-static-params): building every movie page before anyone visits.
- [Content Security Policy](https://nextjs.org/docs/app/guides/content-security-policy): limiting what a page may load.
- [JSON-LD](https://nextjs.org/docs/app/guides/json-ld): putting those movie facts into a page.
- [productionBrowserSourceMaps](https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps): publishing the files that link built code back to ours.

## Vercel

- [The free plan](https://vercel.com/docs/plans/hobby), [deployment storage](https://vercel.com/docs/deployment-storage) and [deployment retention](https://vercel.com/docs/deployment-retention): the limits, and which older versions are kept.
- [Ignored Build Step](https://vercel.com/docs/project-configuration/project-settings#ignored-build-step): skipping a build when the site didn't change.
- [Instant Rollback](https://vercel.com/docs/instant-rollback): going back to the version before.
- [Protected Source Maps](https://vercel.com/docs/deployment-protection/protected-source-maps): why Sentry couldn't read our source maps at first.

## Sentry

- [What a DSN is](https://docs.sentry.io/concepts/key-terms/dsn-explainer/): the address that errors go to, and why it can be public.
- [Options](https://docs.sentry.io/platforms/javascript/configuration/options/) and [data collected](https://docs.sentry.io/platforms/javascript/data-management/data-collected/): choosing what is recorded about a visitor.
- [Hosting source maps publicly](https://docs.sentry.io/platforms/javascript/sourcemaps/uploading/hosting-publicly/): letting Sentry download them from the site.
- [Page speed from real visitors](https://docs.sentry.io/product/dashboards/sentry-dashboards/frontend/): what the speed numbers mean.

## Privacy and accessibility

- [Data protection explained](https://commission.europa.eu/law/law-topic/data-protection/data-protection-explained_en), by the European Commission: why an IP address is personal data.
- [Complete guide to Narrator](https://support.microsoft.com/en-us/accessibility/windows/narrator/complete-guide-to-narrator), by Microsoft: the screen reader that comes with Windows.

## Tools

- [uv](https://docs.astral.sh/uv/): installing Python and its packages.
- [AGENTS.md](https://agents.md/): one file of rules that many AI coding tools read.

## Videos

- [Movie Recommender System Project | Content Based Recommender System with Heroku Deployment](https://www.youtube.com/watch?v=1xtrIEwY_zY&t=2s), from the 2023 project.
