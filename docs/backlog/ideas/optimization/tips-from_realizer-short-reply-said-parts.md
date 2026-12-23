# Tips from realizer-short-reply-said-parts

**Status:** IDEA, 2026-12-23 (retro of `realizer-short-reply-said-parts.md`).

One phase, one phase owner (`9c14bdcd`), no subagents: 48 tool calls, 31 API calls, 1.1M weighted, $3.56, 29 min. The story's effort (`high`) fitted.

## Problem

1. **Two commands read a stdin that never closes, until the 120 s Bash timeout**: about **52k weighted tokens** and **4 critical-path minutes**, where both should have cost nothing. Each command also held a heredoc, so its stdin stayed open. `deny-stdin-read` let both through: run on the two commands, its `stdinReader` returns null.
   - P1 call 30: `npx --no-install tsx -e "" ; cat > … <<'EOF'`. The empty script opened a prompt. The owner killed it and sent the reads and the probe again (calls 31 and 32, one API call, 26k).
   - P1 call 36: `grep -n "degree" $(grep -rln "export function context\|…" src/realize) | head`, then a `python3` heredoc and the tests. The inner `grep` found no file, so the outer one read stdin. The owner killed it and waited for the rest of the command (call 37, 26k).

   `diagnose-background` fired after both, and the next call killed the process each time. `phase-owner.md` already warns of an empty file list, and the owner named that rule itself after the second hang, so another sentence there would not help.

## Sketch

1. **Deny an empty `tsx -e` beside a heredoc.** In `scripts/hooks/deny-stdin-read.mjs`, `stageReadsStdin` knows bare `node`, `python` and `python3` only. Add `tsx`, also behind `npx` and its flags, with no script or with an empty `-e` or `--eval` argument. Test it with call 30's command; a `tsx -e` with a script and a `tsx <file>` must both pass. Confidence: high.
   - **Tier:** unattended
   - **Probe:** `bash /tsx (-e|--eval) (""|'')/`
2. **Deny a filter whose only file is an unquoted list from a search, beside a heredoc.** In the same hook, `liftSubstitutions` counts every `$(…)` as a file. Treat an unquoted `$(grep -l …)`, `$(git grep -l …)`, `$(rg -l …)` or `$(find …)` as a list that may be empty, and name `</dev/null` in the reason; keep `$(cat list)` and the rest as they are. Test it with call 36's command. Confidence: low, since most such searches find a file, and OPT-051 is already `regressed` for denying a `$f` that was set.
   - **Tier:** deferred: a later retro finds another call that hung because a `$(…)` file list came back empty
   - **Probe:** `bash /grep [^|;]*\$\((git )?(grep|rg) -[a-zA-Z]*l/`

## Open questions

1. How should the hook treat a file list that may be empty?
   - (a) deny it, as sketch 2 says, at the cost of a resend each time the search would have found a file
   - (b) leave it to `diagnose-background`, at about 2 minutes and 26k a hang

   **Recommendation:** (b) until the cause comes back, medium: this run has one such hang, and earlier false denials cost about 15k to 33k each.

## Ledger watch

OPT-051: helped, 2 `diagnose-background` fires (calls 30 and 36, each at its 120 s timeout), and the next call killed the hung process both times, with no `ps`; 0 `deny-stdin-read` fires, which missed both hangs (about 4 min, 52k)
OPT-120: not exercised, its probe matched only the 2 `diagnose-background` fires, both on stdin hangs; no runner test file ran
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
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
