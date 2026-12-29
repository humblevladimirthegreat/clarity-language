# Tips from the run of `solver-wrong-answers-follow-ups-2026-12-28.md`

**Status:** IDEA, 2026-12-29 (retro of `solver-wrong-answers-follow-ups-2026-12-28.md`).

Four phases, 5 owner sessions, 16 subagents: 19.8M weighted tokens and 365 minutes of phases. P2 ran twice, as P2a (`ab4bf747`) and P2b (`aa3e7aca`), with a machine stop of 618 minutes between them that no finding counts. Savings are estimates.

## Problem

Token findings:

1. **Clusters of separate solver faults outgrew their sizes, so much of the work ran past the 300k threshold** (high confidence on the cause, low on the amount). P1's map sized the clusters with `outline --cluster`, whose size is already × 3.25:

   | Cluster | Size in the map | Context growth measured |
   |---------|-----------------|-------------------------|
   | C1 | 63k | 145k |
   | C2 | 47k | about 335k (P2a, up to its compaction) |
   | C7 | 57k | 358k |
   | C8 | 40k | 277k |

   - Every session of P2 to P4 passed 300k and was compacted. Their turns past 300k cost about 5.75M (about 127 API calls of 45k each), where a turn at 150k to 200k costs about 30k. With about three more phase starts paid for, about 1M was avoidable.
   - Each cluster held several faults with causes of their own. They came to very roughly 50k of context a fault, with a wide spread.
   - P2a had committed nothing of C2 when it was compacted (after call 108), nor P2b of C3 and C6 (after call 71). With no commit there was no boundary to hand off at.
2. **P2a sent C2's claims to five readers, where `grammar-tables.md#claims-stamps` allows two rounds** (high confidence on the count, medium on the amount). The readers are calls 88, 103, 107, 114 and 120. The one at call 107 started before `npm run claims` had passed on the claims it read, and the check at call 110 then led to a change of one of them. About 200k and 11 critical-path minutes avoidable. Finding 5 of `tips-from_parser-follow-ups-2026-12-28.md` has the same cause.
   - Three first launches of a reader were also refused for a missing `model` or `effort` (P1 call 75, P2a call 86, P2b call 88) and sent again, about 60k.
3. **Four calls were refused because a check in them ran through a pipe before a commit or another check** (high confidence): P2a call 214, P2b call 99, P3 call 93 and P4 call 81. Each was sent again, two of them at over 350k of context: about 130k. `.runner/agents/phase-owner.md` (*The checks here*) already says to use no pipe.

Time findings:

4. **The claims ran whole, in the foreground, while the claims or the engine were still changing** (medium confidence). `claims -- --solver` tries every claim again after an engine edit, and it takes no names. The waits with nothing running beside them: P1 after call 50 (2.8 minutes), P2b after calls 65 (5.5) and 85 (4.1, with the word test), and P4 after calls 47 (2.9) and 60 (2.7), whose report names these runs. In all 18 minutes, of which about 10 were avoidable, since a round needs only the claims it changed.
5. **P4 waited for C7's scoped check before it could edit C8** (high confidence). `verify -- --since` (call 91) reads the working tree, so the owner mapped C8 meanwhile and then waited 10.6 minutes at call 110, since "editing now would corrupt the running check". About 10 critical-path minutes.

Not findings:

- **File closure:** 28 reads of 15 closed files came to 50k tokens. C7 had to change four of those files.
- **P2a's full `verify`** failed on one test, `truth-check.test.ts`, on a real fault: `normalize.ts` had come to import the solver.
- **The approach:** P3 wrote `marker-holds-by-its-row.md` and ran the approach check, which found that no case of C7 or C8 adds to the list it names.

## Sketch

1. **For finding 1:** in `.runner/node_modules/story-runner/agents/phase-owner.md`, *Choosing your work*, two sentences beside the one on `outline --cluster`. A cluster of separate faults (wrong answers, each with a cause of its own) takes about 50k of context a fault, whatever its files come to: size it by the larger of the two. Commit each fault once its tests pass, so that the context warning finds a boundary. Confidence: medium. It is one run, though leaves of the sibling run outgrew their contexts in the same way.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /outline -- --cluster/`
2. **For finding 2:** one warning in `scripts/hooks/edit-advice.mjs`, once per context, on `grammar-rows -- --claims … --brief`. It says: run `npm run claims` and `npm run claims -- --solver` until both pass before you start the reader; launch it as an `Explore` call with a `model` and `effort: low`; two rounds at most, then settle what is left by `grammar-tables.md#claims-stamps`. This is sketch 5 of `tips-from_parser-follow-ups-2026-12-28.md` with the launch added. When that one is applied already, add only the launch to its text. Confidence: medium-high.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims [^;&|]*--brief/`
3. **For finding 3:** the refusal of `.runner/node_modules/story-runner/src/hooks/guard-long-output.mjs` comes only after the whole call is written. The *commit* section of `conducting.md`, which the owner prints before its first commit, could show the shape that passes: `CHECK > tmp/scratch/check.txt 2>&1 && git commit …`. Confidence: low, since the rule is already in the agent file.
   - **Tier:** opportunity: commit-refused-after-piped-check, 130k weighted tokens
4. **For finding 4:** a flag `--only PAGE#ID…` on `scripts/claims.ts`. It tries only the claims of those sentences, with or without `--solver`, keeps the other passes as they are, and says in its last line that the rest were not tried. The `solver-long-checks` warning in `scripts/hooks/edit-advice.mjs` names it for the rounds before the engine code is final, with one whole run after them. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /claims -- --solver/`
5. **For finding 5:** let `verify -- --since REV` take `--snapshot`, as `--baseline` does, so that it checks a detached worktree of `HEAD` while the owner edits the next cluster. Fix size: medium, in `scripts/verify.ts` and `scripts/lib/verify-snapshot.ts`. Confidence: medium on the saving, low on the size.
   - **Tier:** opportunity: scoped-check-blocks-next-cluster, 10 critical-path minutes

## Open questions

1. **Finding 1: a sentence or the tool?** `outline --cluster` could take a count of faults (`--faults N`) and print the larger size itself, so that no owner has to remember the comparison. That needs a figure for a fault that holds over more than one run. **Recommendation:** the sentence first, and the flag once a second run confirms about 50k a fault (medium confidence).

## Sizes

No story resized. The epic has no other open story. By their part lines, none of the open stories outside it is a list of separate faults in the solver: they are the runner's layers, the Effect and TypeScript moves, the recall check, two changes to joins and a node's font. `follow-ups-refill-2026-12-29` has no size to change.

## Ledger watch

OPT-051: helped, 2 `diagnose-background` fires (P2a calls 34 and 151); the owner stopped the first with `TaskStop` and waited on the second's output; no heredoc call was seen waiting on stdin
OPT-060: not exercised, a phase owner read `follow-ups.md`, but no refill ran
OPT-065: no effect, 3 `lookup-chain` fires; after P2a's two (04:00 and 04:05) it still made the chain at calls 177 to 179 (66k)
OPT-071: no effect, P2a's second fire (04:05) was followed by the chain at calls 177 to 179 (66k)
OPT-094: not exercised, the 2 `guard-long-read` fires (P3 and P4) were nudges to a phase owner, and no subagent was refused a saved output
OPT-101: not exercised, no parked handoff was written
OPT-123: not exercised, no owner past 150k was seen making 10 one-search lookup turns in a row
OPT-152: helped, the pack named the stop of 618 minutes between P2a and P2b, and P2's 176 minutes leave it out
OPT-153: not exercised, the match was a grep of the meta pages, and no scoped check was seen failing on `lint md balance`
OPT-154: helped, P4's `--lints` round (call 156) found stale generated blocks and two stale stamps, and the full `verify` then passed the first time
OPT-161: not exercised, the one full `verify` that failed (P2a) failed on `truth-check.test.ts`, which no recording step was seen naming
OPT-173: not exercised, no probe's *unknown* for *we* was seen leading to more rounds
OPT-195: not exercised, no owner was seen sorting a list of over 100 examples by hand
OPT-207: no effect, P2a (call 156) and P3 (call 53) still ran on after a piped test joined with `;`, and four calls were refused for a piped check (finding 3)
OPT-209: not exercised, P2b's commit joined to a piped test (call 99) was refused, and no failed test was committed
OPT-218: no effect, the summaries the owners printed went through `cut` or their own `grep`, and no `--grep` was seen
OPT-242: not exercised, all four sessions of P2 to P4 were compacted, and none was seen doing what an earlier warning had told it not to do
OPT-254: not exercised, no full `verify` failed on a cite
OPT-255: helped, P2a, P2b and P3 ran the word test before the full `verify`, and no full `verify` failed on it or on the accounting test
OPT-259: not exercised, the recordings seen named their files
OPT-260: helped, P2a, P2b and P3 sent their long checks to logs of their own and read each log's last lines before going on
OPT-261: not exercised, P4's `engine-diff` (call 161) led to a change of the printed reading alone, and the long checks were not all run again
OPT-266: not exercised, no agent was seen searching a page twice for a section it had the link to
OPT-276: helped, P2a sent `TaskStop` for the call moved to the background (call 35) beside its next call, with no `pkill`
OPT-277: not exercised, the matches seen were greps and edits of other files
OPT-282: not exercised, the owners wrote briefs of changed claims, and none was seen looking for sentences with no claim
OPT-283: helped, P2a, P2b and P4 stamped with one `--confirm-claims --brief DIR` call a brief, with no ids gathered first
OPT-285: not exercised, no cluster was seen making a shared function or a store command refuse more
OPT-291: helped, P2a (calls 89 and 91) and P3 (call 53) ran `stored-hashes.test.ts` by name, and no full `verify` failed on it
OPT-292: helped, P4 ran the tests under `src` right before its `--lints` round (calls 155 and 156), and the full `verify` passed the first time
OPT-294: not exercised, P3 added an exit line to the full `verify`'s log (call 71), but the guard stopped no job
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-288: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-298: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-300: not exercised, probe matched nothing
