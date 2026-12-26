# Tips from hygiene-dead-exports-2

**Status:** IDEA, 2026-12-26 (retro of `hygiene-dead-exports-2.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts)

One phase, no subagents: 309k weighted tokens, $1.00, 13 minutes. The effort (`medium`) fitted: each item named its exact change, and a check decided each one.

## Problem

1. **The runner's package check called a worktree in step when a package was missing** (high confidence on the cause, medium on the saving). About 55k weighted avoidable, and about 1.5 critical-path minutes. It should have cost the owner nothing: the runner's own `npm ci` takes about 7 seconds.
   - In P1, `typecheck` (call 13) failed in `src/plan/xstate.ts`, since the linked `node_modules` had no `xstate`. Calls 14 to 17 (56k) looked for the reason, read the dependency sync section and `scripts/npm-ci.mjs`, installed the packages and ran `typecheck` again.
   - `lockDrift` compares `package-lock.json` with the hidden lockfile, `node_modules/.package-lock.json`, and never looks for the packages. The main checkout's hidden lockfile lists `xstate`, but `node_modules/xstate` is not there.
   - `plan-run` P1 caused the mismatch. It ran `npm install --package-lock-only --save-exact xstate@5.33.5` while its `node_modules` was still a link, and npm wrote the hidden lockfile through the link. The file's time (10:38:09 ET) falls between that command's start and the `npm ci` after it. The same command in a temporary folder with a linked `node_modules` did the same: a hidden lockfile that names `xstate`, and no package.
   - Two other sessions hit it the same day and ran `npm ci` by hand: the applier of `plan-run` (17:06 UTC) and the owner of `forms-trade-compound-joins` (17:18 UTC). Their cost is not in the total.
   - Until the main checkout is repaired, each new worktree starts without the package. A reload does not repair it, since it asks `lockDrift` too.

Below the threshold: the preflight handoff took three tries at `handoff-check` (calls 8 to 10, about 17k beyond the first call). The first try left out the story argument, and the second named no Done item under *Clusters left*.

## Sketch

1. **Look for the packages, not only their record.** In `lockDrift` (`scripts/lib/node-modules-sync.ts`), also count an entry as changed when the hidden lockfile lists it but its folder is missing from the `node_modules` the checkout uses, through the link when it is one. An optional package missing from the hidden lockfile stays in step. Add a case to `scripts/lib/node-modules-sync.test.ts`, whose fixtures write a hidden lockfile with no package folders and so need them, and change *reads files only* in `queues.md#dependency-sync` if it no longer fits.
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, which is no unattended kind`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`
2. **Warn before npm writes through the link.** In `scripts/hooks/procedure-at-edit.mjs`, a warning once per context on `npm install`, `npm i`, `npm uninstall` or `npm update` in a repo checkout: when `node_modules` is a link, remove the link first (`test -L node_modules && unlink node_modules`), since even `--package-lock-only` writes the main checkout's hidden lockfile through it; then run `node scripts/npm-ci.mjs`. Add a test that uses `plan-run`'s command.
   - **Confidence:** medium: the write is reproduced, but an agent adds a package only now and then
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /npm (?:install|i|uninstall|update) /`

## Open questions

- **Are both fixes needed?** Sketch 1 repairs any mismatch, whatever made it; sketch 2 stops the one known cause, and keeps an agent from changing the main checkout. **Recommendation:** both, sketch 1 first (high confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 3 heredoc calls, none ran to its timeout
OPT-152: not exercised, no *Machine stops* section, and the heavy lock waited 0.0 min
OPT-154: not exercised, the probe matched only text in the handoff and the report; no scoped check ran, since the one full `verify` (297 s, passed) stood in for it
OPT-195: not exercised, the one scratch script deleted exports; no list of examples was sorted
OPT-207: no effect, the warning came once, on call 18, which followed `grammar-rows -- --check` with `;` and piped `npm test` to `tail`; both passed, so it cost nothing, and no later call ran either check
OPT-228: not exercised, the one cluster was about 4k and the phase ended at 83k of context
OPT-243: not exercised, the one scratch script was a short edit, over in seconds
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
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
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
OPT-245: not exercised, probe matched nothing
