---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "dead-code",
  "audit": "auto"
}
---
Delete nine exports that nothing imports or uses, in five files, with what only they use, output unchanged.

**Findings:**

- `dead-exports: scripts/lib/checkouts.ts:29: gitDirOf is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/checkouts.ts:50: runCheckout is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/checkouts.ts:69: cloneCheckouts is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/checkouts.ts:74: mainOf is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/git-run.ts:69: gitPatient is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/git-run.ts:115: gitInput is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/models/adapters/openai-compatible.ts:94: loadLlmConfig is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/models/names.ts:29: isModelName is exported but nothing imports or uses it`
- `dead-exports: src/plan/unknowns.ts:126: allSteps is exported but nothing imports or uses it`

**The change.** Check each name again first with `npm run -s deps -- --uses NAME`, and leave one that has gained a use. The queue runner's package (`.runner/node_modules/story-runner/`) has files of its own by some of these names, and imports none of these. No page names one of the nine but done stories under `docs/backlog/done/`, which stay as they are.

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. `scripts/lib/checkouts.ts`: delete `gitDirOf` (28-36), `runCheckout` (45-55), `cloneCheckouts` (65-71) and `mainOf` (73-78), each with its doc comment. `mainCheckout` (38-43) is used by the last two alone, so it goes too. The three types and `checkoutAt` stay. Drop the imports left unused, and the header's clause on `cloneCheckouts`.
3. `scripts/lib/git-run.ts`: delete `gitPatient` (63-76) with `INDEX_LOCK_RETRIES` and `INDEX_LOCK_PAUSE_MS` (59-61), which only it reads, and `gitInput` (114-117). The type `GitInputRun` stays, since `gitWithEnv` returns a runner of that type under the key `gitInput`. Correct the header and the comment on `GitInputRun`, which name the deleted function.
4. `scripts/lib/models/adapters/openai-compatible.ts:94-106`: delete `loadLlmConfig`. `resolveLlmConfig` stays (`registry.ts` calls it).
5. `scripts/lib/models/names.ts:28-31`: delete `isModelName`. `MODEL_NAMES` stays, since `registry.test.ts` holds it to the registry.
6. `src/plan/unknowns.ts:125-126`: delete `allSteps`. `stepsOf` stays (line 150 calls it).
7. Run `npm run -s hygiene -- --check dead-exports` again: a name that it now lists in these files fell dead with one of the nine, and goes too, under the same check.

**Files:** `scripts/lib/checkouts.ts`, `scripts/lib/git-run.ts`, `scripts/lib/models/adapters/openai-compatible.ts`, `scripts/lib/models/names.ts`, `src/plan/unknowns.ts`

## Definition of Done

- `npm run -s hygiene -- --check dead-exports` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
