# Tips from forms-trade-compound-joins

**Status:** IDEA, 2026-12-26 (retro of `forms-trade-compound-joins.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [quiet verification](../../../meta/procedures/conducting.md#quiet-verification), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts), [`scripts/verify.ts`](../../../../scripts/verify.ts)

One phase, one owner (`45978ad1`), no subagents: 1.75M weighted tokens, $5.22, 31 minutes. The effort (`high`) fitted: the user had settled the one decision, and the owner chose only how to build it.

## Problem

2. **The worktree started without a package that its lockfile names** (P1 calls 36 to 38): **about 80k avoidable**, and about 1 critical-path minute (high confidence on the cause, medium on the saving). It should have cost the owner nothing.
   - The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`: `lockDrift` trusts the hidden lockfile, which lists `xstate`, while the main checkout has no such folder. That retro left this run's cost out of its total.
   - The start baseline (call 4) ran on the broken packages, stopped at `tsc` and exited 0, so nothing said that it was no use. The owner met the fault about 4 minutes later, in its own `typecheck` (call 32).
   - The broken baseline was also filed in the clone's shared store. After the `npm ci`, the second baseline (call 39, with `--reuse`) took that record back, with its 22 error keys. The scoped check then counted 22 errors as resolved, and the owner built a third baseline (call 47, 6.1 minutes on the heavy slot, in the background, so off the critical path).
   - It goes on: at 17:33 UTC the start baseline of `plan-resume` filed a record for `6f33920f4` with the same `xstate` errors.

Below the threshold:

- C1's scoped check (call 46) held the owner for 6.5 minutes, longer than the full `verify` (5.2), since the change reached 400 test files. It was a required check and found a real fault. Drafting C2 beside it would have saved about 3 minutes.
- A stem scan with one regular expression of 805 alternatives ran past its 120 s timeout (call 63, about 2 minutes). The rewrite took 6 seconds.

## Sketch

2. **For finding 2, the cause:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` (`scripts/lib/node-modules-sync.ts`) look for each package's folder. This run is more evidence for it, and no second fix is needed.
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`
3. **For finding 2, the broken baseline:** `verify -- --baseline` (`scripts/verify.ts`) asks `lockDrift`, once sketch 2 is in, before it takes the heavy slot. When a package is missing, it exits 1 at once, names the package and gives the fix: unlink a linked `node_modules`, then `node scripts/npm-ci.mjs`. No broken record is then saved or filed, and the owner hears of the fault at its first call.
   - **Confidence:** medium
   - **Tier:** `needs-user: it makes a check refuse to start, which is no unattended kind, and it needs sketch 2 first`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`

## Open questions

- **Should `verify` refuse on missing packages, or run and file nothing?**
  - (a) Refuse at once. The owner fixes the packages before any work rests on them.
  - (b) Run, but keep the record out of the shared store. Other checkouts are safe, but the owner still gets a baseline that hides `tsc` errors.
  - **Recommendation:** (a) (medium confidence).
