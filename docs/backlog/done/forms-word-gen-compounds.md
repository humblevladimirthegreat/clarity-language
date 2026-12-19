---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-word-shapes",
    "forms-word-diff"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null
}
---
Split from `forms-word-shapes` on 2026-12-19 at the user's word: the first of two steps that generate the word shapes of `src/parse/word.peggy` from the shape rows story `forms-word-shapes` writes (`forms-from-rows.md#word-shapes`). It builds the generator and generates the x-word families with it; story `forms-word-gen-words` generates the rest. The rules not yet generated stay hand-written in the template, which the epic's *Stopping short* allows.

Effort is `xhigh`: a generated grammar that differs from the hand-written one on a string no example holds would pass `engine-diff` unseen, and only the differential test stands against it.

**The x-word families** are 14 rules: `xWord` (whose order puts `ValueCompound` before `LateralCompound`: `guwathamam`), `RolePointer`, `RoleCompound`, `HookPrefix`, `ValueCompound`, `LateralCompound`, `AbilityCompound`, `NumericPrefix` (which names `numericBodyOk`), `OrdinaryCompound`, `CompoundHost`, the aliases `HookPrefixVowels` and `SeamVowel`, and the root parts `ContentRoot` and `RootTail`. The citation's compound alternative names the same families.

**How the generator writes them.** Each row is emitted as the alternative it mirrors, part for part, with each predicate at the point it stands today, so peggy tries the same terminals at the same places and a rejection keeps its message. A phase 1 probe found that anchoring every top-level row at the word's end changes no string of 2.3M, so the generator may anchor them.

## Definition of Done

- `src/parse/word.peggy` is a template: a marker pair the generator fills with the rules of the shape rows, and the frame, the named-function rules, the rules not yet generated and the generated blocks as they stand.
- The 14 x-word rules are generated from their shape rows, between the markers, by `npm run grammar-sets -- --write`, and the build fails when the file is stale.
- For an inventory other than the default, the word parser is generated in the process from the same rows and template, with no file written.
- The parser as the story found it is kept under another name, and the differential test of story `forms-word-diff` runs it beside the generated one: each string gets the same analysis or the same rejection with the same message.
- The kept parser is deleted in the story's last commit, after the differential test has passed on the final generator.
- `src/parse/word.test.ts` passes with no test changed.
- [Grammar tables](../../meta/grammar-tables.md) states how the template and the generated rules are written.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
