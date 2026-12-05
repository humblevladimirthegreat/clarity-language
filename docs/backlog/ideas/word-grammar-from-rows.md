# Word grammar from the rows

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md`. User decision 2026-12-03 (its second sitting): through `grammar-tables-first-families.md` and the batches after it, the rows check `word.peggy` and do not drive it. User decision 2026-12-04: the plan is an [audited run](../../meta/procedures/conducting.md#audited-runs); the user audits the grammar afterwards. 2026-12-05: the open questions were measured and rewritten (step 2's cost, speed, how a failed word finds its row, lexicon misses), and the user accepted the recommendations of all four, each recorded under its question.
**Related:** `src/parse/word.peggy`, `src/grammar/numeric-prefixes.ts`, `src/parse/numeric-rows.test.ts`, `src/grammar/check.ts` (`checkWitnesses`), `TemplatePosition` in `src/grammar/types.ts`, [parser-pipeline.md](../../meta/parser-pipeline.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md); the survey `m5-numeric-prefixes.md` under `docs/plans/run-state/executable-grammar-tables/`.
**Decisions:** *audited*

## Problem

Above the word, a row is the rule: the engine reads it, and a rejected sentence names the row's rejection id. Inside the word, the rule is still the hand-written grammar `word.peggy`. The rows only test it: each accepted witness must parse and each rejected one must fail.

- **A change is two edits.** A new word shape is a row and a grammar edit, and nothing but the witnesses ties them.
- **A rejected word says nothing.** The word grammar raises no rejection id, so a learner who types a reserved shape gets *not a word*, with no reason and no pointer to what to say instead. Many unassigned entries live here (*Parser: no word*). On 2026-12-05, 56 rows were marked `noWord`, 32 of them with `advice` and 50 with a spelled reject. Each of the 50 fails with Peggy's own message, as `` word "zrawamoxolamal": Expected "ba", "bawa", "bawu", … or [lmnr] but "x" found. ``, and the row's note, decision and advice reach no one.
- **Some shapes have no field:** bodies that differ only by digit value, or put digits after the tail.

## Sketch

Two steps, the first useful alone:

1. **Rejection ids for words.** After the word grammar fails, a second pass matches the string against the reservation rows' shapes and reports the row: its id, its note or decision, and its advice. No generated grammar; the rows gain what they need to state a shape (`NumberBody.digit`, an exponent part with its own digits).
2. **The grammar generated from the rows.** `word.peggy` becomes a generated file, as the realizer tables are, written by a script and never by hand. The harness that compares every engine's output before and after makes the switch checkable.

## Open questions

1. **Whether step 2 is worth it.** Options: (a) stop after step 1; (b) do both. **Recommendation: (high)** (a), and reopen step 2 only if a retro finds the double edit costing real time. Step 1 gives the learner the reason, which is the visible gain. Step 2 costs more than it looked:
   - **Most of `word.peggy` has no rows.** Its 1049 lines hold the orthography and root shapes, writing spans, citations, and the writing and speech number grammars; the phonology pages are in no batch. A generated grammar needs those families in rows first.
   - **Nothing matches a word template yet.** `TemplatePosition` has the `word` scope's parts (`spell`, `root`, `body`), and 9 templates in 7 grammar files use it, but they are only rendered.
   - **The actions stay code.** The grammar's actions build each word's family and fields (`makeWord`, `bodyPosOk`, `blBodyOk`), so a generated grammar would still carry hand-written action code.
   - **The double edit is rare and already checked.** Of the 75 commits that touched `word.peggy` in the 90 days to 2026-12-05, 3 also touched `src/grammar/`. The last 30 days had 9, 5 of them from one plan. `checkWitnesses` fails a `noWord` row whose reject parses, and `numeric-rows.test.ts` holds the grammar to the numeric rows.
   - **Decided 2026-12-05 (user): (a).** Step 2 is reopened only if a retro finds the double edit costing real time.
2. **Speed.** Not a question once measured (2026-12-05): a word parses in 12 to 17 µs. All 64,498 tokens of the grammar pages' code spans (4,607 distinct) parse in about 1.1 s, beside a build of about 220 s. Step 1 runs only after a word fails, so a valid word pays nothing. Should step 2 ever be planned, its plan times the generated grammar against the hand-written one on the same tokens.
   - **Decided 2026-12-05 (user):** no question; a plan for step 2 carries the timing check.
3. **How a failed word finds its row.** Options:
   - (a) a `word` template on each reservation row, with a new matcher that lays the template over the failed string;
   - (b) a pattern field, a regular expression per row;
   - (c) map Peggy's failure (its offset and expected set) to rows.

   **Recommendation: (medium)** (a): the shape stays in the rows' own terms and renders on the unassigned page, and the matcher is the new work. (b) is quicker but adds a second notation nobody reads. (c) cannot tell rows apart: the ten `numeric.reserved.*` rows all fail with the same `Expected "ba", …` message. Either way a check comes with it: no reservation shape matches a word that parses (the 4,607 distinct doc words), and each row's reject matches its own row and no other.
   - **Decided 2026-12-05 (user): (a)**, with the check.
4. **Lexicon misses.** At least two `noWord` rows' rejects pass the word grammar and fail only at the lexicon: `wan` (`reserved.wJoinRelation`) and `vanalul` (`reserved.hookCompound.threeLetterRoot`). Options: (a) the second pass also runs after a lexicon miss; (b) only after the word grammar fails. **Recommendation: (medium)** (a): under (b) those rows keep saying *not a word*.
   - **Decided 2026-12-05 (user): (a).**
