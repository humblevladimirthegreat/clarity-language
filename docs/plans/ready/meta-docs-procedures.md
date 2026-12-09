# Bring the procedures under `docs/meta/procedures/` to the meta docs policy

**Status:** READY, 2026-12-09, planned by the run queue. Phase 1 (help texts, H1-H8) done 2026-12-09: every script the pages explain prints its flags on `--help` / `-h`. Settled by the conductor (autonomous): the help texts came first, in a phase of their own; `deny-run-queue.mjs` passes `--help` and `-h`; `run-story --in-cloud <payload> --help` prints the help (help first). Its full verify stopped at the missing `node_modules/.bin/vue-tsc` (baseline only); a full `npm test` passed. Next: phase 2. Decided by agent: 2026-12-09, *Standing epics* and *Model eval (paid)* move to pages of their own (medium, not flagged); 2026-12-09, the paused recall-check text goes from `planning.md` and `conducting.md` (medium, not flagged).

**Epic:** `meta-docs-trim.md`, part 3, the procedures (story `meta-docs-procedures.md`, all of it)

**Related:** [meta-docs.md](../../meta/meta-docs.md) (the policy), the 15 pages under `docs/meta/procedures/`, `.claude/agents/conductor.md`, `AGENTS.md`.

## Implementation plan

The design is `meta-docs-trim.md#part-3-procedures-and-notes`, by `meta-docs-trim.md#method`. These pages are not tool pages, so decision 10 of `meta-docs-trim.md#decided` does not apply: text that goes to `--help` lands there before the page loses it. Line numbers were checked against the tree at `00874a2dc` on 2026-12-09.

What the survey found:

- **The pages.** 15 files, about 111k tokens (`npm run -s outline -- docs/meta/procedures/`). Their lines of `npm run -s lint:meta-docs -- --report` add up to 49 shape and 190 content findings, all in [the size table](#the-size-table). The shape findings are `file-size` (one per page), 11 `section-size` and 23 `anchor-on-heading`; the content findings are `history`, `tool-output` and `restated`.
- **Flag meanings are on `--help`.** Phase 1 made each script the pages explain print what its flags mean on `--help` / `-h` (stdout, exit 0), so a page unit may cut a flag meaning that `--help` prints. `find.mjs`, `find-english.mjs` and `parse.mjs` run through `scripts/lib/run-bundled.mjs`, which may rebuild the bundle before the help prints. `docs/meta/procedures/backlog.md` lines 206 and 223 still say `--parallel` takes 1 to 4; the code takes 1 to 5.
- **The hook passes `--help`.** `scripts/hooks/deny-run-queue.mjs` lets `--help` and `-h` of `run-queue`, `run-story` and `runner-ui` through, so an agent can read their flags.
- **Only one page is read as data.** `src/lint/checkpoint-inventory.ts` line 63 (`allowlistRows`) reads every table in `docs/meta/procedures/drill-generation.md` whose header has File and Status columns (and Band, Setting, a notes column), and line 86 (`recipeRows`) the table with File, Practice and From columns (under *Recipe track*). `scripts/lib/peel-band.ts` line 448 (`addAllowlistRow`) writes rows into the table with no Band column and the one with a Band column. `scripts/checkpoint-pack.mjs` lines 69-70 match the raw row lines. `scripts/lib/verify.ts` line 233 and `scripts/lib/changed-scope.ts` line 39 name the file. `src/lint/hints.test.ts` lines 17-19 need the `## Allowlist` heading and its id. No code reads any other procedure page's text. The *Leak index* and *Example root bank* are hand-kept tables nothing reads.
- **Ids cited from outside each page** are in [the id table](#the-id-table). `npm run lint:meta-docs` (rule `code-cites`) fails on a cite in code of an id that is gone, and `lint:anchors` fails on a dead link.
- **Numbered steps are cited by number** from code, agent definitions and pages: `conducting.md` *Running with workers* (16 steps; `scripts/brief.ts` lines 3 and 56, `scripts/hooks/count-calls.mjs` line 5, `scripts/hooks/guard-long-read.mjs` lines 7-8, `scripts/hooks/deny-generic-agent.mjs` line 9, `AGENTS.md` line 141, `.claude/agents/conductor.md` lines 10, 35, 37, 39 and 48, `docs/meta/optimization-ledger.md`), its *Commits* (6; `scripts/brief.ts` lines 134-150), *Stop and alert* (4) and *Phases* (3; `conductor.md` line 57); `queues.md` *The loop* (8; `scripts/lib/run-queue-phases.ts` lines 662 and 722, five pages); `runs.md` *Running in a worktree* (5) and *After each phase* (5); `optimizations.md` *The launcher* (7) and *The applier* (6); `cloud-runs.md` *The launch* (5; `scripts/lib/run-story-launch.ts` line 196); `drill-generation.md`'s `### 1.` to `### 6.`. `scripts/optimize.ts` line 68 cites step 7 of *The applier*, which has six steps; the result file is step 6. `.claude/agents/conductor.md` line 10 is the conductor's reading list of `conducting.md` and `runs.md`, by heading and step number.
- **Repeated sentences.** The `restated` findings between procedure pages, and with the notes pages, are settled in [the owner table](#the-owner-table). The 39 between a procedure and an agent definition (22 of them with `conductor.md`) are part 4's: the procedure keeps its sentence.
- **Splits.** Two sections are read by few of their page's readers. The first is `backlog.md` *Standing epics* (lines 143-207 less *Turning down*, about 2.4k tokens), which only a refill, the auditor and someone editing a standing epic read. The second is `english-helper.md` *Model eval (paid)* (lines 101-153, about 2k), which is only for a paid eval. Each becomes its own file ([open decisions](#open-decisions)). `conducting.md` *Audited epics* stays: the header line of `src/grammar/agent-rulings.tsv` and the string that writes it (`src/grammar/rulings.ts` line 35) cite `conducting.md#audited-runs`, and this epic changes no data.
- `npm run build` stopped at a missing `vue-tsc` in the last story's run. A finding already in the phase's baseline is no unit's.

So the story is three phases. Phase 1 (done) made each script's `--help` state what its flags mean. Phases 2 and 3 trim the pages by [the page rule](#the-page-rule), and may then cut a flag's meaning that `--help` prints. Phase 2 trims the run machinery and phase 3 the language tasks. The cut between them is the unit cap, and each has its own digest.

At the end of each phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### The page rule

These hold for every unit of phases 2 and 3, each on its own pages:

1. **Start from the report.** Run `npm run -s lint:meta-docs -- --report` and read only your pages' lines of `tmp/logs/meta-docs-report.txt` (`grep '^docs/meta/procedures/<page>'`). Then read your page by ranges from `npm run -s outline`, and sort each section by the [policy](../../meta/meta-docs.md)'s *Keep* list and *Cut or move* table (`meta-docs-trim.md#method`, step 1).
2. **Keep** ordered steps, each *Keeping in step* pointer, policy and boundaries, contracts, decisions with a reason of one clause, shared terms and routing lines. **Cut** history (dates, unit ids, durations, token counts), quoted tool output, measured numbers, a value a command prints, incident history, and a paused or dead instruction. A rule another page owns becomes a link to it, by [the owner table](#the-owner-table). Cut nothing else, and change no rule's meaning. A rule that looks wrong goes in your report, not into the page.
3. **Flags.** Cut a flag's meaning only when `npm run -s <script> -- --help` prints it (phase 1 added most). Keep one clause on what the tool is for and what it writes. Where `--help` does not state it, keep it, and name it in your report.
4. **Ids.** Every id [the id table](#the-id-table) lists for your page stays on your page, on a heading, unless the table moves it with its section. An `<a id>` on a paragraph (a bold lead-in) becomes a heading with that id, its text the lead-in. An `<a id>` inside a numbered step moves, with the step's detail, to a heading after the list; the step keeps one sentence and a link to it. A second id under one heading goes when `npm run page-refs -- <page> --id <id>` and `grep -rn '<page>#<id>' src scripts .claude AGENTS.md docs` find no cite. Otherwise it stays and you report it.
5. **Numbered steps.** Never renumber, merge, delete or insert a step of a numbered list, or a `### N.` heading. A step whose text mostly goes keeps one line. Keep each heading's text that `.claude/agents/conductor.md` line 10 names; if one must change, report it as exact old and new text for `conductor.md`.
6. **Moves.** Text that leaves the page for another file goes there in the same unit, and only where your unit's item says so.
7. **Check.** `npm run -s lint:meta-docs -- <your pages>` prints no finding; `npm run verify -- --changed`. Report each page's tokens (`npm run -s outline -- <page>`) and its `--report` line, both beside the before figures in [the size table](#the-size-table).

### The id table

The ids cited from outside each page, from the code under `src/` and `scripts/`, `.claude/agents/`, `AGENTS.md` and the other meta pages. Each stays on its page, on a heading.

| Page | Ids that stay |
|------|---------------|
| `backlog.md` | `stories`, `carryover-stories`, `who-sets-a-priority`, `ready-and-next`, `turning-down`, `follow-ups`, `commands-and-checks`, `definition-of-done`, `finished-epics`, `agent-decisions`, `refinement`, `links`. `standing-epics`, `refill`, `auditor` and `kinds` move to `standing-epics.md` (B1) |
| `cheat-sheets.md` | `print-breaks` |
| `cloud-runs.md` | `a-story-in-the-cloud`, `a-held-launch` |
| `conducting.md` | `folder-and-links`, `open-decisions`, `decision-classes`, `settling-a-decision`, `audited-runs`, `stop-and-alert`, `phases`, `running-with-subagents`, `commits`, `rebasing-onto-main`, `fence-automated-rewrites`, `resuming`, `consolidate` |
| `drill-generation.md` | `execute`, `sitting-length`, `level-review`, `settings`, `root-bank`, `allowlist`, `allowlist-beginner` |
| `english-helper.md` | `running`, `cue-columns`, `regression-net`. `model-eval-paid` moves to `english-helper-eval.md` (E1) |
| `ideas.md` | `rules` |
| `lexicon.md` | `seeds-concrete-senses-and-pictographs`, `root-spellings-come-from-convert-word`, `root-tails`, `onset`, `respelling-a-row`, `when-a-compound-earns-a-row`, `core-vocabulary-column` |
| `optimizations.md` | `ledger`, `ledger-opportunities`, `ledger-entries`, `ledger-script`, `opportunities`, `launcher`, `tiers`, `probe` |
| `planning.md` | `what-an-epic-holds`, `what-a-plan-holds`, `cites`, `a-plan-for-a-lone-story`, `definition-of-ready`, `definition-of-done`, `one-session-or-several-subagents`, `phases`, `the-unit-cap`, `where-the-tokens-go`, `the-plan-section` |
| `queues.md` | `starting-stopping-resuming`, `the-runner-ui`, `the-stage`, `dependency-sync`, `the-settings-file`, `the-loop`, `slots`, `overload`, `footprints`, `drift`, `merge-safe-paths`, `the-window`, `the-planner`, `the-plan-check`, `small-stories`, `stops`, `a-parked-story`, `a-blocked-epic`, `the-parked-flag` |
| `read-ageben.md` | `parsing`, `translating`, `find`, `rewrite-examples` |
| `restructure-sittings.md` | `move-anchor` |
| `retie.md` | `language-name`, `skipped` |
| `runs.md` | `roles`, `running-in-a-worktree`, `phase-budget-check`, `phase-report`, `after-each-phase`, `rebase-between-phases`, `stopping-early`, `resuming-a-stopped-run`, `subagent-fallback` |

The `<a id>` on a paragraph that must become a heading: `queues.md` `the-runner-ui`, `the-stage`, `dependency-sync`, `slots`, `overload`, `footprints`, `drift`, `merge-safe-paths`, `the-parked-flag`; `runs.md` `subagent-fallback`, `rebase-between-phases`; `cloud-runs.md` `a-story-in-the-cloud`, `a-held-launch`; `drill-generation.md` `sitting-length`; `optimizations.md` `probe`. The second ids no survey found a cite of (rule 4 decides): `planning.md` `what-a-proposal-holds`, `a-plan-with-no-proposal`, `ready-to-implement`; `conducting.md` `audited-proposals`; `queues.md` `the-queue-file`, `a-blocked-proposal`; `runs.md` `usage-gate`; `drill-generation.md` `skip`. The cites `adding-a-root`, `roots` (`scripts/lib/meta-docs-code-cites.test.ts`) and `where-a-run-lives` (`scripts/lib/meta-docs-paths.test.ts`) are test fixtures, not cites.

### The owner table

Where a sentence stands on two pages (`restated` in the report), the owner keeps it and the other page links to the owner's section.

| Subject (report lines) | Owner keeps it | Links instead |
|------------------------|----------------|---------------|
| A lone story's readiness (`backlog.md` 105, `planning.md` 78) | `planning.md#definition-of-ready` | `backlog.md` |
| What a done story needs (`backlog.md` 238, `planning.md` 97 and 99) | `planning.md#definition-of-done` | `backlog.md` |
| A done story's ledger opportunity; an auditor's failure; the refill's recorded outcome (`backlog.md` 192 and 238, `queues.md` 112 and 126) | `queues.md#the-loop` | `backlog.md`, `standing-epics.md` |
| A design-decisions entry for a reason beyond *no reading yet* (`conducting.md` 36, `ideas.md` 56) | `conducting.md` | `ideas.md` |
| What a phase is (`conducting.md` 187, `planning.md` 124) | `planning.md#phases` | `conducting.md` |
| When a unit or a survey splits; what a digest names (`conducting.md` 204 and 222, `planning.md` 191 and 194) | `planning.md#the-plan-section` | `conducting.md` |
| The full verify with no `npm test` before it; workers report `AGENTS.md` and `.claude/` edits as old and new text (`conducting.md` 252 and 258, `planning.md` 195 and 112) | `conducting.md#running-with-subagents` | `planning.md` |
| The runner rebases between phases (`conducting.md` 296, `runs.md` 67) | `runs.md#rebase-between-phases` | `conducting.md` |
| The heavy builds and their slots (`planning.md` 146, `queues.md` 134) | `planning.md#the-unit-cap` | `queues.md` |
| The merger's conflicts (`queues.md` 189, `runs.md` 119) | `queues.md` *The run merger* | `runs.md` |
| A parked story's decisions in its body (`queues.md` 227, `runs.md` 140) | `queues.md#a-parked-story` | `runs.md` |
| A move changes what comes before a section (`planning.md` 197, `restructure-sittings.md` 43) | `restructure-sittings.md` | `planning.md` |
| `find.mjs --map` for what is not a retie (`read-ageben.md` 49, `retie.md` 15) | `read-ageben.md#rewrite-examples` | `retie.md` |
| Half the items use the setting (`drill-generation.md` 89) | `translation-exercises.md` | `drill-generation.md` |
| Add a row only for a new topic (`restructure-sittings.md` 42) | `learning-levels.md` | `restructure-sittings.md` |
| Each page's *Keeping in step* list (`queues.md` 239, `runs.md` 163) | both | none |
| Any sentence also in `.claude/agents/` or `AGENTS.md` | the procedure | none (part 4) |

### The size table

Before the trims, from `npm run -s outline` and `npm run -s lint:meta-docs -- --report`:

| Page | Tokens | Report |
|------|--------|--------|
| `backlog.md` | 8,248 | shape 1, content 7 |
| `cheat-sheets.md` | 708 | shape 1, content 0 |
| `cloud-runs.md` | 3,517 | shape 4, content 5 |
| `conducting.md` | 17,066 | shape 4, content 54 |
| `drill-generation.md` | 18,682 | shape 5, content 1 |
| `english-helper.md` | 7,498 | shape 1, content 19 |
| `ideas.md` | 1,278 | shape 1, content 1 |
| `lexicon.md` | 7,366 | shape 1, content 0 |
| `optimizations.md` | 5,148 | shape 2, content 10 |
| `planning.md` | 7,958 | shape 5, content 33 |
| `queues.md` | 18,228 | shape 15, content 30 |
| `read-ageben.md` | 3,423 | shape 2, content 4 |
| `restructure-sittings.md` | 1,216 | shape 1, content 2 |
| `retie.md` | 2,900 | shape 1, content 2 |
| `runs.md` | 7,934 | shape 5, content 22 |

### Phases

- **Phase 2, the run machinery.** Units: C1, Q1, R1, B1, PL1, O1. Then the steps in [after phase 2](#after-phase-2). It cuts the flag meanings that phase 1's help texts now print. Each unit has its own pages, and B1 alone touches code (comments). The only ids that leave a page are B1's, and every link to them from another unit's page is the conductor's after the merge, so each unit works from this plan alone. Every unit applies the same [owner table](#the-owner-table), so a repeated sentence is kept once.
- **Phase 3, the language tasks.** Units: D1, E1, L1, A1. Then the steps in [after phase 3](#after-phase-3), which end the story. The pages read different rules than phase 2's (the drill, lexicon and English helper procedures), so the digest changes. Each unit has its own pages; E1's moved id has one cite in code, E1's own.

### Units

**C1 Trim `conducting.md`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/conducting.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. *Running with workers* (lines 199-264, about 8.2k tokens) keeps its 16 steps and their numbers, and *Commits*, *Stop and alert* and *Phases* keep theirs. *Audited epics* stays on the page with its id `audited-runs`. Where [the owner table](#the-owner-table) gives a subject to `planning.md` or `runs.md`, link to it. The paused recall-check text goes ([open decisions](#open-decisions)). Phase 1 found the page behind the code (where the page keeps the point, state it as the code does): line 205 leaves out brief's warnings `large` and `link`; line 227's `page-lines -- --headings` lists only the taught H3s; lines 237 and 289: `engine-diff --save --reuse` also reuses a record made on the same engine-inputs key or kept in the clone's shared store, and inside a unit worktree with no record it first waits for the parent's lock; line 280: `merge --generate` also runs `grammar-sets --write`, and `english-helper-wordnet` when a lexicon CSV changed; line 282: `round-trip --lower --accept` refuses a key that is new or at 0, and `--check` writes no ratchet but saves `tmp/logs/round-trip-check.log`.
(2) Check and report by step 7 of [the page rule](#the-page-rule). Report, as exact old and new text, any edit `.claude/agents/conductor.md` needs: a heading its line 10 names that changed, or a sentence of it that now points at text that went.
**May edit:** `docs/meta/procedures/conducting.md`.

**Q1 Trim `queues.md`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/queues.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. The nine paragraph anchors of [the id table](#the-id-table) become headings: *The runner UI*, *The stage* and *Dependency sync* under *Starting, stopping, resuming*; *Slots*, *Overload*, *Footprints*, *Drift* and *Merge-safe paths* after the eight steps of *The loop*, which keep their numbers; *The parked flag* under *A parked story*. Give *The run merger* the id `the-run-merger` if its heading does not already give it. *The settings file* keeps what each key means and drops the values a command or the settings line prints (`scripts/lib/run-queue-settings.ts`). Links to `backlog.md#refill` and `#auditor` stay as they are: the conductor retargets them after the merge.
(2) Check and report by step 7 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/procedures/queues.md`.

**R1 Trim `runs.md` and `cloud-runs.md`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/runs.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. *Running in a worktree* and *After each phase* keep their five steps each. `subagent-fallback` goes on a heading under *Roles*; `rebase-between-phases` (line 118, inside a step of *After each phase*) moves to a heading after that list by rule 4. Keep the headings *Conductor* and *Agent decisions*, which `.claude/agents/conductor.md` line 10 names. Phase 1 found `runs.md` line 20 leaves out `conduct`'s `--fable-override` (default off).
(2) Trim `docs/meta/procedures/cloud-runs.md` the same way. The page has no heading under its title: give it sections, with `a-story-in-the-cloud` and `a-held-launch` on headings, and keep the five steps of *The launch* in order and number (`scripts/lib/run-story-launch.ts` line 196 cites steps 2 to 4). The exit codes and quoted messages go where `npm run -s run-story -- --help` states them.
(3) Check and report both pages by step 7 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/procedures/runs.md`, `docs/meta/procedures/cloud-runs.md`.

**B1 Trim `backlog.md`, and move *Standing epics* to its own page** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Move *Standing epics* (lines 143-202: its opening, *The refill*, *The auditor* and *Kinds*) to a new page, `docs/meta/procedures/standing-epics.md`, titled `# Standing epics (editors)`, with a first line that says who reads it (a refill, the auditor, and whoever edits a standing epic). Its sections keep their ids `refill`, `auditor` and `kinds`. *Turning down* and *Follow-ups* stay on `backlog.md` as `##` sections with their ids. `backlog.md` keeps one routing line to the new page where *Standing epics* was. Trim both pages by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`; *Definition of Done* links to `planning.md#definition-of-done` by [the owner table](#the-owner-table). Correct the `--parallel` range at line 223 to the code's. Phase 1 found line 206 gives the same wrong range, and the `graph` row (line 223) leaves out `--mermaid`.
(2) Retarget each cite in code of the moved ids, comments only: `backlog.md#standing-epics` becomes `standing-epics.md`, and `backlog.md#refill`, `#auditor` and `#kinds` become `standing-epics.md#refill` and so on. The cites: `scripts/backlog.ts` lines 19 and 403; `scripts/lib/backlog-standing.ts` lines 2 and 4; `scripts/lib/backlog.ts` lines 56, 810 and 928; `scripts/lib/backlog-queue.ts` line 19; `scripts/lib/backlog-refill.ts` line 2; `scripts/lib/backlog-refine.ts` line 149; `scripts/lib/run-queue-standing.ts` line 2; `scripts/lib/run-queue-status.ts` line 86; `scripts/runner-ui.ts` line 21; `scripts/runner-ui/page.ts` line 639; `scripts/lib/run-queue-phases.ts` line 634; `scripts/lib/run-queue-prompts.ts` line 129. Then `grep -rn 'backlog.md#\(standing-epics\|refill\|auditor\|kinds\)' src scripts` prints nothing. Check and report both pages by step 7 of [the page rule](#the-page-rule). List each line of `.claude/agents/` and `AGENTS.md` that sends a reader to the moved content, with exact old and new text.
**May edit:** `docs/meta/procedures/backlog.md`, `docs/meta/procedures/standing-epics.md`, `scripts/backlog.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-refill.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-prompts.ts`.

**PL1 Trim `planning.md` and `ideas.md`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/planning.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. *The plan section* is the shape `npm run brief` and `npm run plan-check` parse: keep every rule of its bullets that a plan must follow, and cut only the measurements and the history. *Where the tokens go* keeps its reasons and drops the measured figures; the `token-report` flags go where `npm run -s token-report -- --help` states them. *The unit cap* keeps the rule and drops the measured memory figures, but keeps the cap table's *Cap* column. The paused recall-check bullet goes ([open decisions](#open-decisions)). Phase 1 found the page behind the code: line 174, `token-report --agent` also matches an agent type and maps old type names to new ones; line 178, `--show main:` works with `--story` as well as `--session`; line 194, a worker's `engine-diff --save --reuse` in a unit worktree with no record first waits for the parent's lock, and `round-trip --check` saves `tmp/logs/round-trip-check.log`.
(2) Trim `docs/meta/procedures/ideas.md` the same way; its sentence on a design-decisions entry links to `conducting.md` by [the owner table](#the-owner-table).
(3) Check and report both pages by step 7 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/procedures/planning.md`, `docs/meta/procedures/ideas.md`.

**O1 Trim `optimizations.md`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/optimizations.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. *The launcher* (7 steps) and *The applier* (6 steps) keep their numbers. `probe` goes on a heading. *The ledger script* keeps what the script is for and drops the flags that `npm run -s optimization-ledger -- --help` states. The format of a ledger entry and of an opportunity stays: the [record file](../../meta/meta-docs.md#record-files)'s format is this page's. Phase 1 found line 13 leaves out `optimize`'s `--model` (default opus); line 212's exit-1 cases (a main checkout off `main`, a tips file not on `main`) are not in the script's header and were not checked against `scripts/optimize.ts`: check them there before keeping them.
(2) Check and report by step 7 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/procedures/optimizations.md`.

**D1 Trim `drill-generation.md`** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `drill-generation.md` is the page itself; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/drill-generation.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. Code reads this page's tables: change no row, header or column of the tables under *Allowlist* (*Beginner path* has no Band column, *Intermediate then Advanced* has one) or the *Recipe track* table, and keep the heading `## Allowlist` with its id (`src/lint/hints.test.ts`). Never read the allowlist rows (lines 228-365, about 11k tokens); read only their two header lines. The *Example root bank* and the *Leak index* stay as tables: they are data the procedure's writers use, and no command prints them. Cut only their lead-in history. The six `### N.` steps of *Execute* keep their numbers. `sitting-length` goes on a heading. The half-the-items rule links to `translation-exercises.md` by [the owner table](#the-owner-table). Phase 1 found line 94's `page-lines -- --headings` lists only the taught H3s (no H2s, no Practice).
(2) Check and report by step 7 of [the page rule](#the-page-rule). `npm run verify -- --changed` runs the checkpoint lints on this page; a finding the phase baseline already holds is not yours.
**May edit:** `docs/meta/procedures/drill-generation.md`.

**E1 Trim `english-helper.md`, and move *Model eval (paid)* to its own page** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Move *Model eval (paid)* (lines 101-153, with *Batches* and *Oracle ablations*) to a new page, `docs/meta/procedures/english-helper-eval.md`, titled `# English helper model eval (editors)`, with a first line that says who reads it (whoever runs a paid eval of the English helper). `english-helper.md` keeps one routing line to it. Trim both pages by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. The measured costs, the batches table's results, the oracle table and its figures are measured numbers and go. *Decisions* and *Next round* keep each decision with its reason of one clause and drop the figures. Phase 1 found line 90: `--write-baseline` updates the baseline only for the sets that ran.
(2) Point the comment at `scripts/english-helper-eval.ts` line 3 (`english-helper.md#model-eval-paid`) at the new page. Check and report both pages by step 7 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/procedures/english-helper.md`, `docs/meta/procedures/english-helper-eval.md`, `scripts/english-helper-eval.ts`.

**L1 Trim `lexicon.md` and `retie.md`** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/lexicon.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. The seed, tail and compound rules are policy and stay; the `convert-word` and `core-vocabulary` flags go where their `--help` states them. Phase 1 found `lexicon.md` line 160 leaves out that `pegs --check` exits 1 on an empty cell, and `retie.md` line 24 says `rename-language --force` covers the new-name collision only with `--write`, while the code refuses it on the dry run too.
(2) Trim `docs/meta/procedures/retie.md` the same way: the run counts of line 7 and the quoted `retie-docs` output go, and the known issues stay as rules. Its sentence on `find.mjs --map` links to `read-ageben.md#rewrite-examples` by [the owner table](#the-owner-table).
(3) Check and report both pages by step 7 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/procedures/lexicon.md`, `docs/meta/procedures/retie.md`.

**A1 Trim `read-ageben.md`, `restructure-sittings.md` and `cheat-sheets.md`** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/meta-docs.md` (*The test*, *Keep*, *Cut or move*, *Shape*).
(1) Trim `docs/meta/procedures/read-ageben.md` by [the page rule](#the-page-rule), `meta-docs-trim.md#part-3-procedures-and-notes` and `meta-docs-trim.md#method`. *Searching examples by construction* keeps when to use which search and drops what `node scripts/find.mjs --help` states. Its timings go. Phase 1 found the code's default path is `docs/grammar` plus an examples folder that it drops when absent, and none exists, so line 47's `docs/grammar` holds; the walk also skips `src/generated` and `src/find/fixtures`; line 63 leaves out `find-english`'s `--limit` (default 8) and that `--kind root` finds nothing when a path is given.
(2) Trim `docs/meta/procedures/restructure-sittings.md` and `docs/meta/procedures/cheat-sheets.md` the same way, by [the owner table](#the-owner-table) for the sentences shared with `learning-levels.md` and `planning.md`. Phase 1 found `restructure-sittings.md` behind the code: line 11, `peel-band` adds one sidebar row right after the parent, in the parent's unit (not a group), and rewrites construction homes on retired band fragments; line 15, `peel-headings --write` also writes `hash-redirect.ts` rows and rewrites links across the repo.
(3) Check and report the three pages by step 7 of [the page rule](#the-page-rule).
**May edit:** `docs/meta/procedures/read-ageben.md`, `docs/meta/procedures/restructure-sittings.md`, `docs/meta/procedures/cheat-sheets.md`.

### After phase 2

The conductor's own edits, in one commit after the units' merge, except where step 1 says otherwise:

1. `.claude/agents/conductor.md`: C1's and R1's reported edits, in C1's commit, in C1's worktree before its merge.
2. Every link on another page to an id B1 moved (`npm run -s lint:anchors` names them; `queues.md` has six, `planning.md` one, and `docs/meta/` notes may have more): `backlog.md#standing-epics` becomes `standing-epics.md`, and `backlog.md#refill` becomes `standing-epics.md#refill`, and so on.
3. `AGENTS.md`, the *Procedures* table: a row for `standing-epics.md` (*Write or edit a standing epic and its refills, audit a refill's stories*), and that clause taken out of the `backlog.md` row. B1's reported edits to `.claude/agents/` (`auditor.md` and the others it names).
4. `npm run -s lint:meta-docs` prints `OK`; `npm run -s lint:anchors` exits 0. A link left dead on another page is cut back to the bare page in the same commit.
5. `npm run -s test-doc-reads`; when it lists a test, record it with `npm run -s test-doc-reads -- --write <file>`.
6. The full `npm run verify` against the phase's baseline. If `node_modules/.bin/vue-tsc` is missing and the build stops before the tests (as in phase 1), also run a full `npm test` and report the build as blocked.
7. The phase report gives each page's tokens and `--report` line, before and after.

### After phase 3

1. Every link to `english-helper.md#model-eval-paid` on another page points at `english-helper-eval.md`. `AGENTS.md`, the *Procedures* table: a row for `english-helper-eval.md` (*Run a paid model eval of the English helper*), and the `english-helper.md` row keeps the rest.
2. Steps 4 to 6 of [after phase 2](#after-phase-2).
3. The proofs of `meta-docs-trim.md#part-3-procedures-and-notes`: the full verify passes; `npm run -s lint:meta-docs` and `npm run -s lint:anchors` exit 0; the summed `--report` findings of the procedure pages (the two new pages included) against the 49 shape and 190 content of [the size table](#the-size-table); each page's tokens before and after.
4. The landing: the plan and its run state removed, and the clause *plan `meta-docs-procedures.md` landed* with the sizes and the counts on the Status line of `meta-docs-trim.md`, with each *Decided by agent* entry the user has not reviewed.

### Rule digest (pasted into every brief)

> - The design is `meta-docs-trim.md`, part 3: the pages under `docs/meta/procedures/` are brought to the policy in `docs/meta/meta-docs.md`. A trim deletes, moves or shortens; it changes no rule's meaning, no engine output, and no code but comments, `--help` text and the one hook pass of H4.
> - Each unit follows [the page rule](#the-page-rule), [the id table](#the-id-table) and [the owner table](#the-owner-table). These are binding. A unit that thinks a row wrong keeps to it and says so in its report.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names; a hook refuses a Read of a long page with no `limit`. Never paste build or report output into your context; grep it.
> - Line numbers are of the tree on 2026-12-09. A line that moved is not a broken premise: find the text.
> - Scripts and probes go in a file under the scratch folder, never inline (no heredoc, `-c` or `-e`).
> - Workers never edit `AGENTS.md` or a file under `.claude/`: report each change there as exact old and new text.
> - Never run `git stash`: every checkout and worktree shares the stash stack.
> - Check with `npm run verify -- --changed`, and `npm test -- <file>` for a test file your item names; never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A failure the phase baseline already holds is not yours: report the line and go on.
> - Stop and report, without working around, when: a premise here no longer holds; skipping would leave the tree broken; or enough is skipped that the goals cannot be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on; stop at the first item boundary once it passes 100k. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **counts** (per page: tokens and the `--report` line, before and after; or per script: the flags `--help` now states), **kept** (flag meanings kept because `--help` lacks them, ids kept that rule 4 would drop), **disagreements** (a page against the code), **conductor edits** (exact old and new text for `AGENTS.md` or `.claude/`, or none), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `data/`, `docs/grammar/` and `docs/backlog/`, the pages under `docs/meta/` outside `docs/meta/procedures/`, and every file under `src/` and `scripts/` your **May edit** line does not name.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline --reuse`, then `npm run unit-worktree -- add` with the phase's units.
- **Each unit:** `npm run verify -- --changed` before its commit, with the test files its item names, and the check of [the page rule](#the-page-rule) step 7.
- **After the merge:** the steps of the phase's *After* section; the full verify there is the phase's check, and phase 3's is the final check. No engine item, so no `engine-diff` and no `round-trip`; no recall check; no change under `docs/grammar/`, so no style tail.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. Phase 2 has six, with the `conductor.md` edit in C1's, then the conductor's edits in one commit. Phase 3 has four, then the conductor's edits and the landing. A review-later decision gets its own commit before the edit that carries it out. `scripts/lib/test-doc-reads.json` is committed alone when step 5 records it. Messages start `meta-docs-procedures C1:` and so on (`meta-docs-procedures phase N:` for the conductor's own), then the co-author line.

## Open decisions

- **Review later, decided by agent (medium), 2026-12-09: `backlog.md` *Standing epics* and `english-helper.md` *Model eval (paid)* become pages of their own** (B1, E1; *writing*). Settled: move both, as recommended. The story asks that a section most readers skip become its own file with an `AGENTS.md` row. Standing epics are read by a refill, the auditor and their editor, while most readers of `backlog.md` write or rank a story. A paid eval is a rare, costed task. Every cite in code is a comment. **Recommendation:** (medium) move both. `conducting.md` *Audited epics* stays (the next decision).
- **Autonomous: `conducting.md` *Audited epics* stays on its page** (C1; *scope*). The conductor's reading list skips it unless the plan is audited, so it would fit a page of its own. But `src/grammar/agent-rulings.tsv` line 1, and the string that writes it (`src/grammar/rulings.ts` line 35), cite `conducting.md#audited-runs`, and the epic changes no data. **Recommendation:** (high) keep it; a later trim of the rulings header may move it.
- **Autonomous: no numbered step is renumbered** ([the page rule](#the-page-rule) step 5; *writing*). Code, hooks, `AGENTS.md`, `conductor.md` and pages cite steps of nine lists by number. The story allows a renumbering if `conductor.md` follows, but the other cites would go stale with no check to catch them. **Recommendation:** (high) keep every number; a step whose text goes keeps one line.
- **Review later, decided by agent (medium), 2026-12-09: the paused recall-check text goes from `planning.md` and `conducting.md`** (PL1, C1; *writing*). Settled: delete it, as recommended; the phase report notes it. The policy deletes a paused instruction. With the bullet and its *Paused:* line gone, nothing tells a plan to name the check, which is what the pause asks for. `english-helper.md` *Regression net* keeps how to run it. **Recommendation:** (medium) delete it, and note it on the phase report so it can be restored when the check fits a run.
- **Autonomous: who keeps a repeated sentence** ([the owner table](#the-owner-table); *writing*). Each subject goes to the page whose `AGENTS.md` row names that task: definitions of ready and done and plan shape to `planning.md`, the conductor's checks to `conducting.md`, the runner to `queues.md` and `runs.md`. A sentence shared with an agent definition stays on the procedure, since part 4 rewrites the definitions. **Recommendation:** (high) as the table says.
