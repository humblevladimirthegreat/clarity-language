# Tips from hygiene-reword-queue-pages

**Status:** IDEA, 2026-12-25 (retro of `hygiene-reword-queue-pages.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [conducting.md](../../../meta/procedures/conducting.md)

One phase, no subagents: 454k weighted tokens, $1.57, 20 minutes, all on the critical path. The effort (`medium`) fitted: each item named its change, and both checks passed first time. No token cause reached the bar. Savings are estimates.

## Problem

Time:

1. **A one-cluster phase waited for a baseline and a scoped check just before the full `verify`: about 8 critical-path minutes avoidable** (medium confidence).
   - The edits, to six procedure pages and the allowlist in `scripts/lib/meta-docs-content.ts`, were done by 17:03:13, 3 minutes into the phase.
   - Call 24 then blocked 5.6 minutes in `verify -- --wait`. The start baseline (call 5) had queued behind the baseline of `solver-truth-rest` until 17:06:35, and the memory guard stopped it at 17:08:53. It saved nothing, and nothing later needed it.
   - The same call ran `verify -- --changed` for 2.6 minutes. The full `verify` (call 26, 7.9 minutes) came next. *Quiet verification* gives such a cluster no scoped check, but the story's Definition of Done asked for one, "run once, last".
   - The full `verify` alone would have been enough: about 8 minutes of checks, not 16.

Below the bar: the pages' flagged lines printed twice (calls 9, 14 and 15), under 30k of carry.

## Sketch

1. **For the wait in finding 1:** in `docs/meta/procedures/conducting.md` (*Quiet verification*), a phase with one cluster left whose next check is the full `verify` starts no baseline. When that `verify` fails on an error outside the lines the story changed, the owner runs `npm run verify -- --baseline --reuse` then and checks again, as a [docs-only story](../../../meta/procedures/conducting.md#docs-only) does. A story whose Definition of Done names `engine-diff -- --diff` keeps its start save. This widens sketch 3 of `tips-from_summaries-templates.md`, which covers only a resumed phase, so settle the two together. It saves about 5.6 minutes here.
   - **Confidence:** medium
   - **Tier:** `needs-user: it drops the start baseline, a step of the procedure, for some phases`
   - **Probe:** `phase-owner: bash /verify -- --wait/`
2. **For the scoped check in finding 1:** in `.claude/agents/phase-owner.md` (*Check a cluster scoped*), extend the sentence "A last cluster whose next check is that full `verify` takes no `--changed`" with: "even when a Done item names `verify -- --changed`, which the full `verify`'s pass meets". The full run covers every job of the scoped one. It saves about 2.6 minutes here.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

- **Should sketch 1 cover every one-cluster phase, or only one that touches no code under `src/`?** An engine change is likelier to fail its full `verify`, and then the baseline has to be built after all. **Recommendation:** every one-cluster phase, since the baseline is needed only when an error falls outside the story's lines (**low** confidence).

## Ledger watch

OPT-051: not exercised, 4 heredoc calls (16, 22, 23, 27), none timed out; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-152: not exercised, no *Machine stops* section; the gaps of 8.2 and 8.0 min are a `verify -- --wait` with a scoped check (call 24) and the full `verify` (call 26)
OPT-154: no effect, C1 edited docs and the owner ran no `--changed --lints`; its one scoped check (call 24, 152 s) passed at once, so no scoped check failed on a lint job
OPT-195: not exercised, trigger not met: no list of examples was sorted, and the scratch script (call 22) reworded pages
OPT-210: helped, the owner read, wrote its handoff and made every edit (calls 6 to 23) while the baseline built, and ran `verify -- --wait` (call 24) only with a scoped check next; the 5.6 min it still blocked is finding 1
OPT-211: helped, the one scoped check (call 24) ran in the foreground in one call, and none was polled
OPT-215: not exercised, the 3 `context-threshold` fires were no threshold warning (context 137k at most, under the 300k threshold)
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
OPT-101: not exercised, probe matched nothing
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
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-212: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-216: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
