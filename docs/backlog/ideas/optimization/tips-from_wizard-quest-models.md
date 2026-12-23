# Tips from wizard-quest-models

**Status:** IDEA, 2026-12-23 (retro of `wizard-quest-models.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [token-report-story.ts](../../../../scripts/lib/token-report-story.ts)

One phase, one phase owner (`4aed8eb6`), no subagents: 41 tool calls, 29 API calls, 1.80M weighted, $6.22, 143 min, of which the machine was awake for about 23. The story's effort (`high`) fitted: the epic settled the design, and the owner chose how to build it.

## Problem

Tokens:

1. **Code read wider than its use while mapping** (P1, before the preflight commit in call 21), all by `cat` and `sed -n` in Bash: about 107k of carry where about 36k would do, so **about 71k weighted avoidable** (medium confidence on the cause; the needed part is an estimate).
   - `src/game/engine.ts` (call 13, 30k): whole, not edited. The model needed its turn rules, such as `tick`.
   - `src/game/host.ts` lines 277 to 704 (call 15, 27k): one hunk of that range was edited, near line 377.
   - `src/game/descriptions.test.ts` and `build.test.ts` (call 11, 25k): whole, not edited.
   - `src/game/memory.ts` and `context.ts` (call 14, 25k with an outline of `host.ts`): whole, not edited. The model imports only `whereIs` from the first.
   - Not counted: the quest, verb, record and world files the model is built from.

Time:

2. **The machine was suspended during the final full verify** (P1, call 39, 10:22:53 to 12:29:49): **about 120 critical-path minutes and about 470k weighted.** The pack books it as 123.6 min of heavy-lock wait, which it mostly was not.
   - `tmp/state/machine-load.jsonl` samples every 31 s, but has none from 10:25:45 to 12:25:34. The next sample's `intervalS` is 7189.3, so the same sampler process went on after the gap: it was frozen, not restarted.
   - Without those 119.8 min, the wait for the slot was about 3.8 min, behind the start baseline of `store-packs`, whose own logged run of 7451 s holds the same gap. The build then ran 195 s. The call should have taken about 7 min.
   - The prompt cache (1 hour) expired meanwhile, so call 40 wrote 251k of context again: 504k, against about 30k for the calls beside it.
   - The log shows two more such gaps since 2026-12-20 (29.8 min with a story under way, 180.4 min with none). Longer gaps where the sampler restarted are not counted, since they do not show a suspend.
   - What suspended the machine is unknown: the host's idle sleep, or the user. If the user did it, nothing here was avoidable.
   - The owner could not see the cause: `verify` printed only `7615s`, its log has no wait line, and the phase report says the cause was not found.

## Sketch

1. **Record the cause; add no text.** One more run of an open opportunity, whose proposed fix is a hook that answers a long code read before the preflight commit with the file's outline. Confidence: medium on the amount, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 71k weighted tokens per run`
2. **Keep the host awake while a queue runs.** Either the user turns off the host's idle sleep for queue hours, or `scripts/run-queue.ts` holds a wake lock on the host while a story is under way. From WSL that means a Windows helper process, which is untested here. Confidence: low, since what suspended the machine is unknown.
   **Tier:** `needs-user: a host power setting, or the runner's machinery`
3. **Name a suspend where the time is reported.** In `phaseLines` (`scripts/lib/token-report-story.ts`), read the load samples (`readSamples`, `scripts/lib/machine-load.ts`). For each sample inside the phase whose `intervalS` is over 5 min, add `machine suspended N min` to the phase's line, and take the overlap out of its heavy-lock wait. A sample with no `intervalS` follows a sampler restart and does not count. This saves no run time; it stops a retro from proposing lock fixes for a sleep. Confidence: high on the signal, medium on the shape.
   **Tier:** `needs-user: it changes the standing Phases output and its lock figure, not a new flag`

## Open questions

1. How should the machine be kept awake?
   - (a) a host power setting, made once by the user
   - (b) a wake lock the queue holds only while it runs

   **Recommendation:** (a), low: it needs no code, and it would show whether idle sleep was the cause.

## Ledger watch

OPT-051: harm, 1 `deny-stdin-read` fire (P1 call 20) denied `sed -i '…' $f` though the command's first line set `f=` to a literal path, so it could not block; 1 retry (call 21, about 21k); 0 `diagnose-background` fires; the fix is already an item in `follow-ups.md` (retro of `fragment-tags-same-form-pass.md`)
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
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
