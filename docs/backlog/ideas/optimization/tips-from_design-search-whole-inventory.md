# Tips from the run of `design-search-whole-inventory.md`

**Status:** IDEA, 2026-12-23

## Problem

One phase, 1.47M weighted tokens, 50 minutes, no subagents. One cause qualified, on time alone.

1. **A long search run after its edit script had failed** (phase 1, owner, call 34, 05:30 to 05:41): **10.4 critical-path minutes**, a fifth of the phase.
   - **What happened.** The call ran `python3 tmp/scratch/dswi/c2d.py; npm run -s typecheck | grep moves; (time npm run -s design-search -- --moves hooks --limit 30)`. The script's `assert s.count(a)==1` failed at once, since the text it was to replace did not match the file, and it wrote nothing. The `;` let the search start on the old code, and the traceback came back only when the 600 s Bash timeout ended the call.
   - **The same shape elsewhere.** Calls 29, 30, 31, 33, 42 and 43 also join an edit script to what follows with `;`, with no such cost. Call 35 joined the script to the typecheck with `&&`, but the search still followed a `;`.
   - **What it should have cost.** A few seconds to see the failed assert, then a search under a short limit. The limit matters as much as the `&&`: with the script corrected, call 35's search still had not finished at its `timeout 200`, so an unlimited rerun could have taken much of the 10 minutes again. Calls 36 to 39 then found the slow part and fixed it, which was needed work.

## Sketch

1. **A once-per-session warning in the edit-time hook** (`scripts/hooks/procedure-at-edit.mjs`, with a case in `procedure-at-edit.test.ts`). Give a `WARNINGS` entry an optional test on the command's text, beside `applies` and `runs`, and add an entry for a call that runs a script file (`python3 FILE.py`), then `;`, then an `npm` or `npx` command on the same line. Test it on call 34's command, and on call 28's `python3 …/c1.py && grep …`, which must not fire. In this run it would have fired first at call 30, four calls before the hang. Its text: *Join an edit script to what checks it with `&&`, never `;`: when the script fails, the check runs on the old code and hides the error until it ends. Put `timeout 200` on the first run of a search or solver you just changed.* Confidence: medium, since the hang is seen in one run only, but the warning is cheap and never denies.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /python3 \S+\.py;[^\n]*\b(npm|npx) /`

## Open questions

- **Where the rule goes.** The options are the hook warning above or a sentence in the *Harness* list of `.claude/agents/phase-owner.md`. **Recommendation:** the hook, since it reaches only the sessions that write the shape and comes earlier in the order of carriers (**high**).

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire, on call 34 (a heredoc call that ran to its 600 s timeout), which named the search as using CPU; the next call (35) went to stop it by that pid and reran under `timeout 200`, with no `ps` or poll; 0 `deny-stdin-read` fires, and no call hung on stdin
OPT-120: not exercised, its probe matched only the `diagnose-background` fire on a design search; no runner test file ran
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
OPT-138: not exercised, probe matched nothing
OPT-139: not exercised, probe matched nothing
OPT-140: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
