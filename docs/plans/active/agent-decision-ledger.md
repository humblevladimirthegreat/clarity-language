# agent-decision-ledger

**Status:** IN PROGRESS, 2026-12-15, phase 1: preflight only, parked on decisions 1 and 2 under **Decisions for the user**; no cluster started. *Decided by agent:* none.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 the ledger file, its cells as one constant, `merge=union` | C1 | open |
| D2 `npm test` checks the ledger | C1 | open (the `story` check waits on decision 2) |
| D3 the log and live Status-line entries become ledger lines, `.md` log deleted | C3 | open (waits on decisions 1 and 2) |
| D4 `backlog review`, `--ok`, `--revert` | C2 | open (the follow-up's commits wait on decision 1) |
| D5 `close-epic`, the leftover-handoff path and refinement drop the prose and the log | C2 | open |
| D6 the pages of `decisions.md#pages` (ledger half), no *Decided by agent* instruction left, `page-refs` | C4 | open (the `commits` wording waits on decision 1) |
| D7 `npm run -s lint:meta-docs` | C4 | open |
| D8 `npm run verify -- --since origin/main` | C4 (the last phase's check) | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In this order. C1 first, since C2, C3 and its tests build on its module; C3 and C4 share no file with C2 or each other and may go to leaves once C1 is committed.

1. **C1, the ledger module** (D1, D2): `scripts/lib/agent-decisions.ts` (new), `scripts/lib/agent-decisions.test.ts` (new), `docs/backlog/agent-decisions.tsv` (new, header lines only), `.gitattributes` (a `merge=union` line beside `src/grammar/agent-rulings.tsv`'s, line 14), `scripts/lib/plan-paths.ts:50-55` (add `AGENT_DECISIONS_LEDGER`; keep `AGENT_DECISIONS_FILE` until C2 drops its last caller). Model: `src/grammar/rulings.ts:1-110` (`RULING_COLUMNS`, `RULINGS_HEADER`, the parse and its `bad` reasons).
2. **C2, the commands and their callers** (D4, D5): `scripts/backlog.ts` (command union :96-104, specs :373 `close-epic` and its help :376, parse :593 and :615 `decide`, `writerOf` :996, `closeEpic` :1278-1285, `decide`'s handler :1339; add `review` beside `decide`), `scripts/backlog.test.ts` (:696 `close-epic` tests; new `review` tests), `scripts/lib/backlog.ts:253-345` (`AGENT_DECISIONS_HEADER`, `logAgentDecisions`, `agentDecisionSections`, `closeFinishedEpic`, `statusParagraph`, `decidedByAgent`, `decidedByAgentText`; `movedLinks` :276 stays only if another caller is left), `scripts/lib/backlog.test.ts` (imports :9, :32; tests :121-170), `scripts/lib/run-queue-phases.ts` (imports :9, :13; `landLeftoverPlan` and `withLandedPlan` :330-385; `closeEpic` :525-540), `scripts/lib/run-queue-leftover.test.ts` (:9, :49-75), `scripts/lib/run-queue-merge.test.ts` (:9, :215-225), `scripts/lib/backlog-refine.ts` (:11, :18, :295-305), `scripts/lib/backlog-refine.test.ts` (:67), `scripts/lib/git-scenes/backlog-refine.ts` (:19, :192-201), `scripts/lib/git-scenes/run-queue-leftover.ts` (:5, :23-27), `scripts/lib/git-scenes/run-queue-merge.ts` (:140-141, :462), `scripts/lib/git-answers/backlog-refine.json`, `run-queue-leftover.json`, `run-queue-merge.json` (re-recorded with `npm run record-git -- <module>` after the scenes change, never by hand), `scripts/lib/plan-paths.ts:50-55` (drop `AGENT_DECISIONS_FILE`), `scripts/lib/meta-docs-retired.test.ts:50` (fixture path to `.tsv`). Commit helper for `review`: `commitFiles(git, mainCheckout(root), { writes, message })` of `scripts/lib/main-commit.ts`, as `commitAnswers` in `scripts/lib/backlog-decide.ts:82` uses it.
3. **C3, moving the entries** (D3), a leaf: `docs/backlog/agent-decisions.tsv` (append), `docs/backlog/agent-decisions.md` (`git rm`), the **Status:** paragraphs of `docs/backlog/epics/lean-tests.md` (9 entries), `docs/backlog/epics/optimization.md` (1), `docs/backlog/epics/follow-ups.md` (1), `docs/backlog/epics/simplify-joins.md` (1), `docs/backlog/epics/hygiene.md` (2), the ideas `docs/backlog/ideas/numeric-prefix-bodies.md` and `docs/backlog/ideas/vocab-flashcards.md` (per decision 2), and the stray handoff `docs/plans/active/lean-tests-recorded-git.md` (its story is done; decisions 1 to 8 under its **Decisions settled** move, then the file is `git rm`ed). The log is 23 sections, about 48k characters; the leaf writes a one-off script in `tmp/scratch/` for the `(n) date, decision (confidence, flag, commits)` entries and moves the rest by hand, listing each hand-moved entry for the phase report.
4. **C4, the pages** (D6, D7, and D8, the last phase's check once every cluster is in), a leaf: `docs/meta/procedures/conducting.md` (:161 the class table's Record cell, :215-221 *Settling a decision*, :382 *A story that lands*), `docs/meta/procedures/planning.md` (:24 the Status row), `docs/meta/procedures/backlog.md` (:16 the commands table, :276-302 finished epics, `#agent-decisions` and its `when:` tag at :282, refinement; `review` under *Commands and checks*), `docs/meta/procedures/queues.md` (:188, :219), `docs/meta/procedures/runs.md` (:116), `docs/meta/procedures/session-builds.md` (:45), `docs/meta/solver.md` (:16), `docs/backlog/epics/grammar-rulings.md` (:35), `docs/backlog/stories/rulings-predication-questions.md` (:28). `.claude/agents/` holds no *Decided by agent* instruction (grep, 2026-12-15). Check links into `backlog.md#agent-decisions` with `npm run page-refs -- docs/meta/procedures/backlog.md --id agent-decisions`.

## Open files

None.

## Facts

- **Names (settled, C1 builds them).** Module `scripts/lib/agent-decisions.ts`; `DECISION_COLUMNS = ["id", "date", "story", "epic", "class", "topic", "decision", "confidence", "marks", "commits", "reviewed", "verdict", "note"] as const`, each cell's meaning on the fields of type `AgentDecision`, as `Ruling` has them; `DECISION_CLASSES = ["review-later", "autonomous"]`, `DECISION_CONFIDENCES = ["high", "medium", "low"]`, `DECISION_MARKS = ["flagged", "load-bearing"]`, `DECISION_VERDICTS = ["ok", "revert"]`; `AGENT_DECISIONS_LEDGER = "docs/backlog/agent-decisions.tsv"` in `scripts/lib/plan-paths.ts`. A header of `#` lines as `RULINGS_HEADER` (what the file is, the cells, merges by union: append, never reorder; only `reviewed`, `verdict`, `note` are filled in).
- **Cell spellings (settled).** An empty cell is `-`, never an empty string, so no editor that trims trailing tabs can drop a cell. `marks` is `-`, `flagged`, `load-bearing` or `flagged,load-bearing`. `epic` is the epic's file name with `.md`, or `-`. `reviewed` is `YYYY-MM-DD <who>` (`2026-12-15 user`). `id` is `<story>-<n>`, `n` from 1 in the order the story's lines were appended.
- **Review (settled).** `review` lists the unreviewed lines grouped by story; a group sorts by its most urgent line, and lines sort flagged first, then low, medium, high confidence. `--all` lists every line. `review <id> --ok|--revert [--note TEXT]` writes as `writerOf(env)` (`agent` when `CLAUDECODE` is set, else `user`) and commits the ledger (with `docs/backlog/follow-ups.md` for `--revert`) alone, as `decide` commits its file. `--revert`'s follow-up is one bullet at the end of `## Items` of `docs/backlog/follow-ups.md`, in that file's item shape: the date, `(review of <id>)`, the line's topic, decision and commits; no `git revert`.
- **Refinement (settled).** The report counts the unreviewed lines and lists each line with `agent` in `reviewed`, replacing the section of the log's headings (`backlog-refine.ts:302`).
- **The log today.** `docs/backlog/agent-decisions.md`: 23 sections, about 80 entries. Of 12 commit hashes sampled from it, the 7 from session builds are on `main` and the 5 from runs are not (`f75cd52ef`, `276281d7d`, `c7ec75b70`, `0ddbd84`, `90d4784ca`): the runner's rebases rewrote them. Every entry's story has a file in `docs/backlog/done/` except the section `epic executable-grammar-tables.md` (a plan from before stories), and the ideas' entries (`numeric-prefix-bodies`, `vocab-flashcards`) also name plans with no story file.
- `scripts/lib/build-job-reads.json:769` names `docs/backlog/agent-decisions.md`; only a person runs `npm run build-job-reads -- --write`, so its deletion goes to `docs/backlog/follow-ups.md` at landing.
- `src/interpret/kinds.test.ts:37` and `src/interpret/in-force.test.ts:73-130` hold `// Decided by agent:` code comments; they are no instruction and stay.

## Decisions settled

- **Empty cells are `-`** (autonomous, code shape): the design's *empty* cells as `-`, the spelling `marks` and `epic` already use, so a trimmed line still has every cell.
- **`review` commits its writes** (autonomous, code shape): as `decide` does, with `commitFiles`, so a review is one commit the user can find.
- **Migration detail for C3** (autonomous, following the design): a line's `date` is the entry's own date, else its section's; `epic` is the section's epic, `-` for a lone story; `class` is `autonomous` when the entry names an autonomous class (autonomous, code shape, test layout) or is flagged without saying review later, else `review-later`; `confidence` is the entry's, or its group's (*each high confidence*), else `medium` with *confidence not stated* at the end of `decision`; a hash not on `main` becomes the commit on `main` with the same subject when exactly one has it; the commit text an entry gives in place of a hash (*commit `areas-major-only C1`*) stays in `decision`, with `-` in `commits` when no hash is found. Each line is unreviewed.
- **The stray handoff `lean-tests-recorded-git.md`** (autonomous, tools in line): its story is done, so its unreviewed decisions 1 to 8 become ledger lines and the file is removed, as the runner's leftover-handoff path would; an entry on `lean-tests.md`'s Status line that restates one of them is not a second line.

## Decisions for the user

1. **The `commits` cell after a rebase.** `decisions.md#ledger` has the owner write the decision commit's hash, but the runner rebases the run branch between phases and before its merge, so a hash written during a run no longer names a commit on `main`: of 12 hashes sampled from the log, the 5 written in runs are not on `main`, and `conducting.md#settling-a-decision` writes the commit's subject, never its hash, for that reason. A `review --revert` follow-up would name commits that are not there.
   - (a) Hashes, as the design says; they go stale whenever `main` moves before the story merges.
   - (b) A new line names its decision commit by subject (`<id>: decide <topic> (agent, <confidence>)`), as the procedure does now; lines moved from the log keep their hashes, a stale one replaced by the commit on `main` with the same subject; `review` resolves a subject to its hash in the checkout it runs in, and a `--revert` follow-up names both.
   - (c) The owner writes the subject, and the runner's done step, after its last rebase, rewrites each of the story's lines to hashes in the done commit.

   **Class:** blocking, Process.
   **Recommendation (high):** (b). It survives every rebase with no new runner step, the `topic` cell already holds the subject's words, and the reviewer still gets a hash; (c) gives hashes in the file but adds a runner step that rewrites lines a union merge may have copied.

2. **Lines from plans that had no story.** The check is that `story` names a story in either folder, but three sources of entries had none: the log's section `epic executable-grammar-tables.md` (one entry, a plan from before stories) and the **Status:** lines of the ideas `numeric-prefix-bodies.md` (one entry) and `vocab-flashcards.md` (a list). The log is deleted, so its entry must move.
   - (a) The check takes a story in either folder, or a name in a closed list in code of plans from before stories (`executable-grammar-tables`, `numeric-prefix-bodies`, `vocab-flashcards`); all three sources move.
   - (b) The same list with `executable-grammar-tables` alone; the ideas' entries stay on their Status lines, since the design moves those of an epic or a handoff, not an idea.
   - (c) No list: such a line takes `story` `-` with its epic named, and the check accepts `-`.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The Definition of Done moves every entry on a live Status line, and an idea's is one; the list is closed, so no new line can use it, since no plan is built without a story now.
