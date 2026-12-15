---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Lint `scripts/` and `src/` with ESLint, a short list of stock rules that the repo's own lints and `tsc` do not cover, run by the build's `eslint` job. From the idea `eslint-over-code.md` (2026-12-14), the follow-up of `backlog-store-types.md` P5.

**Related:** `eslint.config.js`, `scripts/lib/build-jobs.ts` (the `eslint` job), `scripts/lib/hygiene-linters.ts` (sonarjs under `npm run hygiene`), `docs/meta/code-layout.md#fail-loudly`.

## Problem

ESLint lints only the site's Vue components: `eslint.config.js` gives rules to `docs/grammar/.vitepress/components/**/*.vue` alone, and the build's `eslint` job names that folder. A file under `scripts/` or `src/` matches no config, so `eslint scripts/x.ts` prints *File ignored* and checks nothing. The code's checks are `tsc`, the repo's own lints (`lint:fallbacks`, `lint:unused-results`, `lint:test-git` and the rest), and sonarjs, which runs only in `npm run hygiene` as a report. A slip that a stock rule catches (an unused import, a floating promise, a `==`) is found only by a reader.

## Design

- **Which rules** (the idea's recommendation a, medium): a handful the repo's lints and `tsc` do not cover, each one the code already follows by habit, so its findings are slips: `eqeqeq`, `no-fallthrough`, `no-unused-vars` for imports, and `no-floating-promises`. Not `@typescript-eslint`'s `recommended-type-checked` set.
- **A config block** for `scripts/**/*.{ts,mjs}` and `src/**/*.ts` with `@typescript-eslint/parser` (already a dependency), run by the build's `eslint` job beside the components. It starts reporting, the findings are cleared, and then it fails, as the page checks did.
- **Where it fails** (recommendation a, medium): the build's `eslint` job, once the first findings are cleared, since a report only warns.
- **Type information.** The idea gave no recommendation: measure the job's time on the tree first. The rules that need no types land in this story. `no-floating-promises` needs the type checker and `@typescript-eslint/eslint-plugin`, which the repo does not have; a new dependency is the user's, so the owner measures a type-aware run's time on the tree (with the parser's project service) and puts the plugin to the user with that measure, as a blocking decision in its phase report, after the rules that need no types have landed.

## Definition of Done

- `eslint.config.js` has a block for `scripts/**/*.{ts,mjs}` and `src/**/*.ts` with `@typescript-eslint/parser` and the rules `eqeqeq`, `no-fallthrough` and `no-unused-vars` for imports, and `eslint scripts/x.ts` no longer prints *File ignored*.
- Each finding of those rules on the tree is fixed, with no output changed.
- The build's `eslint` job runs the block and fails on a finding.
- The handoff records the job's time before and after, and the time of a type-aware run on the tree.
- `npm run verify -- --changed` passes.

## Open decisions

1. **`no-floating-promises`**: a dependency, or custom code in its place?
   a. Add `@typescript-eslint/eslint-plugin` and a type-aware ESLint block: each build pays about 18 s, since a typed rule's result cannot be trusted from the cache.
   b. No dependency: generalize the dropped-promise rule in `scripts/lint-unused-results.ts`, which already runs in the `lint typed` job's shared TypeScript program, at almost no extra build time.
   c. Neither: land the story as it stands.
   **Recommendation:** (medium) b: the type checker already runs once per build, so a promise rule there costs nothing per build, while (a) adds about 18 s to every build.

   **User decision (2026-12-15):** b: the type checker already runs once per build, so a promise rule there costs nothing per build, while (a) adds about 18 s to every build.
