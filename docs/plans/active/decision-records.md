# Decision records

**Status:** IN PROGRESS, 2026-12-15, phase 1 done (C1). *Decided by agent:* none.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `hasOpenDecision` reads a `###` decision with no answer as open; an answer in another spelling is no answer | C1 | holds |
| D2 `parseDecisions`, `hasOpenDecision`, `decide`'s write-back read the one shape; the shape check reports file, item, reason | C1 | holds |
| D3 the class names are one constant, tested against the bold test names of `conducting.md#decision-classes` and `#audited-runs` | C1 | holds |
| D4 the runner never parks on a report whose Open decisions fail the check | C2 | open |
| D5 `decide <id> <n> --pick <letter>` | C3 | open |
| D6 `decide` with no park: `<n> <answer>`, `--accept`, `--accept-all` (an answered decision skipped) | C3 | open |
| D7 an epic at `REFINING` becomes `READY` with the date on its last answer | C3 | open |
| D8 a target with no **Open decisions** or no decision `n` is refused, nothing written | C3 | open |
| D9 the `recall-check-back-on 1 --accept` repro in a test checkout | C3 | open |
| D10 `npm test`'s story checks run the shape and citation checks on every epic and story not done | C1 (the checks and their unit tests, done), C4 (run on the backlog) | open |
| D11 every epic and story `decisions.md#migration` covers is in the shape, with the script's proof list | C4 | open |
| D12 `grammar-rulings.md` has no `### Decisions`; no link to `#decisions` is left | C4 | open |
| D13 each story's citations follow `decisions.md#citing`; no Definition of Done item restates an answer | C4 | open |
| D14 a follow-up for each epic or story skipped because a story is under way | C4 | open |
| D15 `conducting.md`, `planning.md`, `backlog.md` say the open-decision half of `decisions.md#pages`; no page or agent file says to record a settled decision by hand | C5 | open |
| D16 `npm run -s lint:meta-docs` passes | C5 | open |
| D17 `npm run verify -- --since origin/main` passes | landing | open |

## Done items that hold

- D1, D2: `scripts/lib/backlog-decisions.test.ts` (*hasOpenDecision*, *sectionDepartures*, *withAnswer*), phase 1.
- D3: `scripts/lib/backlog-decisions.test.ts` (*DECISION_CLASSES*), phase 1.

## Closed files

- `scripts/lib/backlog-decisions.ts`
- `scripts/lib/backlog-decisions.test.ts`
- `scripts/lib/backlog-decision-check.ts`
- `scripts/lib/backlog-decision-check.test.ts`
- `scripts/lib/backlog.ts` (`hasOpenDecision` moved out; it imports it)

## Clusters left

1. **C2, the runner's report check** (D4): `scripts/lib/run-queue-blocked.ts`, `scripts/lib/run-queue-blocked.test.ts`, `scripts/lib/run-queue-park.ts` (`blocked`, lines 107-112), `scripts/lib/run-queue-phases.ts` (the `PARKED` branch, lines 130-133), `scripts/run-queue-park.test.ts`, `scripts/lib/git-scenes/run-queue-park.ts`, `scripts/lib/git-answers/run-queue-park.json` (`npm run record-git -- run-queue-park` after a scene edit), and the report fixtures of `scripts/runner-ui-park.test.ts`, `scripts/run-queue-usage.test.ts`, `scripts/lib/run-queue-events.test.ts`. It shares no file with C3, so the two may run as leaves side by side.
2. **C3, `decide`** (D5, D6, D7, D8, D9): `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog-decide.test.ts`, `scripts/lib/git-scenes/backlog-decide.ts`, `scripts/lib/git-answers/backlog-decide.json`, `scripts/backlog.ts` (the `decide` command, lines 465-490 and 605-620), `scripts/runner-ui.ts` (its `decide` body, lines 395-405), `scripts/lib/git-scenes/cli-backlog.ts` and its answers if its `decide` scene changes.
3. **C4, the migration** (D10 on the backlog, D11, D12, D13, D14): a one-off script in `tmp/scratch/`; `scripts/backlog-data.test.ts` (add one test: `decisionProblems(backlogDecisionFiles(checkoutAt(REPO_ROOT))).map(problemLine)` deep-equals `[]`); the epics `docs/backlog/epics/effect-v4.md`, `grammar-rulings.md`, `hygiene.md`, `idea-rulings.md`, `lean-tests.md`, `prose-in-step.md`, `recall-check-in-runs.md`, `simplify-joins.md`, `trait-tables.md`, `follow-ups.md`, `optimization.md`, `decisions.md` (`units.md` only if its story is no longer under way); the stories `docs/backlog/stories/recall-check-back-on.md`, `rulings-*.md`, `rulings-user-decisions.md` if present, `run-background-waits.md`, `simplify-joins-adjective-swap.md`, `simplify-joins-front-joins.md`, `trait-tables-reach-scale.md`, and any other the check flags; `docs/backlog/follow-ups.md`.
4. **C5, the pages and the landing** (D15, D16, and D17 at the landing's verify): `docs/meta/procedures/conducting.md` (`#open-decisions`: the template of the shape, with a **Class:** line; keep every bold test name of `#decision-classes` and `#audited-runs`, which the D3 test reads), `planning.md`, `backlog.md`, `queues.md`, `runs.md`, `session-builds.md`, `ideas.md`, `.claude/agents/phase-owner.md` (its report section: each item in the shape), and any other agent file under `.claude/agents/` that `grep -rlE "Status line|Open decisions"` finds.

## Open files

- `scripts/runner-ui-park.test.ts`, `scripts/run-queue-usage.test.ts`, `scripts/lib/run-queue-events.test.ts`, `scripts/lib/git-scenes/run-queue-park.ts`: phase 1 moved their report fixtures' recommendation to `**Class:** blocking, Language goals.` + `**Recommendation (high):** (a).`. Left for C2: the `TWO` fixtures' decision 2 (`2. **Which page.**`, no options, class or recommendation) fails the shape, so once the runner checks it, give it options, a class and a recommendation, or make it the case a failing report stops on.

## Facts

- The baseline for `verify` ran at phase 1's start.
- The runner merges the run branch into `main` only when the story is done, so the backlog's readiness on `main` does not see the stricter `hasOpenDecision` before the migration lands.
- **`scripts/lib/backlog-decisions.ts` exports:** `Confidence`; `DECISION_CLASSES` (`{ blocking, "review later", autonomous }`, each the bold test names; blocking includes `Language identity` and `Overriding the user`) and `DecisionClass`; `DecisionInput { n, text, recommendation, confidence }` (what a park holds, unchanged); `DecisionOption { letter, text }`; `FileDecision extends DecisionInput { title, options, answer: { date, text } | null }`; `Departure { item: number | null, reason }`; `AnswerInput` (unchanged); `parseDecisions(section): DecisionInput[]` (numbered items only, so a prose section gives `[]`); `sectionDepartures(section): Departure[]` (a section's content, as `phaseDecisions` slices it); `fileDecisions(text): FileDecision[]` (every section of a file, numbered across them); `hasDecisionSection(text): boolean`; `fileDepartures(text): Departure[]`; `hasOpenDecision(body)`; `optionAnswer(decision, letter): string | null` (`(b) <option text>`, the letter any case; what `--pick` writes); `hasAnswer(text, decision)` and `withAnswer(text, input)` (an item is found by its bold title, else its first line); `withReady(epicText, date)` (`REFINING[, date]` → `READY, <date>` once `hasOpenDecision` is false, else unchanged); `outsideDecisions(text)`.
- **The shape the check holds** (`sectionDepartures`): only numbered items at column 0, or *none* (anchor and comment lines allowed); numbered 1, 2, … in order; a bold title opening each item. An answered item (one `**User decision (YYYY-MM-DD):**` line) is checked for nothing else. An open item has no column-0 line after its first, no answer in another spelling, a `**Class:** <class>[, <test>].` line (blocking names a test), at least two options `   - (a) …` lettered from (a) (or, for `autonomous, Stated by an owner`, a `**Settled by owner:**` line in place of options and recommendation), a `**Recommendation (high|medium|low):**` line opening with an option letter `(x)` or *none*, and a `**Settled by:**` line when low.
- **`scripts/lib/backlog-decision-check.ts` exports:** `DecisionFile { path, text }`, `DecisionProblem { file, item, reason }`, `problemLine(p)` (`<file>: decision <n>: <reason>`), `decisionProblems(files)` (shape per file, each cross-file citation `decision(s) N[, N and N | N to N] of \`x.md#open-decisions\`` whose file is not among `files` or whose number is no item, and each *open decision N* outside an **Open decisions** section), `backlogDecisionFiles(root)` (every epic and every story in `docs/backlog/stories/`). Backlog folders are named only through `plan-paths.ts` (`scripts/lib/epic-folders.test.ts` fails otherwise).
- A code comment may not cite `decisions.md#…` (`lint:meta-docs`, cite-backlog): cite a meta page instead.

## Decisions settled

1. **A report that fails the check** (autonomous, following the epic): the runner stops the story with the check's reasons (`sectionDepartures` on the report's **Open decisions** content), as it stops on a report with no outcome (`stopEnded` in `scripts/lib/run-queue-phases.ts`), and parks nothing. A `PARKED` report with no **Open decisions** section, or *none*, still parks on its `- Blocked:` line, since a Bash failure writes no decisions.
2. **`--pick`'s options** (autonomous, code shape): read from the decision's text with `optionAnswer` at `decide` time, so the store's `Decision` schema does not change; a letter the decision lacks is refused.
3. **Where the checks live** (autonomous, code shape): section-level departures and `DECISION_CLASSES` in `scripts/lib/backlog-decisions.ts`, beside the parser; the file-level shape and citation checks in `scripts/lib/backlog-decision-check.ts`.
4. **`--accept`** (autonomous, following the epic): it writes the recommendation's text as the answer, as it does today; a recommendation of *none* has nothing to accept and is refused.
5. **A section that departs from the shape** (autonomous, following `decisions.md#problem`): `hasOpenDecision` reads it as open (text that is not *none* with no numbered item, an item with no answer in the one spelling), so a misread section blocks a story rather than letting it run.
6. **The open-decision half of the pages** (autonomous, pages and tools in line): it includes the sentence in `queues.md` and `runs.md` on a phase report whose Open decisions fail the check, and the report section of `.claude/agents/phase-owner.md`, which must describe the shape the runner checks.
7. **The migration script** (autonomous, code shape): a one-off in `tmp/scratch/`, not committed; its proof list goes in the phase report.
8. **A recommendation's letter** (autonomous, code shape): the check reads the option a recommendation names from its opening `(x)`, so its reason may name other options; with fewer than two options only the option departure is reported.
