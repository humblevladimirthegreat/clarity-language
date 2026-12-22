# Tips from generic-ui-gate

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-gate.md`).
**Related:** [probe.ts](../../../../src/interpret/probe.ts), [solver.md](../../../meta/solver.md), [agent-permissions.md](../../../meta/agent-permissions.md)

One phase, one phase owner (`02670d22`), no subagents: 55 tool calls, 37 API calls, 1.35M weighted, $4.21, 22 min. No finding is on time: the two long gaps (3.4 and 5.0 min) were C1's `verify --changed` and the phase's one full verify; the run waited 1.4 min on the heavy lock in all.

## Problem

1. **A scratch harness for `sayStands` verdicts, written again probe by probe** (token). P1 wrote `tmp/scratch/gate-probe.ts` to `gate-probe7.ts` (calls 14, 16, 25, 27, 47 and 48 among them). Each repeats the same imports, and most the same `appendTurn` / `readText` / `sayStands` loop. About 95k weighted was avoidable, in three turns that did nothing else:
   - Call 26 (34k): a `sed` over `gate-probe3.ts` to catch errors per case and change one word, then a rerun.
   - Call 27 (24k): `gate-probe4.ts`, to print the `fired` program lines and what was left for sentences of the kind probe 3 had just asked about.
   - Call 48 (38k): `gate-probe7.ts`, much the question of `gate-probe6.ts` with other say words.

   A shared command that reports a failing case and goes on, and prints verdict, left and program lines together, would have needed few or none of the three. The other probes shared their turn with reads the phase needed, or followed from what it had learned, so they are not counted.

   The retro of `agent-permissions-core.md` found the same cause (about 90k) under the key used below. Its tips file was since deleted and the ledger holds no such key, so this is the second sighting. The existing commands stop short: `node scripts/reading.mjs probe` runs many cases, reports a failing one and has `--program` and `--terms`, but asks only `follows`, `couldBe` and `fill`, never `sayStands`. `npm run permissions` gives a verdict, but for one call on one log at a time.

## Sketch

1. Give `reading.mjs probe` a line for an act, such as `! zazozon d<src/a.ts> vobohal balazun.`, that asks `sayStands` and prints the verdict and what was left. `parseProbe` and `runProbeCase` (`src/interpret/probe.ts`) would hold it, with the `Name:` line before it as the asker, as for a `?` line; `--program` and `--case` should apply to it too. Name it in the command's `--help`. One file then replaces a set of scripts:

   ```
   --- a set ban reaches a named recipient
   policy: zazozon dual gavonal vobohal hwovul.
   policy: z<src/a.ts> gavonal.
   ! zazozon d<src/a.ts> vobohal balazun.
   ```

   Confidence: medium. Fix size: small, `src/interpret/probe.ts`, its help and a test.
   **Tier:** opportunity: scratch-say-stands-harness, about 95k weighted tokens per run that probes permission verdicts

## Open questions

1. Where should the verdict line live: in `reading.mjs probe`, or in a script of its own, as the earlier retro recommended? The probe command already has the case format, the per-case errors and the program view, and `AGENTS.md` asks to extend a script before writing a parallel one. **Recommendation:** `reading.mjs probe`. Confidence: medium.

## Ledger watch

OPT-051: not exercised, 17 heredoc calls matched the probe; 0 `deny-stdin-read` and 0 `diagnose-background` fires, and none ran to its timeout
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
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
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
