# Parallel proposal units, one git worktree each

**Status:** IDEA, 2026-11-30.  
**Related:** [running with subagents](../../meta/procedures/proposals.md#running-with-subagents) (rule 9) and [commits](../../meta/procedures/proposals.md#commits); [phase executor](../../meta/procedures/full-execution.md#phase-executor); [the plan section](../../meta/procedures/proposal-plans.md#the-plan-section); [phase-executor agent](../../../.claude/agents/phase-executor.md); [verify.ts](../../../scripts/verify.ts), [build.mjs](../../../scripts/build.mjs), [test.mjs](../../../scripts/test.mjs), [lib/verify.ts](../../../scripts/lib/verify.ts), [tmp-paths.ts](../../../src/tmp-paths.ts), [guard-long-output.mjs](../../../scripts/hooks/guard-long-output.mjs); the parser's lookahead cache ([all-star-lookahead.ts](../../../src/parse/allstar/all-star-lookahead.ts)); `parser-optimization.md`.

Tooling only. Claims carry a tag: **[M]** measured in this container (4 CPUs, 16 GB, Bash cgroup limit 14.34 GB), **[C]** read in code, **[I]** inferred. Numbers are in [Measurements](#measurements).

## Problem

Rule 9 forbids running two `proposal-worker`s at once because "parallel builds clash in `dist/`". That cause is wrong: each checkout builds into its own `dist/` and `tmp/` **[M]**. The real limit is memory. One `npm run verify` peaks at 7.4–7.9 GB, and two at once hit the cgroup limit: the kernel killed one checkout's site build, and that verify reported **FAIL with 6 new errors that were not real** **[M]**. A worker would then try to fix them. So units whose files do not overlap still run one after another, and a phase takes the sum of its units' times.

## Sketch

**1. One worktree per parallel unit.** `npm run unit-worktree -- add R2` makes `tmp/worktrees/R2` on branch `unit/R2` from the phase branch's HEAD, symlinks `node_modules` and `.venv` to the main checkout, and copies `tmp/cache/` and `tmp/state/*.json` (verify baseline, round-trip and sweep saves). It takes 0.3 s and 22 MB **[M]**. `remove R2` force-removes the worktree and deletes the branch (50 ms **[M]**). The harness's `isolation: "worktree"` is unusable: it branches from the default branch, sets nothing up, and leaves `CLAUDE_PROJECT_DIR` empty **[M, earlier session]**.

**2. Cut verify's peak before adding concurrency.** Most of the peak is the four test shards **[M]**: each process rebuilds the same state: the parser's ALL(*) lookahead cache (never cleared; about 410 MB, 37% of the live heap when every test runs in one process) and about 300 MB of other indexes (gloss-inverse, CSV tables, WordNet) **[M]** ([why verify is heavy](#why-verify-is-heavy)). Inside the build, the other jobs already use the 4 CPUs, so one shard costs little time. With `build.mjs` passing `TEST_SHARDS=1` to its test job, one verify peaks at 4.84 GB in 213 s, against 7.4–7.9 GB in 165–268 s **[M]**. Two at once peak at 9.3–9.6 GB and take 274–279 s for both, with no OOM (two runs) **[M]**. A standalone `npm test` keeps 4 shards, where they do pay (101 s against 173 s) **[M]**.

**3. A memory slot lock in `build.mjs`.** Every heavy run (the build, and a full `npm test` outside a build) takes one of N slots, `flock` files in the git common directory, so all worktrees and the main checkout share them. N comes from the memory limit: `max(1, floor((limit − 3 GB) / 5 GB))`, which is 2 here **[I]**. A run that finds no free slot prints one waiting line and polls. Measured with a one-slot prototype in `verify.ts`: the second verify printed the line, waited, then passed; killing the holder freed the slot at once **[M]**. But the holder's build jobs kept running as orphans after the kill **[M]**, so the lock belongs in the process that owns the jobs (`build.mjs`), and children inherit it through an env var so the build's own `npm test` does not deadlock **[I]**.

**4. Plans declare parallel groups; at most two units per group.** The orchestrator never decides on its own that units may run together. A group's units have disjoint **May edit** lists and touch no registry file. The registry list grows: the round-trip ratchet (`src/round-trip/round-trip-ratchet.json`, whose `ok` line nearly every example-adding unit raises **[I]**) and every cheat sheet page.

**5. Commit in the worktree, merge on the phase branch, then one join gate.** Measured end to end with two units, each changing one grammar page and one `closed-words.csv` row whose cheat-sheet rows sit next to each other: each unit's verify rewrote the generated block; cherry-picking the hand commits onto a third worktree applied cleanly; cherry-picking the generated commits conflicted; one `cheat-sheet-blocks --write` after the merge produced both rows, and the join verify passed **[M]**. So:

- the orchestrator stages only the unit's **May edit** files in the worktree (`git -C <wt> add …`, `git -C <wt> commit`); generated output stays uncommitted and dies with the worktree
- it cherry-picks `unit/R2` onto the phase branch in plan order (worktree commits are visible to every checkout at once, no fetch **[M]**)
- after the group: `cheat-sheet-blocks --write` committed alone (fence rule), then registry edits, then `round-trip --lower`, then **one join verify** on the phase branch. Two green units can still break together (a renamed id one links to, a corpus count) **[I]**, so the join gate is not optional.

**6. The orchestrator stays in the main checkout.** A bare `cd` into a worktree in the orchestrator's session switched the session's working directory to that worktree, three times out of three **[M]**. The orchestrator uses `git -C <wt>` and `( cd <wt> && … )`. A worker's Bash does not keep `cd` between calls **[M, earlier session]**, so a brief names the worktree's absolute path and requires `cd <wt> && ` on every command and `<wt>/` on every Read, Edit and Write path. A haiku worker kept to that for 11 of 11 calls, and the main checkout stayed clean **[M, one short run]**.

**7. Small fixes the worktrees need.** Each was prototyped in a worktree and passed **[M]** unless tagged.

- Long-output hook: guard a path by its own checkout (nearest ancestor with `.git`), not by `$CLAUDE_PROJECT_DIR`; strip a subshell's parentheses before reading its words. Both versions of the hook let `(cd wt && cat long.md)` through.
- Verify keys: replace `REPO_ROOT` (and its `file://` form) with a token before keying. A crash trace gives 3 of its 5 keys with the absolute path, so a baseline copied between checkouts shows them as new.
- Caches: eslint's and `tsc-vitepress`'s caches move from `node_modules/.cache/` to `tmp/cache/`. Three concurrent runs on the shared caches showed no cache error **[M]**; the move is hygiene, since the shared tsc build info flips between checkouts **[I]**.
- `.gitignore`: `node_modules` and `.venv` without the trailing slash; as symlinks they show as untracked in every worktree.
- `src/tmp-paths.ts`: a `worktrees` tier ("unit worktrees; removed by `unit-worktree remove`; never cleaned automatically").
- `verify.ts`: fail when `process.env.npm_config_fast` is set. `npm run verify --fast` (no `--`) silently runs the full verify **[M]**.

## Open questions

1. **How is concurrency held to the cap?** (a) the slot lock alone; (b) the executor owns heavy checks: workers run only targeted checks (`npm test -- FILE`, single lints, `parse.mjs`) and the executor runs each unit's verify itself, one at a time; (c) the executor grants the verify right to one worker at a time, the rest leave it to the executor; (d) policy (cap 2) plus the lock as a backstop. (b) needs no code and makes waits visible, but every failure then costs executor turns and a round trip back to the worker (rule 14), and a worker hands over work it never checked. (c) goes stale: a grant made to the only running worker still stands when a second one starts, and the executor cannot take it back from a running subagent. Both rely on agents following a brief, and the failure they leave (a killed job read as real errors) is costly. With one-shard verify and a cap of 2, two verifies fit, so under (d) a worker never waits unless something outside the plan (the orchestrator's own gate, a user's build) is also running; the lock catches exactly those cases. **Recommendation:** (d), medium-high confidence. Fall back to (b) only if the one-shard change is rejected, since two 4-shard verifies do not fit.
2. **One test shard in the build, or two?** Two shards: 6.03 GB, 188 s alone (one run) **[M]**; two at once would peak near 12 GB **[I]**, too close to 14.3 with agents running. **Recommendation:** one, high confidence on memory, medium on time (one-shard and four-shard wall times overlap within the noise of two runs each).
3. **Where do worktrees live?** `tmp/worktrees/` (ignored, inside the folder the Claude app can open), `.claude/worktrees/` (the harness's; `.claude/` is orchestrator-only and not ignored), or a sibling folder outside the project (the app can't open it). **Recommendation:** `tmp/worktrees/`, high confidence.
4. **Guard the orchestrator's `cd`?** A PreToolUse rule could refuse a bare `cd tmp/worktrees/…` outside parentheses in the main session (no `agent_type`). It caught nothing in workers' calls, only mine. **Recommendation:** add it, medium confidence; it is cheap and the slip was common.
5. **Shrink the parser cache itself?** Processes cannot share one parser: each Node process and each worker thread has its own heap. Dropping the parser every N sentences bounds the heap but not RSS, and is slow (every 25 sentences: 32.5 s against 4.7 s, RSS 708 MB against 560) **[M]**. Parsing only a changed page's sentences halves a process's memory, not more, because the cache is front-loaded (100 sentences: 310–340 MB RSS; all 1,480: 560) **[M]**. A parse-result cache on disk, keyed by text and a hash of the parser and data, would skip unchanged sentences across runs, but a stale key would hide failures, and every parser unit invalidates all of it. **Recommendation:** leave the cache as is; one shard already removes the duplication. Medium confidence.
6. **Scoped checks inside a unit?** `verify --changed`: the cheap whole-site lints plus `lint-ageben` on the changed pages and `npm test -- FILE` for changed code, no site build. A prototype took 13 s at 1.71 GB peak, against 60–115 s and 3.3 GB for `--fast` (which still runs the site build) **[M]**. It cannot run the whole-corpus checks (learning order, word banks against `core`, level reviews, the ratchet, round-trip, anchors into a renamed id), so it never replaces the unit's last verify or the join gate. **Recommendation:** add it, as the check inside an item, replacing `--fast`; keep a full verify as each unit's last check. Medium-high confidence: it cuts how often workers need a slot, and a failure it misses still surfaces in the same worker's final verify.

## Edits when planned

- **`proposals.md` rule 9** becomes: *Run in sequence when files are shared.* Registry files (the sidebar, redirects, the allowlist, level reviews, cheat sheets, the lexicon `core` column, the round-trip ratchet, `AGENTS.md`) take one writer at a time, on the phase branch, after merges. Units run in parallel only as a **parallel group** the plan declares: disjoint **May edit** lists, no registry file, at most two units. Each runs in its own worktree (`npm run unit-worktree -- add <ID>`); its brief gives the worktree's absolute path and requires `cd <wt> && ` on every Bash command and `<wt>/` on every file path. The orchestrator never `cd`s into a worktree; it uses `git -C <wt>` or a subshell. The build holds a memory slot, so a verify started beyond the container's limit waits instead of being killed.
- **`proposals.md` § Commits**, new bullets: for a worktree unit, stage only its **May edit** files in the worktree and commit there; cherry-pick the unit's branch onto the phase branch in plan order; never commit generated output from a worktree. After the last unit of a group: `cheat-sheet-blocks --write` alone, then registry edits, then `round-trip --lower`, then one join verify; then `unit-worktree remove` each.
- **`proposals.md` rule 5**: a worktree verify compares against the phase baseline that `unit-worktree add` copies in; do not save a baseline inside a worktree.
- **`full-execution.md`**, *One `proposal-worker` at a time* becomes *Parallel groups only*: it runs the plan's parallel groups as above and never forms one itself; after launching a group it ends its turn and waits for each completion notice.
- **`.claude/agents/phase-executor.md`**, Workers: the same change, plus the worktree rules (paths, `git -C`, no `cd`, commit in the worktree, cherry-pick, join verify).
- **`proposal-plans.md` § The plan section**, new bullet: parallel groups, each listing its units and the reason their files are disjoint; the plan's commit count includes the group's generated-output commit. § Phases: a group counts as its units' turns plus about four for the merge and join gate **[I]**.
- **Code:** `scripts/unit-worktree.ts` (`add`, `remove`, `list`), with `npm run unit-worktree`; slot lock in `build.mjs` and a full-run `test.mjs`; `TEST_SHARDS` read in `test.mjs` and set to 1 by `build.mjs`; the hook, key, cache, `.gitignore`, tier and `npm_config_fast` fixes from sketch step 7, each with a test.

**Recommended cap for this container:** two parallel units, with one-shard verify. One without it.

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
- `scripts/lint-cheat-sheet-print.ts` picks its port with a check-then-bind race **[C, earlier session]**; it is not a build job, so it only matters if two run at once.
