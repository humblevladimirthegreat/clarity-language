# Tips from plan-then-stops

**Status:** IDEA, 2026-12-23 (retro of `plan-then-stops.md`).

One phase, one phase owner (`d5ba9e0c`), no subagents: 58 tool calls, 31 API calls, 1.48M weighted, $4.68, 25 min. The story's effort (`xhigh`) fitted: it changed a grammar row with its page, and the loop's behavior.

## Problem

Tokens:

1. **The owner read code files whole while mapping** (cause key `owner-reads-code-whole-while-mapping`): about 136k of carry, where about 55k would have done, so **about 80k weighted avoidable** (medium confidence).
   - All of it came before the preflight commit: `run.ts` by Read (P1, call 13, 55k), `evaluate.ts` by Read (call 14, 39k), `standing-orders.ts` with parts of `host.ts` by `cat` (call 26, 22k), and `in-force.ts` by `cat` with two greps (call 33, 20k).
   - The owner had outlined `run.ts` and `evaluate.ts` just before (call 10). It edited all four files, but in few places: 3 lines of `in-force.ts`, 4 hunks of `evaluate.ts`, and in `run.ts` the types at its top, `dispatch` and the turn functions from line 650 on.
   - The rest of the mapping (context 27k to 222k) was mostly slices and greps, which are not counted here.

Time: no cause reached 5 critical-path minutes. The heavy lock was waited on for 1.1 min, and both long gaps were `engine-diff` and the one full `verify`.

## Sketch

1. **Count this run under the open opportunity.** The entry in `docs/meta/optimization-ledger.md` already holds the fix's shape: a read hook that answers a long read of a code file before the preflight commit with its outline, and lets a second read through. This run adds one point: the outline alone did not stop the whole reads, since the owner had printed it for two of the four files. So the hook's reason should ask for the line ranges of the declarations the owner needs. Confidence: medium on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 80k weighted tokens per run`

## Open questions

None beyond those in the opportunity's entry.

## Ledger watch

OPT-051: not exercised, at least 10 heredoc Bash calls by the phase owner, 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no call ran to its timeout
OPT-141: not exercised, the owner never ran `grammar-rows -- --summary-only`; its one `outline -- --prose` call (call 22, 2 sections, about 1k tokens, 5k of carry) is judged under OPT-177
OPT-152: not exercised, no *Machine stops* section; the two gaps (3.3 and 4.8 min) were an `engine-diff` (54 s wait, 54 s run) with its generators, and the full `verify` (12 s wait, 237 s run)
OPT-153: not exercised, the `grammar-markdown` warning reached the owner, but it wrote no foreign-word fence; `lint-md-balance.mjs` ran once, chained with other lints (call 48), and found nothing
OPT-154: no effect, `--changed --lints` ran first on C2 (call 43, 51 s) and passed, so it caught nothing; the scoped check after it (call 44, 86 s) passed first time
OPT-161: not exercised, trigger not met: no recording step named a failing test, and the one full `verify` passed
OPT-168: not exercised, `outline --cluster` (call 46) printed no `open follow-up` line, and the owner met no item late
OPT-175: not exercised, the matched greps mapped mentions of `xevewom` and callers; no row id was removed or renamed and no file was added under `src/grammar/`
OPT-177: helped, 1 `grammar-prose` fire (call 15, a 193-line `sed -n` of `sentence-linkers.md`); the owner's next read of other stage pages went through `outline -- --prose` (call 22, 2 sections, about 1k tokens, 5k of carry), and its later slice of `sentence-linkers.md` (call 55, 21 lines) was to edit it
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
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-178: not exercised, probe matched nothing
