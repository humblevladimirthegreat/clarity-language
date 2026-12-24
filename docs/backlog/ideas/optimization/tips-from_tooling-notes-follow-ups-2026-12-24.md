# Tips from tooling-notes-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-24 (retro of `tooling-notes-follow-ups-2026-12-24.md`).
**Related:** [testing.md](../../../meta/testing.md), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner, no subagents: 1.73M weighted tokens, $5.16, 28 min for 20 fixed items. The effort (`high`) fitted: the fixes were settled and the owner chose how to build them. The owner ended at 282k of its 300k context.

## Problem

Tokens:

1. **Code files read whole while mapping** (P1, before the preflight commit): **about 80k weighted tokens avoidable** (medium confidence on the cause, low on the amount).
   - Four calls carried about 139k: `test-files.ts` and `test-imports.ts` (call 7, 18k), `scripts/test.mjs` (call 10, 45k), `summary-only.ts` and `grammar-rows-own-text.ts` with a grep (call 18, 45k), `token-report-clusters.ts` (call 19, 31k). All were `cat` in Bash, and the carry ran to the end of the phase.
   - The run did edit these files, but in a few places each, and deleted `summary-only.ts`. Outlines and the declarations to change would have cost about 60k.
2. **Five tries at a cheap scene test** (P1, calls 32 to 36, C1): **about 75k weighted tokens avoidable**, and about 1 minute (medium confidence).
   - The new `grammar-sets` test runs the script in a copied checkout. The probe took 16.7 s there, because the copied files are new to tsx's cache.
   - Each later try met one more limit of running TypeScript without tsx: strip-only mode refuses a parameter property (call 33); transform mode keeps a type-only import, `IProduction` (call 34); with esbuild's output, one more failure (call 35), because `grammar-sets` reads the comments in the form tables, which esbuild drops. Call 36 passed, in 2.6 s.
   - Calls 33 to 36 cost 117k. One call with a helper to copy from would have cost about 40k.

Below the threshold, so not findings: the procedure sections the hooks printed (about 55k of carry at most, low confidence, and part of it was needed), one scoped check that failed only on the docs lint (call 60, 83 s), and the 2.9 min wait for the heavy slot before the full `verify`, which another story's build held.

## Sketch

1. **For finding 1:** the opportunity already in the ledger. This run is one more case of files read whole by `cat` before the preflight commit, so a hook on Read alone would have missed all of it (medium confidence).
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 80k weighted tokens
2. **For finding 2:** move the general part of `sceneCheckout` and `TS_FOR_JS` from `scripts/grammar-sets.test.ts` to a shared test helper under `scripts/lib/`: given a script and the extra files it reads, it copies the import graph, compiles it with esbuild, and leaves named folders as written. A line in `docs/meta/testing.md` would point to it. Only one test uses it now, so wait for a second (medium confidence).
   - **Tier:** deferred: a later retro finds another agent that builds a copied checkout to run a repo script in, or tunes one for time
   - **Probe:** `phase-owner: bash /registerHooks|experimental-transform-types|sceneCheckout/` or `worker: bash /registerHooks|experimental-transform-types|sceneCheckout/`

## Open questions

- **Should the scene helper be shared now or at its second use?** Now: the next author finds it, but its shape is a guess from one script. At the second use: two callers show what varies. **Recommendation:** at the second use (medium confidence).

## Ledger watch

OPT-051: not exercised, the heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-108: not exercised, no leaf ran and no engine code changed a reading; the probe matched the report's word "fixture"
OPT-141: not exercised, no `grammar-rows -- --summary-only` run for cites; this story removed the flag (`72deea699`), and the probe matched the calls that did so
OPT-143: not exercised, the one full `verify` passed and no scoped check failed on tests; the probe matched the text of a procedure edit (call 64)
OPT-144: not exercised, this story removed `--summary-only` and `--by-section` (`72deea699`); the probe matched the calls that did so
OPT-151: not exercised, the `$(grep -rln …)` list (call 43) found its file, the call held no heredoc, and it did not hang
OPT-152: not exercised, no *Machine stops* section; the one long lock wait (2.9 min) matches the build of `gate-rule-rulings` in `heavy-runs.jsonl`
OPT-154: no effect, the owner never ran `--changed --lints`; of its three `--changed` checks (77 s, 52 s, 83 s) the third, on a cluster that added files and removed a flag a page named, failed only on `lint meta docs`; the owner then reran that lint alone
OPT-158: not exercised, no full run put a test file over its budget; the owner tuned its own new test with `npm test -- FILE --times` and added its row to `test-cost-allow.tsv`
OPT-161: not exercised, trigger not met: no recording step named a failing test, and the full `verify` passed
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
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
