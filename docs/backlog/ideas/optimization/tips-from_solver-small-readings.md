# Tips from the run of `solver-small-readings.md`

**Status:** IDEA, 2026-12-26

**Related:** [`phase-owner.md`](../../../../.claude/agents/phase-owner.md), [`deny-pattern-kill.mjs`](../../../../scripts/hooks/deny-pattern-kill.mjs), [`procedure-at-edit.mjs`](../../../../scripts/hooks/procedure-at-edit.mjs)

## Problem

The run cost $5.68 and 1.8M weighted tokens over one phase in two sessions, 42 minutes, with a park for the user's decision between them. Two causes passed the token bar, and none passed the 5-minute bar.

1. **A phase owner has no tool to stop its own background task: about 78k weighted tokens.** In the first session (`04281a0d`), the owner started the laws, truth check, sweep, claims and word test as two background tasks (calls 42 and 43), then found one more fault to fix, so both had to stop. Its `kill` over `pgrep` output was denied (call 48, 43k), and the edit sent in the same command was lost with it. It then listed process groups with `ps` (call 49, 35k) and stopped both by group id (call 50). The denial names TaskStop first, but the `tools:` line of `phase-owner.md` does not list it. With TaskStop, the two stops would have gone out beside the edit, for almost nothing. The cost is high because each turn re-read about 255k of context.
2. **The `law-exceptions` warning forbids a quote the check accepts: about 51k weighted tokens.** The warning says that no quote may end in a colon. The one sentence of `digit-strings.md#time` that states the rule ends in one, since an example follows it. In the second session (`0c155855`), the owner's trial of the quote passed (call 15), and it then spent four turns looking for the reason behind the ban (calls 16 to 19: 15k, 11k, 12k and 13k). It should have cost nothing: the quote was right, and `laws.test.ts` passed with it.

## Sketch

1. **Give the phase owner TaskStop.** Add `TaskStop` to the `tools:` line of `.claude/agents/phase-owner.md`. The denial in `scripts/hooks/deny-pattern-kill.mjs` then names a tool the owner has. Confidence: high on the cause; medium on the fix, since no run has yet tried the tool in a phase owner.
   - **Tier:** needs-user: it changes which tools an agent may use
   - **Probe:** `hook deny-pattern-kill`
2. **Say when a quote may end in a colon.** In the `law-exceptions` warning of `scripts/hooks/procedure-at-edit.mjs`, replace "and none that ends in a colon" with "ending where the page's sentence ends (in a colon only when the sentence itself does, as before an example)". It refines OPT-230, whose cause was a quote that failed its test ending in a colon; the rest of the warning stays. Confidence: high.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/solver-laws/lists.ts` or `phase-owner: bash /solver-laws\/lists\.ts/`

## Open questions

1. **How an owner stops a background task.** (a) TaskStop in its tools. (b) No new tool: the `solver-long-checks` warning has each launch write its process group to a file, and the owner stops it with `kill -- -<pgid>`. **Recommendation (medium):** (a). It covers every background task, not only the solver's checks, and stops only what the session started.
2. **Whether OPT-230 helped or harmed.** Its warning brought the behavior it is watched for, but its colon clause caused finding 2. **Recommendation (medium):** count it as helped and refine it by sketch 2. A revert would also drop the read-by advice, which saves about 9.8 minutes when it applies.

## Ledger watch

OPT-051: not exercised, 0 fires of `deny-stdin-read` and `diagnose-background`; about 20 heredoc calls, none hung
OPT-065: helped, 1 fire (second session, call 18, after three lookup turns); one more lookup followed (call 19, 13k), which needed call 18's result, then no other chain
OPT-071: not exercised, no chain of three or more turns came after the one fire, so no second nudge was due
OPT-123: not exercised, the one fire came at 82k context; past 150k the first session's lookup turns each chained several searches
OPT-152: not exercised, no machine stop; the 40.7 minutes between the sessions were the park for the user's decision
OPT-161: not exercised, no recording step named a failing test, and both full verifies passed first time
OPT-195: not exercised, no list of over 100 examples was printed to sort by hand
OPT-228: not exercised, C1 was sized at 86k (call 24) and grew the context by 88k, to 260k, under the 300k threshold
OPT-230: helped, the new quote passed `laws.test.ts` the first time (second session, call 20), `page-readers -- --write` ran in the same call after the edit, and the page was committed before the full `verify`, which passed; but its colon clause cost about 51k (calls 16 to 19), which sketch 2 refines
OPT-236: helped, the first session ran the laws with the truth check, and the sweep with the claims and word test, as two background calls side by side while it wrote the handoff (calls 53 to 57, about 10 minutes), all read before the full `verify`; an engine edit after the first start (calls 42 and 43) made both run again, about 3.5 minutes later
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-235: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
