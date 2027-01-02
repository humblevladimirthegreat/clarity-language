# Handoff: solver-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-01, phase 1 done.

**Landable cut:** C9 (D4 holds through it; the parts left of the other items are C13 to C17).

## Work map

- D1 (every item of Part 1): C1, C2, C3, C4 done; *how many* of C2 is left in C17.
- D2 (a test and the claims for each of Part 1): as D1.
- D3 (`npm run full-check -- --check truth-check`): C12; open.
- D4 (`npm test -- src/argument/ending.test.ts`): C1; holds.
- D5 (every item of Part 2): C5, C6 and C7 done but for C13, C14 and C15.
- D6 (a test and the claims for each of Part 2): as D5.
- D7 (every item of Part 3): C8 and C9 done, C10 but for C14; C11 open.
- D8 (a test and the claims for each of Part 3): as D7.
- D9 (`sweep -- --diff`): C12; open.
- D10 (`engine-diff -- --diff`): C12; open.
- D11 (`claims -- --solver`, `truth-check`, `word-test`): C12; open.
- D12 (`round-trip -- --check`, `npm test`): C12; open.
- D13 (`verify -- --changed`): C12; open.

- C1 (D1, D2, D4): landable. Done: a verdict before a body has an id of its own, and a *yes* or *no* answers a stated *should*.
- C2 (D1, D2): landable. Done but for *how many*: the answer to a fill question (row 108).
- C3 (D1, D2): landable. Done: a bid that opens a sentence, and two speakers' stakes.
- C4 (D1, D2): landable. Done: two sake words, and a sake word on a noun (rows 109 and 110).
- C5 (D5, D6): landable. Done: denied fills and reasons, the *or* list's adjective, *because* over joined clauses.
- C6 (D5, D6): landable. Done: the chain of hinges, and `halam blarl` after a denied verb.
- C7 (D5, D6): landable. Done: a hinge whose clause is the next sentence.
- C8 (D7, D8): landable. Done: a resumed noun, and the number of a new one.
- C9 (D7, D8): landable. Done: *possibly*, groups, tellings and sequences inside what is told.
- C10 (D7, D8): landable. Done: the /w/ restrictor on a lone quality.
- C11 (D7, D8): landable. Whose an item of a ranking is beside a verb (row 117). `src/interpret/translate-rank.ts`, `src/grammar/relations/core.ts`.
- C12 (D3, D9, D10, D11, D12, D13): landable. The branch's checks after the last solver change, and the landing.
- C13 (D5, D6): landable. Two denied people, plain and under *because* (rows 112 and 113). `src/interpret/translate-condition-items.ts`, `translate-conditions.ts`, `translate-closed.ts`.
- C14 (D5, D6, D7, D8): landable. `hual` and `havem` after a denied verb (row 114), and what describes a topic word on `-r` (row 121). `src/interpret/translate-rank.ts`, `read-terms.ts`, `src/grammar/topic.ts`.
- C15 (D5, D6): landable. A tag pair that fills two roles. `src/interpret/read-terms.ts`, `steps.ts`.
- C16 (D7, D8): landable. *Possibly* in a clause of a join or of a *because* hinge, the wrong answer beside C9. `src/interpret/translate-links.ts`, `translate-conditions.ts`.
- C17 (D1, D2): landable. The answer to *how many*. `src/interpret/read-reply.ts`, `translate-filled.ts`.

**Files:** `src/interpret/`, `src/grammar/`, `src/argument/`, `src/forms/word-reads.ts`, `src/truth-check/facts.ts`, `docs/meta/solver.md`, `docs/meta/solver-encoding.md`, `docs/backlog/agent-decisions.tsv`, `docs/backlog/follow-ups.md`.

## Done items that hold

- D4: `src/argument/ending.test.ts` passes with its expectations as they were (C1).

## Closed files

- `src/argument/ending.ts`
- `src/interpret/translate-answers.ts`
- `src/interpret/translate-bid.ts`
- `src/interpret/translate-facts.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/solver-form.ts`

## Clusters left

C11 and C13 to C17 are leaves that run at once, each in a unit worktree with one item (C14 two). Nearly every leaf of phase 1 reached 200k tokens, so give each its predecessor's report and no more than that.

1. C16 (D7, D8).
2. C13 (D5, D6).
3. C14 (D5, D6, D7, D8).
4. C15 (D5, D6).
5. C11 (D7, D8).
6. C17 (D1, D2).
7. C12 (D1, D2, D3, D9, D10, D11, D12, D13): the whole truth check, the laws and the rest, once, after the last solver change. It also writes the decisions for review into `docs/backlog/agent-decisions.tsv` and the faults the leaves found into `docs/backlog/follow-ups.md`, both from the reports.

## Open files

- none

## Facts

- **The reports.** Under the run worktree's `tmp/scratch/`: `leaf-brief.md` is the brief the leaves share, `report-C*.md` each leaf's report with its design for what is left (*Left*, *Read*), its decisions and the faults it found, and `probes-C*/` its probes. C11 has none: its probe is the item's two sentences. For C13 read `report-C5B.md`, for C14 `report-C6.md` and `report-C10.md`, for C15 `report-C7.md`, for C16 `report-C9B.md` and `report-C9.md`, for C17 `report-C2.md`.
- **The truth check** gives 3 differences, all a question with `el` (*instead*) after a closed list: after `zazozon zal vowurol.`, `zalazun el zazozon vowurol.` is *unknown* and the count says *yes* (`joinSeries.and`, `hookJob.clause`). It gave them after the first wave, and a leaf says that the same question fails after plain sentences too; whether `main` gives them was not run. D3 and D11 need it settled: by the page first (does a question with *instead* ask its two halves), then in the solver or the rule.
- **Word test and claims** passed after the first wave (0 failures each). After the second wave only the tests of `src/interpret/`, `src/argument/` and `src/agent/permissions/`, and the full verify, have run.
- **Six claims with no second reader.** The reader who compared 14 claims wrote six changes itself and stamped them: in `sentence-linkers.md#past-a-period`, `fill-ask-jobs.md#what-kind`, `questions.md#fill-ask`, `restrictors.md#on-the-following-adjective-w`, `more-occasions.md#more-occasions` and `for-a-sake.md#attachment-sites`. C12 has a fresh reader compare them.
- **The wizard goal *does a dog go?*** is *unknown* since C8, and rightly: its old *no* joined two dogs, and "a second `zodozel` is a new dog". Two faults found with it go to `docs/backlog/follow-ups.md` in C12: one dog's denial still answers *no* to *does a dog…?* (`zodozel vezuvel. zodozer vowurol vul.`), and the wizard pack (`src/game/pack.ts`) writes `dog.animal` of one dog, so its rules on animals miss the log's dogs.
- **The sake badge.** `sakes.md#personal-possession` has the badge *outside what a question asks*, and row 109 lets a question ask for the noun's sake: C4B asks for a look at it.
- **Free row numbers** of the translation table: 111 to 117 and 121. `TABLE_ROWS` in `src/interpret/solve-fns.test.ts` counts the rows.

## Decisions settled

- **General fix or case by case** (autonomous): case by case, since the 17 faults share no cause.
- **The leaves' decisions.** Each leaf's report lists them under *Decisions*, with the page's sentence and the option rejected. Most combine readings that the pages have (autonomous). C12 gives a ledger line to those that add an inference: the chain of cases (C6), a resumed noun's denial that looks up the noun's adjective (C8), a *no* to another's *should* (C1), the unclaimed act beside a met word and a *should* (C4), a sentence after `halam blarl.` left unclaimed (C7), and the steps of a told sequence (C9).
