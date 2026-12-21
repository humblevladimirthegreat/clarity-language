# forms-fixed-codes: handoff

**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (no engine code, row, form table reader or data file reads an ending by its letters; a word's ending typed as its job): C1, C2, C3, C4, C5, C6, C7 (stage A, neutral), C8, C9 (the flip). Open.
- D2 (the committed trade test of `concrete` and `named`): C10. Open.
- D3 (messages, morph glosses and the cues of `data/claritish-flows.json` spell an ending with the tree's spelling): the learner-facing sites in C2 to C7's files are converted there with `endingSpelling`; the rest in C8 (`word.peggy` messages) and C11 (`data/claritish-flows.json` and its reader). Open.

The work goes in two stages, so each leaf's tests pass on its own:

- **Stage A (C1 to C7), behaviour-neutral.** C1 adds the lookups (`src/parse/ending-jobs.ts`, **Facts**), whose values are still the letters. C2 to C7 turn every engine test, table and concatenation that spells an ending into a lookup: `word.ending === ENDING.concrete`, `[ENDING.resume, ENDING.concrete].includes(e)`, a table keyed `[ENDING.abstract]: …`, a composite code `${pos}${series}${endingCode(ending)}`, a code read back `endingOfCode(lastLetter)`, and a learner-facing spelling `endingSpelling(ending, inventory)`. No value changes, so no test changes.
- **Stage B (C8, C9), the flip.** `ENDING` becomes the identity on jobs, `Ending` the job union, the word grammar returns the job for an ending part, and the rows, keys, ids, data and test expectations that hold a letter take the job. Not landable until C9 ends.

Clusters:

- C1 (D1): landable (a new module nothing reads yet).
- C2 (D1, D3): landable (stage A, neutral).
- C3 (D1, D3): landable (stage A, neutral).
- C4 (D1, D3): landable (stage A, neutral).
- C5 (D1, D3): landable (stage A, neutral).
- C6 (D1, D3): landable (stage A, neutral).
- C7 (D1, D3): landable (stage A, neutral).
- C8 (D1, D3): not landable (the flip without its callers' rows, tests and keys).
- C9 (D1): landable (ends the flip: the full tests and verify pass).
- C10 (D2): landable (a new test).
- C11 (D3): landable (the cues and their reader together).
- C12 (D1, D3): landable (docs only).

**Forecast:** 5 phases. P1: preflight, C1, then C2 to C7 as six leaves at once (leaf cap 8). P2: C8. P3: C9, C10. P4: C11, C12 and the close (the story changes grammar rows). One more for the flip's debugging tail, since tests that compare an untyped ending (`values["ending"]`, a `string` field) fail only at run time. Sized from the hit lines, not whole files: `outline --cluster` on whole files gives parse ~234k, interpret ~202k, realize ~91k, grammar ~475k tokens read, but each file needs a few lines edited, found by `grep`.

## Done items that hold

none

## Closed files

none

## Clusters left

1. **C1** (D1; owner): `src/parse/ending-jobs.ts` (new), its test `src/parse/ending-jobs.test.ts`.
2. **C2** (D1, D3; leaf, stage A, src/parse part 1): `src/parse/resolve.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss-tables.ts`, `src/parse/inspect.ts`, `src/parse/construction-trace.ts`, `src/parse/classify.ts`, `src/parse/word-codes.ts`, `src/parse/slot-match.ts`, `src/parse/gloss-built.ts`, `src/parse/gloss-inverse.ts`, `src/parse/gloss-leaf-ability.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-structure.ts`, `src/parse/word-shape-fns.ts`, `src/parse/word-shape-rows.ts`.
3. **C3** (D1, D3; leaf, stage A, src/parse part 2): `src/parse/ambiguity.ts`, `src/parse/ast-walk.ts`, `src/parse/construction-sets.ts`, `src/parse/enforce-binding.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/hook-compounds.ts`, `src/parse/hook-jobs.ts`, `src/parse/linkers.ts`, `src/parse/llm-prompt.ts`, `src/parse/mark-context.ts`, `src/parse/overlay-grade.ts`, `src/parse/resolve-anaphor.ts`, `src/parse/resolve-pointers.ts`, `src/parse/scope.ts`, `src/parse/sentence-build.ts`, `src/parse/stock-units.ts`, `src/parse/tokens.ts`, `src/parse/verbless.ts`, `src/parse/word.ts`.
4. **C4** (D1, D3; leaf, stage A, src/interpret): the 35 non-test files of `src/interpret/` that `grep` finds reading an ending (`read*.ts`, `translate*.ts`, `solve*.ts`, `match.ts`, `labels.ts`, `value.ts`, `equal.ts`, `evidence.ts`, `host.ts`, `normalize.ts`, `reply-clause.ts`, `standing.ts`, `steps.ts`, `topic-stretches.ts`, `view-spell.ts`); not `src/interpret/classes.ts` (C8).
5. **C5** (D1, D3; leaf, stage A, realizer and respeller): `src/realize/*.ts` (non-test), `src/round-trip/fields.ts`, `src/forms/code-respell.ts`, `src/forms/drill-sets.ts`, `src/forms/parts.ts`, `src/forms/respell.ts`, `src/retie/binds.ts`, `src/retie/drift.ts`, `src/retie/follow.ts`, `src/retie/rebuild.ts`, `src/retie/resume.ts`.
6. **C6** (D1, D3; leaf, stage A, grammar code and scripts): `src/grammar/render.ts`, `src/grammar/check-slots.ts`, `src/grammar/check.ts`, `src/grammar/expand.ts` (the code that compares a row's ending with a word's; never a row literal file), `scripts/cheat-sheet-blocks.ts`, `scripts/english-helper-recall.ts`, `scripts/grammar-exceptions.ts`, `scripts/lib/design-search/exceptions.ts`, `scripts/lib/design-search/form-space.ts`, `scripts/lib/design-search/program.ts`, `scripts/lib/grammar-rows-impact.ts`, `scripts/lint-cheat-sheets.ts`.
7. **C7** (D1, D3; leaf, stage A, the other tools): `src/agent/permissions/{canonical,check,question,readback}.ts`, `src/claritish-editor/sheet.ts`, `src/claritish-keywords.ts`, `src/english-helper/{analyze,coverage,lexicon,verify}.ts`, `src/find/{cli-args,edits,query,rewrite}.ts`, `src/flashcards-claritish.ts`, `src/flashcards-endings.ts`, `src/flashcards-letters.ts`, `src/game/build.ts`, `src/game/host.ts`, `src/highlight/annotate.ts`, `src/lexicon-index.ts`, `src/lexicon-search.ts`, `src/lint/{ageben-words,cheat-sheet-tables,word-bank-docs,word-order}.ts`, `src/mind-map/build.ts`, `src/search/headings.ts`, `src/spec/{check-evidence,check-form,check-frames,ir,render}.ts`, `src/tts/numbers.ts`, `src/tts/plan.ts`.
8. **C8** (D1, D3; owner, the flip): `src/parse/ending-jobs.ts` (values become jobs), `src/parse/types.ts` (`Ending` = `ParserWordEndingConstructionsJob`; `leftEnding: "l" | "m"` at about lines 122, 132, 258), `src/realize/words.ts` (`Ending = "l" | "m" | "n"`, line 16), `src/grammar/types.ts` (`Ending = string`, line 28), the word grammar generator (`returned(atom.set, job, "code")` in `src/parse/word-shape-rules.ts` about lines 84-100 and 204-243: an ending part returns its job), `src/grammar/shape-rows.ts` (ending fields `code: "ending"`, `default: { constant: "l" }` at lines 50, 236; `HookForm.1`'s `lastLetter`), `src/parse/word.peggy` (preamble lines 62, 167-170, 199; the messages naming `-l`, `-m`, `-n`, `-r`), then `npm run grammar-sets -- --write` and `npm run generate:word`; the row literals by one script (the ending fields `ending`/`endings` and `classKey: "ending:<letter>"` of about 40 files under `src/grammar/`), `src/interpret/classes.ts` (`ending:l` … `ending:rth`, lines 130-138), the ids that hold an ending letter (`word.ending.<letter>` from `src/parse/construction-trace.ts:49`, `sake.ending.<vowel>.<letter>` from line 100, `say.stated.<letter>`, `reserved.hookPrefix.<letter>`: 64 references in about 21 files), `data/job-frequency.csv` (9 keys `ending:<letter>`), `data/design-search-backtest.json`, `src/forms/drill-baseline.json`, then `npm run grammar-rows -- --render --write`.
9. **C9** (D1; owner, leaves by area once C8 compiles): the test expectations that hold an ending letter (about 60 test files: `grep -rlE` over `src`, `scripts` for `ending.*"(l|m|n|r|ln|rl|rm|rn|rth)"` in `*.test.ts`), each untyped comparison the tests find, and the engine-diff check (**Decisions settled**).
10. **C10** (D2; owner): the trade test, `src/forms/ending-trade.test.ts` (new): builds tables whose default inventory has `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` traded, as a tree trade does, and holds that `zazozol` and `zazozon` read as `zazozon` and `zazozol` read untraded, each with its job, and that a say word's morph gloss on the traded ending has its label.
11. **C11** (D3; owner or leaf): `data/claritish-flows.json` (43 cells whose `value` is `-m`, `-l`, `-r`, `-n`), its reader under `src/claritish-editor/`, `docs/meta/claritish-editor-data.md#flows`.
12. **C12** (D1, D3; owner): `docs/meta/grammar-tables.md#code-table` (the `ending` part holds the job; `CodePart` text), `docs/meta/interpreter.md` where it names `ending:<letter>` keys, `docs/meta/glosses.md` if it names the say ending labels by letter; the close.

## Open files

none

## Facts

- **Phase cap and threshold:** `phaseCap` 6 (the default), context threshold 300k. Leaf cap 8 (`npm run -s unit-cap`).
- **The set:** `parser.WORD_ENDING_CONSTRUCTIONS` (`src/grammar/forms/word-ending-constructions.ts`): `concrete` `l`, `abstract` `m`, `named` `n`, `nameInstance` `ln`, `resume` `r`, `standInLocked` `rl`, `standInOpen` `rm`, `standInNamed` `rn`, `standInBack` `rth`. Types in `src/grammar/sets.generated.ts`: `ParserWordEndingConstructionsMember` (the letters) and `ParserWordEndingConstructionsJob` (the jobs). Today `Ending` (`src/parse/types.ts:30`) is the member type.
- **The probe:** retyping `Ending` as the job union gives 232 compile errors in 54 files (`tmp/scratch/ending-tsc.txt` in the run worktree, not committed): `src/parse/morph-gloss-labels.ts` 38, `src/parse/resolve.ts` 21, `src/interpret/read.ts` 14, `src/parse/morph-gloss.ts` 12, `src/parse/inspect.ts` 11, `src/parse/construction-trace.ts` 11, `src/parse/classify.ts` 9, `src/interpret/read-terms.ts` 9, `src/parse/enforce-structure.ts` 8, the rest 7 or fewer. A `grep` over `src` and `scripts` for an ending test, an `ending` field or `["ending"]` finds about 280 files, false matches included.
- **Lookups that exist:** `formOfJob(inventory, set, job)`, `jobOfFormIn(inventory, set, form)`, `jobOfForm`, `membersByJob` (`src/forms/inventory.ts`); `codeInventory()` (`src/parse/word-codes.ts:179`), the inventory whose spellings are the codes.
- **C1's module, `src/parse/ending-jobs.ts`** (browser-safe, no Node API, computes nothing at import):
  - `type EndingJob = ParserWordEndingConstructionsJob`.
  - `ENDING: { readonly [J in EndingJob]: Ending }`: stage A, each job's letter (the line carries `// form: stage A of forms-fixed-codes`); after C8, each job itself.
  - `endingCode(ending: Ending): string`: the code letters, for a composite code or key built from parts (a pronoun's `rootEnding` code, a gloss key `${pos}${series}…`, a hook's form); stage A the identity; after C8 `formOfJob(codeInventory(), SET, ending)`.
  - `endingOfCode(code: string): Ending`: the ending a code's letters spell (a hook form's last letter, a span's ending mark); throws on a non-member; stage A a checked cast; after C8 `jobOfForm(codeInventory(), SET, code)`.
  - `endingSpelling(ending: Ending, inventory: FormInventory): string`: what a learner sees (a message, a gloss label, a cue), the inventory's spelling of the ending's job, in both stages.
- **The ending's other homes.** A member of another code-table set that holds an ending in its code (`closed.pronoun`'s `rootEnding`, `parser.TIME_JOINS`'s `seriesEnding`, a hook form) keeps its code as letters, built with `endingCode`; only its ending part is read as a job (the story's **Scope**). The later stories (`forms-job-series`, `forms-job-role-letters`, `forms-job-closed-sets`) take the rest.
- **Approach check:** the per-file conversions are the one general change (a lookup in place of a letter), and the later sets are stories the user split off: kept, no open case is a recipe repeated across stories within this one.

## Decisions settled

- **Two stages** (Autonomous, Code shape): a neutral stage of lookups whose values are still letters, then one flip, so that each leaf's tests pass on their own and a leaf never works on a tree that does not pass.
- **Ids and keys that hold an ending letter take the job** (Review later, high; its own commit and ledger line come with C8): `ending:l` becomes `ending:concrete`, and `word.ending.l`, `sake.ending.a.m`, `say.stated.l`, `reserved.hookPrefix.n` take the job in place of the letter, since `construction-trace.ts` builds them from a word's ending, and keeping the letter would need a job-to-letter table, the fixed codes of option (a) that User decision 1 turned down.
- **The engine-diff check of the flip** (Autonomous): the flip changes the record wherever an ending, a class key or an id is recorded, so `npm run engine-diff -- --diff` after C9 must show only differences in which a letter of the set became its job (or an id or key took the job), read off the diff; any other difference is a missed site.
