# Releases (editors)

The site deploys only from a release tag. Amplify builds the **`release`** branch and nothing else, and nobody commits to that branch: a pushed `v*` tag moves it.

## Releasing

Run **`npm run release`** on `main` ([`scripts/release.ts`](../../scripts/release.ts)); `npm run -s release -- --help` says what a run does and refuses, and gives `--dry-run` and `--at`. It pushes a date tag.

The **Release** workflow ([`.github/workflows/release.yml`](../../.github/workflows/release.yml)) then checks that the tagged commit is on `main`, and force-pushes `release` to it. Amplify sees `release` move and builds it with [`amplify.yml`](../../amplify.yml). Follow it with `gh run watch`, then in the Amplify console.

**The full check's age.** The script prints how old the last full pass of [`npm run full-check`](full-check.md) is, as the commit it tags records it ([the words](../../.runner/node_modules/story-runner/docs/standing-epics.md#passes-age)). The line is a warning when a check never passed, when the oldest pass is older than the limit (`PASSES_LIMIT_DAYS` in `.runner/node_modules/story-runner/src/lib/check-passes.ts`), or when the passes file cannot be read. It never refuses the release: only you release, and a fault that is live already may be the reason for it.

**Rolling back:** tag an older commit of `main` with `--at`, and `release` moves back to it. That commit must already hold the workflow file, since a tag push runs the workflow as the tagged commit holds it.

## What stops a deploy

- **A skip marker in the tagged commit's message** (`SKIP_MARKERS` in `scripts/release.ts`). Amplify or GitHub skips the build, so the script refuses such a commit; tag a later one, or an empty commit.
- **A commit that is not on `main`.** The script and the workflow both refuse it.
- **A stale git recording.** Before anything else, the script records every git scene again in memory (`npm run record-git -- --all --check`, [lean tests](testing.md#lean-tests)) and refuses when git now answers one otherwise, as a new git may; record them again (`npm run record-git -- --all`), run the tests, and commit.
- **A browser solver that does not bundle.** The script then builds `src/interpret/solve-browser.ts` with Vite (`scripts/lib/solve-browser-build.ts`), and refuses when the build fails, lacks clingo's worker or wasm, or loads the wasm in the entry chunk. `npm test` does not run this build.

Commits carry no deploy marker: pushing `main` builds nothing.

## Only the user releases

A hook ([`scripts/hooks/deny-release.mjs`](../../scripts/hooks/deny-release.mjs), wired in `.claude/settings.json`) denies an AI session `npm run release`, making or deleting a tag, pushing a tag, pushing to `release`, and `gh release` changes. Listing tags, `--dry-run` and `--help` pass. A session that finishes work tells the user it is ready to release.

## Amplify setup

In the Amplify console the app's production branch is `release`, with auto-build on; `main` is disconnected or has auto-build off. The default domain follows the branch (`release.<app id>.amplifyapp.com`); a custom domain maps to `release`. Rewrites and redirects belong to the app, not the branch ([public URL remaps](site-redirects.md)).
