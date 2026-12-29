# The reader reads every part a word holds: handoff

**Status:** IN PROGRESS, 2026-12-29, phase 1.
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (every idea built or dropped): C1, C2. Open.
- D2 (each sentence of the seven items is a test): C1 (items 2, 4, 5, 6), C2 (items 1, 3, 7). Open.
- D3 (a field added to a unit's type fails the type check): C1 (the mechanism, the units of `read-terms.ts`), C2 (the units of `read-units.ts` and `read.ts`). Open.
- D4 (the question of decision 2 is an idea): C2. Open.
- D5 (`engine-diff -- --diff`): C3. Open.
- D6 (`sweep -- --diff`): C3. Open.
- D7 (`round-trip -- --check`): C3. Open.
- D8 (`npm test`): C3. Open.
- D9 (`verify -- --changed`): each cluster. Open.

Clusters:

- C1 (D1, D2, D3): landable. One table per unit type, `PartReaders<U>` in the new `src/interpret/read-parts.ts`, names what a place does with each field; `read-terms.ts` reads `Hosted`, `AdjectivePackage`, `HUnit` (shared, bar), `NpPackage` and the list parts by it; a quote term keeps `details`; a hosted join on `-r` takes the words after it as SHARED.
- C2 (D1, D2, D3, D4): landable. The same for `readH`, `readHook`, `countedRange` (`read-units.ts`), the left edge and the sentence body (`read.ts`); a reply of `/w/` words to an asked `/w/` restrictor on a stance; the idea of decision 2.
- C3 (D5, D6, D7, D8, D9): landable. The corpus diffs, `interpreter.md`, landing.

The seven items, probed again on `3a3a29eb0`:

1. `/w/` before a hook: holds, in `uom`, `ar`, a front hook, and the first hook of a later clause.
2. `/ɡ/` on a cite: holds with a plain word (`zalazun d[odoze] gamezem varuyol.`); `galam`, the item's word, now reads as a hinge and the parser refuses the sentence.
3. What an asked `har` or `hor` holds: holds; a time after it is read already, a name is not.
4. A number after a join in a hinge's or bar's `/b/`: the item's sentence is fixed since `dd2a984b4`; after a join on `-r` the number still drops (`zodozel gewem blar gragel.`), which is item 5's cause.
5. `/ɡ/` after a join that is a `/b/`: holds, for a join on `-r` alone.
6. The `/b/` of a `/ɡ/` word after a range's hook: holds (`countedRange`, which keeps only that word's `details`).
7. A reply of `/w/` words alone: holds where the asked restrictor grades a `/th/` word (`yel war thubom …`), which the full sentence of the reply leaves out as the speaker's own word.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `src/interpret/read-parts.ts` (new), `src/interpret/read-terms.ts`, `src/interpret/types.ts`, `src/interpret/coverage.ts`, `src/parse/scope.ts`, `src/parse/types.ts`, the engines that switch on a quote term (`src/interpret/{equal,match,solve,translate,labels,list-walk,topic-stretches,cli}.ts`, `src/realize/{terms,frames,meaning}.ts`), and the tests beside them.
2. C2: `src/interpret/read-units.ts`, `src/interpret/read.ts`, `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/interpret/translate-dropped.ts`, and the tests beside them; a new idea under `docs/backlog/ideas/agent-created/`.
3. C3: `docs/meta/interpreter.md`, `docs/backlog/stories/reader-reads-every-part.md`.

## Open files

None.

## Facts

- The solver leaves out a whole reading with any `unread` entry, a `dropped` one too (`src/interpret/translate.ts`), so these sentences answer *unknown* today and never a wrong *yes*. A detail no row writes is reported alone, and the reading stays (`src/interpret/translate-dropped.ts`).

## Decisions settled

- **The general change or case by case** (the story's 1, autonomous): (a), one table per unit type that must name every field.
- **What a `/w/` word before a hook grades** (the story's 2, autonomous, *Following the design*): (a), a detail of the hook, for which the solver has no row. The premise that no page says so is wrong: `in-clause-hooks.md#hook-w` says "a hook takes one the same way a `/ɡ/` or `/h/` word does", on a front hook too. What the graded hook claims, for the solver, is the question the idea takes.
- **What a place does with a part it has no meaning for** (the story's 3, autonomous): (a), a `noRow` on each word of the part.
- **The words after a hosted join on `-r`** (autonomous, *Following the design*): SHARED, as after `zar` in a role (`joins.md#unspecified-member-r-phrase`, `list-structure.md#a-word-for-the-whole-list`), as `dd2a984b4` settled for `-l` and `-m`.
