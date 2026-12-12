# Tips from the fail-loudly-parse run

**Status:** IDEA, 2026-12-11. Written by the retro after the `npm run run-queue` run of `fail-loudly-parse.md` (phase 1, a phase 1 fix session, phase 2; 2026-12-11 20:53 to 21:51 ET, $6.77, 2.4M weighted tokens).
**Related:** [verify.ts](../../../../scripts/verify.ts), [verify lib](../../../../scripts/lib/verify.ts), [build-output.ts](../../../../scripts/lib/build-output.ts), [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [fail-closed.mjs](../../../../scripts/hooks/fail-closed.mjs)

## Problem

Tokens:

1. **Verify's full run named a passing test as the failure, so phase 1 misread a real failure as a hang (about 400k weighted tokens and 20 critical-path minutes; at least 220k and 4 minutes).** Phase 1's full `verify` (calls 101 and 105, 184 s) failed with one key: `test | (failed) | ✔ RNe-N: a holder's conditional runs in the view …`. That is a *passing* test line. `jobKeysUnder` in `scripts/lib/verify.ts` falls back to a job's last line when it parses no `✖` line. The real failure (`runs every check on the lending spec`, `UnknownWordError: unknown word: anaxagera`, in `src/spec/check.test.ts`) was in `tmp/logs/test-last.log`, which the build's `npm test` writes. Verify's output never points there. The owner grepped `verify-last.log` three times (107 to 109, a flagged chain) and ran the named test alone (110, which passed). It then reran the full verify with no edit (111, 108 s), contrary to [conducting.md](../../../meta/procedures/conducting.md#commits), step 6 after the last merge. It grepped twice more (112 to 114) and, at 177k context, handed off a "shard 3 hangs" cluster (115 to 119). Calls 106 to 119 cost 263k. The gate's `npm test` then printed the failure in its first line. That cost a fix session (255k, 6.3 min) whose calls 1 to 8 (about 90k) rebuilt the cause, a second gate (3.5 min), and a landing-only phase 2 (144k, 9.2 min) with a full start baseline (262 s) and a `--since main` (3.6 min). It should have cost one `grep ✖ tmp/logs/test-last.log` (about 20k). After that, the topic fix went into phase 1 (about 8 calls, roughly 180k at its context) and one full verify, about 7 minutes in all, against the 27 minutes from call 106 to phase 2's end.
2. **A malformed parser file crashed the edit-time hook, which then blocked the edit that would fix it (about 80k weighted tokens).** Phase 1, call 60: a scratch script put `import { assertNever } …` inside `classify.ts`'s multi-line `import {`. `procedure-at-edit.mjs` loads its TypeScript through tsx (`loadLib`), and the import chain behind it reaches `src/parse/classify.ts`. So the hook crashed with esbuild's `Expected "as" but found "{"`, and `failClosed` blocked the next Bash (62) and Edit (64, flagged `edit-fail denied`) calls. The owner got out with `git checkout -- src/parse/classify.ts` (65) and redid the file's edits by hand (66 to 70). Calls 62 to 70 cost about 99k at 132k to 136k context. It should have cost the one fix call 62 tried (about 16k). An advisory hook that reads only procedure pages has no reason to compile parser code.

## Sketch

1. **Verify points a test failure it cannot parse at the test log** (`scripts/verify.ts`, the summary it prints). When the `test` job failed and its only keys are the catch-all `test | (failed) | …`, read `tmp/logs/test-last.log`. Print the failing tests that `testFailureLines` (`scripts/lib/build-output.ts`) finds there, up to about 10 lines, then `failing tests: tmp/logs/test-last.log`, before the `full log:` line. When it finds none, print the log path alone. Keys, the baseline and the last line stay unchanged, so nothing that reads them changes. Confidence **medium**: the log is written in the checkout by a full or `--changed` run's `npm test`, but a `--snapshot` baseline builds in a worktree it removes, so the fix applies to the owner's own runs only.
   **Tier:** unattended
   **Probe:** `bash /test-last\.log/ or report /shard \d+\/\d+/i`
2. **The edit-time hook stops loading parser code** (`scripts/hooks/procedure-at-edit.mjs` and the import chain behind `loadLib`: `scripts/lib/procedure-sections.ts` → `scripts/lib/page-section.ts`, `scripts/lint-anchors.ts`, `scripts/outline.ts` → `src/lint/…`). Find the edge that reaches `src/parse/` and cut it, for example by moving `headingText` and `githubSlug` into a leaf module under `scripts/lib/`. Then add a test that loads `loadLib` with `src/parse/classify.ts` unreadable. Confidence **medium**.
   **Tier:** needs-user: it may touch files under `src/`, and it bears on the user's *guard hooks fail closed* decision
   **Probe:** `report /hook.*crashed|crashed hook/i`

## Open questions

- **Sketch 1's carrier.** (a) Verify prints the test log's failures, as above. (b) Add one sentence to `.claude/agents/phase-owner.md`: "A `test | (failed)` key names no failing test: grep `✖` in `tmp/logs/test-last.log`; never rerun the full verify to see it." (c) Find why the build's `test` job output had no `✖` block when `npm test`'s own summary did, and fix the keying so the key names the failing test. **Recommendation:** (a), since a tool beats a sentence. Take (c) only if a later retro sees the same key again. Confidence **medium**.
- **Sketch 2's shape.** (a) Cut the import chain. (b) Have `procedure-at-edit` return no sections when `loadLib` throws a transform error from a file under `src/`, and let the call through. **Recommendation:** (a). It keeps every hook failing closed and removes the cause. (b) weakens fail-closed for one hook. Confidence **medium**.

## Ledger watch

OPT-026: not exercised, a queue run with no runner transcript (3 phase-owner sessions only)
OPT-070: not exercised, both `verify -- --since main` calls (fix session 24, P2 10) followed a commit or a baseline, never a `verify --changed` on a clean tree
OPT-076: not exercised, phase 1's full verify failed and the fix session ran none, so both gates ran the full `npm test` (1m54s, 1m42s) with no reuse to judge
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
