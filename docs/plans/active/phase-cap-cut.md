**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (handoff check: a landable field per cluster, the `Landable cut` line, tests): C1, open.
- D2 (the runner launches the phase at `phaseCap`, its rest and fixes, with `--final`, both transports, test): C3, open.
- D3 (`conduct --final`: the prompt's paragraph, the session request, `--help`, test): C2, open.
- D4 (`DONE` with `- Split: <id>` accepted, logged, in the merge note; a bad split stops the story; tests): C3, open.
- D5 (the split's story gets the parent's priority plus 0.001 by `runner`, none when the parent has none; test): C3, open.
- D6 (each dependent of the parent also waits on the new story once the split merges; test in and outside the epic): C3, open.
- D7 (`backlog.md#who-sets-a-priority` and `#frontmatter-fields` or `#links`): C5, open.
- D8 (`--status` and the runner UI list a cap split with no priority as waiting on one): C3 (the block text `--status` prints), C4 (the runner UI), open.
- D9 (a final phase's `HANDOFF` still parks at the cap; the text says no landable cut was reached and quotes the handoff's line): C3, open.
- D10 (`conducting.md`: landable cluster ends in the work map and handoff sections, the cut's own section, its decision class): C5, open.
- D11 (`.claude/agents/phase-owner.md`: the final phase's rule in a line pointing to the cut's section): C5, open.
- D12 (`runs.md#phase-report` names `- Split:`; `queues.md` the loop step 4 and a parked story, `planning.md#phases`: the cap cuts first): C5, open.
- D13 (decision 1 built as its User decision says): C3, C4, open.
- D14 (decision 2 built as its User decision says: a split only at the phase cap): C3 (the runner refuses a split outside the final phase), C5 (the docs), open.
- D15 (`npm run verify -- --changed` and `npm test` pass): C6, open.

Clusters, each with whether the branch merges once its commits are in:

- C1 (D1): not landable (the handoff check asks for fields that only C5's `conducting.md` teaches).
- C2 (D3): not landable (the final-phase paragraph names the cut's section of `conducting.md`, which C5 writes).
- C3 (D2, D4, D5, D6, D8, D9, D13, D14): not landable (the runner launches `--final` and takes splits that only C5's docs teach).
- C4 (D8, D13): not landable (C5's docs still missing).
- C5 (D7, D10, D11, D12, D14): landable.
- C6 (D15): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1), ~12k: `scripts/lib/handoff-check.ts` (`handoffIssues` 87-103, a new export `landableCut`), `scripts/lib/handoff-check.test.ts`, `scripts/lib/run-queue-world.ts` (`handoffWith` 28-32 gains a Status and a `Landable cut` line; the fake phase 487-516 gains the `onPhase` hook C3's tests need, World type 120-229), `scripts/lib/run-queue-leftover.test.ts:73` if its Status insert clashes.
2. C2 (D3), ~22k: `scripts/conduct.ts` (`cli` 89-177, `conductArgs` 181-196, `buildPrompt` 215-242, `phaseRequest` 296-325), `scripts/conduct.test.ts`; `scripts/lib/launch-requests.ts` only if the request needs a field beside its prompt.
3. C3 (D2, D4, D5, D6, D8, D9, D13, D14), ~49k: `scripts/lib/run-queue-phases.ts` (`runPhases` 48-182, `PhaseLaunch` 192-207, `capPark` 251-258, `merge` 361-411, `closeOnBranch` 413-430), `scripts/lib/run-queue-procs.ts` (`runPhase` 335-370: the argv moves to an exported `phaseArgs`), `scripts/lib/run-queue-state.ts` (a `reportSplit` beside `reportOutcome` 159-210), `scripts/lib/backlog.ts` (the `capSplit` key in `FRONT_KEYS`/`OPTIONAL_KEYS` 186-188 and the story type; `readiness` 352-357: the no-priority block of a cap split names its parent), `scripts/run-queue.test.ts` (the phase-cap test 254-262 and new tests).
4. C4 (D8, D13), ~16k: `scripts/lib/run-queue-status.ts` (`BacklogStoryView` 125-175, `storyView` 225-255: the split's parent), `scripts/runner-ui/story-marks.ts` (a split mark in `storyMarkList`), `scripts/runner-ui/cards.ts` (205-320, the marks it draws), `scripts/runner-ui.test.ts` (890-920).
5. C5 (D7, D10, D11, D12, D14), ~40k: `docs/meta/procedures/conducting.md` (task table 5-18, `#phases` 42-53, `#decision-classes` 157-200, `#consolidate` 365-392, a new `## The cut at the phase cap` section with `<a id="cap-cut">` and task `cap-cut`), `.claude/agents/phase-owner.md`, `docs/meta/procedures/runs.md#phase-report` (68-93), `docs/meta/procedures/queues.md` (the loop 167-180, a parked story 379-400), `docs/meta/procedures/planning.md#phases` (107-115), `docs/meta/procedures/backlog.md` (`#frontmatter-fields` 43-55, `#links` 91-99, `#who-sets-a-priority` 151-165).
6. C6 (D15): the phase's full `verify`; no file of its own.

## Open files

None.

## Facts

Names the clusters settle, so a later cluster needs no earlier file:

- `--final` is `conduct`'s flag for the last phase the cap allows; `PhaseLaunch.final` (boolean) carries it, set when `phaseNumber(phase) === phaseCap`, and a fix's launch spreads the phase's.
- The cut's section is `conducting.md#cap-cut`, loaded with `npm run -s procedure -- conducting cap-cut --no-core`.
- A cap split's story carries `"capSplit": true` beside `"from": "<parent>"` in its front matter; the runner writes the key when it accepts the split.
- Forecast: phase 1 takes C1, C2 and C3; phase 2 takes C4, C5 and C6. The story's `size` of 2 stands.

## Decisions settled

- **The cut's bookkeeping is the runner's** (blocking, Process, accepted at high, flagged; ledger line `phase-cap-cut-1`): the story's step 1 had the owner add the new story to each dependent's `after` by hand, but D6 asks for a test of it once the split merges, which only code can meet. The runner adds it in the merge's close commit (`closeOnBranch`), which also catches a dependent written on `main` during the run; at the split's acceptance it writes the `capSplit` key and stages the priority (`priority-staged` on the parent's record, applied at `done`).
- **The cap split's mark is a front-matter key** (autonomous, Code shape): `"capSplit": true`, written by the runner, so `--status`, the runner UI, the close commit and the merge note know a cap split from any other story whose `from` names a parent. A store field would need a store version and an upgrade step for the same fact.
- **A split outside the final phase stops the story** (autonomous, following decision 2): a `- Split:` on a phase that is not the cap's, or on any outcome but `DONE`, stops the story with the reason.
- **The handoff fields' shape** (autonomous, Code shape): each cluster gets one Work map line that starts with its id and says `landable` or `not landable (<reason>)`; the `**Landable cut:**` line sits before the first section, after the **Status:** line, and names a cluster the Work map marks landable, or says `none` with its reason.
