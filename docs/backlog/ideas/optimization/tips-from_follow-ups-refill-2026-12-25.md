# Tips from follow-ups-refill-2026-12-25

**Status:** IDEA, 2026-12-28 (retro of `follow-ups-refill-2026-12-25.md`).
**Related:** [the item reader](../../../../.runner/node_modules/story-runner/src/lib/backlog-standing.ts), [ideas](../../../../.runner/node_modules/story-runner/docs/ideas.md)

One phase and an audit, no subagents: 1.0M weighted tokens, $3.55, about 10 minutes, for 169 items sorted into six stories and three ideas. The effort (`high`) fitted. The story did not run far from its size. Savings are estimates.

## Problem

Token findings:

1. **The refill's step asks for a quote that the lint refuses** (high confidence on the cause, medium on the total). The step says to quote each item verbatim. One item of the 169 held a relative link, `../meta/generic-ui.md#described`, which is one folder short from `docs/backlog/stories/`. The scoped check failed on `lint anchors` (P1 call 26, 38 s). The owner then took three calls (27 to 29, one after another, at about 198k of context) to find in the source whether a story with the link corrected still counts as quoting the item. It does not. Those three calls cost 67k, and the second check (call 30) about 0.6 minutes. Knowing the answer beforehand would have cost nothing.

Not findings:

- **The backlog graph, printed whole** (call 12, 23k) and again without its done stories (call 15): about 25k avoidable, under the bar. The graph is 51.6k characters, and 5.0k without the lines of done stories. The first print was cut at 25k characters, so it did not show the whole graph either. The *Inefficient* line's 40k tokens also count the procedure sections, which the owner needed.
- **The items, printed whole** (calls 7 to 10): sorting them is the job.
- **The phase going on past the context warning**, to 207k: what was left was one script's output, two commits and the last check, less than a new owner's start.
- **The `timeout` flag** on call 8: false. The call printed an item that quotes the words the flag looks for (now a follow-up).

## Sketch

1. **For finding 1:** in `docs/backlog/epics/follow-ups.md`, *The stories*, step 2, and the same words for `S.md` in step 3: quote each item verbatim, except that a relative link's target gains one `../` in a story (as many as the folder needs in `S.md` or an idea). This holds only once `itemKey` in `runner/src/lib/backlog-standing.ts` leaves out the leading `../` of a link's target, which the item this run added to `docs/backlog/follow-ups.md` asks for, so make both changes together. High confidence. Saves about 67k and half a minute in a refill that meets such an item.
   - **Tier:** needs-user: it changes an epic's step, and which items a prune removes
   - **Probe:** `phase-owner: bash /grep[^;&|]*(?:itemKey|pruneQuoted|quotedItems)[^;&|]*scripts\/lib/`

## Open questions

1. **Correct the link in the quote, or keep links out of the items?** (a) Sketch 1. (b) A sentence at the top of `docs/backlog/follow-ups.md`: name a page by its path in backticks, never by a relative link. It needs no code, but nothing would hold a writer to it, and one item in 169 broke it here. **Recommendation:** (a), medium confidence.
