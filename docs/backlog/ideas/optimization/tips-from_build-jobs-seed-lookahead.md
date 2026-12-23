# Tips from build-jobs-seed-lookahead

**Status:** IDEA, 2026-12-23 (retro of `build-jobs-seed-lookahead.md`).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [cli-entry-lint.ts](../../../../scripts/lib/cli-entry-lint.ts)

One phase, one phase owner (`e532b267`), no subagents: 28 tool calls, 21 API calls, 478k weighted, $1.56, 25 min. The story's effort (`medium`) fitted: each item named its exact change, and a script or test decided when it held.

## Problem

Time:

1. **A one-second lint failed only in the full `verify`** (P1, calls 16 to 20): **about 10.5 critical-path minutes and 65k weighted tokens.** It should have cost about 1 s, inside a call the owner made anyway.
   - Call 12 put `useLookaheadCache(…)` before the argument parse in `scripts/grammar-rows.ts`. The owner ran the tests, committed and started the full `verify` (call 16, 241 s), which failed on `lint cli entries` alone.
   - The first `verify` had the heavy slot at once, so a pass there would have ended the check at 19:17:10. The pass came at 19:27:40, after:
     - the fix, with the byte comparison and the tests again (call 18, 1.5 min)
     - six new cold and seeded timing pairs for the final code (call 19, 3.5 min)
     - a second full `verify` (call 20, 284 s, of which 197 s waited for another story's baseline)
   - The six pairs were partly the owner's choice: call 13 had three pairs, and the fix only moved the call after the parse. Without them the failure still cost about 7 minutes.
   - `npm run -s lint:cli-entries` takes 0.9 s. `verify -- --changed --lints` runs it too (26 s on a one-line change to the same script, measured for this retro). The phase-owner file excuses a last cluster from `--changed`, and its `--lints` sentence covers only a cluster that adds a file or edits docs. This cluster did edit `docs/meta/parser-pipeline.md`, and the owner ran neither.
   - `forms-drill-all-flag` phase 1 reports the same first failure: work before the CLI's parse, found by its first full `verify`.

The third full `verify` (call 26, 58 s) and second build (call 27, 87 s) are below the threshold: they followed a cache fault in `scripts/lib/deps.ts` that the story's own check found.

## Sketch

1. **Name the lint when a script is edited.** Add a `cli-entry` entry to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, for a `.ts` or `.mjs` file directly under `scripts/`, tests left out: "cli-entry: before the commit, run `npm run -s lint:cli-entries` (1 s): a script that does work before its `defineCli` parse otherwise fails only the full `verify`." It shows once per session. The hook already reads the paths a heredoc script writes, so it would have fired on call 12. Add a case to `scripts/hooks/procedure-at-edit.test.ts` with that call's shape. Confidence: high on the cause, medium that the owner acts on the line.
   **Tier:** `unattended`
   **Probe:** `edit scripts/*.ts` or `edit scripts/*.mjs` or `bash /lint:cli-entries|lint-cli-entries/`

## Open questions

1. Where should the reminder live?
   - (a) the edit-time warning above: it names one lint and costs a line per session that edits a script
   - (b) a wider `--lints` rule in `.claude/agents/phase-owner.md`, for every last cluster that edits a script: it catches the other lints too, at about 30 s a cluster

   **Recommendation:** (a), medium. OPT-154, which added the `--lints` rule, is `regressed` for lint rounds that caught nothing, so widening it is the user's choice.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the probe matched about 14 heredoc calls, none of which hung or ran to its timeout
OPT-152: not exercised, the pack names no machine stop; another checkout's baseline in the heavy-run log accounts for the 197 s wait
OPT-153: not exercised, no foreign-word fence was written; the probe matched a `git log` of `lint-md-balance.mjs`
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-164: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
OPT-168: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-170: not exercised, probe matched nothing
