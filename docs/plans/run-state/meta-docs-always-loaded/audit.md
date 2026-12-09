# Audit of the removed-lines tables (AU1)

Old lines are of `.claude/agents/<name>.md` at `18991fb91`. Carrier lines are of the tree as merged into this checkout. One finding per line: file, old line, the finding, the fix. Severity in brackets: **high** loses a rule, **medium** loses a clause a launch uses, **low** a citation or a figure.

## Findings

- `optimization-applier.md`, line 45: [high] *Checks: `npm run verify -- --changed`, never the full `npm run verify`, `npm run build` or a bare `npm test`* is lost. Its row names rules file `verify-quiet`, whose shared text is only the output part; `docs/meta/procedures/optimizations.md:221` names the scoped check but not the *never*; and the draft has no role delta that keeps it. Fix: put the sentence back in the draft under a role-delta heading (`## Checks`), and change the row's carrier to *kept as a role delta* (or drop the row). **Fixed (F1):** the sentence is back under a `## Checks` heading; the row is dropped, since a kept sentence gets none.
- `optimization-applier.md`, draft: [high] the body has no role-delta heading between `## Read first` and `## Repo rules`, against the six-part shape (*one or more headings*). Fix: the `## Checks` heading of the line above. **Fixed (F1):** `## Checks` is the role delta.
- `optimization-applier.md`, line 25: [low] the row cites `docs/meta/procedures/optimizations.md#lifecycle`, lines 94-95, for the `kept` and `regressed` conditions; they are at lines 93-94. Fix: *lines 93-94*. **Not a finding (F1):** in this tree the `kept` and `regressed` conditions are at lines 94-95, as the row says; the row stays.
- `optimization-applier.md`, line 26: [low] the row cites `#lifecycle`, lines 95-96, for the revert conditions; they are at lines 94-95. Fix: *lines 94-95*. **Not a finding (F1):** the revert conditions are at lines 95-96, as the row says; the row stays.
- `conductor.md`, line 55: [medium] two incident citations dropped with no row: *(feelings-topic, after P2)* and *a script that deleted the finished units up to the next heading once took the later phases' units with it (runner-one-stop, phase 1)*. Fix: add two rows, `deleted: an incident citation` (the plan-check rule keeps its reason, *since `verify` does not read the plan*). **Fixed (F1):** two `deleted: an incident citation` rows.
- `conductor.md`, line 18: [low] *about 20 lines of them* is dropped; neither rules file `verify-quiet` nor `docs/meta/procedures/conducting.md:248` states it. Fix: add *(the size clause deleted: the output shows it)* to the row, or put the clause in `verify-quiet`. **Fixed (F1):** the row notes the size clause as deleted.
- `conductor.md`, line 57: [low] *those go to the plan, **Open decisions** or *Inefficient** has no carrier: `docs/meta/procedures/conducting.md:192` says they are not follow-ups but not where they go. Fix: name the destinations in `docs/meta/procedures/conducting.md:192`, or mark the clause `deleted:` in the row. **Fixed (F1):** `conducting.md` *Phases* step 2 now names the destinations; the row says so.
- `run-merger.md`, line 11 (three rows): [low] carrier `docs/meta/procedures/conducting.md#rebasing-onto-main`, line 309, is a blank line; the tool-written rule is at line 310. Fix: *line 310*. **Not a finding (F1):** in this tree the tool-written rule is at line 309, as the rows say; they stay.
- `run-merger.md`, line 12: [low] carrier line 310 holds the tool-written rule; the hand-written rule is at line 311. Fix: *line 311*. **Not a finding (F1):** the hand-written rule is at line 310, as the row says; it stays.
- `checkpoint-writer.md`, line 35: [medium] clauses moved out with no row: *or repeats in many places*, *finds the section by its headings*, *(the Write tool, or a quoted `<<'EOF'` heredoc)*, *avoid `node -e` and `python -c` for code that edits files*. The draft points to `docs/meta/procedures/conducting.md#running-with-subagents` step 10, which states them at lines 255 and 257. Fix: add a row with that carrier. **Fixed (F1):** row added, lines 255 and 257 (step 10).
- `checkpoint-writer.md`, line 52: [low] *the conductor runs the one full verify after the merge* is dropped with no row. Fix: add a row, carrier `docs/meta/procedures/conducting.md#commits`, line 294 (step 6). **Fixed (F1):** row added.
- `checkpoint-writer.md`, line 52: [low] *A job under baseline only failed before the phase began and has no new error* became a pointer with no row. Fix: add a row, carrier `docs/meta/procedures/conducting.md#running-with-subagents`, line 248. **Fixed (F1):** row added.
- `checkpoint-writer.md`, line 55: [low] *(about 50 s in all)* is dropped with no row. Fix: add a `deleted:` row, or keep the figure. **Fixed (F1):** `deleted:` row added.
- `style-editor.md`, line 22: [low] *A job under baseline only failed before the phase began and has no new error* became a pointer with no row. Fix: add a row, carrier `docs/meta/procedures/conducting.md#running-with-subagents`, line 248. **Fixed (F1):** row added.
- `researcher.md`, line 20: [medium] *(`--exports` on a file or directory gives a code map)* is dropped: rules file `outline-long-files` keeps only the `.ts` clause, and no row names it. Fix: add a row, carrier `--help of scripts/outline` (its usage line lists `--exports`), or keep the clause under *Research tools*. **Fixed (F1):** the help's usage line names `--exports` but not what it gives, so the clause stays in the draft under *Research tools*; the row says so.
- `researcher.md`, line 19: [low] *prints each heading's summary with its `form` and `family` lines* is not in rules file `agent-summaries`, and the row does not say so. Fix: note the clause in the row as `deleted:`, or add it to the rule's text. **Fixed (F1):** the row notes the clause as deleted.
- `researcher.md`, table: [low] the table has no `# Removed from` title, unlike the other nine. Fix: add the title line. **Fixed (F1):** title added, and to the `checkpoint-writer.md` and `style-editor.md` tables, which lacked it too.
- `worker.md`, line 15: [medium] *`npm run build`* ends with a failure footer: brief rule `npm-test-file` states the footer for `npm test` only, and rules file `failure-footer` is not given to `worker`. *(the slowest about 30 s)* is also dropped. Fix: add *and `npm run build`* to the brief rule's text, or give `failure-footer` to `worker`; mark the figure `deleted:` in the row. **Fixed (F1):** brief rule `npm-test-file` now names `npm run build`; the row marks the figure deleted.
- `worker.md`, line 16: [low] *other Markdown edits need no build* is not in brief rule `grammar-markdown`. Fix: mark the clause `deleted:` in the row, or add it to the rule. **Fixed (F1):** the row marks the clause deleted.
- `worker.md`, lines 17, 18 and 50: [low] the figures *(under a second)*, *(about 2 s)* and *(about a minute)* are dropped; the brief rules `forward-links`, `grammar-rows-prose` and `engine-diff` omit them and the rows do not say so. Fix: note *(the figure deleted)* in each row. **Fixed (F1):** each row marks its figure deleted.
- `planner.md`, line 41: [medium] *Name grammar pages one by one; list the folder `docs/grammar/` only when a unit runs a tool that rewrites pages across it* — carrier `docs/meta/procedures/queues.md#footprints`, line 145, states why the folder overlaps every plan, not the instruction. Fix: conductor edit to `docs/meta/procedures/queues.md#the-planner`, line 172 (*Beside a busy slot*), adding the instruction; or keep the sentence in the draft. **Fixed (F1):** `queues.md` *The planner* (*Beside a busy slot*) now states the instruction; the row's carrier is that line.

## Checked with no finding

- Every `brief rule` id in the tables is in `scripts/lib/brief-rules.ts`, and every `rules file` id is in `scripts/agent-rules.json` and given to that agent (probe over all ten tables).
- All ten drafts keep the frontmatter byte for byte, follow the six-part order (apart from the applier above), carry the two generated markers with nothing between them (none in `run-merger.md`), and hold no incident citation or recall-check text. `planner.md` keeps the **Revise** rule.
- The round-trip clause of `conductor.md:18` is carried by `docs/meta/procedures/conducting.md#commits`, line 291 (step 3), which states the saved log and the no-rerun rule; the missing `round-trip-log` rules-file id loses nothing.
- Every other procedure carrier's line states its rule (checked by phrase on each cited line), and every cited anchor resolves.

## Disagreements

- `conductor.md:42` described the reuse conditions as *plan-only commits since*; `--help of scripts/engine-diff.ts` now states others (clean on `HEAD` or the same inputs key, or the shared store's record). The row's carrier is right to point at the help; the old text was stale.
- Rules file `no-backlog-links` goes to `checkpoint-writer`, whose old file had no such line (a gain, as the conductor notes).

## Row counts (after F1)

| Table | Rows |
|-------|------|
| `auditor.md` | 6 |
| `checkpoint-writer.md` | 18 |
| `conductor.md` | 107 |
| `optimization-applier.md` | 54 |
| `planner.md` | 40 |
| `researcher.md` | 16 |
| `retro.md` | 14 |
| `run-merger.md` | 4 |
| `style-editor.md` | 13 |
| `worker.md` | 68 |
| **Total** | 340 |
