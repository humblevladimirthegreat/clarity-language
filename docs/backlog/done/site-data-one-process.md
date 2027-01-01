---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "learner",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-31 refill (scout S1): the site's data is made once, in one process with a warm parser, before VitePress builds the pages. The built site does not change.

It is `review` because it edits loaders under `docs/grammar/.vitepress/lib/`, which the epic's always-review list names. It changes no grammar page.

## Why it is slow

VitePress bundles each `*.data.ts` loader by itself (`loadConfigFromFile`, in the `vitepress:data` plugin of `node_modules/vitepress/dist/node/`). Each bundle holds its own copy of the parser, the tables and every in-process cache. So the loaders parse the same examples again, each with a cold parser.

## The change

1. Add a script, `scripts/lib/site-data.ts`, that imports seven loaders of `docs/grammar/.vitepress/lib/` in one process: `search-examples`, `translation-reference`, `llm-context`, `english-helper`, `flashcards`, `wizard` and `claritish-editor`. It calls each one's `load()` and writes `<name>.json` to a fresh folder that `tmpPath` names. VitePress passes the data through `JSON.stringify` itself, so the round trip changes nothing.
2. `scripts/publish-docs-extras.mjs` runs that script just before its `spawnSync` of `vitepress build` (line 48), and passes the folder to VitePress in an environment variable. When the script fails, the publish fails, and the exit codes in the command's help say so.
3. Each of the seven `load()` functions returns its parsed file when the variable is set, through one helper beside them. With the variable set and no file there, it throws: a loader never falls back to making its own.
4. Nothing sets the variable for `npm run dev`, which works as now.
5. Start the script as a child with the lookahead seed (`--import=./scripts/lib/lookahead-seed.ts`), so that its memory is free before VitePress starts. The seed file must stay out of the key of the `docs:publish` build job, as `seededJob` (`scripts/lib/build-jobs.ts:77`) keeps it out for a row with `seeds`. That job runs through `npm`, so it can't take `seeds` as it is: find how the new process's reads are recorded first. When the seed can't be kept out of the key, start the child without it, which costs about 9 s more of user CPU.
6. Refresh the job's read record with `npm run build-job-reads`, and correct the page that describes the publish step (`grep -rl docs:publish docs/meta`).

Leave out making the data while VitePress indexes the pages, which would hold more memory at once, and seeding the parser of `docs/grammar/.vitepress/config.ts`, which nobody has tried.

**Files:** the new `scripts/lib/site-data.ts` and its test, `scripts/publish-docs-extras.mjs`, the seven loaders and one helper beside them, `scripts/lib/build-jobs.ts` if the job's row changes, `scripts/lib/build-job-reads.json` (written by its command), and the page on the publish step.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-29/S1.md`, `## site-data-one-process`. Measured with a prototype:

| Step | User CPU | Wall |
|---|---|---|
| `vitepress build docs/grammar` today, two runs | 175.8 and 203.5 s | 101.9 and 114.0 s |
| the same with the data made before | 100.3 and 95.4 s | 62.3 and 57.1 s |
| making the data, parser seeded | 17.9 s | 11.3 s |
| making the data, parser cold | about 27 s | about 22 s |

- With the seed, a site build takes about 74 s less user CPU and about 37 s less wall time.
- `test` starts once every other build job has ended. In one of today's three build logs `docs:publish` was the longest job before it (130.1 s, the next 64.1 s), so there the tests would start sooner. In the other two `claims for the solver` took longer, so the gain is CPU alone.
- With the hashes in file names and the build time taken out, 620 of 621 groups of built files were the same. The other is the local search index, whose page order already changes between two builds of the same code.

## Definition of Done

- `npm run docs:publish` before and after gives the same site: the two `dist/` folders are equal once file-name hashes and the build time are taken out and the search index is compared as a set of entries.
- A test holds each JSON file equal to what its loader gives with the variable unset, and another holds that a loader throws when the variable is set and its file is missing.
- `npm test -- scripts/lib/build-jobs.test.ts scripts/lib/build-job-cache.test.ts` passes, and a second build with nothing changed skips `docs:publish`, while an edit of a file that only the new process reads makes it run.
- The commit message names the user CPU and wall time of `npm run docs:publish` before and after, and the build's peak memory (`MEM_GUARD_PEAKS=1`).
- `npm run verify` passes.
