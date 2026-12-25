# solver-truth-pairs: handoff

**Status:** IN PROGRESS, 2026-12-25, after phase 1 (C1 is built and committed).
**Landable cut:** C1: D1, D2 and D5 hold through it.

## Work map

- D1, the full run builds every pair of truth rules, inside or after, and counts the refused by rejection: C1, holds.
- D2, a sentence runs once, and the run prints pairs tried, differences and gaps: C1, holds.
- D3, differences grouped by cause, each fixed or a story: C2, C3, open.
- D4, a pair that turns on a reach rule no page settles is a question for the user: C1 tells it apart, C3 writes the questions, open.
- D5, a result kept for each pair, with a test that a changed rule runs only its pairs: C1, holds.
- D6, `npm run build` passes: C4, open.
- D7, `npm run verify -- --since origin/main` passes: C4, open.

Clusters:

- C1 (D1, D2, D5): landable. Built: the pairs, the run, the kept answers, the tests and `docs/meta/solver.md#truth-pairs`.
- C2 (D3): landable. The causes a small change fixes, each with a solver test.
- C3 (D3, D4): landable. A mark for each cause left, a story for each in `solver-testing.md`, and the questions for the user.
- C4 (D6, D7): landable. The build, the scoped verify, the epic's story table.

## Done items that hold

- D1 and D2: `npm run truth-check` prints `pairs: 3204 tried, 310 whose words would not keep together and 4 with no truth left out; 2500 sentences, 2424 said, refused: leftFence 55, joinlessRun 11, shortReplyNoSentence 10`, then the differences, the gaps and the questions of reach (phase 1).
- D5: `scripts/lib/truth-check-run.test.ts`, *a changed rule runs only the pairs it is in* (phase 1).

## Closed files

- `src/truth-check/world.ts`
- `src/truth-check/pair-check.ts`
- `src/truth-check/compare.ts`
- `src/truth-check/rules.ts`
- `scripts/lib/truth-check-run.ts`
- `scripts/lib/truth-check-run.test.ts`

## Clusters left

1. C2 (D3): the causes under *Facts*, in the order K1, K2, K6, K4, K5. The size of each fix is not known yet: find the code with `node scripts/reading.mjs probe --case N --program` on its line. Start at `src/interpret/list-rules.ts` and `src/interpret/translate-dropped.ts` (K1), and `src/interpret/translate-links.ts:100` (`namesException`) with `src/interpret/translate.ts:821` (K2). About 50k for K1 and K2 together, by `outline --cluster` on those files. K3 looks like a story, not a small fix.
2. C3 (D3, D4): `src/truth-check/known.ts`, `scripts/truth-check.ts` (marks for pairs), `docs/backlog/stories/`, `docs/backlog/epics/solver-testing.md`. About 25k.
3. C4 (D6, D7): the epic's table and *Known wrong answers*, the build, the verify, the landing. About 20k.

## Open files

- `src/truth-check/pairs.ts`: one edit, K7 below, in `inside` (the branch `if (!own)`).
- `src/truth-check/pairs.test.ts`: a case for K7.
- `scripts/truth-check.ts`: the run exits 1 on any pair difference (`paired.differences.length` in the last line of `main`); marks for the causes that become stories go there.
- `docs/meta/solver.md`: `#truth-gaps` says how a pair's mark is written, once there is one.

## Facts

**The run.** `npm run truth-check` takes about 3 minutes from nothing and 3 seconds when all is kept. It lists every pair difference and question in `tmp/logs/truth-check.txt`, under `== pairs: differences`, `== pairs: questions of reach` and `== pairs: gaps`. A change to the solver asks everything again. After phase 1: 111 answers in 66 sentences differ, 70 in 43 are questions, 614 in 395 are gaps. No difference is in the 40 rules on their own.

**The code.** `pairsOf(rules, inTextOrder)` gives `{ tried, regrouped, noTruth, sentences }`; a `PairSentence` is `{ said, builds, readings }`, with more than one reading where no page settles which word covers which. `checkPair(pair, ask)` sorts the answers. An answer no reading gives is a difference; one that only some give is a question; an *unknown* with a part reported left out is a gap.

**The causes.** Counts are sentences of the 66. The groups were made by reading the list, and nobody has yet found the code behind any of them.

- K1, 32: a list inside a list of the same role. The solver drops the inner join and applies the outer one to each word. `zazozon zul zal vowurol.` ? `zazozon vowurol.` is *yes*, and the count says *no*; `zazozon zalazun zel zahelan zul vowurol.` ? `zazozon vowurol.` is *no*, and the count says *unknown*. Some have no part reported (`zul` before `zal` or `zam`), the others report `dropped`.
- K2, 18: *except* with a phrase the solver does not read. It keeps the *everyone* claim whole and answers from it. `zual vowurol. ul zazozon zal.` ? `zalazun vowurol.` is *yes*, and the count says *unknown*.
- K3, 4: two *and*-lists in one clause. `zazozon zalazun zal vowurol vozuyel val.` ? `zazozon vowurol.` is *yes*, but the page says "Two *and*-lists in one clause do not say who goes with what" (`list-structure.md#respectively`). The page's example is a subject list and an object list, and the check reads the rule as holding for a subject list and a verb list too.
- K4, 8: a clash of times that no question shows. `zazozon vowurol hal. zazozon vowurol herulal hal.` ? `zazozon vowurol.` is *no*, with nothing reported, and no world makes both sentences true.
- K5, 2: the same for `zazozon vowurol vozuyel vel. zazozon vowurol vozuyel vel vul.`
- K6, 1: *instead* takes a claim back only when the solver reads the new one. `zazozon vowurol. el zual gebayol zul vowurol.` ? `zazozon vowurol.` is *yes*, and the count says *unknown*.
- K7, 1, a fault of the check and not of the solver: `zual vowurol vozuyel vael. ul zazozon vowurol vozuyel vael vul.` The inner list of two items keeps its closing under `vul`, where `set-joins.md#and-or-and-denying-a-whole-list` reads *vel vul* as "both, or neither". Take the truth without the closing (`bareOf`) for an act list of two in that rule's `{P}`.

**The questions,** two points under the 43 sentences, both of them the user's:

- Q1: what a closed list shuts out when another role has a list or a replaced phrase. `zazozon zal vowurol vozuyel vam.` ? `zalazun vowurol.`: the solver says *no*. If the subject covers the verbs, Alazun may still do one of the two.
- Q2: whether *instead* replaces a list as a whole or each of its items. `zazozon zalazun zal el zahelan vowurol.` ? `zazozon vowurol.`: the solver says *no* (each), and *not both* would leave it *unknown*. The program note of the row `hookJob.clause` says each, and I found no page sentence for it.

## Decisions settled

- **What *one inside the other* means** (autonomous, code shape). No rule has a gap for a sentence, so the inner rule's sentence goes in with the part a gap stands for taken out: `{A} …` gives its act phrase to an act gap, and `… {P}.` its person phrase to a person gap.
- **How a reach question is told from a difference** (autonomous, code shape). A sentence built two ways has a truth for each order of covering. The rows' text order, or a page sentence cited in the code, picks one; otherwise both are kept.
- **What a pair is asked** (autonomous, code shape). Whether each person does each act, for those it names and one of each it does not. The other rules' sentences are not asked after a pair, and a pair's sentence is never the question.
- **A clash needs one question that shows it** (autonomous, code shape). An answer about a fact outside the clash may stand.
- **Pairs left out besides the refused** (autonomous, code shape). A pair whose words group another way is another sentence (310), and a kind has no time in a small world (4). Both are counted in the run's line.
