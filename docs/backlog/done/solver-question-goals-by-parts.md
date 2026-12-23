---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "solver-universal-set-step"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Makes the solver answer a yes/no question by what its terms stand for, not by their text, so a question that asks back what the log says is no longer *unknown* because its term carries the question's own id.

**Ideas:**

- `question-goals-matched-by-text.md`, *Ask a question's goal by what it says, not by its text*:

  > A yes/no question is answered by `hits` (`src/interpret/solve-questions.ts:194`): each atom of its goal by `atomHits` (line 211), each rule by `ruleHits` (line 373). Two of the paths compare text:
  >
  > - `ruleHits` holds a rule only when a reading that is on states *the same line but for the reading's id* (line 380: `rule.replaceAll(qid, name)`), with one case added per row so far: a whole-list denial (`notAllHits`), a channel (`via`), a MAY gate (`maybe(Id)`).
  > - `atomHits` asks a term that stands for no claim of its own by its shape (`shapeHits`, line 310, through `sameTerm`, line 329); a term keyed by the question's own id (`ls(Qid, z)`, `grp(Qid, K)`, `iff(c(Qid), o(Qid))`) has the same shape as no held atom, since the held one carries its own reading's id.
  >
  > So whenever the log says the question's content in another shape, or the term names the question's own id, the answer is *unknown*. Five follow-up items are each a case of it:
  >
  > - A list question after each member's own statement: `zazozon zalazun zal vowurol.` after `zazozon vowurol.` and `zalazun vowurol.` asks `owuro(z(ls(Qid, z)))` as one claim.
  > - A universal hinge asked back (`zual geyel gwozeduyol thewum blarl zeyer veduyol.`): its template term `iff(c(Id), o(Id))` names the reading's id and has no `Translation.conditionals` entry.
  > - `hual zazozon vowurol thomam.` asked back: the statement writes `always(may(T))`; the question, run without its own MAY, asks `always(T)`.
  > - An *or* sentence your own speech act claims (`zuwen varn zalazun vehohel xel zahelan veruvol.`), asked as `yel zalazun vehohel xel zahelan veruvol.`: row 74 claims `grp(Id, K)`, keyed by the statement's id.
  > - A denial between clauses with a group as an item (`zalazun veruvol xal zahelan vezuvel xul zazozon vowurol.`) asked back: `holds(neg(grp(Id,1)))` on each side, two ids.
  >
  > All five probe *unknown* on 2026-12-18 (`node scripts/reading.mjs probe`).

**State at the refill (2026-12-22):** holds; all five probe *unknown* again. In `src/interpret/solve-questions.ts` the functions are now `hits` (line 196), `atomHits` (213), `conditionalHits` (229), `claimHits` (243), `stepHits` (291), `shapeHits` (317), `sameTerm` (332), `CHANNEL_DATA` (364), `ruleHits` (378), `notAllHits` (398) and `covering` (410). The gap is narrower than *every term keyed by an id*: an *and*, *or* or *not both* list, a clause join, *if*, *although*, *even if*, plain `hual` and `zual geyel` each answer *yes* when asked back as stated.

**Cases so far**, each one more branch of the matching:

- `6c86f236e` (`gap-classes-question-goals` C1, C3): `notAllHits`, `conditionalHits`, `stepHits`, `shapeHits`, `sameTerm`
- `0ba9d7b0f` (the same story, C2): `ruledOut`, a change to `covering`
- `5ef895d1f` (the same story, C4): MAY's gate in `ruleHits`
- `8d046ba74` (`rulings-zone-stance-words` C1), since the idea was written: `source` and `at` beside `via`

They touched 4 to 13 files each. `gap-classes-question-goals` was a story of its own.

**Cases still open:** the five the idea lists, and `zazozon zalazun zael vowurol.` after `zazozon vowurol.`, also *unknown*.

**Open stories it would trim:** none names these functions.

## Open decisions

1. **The general change, or a branch each time.** Five kinds of question miss for one reason: the question's term is compared as text.
   - (a) One story: a term keyed by the question's id is compared by what it stands for, kind by kind, each kind its own commit with its `engine-diff`. About two phases for all the open cases.
   - (b) Carry on: a branch in `ruleHits` or `atomHits` for each case when a story meets it. Each has taken about a cluster, so about five clusters, and the next id-keyed term misses again.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). A learner who asks back a sentence the log just took is told *unknown* today. The idea proposed an epic with a story a kind; the kinds all edit `solve-questions.ts`, so one story keeps them in one context.

   **User decision (2026-12-23):** (a). A learner who asks back a sentence the log just took is told *unknown* today. The idea proposed an epic with a story a kind; the kinds all edit `solve-questions.ts`, so one story keeps them in one context.

2. **Which list questions their members answer.** After `zazozon vowurol.` and `zalazun vowurol.`, the question `zazozon zalazun zal vowurol.` is *unknown*. Each series needs its own rule.
   - (a) *And* lists only: *yes* when each member's claim holds.
   - (b) *And* lists, and *and/or* (`zael`): *yes* when any one member's claim holds.
   - (c) Every series, *pick one* (`zel`) included.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (b). `set-joins.md` reads `ae` as *at least one is true*, so one member's claim answers it. `zel` also needs the other members denied, so it waits for its own row.

   **User decision (2026-12-23):** (b). `set-joins.md` reads `ae` as *at least one is true*, so one member's claim answers it. `zel` also needs the other members denied, so it waits for its own row.

## The change

Written for the recommended picks. What each term stands for is already on `Translation` or in the question's claim, so nothing here needs `src/interpret/translate.ts`, which `solver-universal-set-step` edits. If a step turns out to need it, stop and say so rather than edit it beside that story.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **Lists.** Where `atomHits` finds the question's own claim for a term and that claim has an *and* or *and/or* list in a role, split the claim into one claim for each member, as `notAllHits` splits a *not both* list into its items, and ask each with `claimHits`. An *and* list is held when each is, *and/or* when one is. A denied member of an *and* list still answers *no*, as today.
3. **Groups.** `grp(Qid, K)` fits a held `grp(Id, K)` when their items fit, each item a slot `i(grp(..), J)` of `Translation.slots`, compared with `fitsQuestion`. The groups' own rules tell an *or* from an *and*: compare the job too, so that *one of them* never answers *both*. This settles the `varn` case and the denial between clauses.
4. **Universal templates.** `iff(c(Qid), o(Qid))` has no entry in `Translation.conditionals`, because `translate-conditions.ts:276` leaves a universal's out. Give the template one, with its slots, so that `conditionalPairs` (`src/interpret/translate-facts.ts:114`) fits two templates by condition and outcome as it fits two plain hinges. Check that no template fits a member's own conditional.
5. **MAY under `hual`.** `docs/meta/solver-jobs.md` settles this one: "A question with its own MAY asks whether it could be so: it runs without the MAY, as `couldBe`, whichever job is called." So `yel zazozon vowurol thomam.` answers *yes* after its statement, but `yel hual zazozon vowurol thomam.` is *unknown*: the statement writes `always(may(T))` and the question, run without its MAY, asks `always(T)`. `ruleHits` holds that rule by one with the MAY inside it, for a question that runs as `couldBe` only.
6. Tests in `src/interpret/solve.test.ts`: each case asked back, its near miss (a list with one member missing, *or* against *and*, another condition), and `zael` after one member.
7. Say in `docs/meta/solver-jobs.md`, where it says how a question is answered, that a list, a group and a template are matched by their parts.

Under 1 (b), build only the lists and MAY steps, the two a learner meets first.

**Files:** `src/interpret/solve-questions.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate-types.ts`, `src/interpret/solve.test.ts`, `src/interpret/translate-clauses.test.ts`, `docs/meta/solver-jobs.md`.

## Definition of Done

- `npm test -- src/interpret/solve.test.ts src/interpret/translate-clauses.test.ts`
- `npm run engine-diff -- --diff` changes only answers that were *unknown*, each named in its commit
- `npm run sweep -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
