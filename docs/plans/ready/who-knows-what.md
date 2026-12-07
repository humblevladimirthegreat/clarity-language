# Who knows what: per-party knowledge views over the log

**Status:** READY, 2026-12-07; planned by the run queue. **P1 done** 2026-12-07 (U1 `ef6767c69`, U2 `1225c0ac1`, O1 `402255130`; verify PASS). **P2 done** 2026-12-07 (O2 `eece795f6`, U3 `26112191f`, U4 `636359c24` and `5a7e55ec3`, U5 `4c51e29b7`, A1 `9bf2a3fc9`, fix `5c1ccf532`; round-trip 2340 → 2340; verify PASS). Settled by the conductor (autonomous): `calledAs` is a field of `ViewOptions`, not of `Host` (decision 1 (a)); U2's table went into `interpreter.md` (*Knowledge views*, [narrated shapes](../../meta/interpreter.md#narrated-shapes)) only (decision 3); a REPORTED source counts only when no `view` step comes before its `told` step; the log records an antecedent's turn (Open decision 2 (a), high): `LogEntry.words` and `antecedentTurns`; `unseen` is `ViewMatch.unseen?: number[]`; the CLI reads action records only from `--actions FILE`; spell-back declines a holder seam with no channel as `holder` (A1's one failure, fixed by the conductor). A1 found no other failure, so F1 and F2 are dropped and P3 is [the end](#the-end) alone. Next: P3.
**Epic:** `who-knows-what.md` (all of it): parties, the five accesses, the party's evidence, `view` and `askView`, the `unseen` mark, spell-back, the CLI, and the *Knowledge views* section of `interpreter.md`. Nothing is handed back.
**Related:** [interpreter.md](../../meta/interpreter.md) ([the log](../../meta/interpreter.md#the-log), [matching](../../meta/interpreter.md#matching), [standing](../../meta/interpreter.md#standing), [evidence and labels](../../meta/interpreter.md#evidence-and-labels), [action descriptions](../../meta/interpreter.md#action-descriptions), [the host](../../meta/interpreter.md#the-host), [the default verdict](../../meta/interpreter.md#the-default-verdict)), [realizer.md](../../meta/realizer.md#meaning-view), [solver.md](../../meta/solver.md) (the reading CLI's commands and `probe`).
**Depends on:** none. The epic's **Order** line (a hand number declines with `lexReading:number:th`) no longer holds: `zazozon thebam blazozon throdol vudurul.` realizes and round-trips today ([findings](#findings)).

## Implementation plan

Tooling only: no form, reading, parser, reader or realizer rule changes. P1 and P2 built the views, the CLI, `told` access, the `unseen` mark and spell-back, and audited them; what they settled is in *Knowledge views* of [interpreter.md](../../meta/interpreter.md#knowledge-views) and the reading CLI's list in [solver.md](../../meta/solver.md). P3 is the end, conductor work only, with no unit.

At the end of the phase the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) as [the end](#the-end) says.

### Phases

- **P3 The end.** No unit: the conductor does [the end](#the-end). This is the last phase.

### Checks

- **Final:** P3's full `npm run verify`, passing against an empty baseline; neither `npm run build` nor `npm test` runs after it. Also `npm run round-trip -- --check` once (spell-back calls the realizer; the ratchet must hold).
- **None of:** a style tail, the recall check, checkpoint work, `engine-diff`: no change edits `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/`, the parser, the reader or the realizer.

### The end
<a id="the-end"></a>

1. Check that *Knowledge views* in `interpreter.md` states every rule of the epic's design and decisions (`who-knows-what.md#design`). A1's findings (`docs/plans/run-state/who-knows-what/A1.md`) are input: one it confirmed and the section does not state yet, such as *a `told` or `saw` content is nested, so text access never spells back*, goes in.
2. The plan lands ([consolidate](../../meta/procedures/conducting.md#consolidate)): with no unreviewed *Decided by agent* entry, the epic is deleted, since nothing of it is left unplanned and the meta note owns the result; otherwise its Status line gains *plan `who-knows-what.md` landed* with the date and those entries. The plan and its run-state folder are deleted.

### Commits

- The end in one: `who-knows-what: end`.
