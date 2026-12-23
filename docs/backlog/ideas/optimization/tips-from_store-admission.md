# Tips from the run of `store-admission.md`

**Status:** IDEA, 2026-12-23 (retro of `store-admission.md`).

One phase owner alone (`83c146e6`): 43 tool calls, 22 API calls, 971k weighted, $3.26, 15 min. The effort (`high`) fitted. No time cause reached 5 minutes.

## Problem

1. **P1 read code bodies wider than their use while mapping** (`owner-reads-code-whole-while-mapping`): **about 60k weighted avoidable** (medium confidence on the cause, low on the total).
   - Five calls before the preflight commit, about 111k of carry in all: 13 (`in-force.ts` whole, with slices of `equal.ts` and `interpreter.md`, 25k), 14 (`command.ts` whole and `check.ts` lines 1 to 130, 25k), 15 (`solver-jobs.md` lines 1 to 37 and every `export` line of eight solver files, 19k), 17 (`act.ts`, `canonical.ts` and `cli.ts` whole and the rest of `check.ts`, 21k) and 21 (slices of `solve.ts`, `ask.ts`, `solve-browser.ts` and `manifest.ts`, 21k).
   - The new code (`src/knowledge/admission.ts`) takes `checkPermission` from `check.ts` and `span` from `act.ts`, and nothing from `command.ts`, `canonical.ts`, `cli.ts` or `in-force.ts`.
   - Outlines, those two declarations and the signatures of `ask`, `follows` and `clashes`, with the page sections on standing and grants, would have cost about 50k.

## Sketch

1. **The fix the ledger already holds for this key**: a read hook that answers a long read of a code file before the preflight commit, by Read, `cat` or `sed -n`, with its outline, and takes each file of a command, since calls 14, 15 and 17 each named two to eight. `phase-owner.md` (*Choosing your work*) already says to read no file whole until it is edited, so another sentence would not help. Confidence: low on the shape.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 60k weighted tokens per run`

## Open questions

- **Deny once or only nudge?** (a) Deny the first long read of each file with its outline in the reason, and let a second through; (b) a nudge. **Recommendation:** (a), since the rule is already in the agent file and was not followed; low confidence. A new deny hook is for the user.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the 12 matched heredoc calls ran to its timeout
OPT-101: not exercised, the owner wrote no parked handoff; the probe matched two `git log` lookups of removed handoffs (P1 calls 24 and 41)
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-154: harm, by its **Harm:** line: `--changed --lints` passed first time (P1 call 39, 46 s) and the scoped check then passed at once (call 40, 73 s), so the lint round caught nothing
OPT-158: not exercised, no test file was over its budget in a full run; the owner ran `test-times -- --alone` on its new `admission.test.ts` (P1 call 37), 1.7 s against 5 s
OPT-161: not exercised, trigger not met: the recording step (P1 call 39) named no failing test, and the full `verify` passed
OPT-168: not exercised, `outline --cluster` (P1 call 28) printed an open follow-up (`follow-ups.md` line 49, on `allReadings` and `loadPack`), which the change did not fix; the owner neither widened the story nor met an item later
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
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-171: not exercised, probe matched nothing
OPT-172: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
