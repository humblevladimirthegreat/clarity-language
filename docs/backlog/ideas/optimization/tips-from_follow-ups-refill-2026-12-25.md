# Tips from follow-ups-refill-2026-12-25

**Status:** IDEA, 2026-12-28 (retro of `follow-ups-refill-2026-12-25.md`).
**Related:** [the item reader](../../../../scripts/lib/backlog-standing.ts), [ideas](../../../meta/procedures/ideas.md)

One phase and an audit, no subagents: 1.0M weighted tokens, $3.55, about 10 minutes, for 169 items sorted into six stories and three ideas. The effort (`high`) fitted. The story did not run far from its size. Savings are estimates.

## Problem

Token findings:

1. **The refill's step asks for a quote that the lint refuses** (high confidence on the cause, medium on the total). The step says to quote each item verbatim. One item of the 169 held a relative link, `../meta/generic-ui.md#described`, which is one folder short from `docs/backlog/stories/`. The scoped check failed on `lint anchors` (P1 call 26, 38 s). The owner then took three calls (27 to 29, one after another, at about 198k of context) to find in the source whether a story with the link corrected still counts as quoting the item. It does not. Those three calls cost 67k, and the second check (call 30) about 0.6 minutes. Knowing the answer beforehand would have cost nothing.

Procedure miss, far under the bar:

2. **`ideas.md#folder-and-links` was not given to the owner** (call 16), though it was writing a root-cause idea, and that section says which folder an idea goes in. It is about 600 tokens, and the owner found it unaided. Only `task=move-document` tags it.

Not findings:

- **The backlog graph, printed whole** (call 12, 23k) and again without its done stories (call 15): about 25k avoidable, under the bar. The graph is 51.6k characters, and 5.0k without the lines of done stories. The first print was cut at 25k characters, so it did not show the whole graph either. The *Inefficient* line's 40k tokens also count the procedure sections, which the owner needed.
- **The items, printed whole** (calls 7 to 10): sorting them is the job.
- **The phase going on past the context warning**, to 207k: what was left was one script's output, two commits and the last check, less than a new owner's start.
- **The `timeout` flag** on call 8: false. The call printed an item that quotes the words the flag looks for (now a follow-up).

## Sketch

1. **For finding 1:** in `docs/backlog/epics/follow-ups.md`, *The stories*, step 2, and the same words for `S.md` in step 3: quote each item verbatim, except that a relative link's target gains one `../` in a story (as many as the folder needs in `S.md` or an idea). This holds only once `itemKey` in `scripts/lib/backlog-standing.ts` leaves out the leading `../` of a link's target, which the item this run added to `docs/backlog/follow-ups.md` asks for, so make both changes together. High confidence. Saves about 67k and half a minute in a refill that meets such an item.
   - **Tier:** needs-user: it changes an epic's step, and which items a prune removes
   - **Probe:** `phase-owner: bash /grep[^;&|]*(?:itemKey|pruneQuoted|quotedItems)[^;&|]*scripts\/lib/`
2. **For the procedure miss:** in `docs/meta/procedures/ideas.md`, add `edits=docs/backlog/ideas/root-cause/*.md, docs/backlog/ideas/agent-created/*.md` to the `when:` comment of *Folder and links*, so that the edit-time hook delivers it to an owner writing in either folder. Adding `task=write-idea` instead would give 600 tokens to every retro, which does not need them. Medium confidence.
   - **Tier:** unattended
   - **Probe:** `phase-owner: edit docs/backlog/ideas/root-cause/*.md` or `phase-owner: edit docs/backlog/ideas/agent-created/*.md`

## Open questions

1. **Correct the link in the quote, or keep links out of the items?** (a) Sketch 1. (b) A sentence at the top of `docs/backlog/follow-ups.md`: name a page by its path in backticks, never by a relative link. It needs no code, but nothing would hold a writer to it, and one item in 169 broke it here. **Recommendation:** (a), medium confidence.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 6 or more heredoc calls by the owner, none hung or timed out
OPT-060: helped, the owner ran `--clusters` and `--stale` in one call (call 11, about 1k tokens); it listed 2 of 169 items, the owner looked at both deleting commits within one call (call 17), dropped the one that was obsolete and kept the live one, whose file had only moved to `done/`; no writers ran
OPT-101: not exercised, no parked handoff; the matches are a look at the last refill's handoff (call 19) and a search for the `handoff-check` command (call 15)
OPT-152: not exercised, no *Machine stops* section, and no gap over 2 minutes
OPT-154: no effect, the owner ran the whole scoped check with no `--lints` first (call 26, 38 s), and it failed only on `lint anchors`; its later checks passed
OPT-195: not exercised, trigger not met: the 169 items printed were follow-ups to group, which the engine can't judge
OPT-255: not exercised, no edit of the solver; the match is text in the script that wrote the stories
OPT-261: not exercised, no `engine-diff` run; the match is text in the script that wrote the stories
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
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
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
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
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-276: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-283: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-285: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
