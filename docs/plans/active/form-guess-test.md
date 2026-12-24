# form-guess-test: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 done.
**Landable cut:** C3: D2, D3 and D4 hold through it

## Work map

- D1 (`--set shortlist --dry-run` prints each prompt and the estimate): C5. Open; the prompts and the plan it prints are built.
- D2 (taught items from the rows by the pattern rule, the rows that gave none counted by reason): C2. Holds; C5 prints `taughtLines`.
- D3 (`guess-items.json`, with its check against the reports' tables): C1. Holds.
- D4 (a prompt whose summaries hold the form is refused, no call holds two forms of one section or report, each reader's reply is its own): C3. Holds.
- D5 (no prompt says whether a form is taught): C3 (the readers' prompts, tested), C4 (the judge's). Open for the judge.
- D6 (both directions, the judge, its known pairs, the memory check, a case for each verdict and for *another way to say it*): C4. Open.
- D7 (the refusals): C5. Open.
- D8 (`fresh-reader.md` task, `AGENTS.md` row): C6. Open.
- D9 (no paid call by the story, its tests or the build): C6. None was made in phase 1.
- D10 (`verify -- --since origin/main`): C6, at the landing. Open.

- C1 (D3): landable. Done.
- C2 (D2): landable. Done.
- C3 (D4, D5): landable. Done.
- C4 (D5, D6): landable. The judge, the verdicts, the report.
- C5 (D1, D7): not landable (the command without its procedure page).
- C6 (D8, D9, D10): landable. The procedure page and `AGENTS.md`.

## Done items that hold

- D2: `scripts/lib/guess-test/taught.test.ts`
- D3: `scripts/lib/guess-test/items.test.ts`
- D4: `scripts/lib/guess-test/ask.test.ts`

## Closed files

- `docs/backlog/ideas/unassigned-audit/guess-items.json`
- `scripts/lib/guess-test/items.ts`
- `scripts/lib/guess-test/items.test.ts`
- `scripts/lib/guess-test/taught.ts`
- `scripts/lib/guess-test/taught.test.ts`
- `scripts/lib/guess-test/ask.ts`
- `scripts/lib/guess-test/ask.test.ts`
- `scripts/lib/fresh-reader.ts`
- `scripts/lib/fresh-reader.test.ts`

## Clusters left

1. C4 (D5, D6): `scripts/lib/guess-test/judge.ts` (new), `scripts/lib/guess-test/report.ts` (new), and a test of each from recorded replies.
2. C5 (D1, D7): `scripts/guess-test.ts` (new), `scripts/lib/guess-test/paid.ts` (new) with its test, `package.json` (a `guess-test` line beside `fresh-reader`, line 79). Model the command on `scripts/job-frequency.ts` (the guard, exit 3 over the cap).
3. C6 (D8, D9, D10): `docs/meta/procedures/fresh-reader.md`, `AGENTS.md` (the row *Run the paid fresh-reader test*; its `scripts/lib/guess-test/` comments cite the page with no id), then the landing.

## Open files

None.

## Facts

**Exports of `scripts/lib/guess-test/`**

- `items.ts`: `GuessItem` (`form`, `sentence`, `english`, `meaning`, `spellings`, `from`), `from.kind` `"taught"` (`row`, `anchor`, `band`, `wordKind`) or `"proposed"` (`report`, `row`, `rating`, `shortlist`); `itemId(item)`, `itemSource(item)`, `formRuns(text, form)`, `withGap(item, gap)`, `readItems(path)`, `AUDIT_ITEMS` (from the repo root).
- `taught.ts`: `siteTaughtItems(glossOf: (sentence, form) => string)` gives `{ items, none, rows }`; `taughtLines(taught)` prints the count and the reasons; `wordPattern`, `wordKind`, `contentRoots`. `glossOf` is the caller's: `morphGlossWords(sentence, tables)` in `src/parse/morph-gloss.ts` gives `{ raw, gloss }` a word.
- `ask.ts`: `planCalls(items, { readers, tables, context? })` gives `{ calls, asked, withheld }`; a `ReaderCall` has `direction` (`read`, `say`, `memory`), `reader` (`read-1` … `say-3`, `memory`), `items`, `system`, `prompt`, `schema`; `plannedCall(call)` for `estimateCallUsd`; `readAnswers(call, reply)` gives `Answer`s (`item`, `direction`, `reader`, `english`, `means`, `word`, `sure`, `wentBy`); `batches`, `holdsForm`, `LeakError`, `GAP`, `FORMS_PER_CALL` (15).
- `scripts/lib/fresh-reader.ts`: `recordedCaller(call, model, file, calls, fresh, reader)` keys a reply by its reader too, so make one for each `call.reader`; `replyKey(model, system, prompt, reader)`; `insideRun(env)` and `verifyRefusal(env)`, which `refusal(env)` joins.
- `scripts/lib/design-search/spending.ts`: `guardSpend(step, usd, overCap)`, `estimateCallUsd(model, plannedCalls)`, `spentLine`, `OverCapError`. Estimate only the calls with no recorded reply.

**What phase 1 measured** (`planCalls` on the real sets, three readers, tier `standard`, no call made)

- The rows give 263 taught items of 1,078 rows: 123 beginner, 91 intermediate, 49 advanced, of 51 word kinds.
- The items file has 802 items: 357 strong, 433 possible, 12 weak, and none without a sentence. The shortlist is 24 strong and 12 weak.
- Reader estimates: the shortlist's 36 ideas $23, `strong` $144, `possible` $162. The story `form-guess-runs.md` expects $35, $85 and $105. The estimator counts the end of the path as about 226,000 tokens (2.48 characters a token), where that story counted 140,000.
- 38 taught forms cost $81 (213 calls), since each needs the summaries up to its own section, and two forms of one section never share a call. So `shortlist` comes to about $100, nearly three times that story's figure, which tells its owner to look for a fault in the batches. C5 picks the taught forms, so it settles this: see *Left for C5*.
- **Withheld, since the summaries hold the form:** 10 of the shortlist's 36 (`groewal`, `won`, `xer`, `uor`, `uar`, `oel`, `yul`, `yol`, `yal yal`, `yel yoem`), 35 of `strong`, 50 of `possible`. Many are a word the pages teach in one place that the idea puts in another (`yol.` alone). The rule is the story's own; the effect on the shortlist isn't foreseen there.

**Left for C5**

- How the taught forms of `shortlist` are picked: as many as the ideas, spread over the bands and `wordKind` by a fixed rule. Their cost is the open question above. Loosening *stops before the section that teaches it* would make the bar unfair, so weigh fewer advanced forms, or say in `fresh-reader.md` why the figure is higher.
- The withheld forms: the command names each one. Whether an idea that puts a taught word in a new place should be asked all the same is a change of the story's design: raise it with the user rather than settle it.

**For C4**

- The judge sees the two English meanings only: give it `item.english` with the reader's `english` and `means`, never `item.meaning`. A taught item's `meaning` is a morph gloss and a proposed one's is prose, so showing it would tell the judge which is which.
- The accepted words one letter from a form: change, drop or add each letter and keep what parses with no unknown root (`unknownWords`, `src/parse/lexicon-check.ts`).

- A run's children have `RUN_QUEUE_CHILD=1` and no story id; the run branch is `run/<id>`.

## Decisions settled

- **`--dry-run` works inside a run** (autonomous): it makes no call, and D1 is checked by it. It still refuses under `npm run verify`.
- **The set is read from the words right after *on the set(s)*** in the `**Paid runs:**` line (autonomous): the line of `form-guess-runs.md` also says *not the set `taught`*, so a search for the name anywhere in the line would authorize what it rules out.
- **`--story ID` must be the run's own story** (autonomous): inside a run the branch must be `run/<ID>`, so one story can't borrow another's authorization. `--over-cap` there needs the line to say it covers an estimate over the cap.
- **A table row with several spellings is one item** (autonomous): the item is the form its sentence shows, as a rating is given to the row.
- **A pattern counts as shown where a section's summary or row lines hold it** (autonomous): a reader sees those lines, so a form in them is no longer new.
- **The twelve weak ideas of the shortlist** (autonomous): `won`, `thun`, `oel`, `wwuwer`, `xahothum`, `wrewar`, `hwuthowurol`, `thern`, `gobol`, `uom tholezem`, `zwaolx`, `yel yoem`, short ones from twelve reports.
