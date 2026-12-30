# Tips from hook-host-from-the-parse

**Status:** IDEA, 2026-12-30 (retro of `hook-host-from-the-parse.md`).
**Related:** [the context hook](../../../../.runner/node_modules/story-runner/src/hooks/context-threshold.mjs)

Three phases, 4.0M weighted tokens, $12.46, 86 minutes. Call numbers are of each phase's owner. Savings are estimates.

## Problem

Token findings:

1. **P1 and P2 read code in long slices while mapping** (high confidence on the cause, low on the saving). About 170k weighted tokens avoidable.
   - P1 calls 8 to 10, 12, 13, 21 to 24, 26, 28 to 30 and 35 carried about 195k: slices of 150 to 420 lines of `read-units.ts`, `gloss-structure.ts`, `reply-clause.ts` and the realizer's files, and `hook-jobs.ts` whole. Outlines and the named declarations should have cost about 100k.
   - P2 calls 8 to 13 and 17 to 20 carried about 240k. It read much of the same again, such as `gloss-structure.ts` lines 1 to 560 and `read-units.ts` 330 to 700. It edited some of these files, so only about 75k is counted.
   - P1 passed the context threshold (302k of 300k) with no code written, and P2 passed it with C3 left. C3 is about 15k by `outline --cluster`, and took a phase of its own ($2.86).
2. **Each owner got `AGENTS.md` a second time**, for the run worktree, at its first Read there (high confidence on the cause, medium on the amount). About 150k weighted tokens at about 11k tokens a copy: 42k in P1, 58k in P2, 51k in P3. It should cost nothing.
3. **P1 printed every hit of wide greps** (medium confidence on the cause, low on the amount). Calls 6, 11, 18, 25 and 27 carried about 85k. Counts by file, then the files that matter, should have cost about 30k, so about 55k is avoidable.

Time findings:

4. **P2 ran a scoped check, then the full `verify` on the same code** (high confidence). About 9.8 minutes.
   - Call 52, `verify -- --changed`, took 9.8 minutes, about 3 of them waiting for memory. Call 53 committed that tree. Call 58, the full `verify`, took 9.4 minutes. Both passed.
   - The rules already say that a cluster takes no `verify --changed` when the full `verify` is next, and the context hook's warning says to skip the quick check. The warning came at 01:37:16, 9 seconds after the scoped check ended. The context was about 291k of 300k when the check started, so the owner had no room for C3 but had not been told.
5. **Waits for the heavy slot** (high confidence on the waits). About 8.2 critical-path minutes.
   - P1's start baseline waited 6.6 minutes for the slot, then ran for 8.4. P1 had finished its handoff, and waited 8.2 minutes at call 47 for the baseline and a 98 s scoped check. Without the slot wait it should have waited for the scoped check alone.
   - P2's `engine-diff` waited 0.7 minutes (call 45), and its full `verify` 0.95 (call 58).
   - The 3 minutes for memory in finding 4 are not counted here.

Not findings:

- **The scoped check refused for a pipe** (P2 call 51): one turn, about 43k.
- **P3's second `page-readers -- --write` and its whole read of `social-ties.md#genitive`:** each under 50k.
- **P3's full `verify`** (8.9 minutes): the story's closing check.

## Sketch

1. **For finding 1:** the fix the ledger holds under this key, a read hook that answers a long read of a code file before the preflight commit with its outline.
   - **Confidence:** low on the shape.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, 170k weighted tokens`
2. **For finding 2:** the fix the ledger holds under this key, a `claudeMdExcludes` pattern in `.claude/settings.json`, or launching the driver's owners with the run worktree as their cwd.
   - **Confidence:** medium.
   - **Tier:** `opportunity: worktree-agents-md-reloaded, 150k weighted tokens`
3. **For finding 3:** the fix the ledger holds under this key, a search that groups hits by file with counts and cuts long lines.
   - **Confidence:** low.
   - **Tier:** `opportunity: wide-greps-while-mapping, 55k weighted tokens`
4. **For finding 4:** `src/hooks/context-threshold.mjs` of the runner's repository tells an owner before the check, not after it. When the context is within about 5% of the threshold and no warning was given yet, it says once to size the next cluster now (`outline --cluster`) and, when that does not fit, to skip the quick check and go to the full one.
   - **Confidence:** high on the cause, medium on the fix, from one run.
   - **Tier:** `opportunity: scoped-check-just-before-the-threshold, 9.8 critical-path minutes`
5. **For finding 5:** the fixes the ledger holds under this key.
   - **Confidence:** low.
   - **Tier:** `opportunity: heavy-slot-wait, 8.2 critical-path minutes`

## Open questions

- **When should the early note of sketch 4 come?** (a) At a share of the threshold, about 95%; (b) at a `verify -- --changed` that starts with less room left than the smallest cluster still in the handoff. **Recommendation:** (a), since (b) needs the hook to read cluster sizes from the handoff. Confidence: medium.

## Ledger watch

OPT-154: not exercised, no `--lints` run; P2's one scoped check (call 52) passed first time
OPT-161: not exercised, trigger not met: both later full `verify` runs passed
OPT-195: not exercised, trigger not met: the scratch scripts made edits and probes, and no long list was sorted by hand
OPT-207: no effect, the warning reached P2 (01:19) and P3 (01:51); P2 call 51 then still piped a lint before `verify` and was refused, and P3 call 35 still piped `npm test` and went on with `;`
OPT-226: not exercised, trigger not met: each `--law differ` run asked one case and printed no break
OPT-254: not exercised, no render named a cite, and P3's full `verify` passed
OPT-261: not exercised, trigger not met: `engine-diff` made no owner take a change back
OPT-282: not exercised, the `--claims` calls wrote a brief for one section, and nobody looked for sentences with no claim
OPT-304: helped, in P3 the section's claims passed with `--only`, with and without `--solver` (4 s and 6 s, then 1 s and 3 s; calls 27 and 34), before each of two readers, with no launch refused; no whole run followed, and the full `verify` passed
OPT-305: helped, P2 got the warning and passed the word test (call 49, 0 failures) before the commit of C1 and C2 (call 53), and ran no whole batch; the full `verify` passed
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-302: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
