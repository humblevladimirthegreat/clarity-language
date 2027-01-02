# One place says what a word on an adjective does to the claim

**Status:** IN PROGRESS (2027-01-02, phase 1, preflight)

**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (every idea built or dropped): C1, C2, C3, C4. Open.
- D2 (`unrowed`, `detail`, `namedAdjectives` and `detailMatch` read the table and name no kind): C1. Open.
- D3 (each kind still open has an entry with a test, or is dropped): C2, C3, C4. Open.
- D4 (`engine-diff -- --diff` changes only answers that an entry names): C4, at the end. The start save ran with the baseline, before the first edit.
- D5 (`truth-check` lists no new wrong answer): C4.
- D6 (`round-trip -- --check` and `npm test` pass): C4.
- D7 (`verify -- --changed` passes): C4, met by the full `verify`.

Clusters, in order:

- C1 (D2): landable. `src/interpret/adjective-words.ts`, the table, with the kinds the solver has (ability, a stage of change, a sake word, and the words `detailMatch` already compares: a likeness and the hedges), read by `unrowed`, `detail`, `namedAdjectives` (`plainLabel`) and `detailMatch`. No answer moves.
- C2 (D3): landable. The entries for a noun's adjective: the channels, MAY, NOTIONAL, RESIDUE and FORMER, CAUSE, and the restrictors on `/w/`.
- C3 (D3): landable. The one adjective a sentence says: a stage or a mood word on `/w/` is read as the same word on the clause (`solverForm`, as a restrictor already is), and the degree words `wamezem`, `wuhuram` and `wemem` are written and no longer reported.
- C4 (D1, D3, D4, D5, D6, D7): landable. A name's adjective beside a verb (`zazozon wuvum guzemel vezuvel.`): each kind written by its entry. Then the solver page, the row's table text, the story's `## Dropped`, and the checks of the whole branch.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1: `src/interpret/adjective-words.ts` (new), `src/interpret/translate.ts`, `src/interpret/match.ts`, `src/interpret/translate-marks.ts`, `src/interpret/translate-ability.ts`, `src/interpret/translate-phase.ts`, `src/interpret/translate-sake.ts`, `src/interpret/translate-body.ts`
2. C2: `src/interpret/adjective-words.ts`, its test, `src/grammar/knowing/moods.ts`, `src/grammar/residue/phase.ts`
3. C3: `src/interpret/solver-form.ts`, `src/interpret/translate-dropped.ts`, `src/interpret/translate.ts`, and their tests
4. C4: `src/interpret/translate.ts`, `docs/meta/solver.md`, `docs/meta/solver-encoding.md`, `docs/backlog/stories/solver-words-on-an-adjective.md`

## Open files

none

## Facts

- Probed on the unedited code: `zazozon wal guzemel.` (the sentence's one adjective) already has its row, `restrictedAdjective` in `src/interpret/solver-form.ts` (`db920367c`). Open for a restrictor is an adjective of a noun or of a name beside a verb.
- A sentence's one adjective with a stage or a mood word is `noRow slot:adj`; a noun's with a stage reads, and with a mood word, CAUSE or a restrictor is `noRow slot:adj`. A name's beside a verb loses the whole adjective with any word but *already*, *still* and a sake word, and is reported as dropped.
- `zazozon welazem guzemel gul.` (*isn't very sleepy*) answers *no* to `zazozon guzemel.`, with no report; on a noun the same denial leaves it *unknown*.

## Decisions settled

- **What each word does to the plain adjective** (autonomous, Following the design): what the same word does to a whole sentence, since "the same word goes on `/w/`" and covers that adjective (mood-on-one-adjective.md#mood-on-adjective). So the channels, RESIDUE, CAUSE, *already* and *still* keep the plain adjective; *no longer* and *not yet* deny it; MAY, NOTIONAL and FORMER leave it open; a restrictor does what the same restrictor does on `/h/`.
- **The one adjective a sentence says** (autonomous, Following the design): a stage or mood word before it is read as the same word on the clause, as a restrictor is, so each answers a question with the other. Beside a verb or another word it covers less than the clause, and keeps the table's reading.
- **Case by case or general** (settled in the story): the table.
