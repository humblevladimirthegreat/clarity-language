# plan-then-stops: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).
**Landable cut:** none (C1's page would teach a stop that the loop does not make before C2).

## Work map

- D1 Decision 1 is built as its User decision says: C1, C2, open.
- D2 `sentence-linkers.md#sentence-linkers` teaches it with one example, and its agent summary states it: C1, open.
- D3 `xevewom` stops nothing, and each page, cheat sheet and row that says a `xan` sentence reads as a `xevewom` one agrees: C1, open.
- D4 The owning grammar row states it, and the rows it reaches are settled from `--impact`: C1, open.
- D5 `run` calls no handler of a stopped command, and the result names it and what stopped it, with the listed tests: C2, open.
- D6 A command stopped by a waiting one runs once the answer lets that one finish: C2, open.
- D7 `plan` and `docs/meta/interpreter-hosts.md` say the same: C2, open.
- D8 `engine-diff -- --diff` shows only what the rule names: C2, open.
- D9 `round-trip -- --check` and `verify -- --changed` pass: C2, open.

Clusters:

- C1 (D2, D3, D4): not landable (the page would teach a stop the loop does not make).
- C2 (D1, D5, D6, D7, D8, D9): landable.

Forecast: one context for C1 and C2, and the fixed close for a change to grammar rows: 2 phases, as `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `src/grammar/speech/turns.ts:607-654` (row `sentence.bodyClause.Linker`, which owns the reading), `docs/grammar/intermediate/sentence-linkers.md:193-385`, `docs/grammar/cheat-sheets/word-reach.md:123`, the comments at `src/parse/linkers.ts:64` and `src/interpret/read.ts:1081`, `src/interpret/read-clauses.test.ts:77`, the golden `src/grammar/fixtures/expand-rows.jsonl`. Settles D2, D3, D4.
2. C2: `src/interpret/run.ts`, `src/interpret/evaluate.ts` (`plan`), `src/interpret/turn-parts.ts`, `src/interpret/host.ts` (`Session`), `src/interpret/standing-orders.ts`, `src/interpret/in-force.ts`, their tests, `docs/meta/interpreter-hosts.md`. Settles D1, D5, D6, D7, D8, D9.

## Open files

None.

## Facts

- The reader needs no change: a sentence-initial `xan` links with the gloss `and-then` and `xevewom` with `next`, so `sameReadings` already tells `yol vehohel. xan vowurol.` from the same with `xevewom`. `isSequenceLinker` (`src/parse/linkers.ts`) is true of `xan` and `xun` alone.
- `xan vowurol.` with no act word keeps the command's act, and reads the same as `yol xan vowurol.`

## Decisions settled

All autonomous, *Following the grammar* or *Code shape*:

- **A command in an earlier turn counts.** A linker reads the sentence right before it, whoever said it (`sentence-linkers.md#past-a-period`), so a `xan` that opens a turn follows the last command of the turn before, unless a line was logged between them.
- **The clause of a stand-in is passed over** (`thohem blarl.` and its sentence), as a question is: it belongs to the command that holds the stand-in.
- **A stopped standing order does not stand, and a stopped withdrawal withdraws nothing,** since neither command was done.
- **The result's shape:** a stopped command is `refused`, with `stoppedBy` naming the command that could not be done, at the head of the chain, and no reply, as a stopped step inside a sentence has none. `plan` names the command it follows as `after`.

