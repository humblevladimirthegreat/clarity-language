# form-guess-test: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (`--set shortlist --dry-run` prints each prompt and the estimate): C3, C5. Open.
- D2 (taught items from the rows by the pattern rule, the rows that gave none counted by reason): C2. Open.
- D3 (`guess-items.json`, with its check against the reports' tables): C1. Open.
- D4 (a prompt whose summaries hold the form is refused, no call holds two forms of one section or report, each reader's reply is its own): C3. Open.
- D5 (no prompt says whether a form is taught): C3, C4. Open.
- D6 (both directions, the judge, its known pairs, the memory check, a case for each verdict and for *another way to say it*): C4. Open.
- D7 (the refusals: verify, a run with no covering `**Paid runs:**` line on `main`, the cap): C5. Open.
- D8 (`fresh-reader.md` task, `AGENTS.md` row): C6. Open.
- D9 (no paid call by the story, its tests or the build): every cluster. Open.
- D10 (`verify -- --since origin/main`): the landing. Open.

- C1 (D3): landable. The items' types and file schema, the extraction from the reports, the sentences written by hand.
- C2 (D2): landable. Taught items from the rows.
- C3 (D4, D5): landable. Prompts, batches, the estimate, the recorded replies.
- C4 (D5, D6): landable. The judge, the verdicts, the report.
- C5 (D1, D7): not landable (the command without its procedure page).
- C6 (D8, D9, D10): landable. The procedure page, `AGENTS.md`, `package.json`'s command listed.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D3): `docs/backlog/ideas/unassigned-audit/guess-items.json`, `scripts/lib/guess-test/items.ts`, `scripts/lib/guess-test/items.test.ts`
2. C2 (D2): `scripts/lib/guess-test/taught.ts`, `scripts/lib/guess-test/taught.test.ts`
3. C3 (D4, D5): `scripts/lib/guess-test/ask.ts`, `scripts/lib/guess-test/ask.test.ts`, `scripts/lib/fresh-reader.ts` (the recorded replies keyed by reader, the refusal in two parts), `scripts/lib/fresh-reader.test.ts`
4. C4 (D5, D6): `scripts/lib/guess-test/judge.ts`, `scripts/lib/guess-test/report.ts` and their tests
5. C5 (D1, D7): `scripts/guess-test.ts`, `scripts/lib/guess-test/paid.ts` and its test, `package.json`
6. C6 (D8, D9, D10): `docs/meta/procedures/fresh-reader.md`, `AGENTS.md`

## Open files

None.

## Facts

- The reports' 76 tables hold 357 strong, 433 possible, 158 weak and 108 with no meaning, each a `| Form | Proposed meaning | Rating |` row.
- A run's children have `RUN_QUEUE_CHILD=1` and no story id; the run branch is `run/<id>`.

## Decisions settled

- **`--dry-run` works inside a run** (autonomous): it makes no call, and D1 is checked by it. It still refuses under `npm run verify`.
- **The set is read from the words right after *on the set(s)*** in the `**Paid runs:**` line (autonomous): the line of `form-guess-runs.md` also says *not the set `taught`*, so a search for the name anywhere in the line would authorize what it rules out.
- **`--story ID` must be the run's own story** (autonomous): inside a run the branch must be `run/<ID>`, so one story can't borrow another's authorization. `--over-cap` there needs the line to say it covers an estimate over the cap.
- **A table row with several spellings is one item** (autonomous): the item is the form its sentence shows, as a rating is given to the row.
