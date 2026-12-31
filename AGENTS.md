# Instructions for AI coding tools

A movie recommender. The Python code in `engine/` works out recommendations on a laptop and saves them as JSON. The Next.js site in `web/` is built from those files.

## Where things are

| Path | What it is |
|---|---|
| `engine/src/recommender/` | The models, the test that scores them, and the export |
| `engine/tests/` | Python tests |
| `engine/notebooks/` | For exploring and drawing charts. The site never depends on a notebook |
| `web/src/app/` | Pages, and the search route |
| `web/src/components/`, `web/src/lib/` | Components, and the code that reads the data. Unit tests sit next to the file they test |
| `web/e2e/` | Tests in real browsers |
| `web/data/` | Written by `engine/` |
| `docs/` | `TODO.md` (the plan and what's done), `requirements.md` (targets), `adr.md` (decisions), `data-model.md` (the JSON files), `releasing.md` (releases, and how to undo one) |

Before changing anything in `web/`, read [web/AGENTS.md](web/AGENTS.md) too. Next.js writes that file, so don't edit it.

## Commands

In `web/`, with Node 22 and pnpm:

```bash
pnpm install
pnpm dev                # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm test               # unit tests
pnpm build              # needed before the next two
pnpm test:browsers      # needs: pnpm exec playwright install chromium firefox webkit
pnpm test:lighthouse    # run it alone, because a busy computer makes pages look slow
pnpm test:live          # visits the live site, and runs by itself after every merge
```

In `engine/`, with uv:

```bash
uv run pytest
uv run python -m recommender.export      # writes movies.json and recommendations.json
uv run python -m recommender.evaluate    # writes scores.json, and takes a few minutes
uv run python -m recommender.posters     # writes posters.json, and needs TMDB_API_KEY in engine/.env
```

The first export downloads data that takes up about 900 MB, and takes about 15 minutes. Ask before you start it.

`.github/workflows/checks.yml` runs all the `web/` checks on every pull request. The Python tests don't run there, so run them yourself after any change in `engine/`.

## Rules

- **Never edit the JSON in `web/data/` by hand.** Change the Python code and export again. If a field changes, update `web/src/lib/catalogue.ts` or `web/src/lib/scores.ts`, and `docs/data-model.md`.
- **Only publish measured results.** Every score in the site or the docs has to match `web/data/scores.json`.
- **Test what you change.** Models are tested on tiny tables whose answers are worked out by hand.
- **Keep it usable with only a keyboard.** `docs/requirements.md` has the accessibility and speed targets.
- **Check the shared library first.** Cards, rows, tabs and the skip link come from `@tenfoot-stream/ui`. A fix to one of them belongs in that repo.
- **Style with CSS Modules.** Shared colours and sizes are variables in `web/src/app/globals.css`.
- **Write short, plain comments** that give a reason the code can't show.
- **Keep secrets out of the repo.** `.env` files are ignored by git.

## Branches and pull requests

- Give each change its own branch and pull request into `main`, named like `feat/…`, `fix/…` or `docs/…`. Commit messages start the same way, such as `feat: add the hybrid model`.
- Update `docs/TODO.md` in the same pull request.
- Merge with a merge commit, and keep the branch.
- Merging into `main` also releases the site, so ask the owner before every merge.
