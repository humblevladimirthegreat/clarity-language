# Tips from solver-interpreter-follow-ups-2026-12-24-2

**Status:** IDEA, 2026-12-24 (retro of `solver-interpreter-follow-ups-2026-12-24-2.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Three phases, three phase owners, no subagents: 5.8M weighted tokens, $17.02, 106 min, all of it on the critical path. The effort (`xhigh`) fitted: the story changes solver encodings and settles what `xul` means at the start of a sentence.

## Problem

Tokens:

1. **Phase 1 read code for clusters it did not build** (P1, calls 10, 25 and 27 to 32): **about 100k weighted tokens avoidable** (medium confidence).
   - Before its first edit the owner read long slices of the translator, reader, equality and realizer code for C1 and C7. Those calls carried about 146k. Outlines, greps and the named declarations would have cost about 45k.
   - P2 did C1 and read the same translator code again (calls 7 and 8, 56k). P3 did C7 and read the linker code again (calls 46 to 48, 47k).
   - The owner's own *Inefficient* line names it: about 180k of context before the first edit, so only three clusters fit.

Time:

2. **Slow checks failed on tests and lints that take seconds alone** (all three phases): **about 11 critical-path minutes and 150k weighted tokens avoidable** (medium confidence on the minutes, low on the tokens).
   - P2, C1, call 42: the scoped check (197 s) failed on `translate-speech-acts.test.ts`, which pinned the old gap. The owner had run three other test files by name.
   - P3, C8, call 41: the scoped check (206 s) failed on `solve-fns.test.ts`. A new function was not in `SOLVE_FNS`, and `TABLE_ROWS` was still 97.
   - P3, C7, calls 62 and 65: the scoped check (377 s) failed on `page readers`, `grammar rows`, `read-clauses.test.ts` (the sibling test of an edited file) and `claims-solved.test.ts`, which hit its 60 s limit under load. The rerun took 266 s, and the full `verify` (267 s) followed with only small commits and the round-trip step between.
   - P1, C2, calls 75 and 79 to 82: the full `verify` failed on `truth-check.test.ts`, since `ask.ts` had gained a second import from the solver. The diagnosis, revert, check and commit cost about 142k at 290k of context.
   - The 40 translator and reader test files plus `solve-fns.test.ts` ran in 9 s in this retro. That one run covers the test failures of C1 and C8 and the `read-clauses` failure of C7.
   - The 11 minutes are the failed checks of C1 and C8 (6.7) and C7's rerun (4.4). C7's first check is left out, since the timeout could have failed it anyway.

## Sketch

1. **For finding 1:** nothing new. It is the open opportunity's cause again.
   - **Confidence:** medium
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 100k weighted tokens per run
2. **For finding 2, the tests:** a new once-per-session warning, `interpret-tests`, in `scripts/hooks/procedure-at-edit.mjs`, with a case in its test file. It applies to non-test `.ts` files under `src/interpret/` and `src/truth-check/`. Its text: before the cluster's first scoped check, run `npm test -- src/interpret/translate*.test.ts src/interpret/read*.test.ts src/interpret/solve-fns.test.ts` (about 10 s) and the test file beside each other file you changed; a new translation-table row also raises `TABLE_ROWS` in `solve-fns.test.ts`, and a new `fn` joins `SOLVE_FNS`; `src/truth-check/` may import one call of the solver and no more.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit src/interpret/*.ts` or `worker: edit src/interpret/*.ts` or `phase-owner: edit src/truth-check/*.ts`
3. **For finding 2, C7's rerun:** a clause in `.claude/agents/phase-owner.md` (*Check a cluster scoped*): when the last cluster's scoped check fails after `engine-diff` has run, fix it, run the failed tests and lints by name, commit, and let the full `verify` be the rerun.
   - **Confidence:** low
   - **Tier:** needs-user: it drops a scoped check, though the full `verify` that follows covers it

## Open questions

- **Should the last cluster skip the scoped rerun (sketch 3)?** (a) Yes: saves about 4 minutes when the fix holds. (b) No: a fix that fails again is found before the commit, and a failed full `verify` costs about as much as the rerun saved. **Recommendation (low):** (b) until sketch 2 has been tried, since fewer first checks should then fail.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call hung
OPT-065: helped, 1 fire (P1 call 54, after five lookup turns in a row, 166k); the later lookups went out together or beside other work (calls 60 and 61, 65 beside the scoped check)
OPT-071: not exercised, one fire and no later chain, so the second nudge never came due
OPT-098: not exercised, the run had no leaves; the probe matched only a report's words on the context threshold
OPT-107: not exercised, no leaves; P3 added one row and raised `TABLE_ROWS` once
OPT-123: not exercised, trigger not met: the longest run of lookup turns past 150k was five (P1 calls 50 to 54), several searches each
OPT-135: no effect, P3 call 59 ran `sweep -- --diff` in the foreground after `engine-diff`; in P2 the sweep ran in the background, but beside tests and 5 calls before the engine diff
OPT-151: not exercised, trigger not met: the one matched call (P3 call 43) held no heredoc and did not hang
OPT-152: not exercised, the pack has no *Machine stops* section, and the longest gap (6.4 min) was a scoped check (377 s)
OPT-154: no effect, P3's C7 edited docs and ran no `--lints` first; its scoped check (call 62, 377 s) failed on `page readers` and `grammar rows`, and on tests too
OPT-161: not exercised, trigger not met: the one failed full `verify` (P1) failed on `truth-check.test.ts`, which no recording step had named
OPT-180: not exercised, P2 ran `--since main --lints` (98 s, passed) only after its full `verify`, for the handoff's commit
OPT-188: helped, P2 printed the readings (calls 9 and 11) before C1's first edit (call 15) and ran `engine-diff` only at the phase's end
OPT-192: helped, P2 and P3 each ran `engine-diff -- --diff` once, after the last cluster and before the full `verify`; P3's ran before C7's last small fixes
OPT-194: helped, two of three sweeps (P2 call 61, P3 call 39) ran in the background with their output in a file, and none was rerun for cut output; P3 call 59 ran one in the foreground
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted
OPT-196: not exercised, trigger not met: P1 sent its commit and full `verify` in one message (calls 74 and 75), and the commit went through
OPT-201: no effect, P1 read for C1 at 270k of context while its scoped check ran (call 69, 35k), then left C1 to P2, which read that code again; P2's read for C3 (calls 30 to 40) did fit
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
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-202: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
