# Solver: sentences left out (handoff)

**Status:** IN PROGRESS (2026-12-28, phase 1 done: C1 and C2)

**Landable cut:** C2: no Done item holds in full through it; items 1.1, 1.2, 1.4, 1.5, 1.7 to 1.10 and 2.5 are fixed with their tests and claims, and 3.1, 3.6 and 3.8 are dropped

Items are named by part and place in the story: 1.4 is the fourth item of Part 1.

## Work map

- D1 (Part 1 items fixed or dropped): C1 and C2 done; C3 has 1.3 and 1.6 left
- D2 (Part 1 tests and claims): C1 and C2 done; C3 left
- D3 (Part 2 items fixed or dropped): 2.5 done in C2; C4 has 2.1 to 2.4 left
- D4 (Part 2 tests and claims): 2.5 done in C2; C4 left
- D5 (Part 3 items fixed or dropped): 3.1, 3.6 and 3.8 are under the story's `## Dropped`; C5, C6 and C7 left
- D6 (Part 3 tests and claims): C5, C6 and C7 left
- D7 (`npm run sweep -- --diff`): run on the solver phase 1 committed: one more reading kept, and every count of parts left out or unused goes down; to run again after the last cluster
- D8 (`npm run engine-diff -- --diff`): in phase 1 two changed readings, both an item's own `om` (1.2); to run again after the last cluster
- D9 (`claims -- --solver`, `truth-check`, `word-test`): 0 failures each in phase 1, the last two before its last solver edit; to run again after the last cluster
- D10 (`npm test`): after the last cluster
- D11 (`verify -- --changed`): after the last cluster

Clusters:

- C1 (D1, D2): landable. Done: 1.1, 1.2, 1.5, 1.10.
- C2 (D1, D2, D3, D4): landable. Done: 1.4, 1.7, 1.8, 1.9, 2.5.
- C3 (D1, D2): landable. Rows the classification lacks: 1.3, 1.6.
- C4 (D3, D4): landable. Resumes and replies: 2.1, 2.2, 2.3, 2.4.
- C5 (D5, D6): landable. Sake words: 3.2, 3.9, 3.10, 3.11.
- C6 (D5, D6): landable. Hinges: 3.3, 3.4.
- C7 (D5, D6, D7, D8, D9, D10, D11): landable. The rest of the clause, 3.5 and 3.7, then the checks over the whole story and the landing.

Forecast: 3 phases against the story's 2, below the resize trigger. C3 to C5 in phase 2, C6 and C7 in phase 3.

## Done items that hold

None in full yet.

## Closed files

- `src/interpret/read-terms.ts`
- `src/interpret/read.ts`
- `src/interpret/steps.ts`
- `src/truth-check/facts.ts`
- `src/truth-check/pairs.test.ts`
- `src/grammar/topic.ts`

## Clusters left

- C3 (D1, D2): `src/grammar/joins/structure.ts` (row `joinSeries.rankLess`), `src/grammar/sakes/core.ts` (the `/w/` sake word), `src/interpret/translate-rank.ts`, `src/interpret/translate.ts` (`ranked`), `src/interpret/translate-conditions.ts` (1.3, `unused anaphor:content`)
- C4 (D3, D4): `src/interpret/read-recast.ts` (2.4), `src/interpret/reply-clause.ts` (2.3, `replyReader`), `src/interpret/translate.ts` (2.2, `namedAdjectives`), and the reading of a hinge on `-r` (2.1)
- C5 (D5, D6): `src/interpret/translate-sake.ts`, `src/grammar/feelings/core.ts`, `src/grammar/sakes/core.ts`
- C6 (D5, D6): `src/interpret/translate-condition-items.ts`, `src/interpret/translate-conditions.ts`
- C7 (D5, D6, D7, D8, D9, D10, D11): `src/interpret/translate-reading.ts` (3.5, `heldWrap`), `src/interpret/match.ts` (3.7)

## Open files

- `src/interpret/translate.ts`: C3 at `ranked` (line 1036), C4 at `namedAdjectives` (line 569)
- `src/interpret/read-recast.ts`: C4 at `recastOf` (line 24) and `recastBy` (line 36)
- `src/grammar/joins/structure.ts`: C3 at the row `joinSeries.rankLess` (line 427), and the `untestable` claim on what `uo` says of its two names
- `src/interpret/solve-taught-sentences.test.ts`: each cluster adds its items' cases

## Facts

- **The tests' helper**, in `src/interpret/solve-taught-sentences.test.ts`: `async function answers(texts: readonly string[], questions: Readonly<Record<string, SolveVerdict>>): Promise<void>` holds a log to be read whole (`left` empty) and each question to its answer.
- **Signatures.** `namedAdjectives(t: Extract<Term, { kind: "thing" }>, text: string, ctx: Ctx): void` writes a name's `/ɡ/` words and owner from `t.details` alone, and skips a detail with a `role` (`ofOne` in the same file takes it off). `recastOf(term: Term | undefined, here: Here): void` marks a verb only where `term.kind === "thing"`. `saidIn(claim: Claim, role: ClaimRole | typeof ROLE.verb): Term | undefined` and `exceptions(target: Term): Detail[]` are in `src/interpret/steps.ts`.
- **What each item left gives today** (probed 2026-12-28): 1.3 `unused anaphor:content`; 1.6 `noRow joinSeries:rankLess` and `noRow slot:adj`; 2.1 *unknown*, nothing left; 2.2 `dropped slot:adj` and `dropped hookJob:genitive`; 2.3 `noRow joinSeries:not`; 2.4 *unknown* for `vazozor vul` and *no* for `vazozor vahelar val`, nothing left; 3.2, 3.9, 3.10 and 3.11 `noRow lexReading:sake`; 3.3 and the joined condition of 3.4 `noRow overlay:clause_hinge:stance`; the outcome list of 3.4 `unused joinSeries:and`; 3.5 *there is a dog* answers *yes*; 3.7 *unknown*.
- **2.1c:** the item's `harur` needs `harum` in the question too; the first probe misspelled it, so that form is not probed yet.
- **3.4:** *although* is the hinge `thezem`. `zahelan vehohel thezem blarl zazozon zalazun zam vowurol.` parses, and nobody has asked about it yet.
- **1.6:** `zuol` with a SHARED adjective is *less … than* (`rank-joins.md#invert-u-stacks`); with none it is *last first*. A `/w/` sake word before an ordinary adjective is about that one property (`for-a-sake.md#attachment-sites`): `zedudal wodetham gohamul` is *the tea is pleasantly hot*.
- **No baseline.** This cloud machine has 16 GB. An uncached full build holds 12.1 GB, so the memory guard stopped `verify --baseline` twice: at its 9.4 GB limit, then, with `MEM_GUARD_MAX_MB=12500`, at the 2 GB floor. With no baseline every error counts as new.
- **The full check here.** Run it alone as `MEM_GUARD_MAX_MB=12500 npm run -s verify` with the default shards (the job cache then keeps it under the 2 GB floor; `TEST_SHARDS=2` runs a shard out of heap). At the end of phase 1 it failed on two tests alone, both of `runner/src/hooks/diagnose-background.test.ts`, which fail the same on a commit without the solver work; both faults are in `docs/backlog/follow-ups.md`. D10 holds on this machine only apart from those two.
- **A changed claim** needs a reader that did not write it: `npm run grammar-rows -- --claims --brief DIR`, a fresh subagent on DIR's three files alone, then `--confirm-claims --brief DIR`. Do it before the scoped check, which took 11 minutes and fails without it.
- A removed gap can make an `unanswered` note of a claim elsewhere stale; `npm run claims -- --solver` names each.

## Decisions settled

- General fix or case by case (autonomous): case by case, since the items share no recipe; 1.2 and 1.5 were one fault and got one fix.
- 1.7 (autonomous, *following the grammar*): an `ul` right after a closed set's join is one of its leftovers, as an item before the join is. An open `um` there stays left out, since others may be excepted too.
- 1.9 (autonomous): the truth check's fact `holdsPlace` says nothing of whom the place ranks among, as the row does.
- 2.5 (autonomous, *following the grammar*): a role pointer goes on to the phrase *instead* put there (`hooks.md#instead-el`), and to nobody where several stand there.

Open, each settled in its cluster:

- 3.11, what `hual` before a motive word says (class: review later, **Meanings**): no page states it. `for-a-sake.md#motive-tho-time-horizon` gives only `hual` after the motive word.
- 1.6, whether the row for a `/w/` sake word adds an inference: autonomous if it adds none, review later if it does.
- 3.10, whether *Should I …?* is answered by the other person's *you should …* (class: autonomous): `ought-for-a-sake.md` teaches the question. The plural `zuwenx` goes with it, or the word test fails.
