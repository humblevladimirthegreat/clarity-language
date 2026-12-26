# Tips from forms-trade-compound-joins

**Status:** IDEA, 2026-12-26 (retro of `forms-trade-compound-joins.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [quiet verification](../../../meta/procedures/conducting.md#quiet-verification), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts), [`scripts/verify.ts`](../../../../scripts/verify.ts)

One phase, one owner (`45978ad1`), no subagents: 1.75M weighted tokens, $5.22, 31 minutes. The effort (`high`) fitted: the user had settled the one decision, and the owner chose only how to build it.

## Problem

1. **The owner read code wide while mapping** (P1 calls 14 to 17 and 19 to 23): about 220k weighted of carry, of which **about 90k avoidable** (medium confidence). Outlines, greps and the named declarations would have cost about 130k, since the design did turn on how the retie works.
   - Calls 14, 15 and 19 read `src/forms/respell.ts` from line 24 to its end, and call 16 read lines 28 to 330 of `src/forms/retie.ts`. The commits changed 11 and 15 lines of them.
   - Calls 17, 20 and 21 read `code-respell.ts` whole and long ranges of `scripts/retie-docs.ts` and `scripts/lib/retie-forms.ts`, none of which the story edited.
   - Calls 11 and 12 had first tried `cat` on the two large files. Bash saved both outputs, and the owner then read the files by `sed -n` slices.
2. **The worktree started without a package that its lockfile names** (P1 calls 36 to 38): **about 80k avoidable**, and about 1 critical-path minute (high confidence on the cause, medium on the saving). It should have cost the owner nothing.
   - The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`: `lockDrift` trusts the hidden lockfile, which lists `xstate`, while the main checkout has no such folder. That retro left this run's cost out of its total.
   - The start baseline (call 4) ran on the broken packages, stopped at `tsc` and exited 0, so nothing said that it was no use. The owner met the fault about 4 minutes later, in its own `typecheck` (call 32).
   - The broken baseline was also filed in the clone's shared store. After the `npm ci`, the second baseline (call 39, with `--reuse`) took that record back, with its 22 error keys. The scoped check then counted 22 errors as resolved, and the owner built a third baseline (call 47, 6.1 minutes on the heavy slot, in the background, so off the critical path).
   - It goes on: at 17:33 UTC the start baseline of `plan-resume` filed a record for `6f33920f4` with the same `xstate` errors.

Below the threshold:

- C1's scoped check (call 46) held the owner for 6.5 minutes, longer than the full `verify` (5.2), since the change reached 400 test files. It was a required check and found a real fault. Drafting C2 beside it would have saved about 3 minutes.
- A stem scan with one regular expression of 805 alternatives ran past its 120 s timeout (call 63, about 2 minutes). The rewrite took 6 seconds.

## Sketch

1. **For finding 1:** the open opportunity's fix, a hook that answers a long read of a code file before the preflight commit with the file's outline. This run adds one case: after a `cat` whose output Bash saved, the owner read the same file in slices, so the hook should count the slices of one file together.
   - **Confidence:** low on the fix, medium on the cost
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 90k weighted tokens`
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

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (after call 63) named pid 639124 as still using CPU; the owner stopped it in the next call and its faster scan ended in 6 s; 0 `deny-stdin-read` fires, and no heredoc call hung on stdin
OPT-060: not exercised, no follow-ups refill: the owner only added an item (call 62)
OPT-152: not exercised, no *Machine stops* section, and the heavy lock waited 3.9 min in all, 3.3 of it for the first baseline, in the background
OPT-154: not exercised, the one scoped check (call 46, 388 s) ran without `--lints` first and failed on one test, on no lint job
OPT-161: not exercised, trigger not met: the recording steps (calls 45, 52 and 66) named no failing test, and the one full `verify` passed (310 s)
OPT-195: not exercised, trigger not met: scripts found and checked the 805 moved stems, and no list was sorted by hand
OPT-225: not exercised, the `retie-forms` warning did not fire, since both reties ran from a scratch script; the owner read the last lines and ran two test files (call 58), and no whole `npm test` ran on the trial tree
OPT-228: not exercised, trigger not met: the files were sized at 160k (call 8), over the split size, and the phase ended at 286k, under the 300k threshold
OPT-238: not exercised, the warning did not fire, since scratch scripts edited `classify.ts` and `default-tables.ts`; the owner ran no `translate*` or `read*` test by name, and no check failed on one
OPT-243: not exercised, trigger not met: the longest scratch script in the foreground ran about 2 minutes (calls 57 and 63)
OPT-245: not exercised, the owner had recorded its changed tests before the scoped check (call 45), which named none of them as unrecorded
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
OPT-183: not exercised, probe matched nothing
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
OPT-207: not exercised, probe matched nothing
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
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
