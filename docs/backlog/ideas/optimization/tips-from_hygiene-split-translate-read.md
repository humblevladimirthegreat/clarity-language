# Tips from hygiene-split-translate-read

**Status:** IDEA, 2026-12-26 (retro of `hygiene-split-translate-read.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/verify.ts`](../../../../scripts/verify.ts), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts)

One phase, one owner (`138a7a8d`), no subagents: 612k weighted tokens, $1.98, 24 minutes. The effort (`high`) fitted: it is the epic's row for a split, and the owner had to choose where `DATED_STANCE_KEYS` lives when the realizer's import test refused the move.

## Problem

1. **The worktree started without a package its lockfile names** (P1 calls 16 and 19 to 24): **about 55k weighted avoidable, and about 3 critical-path minutes** (high confidence on the cause, medium on the amounts). It should have cost the owner nothing.
   - The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`: `lockDrift` trusts the hidden lockfile, which lists `xstate`, while the main checkout has no such folder. It still had none when this retro ran.
   - **Tokens:** the owner met the fault in its own `typecheck` (call 15), then looked for the cause and the remedy in the packages, the dependency rules, the follow-ups, the ledger and `npm-ci.mjs` (calls 16 and 19 to 21). Their results carry about 29k, and call 21 took a turn of its own.
   - **Time:** the start baseline (call 4) stopped at `tsc` after 36 s and exited 0. The rebuild (call 24) ran from 19:36:57 to 19:42:29 UTC, and call 26 waited for its end with `verify -- --wait`.
   - The start baseline's output had been ready since 19:34:55, but its last lines say only that the baseline was written, and list the jobs that did not run. Nothing names the package or the repair.

Below the threshold:

- C1's `--changed --lints` (106 s) and scoped check (194 s) held the owner for 5.1 minutes with nothing beside them (call 27). Both were required. C2's two dry runs had passed, but its moves could not start in the same checkout while the check read it.
- The check-move output of C2 was printed (call 29, 6k tokens, 16k carry) before a script compared it (call 31).

## Sketch

1. **For finding 1, the cause:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` look for each package's folder. This is one more run that paid for it, and no second fix is needed. Until it lands, `node scripts/npm-ci.mjs` in the main checkout, with no slot busy, stops the cost (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`
