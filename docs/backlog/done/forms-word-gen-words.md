---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-word-gen-compounds"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null
}
---
Split from `forms-word-shapes` on 2026-12-19 at the user's word: the second of two steps that generate the word shapes of `src/parse/word.peggy` (`forms-from-rows.md#word-shapes`). Story `forms-word-gen-compounds` built the generator and generated the x-word families; this story generates the other 21 word-shape rules with it. The number body stays hand-written until story `forms-number-shapes`.

Effort is `xhigh`: a generated grammar that differs from the hand-written one on a string no example holds would pass `engine-diff` unseen, and only the differential test stands against it.

**The 21 rules**, with the priority or function phase 1 of `forms-word-shapes` found for each:

- **The top level:** `Word` (its five families match no string in common), `writingSpan` (names `spanNotBlank`, `spanEnding`), `WritingMarks`, `freeNumber` (names `endingAfterBody`), `WritingEndingMark`, `hook`, `HookForm`, `citation` (the plain root before the hook compound: `erulal`; alternative 3 names `spanEnding`), `numberCitation` (names `citedNumberHasBody`, `endingAfterBody`).
- **Prefixed words:** `prefixedWord` (names `blBodyOk`, `bodyPosOk`), `PrefixedBody` (`plainContent` before `hookCompound`: `verulal`), `RolePrefix` (hosted `bl-` before the bare PoS), `tagWord`, `sayWord`.
- **Joins and plain words:** `hookedJoin`, `HookedJoinHook` (the listed hook before the fallback), `joinMarker` (its first three alternatives match `arl` and `arth` with one analysis), `plainContent` (`ClusterRoot` before `ContentRoot`: `zabalbbal`), `NounEnding` (`-ln` before `-l`), `PluralSuffix`, `ClusterRoot` (names `clusterRootOk`).

The span payload scanner and the hook-compound split stay hand-written in the template as named functions (`spanPayload`, `splitHookCompound`). The generator writes the `probe_*` rules too: `probe_prefixedJoin` has no hosted `bl-` alternative, and `probe_prefixedX` and `probe_prefixedPlain` leave out `blBodyOk` and `bodyPosOk` where the body family makes them always true; a probe with a `bl-` alternative would add a `bodyJoin` hit for `blar`, which the ambiguity checker reads.

## Definition of Done

- The 21 rules and the `probe_*` rules are generated from their shape rows, and the template holds by hand only the frame, the named-function rules, the number body and the generated blocks.
- The parser as the story found it is kept under another name, and the differential test of story `forms-word-diff` runs it beside the generated one: each string gets the same analysis or the same rejection with the same message.
- The kept parser is deleted in the story's last commit, after the differential test has passed on the final generator.
- `src/parse/word.test.ts` passes with no test changed.
- [Grammar tables](../../meta/grammar-tables.md) states which rules are generated and which stay in the template, each with its reason.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
