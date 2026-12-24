# Tips from point-back-hooks-all

**Status:** IDEA, 2026-12-23 (retro of `point-back-hooks-all.md`).
**Related:** `scripts/verify.ts`, `scripts/verify.test.ts`

One phase, one owner (`3d56a464`), no subagents: 73 tool calls, 49 API calls, 1.93M weighted, $5.60, 33 min. The story's effort (`xhigh`) fitted: a grammar row change with its parser and pages, where a wrong edge of a reading could pass every check.

## Problem

Tokens:

1. **Wide greps while mapping printed every hit** (P1 calls 6, 18, 19 and 37): **about 70k weighted avoidable** of about 123k of carry (medium confidence on the cause, low on the amount).
   - Call 6 grepped ten names over `src`, `scripts`, `data` and `docs` (8k tokens, 53k of carry). Calls 18 and 19 grepped the six spellings over the docs and data (3k each, 40k together). Call 37 looked for the readers of one set with a pattern that also matches any `"range"` (6k, 30k).
   - Counts per file first, then the files that matter, would have cost about 50k.

Time:

2. **A full `verify` failed on two faults that a lint-only check could have found** (P1 calls 55, 65 to 67): **about 5.5 critical-path minutes** and about 35k weighted.
   - The faults were a stale `HookedJoinHook` block in `src/forms/word.peggy` (`lint form literals`) and a new page sentence that no row cites (`grammar-rows --prose`).
   - The owner committed C1 and C2 before any scoped check. It then asked for the right one, `verify -- --since d05e890eb --lints` (call 55), and `verify` refused it: `--lints needs --changed, without --since`. The refusal names no command for committed work, and the owner went on without a scoped check.
   - The first full `verify` ran 223 s and failed. The second waited 182 s for the heavy slot, behind another story's baseline, and ran 206 s. A lint-only run should cost about a minute (estimated, not measured).
   - Why the block was stale (`grammar-sets --write` needs two passes) is already in `docs/backlog/follow-ups.md`.

## Sketch

1. **Count hits per file before printing them.** The same cause as the open opportunity; a search that groups hits by file with counts would hold it. Confidence: low.
   **Tier:** `opportunity: wide-greps-while-mapping, about 70k weighted tokens per run`
2. **Let `verify --lints` take `--since REV`.** In `scripts/verify.ts`, `readOptions` accepts `--lints` with either `--changed` or `--since`, and `summaryLine` prints `--lints` beside `--since`; `runChanged` already takes both arguments. Update the flag's `--help` text and the test of the refusal in `scripts/verify.test.ts`. The line still ends `tests not run`. No agent file changes, so this adds no lint round to a cluster checked before its commit, which is the harm recorded for OPT-154. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /verify -- [^;&|]*(?:--since [^;&|]*--lints|--lints [^;&|]*--since)/`

## Open questions

1. **Accept the flag pair, or only reword the refusal?** (a) Accept it: the command the owner typed works. (b) Keep refusing, and name `npm run verify -- --since REV`, which also runs the tests. **Recommendation:** (a) (medium confidence): it is the cheaper check just before a full `verify`, which runs the tests anyway.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 16 heredoc calls matched, and none ran to its timeout
OPT-065: helped, 1 `lookup-chain` fire (after call 63); the later lookups (calls 68 and 69) came as chained commands, with no chain of three one-lookup turns
OPT-071: helped, 1 `lookup-chain` fire (after call 63), and no one-lookup chain of three or more turns in the 10 calls after it, so 0 weighted tokens in later chains
OPT-123: not exercised, trigger not met: no run of 10 one-search lookup turns past 150k of context
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the lock waits (131 s and 182 s, behind builds of `plan-text` and `plan-machine`)
OPT-157: helped, after the full `--drill --compare` (call 60) the owner saved with `--save-last` (call 65), with no refusal and no second full drill
OPT-161: not exercised, trigger not met: neither recording step (calls 55 and 65) named a failing test; the full `verify` failed on the word grammar's block, an uncited sentence and tests that were not recorded
OPT-162: not exercised, the change added no set, and no `--save` ran with `--compare`
OPT-168: not exercised, `outline --cluster` (call 28) printed 1 open follow-up (`follow-ups.md` line 48, on `hostedJob`), which the change did not settle; the owner did not widen the story for it
OPT-175: helped, two row ids were removed; the owner grepped the old ids after the edits (call 52, no old row id left) before the full `verify`, which failed on other faults and on no old id
OPT-177: no effect, 1 `grammar-prose` fire, at the turn of the wide page reads (calls 21 and 22, about 66k of carry); the owner never ran `outline -- --prose`, though its later page reads were slices of under 30 lines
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-178: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
