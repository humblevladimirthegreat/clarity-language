# gap-classes-self-answer: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1 (sweep prints the self-answer counts per key, with how many were tried): C1, open.
- D2 (`--texts KEY` lists a self-answer key's texts; `--save` / `--diff` cover the counts): C1, open.
- D3 (`zalazun veruvol xal zahelan vezuvel.` among the counted failures): C1, open.
- D4 (test beside `countWalk`'s on a two-example fixture): C1, open.
- D5 (`docs/meta/solver.md` *Jobs* says what the counts are and that a solver change proves itself with `npm run sweep -- --diff`): C2, open.
- D6 (`npm run verify -- --changed` passes): C1 and C2, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the counts** (D1, D2, D3, D4, D6): `src/interpret/self-answer.ts` (new), `src/interpret/accounting-walk.ts`, `scripts/lib/sweep.ts`, `scripts/lib/sweep.test.ts`, `scripts/sweep.ts`.
2. **C2, the docs** (D5, D6): `docs/meta/solver.md:100-129` (*Jobs*, *CLI*).

## Open files

None.

## Facts

- `walkAccounting` (`src/interpret/accounting-walk.ts`) translates each example; the examples it takes whole (no `left`, one reading) are about 4450 of 7246. A `yel` question over a statement costs about 25 to 50 ms through `follows` (`src/interpret/solve-questions.ts`), so the self-answer pass adds minutes to `npm run sweep`.
- The solver path a probe uses: `buildLog(turns, tables)` and `readQuestion(log, text, tables)` from `src/interpret/log.ts`, then `follows(log, question, { lexicon: tables })`.
- Probed today: `zazozon vowurol.` then `yel zazozon vowurol.` answers *yes*; `zazozon vowurol vul.` then the same question answers *no*; `zalazun veruvol xal zahelan vezuvel.` then its question answers *unknown*.

## Decisions settled

1. **Which examples are tried.** Settled: an example the translator takes whole, with one reading, no `force` frame (no act word), a claim verb, and a statement that parses alone in a fresh log. A question the parser rejects counts as a failure with verdict `error`. **Class:** autonomous, Code shape. Reason: these are the examples with a statement to ask about and to deny.
2. **How the denial is written.** Settled: `vul` after the verb word (`joins.md#negation-u`: `zazozon vowurol vul.` denies the walking), when the verb is one word (not a list) that occurs once in the text; otherwise the denial check is skipped and not counted as tried. **Class:** autonomous, Code shape. Reason: the one form the section teaches for denying a lone verb; a verb list closed with `u` reads *neither*, not the denial.
3. **Keys and tables.** Settled: each failure counts under `"<check>:<verdict> <key>"` in a `selfAnswer` table, `check` `asserted` or `denied`, `key` the reading's first frame key (`plain` for a reading with no frame); `selfTried` holds how many were tried per check. **Class:** autonomous, Code shape. Reason: `--diff` and `--texts` then read it as they read `left`.
