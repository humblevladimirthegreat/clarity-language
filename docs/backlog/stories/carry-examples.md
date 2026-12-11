---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "grammar",
  "audit": "review"
}
---
Give the carried-frame and supposition constructions an example on their home sections and a drill item each, so whole-corpus `npm run -s lint:ageben` passes again.

**Items**

- 2026-12-09 (`realizer-gaps-numbers-cites.md` P1): whole-corpus `lint ageben` fails on the branch with no change of its own: `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` (anchors `evidentiality.md#carry-forward`, `holder.md#naming-a-holder`, `notional.md#notional-as-if-framing`) are used on no page, taught in no home section and practiced in no drill (16 keys), likely since `reader-fixes.md` gave carried frames and suppositions their `link` rows; add an example on each anchor and a drill item, or drop the constructions. The baseline missed it because its build died at `vue-tsc` before `lint ageben` ran, so every scoped check reports the keys as new.
- 2026-12-10 (`backlog-store-switch.md` P3): `npm run -s lint:ageben` fails on `main` as rebased before the phase: the constructions `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` are exercised by no page (anchors `evidentiality.md#carry-forward`, `holder.md#naming-a-holder`, `notional.md#notional-as-if-framing`), with the learning-order and drill-coverage issues that follow from them (16 verify keys).

**The change.**

1. Confirm the failure: `npm run -s lint:ageben` lists `resolve.carry.channel`, `resolve.carry.holder`, `resolve.carry.notional` and `resolve.supposition` as used on no page (checked at the refill, 2026-12-10: all four still fail, with the learning-order and drill-coverage lines that follow).
2. Add examples rather than drop the constructions: the pages teach carrying (`docs/grammar/intermediate/evidentiality.md` `### Carrying a channel forward {#carry-forward}`, line 574; `docs/grammar/intermediate/notional.md` `{#notional-as-if-framing}`, line 18, with the carry prose at line 60; `docs/grammar/intermediate/holder.md` `#naming-a-holder`), so the lint only lacks a two-sentence example the detector reads. On each anchor add one multi-sentence example in which a later bare statement keeps the frame (channel, holder, NOTIONAL), and on `notional.md#notional-as-if-framing` one where a NOTIONAL question asks inside an earlier supposition. Check each with one batched `node scripts/parse.mjs --llm-prompt` call, and that the lint now names the key as used; if an example the parser reads as carried is still reported unused, the gap is in how the lint collects multi-sentence examples, and the story parks with that finding.
3. Add a drill item for each key under the `### Practice {#intermediate-practice}` section of `evidentiality.md` (line 753), `notional.md` (line 149) and `holder.md` (line 408).
4. Update each page's agent summary if its examples list changes.

**Files:** `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/holder.md`.

## Definition of Done

- `npm run -s lint:ageben`
- `npm run verify -- --changed`
