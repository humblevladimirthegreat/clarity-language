# Tips from claims-advanced

**Status:** IDEA, 2026-12-27 (retro of `claims-advanced.md`).
**Related:** [unit worktrees](../../../../.runner/node_modules/story-runner/src/unit-worktree.ts), [the scoped check](../../../../scripts/verify.ts), [the claims report](../../../meta/grammar-tables.md#claims)

Two phases, 11 workers, 9 researchers: 13.5M weighted tokens, $41.82, 91 minutes. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check, and the first readers found a difference in 22 of the 71 sentences. The epic ends with this story, so a fix that serves only claims is worth little now. Savings are estimates.

## Problem

Time findings:

5. **`grammar-rows -- --claims` over every page, for a question `--unclaimed` answers** (high confidence). The Definition of Done names the bare command. In phase 1 it passed its 120 s timeout (call 9), and the owner slept 60 s and 45 s more for it (calls 13 and 16) before it ran `--unclaimed` (call 17). In phase 2 it passed the timeout again (call 16). About 6 minutes, where a few seconds would do.

Not findings:

- **The owner's calls past 300k** (phase 1, calls 98 to 122): claims nobody has compared fail the gate, so it could not hand off before C6 was done. The cause is `leaf-sized-past-its-context` in the [ledger](../../../meta/optimization-ledger.md).
- **What the leaves share** (`types.ts`, `grammar-tables.md`, the word groups): the rules each writer needs.
- **Settling the readers' differences:** four fixers, 1.17M, for the 22 sentences.
- **The approach:** the fourth case of `claim-forms-by-letters.md` took part of one fixer, and phase 2 added none.

## Sketch

5. **For finding 5:** in `docs/meta/grammar-tables.md`, at the entry for `grammar-rows -- --claims [PAGE|BAND…]`, which does not name the flag: `--unclaimed` lists only the sentences with neither a claim nor a verdict, in seconds, while the list of every page takes over two minutes.
   - **Confidence:** medium-low: both owners took the command from the story, and no story that names it is left
   - **Tier:** `deferred: a later retro finds another owner that ran grammar-rows -- --claims over every page to learn which sentences have no claim`
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims\s*(?:\d?>|\||;|$)/`

## Sizes

First estimate 1, map forecast 1, phases run 2. The second phase was the close: the epic's section, the pending claims, the timing. No story was resized: the epic has no open story, and none outside it writes claims or has a list of sentences to judge by hand.

- **Left alone, engine or tooling work of another kind:** the stories of `provider-agnostic.md`, `effect-v4.md`, `separate-runner.md` and `recall-check-in-runs.md`.
- **Left alone, grammar work with another cost:** `forms-trade-retie-gaps-7`, `forms-tree-trade-trial-8` (trades of the forms tree), `simplify-joins-adjective-swap` and `simplify-joins-front-joins` (a change of the language).
- **Left alone, no size to change:** the two refills and `mind-map-node-font`.
