# Tips from reader-reads-every-part

**Status:** IDEA, 2026-12-30 (retro of `reader-reads-every-part.md`).
**Related:** [the handoff check](../../../../.runner/node_modules/story-runner/src/lib/handoff-check.ts), [the optimization ledger](../../../meta/optimization-ledger.md)

Two phases, no subagents: 3.6M weighted tokens, $11.01, 71 minutes. P1 is session aa965dda, P2 is a570774b. Costs are measured where a call is named; savings are estimates.

## Problem

Token findings:

1. **Each phase owner carries `AGENTS.md` twice** (high confidence on the cause, medium on the amount). About 125k weighted tokens: 57k in P1, 67k in P2.
   - Each owner starts with the main checkout's copy. Its first read under the run worktree adds that worktree's copy, about 11k tokens, which stays to the end (33 API calls in P1, 42 in P2).
   - It should have cost nothing: the two copies say the same.
2. **C2's two reader files were read broadly in both phases** (high confidence on the cause, low on the saving). They carried about 216k, where about 105k would have done, so about 110k was avoidable.
   - P1, calls 13 to 15: 577 lines of `read-units.ts` and 270 of `read.ts` (64k of carry), to map C2, which P1 did not build. `outline` and the few functions the handoff names would have done.
   - P2, calls 8 and 9: both files whole (152k of carry). The handoff named the functions with their lines: in `read.ts` they lie within lines 240 to 457 of 907.
3. **Three more tries at P1's handoff** (high confidence). Calls 46 to 48 cost 110k; the two that the check caused, 47 and 48, cost 66k. One try should have done.
   - Call 45 stopped on the owner's own script: it asserted that the story holds no `## Dropped`.
   - Call 46 failed the check: *Clusters left* named the clusters without all their Done items, though the *Work map* gives them, and three files under *Open files* had no folder.
   - Call 47 failed again: the owner had put `restrictors.md` in `intermediate/`, and it is in `beginner/`. The check says only that a path is not in the checkout.
4. **A check refused for a pipe before `&&`** (high confidence). About 33k weighted tokens: P1's call 41 joined `lint:meta-docs … | tail` to `verify`, was blocked, and call 42 sent the whole edit again.

Time findings:

5. **Waits on the heavy slot** (high confidence). About 4.7 minutes: 3.7 in P1 and 1.0 in P2, at least partly by `engine-diff` behind other stories' builds (P1 call 39, P2 call 58).
6. **P1's one cluster was checked twice** (high confidence on the cause, medium on the saving). About 4.2 minutes.
   - The scoped check (call 40, 251 s) failed only in `lint meta docs`: the new files cited `interpreter.md#every-part`, which was not written yet. The full `verify` (call 49, 463 s) then ran the same tests again.
   - `verify -- --changed --lints` (43 s at call 42) finds that fault alone. OPT-154's rule asks for it first in a cluster that adds a file.

Not findings:

- **The sections printed by the edit-time hook,** which P1's report names: about 12k tokens, most of them late in the phase, so about 35k with their carry.
- **P2 past the context threshold:** it crossed 300k near call 52 and ended at 361k, but it finished the story. Another phase would have cost more.
- **The two full checks** (463 s and 476 s): each phase needs one.

## Sketch

1. **For finding 1:** load no second `AGENTS.md` for an owner that starts with one (low confidence that a setting can do it).
   - **Tier:** `opportunity: worktree-agents-md-reloaded, about 125k weighted tokens`
2. **For finding 2:** a read hook answers a long read of a code file with its outline, as the ledger's entry for this cause describes (low confidence).
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 110k weighted tokens`
3. **For finding 3:** `src/lib/handoff-check.ts` in the runner's repository changes in two ways (medium confidence):
   - An issue about a path that is not in the checkout also names the tracked files with the same name, such as `docs/grammar/beginner/restrictors.md` for `restrictors.md`.
   - A cluster listed under *Clusters left* with no Done ids takes the ids of its *Work map* line.
   - **Tier:** `needs-user: it changes what a check accepts and prints, which is no unattended kind, and the runner reads its issues`
   - **Probe:** `phase-owner: bash /handoff-check -- /`
4. **For finding 4:** no new fix; it adds to the ledger's entry for this cause (medium confidence).
   - **Tier:** `opportunity: commit-refused-after-piped-check, about 33k weighted tokens`
5. **For finding 5:** no new fix; it adds to the ledger's entry for this cause (medium confidence).
   - **Tier:** `opportunity: heavy-slot-wait, about 4.7 critical-path minutes`
6. **For finding 6:** when a phase's next check is the full `verify`, the last cluster takes `--lints` alone (medium confidence). The story `verify-changed-owner-gaps` is queued for this cause.
   - **Tier:** `opportunity: scoped-verify-before-full-verify, about 4.2 critical-path minutes`

## Open questions

1. **Should the handoff check take a cluster's Done ids from the *Work map*, or only say where to write them?**
   - (a) Take them from the map. The ids are then written once.
   - (b) Keep the rule, and have the issue name the cluster whose map line holds the id.
   - **Recommendation:** (a), medium confidence. The map must name every id with its cluster anyway, so nothing goes unchecked.

## Ledger watch

OPT-154: no effect, P1 added two files and ran the whole scoped check first (call 40, 251 s), which failed only on `lint meta docs`; it used `--lints` only after that (call 42, 43 s)
OPT-161: not exercised, trigger not met: no recording step named a failing test (P1 call 38, P2 call 69), and both full `verify` runs passed
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand; the matches are edit scripts and small probes
OPT-218: not exercised, the one match (P2 call 19) printed the summaries of one page, cut to 60 lines
OPT-254: not exercised, the render (P2 call 69) wrote 0 pages and no `verify` failed on a cite
OPT-261: not exercised, trigger not met: `engine-diff` showed 0 differences in both phases, so no change was taken back
OPT-291: helped, both owners got the warning and ran `stored-hashes.test.ts` by name (P1 call 37, before the first scoped check; P2 call 66), and no full `verify` failed on it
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
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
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
OPT-282: not exercised, probe matched nothing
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
OPT-304: not exercised, probe matched nothing
