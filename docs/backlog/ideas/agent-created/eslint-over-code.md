# ESLint over the code

**Status:** IDEA, 2026-12-14. From the follow-up of `backlog-store-types.md` P5.
**Related:** `eslint.config.js`, `scripts/lib/build-jobs.ts` (the `eslint` job), `scripts/lib/hygiene-linters.ts` (sonarjs under `npm run hygiene`), [fail loudly](../../../meta/code-layout.md#fail-loudly)

## Problem

ESLint lints only the site's Vue components: `eslint.config.js` gives rules to `docs/grammar/.vitepress/components/**/*.vue` alone, and the build's `eslint` job names that folder. A file under `scripts/` or `src/` matches no config, so `eslint scripts/x.ts` prints *File ignored* and checks nothing. The code's checks are `tsc`, the repo's own lints (`lint:fallbacks`, `lint:unused-results`, `lint:test-git` and the rest), and sonarjs, which runs only in `npm run hygiene` as a report. A slip that a stock rule catches (an unused import, a floating promise, a `==`) is found only by a reader.

## Sketch

Add a config block for `scripts/**/*.{ts,mjs}` and `src/**/*.ts` with the TypeScript parser and a short rule list, run by the build's `eslint` job beside the components. Start it reporting, clear what it finds, then make it fail, as the page checks do.

## Open questions

1. **Which rules.** (a) A handful that the repo's lints and `tsc` do not cover: `no-floating-promises`, `no-unused-vars` for imports, `eqeqeq`, `no-fallthrough`; (b) `@typescript-eslint`'s `recommended-type-checked` set, trimmed. **Recommendation:** (a) (medium): each rule is one the code already follows by habit, so its findings are slips, and a type-checked set costs a second program over the whole tree on every build.
2. **Type information.** Rules such as `no-floating-promises` need the type checker, a second program beside `tsc`'s. (a) Take the type-aware rules and pay the time; (b) only rules that need no types. **Recommendation:** none yet: measure the job's time on the tree first.
3. **Where it fails.** (a) The build's `eslint` job; (b) a report under `npm run hygiene`, as sonarjs is. **Recommendation:** (a) (medium) once the first findings are cleared, since a report only warns.
