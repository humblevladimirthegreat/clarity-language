# Tips from the run of runner-idle-and-pause

**Status:** IDEA, 2026-12-19.

The run used six phases against a first estimate of 4, $42.23, 14.9M weighted tokens and 154 owner minutes, with three leaves in phase 1 and owners under `transport` `session`. Most of its overrun is the work itself (runner machinery and its test suites), but two causes repeat across phases: the worktree's `AGENTS.md` loaded a second time in every owner, and runner test runs that hung with no per-test timeout. The one-lookup chains after each owner's `lookup-chain` fire (P4 calls 29-31 99k and 61-63 79k, P5 67-69 84k and 118-120 62k, P6 27-31 117k) meet OPT-071's trigger. That goes in the `promote` line below and is not written up as a separate finding.

## Problem

### Token findings

1. **The worktree's `AGENTS.md` loaded again in every phase owner** (open opportunity `worktree-agents-md-reloaded`). Each owner ran as a subagent of the driver session with the main checkout as its cwd, so its first Read under the run worktree added that worktree's `AGENTS.md` (31.5k chars, about 8k tokens) as nested memory. The reports of phases 1, 2 and 3 name it, and phases 4 to 6 took the same launch path. That is about 8k carried over roughly 460 owner API calls plus six cache writes, about **400k weighted tokens**, where it should cost 0. It also took context the owners needed: P1 reached 179k before its first edit and sent C5 to phase 2, and P3 had 73k left, too little for C8.

### Time findings

2. **Runner test runs that hung, with no per-test timeout.** The changed waits left some tests waiting for ever.
   - P4 call 44 ran every `run-queue*` test file with no `--test-timeout`. The owner sat 11.0 min until the Bash timeout, when `diagnose-background` fired at 16:36. It then killed the run and reran with `--test-timeout=20000` (call 48), and one run named every failure.
   - P5 call 75 (`timeout 120` on the driver tests) hung 2.4 min. Calls 79-80 split it by test name. Call 85, a 56-file run with no per-test timeout, then hung 7.4 min, and call 88 looped over the files one at a time to find the two hung tests.

   That is about **20 critical-path minutes**, and about 350k weighted tokens of kill, bisect and rerun turns at 200k-230k context (P4 calls 44-47, P5 calls 75-90). With `--test-timeout` on the first run of each, each phase would have spent about 1 min and one run. The `npm-test-file` warning in `scripts/hooks/procedure-at-edit.mjs` names `timeout 90` and `--test-name-pattern`, which bound the whole run and leave the agent to find the hung test by hand. It does not name `--test-timeout`, which fails the hung test and names it. The warning also fires only on a `*.test.ts` edit, and P4's hang came right after an edit of `scripts/lib/run-queue-world.ts`, the runner's fake world, before any test edit.

## Sketch

1. **`worktree-agents-md-reloaded`**: the fix the opportunity already names (a `claudeMdExcludes` pattern in `.claude/settings.json`, or launching the driver's owners with the run worktree as their cwd in `scripts/lib/launch-requests.ts`).
   **Tier:** opportunity: worktree-agents-md-reloaded, about 400k weighted tokens per six-phase run under `transport` `session` (about 70k per phase).

2. **Name `--test-timeout` in the `npm-test-file` warning, and fire it on the runner's fake world.** In `scripts/hooks/procedure-at-edit.mjs`, change the `npm-test-file` text from *find the test with `--test-name-pattern=NAME`* to *run several files with `--test-timeout=20000`, so a hung test fails and names itself in the one run*. Widen its `applies` to `scripts/lib/run-queue-world.ts`, whose changes hang the runner's tests. Include a test of the new path. Confidence: high on the wording, since P4's own rerun with `--test-timeout=20000` found every failure in one run; medium on the path.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /npm test -- .*run-queue/` or `hook diagnose-background`

## Open questions

1. Should `scripts/test.mjs` give a run of named files a default per-test timeout (say 60 s), so nobody has to remember the flag? A hang would then cost 1 min with no warning at all. TEST_RUN_TIMEOUT_MS (15 min) caps the whole run, not one test. The options are (a) the warning alone (sketch 2), or (b) a default `--test-timeout` for named-file runs as well, with `0` to turn it off.
   **Recommendation:** (b) as well as (a), medium confidence. It changes `npm test`'s default, so it is for the user: **Tier:** needs-user: changes the default of `npm test` for every caller.

## Ledger watch

OPT-011: not exercised, the probe matched loop variables and `pkill` of hung tests; no stdin hang on an empty variable, and no wait after a final report
OPT-051: no effect, `diagnose-background` fired twice (P4 16:36, P5 17:09), each only when the hung test call reached its Bash timeout (11.0 min in P4). P4 then killed the run and reran it scoped, P5 went on to hang again (7.4 min); no heredoc call timed out
OPT-055: helped, P2 edited `backlog-schemas.ts` twice, raised the store version with its upgrade step (C7), and ran `record-git -- --all --check`; nothing worked out by hand
OPT-059: helped, P2's `verify --since` (call 40) failed a meta-docs key; the owner reran `lint:meta-docs` on the one file (call 42), not the scoped verify
OPT-065: no effect, `lookup-chain` fired once per owner (6), and one-lookup chains of 50k-117k still followed in P4, P5 and P6
OPT-071: promote, after each owner's fire its one-lookup chains cost 50k weighted or more: P4 calls 29-31 (99k) and 61-63 (79k), P5 67-69 (84k) and 118-120 (62k), P6 27-31 (117k) and 96-98 (50k)
OPT-085: not exercised, P1 started its three leaves in one wave within the cap; no nudge, no memory shortage
OPT-088: helped, all three P1 workers (C1, C3, C4) ended with `verify --changed`, and P1's full verify (call 74) found nothing in their files
OPT-097: not exercised, P1's three test-running leaves started in one wave (`unit-worktree -- add C1 C3 C4`), so no leaf waited for a later one
OPT-109: no effect, `size-before-reading` fired once, in P6 at 17:44, near the end of an 11-minute phase whose map was done; P1-P5 ran `outline --cluster` with no fire
OPT-110: helped, P2 and the run merger ran `record-git -- --all --check` after the raise and recorded what it named; no later verify failed on a recording (P3's one `record-git` was a new scene case). P2 ran it twice (about 76 s) because the first run was piped through `tail`
OPT-111: not exercised, a phase owner edited `runner-ui.test.ts`; no test replaced a global or broke another in its shard
OPT-114: helped, owners ran `sed -i` on watched files 10 times, and no later Edit or Write was refused (no `edit-fail` flag in any transcript)
OPT-116: helped, each of the six owners read its saved own-phase print in one Read at call 4 (9k), with no refused Read and no rerun; each spent one extra `wc -l` call on it
OPT-118: helped, 16 test-file edits by workers and owners; no scoped verify failed the cite-backlog lint or `epic-folders.test.ts`
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing

## Sizes

- `runner-pause-now.md`: left at 1, though it should go to 3. `resize` and `resize-candidates --all` both refused: the backlog store is at version 14 and the code at 15 in the main checkout, and 16 in the run worktree. It does the same kind of work as this story: waits and stops in the runner machinery under both transports, the runner's test suites, status and UI, and `queues.md`. Its Definition of Done has eight such items, and this story ran 6 phases against 4. Run `npm run backlog -- resize runner-pause-now 3 --after runner-idle-and-pause` once the store is upgraded.
- No other open story could be listed outside the epic, because `resize-candidates --all` refused in the same way.
