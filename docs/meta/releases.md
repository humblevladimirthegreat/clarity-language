# Releases (editors)

The site deploys only from a release tag. Amplify builds the **`release`** branch and nothing else, and nobody commits to that branch: a pushed `v*` tag moves it.

## Releasing

Run **`npm run release`** on `main` ([`scripts/release.ts`](../../scripts/release.ts)). It:

1. fetches `origin`, and stops when `main` is behind `origin/main`;
2. pushes `main` when it is ahead;
3. tags `HEAD` with the next free date tag, `vYYYY.MM.DD` (a second release that day is `vYYYY.MM.DD.2`), annotated with the commits since the last release;
4. pushes the tag.

The **Release** workflow ([`.github/workflows/release.yml`](../../.github/workflows/release.yml)) then checks that the tagged commit is on `main`, and force-pushes `release` to it. Amplify sees `release` move and builds it with [`amplify.yml`](../../amplify.yml). Follow it with `gh run watch`, then in the Amplify console.

`npm run release -- --dry-run` prints the tag and its message and changes nothing.

**Rolling back:** `npm run release -- --at <tag or commit>` tags an older commit of `main` with a new date tag. `release` moves back to it. The commit must already hold the workflow file, since a tag push runs the workflow as the tagged commit holds it.

## What stops a deploy

- **A skip marker in the tagged commit's message.** Amplify skips a build when the head commit's message holds `[skip-cd]`, and GitHub runs no workflow for a push whose commit holds `[skip ci]` or the like. The script refuses such a commit; tag a later one, or an empty commit.
- **A commit that is not on `main`.** The script and the workflow both refuse it.

Commits carry no deploy marker: pushing `main` builds nothing.

## Only the user releases

A hook ([`scripts/hooks/deny-release.mjs`](../../scripts/hooks/deny-release.mjs), wired in `.claude/settings.json`) denies an AI session `npm run release`, making or deleting a tag, pushing a tag, pushing to `release`, and `gh release` changes. Listing tags and `--dry-run` pass. A session that finishes work tells the user it is ready to release.

## Amplify setup

In the Amplify console the app's production branch is `release`, with auto-build on; `main` is disconnected or has auto-build off. The default domain follows the branch (`release.<app id>.amplifyapp.com`); a custom domain maps to `release`. Rewrites and redirects belong to the app, not the branch ([public URL remaps](site-redirects.md)).
