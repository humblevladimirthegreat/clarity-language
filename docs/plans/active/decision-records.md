# Decision records

**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight). *Decided by agent:* none.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `hasOpenDecision` reads a `###` decision with no answer as open; an answer in another spelling is no answer | C1 | open |
| D2 `parseDecisions`, `hasOpenDecision`, `decide`'s write-back read the one shape; the shape check reports file, item, reason | C1 | open |
| D3 the class names are one constant, tested against the bold test names of `conducting.md#decision-classes` and `#audited-runs` | C1 | open |
| D4 the runner never parks on a report whose Open decisions fail the check | C2 | open |
| D5 `decide <id> <n> --pick <letter>` | C3 | open |
| D6 `decide` with no park: `<n> <answer>`, `--accept`, `--accept-all` (an answered decision skipped) | C3 | open |
| D7 an epic at `REFINING` becomes `READY` with the date on its last answer | C3 | open |
| D8 a target with no **Open decisions** or no decision `n` is refused, nothing written | C3 | open |
| D9 the `recall-check-back-on 1 --accept` repro in a test checkout | C3 | open |
| D10 `npm test`'s story checks run the shape and citation checks on every epic and story not done | C1 (the checks and their unit tests), C4 (run on the backlog) | open |
| D11 every epic and story `decisions.md#migration` covers is in the shape, with the script's proof list | C4 | open |
| D12 `grammar-rulings.md` has no `### Decisions`; no link to `#decisions` is left | C4 | open |
| D13 each story's citations follow `decisions.md#citing`; no Definition of Done item restates an answer | C4 | open |
| D14 a follow-up for each epic or story skipped because a story is under way | C4 | open |
| D15 `conducting.md`, `planning.md`, `backlog.md` say the open-decision half of `decisions.md#pages`; no page or agent file says to record a settled decision by hand | C5 | open |
| D16 `npm run -s lint:meta-docs` passes | C5 | open |
| D17 `npm run verify -- --since origin/main` passes | landing | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the parser and the checks** (D1, D2, D3, the code of D10): `scripts/lib/backlog-decisions.ts`, `scripts/lib/backlog-decisions.test.ts`, `scripts/lib/backlog-decision-check.ts` (new: the shape check and the citation check), `scripts/lib/backlog-decision-check.test.ts` (new), `scripts/lib/backlog.ts` (`hasOpenDecision`, lines 412-441).
2. **C2, the runner's report check** (D4): `scripts/lib/run-queue-blocked.ts`, `scripts/lib/run-queue-blocked.test.ts`, `scripts/lib/run-queue-park.ts` (`blocked`, lines 107-112), `scripts/lib/run-queue-phases.ts` (the `PARKED` branch, lines 130-133), `scripts/run-queue-park.test.ts`, `scripts/lib/git-scenes/run-queue-park.ts`, `scripts/lib/git-answers/run-queue-park.json`, and the report fixtures of `scripts/runner-ui-park.test.ts`, `scripts/run-queue-usage.test.ts`, `scripts/lib/run-queue-events.test.ts`.
3. **C3, `decide`** (D5 to D9): `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog-decide.test.ts`, `scripts/lib/git-scenes/backlog-decide.ts`, `scripts/lib/git-answers/backlog-decide.json`, `scripts/backlog.ts` (the `decide` command, lines 465-490 and 605-620), `scripts/runner-ui.ts` (its `decide` body, lines 395-405).
4. **C4, the migration** (D10 on the backlog, D11 to D14), phase 2: a one-off script in `tmp/scratch/`; `scripts/backlog-data.test.ts`; the epics `docs/backlog/epics/effect-v4.md`, `grammar-rulings.md`, `hygiene.md`, `idea-rulings.md`, `lean-tests.md`, `prose-in-step.md`, `recall-check-in-runs.md`, `simplify-joins.md`, `trait-tables.md`, `follow-ups.md`, `optimization.md`, `decisions.md` (`units.md` only if its story is no longer under way); the stories `docs/backlog/stories/recall-check-back-on.md`, `rulings-*.md`, `rulings-user-decisions.md` if present, `run-background-waits.md`, `simplify-joins-adjective-swap.md`, `simplify-joins-front-joins.md`, `trait-tables-reach-scale.md`, and any other the check flags; `docs/backlog/follow-ups.md`.
5. **C5, the pages** (D15, D16), phase 2 or 3: `docs/meta/procedures/conducting.md`, `planning.md`, `backlog.md`, `queues.md`, `runs.md`, `session-builds.md`, `ideas.md`, `.claude/agents/phase-owner.md`, and any other agent file under `.claude/agents/` that `grep -rlE "Status line|Open decisions"` finds.

## Open files

None yet.

## Facts

- The baseline for `verify` ran at phase 1's start.
- The runner merges the run branch into `main` only when the story is done, so the backlog's readiness on `main` does not see the stricter `hasOpenDecision` before the migration lands.
- The shape check cannot run on the whole backlog until the migration has moved it: C1 lands the checks with unit tests only, and C4 turns them on in `scripts/backlog-data.test.ts` in the commit that moves the backlog.

## Decisions settled

1. **A report that fails the check** (autonomous, following the epic): the runner stops the story with the check's reasons, as it stops on a report with no outcome (`stopEnded` in `scripts/lib/run-queue-phases.ts`), and parks nothing. A `PARKED` report with no **Open decisions** section, or *none*, still parks on its `- Blocked:` line, since a Bash failure writes no decisions.
2. **`--pick`'s options** (autonomous, code shape): read from the decision's text with the parser at `decide` time, so the store's `Decision` schema does not change.
3. **Where the checks live** (autonomous, code shape): the shape check and the citation check in a new `scripts/lib/backlog-decision-check.ts`; the class-name constant beside the parser in `scripts/lib/backlog-decisions.ts`.
4. **`--accept`** (autonomous, following the epic): it writes the recommendation's text as the answer, as it does today; a recommendation of *none* has nothing to accept and is refused.
5. **A section that departs from the shape** (autonomous, following `decisions.md#problem`): `hasOpenDecision` reads it as open (prose that is not *none*, a `###` item, an item with no answer), so a misread section blocks a story rather than letting it run.
6. **The open-decision half of the pages** (autonomous, pages and tools in line): it includes the sentence in `queues.md` and `runs.md` on a phase report whose Open decisions fail the check, and the report section of `.claude/agents/phase-owner.md`, which must describe the shape the runner now checks.
7. **The migration script** (autonomous, code shape): a one-off in `tmp/scratch/`, not committed; its proof list goes in the phase report.
