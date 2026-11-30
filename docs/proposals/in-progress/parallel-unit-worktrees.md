# Parallel proposal units, one git worktree each

**Status:** IN PROGRESS, 2026-11-30. Phase 1 started. User decisions, 2026-11-30: assume the 5-hour usage window does not bind; at most **four units per phase**, all run at once; accept every recommendation in [Decisions](#decisions) 1–6; plans prefer smaller phases whose units all run in parallel (design § 4). No phase done; phase 1 starts at U1.

**Related:** [running with subagents](../../meta/procedures/proposals.md#running-with-subagents) and [commits](../../meta/procedures/proposals.md#commits); [phase executor](../../meta/procedures/full-execution.md#phase-executor); [phases](../../meta/procedures/proposal-plans.md#phases) and [the plan section](../../meta/procedures/proposal-plans.md#the-plan-section); the agent files under `.claude/agents/`; [AGENTS.md](../../../AGENTS.md); [verify.ts](../../../scripts/verify.ts), [build.mjs](../../../scripts/build.mjs), [test.mjs](../../../scripts/test.mjs), [lib/verify.ts](../../../scripts/lib/verify.ts), [tmp-paths.ts](../../../src/tmp-paths.ts), [guard-long-output.mjs](../../../scripts/hooks/guard-long-output.mjs), `.claude/settings.json`, `.gitignore`, `package.json`; the parser's lookahead cache ([all-star-lookahead.ts](../../../src/parse/allstar/all-star-lookahead.ts)); `parser-optimization.md`.

**Depends on:** none.

**Design authority:** none. Tooling and editor process only; no form or reading changes.

Claims carry a tag: **[M]** measured in this container (4 CPUs, 16 GB, Bash cgroup limit 14.34 GB), **[C]** read in code, **[I]** inferred. Numbers are in [Measurements](#measurements).

## Problem

Rule 9 forbids running two `proposal-worker`s at once because "parallel builds clash in `dist/`". That cause is wrong: each checkout builds into its own `dist/` and `tmp/` **[M]**. The real limit is memory. One `npm run verify` peaks at 7.4–7.9 GB, and two at once hit the cgroup limit: the kernel killed one checkout's site build, and that verify reported **FAIL with 6 new errors that were not real** **[M]**. A worker would then try to fix them. So units whose files do not overlap still run one after another, and a phase takes the sum of its units' times.

## Goals

1. Up to four units of a phase run at once, each in its own git worktree, with no out-of-memory kill and no false verify failure.
2. One full verify peaks near 5 GB instead of 8, and only one runs at a time; a lock makes a second one wait instead of being killed.
3. Workers check their work with a scoped verify (under a minute, under 1 GB); the orchestrator runs one full verify per phase, after the merge.
4. The policy pages describe a phase as one wave of up to four parallel units plus an optional tail review, and steer plans toward smaller phases of that shape.
5. The fixes worktrees need land with tests: the long-output hook, verify keys, cache paths, `.gitignore`, the `tmp/` tier, and a guard on the orchestrator's `cd`.

## Non-goals

- Shrinking the parser's lookahead cache (decision 5).
- Running this proposal's own units in parallel: it builds the tools, so it runs under today's rules.
- Measuring how often a scoped check passes and the full verify then fails. The smoke wave (O3) shows the mechanics work; the first real proposal run in waves records the rate on its Status line.

## Design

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
- A hook refuses a bare `cd` into a worktree from the orchestrator's session (decision 4).
- `verify.ts`: fail when `process.env.npm_config_fast` is set. `npm run verify --fast` (no `--`) silently runs the full verify **[M]**.

## Implementation plan

Two phases, run through subagents **under today's rules**: one worker at a time, and each unit ends with a full `npm run verify -- --allow-generate`, because the tools that allow parallel units are what this proposal builds. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

**Gates.**
- At the start of each phase, the orchestrator saves `npm run verify -- --baseline`, notes the phase-start commit, and writes the rule digest below, with that sha, to the scratchpad.
- Each unit ends with `npm run verify -- --allow-generate`, which passes before its commit. U1 changes how the build runs its tests and U2 changes how keys are made; neither should change which keys a clean tree has, so the phase baseline stands. If a unit's verify shows keys that differ only in form, the orchestrator saves a new baseline after that unit's commit and says so in the phase report.
- No grammar prose changes, so there is no style gate; no `say-*.md` or English helper change, so there is no recall gate.
- **The final gate** is a full `npm run verify` against an empty baseline at the end of phase 2, after the smoke wave.

**Decisions.** All are settled by the user ([Decisions](#decisions)). The briefs carry them; no decision commits are expected. A worker that meets a new one writes it up and skips the item, per the digest.

### Phase 1: build and hook changes

About 30 orchestrator turns: four `proposal-worker` units and one orchestrator step.

**U1 One test shard in the build; per-checkout caches; swallowed flags.** `proposal-worker`, `model: sonnet`, effort `medium`.
- `scripts/test.mjs` reads the shard count from `TEST_SHARDS` (a positive integer; otherwise 4), and says so in its header comment.
- `scripts/build.mjs` runs its test job with `TEST_SHARDS=1` unless the caller set `TEST_SHARDS`. Its comment gives the reason in one sentence: inside the build the other jobs already use the CPUs, so one shard costs little time and holds 4.8 GB instead of 7.4–7.9 ([why verify is heavy](#why-verify-is-heavy)).
- The eslint cache moves from `node_modules/.cache/eslint` to `tmp/cache/eslint` (spelled with `tmpRel`, and `tmp/cache/` created first if missing), and `tsBuildInfoFile` in `docs/grammar/.vitepress/tsconfig.json` moves to `../../../tmp/cache/tsc-vitepress.tsbuildinfo`.
- `scripts/verify.ts` exits with an error when npm swallowed one of its flags (`npm_config_fast`, `npm_config_baseline`, `npm_config_allow_generate`, `npm_config_changed` set in the environment): *npm took `--fast`; run `npm run verify -- --fast`*. `npm run verify --fast` now runs the full verify silently **[M]**.
- **May edit:** `scripts/test.mjs`, `scripts/build.mjs`, `scripts/verify.ts`, `docs/grammar/.vitepress/tsconfig.json`.

**U2 Checkout-free verify keys; the worktrees tier; `.gitignore`.** `proposal-worker`, `model: sonnet`, effort `medium`.
- Verify error keys no longer hold the checkout's absolute path: before keying, a job's lines have the repo root, and its `file://` form, replaced by a fixed token. A test feeds the same crash trace under two roots and expects the same keys (today 3 of 5 differ **[M]**).
- `src/tmp-paths.ts` gains the tier `worktrees`: *unit worktrees made by `npm run unit-worktree`; removed by its `remove`; never cleaned automatically*. Its test covers the tier, and `strayTmpEntries` no longer reports `tmp/worktrees`.
- `.gitignore`: `node_modules/` and `.venv/` lose the trailing slash, so the symlinks in a worktree are ignored too.
- **May edit:** `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`, `scripts/verify.ts` (only to pass the root in, if the unit chooses that shape), `src/tmp-paths.ts`, `src/tmp-paths.test.ts`, `.gitignore`.

**U3 Hooks for worktrees.** `proposal-worker`, `model: sonnet`, effort `medium`.
- `scripts/hooks/guard-long-output.mjs` judges each file by its own checkout: the nearest directory above it that holds `.git` (a directory in the main checkout, a file in a worktree), falling back to the project root. It also strips a statement's leading `(` and trailing `)` before reading its words, so `(cd <wt> && cat long.md)` is caught. The prototype of both passed a test that builds a fake worktree (a temp directory with a `.git` file and a 200-line `docs/meta/long.md`) and checks `cat`, `cd … && cat`, `( cd … && cat )` and `sed -n` **[M]**; add those cases to `guard-long-output.test.ts`.
- A new hook, `scripts/hooks/guard-worktree-cd.mjs`, refuses a Bash command with a bare `cd` (a statement starting with `cd`, not inside parentheses) whose target resolves under `<project>/tmp/worktrees/`, unless the hook input's `agent_type` is `proposal-worker`, `checkpoint-writer`, `style-editor` or `Explore`. Workers need `cd <wt> && …`, and their `cd` does not persist; in the orchestrator's session a bare `cd` moved the session into the worktree three times of three **[M]**. The message names the fix: `git -C <wt> …` or `( cd <wt> && … )`. It lets every other command through, and any internal error lets the call run. Tests: refused for no `agent_type` and for `phase-executor`; allowed in parentheses, for a worker type, and for a `cd` elsewhere.
- **May edit:** `scripts/hooks/guard-long-output.mjs`, `scripts/hooks/guard-long-output.test.ts`, `scripts/hooks/guard-worktree-cd.mjs` (new), `scripts/hooks/guard-worktree-cd.test.ts` (new). Report the `.claude/settings.json` entry as exact text.

**O1 Wire the new hook.** *orchestrator*, after U3's commit. Add `guard-worktree-cd.mjs` to `.claude/settings.json` as a second `PreToolUse` command on the `Bash` matcher, next to `guard-long-output.mjs`, from U3's report. Check it with one refused and one allowed command in this session (`cd tmp/worktrees/x` with no such folder is enough for the refusal). Commit alone.

**U4 One heavy run at a time.** `proposal-worker`, `model: opus`, effort `high`.
- A new module, `scripts/lib/heavy-lock.mjs` (plain Node, importable from `build.mjs` and `test.mjs`), holds a lock on `heavy.lock` in the git common directory (`git rev-parse --path-format=absolute --git-common-dir`), which the main checkout and every worktree share. It re-runs the calling script under `flock`, first with `-n -E 75`; on 75 it prints one line, *waiting for another checkout's build to finish (<lock path>)*, then runs it under a blocking `flock`. The child gets `HEAVY_LOCK_HELD=1`, and a process that sees it takes no lock, so the build's own `npm test` does not deadlock. Without `flock` (macOS) or outside git, it runs unlocked. Pass an explicit `-E 75`: plain `flock -n` exits 1 on conflict, the same code as a failed build **[M]**.
- `scripts/build.mjs` takes the lock before its first job. `scripts/test.mjs` takes it only for a full run (no file arguments), so `npm test -- FILE` never waits.
- The lock is held by the process that owns the jobs: killing a prototype holder in `verify.ts` freed the lock while its build's jobs ran on as orphans **[M]**. `build.mjs` also forwards SIGINT and SIGTERM to its jobs, so a stopped build stops them.
- Tests in `scripts/lib/heavy-lock.test.ts` use a short command under the lock, not a build: a second holder waits and then runs; `HEAVY_LOCK_HELD=1` skips the lock; a killed holder frees it.
- **May edit:** `scripts/lib/heavy-lock.mjs` (new), `scripts/lib/heavy-lock.test.ts` (new), `scripts/build.mjs`, `scripts/test.mjs`.

Phase 1 ends with the orchestrator's verify, commit, and consolidation.

### Phase 2: worktree tool, scoped verify, policy, smoke wave

About 35 orchestrator turns: three `proposal-worker` units and three orchestrator steps.

**U5 `npm run unit-worktree`.** `proposal-worker`, `model: opus`, effort `high`.
- `scripts/unit-worktree.ts` with `npm run unit-worktree -- <command>`:
  - `add <ID>…`: for each ID, a worktree at `tmpPath("worktrees", ID)` on a new branch `unit/<ID>` from the current HEAD; refuses when the checkout has uncommitted changes to tracked files (a worktree would not see them). Symlinks `node_modules` and `.venv` (when present) to the main checkout, copies `tmp/cache/` and the top-level `tmp/state/*.json` (verify baseline, round-trip and sweep saves), and prints each worktree's absolute path. The prototype took 0.3 s and 22 MB per worktree **[M]**.
  - `merge <ID>…`: in the checkout it runs from, cherry-picks each unit branch's commits that are not yet on the current branch, in the order given; stops at the first conflict, names the files, and leaves the cherry-pick for the orchestrator to resolve or abort.
  - `remove <ID>…`: `git worktree remove --force` and deletes `unit/<ID>`; refuses when the branch has commits not on the current branch, unless `--force`.
  - `list`: each unit worktree with its branch, commits ahead, and changed-file count.
- The script works from the main checkout or any worktree (it resolves the main checkout through the git common directory), and every path it prints is absolute.
- Tests run `add`, `merge` and `remove` against a throwaway repository made with `git init` in the OS temp directory.
- **May edit:** `scripts/unit-worktree.ts` (new), `scripts/unit-worktree.test.ts` (new), `package.json` (the `unit-worktree` script).

**U6 `npm run verify -- --changed`.** `proposal-worker`, `model: opus`, effort `high`.
- The changed set is the checkout's uncommitted changes: modified, added and untracked files from `git status --porcelain` (workers never commit, so this is the unit's whole change).
- Jobs run **one at a time**, under the same labels as `build.mjs`, so keys compare against the phase baseline: `tsc`, `lint md balance`, `lint sidebar`, `lint forward links`, `lint anchors`, `lint source size`, `lint prose style`, `lint agent summaries`, `lint cheat sheets`, `lint claritish editor`, `lint json format`, `cheat sheet blocks` (check mode, never `--write`), `page readers`, then `lint ageben` on the changed pages under `docs/grammar/` (skipped when none), then `npm test` with `TEST_SHARDS=1` on the changed test files plus the `X.test.ts` beside each changed `X.ts` under `src/`, `scripts/` and `docs/grammar/.vitepress/` (skipped when none). No site build, `lint game`, `eslint`, flashcards, or full test suite. A prototype of the lint part took 25 s at 0.78 GB **[M]**.
- Keys compare against the baseline the same way as today; a job not run counts as *not checked*. `--changed` works with `--allow-generate`, refuses `--baseline` and `--fast`, and its summary line says it was scoped: `verify --changed: PASS, … (N pages, M test files; 25s)`. It writes no tracked file.
- The selection (changed paths to jobs and arguments) lives in a small module with its own tests: a page edit, a `src/` edit with and without a sibling test, a `.vitepress` edit, and a data-only edit.
- `verify.ts`'s header and usage line document the flag.
- **May edit:** `scripts/verify.ts`, `scripts/lib/verify.ts` (only if the comparison needs it), `scripts/lib/changed-scope.ts` (new), `scripts/lib/changed-scope.test.ts` (new), `scripts/page-readers.ts` (only if the read-by check asks for the new module, [read-by blocks](../../meta/grammar-docs.md#read-by-blocks)).

**U7 Policy pages.** `proposal-worker`, `model: opus`, effort `high`.
- Applies [policy text](#policy-text) items 1–7 to `proposals.md`, `full-execution.md` and `proposal-plans.md`, in the pages' own voice and per [doc-style.md](../../meta/doc-style.md). Where an item gives a rule's new wording, keep its content; the unit may fit it to the page.
- Keeps the page's restatement lists in step: `proposals.md`'s lead to *Running with subagents* names what the agent files restate.
- Reports items 8 and 9 (the agent files and `AGENTS.md`) as exact old and new text, without editing those files.
- Runs `npm run page-refs` on each heading whose id it changes, and fixes the inbound links.
- **May edit:** `docs/meta/procedures/proposals.md`, `docs/meta/procedures/full-execution.md`, `docs/meta/procedures/proposal-plans.md`.

**O2 Agent files and `AGENTS.md`.** *orchestrator*, after U7's commit. Applies U7's reported text for items 8 and 9 and commits it alone.

**O3 Smoke wave.** *orchestrator*, after O2. A real wave on throwaway work, to show the mechanics before a real proposal relies on them:
1. In the main checkout, `git switch -c smoke/parallel` from the phase branch. Start a memory sampler in the background (the cgroup's `memory.max_usage_in_bytes`, reset first, as in [Measurements](#measurements)).
2. `npm run unit-worktree -- add S1 S2 S3`.
3. Launch three `proposal-worker`s in one message (`model: haiku`, effort `low`), each briefed with its worktree path and the worktree rules from the new rule 9. S1 changes one sentence of `docs/grammar/beginner/pronouns.md` and the English of the `awan` row in `data/closed-words.csv`; S2 one sentence of `docs/grammar/intermediate/topic.md` and the `alen` row; S3 one sentence of a third page. Those two rows sit next to each other in a generated cheat-sheet table. Each worker ends with `npm run verify -- --changed` and reports its line.
4. For each unit: stage only its files in its worktree and commit there; then `npm run unit-worktree -- merge S1 S2 S3` onto `smoke/parallel`; `npm run cheat-sheet-blocks -- --write`, committed alone; then a full `npm run verify`. While it runs, start `npm run build` in S3's worktree and confirm it prints the waiting line and passes after.
5. Record on the Status line, in one clause each: the workers' wall time, the three `--changed` lines, any merge conflict (none expected), the full verify line and its time, the peak memory, and whether the lock waited.
6. `npm run unit-worktree -- remove --force S1 S2 S3`, `git switch` back to the phase branch, `git branch -D smoke/parallel`. Nothing from the smoke wave lands on the phase branch.

Any failure in steps 2–4 is a [stop-and-alert](../../meta/procedures/proposals.md#stop-and-alert) finding: the tools do not yet do what the policy now says.

Phase 2 ends with the final gate (a full `npm run verify` on the phase branch against an empty baseline), the commit, and consolidation. When the run is done, this proposal is deleted per [folder and links](../../meta/procedures/proposals.md#folder-and-links): the policy pages own the rules, and the measurements that justify them move to one paragraph in `proposal-plans.md`'s § Where the tokens go (U7, item 6).

### Policy text

What U7 and O2 write. Items 1–7 go to the procedure pages, 8–9 to the files only the orchestrator edits.

1. **`proposals.md` rule 9** becomes *Run each phase as one wave.* A phase holds up to four units that all start at once, each in its own worktree (`npm run unit-worktree -- add <ID>`), plus at most one tail review unit (the style gate, an audit) that runs after the merge in the main checkout. Units in a wave share no file and need none of each other's output; registry files (the sidebar, redirects, the allowlist, level reviews, cheat sheets, the lexicon `core` column, the round-trip ratchet, `AGENTS.md`) count as shared. A unit that needs another's output goes in a later phase; the orchestrator never reorders or splits a wave itself. A brief gives the worktree's absolute path and requires `cd <wt> && ` on every Bash command and `<wt>/` on every Read, Edit and Write path. The orchestrator never `cd`s into a worktree; it uses `git -C <wt>` or a subshell, and a hook refuses a bare `cd` there.
2. **`proposals.md` rule 5**: workers run `npm run verify -- --changed` (with `--allow-generate` where the brief says), never the full verify. The orchestrator saves the baseline at the phase's start, before `unit-worktree add` copies it into each worktree, and runs the one full verify after the merge. One heavy run holds the machine at a time; a second waits.
3. **`proposals.md` rule 11**: *Run `verify` once per unit, before the commit* becomes *once per phase, after the merge*. Rule 14 gains: a failure in that verify goes to the unit whose **May edit** list holds the file the error names; a failing test that names no file is narrowed by verifying the merge with half the units.
4. **`proposals.md` § Commits**: for a wave, the orchestrator commits each unit in its worktree, staging only its **May edit** files, as each worker reports; never commits generated output from a worktree; then `npm run unit-worktree -- merge` onto the phase branch. After the last merge: `cheat-sheet-blocks --write` alone, then registry edits, then `round-trip --lower`, then the tail unit, then the full verify; then `unit-worktree remove`.
5. **`full-execution.md`** § Phase executor: *One `proposal-worker` at a time* becomes *One wave*: it launches every wave unit in one message, ends its turn, and handles each completion notice as it comes (commit in the worktree). After the last one: merge, regenerate, registry edits, the tail unit, the full verify.
6. **`proposal-plans.md`** § Phases: *Prefer more, shorter phases* gains the wave shape, up to four units that all run at once plus an optional tail review, and says that a dependency between units is a phase cut, never an order inside a phase. The rule against a phase holding a single subagent unit gains the exception that a tail review rides with the wave before it. The sizing becomes about 20 orchestrator turns and four units (four units at about four turns each, plus about four for the merge and verify **[I]**), replacing *about 40* and *eight to ten small units*; in a full run that also fits the 2-hour executor process. § The plan section: each phase lists its wave units and its tail, and says why the wave's units share no file and need none of each other's output. § Where the tokens go: one paragraph on memory (one full verify about 4.8 GB; a scoped check under 1 GB; one full verify plus four scoped checks at once peaked at 11.35 GB of 14.34 **[M]**), with *parallel subagents save time, not tokens* kept.
7. **`proposals.md` lead to *Running with subagents***: the list of what the agent files restate adds the worktree rules and the scoped verify.
8. **Agent files** (`.claude/agents/`): `proposal-worker.md` and `checkpoint-writer.md` replace their full-verify instructions with `npm run verify -- --changed` (plus `--allow-generate` where they had it), and state the worktree rules for a brief that names one; `style-editor.md` the same for its verify line; `phase-executor.md` § Workers replaces *Never run `proposal-worker`s in parallel …* with the wave rules of items 1–5, and § Repo rules gains *never `cd` into a worktree*.
9. **`AGENTS.md`** Tooling notes: the *Quiet verification* bullet adds `--changed` (*the checks inside a unit: changed pages and tests only, one job at a time*) and that one heavy build runs at a time; a new bullet names `npm run unit-worktree` (*add, merge, remove, list; worktrees under `tmp/worktrees/`*) and points to rule 9.

### Rule digest (copied into every brief)

- **Phase-start sha:** `<sha>`. The `verify` baseline was saved there.
- **Tooling only:** no grammar page, lexicon row or parser rule changes in this proposal. If a unit seems to need one, stop and report.
- **Code:** run `.ts` with `npx --no-install tsx`, never plain `node`. Keep files under the size limit (`npm run lint:source-size`); measure with `npm run deps`, move with `npm run move-decl`. Never run `prettier`. Paths under `tmp/` come from `tmpPath()` / `tmpRel()` in `src/tmp-paths.ts`.
- **Tests:** run with `npm test -- FILE` (add `--test-name-pattern=NAME` for one), never a bare `tsx --test` or `npx vitest`. Every new behavior gets a test in the unit's own test file.
- **Shell:** `cd` does not carry over between Bash calls. Do not create or remove git worktrees, and do not run two builds or verifies at once.
- **Reading:** list headings first (`npm run -s outline -- <file>`), then read only the line ranges you need. When a result says *Output too large*, grep or slice the saved file.
- **Scratch files** go in `tmp/scratch/`. Write a script that edits files with the Write tool and run it from there.
- **Verify:** end with `npm run verify -- --allow-generate` (Bash timeout 600000 ms). When it reports a new error, read only that line of `tmp/logs/verify-last.log`.
- **Never commit**, and never edit `AGENTS.md` or anything under `.claude/`. Report such a change as exact old and new text.
- **Stop and report**, without working around it, when a premise no longer holds, later units would need a different design or order, or a needed file is outside the brief's list.
- **Decisions:** settle none the brief does not hand you. Write it up with a **Recommendation:** and a confidence, and skip the item.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
- **Report**, about 150 words, in fixed fields: done (one line); `AGENTS.md` / `.claude/` text to change (exact old and new); the `verify` line; skips, with reasons; decision write-ups; **left:**; **inefficient:**.

### Commits

Each commit message starts with `parallel-unit-worktrees.md` and the unit ID, then `[skip-cd]`, then the co-author line. Only the orchestrator commits, staging only the unit's files.
- Phase 1: U1, U2, U3, O1, U4, then the consolidated proposal: 6 commits.
- Phase 2: U5, U6, U7, O2, then the consolidated proposal with the smoke wave's results: 5 commits. The smoke wave commits only on `smoke/parallel`, which is deleted.

## Open decisions

None.

## Decisions

Settled by the user on 2026-11-30, each as recommended; the reasoning stays for the record.

1. **Who runs the full verify?** (a) each worker, with the slot lock queueing them; (b) the executor, once per phase after the merge, with workers on scoped checks; (c) the executor grants the verify right to one worker at a time. (a) does not fit four-wide: the queue at the phase's end runs four verifies of about 4.7 minutes each under load, past a Bash call's 10-minute limit for the last worker **[I]**, and two at once plus scoped checks leave no memory margin **[M]**. (c) goes stale: a grant made to one worker still stands when the next one starts, and the executor cannot take it back from a running subagent. (b) costs a round trip when the join verify fails (rule 14), but runs one full verify per phase instead of one per unit. **Decided:** (b), with the one-slot lock as a backstop for anything outside the plan (a user's build, a misread brief). Medium-high confidence; how often the scoped check misses a failure the join verify then finds is not measured.
2. **One test shard in the build, or two?** Two shards: 6.03 GB, 188 s alone (one run) **[M]**; two at once would peak near 12 GB **[I]**, too close to 14.3 with agents running. **Decided:** one, high confidence on memory, medium on time (one-shard and four-shard wall times overlap within the noise of two runs each).
3. **Where do worktrees live?** `tmp/worktrees/` (ignored, inside the folder the Claude app can open), `.claude/worktrees/` (the harness's; `.claude/` is orchestrator-only and not ignored), or a sibling folder outside the project (the app can't open it). **Decided:** `tmp/worktrees/`, high confidence.
4. **Guard the orchestrator's `cd`?** A PreToolUse rule could refuse a bare `cd tmp/worktrees/…` outside parentheses in the main session (no `agent_type`). It caught nothing in workers' calls, only mine. **Decided:** add it, medium confidence; it is cheap and the slip was common.
5. **Shrink the parser cache itself?** Processes cannot share one parser: each Node process and each worker thread has its own heap. Dropping the parser every N sentences bounds the heap but not RSS, and is slow (every 25 sentences: 32.5 s against 4.7 s, RSS 708 MB against 560) **[M]**. Parsing only a changed page's sentences halves a process's memory, not more, because the cache is front-loaded (100 sentences: 310–340 MB RSS; all 1,480: 560) **[M]**. A parse-result cache on disk, keyed by text and a hash of the parser and data, would skip unchanged sentences across runs, but a stale key would hide failures, and every parser unit invalidates all of it. **Decided:** leave the cache as is; one shard already removes the duplication. Medium confidence.
6. **What goes in the scoped check?** The prototype ran tsc, md balance, sidebar, forward links, anchors, prose style, agent summaries, cheat sheets (check mode), JSON format, cheat-sheet blocks (check mode), page readers, and `lint-ageben` on the changed pages: 13 s at 1.71 GB with jobs at once, 25 s at 0.78 GB one at a time **[M]**. It leaves out the site build (2.7 GB), `lint-game`, flashcards, eslint, the full test suite, and every whole-corpus check (learning order, word banks against `core`, level reviews, the ratchet, the round trip). Code units add `npm test -- FILE` for the test files beside the code they changed (a heavy test file alone: 635–851 MB **[M]**). **Decided:** jobs one at a time, so four workers' checks never compete with the executor's verify; medium-high confidence.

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
