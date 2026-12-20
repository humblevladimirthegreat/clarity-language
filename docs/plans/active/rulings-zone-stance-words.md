**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

The story's four decisions are the user's, settled 2026-12-20; its change list (steps 1 to 7) is the spec. Every Done item is a check over the whole change, so each needs both clusters.

- D1 (`npm run engine-diff -- --diff`): C1, C2. Open.
- D2 (`npm run round-trip -- --check`): C1, C2. Open.
- D3 (`npm test`): C1, C2. Open.
- D4 (`npm run build`): C1, C2. Open.
- D5 (`npm run verify -- --changed`): C1, C2. Open.

- C1 (D1, D2, D3, D5): landable (the parser already accepts every sentence; C1 changes readings, the zone frame, the realizer and solver facts, with their rows and tests).
- C2 (D4, D5): landable (two pages' sentences and agent summaries).

Forecast: C1 ~55k, C2 ~12k by `outline --cluster`, one context; with the close for grammar rows, 2 phases, the story's `size`. No resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the engine** (steps 1 to 5 and 7; D1, D2, D3, D5): `src/interpret/read.ts:250-430` (zone case of `readHook`, `sayParty`), `src/parse/scope.ts:580-620` (zone frame), `src/realize/details.ts:200-240` (`zoneStance`), `src/interpret/translate-say.ts:100-300` (`wrapOf`, `zoneOf`), `src/interpret/evidence.ts:60-120` (read, `evidenceOf`), `src/interpret/solve-questions.ts:360-380`, `src/grammar/types.ts:940-980` (rule kinds), `src/grammar/knowing/channels.ts:1-140` (row `overlay.evidential.th`), `src/grammar/residue/contrary.ts:1-135` (row `sentence.hookUnit.zone`), the interpreter and round-trip tests.
2. **C2, the pages** (step 6; D4, D5): `docs/grammar/intermediate/contrary-to.md:178-231` (`#channel-zone`), `docs/grammar/intermediate/dated-channel.md:34-242` (`#counting-from-now`), their agent summaries.

## Open files

None yet.

## Facts

- Decision 1 (b): after `uom`, grounds `G` write `holds(G)` and `grounds(G, channel(Gloss, H))` beside `against(T, channel(Gloss, H))`.
- Decision 2 (b) with decision 4 (a): a channel's `bl-` source writes a data fact `source(Id, S)` beside `via`; an offset or date writes `at(Id, When)`; the zone writes the same facts for its channel. No rule reads them.
- Decision 3 (a): an offset or a date after `uom` and a channel or PLAN dates the event.

## Decisions settled

- Decisions 1 to 4 of the story: settled by the user, 2026-12-20, as the story records.
