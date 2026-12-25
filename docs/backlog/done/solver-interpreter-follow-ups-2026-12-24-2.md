---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 10 follow-ups in what the solver answers and in how the interpreter reads, matches and replies, one of them a wrong *yes*.

*Its items are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: each item changes a solver encoding, where a mistake gives a wrong answer that no check sees.

The stories of `solver-testing.md` check and fix the solver's answers too. None names a file or a sentence of these items, so this story does not wait on them, and the one built second rebases.

Parts, in order: Part 1, The solver's answers; Part 2, Reading, matching and replies.

## Part 1: The solver's answers

**Items:**

- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 1): the solver leaves an *or* list or a *neither* of clauses that has a first mention in it (`zodozel vodozel xul zazozon vozuyel.` answers *unknown*), since `clauseNode` (`src/interpret/translate-links.ts`) refuses a `slot:newMember` frame in an item.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 1): the solver drops whose a named thing is: `zahelan godozel om blazozon.` writes `isa(ahela,odoze)` and `be(z(ahela))` and nothing of Azozon, with nothing left out, so after `zual godozel om blazozon vowurol.` the question `yel zahelan vowurol.` is *unknown*. `namedAdjectives` (`src/interpret/translate.ts`) could write `detail(Name, D)` for a genitive, as a first mention's details are written.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 2): the solver answers `beyond` to a question whose condition comes after a period: after `zazozon veruvol thohem blarl zalazun vowurol.`, `yel zazozon veruvol thohem blarl. zalazun vowurol.` leaves the question as `noRow overlay:clause_hinge:stance`, where the same question with no period is answered *yes*. A statement of the same shape is read since this story; nobody looked for where the question loses its second sentence.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 3): the solver reads a pair of tags (`zwaor`, universals-domains.md#bound-tags, tag-pronouns.md#tag-pairs) as its first tag alone, a wrong *yes*: after `zodozel zwal guzemel. zogozel zwol vehohel.` the question `yel zwaor guzemel.` (*are A and O sleepy?*) is answered *yes*, and after `zwaor guzemel.` the question about the second one is *unknown*. The pronoun's `bind.antecedents` holds both, and `throughAntecedent` (`src/interpret/steps.ts`) follows the first. Once a pair is read as its two members, the condition of a hinge over two sets can take one (`memberWords` in `src/interpret/translate-conditions.ts` leaves `zual godozel zwal dual gogozel dwol vayebel thohem blarl zwaor vowurol.` with no row).
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 3): `carry.holds` and `find.knows` of the core pack (`data/packs/core/possession.gloss`) still follow one participant: *every animal holds something if it carries something*, not that it holds what it carries. The solver now has a row for a rule over two bound tags, and `given.holds-gift` is written so.

**Files:** `src/interpret/translate-links.ts`, `src/interpret/translate.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/steps.ts`, `data/packs/core/possession.gloss`

## Part 2: Reading, matching and replies

**Items:**

- 2026-12-24 (`knowledge-realizer-follow-ups-2026-12-24`, phase 1): in a clause chain whose first clause has a closed `zual`, the later clauses carry its binder frame with no `hosted` list, so `standingOf` (`src/interpret/standing.ts`) finds no row for it and calls it `unclassified`: `zual godozel vowurol xam zalazun vehohel.` gives its second clause the commitment `no` (*every dog walks, and Alazun sits*), so the knowledge store takes the entry's as `no` too. `everyList` there reads `frame.hosted`; the carried frame has only its values.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 1): two replies still keep the asker's *I* and *you*: `fillAnswerReply` (`src/interpret/reply.ts`), so `reading.mjs solve` with *who walks?* after `zuwen vowurol.` prints `zuwen`, and `stepRefusedDraft` (same file, called in `src/interpret/evaluate.ts`), whose draft for a refused `yol varal buwen.` is `zuwen varal vul buwen.`, *I didn't pay me* (the draft was checked, not a full run). `answerLeaf` takes `{ log, asker }` for this since cluster C9 of that story.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 1): `sameReadings` tells a command after `xun` from the same command after `xan` with `vul` (`yol vehohel. xun vowurol.`, `yol vehohel. xan vowurol vul.`), where the pair inside one sentence is the same: the `vul` reading has an `order` entry of the act word over the denial that the `xun` reading lacks. A verbless clause after `xun` (`xun zalazun gwuzarul.`) equals neither its `vul` nor its `gul` spelling; the pages show `xun` with a verb only.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 1): a sentence that starts with `xul` is accepted (`zahelan vezuvel. xul zazozon vozuyel.`) and the search files it under *Asserted*; no page was found that says what a sentence-initial `xul` claims.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24`, phase 2): in `zual gogozel vezuvel thahum blarl. zogozer guzemel.` the standing of the second sentence is `unclassified` for `joinSeries:everythingBut`, though *because* states it: the reader gives the `zual` frame a `grounds` link of its own (`src/interpret/read.ts`), and `stoodForIn` (`src/interpret/match.ts`) keeps the last link of the two, not the hinge's.

**Files:** `src/interpret/standing.ts`, `src/interpret/reply.ts`, `src/interpret/evaluate.ts`, `src/interpret/read.ts`, `src/interpret/match.ts`

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences and questions are a test with the right answer
- Part 1: `npm run sweep -- --diff` shows no right answer lost
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences are a test, or a page sentence quoted under `## Dropped` says why the reading stays
- Part 2: `npm run engine-diff -- --diff` changes only what a fixed item of either part names
- Part 2: `npm run round-trip -- --check` and `npm test` pass
- `npm run verify -- --changed`
