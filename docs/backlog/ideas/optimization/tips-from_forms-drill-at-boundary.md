# Tips from forms-drill-at-boundary

**Status:** IDEA, 2026-12-23 (retro of `forms-drill-at-boundary.md`).
**Related:** `scripts/lib/machine-load.ts`, `scripts/lib/token-report-retro.ts`, `scripts/token-report.mjs`, `scripts/run-queue.ts`

One phase, one phase owner (`e1fb165f`), no subagents: 41 tool calls, 25 API calls, 1.05M weighted, $3.63, 139 min. The story's effort (`xhigh`) fitted: it is runner machinery, and the owner found that git's default list hides the old path of a file moved out of the boundary, which no check showed.

## Problem

1. **The machine stopped for about 2 hours during the full verify** (P1, calls 35 to 37): **about 119 critical-path minutes and about 285k weighted avoidable**. Without the stop, the run takes about 20 min.
   - `tmp/state/machine-load.jsonl` in the main checkout has a sample about every 31 s, then none from 10:25:45 to 12:25:34 (`intervalS` 7189.3), with three stories under way. No hook, memory-guard or finished-heavy-run line falls inside it. The only transcript lines found inside it are three in the `store-packs` session, two at 12:02 and one at 12:25:12. The likely reason is that the host slept and woke briefly (medium confidence); nothing on this machine records it.
   - This answers the phase report's open question. Less the stop (about 7,159 s), `store-packs`' baseline ran about 290 s of its recorded 7,451 s, and this verify waited about 310 s of its recorded 7,468 s. That remaining wait was behind other stories' runs in the one slot, and is not counted.
   - Tokens: the pause outlived the 1-hour prompt cache, so the turn of call 37 wrote 151k of context again. It cost 305k weighted, where the turns around it cost 20k to 28k.
   - Not counted: calls 38 to 40 (61k, part of it the landing commit) also looked for the reason and did not find it, since no tool named a stop (the retro pack now does, OPT-152). The pack showed it as *heavy lock: waited 124.5 min*.
   - It may have happened before: the same log has a sample with `intervalS` 1788.6 (2026-12-20, 19:08 to 19:38) while `rulings-knowing-channels` ran.

## Sketch

1. **Keep the host awake while a queue runs.** Either set the host's sleep timeout to never while on mains power, or have `scripts/run-queue.ts` hold a wake request on the host from its start to its stop (under WSL, a `powershell.exe` child that calls `SetThreadExecutionState`), released when the runner exits. Confidence: medium, since the reason for the stop is inferred; the host's own power log would settle it.
   **Tier:** `needs-user: a host setting, or the runner's machinery`

## Open questions

1. **Which way to keep the host awake?** (a) The host's power setting: no code, but it also holds when no queue runs. (b) A wake request held by the runner: only while a queue runs, but new runner machinery that must also release on a crash. **Recommendation:** (a) first, and (b) only if the machine must be free to sleep between queues (medium confidence).
