**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

- D1 (Part 1, verify test timing): C1, open.
- D2 (Part 2, page-readers aliases + `--write` commit): C2, open.
- D3 (Part 2, `planMove` aliased re-export, with a test): C3, open.
- D4 (Part 3, closed-words rows `uwenx`, `awanx`, `ayanx`, `aer`, `aor`, `uer`): C4, open.
- D5 (Part 3, `plurality.md#person-role-x` table-source marker, record lowered): C4, open.
- D6 (Part 3, `cheat-sheet-blocks --write` in its own commit): C4, open.
- D7 (Part 4, `git rm docs/plans/active/units.md`): C5, open.
- D8 (Part 4, `Partner.grounds` gone): C5, open.
- D9 (Part 4, `PLACEHOLDERS` drops `Say`): C5, open.
- D10 (Part 4, `contraryToStance` defined once, in `standing.ts`): C5, open.
- D11 (`npm run build` passes): C6, open.
- D12 (`npm run verify -- --changed` passes): C6, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1): `scripts/verify.ts:446-490` (`runJobs`, `Date.now()` times can go negative under a clock step: the failing line was `(-2.1s)`), `scripts/verify.test.ts:82-97` (the strip regex `/ \(\d+\.\ds\)$/gm` misses a negative time).
2. C2 (D2): `scripts/page-readers.ts:44,116`; then `npm run page-readers -- --write` alone.
3. C3 (D3): `scripts/move-decl.ts:177-203` (`dropMovedReExports`, which keeps any `propertyName` element), `scripts/move-decl.test.ts`.
4. C4 (D4, D5, D6): `data/closed-words.csv`, `src/closed-words.ts:15` (`CLOSED_WORD_KINDS`), `docs/grammar/beginner/plurality.md:248-255` (marker before the `people-pointing` table), `src/lint/table-sources-record.json`; then `npm run cheat-sheet-blocks -- --write` alone (`docs/grammar/cheat-sheets/to-english.md`).
5. C5 (D7 to D10 as listed: D7, D8, D9, D10): `docs/plans/active/units.md` (`git rm`), `src/grammar/types.ts:382-386,746`, `src/parse/enforce-rows.ts:221-222,257,269-271,399-400,742-743`, `src/parse/enforce-rows.test.ts:884-926`, `src/parse/enforce-structure.ts:200-202`, `src/grammar/render.ts:189`, `src/grammar/render.test.ts:370`, `src/grammar/check.ts:527-532`, `src/grammar/check.test.ts:642-650`, `src/interpret/host.ts:216-220`.
6. C6 (D11, D12): the phase's checks, `npm run build` and `npm run verify -- --changed`, over every cluster above; no file of its own.

## Open files

None.

## Facts

- `ar`, `er`, `ur`, `or` already have `discourse-hook` rows; `aer`, `aor`, `uer` get rows of a new kind (see Decisions settled). The CSV's duplicate key is form plus English.
- Each closed-word cue must appear verbatim on its anchor page (`src/closed-words.test.ts`).
- `badPlaceholders` (`src/grammar/check.ts:755`) never checks a bare capitalized name, so `Say` in `PLACEHOLDERS` is read by nothing; no template in `src/grammar/` or fill key in `src/interpret/` writes it (`s(I, Say)` is a logic variable in `solve-say.ts` comments).

## Decisions settled

1. **Kind of the point-back hook rows.** Autonomous: a new kind `point-back-hook` in `CLOSED_WORD_KINDS`, since `discourse-hook` rows carry a reader job and sit at the sentence start, and the point-back hooks do neither. Not added to `SHOWN_CLOSED_KINDS` (the Ageben → English sheet shows only pronouns and linkers, and `ar`, `er`, `ur`, `or` keep their discourse-hook rows, so a point-back list there would be partial).
2. **`Say` in `PLACEHOLDERS`.** Autonomous: dropped, since no template writes it and the check never reads a bare name.
