# Full check

**Status:** READY, 2026-12-25. Written at the user's request of that day, for the exhaustive tests that take too long for a build; the user settled its scope then: the checks nothing runs today, the checks that leave the build and the merge gate, and the word test made faster where it is.
**Standing:** stories 6
**Parallel:** yes
**Related:** the [truth check](../../meta/solver.md#truth-check) and the [laws](../../meta/solver.md#laws), [claims](../../meta/grammar-tables.md#claims-words), [one tree per sentence](../../meta/procedures/read-ageben.md#grammar-check), the [forms drill](../../meta/forms-drill.md#forms-drill), the variants' round trip in [realizer.md](../../meta/realizer.md), [test caches](../../meta/test-caches.md), [hygiene checks](../../meta/hygiene-checks.md), [standing epics](../../meta/procedures/standing-epics.md)
**Design authority:** none (a story puts an engine back to what a page or a row already says; a reading no page settles goes to the user)

## Charter
<a id="charter"></a>

Run every check that is too slow for a build, all together and now and then, and fix what it finds. A build tests a change; these checks test the whole language against the whole engine, and most changes leave their answers alone. Until this epic, some of them ran only when someone remembered, and others ran on every build whose inputs moved.

A finding here is a real fault: a wrong answer, a sentence with two trees, a printed sheet that breaks, a cache that skipped a check it should have run. That is what sets it apart from `hygiene.md`, whose findings block nothing.

**A check belongs here** when all three hold:

- it asks about the whole corpus or every combination, so its cost does not shrink with the change;
- a smaller check of the same thing stays in the build, `npm test` or a story's own Definition of Done, unless nothing smaller would mean anything;
- a fault found days later is still cheap to fix, since the check names the case that fails.

**Not here:**

- **The word test.** It is the check that a new example's words all count, so it stays a build job.
- **Lints, `grammar rows` and the site build.** What they find is most often the edit just made.
- **The claims jobs.** They keep their passes, so an edit runs only the claims it reaches. `prose-claims.md#time` owns their time.
- **Paid checks,** such as the fresh-reader test and the English helper's eval: the user starts each.
- **`english-helper-recall`,** which `recall-check-in-runs.md` places, and `record-git -- --all --check`, which `npm run release` runs.

## The command
<a id="command"></a>

`npm run full-check` runs the checks one after another and carries on past one that fails.

| Check | Runs | What stays in a build or a story |
|---|---|---|
| `truth-check` | `npm run truth-check -- --full` | the default run, in a story that changes the solver; one question a rule in `npm test` |
| `solver-laws` | `npm run solver-laws` | a dozen cases of each law in `npm test`; a story that changes the solver may still run it all |
| `claims-every-word` | `npm run claims -- --every-word` | the build's claims jobs, one word of each kind |
| `grammar-check` | `npm run grammar-check` | its quick part in `npm test`; a story that changes the sentence grammar runs it all |
| `cheat-sheet-print` | `npm run lint:cheat-sheet-print` | a story that changes a sheet's layout runs it |
| `no-cache-build` | the build and `npm test`, with neither cache | the same jobs, less those whose inputs did not change |
| `read-records` | each test's and each build job's record of the files it reads, made again and compared | the record of a test or job a change edits |
| `forms-drill` | `npm run forms -- --drill --compare` | the sample in `src/forms/drill.test.ts` (from `full-check-drill`) |
| `round-trip-variants` | `npm run round-trip -- --variants --check` | the doc examples' round trip in `npm test` (from `full-check-variants`) |
| `goal-slices`, `word-diff` | every goal and every reversed choice of the two test files | a few of each in `npm test` (from `full-check-tests`) |

- **What it writes:** a line for each check with its verdict and its time, and every failure, one line each, in `tmp/logs/full-check.txt` and `tmp/logs/full-check.json`.
- **Not run is not passed.** A check that crashed, or that gave up for lack of memory, says so and counts as neither.
- **The passes** are a file in git, `scripts/lib/full-check-passes.json`: for each check, the commit of `main` it last passed on, and the date. Only a run on a tree whose code is that commit's writes it.
- **Which merge broke it.** `npm run full-check -- --blame CHECK` takes the failing cases of the last run and tries them on the merges since that check's last pass, halving the range each time, in a worktree of its own. Only the failing cases run again, where the check has a way to name cases.
- **Beside other work.** The solver's checks take no heavy-build slot, as today: one of them runs for most of an hour, and holding the slot would stop every other story's verify. Each check first waits for the free memory a heavy run needs.

## What moves here
<a id="moves"></a>

Each check that leaves the build or the merge gate leaves a smaller one behind, named in the table above. The price is that a fault it would have stopped can sit on `main` until the next full pass. So the moves wait for `full-check-age`, which shows how old the last full pass is wherever a refill can be started, and warns at a release.

The times of 2026-12-25, on a busy machine: `round-trip variants` 96 s with nothing kept, `src/knowledge/slice.test.ts` 19 s and `src/forms/word-diff.test.ts` 12 s of `npm test`'s 419 test-seconds, and the full drill about 4 minutes at a merge that changes the spelling boundary.

## The word test
<a id="word-test"></a>

The word test stays in the build and is made faster there. A sixth of its sentences, timed in one process on 2026-12-25 and scaled up: 2,679 sentences give about 79,000 changed ones. Setting up takes about 15 s, nearly all of it parsing the doc examples; parsing the changed sentences about 52 s, though the parser rejects some 60% of them; and translating the rest about 11 s. It never solves. Starting from the saved lookahead cache made next to no difference. So the work is split among processes, as the truth check splits its own.

## Kinds
<a id="kinds"></a>

Every kind is `review`: most fixes change what an engine answers, which is on the always-review list.

| Kind | Tier | Effort | Rules |
|------|------|--------|-------|
| `fault` | review | high | an engine that differs from what a page or a row says, the sentence quoted; one cause a story, however many cases it has; a test of one of its cases in the engine's own test file; `npm run engine-diff -- --diff` changes only what the story names; the check passes on the failing cases |
| `question` | review | xhigh | a failure whose right answer no page settles; the story gives the cases, the options with the effect of each on a learner, and a recommendation, under **Open decisions**; it is then settled on the row, per [settling a difference](../../meta/grammar-tables.md#settling) |
| `baseline` | review | medium | a stored count, mark or baseline that moved because of a change someone meant to make; the story names the merge and the words of its story that say so, then writes the file with the check's own command |
| `cache` | review | high | a build or test cache that skipped a check whose inputs had changed, or a record that misses a file; the story fixes the key or the scan, not only the record, and adds a test of the input it missed |
| `check` | review | high | a check added to the command, moved into it, or made faster, with what stays behind in the build |
| `other` | review | by its hardest item | anything else: a check that fails by luck or crashes, a page break in a printed sheet |

**Always review:** a change to any output, the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/runner-launch.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

A story's proof commands are its Definition of Done: its phase owner runs each before it reports `DONE`. A `fault` or `question` story under `src/` runs `npm run engine-diff -- --diff`, `npm run round-trip -- --check` and `npm test`.

## Stories
<a id="stories"></a>

The stories that build the command and make the moves. A refill's stories are not listed here.

| Story | Part | After | Priority |
|-------|------|-------|----------|
| `full-check-command` | `#command`: the command, its first seven checks, the passes and `--blame` | none | 1 |
| `full-check-age` | `#moves`: how old the last full pass is, in the status, the runner UI, refinement and a release | `full-check-command` | 2 |
| `full-check-word-test` | `#word-test`: the word test split among processes | none | 3 |
| `full-check-variants` | `#moves`: the variants' round trip | `full-check-age` | 4 |
| `full-check-tests` | `#moves`: the goal slices and the word grammar's reversed choices | `full-check-age` | 5 |
| `full-check-drill` | `#moves`: the full forms drill, out of the merge gate | `full-check-age` | 6 |

## Turned down
<a id="turned-down"></a>

## Refill
<a id="refill"></a>

**Effort:** high

Full-check refill `{story}` runs `npm run full-check`, finds the cause of each failure, and writes at most **Standing:**'s `stories` stories of this epic. It needs the command, so none is written before `full-check-command` has landed.

Terms are the backlog's (`docs/meta/procedures/backlog.md`, `docs/meta/procedures/standing-epics.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Procedure: `backlog#stories` and `backlog#commands-and-checks`.

### The run

1. In the run worktree, before any commit, start `npm run full-check` in the background. It takes hours, so wait for its notice and never poll it.
2. Run a check that did not run once more, alone, with `--check NAME`. One that does not run the second time is a finding of the kind `other`.
3. Read `tmp/logs/full-check.json`. Read `full-check.md#kinds` and `full-check.md#turned-down`, and the open stories of every epic (`npm run -s backlog -- graph`). Drop a failure an open story already holds, and one a line under *Turned down* names.
4. For each check with failures left, run `npm run full-check -- --blame NAME`, one check at a time, and read the story of the merge it names.

### The stories

1. **Group by cause, not by check.** Failures that one merge brought in, or that one rule explains, are one story, even where two checks found them. Read the page section and the row of one case of each group before you name its kind.
2. **Rank** the stories: `fault`, then `cache`, `question`, `other` and `baseline`. Write at most **Standing:**'s `stories`; the cap is a ceiling, not a target. A cause left out is found again by the next run, so list it under *Left*.
3. **Write** each with `npm run backlog -- new <id> --epic full-check.md --kind K --audit review --areas A,B --effort E`, with `--cloud` or `--no-cloud` by the [`cloud` field](../../meta/procedures/backlog.md#frontmatter-fields)'s rule, after checking the id is free in `docs/backlog/stories/` and `docs/backlog/done/`. Never pass `--priority`. The body holds: one sentence on what is wrong; **Cases:** the shortest failing case with its command and its wrong output, the count of the rest, and up to five more; **Since:** the merge `--blame` named, or that the case is older than the check's last pass; **What the page says:** the sentence, quoted, with its anchor; and a `## Definition of Done` of proof commands as `- ` bullets, the check's run on the failing cases among them.
4. Write the passes with `npm run full-check -- --save-passes`, which records the checks that passed and leaves the others as they were.
5. Write `docs/plans/run-state/{story}/S.md`: `## Run`, each check with its verdict and time; `## Written`, a `### <story id>` per story with its cases; and `## Left`, each cause left out, with its reason. Write `None.` under an empty section.
6. Run `npm test -- scripts/backlog.test.ts`, then `npm run verify -- --changed`, and commit the stories, the passes and `S.md` as `{story} S: write N stories`.

A run with no failure writes no story: it saves the passes, and it is done.

The refill fixes nothing itself: it writes stories, the passes and its run-state file, and probes in `tmp/scratch/`. It edits nothing else under `src/`, `scripts/`, `data/`, `docs/grammar/` or `docs/meta/`, nor `AGENTS.md`, `.claude/` or this epic, and never links to a file under `docs/backlog/` or `docs/plans/`: it names it by filename in backticks. The owner's final report ends with the line `refill: written N, checks passed N of N`, and names each `question` story.

### Definition of Done

- `docs/plans/run-state/{story}/S.md` gives each check of the command a verdict, and every failure is under *Written* or *Left*.
- The refill wrote at most **Standing:**'s `stories` stories, each with one cause, a kind of `## Kinds`, a failing case with its command, and a `## Definition of Done` of proof commands.
- Every story the refill wrote has `priority: null` and `audit: "review"`.
- `scripts/lib/full-check-passes.json` names this run's commit of `main` for each check that passed, and is unchanged for each that did not.
- `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit.

## Open decisions

None.
