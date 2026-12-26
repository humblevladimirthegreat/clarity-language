# Tips from full-check-age

**Status:** IDEA, 2026-12-26 (retro of `full-check-age.md`).

One phase, one phase owner with no subagents: 1.2M weighted tokens, $3.69, 22 minutes. No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the ledger watch. The effort (`xhigh`) fitted: the story edits runner files on the always-review list.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the matched heredoc calls hung
OPT-101: not exercised, no parked handoff; the match is a call before the first handoff (P1 call 23)
OPT-137: not exercised, trigger not met: the one browser probe (P1 calls 35 and 37) looked at the runner UI, not the site
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-154: helped, P1 call 40 ran `--changed --lints` (under 2 min) and met a lint finding in `scripts/release.ts` with no test run; it was fixed before the commit (call 42), and the one full `verify` passed
OPT-161: not exercised, trigger not met: the one full `verify` passed
OPT-195: not exercised, trigger not met: the matched scratch scripts are edits and one browser probe, and no list was sorted by hand
OPT-196: not exercised, trigger not met: the full `verify` (P1 call 47) went in the same message as a commit (call 46), but that commit passed
OPT-208: helped, the `git-scene` warning fired once in P1, and the owner recorded the scene and ran `git-answers.test.ts` (call 31, and the test again in call 43) before the commit; the full `verify` passed
OPT-209: not exercised, trigger not met: the piped named tests joined to a commit (P1 call 43) passed
OPT-228: not exercised, trigger not met: the cluster was sized at about 63k and grew the context by 77k, which ended at 225k, under the 300k threshold
OPT-231: not exercised, the browser probe opened the runner UI, not the site
OPT-237: not exercised, no `npm run full-check` ran: the matched calls only write text that names it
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
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-230: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-235: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
