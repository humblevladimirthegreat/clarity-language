# Follow-ups

Small fixes someone noticed and left alone: a dead link, a stale name, a page that disagrees with the code, a file past its size limit, a tooling bug with an obvious fix. The `follow-ups.md` standing epic reads this file: when it has a priority and nothing ready, its refill groups similar items into stories and removes the items it wrote ([standing epics](../meta/procedures/backlog.md#follow-ups)).

An item belongs here when it needs no design decision and about one phase of work at most. A design question goes to an epic's **Open decisions** or an idea ([ideas.md](../meta/procedures/ideas.md)); a waste of tokens or time goes to a phase report's *Inefficient* line, or to the retro.

Add an item as one bullet at the end of `## Items`: the date, where it was found in parentheses (a plan and phase, a retro, or *user*), then what is wrong and where, with file and line when known. An urgent item, one that makes a check pass when it should fail, hides a failure or its cause, makes a check fail on `main`, or blocks other work ([the test](../meta/procedures/backlog.md#follow-ups)), carries `**urgent:** <reason>.` right after its head: `- 2026-12-14 (story P2): **urgent:** a check fails on main. <what is wrong and where>`. Git merges this file by keeping both sides' lines (`.gitattributes`).

## Items

- 2026-12-16 (`rulings-speech-dependents`, phase 3): `entryLine` in `src/grammar/render-reserved.ts` (about line 263) writes *No spelling: the rule rejects a shape.* for every `noSpelling` row, which is wrong for a reservation of a reading whose spellings parse (`reserved.firmLinker`, `reserved.roleHookedPart`); word it so both cases are true, in the row blocks' line too (*no spelling: the rule rejects a shape, so the row has no witness*).
- 2026-12-16 (`follow-ups-refill-2026-12-16`, session build, leaf W5): `docs/plans/active/units.md` is a leftover handoff of the `units.md` epic's phase 1, which landed 2026-11-11 (its **Status:** still says *IN PROGRESS*), and no `units` story is in the store (`npm run -s backlog -- show units`: *no story*); `git rm` it, after checking no file names it.
