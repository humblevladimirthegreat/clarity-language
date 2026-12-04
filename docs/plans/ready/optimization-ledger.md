# Applied optimizations and their ledger: plan

**Status:** IN PROGRESS. P1 done 2026-12-04 (H1, R1, L1, A1 merged; full verify PASS; `optimization-ledger --check` OK). Next: P2.

**Proposal:** `optimization-ledger.md`, the whole of it.

**Related:** [ideas.md](../../meta/procedures/ideas.md), `runs.md`, `queues.md`, `conducting.md`, `planning.md`, `.claude/agents/retro.md`, `scripts/run-queue.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/fold-run-state.ts`, `scripts/token-report.mjs`, `scripts/hooks/`, `AGENTS.md`.

**Depends on:** `workflow-terminology.md`, which has to land first: this plan names its agents, launchers, pages and folders.

## Implementation plan

Two phases, P1 (done) and P2, run with workers (`conducting.md`, *Running with subagents*). **At the end of each phase, and if the user says to halt partway, the conductor consolidates this plan (`conducting.md`, *Consolidate*) before the session ends.** Workers never edit `AGENTS.md` or files under `.claude/`. A unit that changes one writes the new text into `docs/plans/run-state/optimization-ledger/<ID>.md`, and the conductor applies it after the merge (`planning.md`, *One session or several subagents*).

### Phases

- **P2, the agents, the queue and the procedure.** Units: Q1, D1, D2.
  - What each does:
    - Q1 wires the launcher and the opportunities into the queue, and changes the matching steps of `runs.md` and `queues.md` in the same commit, as `queues.md`'s *Keeping in step* requires.
    - D1 writes the procedure page and the line in `ideas.md`.
    - D2 drafts the two agent files into its run-state file.
  - No file is on two lists, and none needs another's output.
  - *After the merge*, each in its own commit, the conductor:
    1. writes `.claude/agents/optimization-applier.md`, and applies the `retro.md` edits from D2's run-state file
    2. adds the two `AGENTS.md` rows from [D1](#units)'s run-state file
    3. runs `npm run test-doc-reads -- --write` for the new tests
  - Then the final check. Then the end of the plan:
    - add *plan `optimization-ledger.md` landed <date>* to the proposal's Status line, and delete the proposal, since nothing of it is left
    - delete this plan and its run-state folder
    - tell the user the command that applies the two tips files that exist now: `npm run optimize -- grammar-tables-knowing-frames.md`, then `npm run optimize -- numeric-prefix-bodies.md`

### Units
<a id="units"></a>

#### Built in P1
<a id="built-in-p1"></a>

What P2 builds on:

- `package.json` has `optimize` (`tsx scripts/optimize.ts`) and `optimization-ledger` (`tsx scripts/optimization-ledger.ts`).
- Hook-fire log: `scripts/hooks/fire-log.mjs` `logFire(hook, kind, input)` appends `{t, hook, kind, session, agent, agentType}` to `tmp/state/hook-fires.jsonl`, or to `HOOK_FIRE_LOG` when set; every hook test sets `HOOK_FIRE_LOG=/dev/null` so it never writes the real log. `token-report.mjs --session` prints a *Hook fires* section after *Recurring shapes* (counts per hook and kind, then the top 20 agents); `fold-run-state` folds `hook-fires.jsonl` by union.
- Ledger: `docs/meta/optimization-ledger.md`, empty, its HTML comments show one item of each section. Fields are `- **Field:** value` bullets under an H3; **Applied:** `<date>, <commit>, <source>`; **Notified:** `none` or `<date>, <total>`; statuses `trial`, `kept`, `deferred: <trigger>`, `reverted <commit> <date>: <reason>`, `regressed`, `superseded by OPT-NNN`; **Runs:** one sub-bullet per run, `<plan> <date>: <verdict>, <evidence>`. `scripts/optimization-ledger.ts` exports `parseLedger(text)` → `{ entries, opportunities, problems }`, `openLines`, `opportunityLines`, `checkLedger`, `main`; CLI `--open`, `--opportunities`, `--check`.
- Launcher: `scripts/optimize.ts` (usage in its header comment). It passes the applier a prompt naming the tips file, the worktree, the ledger and a result path, and reads back JSON `{ "applied": [OPT ids], "reverted": [OPT ids], "needsUser": <count>, "opportunities": [{ "key", "line": "<estimate> <idea file>", "notify": bool }] }` (`ApplierResult`). Output: `optimize: <tips file> applied N, reverted N, needs-user N, session <uuid>`, then `optimize: opportunity <key> <estimate> <idea file>` per opportunity to notify; `optimize: FAIL …` (exit 1, branch and worktree kept) also on no result, the main checkout off `main`, or the tips file not on `main`. Lock `tmp/state/optimize.lock` and the merge are in the main checkout (via `git rev-parse --git-common-dir`). `run-queue-procs.ts` has the role `optimization-applier` (AGENTS.md off) and `makeWorktree(id, root, branch = run/<id>)`.

**Q1 The queue and its steps on the procedure pages.**
Agent `worker`, `model: opus`, effort `high`. No procedure; `queues.md`, *The loop* and *Keeping in step*, and the proposal's `optimization-ledger.md#flow`.
(1) `scripts/run-queue.ts`, where it starts the retro: after the retro exits 0, start `npm run optimize -- <ticket id>` detached, through a new injected `spawnDetached` dependency in `run-queue-procs.ts`. Its output goes to `tmp/logs/optimize-<id>.log`, and the queue doesn't wait for it; log one line. (2) Main-checkout git calls that write (the queue file's commits, `merge --ff-only`) retry up to three times, two seconds apart, when the output names `index.lock`, since the launcher may be landing at the same moment. (3) `--status`, and the summary the queue prints when it exits, list `opportunityLines(parseLedger(…))` under an `opportunities:` line, or `opportunities: none`. (4) `runs.md`, *After each phase* step 5 and *Running in a worktree* step 5: when the retro reports, the runner starts `npm run optimize -- <name>` in the background, in the main checkout. When the launcher's lines arrive, the runner relays its summary line and each `optimize: opportunity` line, and on `optimize: FAIL` it tells the user the branch and the worktree. Link the procedure page. (5) `queues.md`, *The loop* and *Sessions and costs*, say the same for the queue, with the applier's session in `full-runs.jsonl` under its role. Use ([built in P1](#built-in-p1)) `parseLedger` and `opportunityLines` from `scripts/optimization-ledger.ts`, and add `spawnDetached` beside the existing injected dependencies in `run-queue-procs.ts`. (6) Tests in `scripts/run-queue.test.ts`: the detached start after a retro that exits 0 and none after one that fails; one `index.lock` retry; and `--status` with a fixture ledger.
**May edit:** `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-procs.ts`, `docs/meta/procedures/runs.md`, `docs/meta/procedures/queues.md`.

**D1 The procedure page.**
Agent `worker`, `model: opus`, effort `high`. No procedure; the proposal's `optimization-ledger.md#design`, and [ideas.md](../../meta/procedures/ideas.md) for the tips files' folder.
(1) New `docs/meta/procedures/optimizations.md`, *Applying retro optimizations (editors)*. It is the authority for the flow, the tiers and envelope, the watch verdicts and lifecycle, the ledger format, the opportunities bar and notices, and the launcher and applier steps. The ledger format is the one `docs/meta/optimization-ledger.md`'s comments and `scripts/optimization-ledger.ts` already use, and the launcher's steps and output lines are the ones `scripts/optimize.ts`'s header comment gives ([built in P1](#built-in-p1)); state them, don't redesign them. Write them as rules in the repo's editor-note voice (`docs/meta/doc-style.md`), without the proposal's reasons. Its *Keeping in step* section names the two agent files and `scripts/optimize.ts`. (2) `ideas.md`: the `ideas/optimization/` row says the applier trims these files and deletes a file once nothing is left in it. (3) The run-state file `docs/plans/run-state/optimization-ledger/D1.md` gives the exact `AGENTS.md` rows: in the *Procedures* table, *Apply a retro's optimizations, or read or edit the optimization ledger* → `optimizations.md`; in the *Editor notes* table, `optimization-ledger.md` → *Every optimization applied from a retro, its watch and status, and the open opportunities*.
**May edit:** `docs/meta/procedures/optimizations.md`, `docs/meta/procedures/ideas.md`, `docs/plans/run-state/optimization-ledger/D1.md`.

**D2 The two agent files.**
Agent `worker`, `model: opus`, effort `high`. No procedure; `.claude/agents/retro.md` and `.claude/agents/conductor.md` for the house shape of an agent file, and the proposal's `optimization-ledger.md#applier` and `optimization-ledger.md#flow`.
Write both into `docs/plans/run-state/optimization-ledger/D2.md`: the new file whole, and each edit to the existing one as exact old and new text. (1) The new `optimization-applier.md`: frontmatter (`tools: Bash, Read, Edit, Write`, `omitClaudeMd: true`, `model: opus`, `effort: high`), then the applier's steps, ending with writing the result JSON ([built in P1](#built-in-p1), Launcher) to the path its prompt names. Add a *Repo rules* section like the retro's, plus: `npm test -- FILE`, never a bare `tsx --test`; no prettier; commit with `-- <paths>` and `[skip-cd]`, with the attribution lines the session gives; never a full `verify`; and the classifier-retry rule. (2) `retro.md`: in *Measure*, add a step that reads `npm run -s optimization-ledger -- --open` and the token report's *Hook fires* section. In *Write*, add: the **Tier:** label on each sketch, by `optimizations.md`'s tiers; the opportunity's cause key and estimate per run; the `## Ledger watch` section, one line per open entry (`OPT-NNN: <verdict>, <evidence>`); and the new rule for when to write a file. In *Report*, add one line counting watch verdicts. Keep its *edit no other file* rule.
**May edit:** `docs/plans/run-state/optimization-ledger/D2.md`.

### Rule digest (pasted into every brief)

> Applied optimizations and their ledger.
>
> - Editor notes, agent files and tooling only. Never edit a page under `docs/grammar/`, `src/` or `data/`.
> - Never edit `AGENTS.md` or anything under `.claude/`. Write what should change there into your run-state file, as your item says.
> - Never markdown-link to a file under `docs/proposals/` or `docs/plans/`; name it by filename in backticks. Cite the proposal as `` `optimization-ledger.md#id` ``.
> - Names this plan uses: `npm run optimize`, `npm run optimization-ledger`, agent `optimization-applier`, `docs/meta/optimization-ledger.md`, `docs/meta/procedures/optimizations.md`, `tmp/state/hook-fires.jsonl`, `tmp/state/optimize.lock`, ids `OPT-NNN`. Workflow terms: runner, conductor, worker, retro, ticket, run worktree.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first.
> - Code units: `npm test -- FILE`, never a bare `tsx --test`; `npm run verify -- --changed` before the report; never the full `verify`. No prettier: match the surrounding formatting by hand. Build tmp paths with `tmpPath()`, and paths under `docs/` with `scripts/lib/plan-paths.ts` where it names them. Source files: a 1500-line ceiling that warns; report a file that passes 800.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and halt at the first item boundary once it passes 100k or when the next item needs files you have not read. When you halt, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `package.json`, `AGENTS.md`, `.claude/`, `scripts/lib/test-doc-reads.json`, `scripts/lib/plan-paths.ts`, `docs/grammar/`, this plan, the proposal `optimization-ledger.md`, and every file another unit of the phase may edit.
>
> *Report* (about 150 words): done: one line | files: count | verify: the line | decisions met (each with options and a recommendation) | for the conductor (`AGENTS.md` or `.claude/` text, where it is) | edited beyond the brief | **left:** | **read:** | inefficient:

### Checks
<a id="checks"></a>

- **Unit:** `npm run verify -- --changed` in its worktree, plus `npm test -- FILE` for each test file it names. D1 and D2 are Markdown only: `npm run verify -- --changed` alone.
- **P2:** after the conductor's commits, one `npm test`, then one full `npm run verify`, which must pass against an empty baseline (the final check), and `npm run -s optimization-ledger -- --check`.
- **No style tail, recall check or checkpoint work:** nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per unit after its scoped check, made in its worktree. After P2's merge, the `.claude/agents/` edits, the `AGENTS.md` rows, and the `test-doc-reads` write, each alone. Then the consolidated plan. Expected: P2 about 7. Messages start `optimization-ledger <ID>:` and end `[skip-cd]`.

## Open decisions

None.
