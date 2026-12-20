# Tips from highlight-pages

**Status:** IDEA, 2026-12-19, the retro of `highlight-pages.md` (one phase, 2.27M weighted, 25 min).

## Problem

1. **Stopping a detached preview server took five turns at 196k context.** For the screenshots, P1 (a78177e2) started `vitepress preview` detached, `( npx --no-install vitepress preview docs/grammar --port 4199 > … 2>&1 &)` (call 91), so it had no task id or pid. Stopping it took calls 101 to 105, about 21k weighted each, about 104k in all. `pkill -f` was denied (call 101), which is correct. `pgrep -af` listed the three pids (102). Then `kill 2216962 2216961 2216947; sleep 1; pgrep -af "port 4199" || echo stopped` (103) was also denied as "kill on what pgrep finds by name", although it killed literal pids and its `pgrep` only checked afterwards. Calls 104 and 105 then killed the pid and checked again. Started with `run_in_background` and stopped with `TaskStop`, it would have taken one call, about 21k. About 83k was avoidable: about 40k of it from the misjudged deny, the rest from the detached start.

## Sketch

1. **Pass a `kill` of literal pids beside a listing `pgrep`** (`scripts/hooks/deny-pattern-kill.mjs`, `patternKill`). Deny `kill` beside `pgrep`/`pidof` only when the kill has a target that is not a literal number (a `$(…)`, a backtick, or no targets, as after `xargs`). A `kill` whose every target is a literal pid or `-<pgid>` passes. Add the exact command from call 103 to the test's pass list, and keep `kill $(pgrep -f x)` and `pgrep x | xargs kill` denied. Confidence: high.
   **Tier:** needs-user: it narrows a deny hook, which the *Unattended* kinds do not include.
   **Probe:** `hook deny-pattern-kill`
2. **Nudge a detached background start toward `run_in_background`**: a once-per-agent advisory nudge (PreToolUse on Bash, never a deny) when a command backgrounds a process inside a subshell, `( … & )`, or ends in `&` without keeping `$!`. It would say: start a server you will stop later with `run_in_background` and stop it with `TaskStop` and its task id, or print `$!` and `kill` that pid. This could be a new `scripts/hooks/nudge-detached-start.mjs` registered in `.claude/settings.json`, with a test that uses call 91's command. Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /&\s*\)|&\s*$/` or `hook deny-pattern-kill`

## Open questions

- **Nudge or agent sentence for sketch 2?** The nudge reaches every agent at the moment it detaches a process. A sentence in `.claude/agents/phase-owner.md` would also reach owners only, and it would be read long before call 91. **Recommendation:** the nudge, since it is the earlier carrier and fires only when the case comes up (medium).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout (the two 47 s and 66 s docs builds moved to the background on their own and finished), and the owner stopped its preview server before its report
OPT-051: not exercised, 14 heredoc calls, none ran to its timeout, and neither `deny-stdin-read` nor `diagnose-background` fired
OPT-060: not exercised, not a follow-ups refill: the owner only appended one item (calls 114 to 115)
OPT-065: no effect, after its fire at call 14 the owner batched calls 15 to 17 in one turn, but its later one-lookup chains (calls 19 to 21, 30 to 32, 33 to 35) still cost 92k weighted
OPT-071: promote, P1's one-lookup chains after its `lookup-chain` fire cost 92k weighted (calls 19 to 21, 30 to 35), over the 50k trigger
OPT-122: helped, `lookup-chain` fired at call 14 on a real chain (calls 12 to 14) and not on the opening (calls 1 to 4)
OPT-123: not exercised, past 150k context the owner's longest run of one-lookup turns was 3 (calls 80 to 82, about 76k), under the 10-turn trigger
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
