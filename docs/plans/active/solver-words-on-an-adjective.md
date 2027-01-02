# One place says what a word on an adjective does to the claim

**Status:** IN PROGRESS (2027-01-02, phase 1 done)

**Landable cut:** C3: D2 holds through it, and D3 for a noun's adjective and for a stage or a mood word on the one adjective a sentence says.

## Work map

- D1 (every idea built or dropped): C5. Open.
- D2 (`unrowed`, `detail`, `namedAdjectives` and `detailMatch` read the table and name no kind): C1. Holds.
- D3 (each kind still open has an entry with a test, or is dropped): C4, C5. Open.
- D4 (`engine-diff -- --diff` changes only answers that an entry names): C5, at the end.
- D5 (`truth-check` lists no new wrong answer): C5.
- D6 (`round-trip -- --check` and `npm test` pass): C5.
- D7 (`verify -- --changed` passes): C5, met by the full `verify`.

Clusters, in order:

- C1 (D2): landable. Done. The table, with the three kinds the solver had.
- C2 (D3): landable. Done. Entries on a noun's adjective for the channels, MAY, NOTIONAL, RESIDUE, FORMER, CAUSE, and bare `wal`, `wual` and *only when*.
- C3 (D3): landable. Done. A stage or a mood word before the one adjective a sentence says is read as the sentence's own.
- C4 (D3): landable. The degree words on the one adjective a sentence says, and the seat `listed`.
- C5 (D1, D3, D4, D5, D6, D7): landable. A name's adjective beside a verb, then the story's `## Dropped` and the checks of the whole branch.

## Done items that hold

- D2: phase 1, C1. `src/interpret/adjective-words.test.ts`.

## Closed files

- `src/interpret/match.ts`
- `src/interpret/translate-ability.ts`
- `src/interpret/translate-phase.ts`
- `src/interpret/translate-reading.ts`
- `src/interpret/solver-form.ts`
- `src/interpret/solver-form.test.ts`
- `src/grammar/residue/phase.ts`

## Clusters left

1. C4 (D3): `src/interpret/translate-dropped.ts`, `src/interpret/translate.ts` (`plainKind`), `src/interpret/adjective-words.ts`, `src/interpret/adjective-words.test.ts`
2. C5 (D1, D3, D4, D5, D6, D7): `src/interpret/translate.ts` (`namedAdjectives`), `src/interpret/translate-body.ts` (`plainLabel`), `src/interpret/adjective-words.ts`, `src/interpret/adjective-words.test.ts`, `docs/meta/solver.md`, `docs/backlog/stories/solver-words-on-an-adjective.md`

## Open files

- `src/interpret/translate-dropped.ts`, C4: `KEEPS_CLAIM` (line 16) holds only *quite*, *very* and *extremely*, so `wamezem`, `wuhuram` and `wemem` before the adjective said are reported as dropped, though `match()` already asks for them (`zazozon welazem guzemel.` asked `zazozon wamezem guzemel.` is *unknown*). "A degree word keeps that claim" (very-and-slightly.md#grading-a-quality), and `wemem` "is a degree word, like *very*" (mood-on-one-adjective.md#mood-on-adjective); a `/w/` word that is none (`wagom` *as planned*) needs its own judgement. `ownWord` there reports no frame that a row left unwritten, so a stage on a listed predicate word goes unreported.
- `src/interpret/translate.ts`, C4: `plainKind` writes a predicate word as its bare kind but for a likeness, a margin and *sort of*, which go in `kd(K,w(..))`. Two wrong answers follow. A denied degree word (`zazozon welazem guzemel gul.`, *isn't very sleepy*) writes `neg(isa(azozo,uzeme))` and answers *no* to *is he sleepy?*, where a noun's answers *unknown*. And a stage's seat `listed` writes the plain word, so a list whose item is *no longer sleepy* writes `member(.., uzeme, ..)`. A word whose `plain` is not `holds` can go in the same `kd(..)`.
- `src/interpret/translate.ts`, C5: `namedAdjectives` writes a name's adjective as `isa(Name, Adj)` where `plainLabel` gives one, which it does only when the entry's `plain` is `holds`. So *no longer*, *can*, MAY and a restrictor on a name beside a verb lose the whole adjective, and *still* or a channel loses the word alone; each is reported as dropped. To write: the plain claim by `plain` (its denial for `denied`, nothing for `open`), and the word's term around `isa(..)` beside it, which a question with the word asks for.

## Facts

- `adjectiveWord(d: Detail): AdjectiveWord | undefined`, `wordsFit(asked: Detail, stated: Detail, inWrap: boolean): boolean`, `stageOf(f: Frame): PhaseName | undefined`, `lapsed(stage: PhaseName | undefined): boolean` in `src/interpret/adjective-words.ts`; `type AdjectiveWord = { frame: Frame; term: WordTerm; plain: Plain; at: Entry["at"]; graded: boolean }`, `type WordTerm = Wrap | { kind: "word"; functor: string } | "beside"`, `type Plain = "holds" | "denied" | "open"`, `type Seat = "noun" | "said" | "listed"`.
- `readsWord(reading: Reading, t: Term, d: Detail, own: boolean): boolean` and `wordText(word: AdjectiveWord | undefined, plain: string): string` in `src/interpret/translate-adjective.ts`.
- A word the solver reads but not at its seat is now left out under its own key (`noRow overlay:phasal:nextDescriber`); one with no entry, or two words on one adjective, stays `noRow slot:adj`.
- A graded ending is asked for: after `wevum` a question on `wevul` is *unknown*, and the other way round *yes*.
- With no entry on purpose, for the story's `## Dropped`: `war`, `wer`, `wur`, a `/w/` restrictor on `-m`, `wual` with occasions, and a graded one (`wamezem wal`), since the same word on `/h/` has no row either or no page says what is left; `wewom` and NOTIONAL before the one adjective a sentence says.
- `zazozon wal guzemel.` had its row before the story (`db920367c`).
- NOTIONAL is not moved to the clause by `solverForm`: written so, the statement's program is the same as for `theyum`, but a question with `weyum` finds no scene and answers *unknown* to its own statement.
- `zazozon wal guzemel gadamul.` reads as a name's adjective with `gadamul` as the predicate, so it is C5's.
- After C2, `engine-diff -- --diff` listed 6 differences, all page examples of the entries. It has not run since C3. `truth-check`, `round-trip` and the whole `claims -- --solver` have not run: run them in C5, once the solver is final.

## Decisions settled

- **What each word does to the plain adjective** (autonomous, Following the design): what the same word does to a whole sentence, since "the same word goes on `/w/`" and covers that adjective (mood-on-one-adjective.md#mood-on-adjective). So the channels, RESIDUE, CAUSE, *always*, *already* and *still* keep the plain adjective; *no longer*, *not yet* and *never* deny it; MAY, NOTIONAL, FORMER and *only when* leave it open.
- **The one adjective a sentence says** (autonomous, Following the design): a stage or mood word before it is read as the same word on the clause, as a restrictor is, so each answers a question with the other.
- **The key a left-out word is reported under** (autonomous, Code shape): its own, where the table knows the word, so the report says which word was not read.
- **Case by case or general** (settled in the story): the table.
