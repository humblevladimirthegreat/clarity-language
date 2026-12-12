# Tips from the lean-tests-git-mocks run

**Status:** IDEA, 2026-12-12. Written by the retro after the `npm run run-queue` run of `lean-tests-git-mocks.md`: four phases, 2026-12-12 15:06 to about 17:25 UTC, phase 4 in two launches around a 21.5-minute hold for the user's decisions.
**Related:** [npm-ci.mjs](../../../../scripts/npm-ci.mjs), [test-times.ts](../../../../scripts/test-times.ts)

## Problem

The run cost 15.6M weighted tokens ($44.98). Most of that was the task: 21 leaves moved some 60 modules onto `GitRun` and their tests onto `mockGit`. Two causes qualify, both on tokens. No time cause reached 5 critical-path minutes: the npm-ci incident below cost about 2 minutes, and C12a's second scoped verify, run where the `lint:meta-docs` rerun line it was shown would have done, cost about 3.

Tokens:

1. **A brief ran `npm ci` through the shared `node_modules` and crashed every P1 worker's edit hook (about 0.7M weighted tokens, about 2 critical-path minutes).** The P1 owner's C7 brief told the leaf to check that `scripts/npm-ci.mjs` still loads by running `node scripts/npm-ci.mjs --help`. The script reads no arguments, so it ran a real `npm ci` in worktree C7. That worktree's `node_modules` is a symlink to the main checkout's, so the install emptied the shared one. From 15:19:34 to about 15:21:30, `scripts/hooks/procedure-at-edit.mjs` could not import `tsx`, and a crashed hook blocks the call. All ten parallel workers lost calls to it: 62 calls in all, 5 to 8 per worker, at 8 to 16k weighted each. Those were 25 blocked Edits and Bash writes (the pack's `edit-fail` flags in C2, C4, C6, C9, C11, 87k), node_modules probes (`ls`, `ps aux`, an `until` loop; chains in C3, C4, C7, C8, 61k), and retries. C7 stopped early with an URGENT report, and the owner reinstalled (calls 66 to 68) and started a C7 resume, which read its context again. It should have cost nothing: reading the script's 20-line header shows it has no `--help`.
2. **Phase owners hunted for the last full run's test times outside the run worktree (about 110k weighted tokens).** A fresh run worktree has no `tmp/logs/test-times-*.json`, so `npm run test-times` exits 1 there (`no times in tmp/logs`). To pick the slow git test files, the P1 owner found and copied the main checkout's files in two stretches: calls 13 to 16 (`test-times --help`, `ls -t ../../../tmp/logs`, `head -c` of two JSON files), and calls 46 to 48 (a `find` over every worktree for the newest `test-times-1.json`, then `cp`), plus calls 28, 38 and 87. The P2 owner did it again (calls 6 and 7, and 74), and the P3 owner once (call 57). It should have cost one `test-times` call a phase, about 15k each.

## Sketch

1. **`scripts/npm-ci.mjs` refuses arguments.** Before taking the heavy lock, `-h` or `--help` prints its header's two sentences (what it runs, and that it takes no arguments) and exits 0. Any other argument prints one line on stderr and exits 2. Neither runs npm. The queue runner calls it with no arguments, so its run is unchanged. Add a test that spawns it with `--help` and with `--bogus` in a temp directory and asserts that no `npm` started (no `node_modules` appears). Confidence: high.
   **Tier:** unattended
   **Probe:** `bash /npm-ci\.mjs/`
2. **`scripts/npm-ci.mjs` refuses to run through a linked `node_modules`.** When the checkout's `node_modules` is a symlink, it exits 1 with a line naming the checkout that owns the target and telling the caller to run it there. Unit worktrees link the main checkout's install, so any `npm ci` there empties it for every session. Confidence: medium. Before this lands, check whether the run worktree's dependency sync ever meets a linked `node_modules`.
   **Tier:** needs-user: it changes when the runner's dependency sync may run, and it adds a refusal to a script the queue calls
   **Probe:** `bash /npm-ci\.mjs/` or `bash /npm ci\b/`
3. **`npm run test-times -- --main` reads the main checkout's `tmp/logs`.** With `--main`, `scripts/test-times.ts` reads `test-times-*.json` from `mainCheckoutRoot`'s `tmp/logs` in place of its own. With `--write`, it refuses `--main` (exit 2), so a worktree never writes the main checkout's times as its own. The exit-1 line (`no times in tmp/logs`, line 123) adds `; the main checkout's last full run: add --main` when that checkout has the files. Its other output is unchanged. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /\.\.\/\.\.\/\.\.\/tmp\/logs|clarity-language\/tmp\/logs\/test-times|test-times -- --main/`

## Open questions

1. **What `npm-ci.mjs` does with an argument.** Options: (a) handle `--help`, and exit 2 on anything else (sketch 1); (b) exit 2 on any argument with no help text. **Recommendation:** (a). Every other script here answers `--help`, so agents will try it again. Confidence: high.
2. **A flag or an automatic fallback for `test-times`.** Options: (a) `--main` (sketch 3); (b) fall back to the main checkout's logs with a note on stderr when the worktree has none. **Recommendation:** (a). A silent fallback would let a later full run's absence go unnoticed, and the exit-1 line naming the flag reaches the owner in one call. Confidence: medium.

## Ledger watch

OPT-026: not exercised, a queue run has no runner transcript
OPT-051: not exercised, 0 deny-stdin-read or diagnose-background fires; none of the 136 matched heredoc calls (P1 to P4 workers and owners) ran to a timeout, and C2's heredoc that "never ran" was blocked by the crashed edit hook
OPT-066: not exercised, no full verify or `token-report.test.ts` run waited on the token-report shard (P4's slowest shard 99 s); C16b cut that file to one real-repo test
OPT-068: helped, C10's wait loop (P1, call 67) ended at the verify line after 3.1 min, not its 270 s
OPT-070: not exercised, no session's `verify --changed` ran on a clean tree (0 "checked nothing" results)
OPT-072: helped, 16 calls in P1 and P2 workers (C10, C12a, C13b and others) timed tests with `npm test -- --times`; none piped a spec reporter, and none failed from it
OPT-076: helped, the P1 and P2 gates reused the owner's full run (1.0 and 0.5 min, against 2 to 8 before); phases 2 and 3 met no test failure a skipped run would have caught
OPT-077: not exercised, no edit under `docs/grammar/`; the probe matched only text inside C12b's test-editing script
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
