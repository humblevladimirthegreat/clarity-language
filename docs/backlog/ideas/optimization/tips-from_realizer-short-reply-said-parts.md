# Tips from realizer-short-reply-said-parts

**Status:** IDEA, 2026-12-23 (retro of `realizer-short-reply-said-parts.md`).

One phase, one phase owner (`9c14bdcd`), no subagents: 48 tool calls, 31 API calls, 1.1M weighted, $3.56, 29 min. The story's effort (`high`) fitted.

## Problem

1. **A command read a stdin that never closes, until the 120 s Bash timeout**: about **26k weighted tokens** and **2 critical-path minutes**, where it should have cost nothing. The command also held a heredoc, so its stdin stayed open. `deny-stdin-read` let it through: run on the command, its `stdinReader` returns null.
   - P1 call 36: `grep -n "degree" $(grep -rln "export function context\|…" src/realize) | head`, then a `python3` heredoc and the tests. The inner `grep` found no file, so the outer one read stdin. The owner killed it and waited for the rest of the command (call 37, 26k).

   `diagnose-background` fired after it, and the next call killed the process. `phase-owner.md` already warns of an empty file list, and the owner named that rule itself after the hang, so another sentence there would not help.

## Sketch

1. **Deny a filter whose only file is an unquoted list from a search, beside a heredoc.** In `scripts/hooks/deny-stdin-read.mjs`, `liftSubstitutions` counts every `$(…)` as a file. Treat an unquoted `$(grep -l …)`, `$(git grep -l …)`, `$(rg -l …)` or `$(find …)` as a list that may be empty, and name `</dev/null` in the reason; keep `$(cat list)` and the rest as they are. Test it with call 36's command. Confidence: low, since most such searches find a file, and OPT-051 is already `regressed` for denying a `$f` that was set.
   - **Tier:** deferred: a later retro finds another call that hung because a `$(…)` file list came back empty
   - **Probe:** `bash /grep [^|;]*\$\((git )?(grep|rg) -[a-zA-Z]*l/`

## Open questions

1. How should the hook treat a file list that may be empty?
   - (a) deny it, as sketch 1 says, at the cost of a resend each time the search would have found a file
   - (b) leave it to `diagnose-background`, at about 2 minutes and 26k a hang

   **Recommendation:** (b) until the cause comes back, medium: this run has one such hang, and earlier false denials cost about 15k to 33k each.
