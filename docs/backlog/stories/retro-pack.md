---
{
  "status": "finishing",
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
Teach `token-report` to measure a whole story run, triage the ledger by probe, and hand the retro both as one file; and a story field, `skipRetro`, that skips one story's retro.

**Design authority:** none (runner and retro tooling only; no grammar or site output changes). The settled design is this story's body, agreed with the user on 2026-12-08.

## The problem

A large story's retro costs 0.5–1.3M weighted tokens ($1.50–6.40). Five were broken down call by call with `token-report --calls` (`bounded-evaluator`, `realizer-reads-rows`, `grammar-tables-speech-dependents`, `runner-one-stop`, `find-mass-edit`), and all five spend the same way:

- **One long, growing session.** Each runs 17–67 API calls, with its context peaking at 110–220k tokens. Re-reading that context on every call is 18–50% of the cost; cache writes of large results are another 28–44%.
- **Measurement written again every run.** Each retro wrote 4–11 scratch scripts and inline `node -e` calls: gaps between calls in a transcript, transcript greps, per-phase minutes. *Measure* step 5 of `.claude/agents/retro.md` tells it to. In `bounded-evaluator` about a third of the calls only found where things are: `full-runs.jsonl`, `runner.log`, `heavy-runs.jsonl`, the run worktree's transcript folder under `~/.claude/projects/`.
- **The same ledger check every time.** `optimization-ledger -- --open` lists 18 trial and deferred entries. *Measure* step 7 greps each entry's **Watch:** field and judges every one, and 12–15 come back `not exercised` on almost every run. The [lifecycle](../../meta/procedures/optimizations.md#lifecycle) retires an entry only through exercised runs, so an entry whose trigger never comes up is judged by every retro, forever.

`token-report` already measures much of this: cost per session and transcript with subagents nested, every call with cost and carry (`--calls`, `--top`, `--show`), recurring shapes, hook fires, check reruns after a failure, and each transcript's longest gap. What the retros rebuild by hand is what it lacks:

1. **Finding a story's sessions.** It takes session ids and one transcript folder (`--dir`). A queue run's sessions sit in the main checkout's folder and the run worktree's, and no tool lists them.
2. **Every gap over a threshold**, with the calls around it; it gives only the longest.
3. **Time per phase:** minutes, critical path, heavy-lock waits. These are in `full-runs.jsonl` and `heavy-runs.jsonl`, which it never reads.
4. **Wider waste flags:** it flags only a rerun after a failure.

The ledger triage is a ledger rule, not a token measurement, so it belongs to the ledger's tool.

**Repeats of one template.** The 14 grammar-tables stories (2026-12-05) came from one epic and one batch template, back to back. At least six of their retros (first-leftovers, clause, compounds-pronouns, predication-questions, numbers, comparatives-relations) mostly measured again `tests-run-twice-at-phase-end`, an opportunity already open and not yet fixed, and three re-found `conductor-reads-unused-procedure-steps`. After the first two or three, a retro added little but a running count, at $2–5 each, about $40 in all. The later ones in the batch (feelings-topic, close, close-tables, close-refactor) found new causes, because by then the plans had changed shape. Large one-off stories keep paying for their retro (scope-traits-glossary 5 findings, mind-map-view 4, ageben-spec 4), so the size rule in `retro-skip-small-stories` does not cover this. Whether a batch's later stories are worth a retro is a judgment the user makes when writing or refining them, so it is a field on the story, shown and changed in the runner UI, not a rule the runner works out.

## The design

### 1. `token-report` measures a story

New flags on `token-report`, each useful to anyone reviewing a run, not only the retro:

- **`--story <id>`** selects one story's run: it reads the story's state file (`docs/backlog/stories/` or `done/`) for its `sessions` and `spent`, finds each session's transcript folder itself across every folder under `~/.claude/projects/` that belongs to this repo (the main checkout and any run or unit worktree), and reads the story's lines of `tmp/state/full-runs.jsonl` (or `docs/plans/run-state/<plan>/full-runs.jsonl`). It replaces `--session` and `--dir` for a story; with `--agent`, `--calls`, `--top` and `--show` it narrows as they do now. With `--story`, the report gains two sections:
  - **Steps:** each `spent` step and each session in it: cost in dollars and weighted tokens, minutes, exit, model, and each planner launch's tag (`revise`, `trim`). The window shares come from `scripts/usage-window.ts`'s code, not a copy of it.
  - **Phases:** each phase's minutes and its critical path (the conductor's own minutes plus the slowest unit's), and the minutes it waited on the heavy-build lock (`heavy-runs.jsonl`).
- **`--gaps <minutes>`** lists every gap between consecutive calls of the selected transcripts longer than the threshold, with the call before and after (number, kind, label clipped to 120 characters) and whether background work was running. The longest-gap column stays.
- **The waste flags** widen the *Fix loops* section into a **Flags** section listing each mechanical candidate with its transcript, call numbers and weighted tokens: a check (`verify`, `npm test`, `build`, `engine-diff`, `round-trip`) rerun with no edit in between, after a failure or not; a heavy build in a unit's transcript where a scoped check was available; a Read or `cat` of over 20k tokens; a saved output read whole; a command that hit its timeout; a continuation brief.
- **`--retro`**, only with `--story`, prints the compact view the retro reads: Steps, Phases, gaps over 2 minutes, the 5 costliest transcripts each with its 10 costliest calls (in `--calls` row format), Flags, Recurring shapes, Hook fires, and each phase report's `Outcome` and *Inefficient* line. It aims at 15–25k tokens; a section past its cap keeps the costliest rows and says how many it left out.

`scripts/token-report.mjs` is 712 lines already. When the new code would take it past the [soft target](../../meta/code-layout.md#limits), split it first along its seams (parsing and pricing, story resolution, sections) with `npm run move-decl`, as [splitting a file](../../meta/code-layout.md#splitting-a-file) says, and update its header comment, which is its usage text.

### 2. Ledger triage by probe, in the ledger's tool

- **A new ledger field, `**Probe:**`,** on each `trial` and `deferred` entry: a short machine-checkable test of whether a run could have exercised the entry. It is one or more clauses, any of which matches:
  - `agent <type>`: a transcript of that agent type ran (`planner`, `conductor`, `worker`, `style-editor`, …);
  - `hook <name>`: that hook fired (`hook-fires.jsonl`);
  - `bash /<regex>/`: a Bash call's command matches;
  - `read <glob>`: a Read or `cat` / `sed -n` of a matching path;
  - `edit <glob>`: an Edit or Write of a matching path;
  - `report /<regex>/`: a phase report line matches.

  A clause may be limited to one agent type, as `worker: bash /engine-diff/`. Keep the grammar this small. `optimization-ledger -- --check` parses every probe, refuses a malformed one, and allows a missing one: an entry with no probe always goes to the retro.
- **`optimization-ledger -- --triage <story id>`** runs each open entry's probe over the story's transcripts and phase reports, reading them through `token-report`'s story resolution and transcript parsing (exported, never copied). It prints the entries the retro must judge, each with its **Watch:** and **Harm:** fields in full and the evidence the probe matched, then one line per entry its probe ruled out, as a ready watch line: `OPT-NNN: not exercised, probe matched nothing`. A probe only rules an entry out; it never decides `helped`, `no effect`, `harm` or `promote`.
- **Backfill:** this story writes a probe for every open entry (the 18 `--open` lists when it starts), each checked against at least one past run where the entry was exercised and one where it was not. The tips files under `docs/backlog/ideas/optimization/` name which runs were which.
- **New entries:** the `optimization-applier` (`.claude/agents/optimization-applier.md`) writes the probe when it adds an entry, from the retro's **Watch:** wording. The retro's *Sketch* section gives a suggested probe beside each fix's tier, so the applier has one to start from.
- **Dormant entries:** a `trial` or `deferred` entry with **10 retros in a row** of `not exercised` becomes **`dormant`**: a new status in [the ledger's table](../../meta/procedures/optimizations.md#ledger). The applier sets it when it records the tenth watch line. `--open` leaves dormant entries out; `--triage` still runs their probes, and a dormant entry whose probe matches is listed for the retro again, and goes back to its earlier status when the retro judges it exercised. A dormant entry with no probe could never come back, so the applier never marks an entry without a probe dormant.

### 3. The runner hands the retro one file

Right before the retro (`retro` in `scripts/lib/run-queue-phases.ts`, and the cloud session's run of the same step), the runner runs `token-report --story <id> --retro` and `optimization-ledger --triage <id>` in the run worktree and writes their output, one after the other, to `tmp/state/full-runs/<id>-retro-pack.md` (through `tmpPath()`). `retroPrompt` (`scripts/lib/run-queue-prompts.ts`) names that file in place of the bare session list. If either command fails, the runner logs it and the retro runs with the session list as today. The runner adds no measurement of its own: the file is just the two outputs.

### 4. The retro agent

Rewrite *Measure* in `.claude/agents/retro.md` around the file: read it first; drill into its costliest transcripts and flags with `token-report --story <id> --show` (and `--calls --top` only on a transcript the file does not list); judge the listed ledger entries, and copy the ruled-out entries' watch lines unchanged. Step 5's instruction to write a scratch script for gaps goes; `--gaps` does it. Keep *What qualifies*, *Write* and *Report* as they are. With no file (a command failed), the agent measures as today, with `--story` in place of hand-found session ids.

### 5. A `skipRetro` story field

- **The field.** A story's frontmatter may carry `"skipRetro": true`; it is left out otherwise, as `reload`, `cloud` and `global` are ([stories](../../meta/procedures/backlog.md#stories)). It skips that story's retro and optimize, whatever its cost and whatever happened in the run: the user's word on the story wins over `retroGate`. The runner still asks `retroGate` and, when the gate would have run the retro, logs why, so a skipped story that had an incident shows it: `run-queue: retro and optimize for <id> skipped (skipRetro on the story; the gate would have run it: <why>)`. The skip writes `spent`'s `retro` entry with the reason `skipRetro on the story`, as `retro-skip-small-stories`' skips do, so a resume, the cloud landing and `nextEndStep` agree.
- **When it is read.** The runner reads the field from the main checkout's story file when the story reaches the retro step, as it rereads the settings file, so a change made while the story runs counts until its retro starts. A cloud run reads it from the branch as the session cloned it, so set it before the launch.
- **Writing it.** `npm run backlog -- new --skip-retro` sets it. Whoever writes a batch of stories from one template, the user or an agent writing stories with `backlog new`, may set it on the batch's later stories; the [refinement report](../../meta/procedures/backlog.md#refinement) lists the stories not done that carry it, beside the agent-set priorities, so the user sees each one.
- **Seeing and changing it in the runner UI.** A `no retro` badge beside the `reload` badge wherever a story shows one (slot card, backlog row, story viewer), and a toggle in the backlog row and the story viewer that writes the field through a new POST route beside the priority write, committing the story file alone as that write does. The toggle is refused, with a message, on a story whose `spent` already has a `retro` entry. `run-queue -- --status` shows the mark too.
- **The next retro covers the skipped.** When a retro runs on a story whose epic has done stories whose retro was skipped (by the field or the gate) since the epic's last retro, `token-report --story <id> --retro` adds one line per skipped story: its cost, minutes, phase count and the number of Flags, so a drift across a batch shows without a full report on each.

### 6. Docs

- [optimizations.md](../../meta/procedures/optimizations.md): the **Probe:** field in the entry's field table, the probe grammar, `--triage`, `dormant` in the status table and the lifecycle, and the applier writing probes.
- [queues.md](../../meta/procedures/queues.md): the retro's input file before the retro in the loop's step 7, and its log line; the `skipRetro` story field beside the size rule, and the UI's badge and toggle in [the runner UI](../../meta/procedures/queues.md#the-runner-ui).
- [backlog.md](../../meta/procedures/backlog.md): `skipRetro` in the story field list, `--skip-retro` in the commands table, the refinement report's new list, and the Definition of Done's retro clause (run, skipped by the gate, or skipped by the field).
- `token-report.mjs`'s header comment: the new flags and sections.

## Definition of Done

- `npm run -s token-report -- --story runner-one-stop --retro` and `-- --story bounded-evaluator --retro` (both in `docs/backlog/done/`) find every session the story's state file names with no `--dir`, print under 25k tokens, give step costs within 5% of `full-runs.jsonl`'s recorded `cost_usd` where one is recorded, and include in `--gaps` the gaps the original retro wrote down in `tips-from_bounded-evaluator.md`.
- Tests cover `--story` resolution (sessions across folders, a done story, a missing transcript), `--gaps`, the Flags section's kinds, the `--retro` caps, the probe grammar (parse, refuse, each clause kind, agent limits), `--triage` (a matched entry is listed, an unmatched one gets its ready line, a probe-less one is listed), and the dormant rule (set on the tenth, back on a match, never without a probe).
- `optimization-ledger -- --check` passes with a probe on every open entry.
- Tests cover the `skipRetro` field: it skips a story the gate would run (and the log names the gate's reason); a story without it is gated as before; a change on the main checkout's file before the retro step counts; the UI route writes and clears it, commits the story file alone, and refuses on a story whose retro is recorded; `backlog new --skip-retro` writes it; the refinement report lists it; the backlog's story checks accept the field and refuse a non-boolean.
- **A trial:** rerun the retro with the new agent file on `runner-one-stop` and `bounded-evaluator`. Report each run's weighted tokens and calls beside the original retro's (0.6M / 17 calls and 1.3M / 42 calls), and list any finding the original made that the rerun missed. The reruns write their tips files under `tmp/scratch/`, uncommitted, never to `docs/backlog/ideas/`, and run on these two stories only, to keep the trial's own cost to about $5.
- `npm run verify` passes.
