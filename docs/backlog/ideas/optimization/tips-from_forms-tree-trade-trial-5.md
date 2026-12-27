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

1. **For finding 1:** add an advisory path warning on `docs/backlog/follow-ups.md` to the edit-time hook (`scripts/hooks/procedure-at-edit.mjs`): when you remove an item because you fixed it, run `git grep -n 'follow-ups.md' -- docs/backlog/stories`, and take out of each open story the workaround that cites the item. Only this story and one refill story name that file today, so the cause is rare, and the warning would also show on every plain append. The next trial's text is already right, so nothing is left to correct by hand.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another story whose text sends its owner round a fault that a fix had already removed`
   - **Probe:** `report /(?:story|its text) (?:asked|asks|told|says).*(?:fixed since|already fixed|out of date)/i`

## Open questions

None.

## Ledger watch

OPT-039: not exercised, trigger not met: the detached worktree (call 13) stood at `HEAD` for the trade, and no script compared round-trip runs
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire, and no call with a heredoc hung
OPT-065: helped, one `lookup-chain` fire (12:55:43, at call 34); the owner then sent its lookups in parallel (calls 36 and 37, 42 to 47, 48 to 51, 52 and 53, 54 to 57), and the report flags no chain
OPT-071: not exercised, no one-lookup chain of three turns came after the one fire, so nothing called for a second
OPT-101: not exercised, no parked handoff: the match (call 7) read the last trial's handoff for its results
OPT-123: not exercised, trigger not met: past 150k context the owner made no run of 10 one-search turns
OPT-152: not exercised, the pack has no *Machine stops* section, and the heavy lock waited 0.0 min
OPT-154: no effect, the change added two stories and edited docs, but the owner never ran `--changed --lints`; its one scoped check passed first time (call 59, 55 s with the tests before it)
OPT-176: helped, after the edit-time warning the owner ran `scripts/backlog-data.test.ts` before the scoped verify in one `&&` call (call 59); both passed first time
OPT-195: not exercised, trigger not met: the scratch scripts compared retied lines and edited stories, and no list of over 100 examples was sorted by hand
OPT-207: no effect, the warning came once, on call 17; call 28 still piped `grammar-rows -- --check` and `npm test` and went on with `;` to the full build; it cost nothing, since the trial wanted the build whatever they said
OPT-227: helped, the oracle (call 14) ran in the background on the untraded tree while the trade, the retie and the stamps were done in the scratch tree (calls 15 to 18), and its result was read at call 18 with no wait
OPT-241: not exercised, no message was reworded: the match is a scratch script
OPT-249: no effect, the first build's footer gave the count (4 tests in 4 files) and one `rerun:` line, but the owner ran the whole `npm test` (call 23), as the story asked, and grepped `build-last.log` for one test's diff (call 24)
OPT-254: not exercised, neither render (calls 17 and 28) named a cite, and no later check failed on one
OPT-261: not exercised, trigger not met: the match is the text of the gap story, and the oracle changed 0 cases
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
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
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-263: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
