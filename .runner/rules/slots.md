# Slots: this project

## The setup's heavy slot
<a id="setup-slot"></a>
<!-- when: adds=slots -->

- **`npm ci` is a heavy build.** The `setup` check is `npm ci`, run through `scripts/npm-ci.mjs`, which takes a heavy slot itself. So it counts among the heavy builds, which are capped apart from the story slots, across every checkout of the clone.

## What the load logs hold
<a id="load-log-lines"></a>
<!-- when: adds=overload -->

- **The memory guard's lines.** A job that ends writes its peak to `tmp/state/mem-guard.jsonl` when it is a full build (`npm run build`), a full verify (`npm run verify`, the `full` check) or a scoped check (`npm run verify -- --changed`, the `quick` check). A scoped check's `note` gives its size: its test files, lint jobs and pages.

## The hubs
<a id="the-hubs"></a>
<!-- when: adds=footprints -->

- **What is on the list.** `shared.hubs` in `.runner/project.json` holds the generated tables (`src/**/*.generated.ts`), the lexicon CSVs, the optimization ledger, `package.json`, `package-lock.json`, and the runner's pin (`.runner/package.json` and `.runner/package-lock.json`).
- **Grammar pages are not on it.** No part of `docs/grammar/` is a hub, its `cheat-sheets/` folder included. Two stories overlap on grammar pages and cheat sheets only where their maps name one page, or where one names the folder. A story that runs a tool rewriting pages across the folder names it: a respelling's `retie-docs`, a mover, `retarget-id`.

## The merge-safe files
<a id="merge-safe-files"></a>
<!-- when: adds=merge-safe-paths -->

- **`merge=union` files.** Follow-ups, the rulings ledger, test times and the round-trip ratchets are among them. `.gitattributes` has the whole list.
- **Files with a merge driver.** `merge=ageben-lexicon` is on the three lexicon CSVs, and `merge=ageben-sidebar` on `docs/grammar/.vitepress/lib/reading-order.json`.
- **`shared.mergeSafe`** holds two files. `AGENTS.md` is the hand-written one with rows: git merges rows that are not adjacent, and the run merger keeps both of two adjacent ones. `scripts/lib/test-doc-reads.json` is the record a tool writes: the run merger takes `main`'s side and then rewrites the branch's own entries ([rebasing onto `main`](../node_modules/story-runner/docs/conducting.md#rebasing-onto-main)).
- **Installing the drivers.** The npm `prepare` script, `node scripts/merge-drivers/install.mjs`, sets each driver in the clone's config, so `npm ci` installs them. `DRIVERS` in `install.mjs` is the one list. When `npm run backlog -- doctor` stops on `merge-driver`, run `install.mjs` to fix it.
