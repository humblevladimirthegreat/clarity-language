---
{
  "status": "todo",
  "epic": null,
  "priority": 0,
  "after": [
    "retro-skip-small-stories"
  ],
  "related": [],
  "size": null,
  "defer_until": null,
  "reload": true
}
---
Measure a run for the retro with a script, and send the retro only the ledger entries a run could have exercised.

**Design authority:** none (runner and retro tooling only; no grammar or site output changes). The settled design is this story's body, agreed with the user on 2026-12-08.

## The problem

A large story's retro costs 0.5–1.3M weighted tokens ($1.50–6.40). Five were broken down call by call with `token-report --calls` (`bounded-evaluator`, `realizer-reads-rows`, `grammar-tables-speech-dependents`, `runner-one-stop`, `find-mass-edit`), and all five spend the same way:

- **One long, growing session.** Each runs 17–67 API calls, with its context peaking at 110–220k tokens. Re-reading that context on every call is 18–50% of the cost; cache writes of large results are another 28–44%.
- **Measurement written again every run.** Each retro wrote 4–11 scratch scripts and inline `node -e` calls: gaps between calls in a transcript, transcript greps, per-phase minutes. *Measure* step 5 of `.claude/agents/retro.md` tells it to. In `bounded-evaluator` about a third of the calls only found where things are: `full-runs.jsonl`, `runner.log`, `heavy-runs.jsonl`, the run worktree's transcript folder under `~/.claude/projects/`.
- **The same ledger check every time.** `optimization-ledger -- --open` lists 18 trial and deferred entries. *Measure* step 7 greps each entry's **Watch:** field and judges every one, and 12–15 come back `not exercised` on almost every run. The [lifecycle](../../meta/procedures/optimizations.md#lifecycle) retires an entry only through exercised runs, so an entry whose trigger never comes up is judged by every retro, forever.

No single call is large; the cost is many calls carrying a large context. Sums, gaps and critical paths are arithmetic, and code does them better than a model.

## The design

### 1. The retro pack

A new command, `npm run retro-pack -- <story id>`, writes one Markdown file, `tmp/state/full-runs/<id>-retro-pack.md` (through `tmpPath()`), and prints its path and size. It reuses `scripts/token-report.mjs`'s parsing and pricing (export what it needs; do not copy them) and `scripts/usage-window.ts` for window shares. It takes the session ids from the story's state file (`sessions`) and finds each transcript's folder itself, run worktree folders included. The file holds, each as a short table:

1. **Steps:** each `spent` step and each session in it: cost in dollars and weighted tokens, minutes, exit, model; planner launches with their tag (`revise`, `trim`).
2. **Critical path per phase:** the conductor's own minutes plus the slowest unit's, from `full-runs.jsonl` and the transcripts' timestamps, and the minutes the phase waited on the heavy-build lock (`heavy-runs.jsonl`).
3. **Gaps:** every gap between consecutive calls of any transcript over 2 minutes, with the call before and after (number, kind, label clipped to 120 characters) and whether background work was running.
4. **Costliest transcripts:** the 5 costliest transcripts, each with its 10 costliest calls (cost plus carry), in `--calls` row format, so the retro can go straight to `--show` on them.
5. **Flags:** mechanical candidates, each with its transcript, call numbers and weighted tokens: a check (`verify`, `npm test`, `build`, `engine-diff`, `round-trip`) rerun with no edit between; a heavy build in a unit's transcript where a scoped check was available; a Read or `cat` of over 20k tokens; a saved output read whole; a command that hit its timeout; a continuation brief.
6. **Recurring shapes and hook fires:** the two token-report sections, for the story's sessions only.
7. **Phase reports:** each phase report's `Outcome` and *Inefficient* line.
8. **Ledger watch:** the entries the retro must judge, after the triage in part 2, each with its **Watch:** and **Harm:** fields in full and the evidence the probe matched. Then one line listing the entries the probes ruled out, with the verdict the pack wrote for them (`not exercised`).

The file aims at 15–25k tokens. When a table would run past its cap, it keeps the costliest rows and says how many it left out.

The runner runs the pack in the run worktree right before the retro (`retro` in `scripts/lib/run-queue-phases.ts`, and the cloud session's run of the same step), and `retroPrompt` (`scripts/lib/run-queue-prompts.ts`) names the file in place of the bare session list. A pack that fails is logged, and the retro runs with the session list as today.

### 2. Ledger triage by probe

- **A new ledger field, `**Probe:**`,** on each `trial` and `deferred` entry: a short machine-checkable test of whether a run could have exercised the entry. It is one or more clauses, any of which matches:
  - `agent <type>`: a transcript of that agent type ran (`planner`, `conductor`, `worker`, `style-editor`, …);
  - `hook <name>`: that hook fired (`hook-fires.jsonl`);
  - `bash /<regex>/`: a Bash call's command matches;
  - `read <glob>`: a Read or `cat` / `sed -n` of a matching path;
  - `edit <glob>`: an Edit or Write of a matching path;
  - `report /<regex>/`: a phase report line matches.

  A clause may be limited to one agent type, as `worker: bash /engine-diff/`. Keep the grammar this small. `optimization-ledger -- --check` parses every probe, refuses a malformed one, and allows a missing one: an entry with no probe always goes to the retro.
- **The pack runs each probe** over the story's transcripts and reports. An entry whose probe matches nothing gets `not exercised` from the pack, with no model call. The rest go to the retro with the matches as evidence. A probe only rules an entry out; it never decides `helped`, `no effect`, `harm` or `promote`.
- **Backfill:** this story writes a probe for every open entry (the 18 `--open` lists when it starts), each checked against at least one past run where the entry was exercised and one where it was not. The tips files under `docs/backlog/ideas/optimization/` name which runs were which.
- **New entries:** the `optimization-applier` (`.claude/agents/optimization-applier.md`) writes the probe when it adds an entry, from the retro's **Watch:** wording. The retro's *Sketch* section gives a suggested probe beside each fix's tier, so the applier has one to start from.
- **Dormant entries:** a `trial` or `deferred` entry with **10 retros in a row** of `not exercised` becomes **`dormant`**: a new status in [the ledger's table](../../meta/procedures/optimizations.md#ledger). The applier sets it when it records the tenth watch line. `--open` leaves dormant entries out; the pack still runs their probes, and an entry whose probe matches is listed for the retro again, and goes back to its earlier status when the retro judges it exercised. The lifecycle section states the rule. A dormant entry with no probe cannot come back by itself, so the applier never marks an entry without a probe dormant.

### 3. The retro agent

Rewrite *Measure* in `.claude/agents/retro.md` around the pack: read the pack file first; drill into its costliest transcripts and flags with `token-report --show` (and `--calls --top` only on a transcript the pack did not list); judge the listed ledger entries and copy the pack's `not exercised` lines unchanged. Step 5's instruction to write a scratch script for gaps goes; the pack does it. Keep *What qualifies*, *Write* and *Report* as they are. With no pack file (it failed), the agent measures as today.

### 4. Docs

- [optimizations.md](../../meta/procedures/optimizations.md): the **Probe:** field in the entry's field table, the probe grammar, `dormant` in the status table and the lifecycle, and the applier writing probes.
- [queues.md](../../meta/procedures/queues.md): the pack before the retro in the loop's step 7, and its log line.

## Definition of Done

- `npm run retro-pack -- runner-one-stop` and `-- bounded-evaluator` (from `docs/backlog/done/`) each write a pack under 25k tokens whose step costs match `full-runs.jsonl`'s recorded `cost_usd` within 5% where one is recorded, and whose gap table includes the gaps the retro wrote down in `tips-from_bounded-evaluator.md`.
- Tests cover the probe grammar (parse, refuse, each clause kind, agent limits), the triage (a matched entry is listed, an unmatched one gets `not exercised`, a probe-less one is listed), the dormant rule (set on the tenth, back on a match, never without a probe), and the pack's caps.
- `optimization-ledger -- --check` passes with a probe on every open entry.
- **A trial:** rerun the retro with the new agent file on the pack of `runner-one-stop` and of `bounded-evaluator`. Report each run's weighted tokens and calls beside the original retro's (0.6M / 17 calls and 1.3M / 42 calls), and list any finding the original made that the rerun missed. The reruns write their tips files under `tmp/scratch/`, uncommitted, never to `docs/backlog/ideas/`, and run on these two stories only, to keep the trial's own cost to about $5.
- `npm run verify` passes.
