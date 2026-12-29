# Solver: sentences left out (handoff)

**Status:** IN PROGRESS (2026-12-29, phase 2 done: C3)

**Landable cut:** C3: D1 and D2 hold through it; items 1.1 to 1.10 and 2.5 are fixed with their tests and claims, and 3.1, 3.6 and 3.8 are dropped

Items are named by part and place in the story: 1.4 is the fourth item of Part 1.

## Work map

- D1 (Part 1 items fixed or dropped): holds, C1 to C3
- D2 (Part 1 tests and claims): holds, C1 to C3
- D3 (Part 2 items fixed or dropped): 2.5 done in C2; C4 has 2.1 to 2.4 left
- D4 (Part 2 tests and claims): 2.5 done in C2; C4 left
- D5 (Part 3 items fixed or dropped): 3.1, 3.6 and 3.8 are under the story's `## Dropped`; C5, C6 and C7 left
- D6 (Part 3 tests and claims): C5, C6 and C7 left
- D7 (`npm run sweep -- --diff`): on the solver phase 2 committed, against the phase's start (`--base 89ae7bd0d`): 26 more readings kept. Two counts go up with `uo` read: `unused shared:scale` by 5 (`uo` with no name is left for its scale, as `o` is), and `self denied:left joinSeries:rankLess` from 0 to 4 (the denial of a sentence with `uo` is left out). To run against `main` after the last cluster
- D8 (`npm run engine-diff -- --diff`): in phase 1 two changed readings, both an item's own `om` (1.2); not run in phase 2, which changed no reader or parser code; to run again after the last cluster
- D9 (`claims -- --solver`, `truth-check`, `word-test`): 0 failures each on the solver phase 2 committed; to run again after the last cluster
- D10 (`npm test`): after the last cluster
- D11 (`verify -- --changed`): after the last cluster

Clusters:

- C1 (D1, D2): landable. Done: 1.1, 1.2, 1.5, 1.10.
- C2 (D1, D2, D3, D4): landable. Done: 1.4, 1.7, 1.8, 1.9, 2.5.
- C3 (D1, D2): landable. Done: 1.3, 1.6.
- C4 (D3, D4): landable. Resumes and replies: 2.1, 2.2, 2.3, 2.4.
- C5 (D5, D6): landable. Sake words: 3.2, 3.9, 3.10, 3.11.
- C6 (D5, D6): landable. Hinges: 3.3, 3.4.
- C7 (D5, D6, D7, D8, D9, D10, D11): landable. The rest of the clause, 3.5 and 3.7, then the checks over the whole story and the landing.

Phase 2 built C3 alone: C3 took a row for each of three things (a member in a *because*, `uo` with *least*, a `/w/` sake word), and its checks found one fault more. C4 and C5 are next, then C6 and C7.

## Done items that hold

- D1, D2: `src/interpret/solve-taught-sentences.test.ts` holds each Part 1 item, and no claim says any longer that it waits on one (phases 1 and 2)

## Closed files

- `src/interpret/read-terms.ts`
- `src/interpret/read.ts`
- `src/interpret/steps.ts`
- `src/truth-check/facts.ts`
- `src/truth-check/pairs.test.ts`
- `src/grammar/topic.ts`
- `src/grammar/joins/structure.ts`
- `src/interpret/translate-rank.ts`
- `src/interpret/translate-marks.ts`
- `src/interpret/translate-frames.ts`

## Clusters left

- C4 (D3, D4): `src/interpret/read-recast.ts` (2.4), `src/interpret/reply-clause.ts` (2.3, `replyReader`), `src/interpret/translate.ts` (2.2, `namedAdjectives`), and the reading of a hinge on `-r` (2.1)
- C5 (D5, D6): `src/interpret/translate-sake.ts`, `src/grammar/feelings/core.ts`, `src/grammar/sakes/core.ts`
- C6 (D5, D6): `src/interpret/translate-condition-items.ts`, `src/interpret/translate-conditions.ts`
- C7 (D5, D6, D7, D8, D9, D10, D11): `src/interpret/translate-reading.ts` (3.5, `heldWrap`), `src/interpret/match.ts` (3.7)

## Open files

- `src/interpret/translate.ts`: C4 at `namedAdjectives` (line 569, called at 412)
- `src/interpret/read-recast.ts`: C4 at `recastOf` (line 24) and `recastBy` (line 36)
- `src/interpret/solve-taught-sentences.test.ts`: each cluster adds its items' cases

## Facts

- **The tests' helper**, in `src/interpret/solve-taught-sentences.test.ts`: `async function answers(texts: readonly string[], questions: Readonly<Record<string, SolveVerdict>>): Promise<void>` holds a log to be read whole (`left` empty) and each question to its answer.
- **Signatures.** `namedAdjectives(t: Extract<Term, { kind: "thing" }>, text: string, ctx: Ctx): void` writes a name's `/ɡ/` words and owner from `t.details` alone, and skips a detail with a `role` (`ofOne` in the same file takes it off). `recastOf(term: Term | undefined, here: Here): void` marks a verb only where `term.kind === "thing"`. `saidIn(claim: Claim, role: ClaimRole | typeof ROLE.verb): Term | undefined` and `exceptions(target: Term): Detail[]` are in `src/interpret/steps.ts`.
- **What each item left gives today** (probed 2026-12-28): 2.1 *unknown*, nothing left; 2.2 `dropped slot:adj` and `dropped hookJob:genitive`; 2.3 `noRow joinSeries:not`; 2.4 *unknown* for `vazozor vul` and *no* for `vazozor vahelar val`, nothing left; 3.2, 3.9, 3.10 and 3.11 `noRow lexReading:sake`; 3.3 and the joined condition of 3.4 `noRow overlay:clause_hinge:stance`; the outcome list of 3.4 `unused joinSeries:and`; 3.5 *there is a dog* answers *yes*; 3.7 *unknown*.
- **2.1c:** the item's `harur` needs `harum` in the question too; the first probe misspelled it, so that form is not probed yet.
- **3.4:** *although* is the hinge `thezem`. `zahelan vehohel thezem blarl zazozon zalazun zam vowurol.` parses, and nobody has asked about it yet.
- **C4, read and probed in phase 2, nothing edited** (`tmp/scratch` goes with the checkout, so probe again):
  - 2.1: `habar` is read as a detail `unit:adverb` of the claim whose `hosted` is the pronoun `habar` with the antecedent `habam`, so the condition is lost. `thoher` has a hinge frame that hosts the condition (`blerulal`), which the reader copies from the earlier hinge (`src/interpret/read-resumed-frame.ts`, line 37). The earlier time hinge is a detail of kind `time`, key `overlay:clause_hinge:*:before`, with `hosted` its noun or its `blarl` clause. `halar` and `harur` read alike.
  - 2.2: `zahelar godozel.` with no owner is read already; only the owner loses it. `namedAdjectives` gets the antecedent's details, and a pronoun's own (`termDetails`) are written nowhere.
  - 2.3: `zalazun vul.` after `zazozon vowurol.` is left the same way (`noRow joinSeries:not`), so the fault is a name beside `vul`, with or without the hook. `loneDenial` (`src/interpret/read-reply.ts`) takes a `vul` with nothing beside it, and `denyVerb` in `src/interpret/reply-clause.ts` then denies the verb of the sentence before.
  - 2.4: `vazozor vul` is a verb list `vul(vazozor)`, and `recastOf(term, here)` marks only a `thing`, so its member has no `recast`. `recastListed` (`src/interpret/translate-recast.ts`) reads a list whose members have one.
- **3.2 and 3.9 to 3.11** touch `src/interpret/translate-sake.ts`: `plainSake(f: Frame): boolean` there says whether a sake word has only its sake, stance vowel and ending; `askersSakes` keeps a question's motive the asker's; `prescriptionOf` refuses every link but an `anaphor`.
- **The word test's list.** `src/interpret/word-test-lists.ts` names what may go unnoticed. A new entry needs a page sentence that says the two words claim the same, and the narrowest slot.
- **The full check here.** Run it alone as `BUILD_JOBS_AT_ONCE=1 npm run -s verify` (about 11 minutes, under the memory guard's own limit). With every job at once, or 3, the guard stops it, also with `MEM_GUARD_MAX_MB=12500` and the tests cached. At the end of phase 2 it failed on two tests alone, both of `runner/src/hooks/diagnose-background.test.ts`, as in phase 1, where they failed the same on a commit without the solver work; the fault is in `docs/backlog/follow-ups.md`. D10 holds on this machine only apart from those two.
- **No baseline.** An uncached build with every job at once was stopped twice in phase 1. Nobody has tried `BUILD_JOBS_AT_ONCE=1 npm run verify -- --baseline`. With no baseline every error counts as new.
- **Before the full check,** run `npm run page-readers -- --write` after the last `--confirm`: a confirmed stamp makes the page's read-by block stale, which the check of the rows does not name.
- **Root-cause idea:** `solver-words-on-an-adjective.md`, for the third kind of word that `unrowed` lets stand on an adjective (`src/interpret/translate.ts`).
- Approach check: `solver-words-on-an-adjective.md`: kept, since no item left is a `/w/` word before an adjective.
- **A changed claim** needs a reader that did not write it: `npm run grammar-rows -- --claims --brief DIR`, a fresh subagent on DIR's three files alone, then `--confirm-claims --brief DIR`. Do it before the scoped check, which took 11 minutes and fails without it. The reader must be a `researcher` (a hook refuses `general-purpose`), and `groups.md` must say what each group leaves out before it starts. Taking a `pending` off a claim changes it too.
- A removed gap can make an `unanswered` note of a claim elsewhere stale; `npm run claims -- --solver` names each.

## Decisions settled

- General fix or case by case (autonomous): case by case, since the items share no recipe; 1.2 and 1.5 were one fault and got one fix.
- 1.7 (autonomous, *following the grammar*): an `ul` right after a closed set's join is one of its leftovers, as an item before the join is. An open `um` there stays left out, since others may be excepted too.
- 1.9 (autonomous): the truth check's fact `holdsPlace` says nothing of whom the place ranks among, as the row does.
- 2.5 (autonomous, *following the grammar*): a role pointer goes on to the phrase *instead* put there (`hooks.md#instead-el`), and to nobody where several stand there.
- 1.3 (autonomous, *following the grammar*): in a *because* on *every K*, the kind resumed is each member in turn, as in an *if* (`universals-domains.md#not-every`). A list beside that word stays left out.
- 1.6 (autonomous, *following the grammar*): `uo` is the rank of the same names turned round, and with one name the lowest, `least(S, A)`. A place counted from the bottom (`zuol wrodol`) stays left out.
- 1.6 (autonomous): a `/w/` sake word before an adjective is a mark beside the claim (row 100), which adds no inference: the claim is *the tea is hot*, and only a question with the sake word asks for the mark. In a denial or a condition it stays left out, since *isn't pleasantly hot* is not *isn't hot*.
- `zuol` and `zaol` before a shared quality are one claim (autonomous): both put the first name lowest, so the word test's list has the pair, for that shape alone.

Open, each settled in its cluster:

- 3.11, what `hual` before a motive word says (class: review later, **Meanings**): no page states it. `for-a-sake.md#motive-tho-time-horizon` gives only `hual` after the motive word.
- 3.10, whether *Should I …?* is answered by the other person's *you should …* (class: autonomous): `ought-for-a-sake.md` teaches the question. The plural `zuwenx` goes with it, or the word test fails.
