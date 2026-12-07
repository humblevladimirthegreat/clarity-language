# A conductor drops a row unit the Fields report settled

**Status:** READY, 2026-12-07, planned by the run queue.

**Epic:** `optimization.md`, the story `conductor-drops-settled-row-units.md` (all of it). The story's body is the design: its change, its evidence, and the user's two decisions of 2026-12-07 (a conductor may drop a planned unit, only on the previous phase's field-unit report, recorded in *Settled* and named in the phase report; only when every row of the unit is settled, never trimming a unit to its statable rows).

**Related:** [grammar-tables.md](../../meta/grammar-tables.md#batch-phases), [conductor.md](../../../.claude/agents/conductor.md), [runs.md](../../meta/procedures/runs.md#phase-report).

**Depends on:** nothing. `split-survey-units.md` (priority 4 in the same epic, not yet run) narrows the same `conductor.md` sentence for continuations; whichever lands second keeps both exceptions side by side.

## Implementation plan

One phase: one worker unit for the batch template and one conductor edit to `.claude/agents/conductor.md`, which no worker may make. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. Design authority *none*: two rule texts in editor notes, no code, no tool, no page under `docs/grammar/`.

What the planner found on 2026-12-07, for the unit's notes:

- **`docs/meta/grammar-tables.md`** (324 lines): *A migration batch* lines 259-324; *Phases* (`batch-phases`) lines 272-283, with step 2 **Rows** on line 278 and step 4 **The end** on line 280 (it carries the *Fields* lists into the epic's lists of what batches left); the **Fields.** paragraph on line 282, the last of the section, which says a rule no field holds is *reported under *Fields**; *Family items* starts line 284. Each batch unit writes what later phases need to `docs/plans/run-state/<plan>/<unit-id>.md` (line 274).
- **No *Settled* section exists yet**: no plan, phase report or procedure in the tree defines one (the retro `tips-from_grammar-tables-close-refactor.md`, finding 1 line 12 and sketch 1 line 20, names it without defining it). Where the record goes is open decision 1 below.
- **`.claude/agents/conductor.md`** (81 lines): line 33 is the *Run a phase's units at once* bullet under `## Workers`, holding *Never reorder a phase's units or split a phase yourself.* `split-survey-units.md` may narrow that sentence before this phase runs; read it as it stands then.
- **The runner needs no change**: it marks a phase finished on the conductor's `DONE` (`scripts/lib/run-queue-phases.ts` line 77), not per unit, so a phase with a dropped unit ends as any other. The phase report's **Units:** field (`runs.md`, *Phase report*) counts the units that ran, for the forecast.

### Phases

- **P1 The rule and its conductor sentence.** Units: W. W owns `docs/meta/grammar-tables.md` alone; the one `.claude/` sentence is the conductor's ([conductor edits](#conductor-edits)), applied after W's merge, with W's wording for the record. No unit needs another's output, and no two lists share a file.

### Units

**W The batch template drops a settled row unit.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; read `docs/meta/grammar-tables.md` (*A migration batch*: *Phases*, *Checks and commits*) and the story `conductor-drops-settled-row-units.md` (its body: the change and the two user decisions, `optimization.md#kinds` for the always-review list it falls under).
(1) In `docs/meta/grammar-tables.md`, add one paragraph after the **Fields.** paragraph (line 282) of *Phases*, starting **A row unit the Fields report settled.** It says: when the previous phase's field-unit report lists every row of a row unit as unstatable under **Fields**, the conductor does not launch that unit (it leaves the id out of `unit-worktree add` and launches no worker; `brief --phase` still writes its brief, which goes unused). It writes the unit's run-state file, `docs/plans/run-state/<plan>/<unit-id>.md`, with a `## Settled` section that lists the unit's rows and names the field unit's run-state file and report it relied on, so step 4 still carries those rows into the *Fields* lists; it records the unit as dropped on the plan's Status line beside the finished units, so a resumed phase does not launch it; and its phase report names the dropped unit on its **Units:** line. Only the whole unit drops: when any row of it is still statable, the unit runs as planned, brief unchanged (user decision 2). Only a field unit's report of the phase before counts: never a survey, the conductor's own probe, or a guess. Keep it to about four sentences in the page's voice; change nothing else on the page, and add no anchor.
(2) Report, under **conductor.md**, the sentence the conductor should add to `.claude/agents/conductor.md` line 33 beside *Never reorder a phase's units or split a phase yourself*, worded to match your paragraph; the plan's [conductor edits](#conductor-edits) give a draft.
**May edit:** `docs/meta/grammar-tables.md`.

### Conductor edits
<a id="conductor-edits"></a>

After W's merge, in `.claude/agents/conductor.md` line 33, right after the sentence *Never reorder a phase's units or split a phase yourself* (and after any exception `split-survey-units.md` added to it), add:

> The one unit you may leave out is a batch row unit whose every row the previous phase's field-unit report lists as unstatable under **Fields** (*A row unit the Fields report settled* in `docs/meta/grammar-tables.md`): leave its id out of `unit-worktree add`, launch no worker for it, record it as that paragraph says, and name it on your phase report's **Units:** line.

Use W's reported wording when it differs. Leave the rest of the bullet as it is.

### Rule digest

> - Read `AGENTS.md` first; it routes. This is a rule change in an editor note (design authority *none*): no code, no tool, no grammar page, no data file changes.
> - The user settled the rule (story `conductor-drops-settled-row-units.md`, decisions 1 and 2): a conductor drops a planned unit only on the previous phase's field-unit report, only when every row of the unit is settled, records it, and names it in the phase report. Never widen it to trimming a unit, to other unit kinds, or to other evidence.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report **left:** and **read:**.
> - Do not commit. Report in these fields, about 100 words: **done**, **files touched** (count), **verify** line, **conductor.md** (the exact sentence to add), **edited beyond the brief**, **left**, **read**, **inefficient**.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `docs/backlog/`, `docs/plans/`, `data/`, `docs/grammar/`, `src/`, `scripts/`, `package.json`.

### Checks

- At the phase's start, `npm run verify -- --baseline --reuse` (only `docs/backlog/`, `docs/plans/` and `tmp/` changed since the last full verify), before `npm run unit-worktree -- add W`. No `engine-diff`, sweep or round-trip: no engine changes.
- W: `npm run verify -- --changed` in its worktree before its commit (the story's Definition of Done).
- After W's merge and the [conductor edit](#conductor-edits), before committing it: `npm run verify -- --changed` in the run checkout, passing with no new errors (the story's Definition of Done). This is the final check. The change is Markdown under `docs/meta/` and `.claude/` only, so no full `npm run verify`, `npm run build` or `npm test` runs (`AGENTS.md`, *Quiet verification*).
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

Three, each ending with the co-author line; only the conductor commits:

1. `conductor-drops-settled-row-units W: the batch template drops a row unit the Fields report settled` (`docs/meta/grammar-tables.md` alone).
2. `conductor-drops-settled-row-units: conductor.md may leave out a settled row unit` (`.claude/agents/conductor.md` alone).
3. `conductor-drops-settled-row-units phase 1: consolidate` (this plan, and the epic's Status line clause when the plan lands).

## Open decisions

1. **Where the conductor records a dropped unit** (autonomous, the shape of a meta note's rule). The story says *the phase's *Settled* section*, which no plan or procedure defines yet. Options: (a) a `## Settled` section in the dropped unit's own run-state file, `docs/plans/run-state/<plan>/<unit-id>.md`, plus the plan's Status line for resuming; (b) a new *Settled* line under the phase's bullet in the plan; (c) the phase report only. **Recommendation:** (a): the batch template already routes everything later phases need through run-state files (line 274), so step 4's *Fields* lists find the rows where they find every other unit's, and the Status line is where a resumed conductor looks for what not to launch. Confidence: medium.
