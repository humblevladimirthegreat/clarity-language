# Solver gaps: what is left

**Status:** IDEA 2026-12-02. Cut down from the plan `grammar-gaps.md`. Its phases shipped these changes. A sentence-initial `xan` or `xun` reads as `xevewom` (… `vul`), and a sentence-initial `xen` or `xaen` is rejected (`choiceJoinOpens`, D-90), taught in [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md) and [list-verbs.md](../../grammar/intermediate/list-verbs.md). A whole-stem resume binds the most recent word of its own kind first ([resume-sense.md](../../grammar/intermediate/resume-sense.md)). The realizer writes a stance-list hinge whose condition is a clause, and two hinges with different conditions as two pairs ([`frames-hinge.ts`](../../../src/realize/frames-hinge.ts), [`frames-stance.ts`](../../../src/realize/frames-stance.ts)). A clause sequence with first mentions in several members is translated, each member's first mentions on its own id ([solver.md](../../meta/solver.md#translation-table) row 50). 2026-12-02 (user): its reader and realizer items (number verbs, special values, standalone `/th/` joins) moved to `reading-realizer.md`, and the idea was renamed from `grammar-gaps.md`.  
**Related:** [solver.md](../../meta/solver.md#translation-table) row 50, [clause-sequence.md](../../grammar/beginner/clause-sequence.md#clause-sequence), [`translate-links.ts`](../../../src/interpret/translate-links.ts), [`log.ts`](../../../src/interpret/log.ts) (`readQuestion`).

## Problem

- **A sequence question with its act written out.** Row 50 answers a sequence question only when the outer reading holds nothing but the list. A question that writes its act, with `yel` or `?`, stays `beyond` (`noRow clauseJoin`), whether or not its members hold first mentions; the written act is the likely cause (not yet traced). With the log `zazozon vehohel xan zazozor vowurol.`:
  - `node scripts/reading.mjs solve FILE 'zazozon vehohel xan zazozor vowurol.'` → `yes`
  - `'yel zazozon vehohel xan zazozor vowurol.'` and `'? zazozon vehohel xan zazozor vowurol.'` → `beyond`, `left ?q:1.0 clauseJoin: noRow` (`?q:0.1` for `?`)
  - The same holds with first mentions (`zazozon dodozel vayebel xan zalazun dabedal vayebel.`). A one-clause question takes its act fine: `yel zazozon vehohel.` → `yes`.

## Sketch

- Let row 50's question path look past the question's own force frame, as the one-clause path does, so `yel … xan …` and `? … xan …` ask the members and the `then` steps as the bare sequence does. Goal: the three probes above answer as the bare form does, with a case in `translate-clauses.test.ts`.

## Open questions

None yet. If the question force reaches the sequence by a path other than one force frame on the outer reading, settle where it goes from [questions.md](../../grammar/beginner/questions.md) before changing the row.
