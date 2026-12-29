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

Not findings:

- **File closure:** 28 reads of 15 closed files came to 50k tokens. C7 had to change four of those files.
- **P2a's full `verify`** failed on one test, `truth-check.test.ts`, on a real fault: `normalize.ts` had come to import the solver.
- **The approach:** P3 wrote `marker-holds-by-its-row.md` and ran the approach check, which found that no case of C7 or C8 adds to the list it names.

## Sketch

1. **For finding 1:** in `.runner/node_modules/story-runner/agents/phase-owner.md`, *Choosing your work*, two sentences beside the one on `outline --cluster`. A cluster of separate faults (wrong answers, each with a cause of its own) takes about 50k of context a fault, whatever its files come to: size it by the larger of the two. Commit each fault once its tests pass, so that the context warning finds a boundary. Confidence: medium. It is one run, though leaves of the sibling run outgrew their contexts in the same way.
   - **Tier:** needs-user: the file it names is the queue runner's, an installed package that git does not track and nobody edits here (`AGENTS.md`). Add the two sentences in the runner's own repository, then run `npm run update`; or, if they should hold for this project alone, put them in `.runner/agents/phase-owner.md`
   - **Probe:** `phase-owner: bash /outline -- --cluster/`

## Open questions

1. **Finding 1: a sentence or the tool?** `outline --cluster` could take a count of faults (`--faults N`) and print the larger size itself, so that no owner has to remember the comparison. That needs a figure for a fault that holds over more than one run. **Recommendation:** the sentence first, and the flag once a second run confirms about 50k a fault (medium confidence).

## Sizes

No story resized. The epic has no other open story. By their part lines, none of the open stories outside it is a list of separate faults in the solver: they are the runner's layers, the Effect and TypeScript moves, the recall check, two changes to joins and a node's font. `follow-ups-refill-2026-12-29` has no size to change.
