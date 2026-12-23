# Tips from store-slice

**Status:** IDEA, 2026-12-23 (retro of `store-slice.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

Two phases, two phase owners (P1 `a0fa9391`, P2 `0a2b8260`), no subagents: 106 tool calls, 64 API calls, 2.8M weighted, $8.83, 55 min, all on the critical path. The effort (`xhigh`) fitted: a slice that leaves out a needed rule makes the solver answer wrongly with no other check failing.

## Problem

Tokens:

1. **P1 read interpreter code in long slices while mapping** (`owner-reads-code-whole-while-mapping`): **about 100k weighted avoidable** (medium confidence on the cause, low on the total).
   - Calls 14, 16, 17, 21, 25, 26, 30, 31 and 32 printed long ranges of `solve.ts`, `translate-types.ts`, `translate-conditions.ts`, `translate-facts.ts`, `match.ts`, `translate.ts`, `actions.ts`, `translate-body.ts` and a test, by `cat`, `sed -n` or a wide `grep`. Their carry was about 163k.
   - P1's only edit in `src/interpret/` was one `export` in `translate-helpers.ts`.
   - The owner did need to learn which rules the solver runs, the epic's open risk. Its probes (calls 18, 27, 28, 33 and 34) answered that. Outlines, the named declarations and those probes would have needed about 60k of reading.
   - The first edit came at 244k of the 300k context.

Time:

2. **P1 waited on a one-off solver script over 119 goals** (`tmp/scratch/slices.ts all`): **about 7 critical-path minutes avoidable** of about 10.5 spent (medium confidence).
   - Call 49 ran it in the foreground, behind the six-goal set and through `tail -12`, on a rule map no run had tested yet. It hit its 300 s timeout (21:00:22 to 21:05:48) and was killed in call 50. The six goals had already shown that the map linked too much, and calls 52 to 54 then changed it.
   - Call 55 ran the script again in the background, rightly. Calls 57 (`sleep 100`) and 58 (`sleep 200`) then waited about 5 min for it. The lints and the scoped check (calls 59 and 60, about 3 min) started only after that.
   - It should have cost about 1 min for the six goals in call 49, then about 2.5 min of waiting, with the scoped check run beside the long script.

## Sketch

1. **The open opportunity again.** This run adds no new shape for its fix: a read hook that answers a long read of a code file before the preflight commit with its outline. Most of these reads were Bash slices, so the hook must see `cat` and `sed -n`. Confidence: medium on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 100k weighted tokens`
2. **Run the long set of a one-off script last, and beside the checks.** In `.claude/agents/phase-owner.md`, *Harness*, extend the bullet on calls that time out with: *Run a one-off script on a few cases until they come out right, then on the full set with `run_in_background`, and run the cluster's scoped check meanwhile instead of a `sleep`.* No hook can tell a long scratch script from a short one before it runs, so the agent file is the first carrier that holds this. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /\bsleep \d{3,}/`

Not proposed:

- The rule map's five rounds (P1 calls 50 to 54, about 200k weighted at 280k of context). Each round fixed a different fault that only a run showed, and handing C2 to a fresh phase would have meant reading the solver again.
- A tag that gives `conducting.md#decision-classes` to `land-story`, the pack's one procedure miss. P2 read it once (call 37, about 7k of carry), and the tag would add about 1.7k tokens to every landing.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire on a real 300 s timeout (P1 call 49); it named pid 983354 as using CPU, and the next call killed it with no `ps` or poll; 0 `deny-stdin-read` fires, no heredoc call hung on stdin
OPT-060: not exercised, no follow-ups refill; the owner read the end of `follow-ups.md` only to append two items
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for both lock waits (108 s and 69 s, beside builds of `stance-word-b-jobs`)
OPT-154: harm, by its **Harm:** line: in C2 (P1 call 59, 34 s) and C3+C4 (P2 call 31, 29 s) `--changed --lints` passed first time and the scoped check then passed at once (113 s and 68 s), so the lint rounds caught nothing, about 1 min in all; in C1 the owner ran no `--lints`, and its full scoped check failed only on a meta-docs lint (P1 call 44, 69 s) and ran again (46 s)
OPT-161: not exercised, trigger not met: the recording steps (P1 calls 44 and 59, P2 call 31) named no failing test, and both full `verify` runs passed
OPT-168: not exercised, `outline --cluster` (P2 call 19) printed one open follow-up on `match.ts` (line 15, a blank with an adjective), which the change did not fix; the owner neither widened the story nor met an item later
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-171: not exercised, probe matched nothing
OPT-172: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
