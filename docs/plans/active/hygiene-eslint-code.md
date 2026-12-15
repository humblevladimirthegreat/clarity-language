**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight). *Decided by agent:* none yet.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1: `eslint.config.js` block for `scripts/**/*.{ts,mjs}` and `src/**/*.ts` with `@typescript-eslint/parser`, `eqeqeq`, `no-fallthrough`, `no-unused-vars` for imports | C1 | open |
| D2: each finding fixed, no output changed | C2 | open |
| D3: the build's `eslint` job runs the block and fails on a finding | C1 (job args), C2 (rules to `error`) | open |
| D4: the handoff records the job's time before and after, and a type-aware run's time | C3 | open |
| D5: `npm run verify -- --changed` passes | C3 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1**: `eslint.config.js` (new block, rules at `warn` so the job reports first), `scripts/lib/build-jobs.ts:128` (the `eslint` job's args gain `scripts` and `src`). Settles D1, half of D3.
2. **C2**: `scripts/llm-eval.ts:373` (the one `eqeqeq` slip), then `eslint.config.js` rules to `error`. Settles D2, D3.
3. **C3**: timings into this handoff (Facts), the full `verify`. Settles D4, D5.

## Open files

None yet.

## Facts

- Probe of the block with every rule on the whole tree (scripts, src, components), untyped, no cache: 27.3 s wall; 71 `eqeqeq` (70 are `== null` / `!= null`, one at `scripts/llm-eval.ts:373`), 13 `no-unused-vars`, all in `.ts` files and all ones `tsc` accepts (`noUnusedLocals` is on for `src/**/*.ts` and `scripts/**/*.ts`): mapped-type keys (`[K in …]`), an unused type parameter, and imports used only in `{@link}`. `no-fallthrough`: none. `.mjs` files: none.
- The `eslint` job before: `eslint docs/grammar/.vitepress/components`, no cache, 1.3 s wall.
- `@typescript-eslint/eslint-plugin` is not installed; only `@typescript-eslint/parser` (8.69) and its deps. ESLint is 10.
- Two `// eslint-disable-next-line no-control-regex` lines exist (`scripts/lib/verify.ts:37`, `scripts/lib/git-line-stats.ts:84`).

## Decisions settled

To settle in phase 1:

1. **`eqeqeq` and `== null`** (review later): the code uses `== null` 70 times as its null-or-undefined test, a habit, not a slip. Options: (a) `eqeqeq: ['error', 'always', { null: 'ignore' }]`; (b) plain `eqeqeq` and rewrite the 70 sites. Leaning (a), high.
2. **`no-unused-vars` on `.ts`** (review later): the core rule misreads TypeScript (mapped-type keys, `{@link}`-only imports), and `tsc`'s `noUnusedLocals` already fails on an unused import in a `.ts` file. Options: (a) the rule on `scripts/**/*.mjs` only, where nothing checks imports; (b) on every file, with disable comments on the 13 false findings. Leaning (a), medium.

## Decisions for the user

To put in the phase report once D1 to D3 have landed (blocking, a new dependency): whether to add `@typescript-eslint/eslint-plugin` for `no-floating-promises`, with the measured time of a type-aware run.
