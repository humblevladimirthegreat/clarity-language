# Tips from checks-follow-ups-2026-12-29

**Status:** IDEA, 2026-12-29 (retro of `checks-follow-ups-2026-12-29.md`).
**Related:** [the laws' script](../../../../scripts/solver-laws.ts), [the laws](../../../meta/truth-check.md#laws), [the optimization ledger](../../../meta/optimization-ledger.md)

One phase, no subagents: 1.15M weighted tokens, $3.64, 45 minutes (session a6f33151). Times are measured from the transcript; savings are estimates. No token cause that I found reached 50k.

## Problem

1. **The full laws ran as one process in the foreground, and were stopped with no result** (P1 call 22, 10.9 minutes; high confidence).
   - The owner ran plain `npm run solver-laws`, whose `--jobs` is 1 by default. The call reached its 10-minute limit and moved to the background, and call 23 stopped it. Nothing else went on meanwhile but the start baseline, which the owner did not need to wait for.
   - The same check with `--jobs 4` took 4.2 minutes (call 34), in the background beside other work. It used 803 s of processor time, so one process would need about 13 minutes, too long for a foreground call.
   - It should have cost no critical-path time in the background, or about 4 minutes in the foreground. About 7 to 11 minutes were avoidable.
   - `truth-check` already takes 4 jobs by default. The `solver-long-checks` warning names `--jobs 9` and the background, but it comes only with an `npm test` of the solver's files.
2. **A comparison script ran over every case before it was timed on a few** (P1 call 51, 10 minutes, about 5 of them avoidable; high confidence on the times).
   - `tmp/scratch/trace-same.ts` traced 2,599 doc templates with the old and the new code. It ran into its 550 s limit and printed nothing.
   - A sample then took 97 s for 65 templates (call 52), so the whole would have taken about an hour. Comparing the filler lists instead covered every template in 2 seconds (call 55).
   - The 16 GB baseline, whose result the owner needed, ran beside it for the first 5 minutes, so only the 5 after that count.

## Sketch

1. **For finding 1:** in `scripts/solver-laws.ts`, make `--jobs` default to 4, as in `scripts/truth-check.ts`, and say in its help that each process holds memory, as that script's does (high confidence). `docs/meta/truth-check.md#laws` can keep its `--jobs 9`.
   - **Tier:** `needs-user: a changed default is not on the list of unattended kinds`
   - **Probe:** `bash /npm run (?:-s )?solver-laws(?! -- [^;&|]*--(?:jobs|law|sentences|help))/`
2. **For finding 2:** no new fix found. `phase-owner.md` has rules for one-off scripts, and another sentence would probably not help (low confidence on any fix).
   - **Tier:** `opportunity: prototype-run-over-all-cases, about 5 critical-path minutes`

## Open questions

1. **What should the default of `solver-laws --jobs` be?**
   - (a) 4, as `truth-check` and the `full-check` pass have it.
   - (b) A number taken from the machine's processors and free memory.
   - **Recommendation:** (a), high confidence. It ends inside a foreground call. A scoped check that ran beside it here waited 2 minutes for memory, so a higher default could hold up other work more.

## Ledger watch

- OPT-082: not exercised, the probe matched a script's text; no `test-times` run
- OPT-154: no effect, the cluster check of C1 to C3 covered an edited docs page and ran whole first (call 38, 227 s, 2 minutes of them waiting for memory); it failed only on lint jobs (`lint meta docs`, `page readers`), and `--changed --lints` came only after it (call 40, 46 s)
- OPT-161: not exercised, trigger not met: the full `verify` passed
- OPT-195: not exercised, trigger not met: no list of examples was sorted by hand
- OPT-239: no effect, C2 took two entries off `src/solver-laws/lists.ts` and added no quote; `page-readers -- --write` did not run before the scoped check (call 38), which failed on two stale read-by blocks, and ran after it (call 40), before the commit
- OPT-293: not exercised, the memory guard stopped no build and no session set `BUILD_JOBS_AT_ONCE`; since `f21eeab62` the build takes one job at a time by itself where the guard would stop a whole one, and a baseline under a 9,400 MB limit passed so in 459 s
- OPT-299: not exercised, the match is a one-off `node -e` import (call 16), in no file
- OPT-025: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-254: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-260: not exercised, probe matched nothing
- OPT-261: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-275: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-281: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-294: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-302: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-304: not exercised, probe matched nothing
- OPT-305: not exercised, probe matched nothing
