**Status:** IN PROGRESS, 2026-12-15, phase 1 done, parked on decision 1 below. *Decided by agent:* 2026-12-15, `eqeqeq` ignores `== null`, the code's null-or-undefined test (high, not flagged), *hygiene-eslint-code: decide eqeqeq null option (agent, high)*; 2026-12-15, `no-unused-vars` checks the `.mjs` files only, since `tsc` covers `.ts` (medium, not flagged), *hygiene-eslint-code: decide no-unused-vars on .mjs only (agent, medium)*.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1: `eslint.config.js` block for `scripts/**/*.{ts,mjs}` and `src/**/*.ts` with `@typescript-eslint/parser`, `eqeqeq`, `no-fallthrough`, `no-unused-vars` for imports | C1 | holds |
| D2: each finding fixed, no output changed | C2 | holds |
| D3: the build's `eslint` job runs the block and fails on a finding | C1, C2 | holds |
| D4: the handoff records the job's time before and after, and a type-aware run's time | C3 | holds (Facts) |
| D5: `npm run verify -- --changed` passes | C3 | holds |

## Done items that hold

- D1: phase 1, C1 (`eslint scripts/build.mjs` lints the file, no *File ignored*).
- D2: phase 1, C2: with `{ null: 'ignore' }` no `eqeqeq` finding is left, `no-fallthrough` had none, and `no-unused-vars` on `.mjs` had none; two `eslint-disable-next-line no-control-regex` comments that no config used were dropped.
- D3: phase 1, C2: a probe `.mjs` with `a == 2`, or an unused import, makes `eslint` exit 1.
- D4: Facts below.
- D5: phase 1, `verify --changed` PASS after C1 and C2; full `verify` PASS at the phase's end.

## Closed files

- `scripts/lib/build-jobs.ts`
- `scripts/lib/git-line-stats.ts`
- `scripts/lib/verify.ts`

## Clusters left

The Definition of Done holds; what is left hangs on decision 1.

1. **C4**, by the answer: (a) `package.json`, `package-lock.json`, `eslint.config.js`: install `@typescript-eslint/eslint-plugin` as a dev dependency, add a block for `scripts/**/*.ts` and `src/**/*.ts` with `parserOptions: { projectService: true, tsconfigRootDir }` and `@typescript-eslint/no-floating-promises`, fix its findings, and keep typed files out of `--cache` or accept its staleness; (b) `scripts/lint-unused-results.ts` and its test: a general rule for an expression statement whose type is a promise, neither awaited, returned nor written `void` with a comment; (c) nothing.
2. **Land** the story ([a story that lands](../../meta/procedures/conducting.md#a-plan-that-lands)).

## Open files

- `eslint.config.js`: complete for D1 to D3; only C4 (a) reopens it, appending its typed block after the `no-unused-vars: 'off'` block at the end of the array.

## Facts

- The config: `codeFiles = ['scripts/**/*.{ts,mjs}', 'src/**/*.ts']`, one block with `tsParser`, `globals.node`, rules `eqeqeq: ['error', 'always', { null: 'ignore' }]`, `'no-fallthrough': 'error'`, `'no-unused-vars': ['error', { vars: 'all', args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }]`; then a block for `scripts/**/*.ts` and `src/**/*.ts` turning `no-unused-vars` off.
- The `eslint` job (`BUILD_JOBS`, label `eslint`): `eslint --cache --cache-location tmp/cache/eslint docs/grammar/.vitepress/components scripts src`. It has no read record; `cache: { own: "eslint --cache" }`.
- **Job time before** (`docs/grammar/.vitepress/components` only, no cache): 1.3 s wall.
- **Job time after**, no cache: 10.7 to 13.6 s wall (21 s CPU) over about 1,560 files; with a warm cache: 0.7 s.
- **Type-aware run** (`projectService: true` for the `.ts` files, no type-aware rule, no cache): 17.1 to 19.8 s wall (33 to 34 s CPU). `.mjs` files cannot go through the project service: `tsconfig.json` includes only `.ts`, and the default project takes at most 8 files. A type-aware rule's finding in one file can depend on another file, so `--cache` can keep a stale pass.
- Probe of every rule before the decisions: 71 `eqeqeq` (all `== null` / `!= null`), 13 `no-unused-vars` in `.ts` (mapped-type keys, an unused type parameter, imports used only in `{@link}`), all accepted by `tsc`'s `noUnusedLocals`.
- `scripts/lint-unused-results.ts` already flags dropped promises of named run-queue functions, in the `lint typed` job's one shared TypeScript program.

## Decisions settled

- **`eqeqeq` and `== null`** (review later, high): the code uses `== null` 70 times as its null-or-undefined test, a habit, not a slip; `{ null: 'ignore' }` keeps it, and every other `==` fails.
- **`no-unused-vars` on `.mjs` only** (review later, medium): `tsc`'s `noUnusedLocals` already fails on an unused import in a `.ts` file, and the core rule misreads TypeScript (13 false findings). On `.mjs`, which `tsc` does not read, it is the only check.
- **Stale disable comments** (autonomous, code shape): the two `no-control-regex` disable comments disabled a rule no config runs, and ESLint reported them as unused directives.

## Decisions for the user

1. **`no-floating-promises`** (blocking: a dependency, or custom code in its place). (a) Add `@typescript-eslint/eslint-plugin` and a type-aware block: each build pays about 18 s wall, since a typed rule cannot trust the cache. (b) No dependency: generalize the dropped-promise rule of `scripts/lint-unused-results.ts`, which already runs in the `lint typed` program, at almost no extra time. (c) Neither. **Recommendation:** (medium) (b): the type checker is already built once per build, and a promise rule there costs nothing per build, where (a) costs every build about 18 s.
