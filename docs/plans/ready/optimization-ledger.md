# Applied optimizations and their ledger: plan

**Status:** READY, 2026-12-04.

**Proposal:** `optimization-ledger.md`, the whole of it.

**Related:** [ideas.md](../../meta/procedures/ideas.md), `runs.md`, `queues.md`, `conducting.md`, `planning.md`, `.claude/agents/retro.md`, `scripts/run-queue.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/fold-run-state.ts`, `scripts/token-report.mjs`, `scripts/hooks/`, `AGENTS.md`.

**Depends on:** `workflow-terminology.md`, which has to land first: this plan names its agents, launchers, pages and folders.

## Implementation plan

Two phases, P1 and P2, run with workers (`conducting.md`, *Running with subagents*). **At the end of each phase, and if the user says to halt partway, the conductor consolidates this plan (`conducting.md`, *Consolidate*) before the session ends.** Workers never edit `AGENTS.md` or files under `.claude/`. A unit that changes one writes the new text into `docs/plans/run-state/optimization-ledger/<ID>.md`, and the conductor applies it after the merge (`planning.md`, *One session or several subagents*).

### Phases

- **P1, the tools (wave: H1, R1, L1, A1).**
  - *Before the units*, in one commit, the conductor adds two scripts to `package.json`:
    - `"optimize": "tsx scripts/optimize.ts"`
    - `"optimization-ledger": "tsx scripts/optimization-ledger.ts"`
  - The units:
    - H1 writes the hook-fire log.
    - R1 reads it (in the token report) and folds it (in `fold-run-state`).
    - L1 writes the ledger file and its script.
    - A1 writes the launcher and the applier's role in the queue's agent runner.
  - Why they can run at once: no file is on two lists. R1 needs only the log's line shape, which [H1](#units) fixes here, not H1's code.
  - Why cut here: P2's queue code imports L1's parser, and P2's agent file and procedure page describe P1's commands.
- **P2, the agents, the queue and the procedure (wave: Q1, D1, D2).**
  - The units:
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

**H1 Hook-fire log.**
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) New `scripts/hooks/fire-log.mjs` exports `logFire(hook, kind, input)`. It appends one JSON line `{ "t": ISO time, "hook": name, "kind": "deny" | "nudge", "session": input.session_id, "agent": input.agent_id ?? null, "agentType": input.agent_type ?? null }` to `tmpPath("state", "hook-fires.jsonl")`, or to the path in `HOOK_FIRE_LOG` when that is set (for tests). It never throws and never prints. (2) Each hook under `scripts/hooks/` calls it where it denies or returns `additionalContext`, and nowhere else. (3) New `scripts/hooks/fire-log.test.ts` covers the line shape and a write that fails silently. Each existing hook test gains one case, with `HOOK_FIRE_LOG` set, that a deny or nudge writes one line and a pass-through writes none.
**May edit:** `scripts/hooks/*.mjs`, `scripts/hooks/*.test.ts`.

**R1 Hook fires in the token report, and folded.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; `runs.md`, *Running in a worktree*, step 5, for what the fold does.
(1) With `--session`, `scripts/token-report.mjs` prints a *Hook fires* section after *Recurring shapes*. It reads `tmp/state/hook-fires.jsonl` (the line shape in H1), keeps the lines whose `session` starts with one of the selected ids, and prints a count per hook and kind, then the 20 agents with the most fires, each with its hook counts. It prints nothing when the file is missing or no line matches. (2) `scripts/fold-run-state.ts` merges the run worktree's `hook-fires.jsonl` into the main checkout's by union, with `mergeJsonl` on `t`. (3) Tests for both: `scripts/lib/token-report.test.ts` with a fixture log, and `scripts/fold-run-state.test.ts`.
**May edit:** `scripts/token-report.mjs`, `scripts/lib/token-report.test.ts`, `scripts/fold-run-state.ts`, `scripts/fold-run-state.test.ts`.

**L1 The ledger and its script.**
Agent `worker`, `model: opus`, effort `high`. No procedure; the proposal's `optimization-ledger.md#ledger` and `optimization-ledger.md#opportunities`.
(1) New `docs/meta/optimization-ledger.md`. A two-sentence intro names the page `docs/meta/procedures/optimizations.md` (link it; D1 writes it in P2, and a dead link in `docs/meta/` waits for the next build) and says only the applier and the user edit this file. Then empty `## Opportunities` and `## Entries` sections, each with an HTML comment that shows the format of one item. (2) New `scripts/optimization-ledger.ts` exports `parseLedger(text)`, which returns `{ entries, opportunities }` with every field of the ledger, and `openLines(ledger)` and `opportunityLines(ledger)`. Its CLI takes `--open`, `--opportunities` and `--check`. `--check` exits 1 with one line per problem, and treats a commit that git does not know as a problem. Lines are clipped with `clip()` from `scripts/lib/build-output.ts`. (3) New `scripts/optimization-ledger.test.ts`: a fixture with every status, the empty live file passing `--check`, and a duplicate id, a missing field and an unknown status each failing.
**May edit:** `docs/meta/optimization-ledger.md`, `scripts/optimization-ledger.ts`, `scripts/optimization-ledger.test.ts`.

**A1 The launcher.**
Agent `worker`, `model: opus`, effort `high`. No procedure; the proposal's `optimization-ledger.md#launcher`, and `runs.md`, *Running in a worktree*, step 5, which the landing mirrors.
(1) `scripts/lib/run-queue-procs.ts`: the agent roles gain `optimization-applier` (agent file `optimization-applier`). AGENTS.md is turned off for it, as for `retro`. The run-worktree helpers take an optional branch name, and their default branch stays as it is. (2) New `scripts/optimize.ts` does steps 1 to 7 of the launcher. Its dependencies (git, the agent runner, npm runs) are injected, as `scripts/run-queue.ts` injects them. Every path under `docs/` comes from `scripts/lib/plan-paths.ts` where it names one. The prompt names the tips file, the worktree, the ledger and the result path. The header comment gives usage. (3) New `scripts/optimize.test.ts` uses stub dependencies to cover: no tips file; a clean landing; `main` moving between the rebase and the merge (a retry that passes); a rebase conflict (FAIL, worktree kept); the lock held by a live pid (waits) and by a dead one (taken); and the output lines from a fixture result, notices included.
**May edit:** `scripts/optimize.ts`, `scripts/optimize.test.ts`, `scripts/lib/run-queue-procs.ts`.

**Q1 The queue and its steps on the procedure pages.**
Agent `worker`, `model: opus`, effort `high`. No procedure; `queues.md`, *The loop* and *Keeping in step*, and the proposal's `optimization-ledger.md#flow`.
(1) `scripts/run-queue.ts`, where it starts the retro: after the retro exits 0, start `npm run optimize -- <ticket id>` detached, through a new injected `spawnDetached` dependency in `run-queue-procs.ts`. Its output goes to `tmp/logs/optimize-<id>.log`, and the queue doesn't wait for it; log one line. (2) Main-checkout git calls that write (the queue file's commits, `merge --ff-only`) retry up to three times, two seconds apart, when the output names `index.lock`, since the launcher may be landing at the same moment. (3) `--status`, and the summary the queue prints when it exits, list `opportunityLines(parseLedger(…))` under an `opportunities:` line, or `opportunities: none`. (4) `runs.md`, *After each phase* step 5 and *Running in a worktree* step 5: when the retro reports, the runner starts `npm run optimize -- <name>` in the background, in the main checkout. When the launcher's lines arrive, the runner relays its summary line and each `optimize: opportunity` line, and on `optimize: FAIL` it tells the user the branch and the worktree. Link the procedure page. (5) `queues.md`, *The loop* and *Sessions and costs*, say the same for the queue, with the applier's session in `full-runs.jsonl` under its role. (6) Tests in `scripts/run-queue.test.ts`: the detached start after a retro that exits 0 and none after one that fails; one `index.lock` retry; and `--status` with a fixture ledger.
**May edit:** `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-procs.ts`, `docs/meta/procedures/runs.md`, `docs/meta/procedures/queues.md`.

**D1 The procedure page.**
Agent `worker`, `model: opus`, effort `high`. No procedure; the proposal's `optimization-ledger.md#design`, and [ideas.md](../../meta/procedures/ideas.md) for the tips files' folder.
(1) New `docs/meta/procedures/optimizations.md`, *Applying retro optimizations (editors)*. It is the authority for the flow, the tiers and envelope, the watch verdicts and lifecycle, the ledger format, the opportunities bar and notices, and the launcher and applier steps. Write them as rules in the repo's editor-note voice (`docs/meta/doc-style.md`), without the proposal's reasons. Its *Keeping in step* section names the two agent files and `scripts/optimize.ts`. (2) `ideas.md`: the `ideas/optimization/` row says the applier trims these files and deletes a file once nothing is left in it. (3) The run-state file `docs/plans/run-state/optimization-ledger/D1.md` gives the exact `AGENTS.md` rows: in the *Procedures* table, *Apply a retro's optimizations, or read or edit the optimization ledger* → `optimizations.md`; in the *Editor notes* table, `optimization-ledger.md` → *Every optimization applied from a retro, its watch and status, and the open opportunities*.
**May edit:** `docs/meta/procedures/optimizations.md`, `docs/meta/procedures/ideas.md`, `docs/plans/run-state/optimization-ledger/D1.md`.

**D2 The two agent files.**
Agent `worker`, `model: opus`, effort `high`. No procedure; `.claude/agents/retro.md` and `.claude/agents/conductor.md` for the house shape of an agent file, and the proposal's `optimization-ledger.md#applier` and `optimization-ledger.md#flow`.
Write both into `docs/plans/run-state/optimization-ledger/D2.md`: the new file whole, and each edit to the existing one as exact old and new text. (1) The new `optimization-applier.md`: frontmatter (`tools: Bash, Read, Edit, Write`, `omitClaudeMd: true`, `model: opus`, `effort: high`), then the applier's steps. Add a *Repo rules* section like the retro's, plus: `npm test -- FILE`, never a bare `tsx --test`; no prettier; commit with `-- <paths>` and `[skip-cd]`, with the attribution lines the session gives; never a full `verify`; and the classifier-retry rule. (2) `retro.md`: in *Measure*, add a step that reads `npm run -s optimization-ledger -- --open` and the token report's *Hook fires* section. In *Write*, add: the **Tier:** label on each sketch, by `optimizations.md`'s tiers; the opportunity's cause key and estimate per run; the `## Ledger watch` section, one line per open entry (`OPT-NNN: <verdict>, <evidence>`); and the new rule for when to write a file. In *Report*, add one line counting watch verdicts. Keep its *edit no other file* rule.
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
- **P1:** after the merge, one `npm test`, then one full `npm run verify` against the phase's baseline, and `npm run -s optimization-ledger -- --check`.
- **P2:** after the conductor's commits, one `npm test`, then one full `npm run verify`, which must pass against an empty baseline (the final check), and `npm run -s optimization-ledger -- --check`.
- **No style tail, recall check or checkpoint work:** nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per unit after its scoped check, made in its worktree. The conductor's `package.json` commit before P1's units. After P2's merge, the `.claude/agents/` edits, the `AGENTS.md` rows, and the `test-doc-reads` write, each alone. Then the consolidated plan. Expected: P1 about 6, P2 about 7. Messages start `optimization-ledger <ID>:` and end `[skip-cd]`.

## Open decisions

None.
