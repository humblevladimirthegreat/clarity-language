# Tips from tooling-notes-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-24 (retro of `tooling-notes-follow-ups-2026-12-24.md`).
**Related:** [testing.md](../../../meta/testing.md), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner, no subagents: 1.73M weighted tokens, $5.16, 28 min for 20 fixed items. The effort (`high`) fitted: the fixes were settled and the owner chose how to build them. The owner ended at 282k of its 300k context.

## Problem

Tokens:

2. **Five tries at a cheap scene test** (P1, calls 32 to 36, C1): **about 75k weighted tokens avoidable**, and about 1 minute (medium confidence).
   - The new `grammar-sets` test runs the script in a copied checkout. The probe took 16.7 s there, because the copied files are new to tsx's cache.
   - Each later try met one more limit of running TypeScript without tsx: strip-only mode refuses a parameter property (call 33); transform mode keeps a type-only import, `IProduction` (call 34); with esbuild's output, one more failure (call 35), because `grammar-sets` reads the comments in the form tables, which esbuild drops. Call 36 passed, in 2.6 s.
   - Calls 33 to 36 cost 117k. One call with a helper to copy from would have cost about 40k.

Below the threshold, so not findings: the procedure sections the hooks printed (about 55k of carry at most, low confidence, and part of it was needed), one scoped check that failed only on the docs lint (call 60, 83 s), and the 2.9 min wait for the heavy slot before the full `verify`, which another story's build held.

## Sketch

2. **For finding 2:** move the general part of `sceneCheckout` and `TS_FOR_JS` from `scripts/grammar-sets.test.ts` to a shared test helper under `scripts/lib/`: given a script and the extra files it reads, it copies the import graph, compiles it with esbuild, and leaves named folders as written. A line in `docs/meta/testing.md` would point to it. Only one test uses it now, so wait for a second (medium confidence).
   - **Tier:** deferred: a later retro finds another agent that builds a copied checkout to run a repo script in, or tunes one for time
   - **Probe:** `phase-owner: bash /registerHooks|experimental-transform-types|sceneCheckout/` or `worker: bash /registerHooks|experimental-transform-types|sceneCheckout/`

## Open questions

- **Should the scene helper be shared now or at its second use?** Now: the next author finds it, but its shape is a guess from one script. At the second use: two callers show what varies. **Recommendation:** at the second use (medium confidence).
