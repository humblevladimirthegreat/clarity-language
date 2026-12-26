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
2. **For finding 1, the hint:** in `scripts/verify.ts`, when a baseline that stopped at `tsc` holds a `Cannot find module 'NAME'` error and `package.json` lists `NAME`, print one advisory last line: the package is missing from `node_modules`; unlink a linked `node_modules`, run `node scripts/npm-ci.mjs`, and take the baseline again without `--reuse`. The verdict, the saved record and the exit code stay as they are. Add a case to `scripts/verify.test.ts`. It spares the search for the remedy (about 40k here), not the second baseline. The `nudge-broken-baseline` hook (OPT-251) gives these steps only at a leaf's launch, and this owner started none.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`

## Open questions

- **Is the hint worth adding when sketch 3 of `tips-from_forms-trade-compound-joins.md` would have the baseline refuse to start?**
  - (a) Add it now. That sketch waits for the user and needs the `lockDrift` fix first.
  - (b) Wait for the refusal, which also saves the first baseline and keeps the broken record out of the shared store.
  - **Recommendation:** (a) (medium confidence): several runs in one day paid for the search, and the refusal can take the line over.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 7 heredoc calls, none hung or timed out
OPT-060: not exercised, no follow-ups refill; the owner read two lines of the page (call 21)
OPT-152: not exercised, the pack has no *Machine stops* section, and no lock wait to explain
OPT-154: no effect, `--changed --lints` ran before both clusters' commits (call 27, 106 s; call 31, 38 s) and caught nothing; C1's scoped check then passed (194 s), and C2 was committed on the lints and its own tests, with the full `verify` right after passing; still `regressed`
OPT-161: not exercised, the recording step (call 25) named no failing test
OPT-183: not exercised, no rule was written in `src/realize/`; the import test refused a moved constant (call 17), and the owner kept it in `read.ts` with no new `REALIZE_IMPORTS` entry
OPT-195: not exercised, no list of examples was sorted
OPT-207: no effect, the warning came with call 25, and calls 26 and 31 still put `;` after `npm test` and `grammar-rows -- --check`, though they redirected the row check and printed its exit code; every check passed, so it cost nothing
OPT-228: not exercised, `outline --cluster` ran once (call 11), and the context ended at 153k, far from the 300k threshold
OPT-243: not exercised, each scratch script took seconds
OPT-245: not exercised, the one edited test file was recorded (call 25) before the scoped check, and no warning named it
OPT-251: not exercised, the start baseline did stop at `tsc`, but the owner started no leaf, so the hook had no call to fire on
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-137: not exercised, probe matched nothing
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
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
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
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
