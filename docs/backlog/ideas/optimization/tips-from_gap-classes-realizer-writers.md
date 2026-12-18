# Tips from the run of gap-classes-realizer-writers.md

**Status:** IDEA, 2026-12-18, from the retro of `gap-classes-realizer-writers.md` (one phase, one phase owner, no subagents, 2.36M weighted tokens, 34 min, $6.34).

## Problem

1. **A hung `realize view` probe, stopped by name before by its task id** (about 90k weighted tokens avoidable, about 2.5 min on the critical path). P1's owner `a424e0c6` ran a `for s in …; do npm run -s realize -- view "$s" | grep …; done` loop with no `timeout` (call 71, at 190k context). Its `xol xer` item ran on the CPU until the Bash tool's 120 s timeout moved it to the background (task `bx3q3y8xv`); `diagnose-background` reported `running (using CPU)` but said nothing on how to stop it, since its stop sentence covers only a reader blocked on stdin. The owner then spent calls 75-79 (about 113k, each at 196-200k context) on `pkill -f` (denied by `deny-pattern-kill`), `pgrep`, `kill` on a pgrep result (denied again), and `kill` on the pid by hand. One `TaskStop bx3q3y8xv` (about 21k) would have done it, and the same probe under `timeout 40` (calls 80-81) took about 6 s an item. The owner's own *Inefficient* line names it.

The owner's one-lookup chain after its `lookup-chain` fire (calls 40-43, 63k) is OPT-071's cause and goes under *Ledger watch*. The second `round-trip --variants --all-gaps` (call 89) confirmed D5 after C2's edits, so it was needed.

## Sketch

1. In `scripts/hooks/diagnose-background.mjs`, `diagnose()`: when no process is stuck on stdin but one is `running (using CPU)`, end the message with *A process still using CPU after the timeout is likely looping: stop the task with TaskStop <id> (never pkill or a pgrep result), and rerun a probe of it under `timeout 40`.* With a case in `scripts/hooks/diagnose-background.test.ts` beside the stdin one. About 10 changed lines. Confidence: medium.
   **Tier:** unattended. **Probe:** `hook diagnose-background` or `hook deny-pattern-kill`

## Ledger watch

OPT-011: not exercised, the one timeout in P1 (call 71) was a CPU-bound `realize view`, not an empty file variable; every `$f` call set `f`, and P1 reported and ended in turn
OPT-051: no effect, `diagnose-background` fired twice for P1's owner: on the deliberately backgrounded baseline (call 6), and on the hung probe (call 71), after which the owner spent 5 calls (113k) on pkill and pgrep instead of TaskStop; no `deny-stdin-read` fire and no heredoc ran to a timeout
OPT-065: no effect, `lookup-chain` fired for P1's owner near call 12, and its one-lookup chains went on after it (calls 40-43 at 63k, 70-73 at about 99k)
OPT-071: promote, P1's owner ran a flagged one-lookup chain of 63k after its `lookup-chain` fire (calls 40-43), past the 50k trigger
OPT-094: no effect, `guard-long-read` refused P1's owner's whole Read of its saved story-and-procedure output once (call 4); call 5 then read the rest of it with `limit` (8k, needed), one extra turn (6k)
OPT-109: not exercised, `size-before-reading` did not fire for P1's owner; it ran `outline --cluster` on its own at call 18
OPT-113: helped, P1's owner ran `test-doc-reads --write` (call 66) before `verify --changed` (call 67), and its one full `verify` (call 105) followed C3's edits and passed
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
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

## Sizes

The finished story ran 1 phase against a first estimate of 4, and the map forecast 1 came close: the miss was the writer's. Its epic `engine-gap-classes.md` has no open story left, and no open story outside it does the same kind of work (realizer writers over engine call paths with gap-class checks): the `design-search-*`, `effect-*`, `forms-*`, `recall-*`, `simplify-joins-*` and `optimization.md` stories are other work, so all are left alone.
