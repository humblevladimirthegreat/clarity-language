---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "dead-code",
  "audit": "review"
}
---
Delete the 12 exports under `src/` that nothing imports and their own file never uses, across 8 files.

**Findings:**

- `dead-exports: src/find/english.ts:19: ENTRY_KINDS is exported but nothing imports or uses it`
- `dead-exports: src/game/build.ts:32: pathPages is exported but nothing imports or uses it`
- `dead-exports: src/lint/allowlist.ts:15: Checkpoint is exported but nothing imports or uses it`
- `dead-exports: src/parse/llm-examples.ts:43: splitFreeEnglish is exported but nothing imports or uses it`
- `dead-exports: src/parse/morph-gloss.ts:178: parseForGloss is exported but nothing imports or uses it`
- `dead-exports: src/parse/tokenize.ts:183: TokenPayload is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: AnaphorKind is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: LinkKind is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: PairKind is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: ReadingId is exported but nothing imports or uses it`
- `dead-exports: src/realize/meaning.ts:13: SharedRole is exported but nothing imports or uses it`
- `dead-exports: src/realize/numbers.ts:140: numberOnRLeaf is exported but nothing imports or uses it`

**The change.**

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. For each name, confirm it is still unused: `npm run -s deps -- --uses NAME FILE` finds no reference outside its declaration, and `grep -rlw NAME docs` finds no page outside `docs/plans/` that names it. Leave a name that has gained a use.
3. Where the finding's line is a declaration, delete the declaration with its doc comment: `Checkpoint` (`src/lint/allowlist.ts:15`), `parseForGloss` (`src/parse/morph-gloss.ts:178`), `numberOnRLeaf` (`src/realize/numbers.ts:140`). Where it is an `export { … }` or `export type { … }` list that passes on an imported name, delete only that name's entry: `src/find/english.ts:19` (`ENTRY_KINDS`), `src/game/build.ts:32` (`pathPages`), `src/parse/llm-examples.ts:43` (`splitFreeEnglish`), `src/parse/tokenize.ts:183` (`TokenPayload`), and `src/realize/meaning.ts:13` (`AnaphorKind`, `LinkKind`, `PairKind`, `ReadingId`, `SharedRole`; `FrameFamily` and `NumberStem` stay).
4. Remove an import the deletion leaves unused, when `npm run -s typecheck` reports one. Nothing else changes.

**Files:** `src/find/english.ts`, `src/game/build.ts`, `src/lint/allowlist.ts`, `src/parse/llm-examples.ts`, `src/parse/morph-gloss.ts`, `src/parse/tokenize.ts`, `src/realize/meaning.ts`, `src/realize/numbers.ts`

## Definition of Done

- `npm run -s hygiene -- --check dead-exports` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.

**Audit:** moved to review: `areas` names only `engine`, but the story deletes exports (an exported function and types, a major change by `backlog.md#areas`, which `backlog -- areas` also measures as major) in `language` files (`src/parse/llm-examples.ts`, `src/parse/morph-gloss.ts`, `src/parse/tokenize.ts`) and `tooling` files (`src/find/english.ts`, `src/lint/allowlist.ts`); all 12 findings reproduce.
