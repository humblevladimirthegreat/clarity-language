# Tips from wizard-descriptions

**Status:** IDEA, 2026-12-23 (retro of `wizard-descriptions.md`).

One phase, one phase owner (`a29e50db`), no subagents: 59 tool calls, 35 API calls, 1.61M weighted, $5.06, 24 min. The story's size and effort (`high`) fitted.

## Problem

Tokens:

1. **The owner read code bodies wide before its first code edit**, all by `cat` and `sed -n` in Bash. The four reads below cost about 102k of carry, where about 42k would do, so **about 60k weighted avoidable** (high confidence on the cause, medium on the amount, since each call's carry is split by file size).
   - **`src/game/host.ts` (calls 14 and 15, about 50k of carry):** lines 28 to 722, for an edit of about 46 lines. The outline from call 12 and the functions edited would have cost about 28k.
   - **`src/interpret/actions.ts` (call 16, about 22k of its 32k):** 336 lines, not edited. The declarations the test calls would have cost about 7k.
   - **`src/interpret/view-audit.test.ts` (call 17, about 16k of its 39k):** whole, not edited. A grep for its use of the descriptions would have cost about 2k.
   - **`src/game/scene.ts` and `context.ts` (call 20, about 14k of its 23k):** whole, not edited. About 5k would do.
   - Not counted: `verbs.ts` (call 9), since the story describes every handler in it, and `world.ts`, `objects.ts` and `types.ts` (call 12), which the new test's worlds are built from.

Time: no finding. The heavy lock held the run up for at most 3.8 min over 2 runs, under the 5 min that counts.

## Sketch

1. **The ledger's fix for wide reads while mapping still fits**: before the preflight commit, a hook answers a long read of a code file, by Read, `cat` or `sed -n`, with its outline. Every wide read here was in Bash, so a hook on Read alone would have caught none. Confidence: high on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 60k weighted tokens per run`

## Open questions

- **Should that hook deny the read, or let it through with the outline added?** `verbs.ts` had to be read whole here, so a flat deny would have blocked a needed read. **Recommendation:** deny once per file, with the outline in the reason, and let a second read of that file through. Confidence: low. A new deny hook is the user's to decide.

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; the 18 matched heredoc calls ran with no timeout
OPT-146: helped, the `test-doc-reads` warning fired once (08:23, on the first new test file); the owner recorded all 4 changed test files in one `--write` (08:29) and committed the record with them; no `verify -- --since` ran in the phase to test that part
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
OPT-139: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-142: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
