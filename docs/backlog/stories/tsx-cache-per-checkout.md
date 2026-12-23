---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `script-speed`, audit `auto`), from the 2026-12-23 refill (scout S1): give each checkout its own `tsx` compile cache folder for `npm test`, `npm run build` and `npm run verify`, so a process that loads a new or edited file no longer lists a folder of over a million entries first. No script's output changes.

## The change

`tsx` keeps every transformed file in one folder, `<tmpdir>/tsx-<uid>`. The first time a process writes an entry there, `tsx` lists the whole folder to delete old entries (`expireDiskCache` in `node_modules/tsx/dist/index-*.mjs`), and the process does not exit until the listing is done. An entry's key holds the source file's absolute path, so two checkouts never share one: the one folder buys no hits across checkouts, and the worktrees of past runs fill it.

1. In `scripts/lib/test-tmpdir.ts`, `makeRunTmp` links the run folder's `tsx-<uid>` to the shared `<base>/tsx-<uid>`. Link it to `<base>/ageben-tsx/<first 12 hex digits of the sha256 of the checkout's real path>/` in its place, made with `mkdirSync(…, { recursive: true })`. The checkout is a new parameter, which each caller passes as its own root. Keep the path short: `tsx` opens a Unix socket under `TMPDIR`, which worked with a `TMPDIR` of 86 characters and failed with `listen EINVAL` at 90.
2. **A run inside a run.** A full `verify` starts a build, which starts `npm test`; a folder each, one inside the other, would come to 79 to 85 characters under `/tmp`, right at that limit. So when `<base>/tsx-<uid>` is itself a link, `base` is an outer run's folder, and the inner run makes none: it uses the outer run's folder and cache, and removes nothing on exit. The outer run waits for what it starts, so the folder outlasts the inner run.
3. **The sweep.** Write the checkout's path in a small file beside each cache folder (`<hash>.path`), and have `sweepRunTmps` delete a cache folder, and its `.path` file, when the checkout it names no longer exists. Only `ENOENT` on the checkout counts as gone; any other error throws. It deletes nothing outside `<base>/ageben-tsx/`, and a cache folder with no `.path` file is left alone.
4. **The callers.** `scripts/test.mjs` (`sweepRunTmps`, `makeRunTmp` and the `exit` handler, lines 146 to 149) needs only the new argument. Do the same four steps in `scripts/build.mjs`, whose `run` (line 102) passes `process.env` to each job, and in `scripts/verify.ts`, whose `sh`, `shToFile`, `exec` and `runTestJob` all pass `process.env` on: sweep, make a run folder, set `process.env.TMPDIR`, remove it on exit. Do it after the run holds its heavy or test slot, as `test.mjs` does, so a run that waits holds no folder. A `verify --last` or `--wait`, which starts no job, makes none, and neither does the outer process of `verify --snapshot`: the verify it starts in the snapshot's checkout makes its own, for that checkout.
5. Rewrite the module comment of `test-tmpdir.ts` (lines 1 to 6), which says the cache is shared, and the comment on `makeRunTmp`.

An entry is never wrong, only unused, since `tsx` keys it by the file's text and path; a missing folder is a cold cache. Every use of `tmpdir()` in the scripts outside tests makes a folder of its own with `mkdtempSync` and needs nothing to last between runs (checked 2026-12-23 with `grep -rn "tmpdir()" scripts src`); check it again.

A script that `npm run` starts alone still uses the old shared folder, which shrinks as `tsx` expires its entries, about 8 days after this lands. Deleting that folder by hand is the user's choice and no part of this story.

**Files:** `scripts/lib/test-tmpdir.ts`, `scripts/lib/test-tmpdir.test.ts`, `scripts/test.mjs`, `scripts/build.mjs`, `scripts/verify.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23/S1.md`, `## tsx-cache-per-checkout`. `/tmp/tsx-1000` held 1,169,206 entries, 15 GB (`ls -f /tmp/tsx-1000 | wc -l`; 1,172,966 when counted again the same day). In a random sample of 1,728 of them, 88 % came from checkouts under `.claude/worktrees/` or `tmp/worktrees/`, over 687 worktree names, where 19 folders existed. A one-line `.ts` file run with `npx --no-install tsx`, three runs each:

| Case | User CPU | System CPU | Wall |
|---|---|---|---|
| file not in the cache, the shared folder | 2.28 to 2.33 s | 2.71 to 2.91 s | 7.8 to 9.8 s |
| the same file again (a hit) | 0.46 to 0.47 s | 0.12 to 0.13 s | 0.6 to 0.7 s |
| file not in the cache, `TMPDIR` a new empty folder | 0.45 to 0.49 s | 0.13 to 0.15 s | 0.6 to 0.7 s |

So each process that is the first to load a new or edited file pays about 4.5 s of CPU and 7 to 9 s on the clock. The same function is 3.2 s of the CPU profile of `src/forms/word-diff.test.ts` and 4.1 s of `src/forms/drill.test.ts`'s. How many processes pay it in one verify was not counted.

## Definition of Done

- `npm test -- scripts/lib/test-tmpdir.test.ts` passes, with new cases: two checkouts get two cache folders; a run inside a run makes no folder, uses the outer run's and leaves it in place on exit; the sweep removes the cache folder of a checkout that is gone, and leaves one whose checkout exists, one with no `.path` file, and everything outside `ageben-tsx/`.
- A scratch `.ts` file with a comment appended, run with `TMPDIR` set to a folder `makeRunTmp` made, takes under 1.5 s of user plus system CPU; the time is named in the merge commit, beside the same run with the machine's own temp folder.
- After an `npm test -- FILE`, an `npm run build`, an `npm run verify` and an `npm run verify -- --baseline --snapshot`, no `ageben-test-*` folder of theirs is left under the temp folder, and no `TMPDIR` they set was longer than one run folder's.
- `npm run verify` passes, with the same jobs and the same findings as the run's baseline.
