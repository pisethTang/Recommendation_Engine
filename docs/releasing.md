# Releasing

## How a change reaches visitors

```
pull request ──► checks pass ──► merge into main ──► Vercel builds it ──► live
                                                                           │
                                              a test visits the live site ◄┘
```

- **Before the merge:** [checks.yml](../.github/workflows/checks.yml) runs every test on GitHub, and Vercel gives the pull request its own test link.
- **After the merge:** [live.yml](../.github/workflows/live.yml) waits for Vercel, then visits the live site in a real browser. It searches, opens a movie, switches tabs, and checks the security headers.
- **A change outside `web/`** doesn't make a new version of the site. Vercel skips it (decision 13 in [adr.md](adr.md)).

## How you find out that something broke

| What happened | Who tells you |
|---|---|
| The new version doesn't work for anyone | GitHub sends an email that "Live site" failed |
| A page breaks for a visitor, or search fails | Sentry sends an email with the error, the page, and the commit it came from |

Four settings outside the code keep this working:

| Where | Setting | Why |
|---|---|---|
| Vercel, Environment Variables | `NEXT_PUBLIC_SENTRY_DSN`, for Production only | The address that errors go to. A change takes effect with the next release |
| Vercel, Deployment Protection | Protected Source Maps: off | Sentry needs the source maps to show the line we wrote. The live test fails if they are blocked |
| Sentry, the project's General settings | JavaScript source fetching: on | Lets Sentry download those source maps |
| Sentry, Security & Privacy | Prevent storing of IP addresses: off | Turning it on would stop Sentry from saving them |

## Going back to the version before

Go back first, and look for the cause afterwards. It takes under a minute, because Vercel still has the older version and doesn't build anything.

1. Open the project in Vercel. On the overview, choose **Rollback** (or **Instant Rollback**) in the Production Deployment tile.
2. It offers the version before this one. Write a reason, then **Continue**.
3. Check that the address is the live one, then **Confirm Rollback**.
4. Open the site and check that it works.

**From then on, merges don't go live.** Vercel does this so that the next merge can't bring the problem back.

After the fix is merged and its build is ready, choose **Manage** in the orange bar under the same tile, pick the fixed version and confirm. The bar disappears, and merges go live again from there.

## Going back further

The free plan only goes back one version. Rolling back a second time returns to the version you just left, because Vercel offers whichever one was live before. For anything older, undo the merge itself. This makes a new commit that takes the change out, and goes through a pull request like any other change:

```bash
git switch -c fix/undo-<what> origin/main
git revert -m 1 <merge commit>
git push -u origin fix/undo-<what>
```

`-m 1` says which side of the merge to keep: `main` as it was before.
