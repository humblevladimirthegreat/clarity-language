# Tips from the code-doc-comments run

**Status:** IDEA, 2026-12-10. Written by the retro after the `npm run run-queue` run of `code-doc-comments.md` (one phase, 2026-12-10 23:03 to 23:25 UTC, $16.71). No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the ledger watch.

The causes below were measured but stayed under the bar. If a later retro finds one again, the two runs together may reach it:

- Each of the ten leaves ran `npm run verify -- --changed` (3.1 to 4.7 min each, run side by side), although `comment-only.mjs` and the owner's full verify after the merge covered them. That was about 3 min on the critical path.
- The `fork` wait placeholder cost 24k weighted plus a 12k call by the owner, not the ~110k the phase report gave.
- The owner read `conducting settle-decision` for a story with no open decision: about 49k with its carry.
- Leaves called `outline` from a subdirectory: about 6k each, in 3 to 5 leaves. This one went to `follow-ups.md`.
