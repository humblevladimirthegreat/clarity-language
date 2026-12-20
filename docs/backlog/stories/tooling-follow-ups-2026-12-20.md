---
{
  "epic": "follow-ups.md",
  "after": [
    "parent-lock-wait-count"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Makes the 26 test files that no `TEST_PATTERNS` entry matches run in `npm test`, and closes the eleven runner starts `deny-run-queue.mjs` lets through, two checks that pass when they should fail; it also fixes the test cache's key, a slow design-search test, the git recordings' report, the paths a procedure hook takes as edited by a Bash command, the sets `--cost` reads, two lines of the retro pack, NUL bytes the run-state fold leaves in the hook fire log, and a baseline snapshot's links that dangle once the run worktree they came from is gone.

Parts, in order: 1, Tests: patterns, cache, recordings and timing; 2, Hooks; 3, Design-search cost; 4, Token report; 5, Hook fire log; 6, Verify snapshot links.

## Part 1: Tests: patterns, cache, recordings and timing

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-20 (`design-search-audit`, phase 1): **urgent:** a whole library's tests never run in `npm test`, so their failures stay hidden. `TEST_PATTERNS` (`scripts/lib/test-files.ts:5`) matches `scripts/lib/*.test.ts` but not `scripts/lib/design-search/*.test.ts`, so a full `npm test`, the gate and `test-doc-reads` never run the design-search library's tests (cost, moves, program, oracle and the rest); add the folder's pattern and check the suite's time budget.
- 2026-12-18 (`tooling-follow-ups-2026-12-17`, phase 1): the test result cache's key (`SHARED_INPUTS` in `scripts/lib/test-cache.ts`) holds `scripts/test.mjs` but not the lookahead preload it now imports into each one-process shard (`scripts/lib/lookahead-preload.ts`), so a change to the preload reruns no test the cache skips; add it to `SHARED_INPUTS`.
- 2026-12-19 (retro of design-search-form-space.md): `scripts/lib/design-search/program.test.ts` takes about 9 s on a busy machine, over the 5 s file budget (`docs/meta/testing.md`). About 2.4 s of that is loading the Clingo wasm, and each solve in the file builds its program again. Its tests could share one loaded solver and one fixture program in a `before` hook.
- 2026-12-19 (retro of story-stop-controls.md): `record-git -- --all --check` (`recordModules` in `scripts/lib/git-record.ts`, printed by `scripts/record-git.ts:18`) ends with no line that names the modules that differ, and the scenes' own output (heavy-lock waits, `verify --snapshot` lines) is mixed into its report, so a filtered read of it finds nothing. After phase 1 raised the store version, the owner ran it three times through `| tail -15`, `| grep -v … | head -20` and `| grep -E "^[a-z-]+: "`, and each filter dropped the difference lines (`<module>, scene "x", call n: …`), while the pipe hid exit code 1. The check itself named the stale recordings: a store version raised from 16 to 17 on main gave exit 1 and 25 modules. Add a last line such as `N modules differ: a, b, …`, and keep the scenes' output out of the report.

**State at the refill:** all hold. `TEST_PATTERNS` (`scripts/lib/test-files.ts:5-13`) lists folders one level deep, and 26 tracked test files match none: the 21 of `scripts/lib/design-search/`, 3 of `scripts/merge-drivers/` (`install`, `lexicon-csv`, `sidebar`), `docs/grammar/.vitepress/composables/useMapSize.test.ts` and `docs/grammar/.vitepress/theme/highlight-hover.test.ts`. Run by name on 2026-12-20 they all pass (109 design-search and vitepress tests in 4 shards, the slowest 25.4 s; 21 merge-driver tests). `scripts/test.mjs:148` and `scripts/test-doc-reads.ts:67` glob `TEST_PATTERNS`, and `expandTestArgs` (`test-files.ts:18`) refuses a named directory with no matching file, so `npm test -- scripts/lib/design-search` fails today. `SHARED_INPUTS` (`scripts/lib/test-cache.ts:27-35`) lacks `scripts/lib/lookahead-preload.ts`, which `scripts/test.mjs:189` loads into every shard with `--import`, and the one file it imports, `src/parse/lookahead-cache.ts`. `scripts/lib/design-search/program.test.ts` took 1.1 s alone on a quiet machine today; its four tests call `checkCandidate` and `solveRefusals` (`program.ts:142`, `131`) once per probe, 13 solves. `recordModules` (`scripts/lib/git-record.ts:206`) returns one line per difference and none that sums them, and `scripts/record-git.ts:18-20` prints them after whatever the scenes printed while `recordScenes` (`git-record.ts:149`) ran them.

**The change.**

1. In `scripts/lib/test-files.ts`, replace the folder patterns of `TEST_PATTERNS` (5-13) by recursive ones: `src/**/*.test.ts`, `scripts/**/*.test.ts`, `docs/grammar/.vitepress/**/*.test.ts`. Recursive, not one more folder, so the next subfolder is never missed again.
2. In `scripts/lib/test-files.test.ts`, add a test that every `*.test.ts` under the repo, outside `node_modules/`, `tmp/`, `dist/` and `.claude/` (`globSync` with `exclude`), matches `TEST_PATTERNS`, so a test file in a new root fails `npm test` instead of never running.
3. Run the 26 newly matched files (`npm test -- --test-timeout=20000 scripts/lib/design-search scripts/merge-drivers docs/grammar/.vitepress/composables docs/grammar/.vitepress/theme`), fix what fails, and record their reads with `npm run test-doc-reads -- --write` on them, as `conducting.md` asks of a change that adds a test.
4. The suite's time budget: read each new file's seconds in the shard report of step 3 and in `npm run -s test-times` after the phase's full `verify`. A file over 5 s (`docs/meta/testing.md` line 43) is made faster first; `program.test.ts` (item 24) loads one solver and builds its fixture design's program once in a `before` hook, the probes reusing them. Only a file that cannot be made faster takes a row in `scripts/lib/test-cost-allow.tsv`, naming what it covers.
5. In `scripts/lib/test-cache.ts`, add `scripts/lib/lookahead-preload.ts` and `src/parse/lookahead-cache.ts` to `SHARED_INPUTS` (27), with a test in `scripts/lib/test-cache.test.ts` that a change to the preload changes every file's key.
6. In `scripts/lib/git-record.ts`, keep the scenes' output out of the report: while `recordModules` (206) runs a module's `recordScenes` (215), hold what it writes to `console` and to `process.stdout` and `process.stderr`, and print it to stderr only when the scenes throw, before rethrowing. With `check`, end `lines` with `N modules differ: a, b, …` (or `every module matches its recording`), so a `| tail -1` still names them.
7. A test in `scripts/lib/git-record.test.ts` for the last line and for a scene that prints, whose text stays out of `lines`.

**Files:** `scripts/lib/test-files.ts`, `scripts/lib/test-files.test.ts`, `scripts/lib/test-cache.ts`, `scripts/lib/test-cache.test.ts`, `scripts/lib/design-search/program.test.ts`, `scripts/lib/test-doc-reads.json`, `scripts/lib/test-cost-allow.tsv` (only if step 4 needs a row), `scripts/lib/git-record.ts`, `scripts/lib/git-record.test.ts`, and any newly run test that fails.

## Part 2: Hooks

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (retro of forms-code-table.md): `bashEdits` in `scripts/hooks/procedure-at-edit.mjs:204` treats every `docs/`, `src/`, `data/` or `scripts/` path a writing Bash command names as edited. At call 36 of the phase owner, `sed -i … docs/plans/active/forms-code-table.md && npm run -s handoff-check -- … docs/backlog/stories/forms-code-table.md` printed backlog.md's `#stories`, `#no-priority-not-ready`, `#who-sets-a-priority` and `#story-checks` (~6k tokens) for a story file it only read. The text was over Claude Code's hook-output limit (23.7KB), so it was saved to a file and only a 2KB preview reached the agent, while the hook recorded the four sections as shown once. The hook should count only the paths the write reaches (the `sed -i` operands, the `>`/`tee` target), and it should keep its text under the limit or leave out of its delivered record the sections it could not fit.
- 2026-12-19 (`runner-ui-read-only`, phase 1): `scripts/hooks/deny-run-queue.mjs` still lets these guarded starts through: the runner branch of `scriptWordIndex` (~112) skips no flag value, so `node -r tsx/cjs scripts/run-queue.ts`, `node --env-file .env scripts/runner-ui.ts` and `bun run scripts/run-queue.ts` pass; the wrapper loop (~104) skips only flags and numbers, so `timeout -s KILL 60 npm run run-queue` and `env -u X npm run run-queue` pass; `bash -c "npm run run-queue"` passes, its quoted text masked; `npx npm run run-queue`, `npm exec tsx scripts/run-queue.ts` and `yarn workspace x run-queue` pass; and npm's `rum` / `urn` aliases are not in `RUN_SUBCOMMANDS` (~62). Denying the runner branch's flag values the same way would also deny `npx --no-install eslint scripts/runner-ui.ts`, so that one needs a rule for which `node` lines run a script.

**State at the refill:** item 1 holds in part. Its second half is fixed: `b3c44c69f` (`tooling-follow-ups-2026-12-17` C2) added `CONTEXT_CAP = 9000` (`scripts/hooks/procedure-at-edit.mjs:320`), and `sectionsFor` (329) names a section past the cap, with its `procedure` command, instead of marking it given. The first half holds: `bashEdits` (215) returns every `docs/`, `src/`, `data/` or `scripts/` path the command names once `writes` (205) finds any write in it, and `callOf` (264) does the same for absolute paths (277-286). This checker's own `cat > tmp/scratch/w4-deny-probe.ts <<'EOF'` call, whose heredoc named `scripts/hooks/deny-run-queue.mjs` and `scripts/run-queue.ts`, was given `code-layout.md#fail-loudly` and three runner sections (~3k tokens) for a write under `tmp/scratch/`. Item 45 holds whole: on 2026-12-20 `runsQueue` returned false for all ten commands it lists (`node -r tsx/cjs scripts/run-queue.ts`, `bun run scripts/run-queue.ts`, `timeout -s KILL 60 npm run run-queue`, `env -u X npm run run-queue`, `bash -c "npm run run-queue"`, `npx npm run run-queue`, `npm exec tsx scripts/run-queue.ts`, `yarn workspace x run-queue`, `npm rum run-queue`, `npm urn run-queue`), and `startsUi` for `node --env-file .env scripts/runner-ui.ts`. In `scripts/hooks/deny-run-queue.mjs`: `RUN_SUBCOMMANDS` line 62, `SCRIPT_RUNNERS` 63, `WRAPPERS` 64, `managerScriptIndex` 80, `scriptWordIndex` 100 (the wrapper loop 104, the runner branch 112-121, its loader-flag skip 118), `maskCommand` 134, `segments` 188, `runsQueue` 197, `startsUi` 365. `0d83c78e2` (C3 of `runner-ui-read-only`) taught the hook package-manager flag values, not these.

**The change.**

1. In `scripts/hooks/procedure-at-edit.mjs`, make `bashEdits` (215) return only the paths a write reaches: the file operands of `sed -i` and `perl -i` (the words after the script and its flags), each `>` or `>>` target, and each `tee` operand, as `writes` (205) already finds the targets (its `targets` regex, 207). A heredoc's body is not an operand: drop it before matching, as `maskCommand` does in `deny-run-queue.mjs` (134). An inline script (`writeFileSync`, `open(…, 'w')`) keeps today's rule, every path it names, since which one it writes cannot be read from the command. Apply the same rule to the absolute paths `callOf` collects (277): keep an absolute path only when it is one of those targets.
2. Tests in `scripts/hooks/procedure-at-edit.test.ts`: `sed -i … docs/plans/active/x.md && npm run -s handoff-check -- … docs/backlog/stories/x.md` edits only the first path; `cat > tmp/scratch/a.ts <<'EOF'` with `scripts/run-queue.ts` in its body edits nothing; `perl -pi -e … src/a.ts`, `echo x > docs/a.md` and `… | tee scripts/b.ts` each edit their target.
3. In `scripts/hooks/deny-run-queue.mjs`, close each pass item 45 lists:
   - Add npm's aliases `rum` and `urn` to `RUN_SUBCOMMANDS` (62).
   - The wrapper loop (104) skips a wrapper's own flag values from a table of the flags that take one: `timeout` `-s`, `--signal`, `-k`, `--kill-after`; `env` `-u`, `--unset`, `-C`, `--chdir`; `nice` `-n`, `--adjustment`. A table, not "skip every word after a flag", since a lean-to-deny skip would also read the wrapped command's own words as values.
   - The runner branch (112-121) skips the value of node's value flags (`-r`, `--require`, `--import`, `--loader`, `--env-file`, `-e`/`--eval` end the search as no script), widening the regex at 118, and treats `run` after `bun` and `exec` after a package manager as a loader word, like `tsx` at 117. Only known value flags are skipped, so `npx --no-install eslint scripts/runner-ui.ts` still passes: its first plain word, `eslint`, is not the script.
   - A package manager's `exec` or `x` subcommand, and `npx`, `bunx` and `pnpx` whose first plain word is a package manager or runner, are read again from that word (`npx npm run run-queue`, `npm exec tsx scripts/run-queue.ts`).
   - `yarn workspace <name> <script>` and `yarn workspaces foreach … run <script>`: `managerScriptIndex` (80) passes over `workspace` and its name.
   - `segments` (188) also yields the segments of the quoted argument of `bash`, `sh`, `zsh` or `dash` with `-c` (or `-lc`, `-ic`): `maskCommand` keeps every character's position, so that argument is the same slice of the unmasked command, unquoted.
4. Tests in `scripts/hooks/deny-run-queue.test.ts`: each of the eleven commands above is denied (the runner-ui one through `startsUi`), and `npx --no-install eslint scripts/runner-ui.ts`, `timeout 90 npm test -- scripts/run-queue.test.ts`, `bash -c "grep run-queue x"` and the read-only start of `readOnlyStart` (335) still pass.

**Files:** `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`, `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/deny-run-queue.test.ts`.

## Part 3: Design-search cost

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`design-search-form-space`, phase 1): `setsNamed` in `scripts/lib/design-search/cost.ts` reads only a row's slots, partner and count, so `--cost` misses the sets a row names in a template position or an exception (`closed.turn`, `closed.polar`, `parser.HOOK_EXTRA_NOUN`); `setsNamed` in `scripts/lib/design-search/form-space.ts` walks the whole row. The cost could take the walking one, and `design-search-moves` needs the two to agree for its check that the solver's cost equals `--cost`.

**State at the refill:** holds. `setsNamed` in `scripts/lib/design-search/cost.ts:163` reads only `row.slots`, `row.partner?.slot` and `row.count?.slot`; `namedSets` (cost.ts, the loop at 220) uses it for the inventory and speaker terms. The exported `setsNamed` of `scripts/lib/design-search/form-space.ts:85` walks the whole row (every `set` key outside `accept` and `reject`), and `familySets` (form-space.ts:106) and `dossier.ts:93` use that one. `form-space.ts:19` imports only a type from `cost.ts`, so `cost.ts` may import from `form-space.ts` with no runtime cycle.

**The change.**

1. Delete the private `setsNamed` of `cost.ts` (163-166) and import the walking one from `./form-space.js`, so `namedSets` (around 216-223) counts the sets a row names in a template position or an exception (`closed.turn`, `closed.polar`, `parser.HOOK_EXTRA_NOUN`). Drop the `Slot` type import (cost.ts:16) if nothing else uses it.
2. A test in `scripts/lib/design-search/cost.test.ts` that a row naming a set only in a template position puts that set in its family's `namedSets`.
3. Run `npm run design-search -- --cost` before and after, and put the terms that moved in the commit message; fix each test whose expected cost moved, saying why in its commit.

**Files:** `scripts/lib/design-search/cost.ts`, `scripts/lib/design-search/cost.test.ts`, and any design-search test whose expected cost moves.

## Part 4: Token report

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (retro of runner-idle-and-pause.md): the retro pack's Phases line for P1 reads `critical path 30 min (owner -118 min + slowest subagent 148 min, worker "C3 leaf: driver wait lines")` for a 30-minute phase. Under `transport` `session` the phase block of `scripts/lib/token-report-story.ts` (about lines 655-672) seems to take as the phase's subagents those with `a.session === s.id`, and every owner and leaf shares the driver's session, so a leaf's span is measured out of phase and the owner's own minutes go negative.
- 2026-12-20 (retro of search-core.md): the retro pack's *Procedure misses* names `conducting.md#a-plan-that-lands` at call 93 of the phase owner as "left out by procedure conducting own-phase". But call 92 had printed `procedure -- conducting land-story --no-core 2>&1 | head -60`, which selects that section (tagged `land-story`); the `head -60` cut it off. `taskCall` in `scripts/lib/token-report-misses.ts` seems to miss that later task print, and does not model the pipe that cut it, so it blames the wrong print. It should name the `land-story` call and its `head` cut.

**State at the refill:** both hold. In `phaseLines` (`scripts/lib/token-report-story.ts:646`) a launch's subagents are `analyses.filter((a) => a.session === s.id && a.sub && a.depth <= 1)` (663-669); under `transport` `session` the phase owner and every leaf are subagents of the driver's one session, so each phase counts the other phases' agents and the owner itself, and `own` (670) goes negative. A transcript carries `id`, `parent` and `depth` (`scripts/lib/token-report-parse.ts:39-46`). In `scripts/lib/token-report-misses.ts`, `taskCall` (270) is reached only through `procedureCall` (`scripts/lib/token-report-meta-reads.ts:46`), which returns null when any word after `--` starts with `-` (51), so `procedure -- conducting land-story --no-core 2>&1 | head -60` is read as no resolver call; `--no-core` is one of the resolver's flags (`scripts/procedure.ts:36`, beside `--edits` and `--runs`). No print is cut by a pipe in the model.

**The change.**

1. In `phaseLines`, under `transport` `session`, find each launch's owner transcript (the `sub` analysis of the driver's session that starts within the launch's span and whose agent type is the phase owner's), and take as its subagents the analyses whose `parent` is that transcript's `id`; the owner's own minutes are its transcript's span less theirs. Under `transport` `-p`, keep today's filter. A test in `scripts/lib/token-report-story.test.ts` (beside the `phaseLines` test at 223) with two phases' owners and a leaf each under one session: each phase names its own leaf, and no owner's minutes are negative.
2. In `procedureCall` (`token-report-meta-reads.ts:46`), accept the resolver's own flags (`--no-core`) after `--` and drop redirect words (`2>&1`, `>file`) from the operands; `--edits` and `--runs` still return null.
3. In `token-report-misses.ts`, when a simple command's output is piped into `head -N` (or `sed -n 1,Np`), its print is cut: read the sections it selects as a read of the printed text's first N lines (the resolver's output order), so a section past the cut is a miss whose `by` names the call and its cut (`procedure conducting land-story --no-core, cut by head -60`). A test in `scripts/lib/token-report-misses.test.ts` for the search-core case: call 92's cut print, then call 93's read, names the `land-story` call and its cut.

**Files:** `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`, `scripts/lib/token-report-meta-reads.ts`, `scripts/lib/token-report-misses.ts`, `scripts/lib/token-report-misses.test.ts`.

## Part 5: Hook fire log

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-20 (retro of `follow-ups-refill-2026-12-20.md`): line 1 of the main checkout's `tmp/state/hook-fires.jsonl` starts with 173 NUL bytes before its record, so a plain `grep` calls the file binary and prints nothing, and `JSON.parse` of that line fails; probably a hole left when the file was cut while a writer (`scripts/hooks/fire-log.mjs`) still held its offset, or by the fold (`scripts/fold-run-state.ts`). Make the cut and the append agree (rewrite through a temp file and rename, or append with `O_APPEND` only), and strip the NULs.

**State at the refill (2026-12-20, added after it):** holds: line 1 of the main checkout's `tmp/state/hook-fires.jsonl` starts with 173 NUL bytes before `{"t"`. It has two writers. `appendFileSync` (`scripts/hooks/fire-log.mjs:33`) opens the file in append mode, so an append alone cannot leave a hole. `foldFile` (`scripts/fold-run-state.ts:60`) reads the target (`readLines`, 58), merges the run's lines in, and rewrites the target in place with `writeFileSync` (63) while live sessions' hooks may append to it. `readJsonl` (`scripts/lib/jsonl.ts`, used by `scripts/lib/token-report-parse.ts:775`) already drops NUL bytes, so the token report reads the line; `grep`, and any reader that does not use `readJsonl`, do not.

**The change.**

1. In `foldFile` (`scripts/fold-run-state.ts:60`), write the merged lines to a temp file beside the target and `renameSync` it over the target, so no reader or appender ever meets a file cut part way. Way chosen: change the cut, since the append is already in append mode; an append that races the rename lands in the old file and is lost, which the fold accepts for a log of hook fires, but it never leaves a hole.
2. In `readLines` (`fold-run-state.ts:58`), strip NUL bytes from each line, so a fold that meets a hole writes the file back without it: the next fold of a run into the main checkout cleans today's file.
3. Test in `scripts/fold-run-state.test.ts`: a target whose first line starts with NUL bytes folds to lines with none, each of which `JSON.parse` reads.

**Files:** `scripts/fold-run-state.ts`, `scripts/fold-run-state.test.ts`.

## Part 6: Verify snapshot links

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-20 (`follow-ups-refill-2026-12-20`, phase 1, checker of area 4): `seedWorktree` (`scripts/lib/verify-snapshot.ts:96`) links `.venv` (and the other seeded paths) through the source checkout's own link rather than its real path, so a baseline snapshot made from a run worktree keeps a link to a link, and once that run worktree is removed the snapshot's `.venv` points at nothing (`tmp/worktrees/approach-check.baseline` shows it today); resolve the link (`realpathSync`) before linking. It may be why runs still report baseline-only `flashcards` and `docs:publish` keys.

**State at the refill (2026-12-20, added after it):** holds. `seedWorktree` (`scripts/lib/verify-snapshot.ts:96`) links `join(from, link)` for `node_modules` and `.venv` (97), so a worktree seeded from a run worktree links to that worktree's link: `tmp/worktrees/approach-check.baseline/.venv` → `/workspaces/clarity-language/.claude/worktrees/approach-check/.venv` today, which dangles once that worktree is removed. Its callers are the baseline snapshot (`verify-snapshot.ts:133`) and `makeWorktree` (`scripts/lib/run-queue-procs.ts:616`). `scripts/unit-worktree.ts:183` has its own `seedWorktree`, which this part leaves alone.

**The change.**

1. In `seedWorktree` (`scripts/lib/verify-snapshot.ts:96`), link `realpathSync(join(from, link))` (add `realpathSync` to the `node:fs` import, line 27), so a seeded link always names the real folder.
2. Test in `scripts/lib/verify-snapshot.test.ts`: seeding from a checkout whose `.venv` is itself a link gives a link whose target is the real folder, not the first link.
3. Whether this explains the baseline-only `flashcards` and `docs:publish` keys a run's full `verify` reports is not part of the Definition of Done; say in the phase report what the next full `verify` of a run shows.

**Files:** `scripts/lib/verify-snapshot.ts`, `scripts/lib/verify-snapshot.test.ts`.

## Definition of Done

- Part 1: `npm test -- scripts/lib/test-files.test.ts scripts/lib/test-cache.test.ts scripts/lib/git-record.test.ts`
- Part 1: `npm test -- --test-timeout=20000 scripts/lib/design-search scripts/merge-drivers docs/grammar/.vitepress/composables docs/grammar/.vitepress/theme`
- Part 1: `npm run -s test-doc-reads` lists none of the newly matched files as not recorded
- Part 1: `npm run record-git -- --all --check` ends with its summary line
- Part 2: `npm test -- scripts/hooks/procedure-at-edit.test.ts scripts/hooks/deny-run-queue.test.ts`
- Part 3: `npm test -- --test-timeout=20000 scripts/lib/design-search/cost.test.ts scripts/lib/design-search/form-space.test.ts scripts/lib/design-search/dossier.test.ts scripts/lib/design-search/moves.test.ts`
- Part 4: `npm test -- scripts/lib/token-report-story.test.ts scripts/lib/token-report-misses.test.ts scripts/lib/token-report-meta-reads.test.ts`
- Part 5: `npm test -- scripts/fold-run-state.test.ts scripts/hooks/fire-log.test.ts`
- Part 6: `npm test -- scripts/lib/verify-snapshot.test.ts`
- `npm run verify -- --changed`
