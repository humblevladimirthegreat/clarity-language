# Tips from forms-drill-at-boundary

**Status:** IDEA, 2026-12-23 (retro of `forms-drill-at-boundary.md`).
**Related:** `scripts/lib/machine-load.ts`, `scripts/lib/token-report-retro.ts`, `scripts/token-report.mjs`, `scripts/run-queue.ts`

One phase, one phase owner (`e1fb165f`), no subagents: 41 tool calls, 25 API calls, 1.05M weighted, $3.63, 139 min. The story's effort (`xhigh`) fitted: it is runner machinery, and the owner found that git's default list hides the old path of a file moved out of the boundary, which no check showed.

## Problem

1. **The machine stopped for about 2 hours during the full verify** (P1, calls 35 to 37): **about 119 critical-path minutes and about 285k weighted avoidable**. Without the stop, the run takes about 20 min.
   - `tmp/state/machine-load.jsonl` in the main checkout has a sample about every 31 s, then none from 10:25:45 to 12:25:34 (`intervalS` 7189.3), with three stories under way. No hook, memory-guard or finished-heavy-run line falls inside it. The only transcript lines found inside it are three in the `store-packs` session, two at 12:02 and one at 12:25:12. The likely reason is that the host slept and woke briefly (medium confidence); nothing on this machine records it.
   - This answers the phase report's open question. Less the stop (about 7,159 s), `store-packs`' baseline ran about 290 s of its recorded 7,451 s, and this verify waited about 310 s of its recorded 7,468 s. That remaining wait was behind other stories' runs in the one slot, and is not counted.
   - Tokens: the pause outlived the 1-hour prompt cache, so the turn of call 37 wrote 151k of context again. It cost 305k weighted, where the turns around it cost 20k to 28k.
   - Not counted: calls 38 to 40 (61k, part of it the landing commit) also looked for the reason and did not find it, since no tool names a stop. The pack shows it as *heavy lock: waited 124.5 min*.
   - It may have happened before: the same log has a sample with `intervalS` 1788.6 (2026-12-20, 19:08 to 19:38) while `rulings-knowing-channels` ran.

## Sketch

1. **Keep the host awake while a queue runs.** Either set the host's sleep timeout to never while on mains power, or have `scripts/run-queue.ts` hold a wake request on the host from its start to its stop (under WSL, a `powershell.exe` child that calls `SetThreadExecutionState`), released when the runner exits. Confidence: medium, since the reason for the stop is inferred; the host's own power log would settle it.
   **Tier:** `needs-user: a host setting, or the runner's machinery`

2. **Name a machine stop in the retro pack.** Add `machineStops(samples, from, to)` to `scripts/lib/machine-load.ts`: each sample whose `intervalS` is over 300 and whose interval overlaps the span. Use `intervalS`, not the distance between lines: a restarted sampler's first line has none, so a time with no runner is not taken for a stop. `retroLines` in `scripts/lib/token-report-retro.ts` then prints, after Phases, a section only when there is one, such as `no load sample for 119.8 min from 2026-12-23 10:25, inside phase P1: the machine probably stopped; the phase's minutes and lock waits include it`. The Phases line keeps its format. `scripts/token-report.mjs` passes the samples in. Test it with this run's sample and with a restarted sampler. It does not prevent the cost: it stops a retro from blaming the heavy lock, or another story's build, for it. Confidence: medium.
   **Tier:** `unattended`

   No probe: no transcript, hook or report shows a stop reliably.

## Open questions

1. **Which way to keep the host awake?** (a) The host's power setting: no code, but it also holds when no queue runs. (b) A wake request held by the runner: only while a queue runs, but new runner machinery that must also release on a crash. **Recommendation:** (a) first, and (b) only if the machine must be free to sleep between queues (medium confidence).

## Ledger watch

OPT-051: not exercised, the owner's heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-060: not exercised, no follow-ups refill; the owner only read and appended to `follow-ups.md`
OPT-065: helped, 1 `lookup-chain` fire (10:20:34, after the lookup turns of calls 26 to 28); the later lookups before the verify came as parallel calls (32 with 33) or several searches in one command (34), with no flagged chain after it
OPT-071: not exercised, no flagged chain after the first fire, so no second fire was due
OPT-123: not exercised, trigger not met: past 150k context the owner made 2 lookup-only turns in a row (calls 39 and 40, 40k)
OPT-149: not exercised, the owner ran no `engine-diff` or drill; the probe matched the drill's name in other text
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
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
OPT-148: not exercised, probe matched nothing
