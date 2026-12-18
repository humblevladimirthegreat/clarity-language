# gap-classes-context-variants: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (context variants built beside slot variants, deduped and capped): C1, open.
- D2 (parsing context variants run under the variant ratchet; `--lower --accept` records the new keys): C2, open.
- D3 (triage report of rejected context variants by rejection id, no-id ones apart, printed by a flag): C2, open.
- D4 (`docs/meta/realizer.md#variants` describes context variants and the report): C3, open.
- D5 (`npm run round-trip -- --variants --check` passes): C2, open.
- D6 (`npm run verify -- --changed` passes): C3, open (each cluster checks it).

- C1 (D1): not landable (the corpus grows new trips before C2 sets the variant ratchet, so `--variants --check` fails).
- C2 (D2, D3, D5): landable.
- C3 (D4, D6): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1): `src/round-trip/variants.ts`, `src/round-trip/variants.test.ts`, `src/round-trip/trip-cache.ts`, `src/round-trip/trip-cache.test.ts`. Context candidates per statement example (question, denied, after `varn`, `bl-` item moved), tried before the slot candidates with their own cap and the shared gloss `seen`; a trip cache section for each example's context candidates and one for a rejected candidate's rejection id.
2. C2 (D2, D3, D5): `scripts/round-trip.ts` (a `--rejected` flag under `--variants`, help text), `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv` (written by `npm run round-trip -- --variants --lower [--accept KEY … --reason TEXT]`).
3. C3 (D4, D6): `docs/meta/realizer.md` (`#variants`, and `#trip-cache`'s list of what the file keeps).

## Open files

None.

## Facts

- `src/interpret/self-answer.ts` already exports `isStatement(reading)`, `questionOf(text, reading, tables)` (`yel` after a leading call) and `denialOf(text, reading)` (`vul` after a one-word verb, else undefined); C1 reuses them and does not edit that file.
- `rejectionOf(error)` in `src/parse/cli-report.ts` gives a `ConstructionError`'s rejection id, else undefined; a `SentenceParseError` or `WordParseError` may carry `shape` (a `WordShapeHit` with `id`), which is not a rejection id.
- `TurnRejected` keeps only the first line of the log's message, so the id comes from parsing the rejected text again (`parseWithTables`), for rejected context candidates only.
- The ratchet's `--accept` is refused for a key stored at 0 (rule 6 of `docs/meta/realizer.md#round-trip`), and most variant-ratchet keys are 0: a failing context variant under such a key (`edge:force` for a question, `joinSeries:u` for a denial) cannot be accepted. C2 finds out whether this happens; if it does, that is a decision (it would loosen a check).

## Decisions settled

1. **Which examples get context variants.** Autonomous (Code shape, Following the grammar): a doc example that is not a phrase, reads as one top-level reading, and that reading `isStatement`; multi-sentence examples are left out, since the question and the embedding wrap the whole text.
2. **The embedding.** Autonomous (Following the grammar): `varn` before the body, after a leading call, as `questionOf` places `yel` (`stand-in-roles.md#speech-act-verbs`: `varn zalazun vehohel.`); `varn yalazun …` is rejected by `turnMidSentence`.
3. **The list move.** Autonomous (Code shape): in the first run of two or more whitespace chunks that start with `bl` and end at a `b` join closer (`b` + vowels + ending), the first item moves to just before the closer (`hewem bl@<Ann> blodozel bal` → `hewem blodozel bl@<Ann> bal`).
4. **The cap.** Autonomous (Code shape): context variants have their own cap of 4 (one per context) beside `VARIANT_CAP`'s 6 slot variants, deduped by gloss in the same `seen`, so the slot corpus is unchanged.
5. **What counts as a rejection id.** Autonomous (Code shape): `rejectionOf`'s id; anything else (a word-shape hit included, shown with its row) is listed apart as having no id. A candidate that reads but has an `unread` entry is no rejection and is not listed.
