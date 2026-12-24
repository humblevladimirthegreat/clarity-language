---
{
  "epic": "hygiene.md",
  "after": [
    "grammar-exceptions-audit",
    "knowledge-realizer-follow-ups-2026-12-24"
  ],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "dead-code",
  "audit": "review"
}
---
Delete six exports that nothing imports or uses, in three files, output unchanged.

**Findings:**

- `dead-exports: scripts/lib/design-search/estimate.ts:62: Caller is exported but nothing imports or uses it`
- `dead-exports: src/forms/word-codes.ts:61: codeJob is exported but nothing imports or uses it`
- `dead-exports: src/grammar/types.ts:18: FrameMember is exported but nothing imports or uses it`
- `dead-exports: src/grammar/types.ts:18: HookJob is exported but nothing imports or uses it`
- `dead-exports: src/grammar/types.ts:18: RejectionId is exported but nothing imports or uses it`
- `dead-exports: src/grammar/types.ts:1023: Placeholder is exported but nothing imports or uses it`

**The change.** Check each name again first with `npm run -s deps -- --uses NAME`, since the two stories this one waits on both edit `src/grammar/types.ts`; drop from the work any name that has gained a user, and say so in the report.

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. `scripts/lib/design-search/estimate.ts:61-62`: delete the type `Caller` with its doc comment. `scripts/lib/fresh-reader.ts` and `scripts/lib/design-search/learner.ts` each declare a type of the same name, which stay. The import of `CompleteResult` stays, since `readRates` takes one.
3. `src/forms/word-codes.ts:60-67`: delete the function `codeJob` with its doc comment. Its import of `jobOfCodeIn` stays (line 91 calls it).
4. `src/grammar/types.ts:18`: take `FrameMember`, `HookJob` and `RejectionId` out of the `export type { … }` list, which leaves `FrameFamily` and `FrameReach`. Each is declared elsewhere (`src/parse/scope.ts`, `src/parse/hook-jobs.ts`, `src/grammar/ids.generated.ts`), and its users import it from there. The `import type` lines above stay for each name the file itself uses; drop from them a name that `npm run -s typecheck` or the lint then calls unused.
5. `src/grammar/types.ts:1023`: delete the type `Placeholder`. The const `PLACEHOLDERS` it reads stays. The *Placeholder spellings* heading of `docs/meta/procedures/lexicon.md` is another thing, and so is the `FrameMember` that `docs/backlog/done/trait-badges-followups.md` names, which is `src/parse/scope.ts`'s: no page names one of these six exports.

**Files:** `scripts/lib/design-search/estimate.ts`, `src/forms/word-codes.ts`, `src/grammar/types.ts`

## Definition of Done

- `npm run -s hygiene -- --check dead-exports` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.

**Audit:** moved to review: its `areas` do not cover what it changes ([areas](../../meta/procedures/backlog.md#areas)): it names `engine`, which owns none of its three files by `scripts/lib/story-areas.ts`; `src/forms/word-codes.ts` and `src/grammar/types.ts` are `language`, and `scripts/lib/design-search/estimate.ts` is `tooling`. Its findings, line numbers, kind rules and effort hold.
