# Parallel proposal units, one git worktree each

**Status:** IDEA, 2026-11-30. User decisions, 2026-11-30: assume the 5-hour usage window does not bind; at most **four units per phase**, all run at once when no dependency orders them; accept every recommendation in Decided questions 1–6; plans should prefer smaller phases whose units all run in parallel (shape in sketch step 4).  
**Related:** [running with subagents](../../meta/procedures/proposals.md#running-with-subagents) (rule 9) and [commits](../../meta/procedures/proposals.md#commits); [phase executor](../../meta/procedures/full-execution.md#phase-executor); [the plan section](../../meta/procedures/proposal-plans.md#the-plan-section); [phase-executor agent](../../../.claude/agents/phase-executor.md); [verify.ts](../../../scripts/verify.ts), [build.mjs](../../../scripts/build.mjs), [test.mjs](../../../scripts/test.mjs), [lib/verify.ts](../../../scripts/lib/verify.ts), [tmp-paths.ts](../../../src/tmp-paths.ts), [guard-long-output.mjs](../../../scripts/hooks/guard-long-output.mjs); the parser's lookahead cache ([all-star-lookahead.ts](../../../src/parse/allstar/all-star-lookahead.ts)); `parser-optimization.md`.

Tooling only. Claims carry a tag: **[M]** measured in this container (4 CPUs, 16 GB, Bash cgroup limit 14.34 GB), **[C]** read in code, **[I]** inferred. Numbers are in [Measurements](#measurements).

## Problem

Rule 9 forbids running two `proposal-worker`s at once because "parallel builds clash in `dist/`". That cause is wrong: each checkout builds into its own `dist/` and `tmp/` **[M]**. The real limit is memory. One `npm run verify` peaks at 7.4–7.9 GB, and two at once hit the cgroup limit: the kernel killed one checkout's site build, and that verify reported **FAIL with 6 new errors that were not real** **[M]**. A worker would then try to fix them. So units whose files do not overlap still run one after another, and a phase takes the sum of its units' times.

## Sketch

**1. One worktree per parallel unit.** `npm run unit-worktree -- add R2` makes `tmp/worktrees/R2` on branch `unit/R2` from the phase branch's HEAD, symlinks `node_modules` and `.venv` to the main checkout, and copies `tmp/cache/` and `tmp/state/*.json` (verify baseline, round-trip and sweep saves). It takes 0.3 s and 22 MB **[M]**. `remove R2` force-removes the worktree and deletes the branch (50 ms **[M]**). The harness's `isolation: "worktree"` is unusable: it branches from the default branch, sets nothing up, and leaves `CLAUDE_PROJECT_DIR` empty **[M, earlier session]**.

**2. Cut verify's peak before adding concurrency.** Most of the peak is the four test shards **[M]**: each process rebuilds the same state: the parser's ALL(*) lookahead cache (never cleared; about 410 MB, 37% of the live heap when every test runs in one process) and about 300 MB of other indexes (gloss-inverse, CSV tables, WordNet) **[M]** ([why verify is heavy](#why-verify-is-heavy)). Inside the build, the other jobs already use the 4 CPUs, so one shard costs little time. With `build.mjs` passing `TEST_SHARDS=1` to its test job, one verify peaks at 4.84 GB in 213 s, against 7.4–7.9 GB in 165–268 s **[M]**. Two at once peak at 9.3–9.6 GB and take 274–279 s for both, with no OOM (two runs) **[M]**. A standalone `npm test` keeps 4 shards, where they do pay (101 s against 173 s) **[M]**.

**3. Workers run scoped checks; the executor runs the one full verify.** A worker's checks are `verify --changed` (the cheap whole-site lints plus `lint-ageben` on its changed pages, jobs one at a time) and `npm test -- FILE` for code it changed. Run that way, a scoped check takes 25 s at 0.78 GB alone, and six at once from six haiku workers peaked at 3.51 GB together **[M]**. The full verify (one shard, 4.84 GB) runs only in the executor, once per phase after the merge. Workers cannot run it themselves at four-wide: two full verifies plus four scoped checks reached 13.02 GB of the 14.34 GB limit **[M]**, and three queued verifies would hold a worker's Bash call past its 10-minute limit **[I]**. A one-slot lock in `build.mjs` backs this up: a second heavy run waits instead of being killed. Prototyped in `verify.ts`: the second verify printed a waiting line, then passed, and killing the holder freed the slot at once **[M]**. The holder's build jobs kept running as orphans after the kill **[M]**, so the lock belongs in `build.mjs`, which owns the jobs, and its children inherit it through an env var so the build's own `npm test` does not deadlock **[I]**.

**4. A phase is one wave of up to four units, plus an optional tail.** Every unit in the wave starts at once from the phase branch's HEAD, in its own worktree. No unit in a wave needs another's output, and no two share a file (registry files included). A unit that needs another unit's output goes in the next phase. The **tail** is at most one review unit that must read the merged wave (the style gate, an audit). It runs after the merge in the main checkout, as units run today, so a review never fills a phase alone. Plans prefer more, smaller phases over ordering inside one: a wave of four costs the executor about 16 turns plus about 4 for the merge and gate **[I]**, half today's 40-turn phase, and in a full run the runner starts each phase at no cost to the user. The registry list grows: the round-trip ratchet (`src/round-trip/round-trip-ratchet.json`, whose `ok` line nearly every example-adding unit raises **[I]**) and every cheat sheet page; the executor regenerates both after the merge.

**5. Commit in the worktree, merge on the phase branch, then one join verify.** Measured end to end with two units, each changing one grammar page and one `closed-words.csv` row whose cheat-sheet rows sit next to each other: each unit's check rewrote the generated block; cherry-picking the hand commits onto a third worktree applied cleanly; cherry-picking the generated commits conflicted; one `cheat-sheet-blocks --write` after the merge produced both rows, and the join verify passed **[M]**. So:

- as each worker reports, the executor stages only the unit's **May edit** files in its worktree and commits there (`git -C <wt> add …`, `git -C <wt> commit`); generated output stays uncommitted and dies with the worktree
- it cherry-picks `unit/<ID>` onto the phase branch (worktree commits are visible to every checkout at once, no fetch **[M]**); disjoint files make the order free
- after the last merge: `cheat-sheet-blocks --write` committed alone (fence rule), then registry edits, then `round-trip --lower`, then **one full verify** on the phase branch. Two green units can still break together (a renamed id one links to, a corpus count) **[I]**, and the scoped checks miss the whole-corpus checks, so this verify is the phase's real gate.
- a failure there goes to its owner: a lint key names a file, and each file belongs to one unit's **May edit** list. A failing test with no file goes to bisection, verifying the merge with half the units, about two extra verifies for four units **[I]**.

**6. The orchestrator stays in the main checkout.** A bare `cd` into a worktree in the orchestrator's session switched the session's working directory to that worktree, three times out of three **[M]**. The orchestrator uses `git -C <wt>` and `( cd <wt> && … )`. A worker's Bash does not keep `cd` between calls **[M, earlier session]**, so a brief names the worktree's absolute path and requires `cd <wt> && ` on every command and `<wt>/` on every Read, Edit and Write path. Haiku workers kept to that: one for 11 of 11 calls, then six at once for 5 calls each, and the main checkout stayed clean **[M, short runs]**.

**7. Small fixes the worktrees need.** Each was prototyped in a worktree and passed **[M]** unless tagged.

- Long-output hook: guard a path by its own checkout (nearest ancestor with `.git`), not by `$CLAUDE_PROJECT_DIR`; strip a subshell's parentheses before reading its words. Both versions of the hook let `(cd wt && cat long.md)` through.
- Verify keys: replace `REPO_ROOT` (and its `file://` form) with a token before keying. A crash trace gives 3 of its 5 keys with the absolute path, so a baseline copied between checkouts shows them as new.
- Caches: eslint's and `tsc-vitepress`'s caches move from `node_modules/.cache/` to `tmp/cache/`. Three concurrent runs on the shared caches showed no cache error **[M]**; the move is hygiene, since the shared tsc build info flips between checkouts **[I]**.
- `.gitignore`: `node_modules` and `.venv` without the trailing slash; as symlinks they show as untracked in every worktree.
- `src/tmp-paths.ts`: a `worktrees` tier ("unit worktrees; removed by `unit-worktree remove`; never cleaned automatically").
- `verify.ts`: fail when `process.env.npm_config_fast` is set. `npm run verify --fast` (no `--`) silently runs the full verify **[M]**.

## Decided questions

All six recommendations were accepted on 2026-11-30; the reasoning stays for whoever plans this.

1. **Who runs the full verify?** (a) each worker, with the slot lock queueing them; (b) the executor, once per phase after the merge, with workers on scoped checks; (c) the executor grants the verify right to one worker at a time. (a) does not fit four-wide: the queue at the phase's end runs four verifies of about 4.7 minutes each under load, past a Bash call's 10-minute limit for the last worker **[I]**, and two at once plus scoped checks leave no memory margin **[M]**. (c) goes stale: a grant made to one worker still stands when the next one starts, and the executor cannot take it back from a running subagent. (b) costs a round trip when the join verify fails (rule 14), but runs one full verify per phase instead of one per unit. **Decided:** (b), with the one-slot lock as a backstop for anything outside the plan (a user's build, a misread brief). Medium-high confidence; how often the scoped check misses a failure the join verify then finds is not measured.
2. **One test shard in the build, or two?** Two shards: 6.03 GB, 188 s alone (one run) **[M]**; two at once would peak near 12 GB **[I]**, too close to 14.3 with agents running. **Decided:** one, high confidence on memory, medium on time (one-shard and four-shard wall times overlap within the noise of two runs each).
3. **Where do worktrees live?** `tmp/worktrees/` (ignored, inside the folder the Claude app can open), `.claude/worktrees/` (the harness's; `.claude/` is orchestrator-only and not ignored), or a sibling folder outside the project (the app can't open it). **Decided:** `tmp/worktrees/`, high confidence.
4. **Guard the orchestrator's `cd`?** A PreToolUse rule could refuse a bare `cd tmp/worktrees/…` outside parentheses in the main session (no `agent_type`). It caught nothing in workers' calls, only mine. **Decided:** add it, medium confidence; it is cheap and the slip was common.
5. **Shrink the parser cache itself?** Processes cannot share one parser: each Node process and each worker thread has its own heap. Dropping the parser every N sentences bounds the heap but not RSS, and is slow (every 25 sentences: 32.5 s against 4.7 s, RSS 708 MB against 560) **[M]**. Parsing only a changed page's sentences halves a process's memory, not more, because the cache is front-loaded (100 sentences: 310–340 MB RSS; all 1,480: 560) **[M]**. A parse-result cache on disk, keyed by text and a hash of the parser and data, would skip unchanged sentences across runs, but a stale key would hide failures, and every parser unit invalidates all of it. **Decided:** leave the cache as is; one shard already removes the duplication. Medium confidence.
6. **What goes in the scoped check?** The prototype ran tsc, md balance, sidebar, forward links, anchors, prose style, agent summaries, cheat sheets (check mode), JSON format, cheat-sheet blocks (check mode), page readers, and `lint-ageben` on the changed pages: 13 s at 1.71 GB with jobs at once, 25 s at 0.78 GB one at a time **[M]**. It leaves out the site build (2.7 GB), `lint-game`, flashcards, eslint, the full test suite, and every whole-corpus check (learning order, word banks against `core`, level reviews, the ratchet, the round trip). Code units add `npm test -- FILE` for the test files beside the code they changed (a heavy test file alone: 635–851 MB **[M]**). **Decided:** jobs one at a time, so four workers' checks never compete with the executor's verify; medium-high confidence.

## Edits when planned

- **`proposals.md` rule 9** becomes: *Run each phase as one wave.* A phase holds up to four units that all start at once, each in its own worktree (`npm run unit-worktree -- add <ID>`), plus at most one tail review unit that runs after the merge in the main checkout. Units in a wave share no file and need none of each other's output; registry files (the sidebar, redirects, the allowlist, level reviews, cheat sheets, the lexicon `core` column, the round-trip ratchet, `AGENTS.md`) count as shared. A unit that needs another's output goes in a later phase; the orchestrator never reorders or splits a wave itself. A brief gives the worktree's absolute path and requires `cd <wt> && ` on every Bash command and `<wt>/` on every file path. The orchestrator never `cd`s into a worktree; it uses `git -C <wt>` or a subshell.
- **`proposals.md` rule 5**: workers run `npm run verify -- --changed` (and `npm test -- FILE` for code), never the full verify. The orchestrator saves the baseline at the phase's start and runs the one full verify after the merge; `unit-worktree add` copies the baseline in for the scoped checks.
- **`proposals.md` rule 11**: *Run verify once per unit* becomes *once per phase, after the merge*; a failure goes back to the unit that owns the file (rule 14), or to bisection when no file is named.
- **`proposals.md` § Commits**, new bullets: commit each unit in its worktree, staging only its **May edit** files; cherry-pick its branch onto the phase branch; never commit generated output from a worktree. After the last merge: `cheat-sheet-blocks --write` alone, then registry edits, then `round-trip --lower`, then the tail unit, then the full verify; then `unit-worktree remove` each.
- **`full-execution.md`**, *One `proposal-worker` at a time* becomes *One wave*: it starts every wave unit at once, ends its turn, and handles each completion notice as it comes (commit in the worktree, cherry-pick). After the last merge it regenerates, applies registry edits, runs the tail unit, then the full verify.
- **`.claude/agents/phase-executor.md`**, Workers: the same change, plus the worktree rules (paths, `git -C`, no `cd`, commit in the worktree, cherry-pick, the one full verify after the merge).
- **`proposal-plans.md`** § Phases: *Prefer more, shorter phases* gains the wave shape: up to four units that all run at once, plus an optional tail review; a dependency between units is a phase cut, never an order inside a phase. *Never leave a phase holding a single subagent unit* gains the exception that a tail review rides with the wave before it. The 40-turn sizing and *eight to ten small units* become about 20 turns and four units **[I]**. § The plan section: each phase lists its wave units and its tail, and says why the wave's units share no file and need none of each other's output. § Where the tokens go: *Parallel subagents save time, not tokens* stays true; more phases add one executor cold start each (about 25k tokens).
- **Code:** `scripts/unit-worktree.ts` (`add`, `remove`, `list`), with `npm run unit-worktree`; `verify --changed`; the one-slot lock in `build.mjs` and a full-run `test.mjs`; `TEST_SHARDS` read in `test.mjs` and set to 1 by `build.mjs`; the hook, key, cache, `.gitignore`, tier and `npm_config_fast` fixes from sketch step 7, each with a test.

**Concurrency for this container:** four workers at once, one full verify at a time. Measured: one verify plus four scoped checks starting together peaked at 11.35 GB of 14.34 **[M]**.

## Measurements

All on 2026-11-30, commit `0b530ae`, clean baseline (0 error keys). Memory is the Bash cgroup's peak RSS (`memory.stat` total_rss, sampled each second; `max_usage_in_bytes` also counts page cache). Wall times of identical runs varied by up to 30%.

| Run | Wall | Peak RSS | Result |
|-----|------|----------|--------|
| verify, main checkout, first run (cold caches) | 268 s | 7.90 GB | pass |
| verify `--fast`, worktree | 115 s, later 60 s warm | 3.33 GB | pass |
| verify, worktree, 4 shards | 216 s, 165 s | 7.37 GB, 7.82 GB (tree) | pass |
| verify, worktree, 2 shards | 188 s | 6.03 GB | pass |
| verify, worktree, 1 shard | 213 s | 4.84 GB | pass |
| two verifies at once, 4 shards | 267 s | 13.84 GB (limit) | **OOM**: site build killed, false FAIL with 6 new keys |
| two verifies at once, 1 shard (two runs) | 279 s, 274 s | 9.30 GB, 9.56 GB | both pass |
| three verifies at once, 1 shard | 372 s | 13.52 GB (usage at the limit) | all pass, 0.8 GB to spare |
| `npm test` alone, 4 shards / 1 shard | 101 s / 173 s | 4.22 / 2.54 GB | pass |
| scoped check, jobs at once / one at a time | 13 s / 25 s | 1.71 / 0.78 GB | pass |
| 1 verify + 4 scoped checks (jobs at once) starting at its 50 s mark | 284 s (scoped 41–54 s) | 11.35 GB | all pass |
| 2 verifies + 4 scoped checks | 312 s | 13.02 GB (usage at the limit) | all pass, no margin |
| 6 haiku workers at once, each a scoped check (one at a time) in its own worktree | 38–40 s | 3.51 GB (usage) | all pass, all stayed in their worktrees |

### Why verify is heavy

`build.mjs` starts every job at once. At the 7.82 GB peak (66 s into a 4-shard verify) the tree held: four test shards 4.94 GB, the site build (`docs:publish`) 1.84 GB, `lint-ageben-docs` 0.81 GB. Peaks per job over the run: site build 2.66 GB; shards 1.27–1.56 GB each; `lint-ageben-docs` 0.92; `lint-game` 0.78; `flashcards` 0.76; every other job under 0.55, and the ~20 small lints finish within 36 s **[M]**.

Importing the whole `src/` graph costs about 60 MB **[M]**, so the shards' size is runtime state. Run alone, 22 of 174 test files peak at 635–851 MB each (interpreter, parser, game, round-trip), with a common floor near 630 MB **[M]**. A sampling heap profile of one of them (`equal.test.ts`) puts about 290 of 359 MB live at exit in the ALL(*) lookahead (`closure`, `addDFAState`, `computeLookaheadTarget`) **[M]**: a DFA cache per grammar decision, filled as new sentence shapes are parsed and never cleared **[C]**. Each process that parses the doc corpus builds its own copy: four shards hold 4.9 GB together, all tests in one process 2.3–2.5 GB **[M]**. Over the whole suite in one process, the lookahead cache is about 410 of 1,114 MB live at exit; the rest is mostly V8 internals (121), CSV tables (92), the gloss-inverse root index (91) and the English helper's WordNet data (86) **[M]**.

### Parser cache probes

All 1,480 unique doc examples parsed in one process: cold 4.7 s, warm 0.9 s; heap 21 → 174 MB after 250 sentences, 311 MB after all **[M]**. The round-trip `corpus()` holds about 26 MB once the parser is dropped **[M]**. `lint-ageben` on one or two pages: 2 s, 330 MB; on all pages: 34 s, 857 MB **[M]**. The site build imports the parser too (`config.ts`, `llm-context.data.ts`) **[C]**.

### Other findings

- Worktree builds write their own `dist/` and `tmp/` (`tmpPath()` finds the repo root from its own file) **[M]**. `pad-exercise-spoiler-blanks` uses `process.cwd()`, which `build.mjs` sets to the checkout **[C]**.
- Tracked files a unit's verify wrote: only the cheat sheet holding the changed rows (`cheat-sheet-blocks --write`) **[M]**. On a clean tree it wrote nothing.
- A baseline copied into a worktree at the same commit gave 0 new in every run **[M]**.
- `.git/info/exclude` (shared by all worktrees) also hides the symlinks **[M]**; the `.gitignore` change covers fresh clones too.
- Six concurrent subagents grew this session's Claude process from 352 to 391 MB. That process sits outside the Bash cgroup; a `claude -p` executor started from Bash would sit inside it **[M]** / **[I]**.
- `scripts/lint-cheat-sheet-print.ts` picks its port with a check-then-bind race **[C, earlier session]**; it is not a build job, so it only matters if two run at once.
