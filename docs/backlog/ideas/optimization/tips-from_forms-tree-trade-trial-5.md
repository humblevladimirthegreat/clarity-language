# Tips from forms-tree-trade-trial-5

**Status:** IDEA, 2026-12-27 (retro of `forms-tree-trade-trial-5.md`).

One phase, no subagents: 891k weighted tokens, $2.75, 28 minutes. The effort (`high`) fitted: the trial's steps were settled, and the owner had to judge the cause of each failure and what the gap story holds. Costs below are estimates, since some API calls also did other work.

## Problem

Token findings:

1. **The story still gave advice that a fix had made needless** (high confidence in the cause). About 85k weighted tokens and 2 critical-path minutes, where nothing was needed.
   - The story told the owner to run a whole `npm test` after the build, because the build's log could lose the end of a test shard, and cited the item of `docs/backlog/follow-ups.md` that said so. `5ec38f807` fixed that and removed the item about seven and a half hours before the run, but left the story as it was. The last retro's tips file had asked for both in one change.
   - Calls 23 and 27: the whole `npm test` ran on the tree the build had just tested. Its wait held the phase up from 12:52:38 to 12:54:28 and cost about 21k. It named the same 4 tests as the build's footer.
   - Calls 46, 48 and 52 to 57: the owner had copied the advice into the next trial, found the cited item gone, and searched for where it went: about 64k over three turns at 168k to 170k context. Call 58 then corrected the next trial's text.

Not findings:

- The second build (calls 28 and 37, 7.6 minutes): the story asks for it, and it showed that no failure hid another.
- The compound call that was refused for want of an approval (call 41) and sent again in parts (calls 42 to 47): about 30k, under the threshold.
- The size hints of `backlog -- new`: under 4k tokens of output with all else call 40 printed.

## Sketch

1. **For finding 1:** add an advisory path warning on `docs/backlog/follow-ups.md` to the edit-time hook (`runner/src/hooks/procedure-at-edit.mjs`): when you remove an item because you fixed it, run `git grep -n 'follow-ups.md' -- docs/backlog/stories`, and take out of each open story the workaround that cites the item. Only this story and one refill story name that file today, so the cause is rare, and the warning would also show on every plain append. The next trial's text is already right, so nothing is left to correct by hand.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another story whose text sends its owner round a fault that a fix had already removed`
   - **Probe:** `report /(?:story|its text) (?:asked|asks|told|says).*(?:fixed since|already fixed|out of date)/i`

## Open questions

None.
