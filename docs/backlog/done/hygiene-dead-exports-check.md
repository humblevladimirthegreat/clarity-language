---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Add a `dead-exports` check to `npm run hygiene`: an export of a hand-written `.ts` or `.mjs` file under `src/` or `scripts/` that nothing imports or uses, so the hygiene refill finds dead code the way it finds a file past the ceiling, and writes it as a `dead-code` story.

**Why review.** A new check (`other`), and its false positives decide whether its findings are worth a story: the check is worth running only while most of its findings are worth a fix ([adding a check](../../meta/hygiene-checks.md#adding-a-check)).

## Evidence

Dead code has no check today. The optimization refills found it by hand: `optimization-refill-2026-12-16` swept with `npm run -s deps -- --importers FILE` over 960 files, then `git grep -cw NAME -- src scripts`, and found 20 unused names; the stories `dead-exports-engine`, `dead-exports-tools` and `hygiene-dead-exports` came from such sweeps. Structure now belongs to `hygiene.md`, whose refill reads only `npm run hygiene`.

## The change

1. **The check.** In `scripts/hygiene.ts`, add an entry `dead-exports` to `CHECKS`, after `soft-target`: for each exported top-level declaration of a hand-written `.ts` / `.mjs` file under `src/` and `scripts/` (not `src/generated/`, not a test file), a finding when no other file imports it and its own file never uses it. Reuse the import graph and the reference search `npm run deps` already has (`--importers`, `--uses`, in `scripts/lib/deps.ts`); never a second parser. A finding is `dead-exports: FILE:LINE: NAME is exported but nothing imports or uses it`.
2. **What counts as a use.** An import from any file the language service sees (`src/`, `scripts/`, tests, the site's `.vitepress`), a re-export that something imports, and a dynamic `import()` or a name a script entry reads. A browser entry's export (`docs/meta/code-layout.md`, browser entries), a `.d.mts` declaration and a default export of a config file are uses from outside; leave them out rather than report them. Measure on the repo: list every finding the first run gives in the handoff, each marked dead or wrong, and narrow the check until the wrong ones are none or a named few.
3. **The epic.** In `docs/backlog/epics/hygiene.md`: a `dead-exports` bullet in `## Charter` (delete an export nothing imports or uses), and in *The stories* step 1 a `dead-exports` finding is `dead-code`, ranked after `source-size`. The `dead-code` row of `## Kinds` exists.
4. **The page.** In `docs/meta/hygiene-checks.md` *The checks*, a line for `dead-exports`.
5. **Tests.** In `scripts/hygiene.test.ts`, a fixture tree with an export used by another file, one used only in its own file, one re-exported and imported, and one unused: only the last is a finding.

## Files

`scripts/hygiene.ts`, `scripts/hygiene.test.ts`, possibly `scripts/lib/deps.ts`, `docs/backlog/epics/hygiene.md`, `docs/meta/hygiene-checks.md`.

## Definition of Done

- `npm test -- scripts/hygiene.test.ts` passes, with the new cases.
- `npm run -s hygiene -- --check dead-exports` runs on the repo, and the handoff lists each finding, marked dead or wrong, with no wrong finding left unexplained.
- `npm run -s hygiene -- --help` lists `dead-exports`.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes.
