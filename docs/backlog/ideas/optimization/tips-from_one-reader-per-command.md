# Tips from one-reader-per-command

**Status:** IDEA, 2026-12-24 (retro of `one-reader-per-command.md`).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [build-job-reads.ts](../../../../scripts/build-job-reads.ts), `tips-from_runner-follow-ups-2026-12-23.md`

One phase, one phase owner (`ab543c89`), no subagents: $5.87, 1.87M weighted, 40 min, no wait on the heavy lock. Effort `xhigh` fitted: the story edits runner machinery, and a reader the finder misses passes every check.

## Problem

Both findings qualify on tokens; neither reaches 5 critical-path minutes.

1. **One git recording was missed, so the scoped check of C2 and C3 ran three times: about 65k weighted tokens** (P1, calls 43 to 45).
   - The owner changed how `git status` is called in shared modules, `scripts/lib/land-branch.ts` among them, and picked the scenes to record again by hand (calls 32 to 35). Its search matched scene files that import a changed module directly. `optimize` reaches `land-branch.ts` through `scripts/optimize.ts`, so it was not in the list.
   - The scoped check failed on `optimize` (call 43, 95 s). The owner recorded it and checked again, which failed on a call list written out in `scripts/optimize.test.ts` (call 44, 70 s). The third run passed (call 45, 72 s). Calls 44 and 45 cost 34k and 31k at about 267k of context.
   - One `record-git -- --all --check` in call 34, in place of the loop over 11 named modules, would have named `optimize`, and both extra calls would have gone. The two failed runs took 2.8 min, but the full check itself takes 2.5 min (timed by this retro), so the saving is in tokens.
   - `tips-from_runner-follow-ups-2026-12-23.md` finding 1 is the same cause (70k and 6 min). Its sketch 1 is not applied, and would not have fired here: it covers `run-queue*.ts` only.
2. **`build-job-reads -- --write` hid why a job failed: about 58k weighted tokens and 1.9 critical-path minutes** (P1, calls 41 and 42).
   - Call 40 recorded `lint typed`, and the tool printed only `failed while recording (record kept): lint typed`. `recordOne` starts the job with `stdio: "ignore"`, so its error is lost.
   - The owner ran the lint again with stderr dropped, which printed nothing (call 41, 57 s, 30k), then once more with stderr kept (call 42, 53 s, 28k). That gave the one line it needed: `command readers: no program holds …`.
   - It should have cost nothing beyond call 40.

## Sketch

1. **Warn when `record-git` is run on named modules** (confidence: medium). Add a warning `runner-git` to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, with a `command` test on the masked command: `npm run record-git --` with no `--all` in the same statement. Its case in `scripts/hooks/procedure-at-edit.test.ts` uses call 34's `for m in conduct land …; do npm run -s record-git -- $m --check …; done`. Text, roughly:

   > runner-git: a changed git call in a module that others call (such as `land-branch.ts`) changes the recording of every scene that reaches it, through other modules too: before the scoped check, run `npm run record-git -- --all --check` once (about 2.5 min), record each module your change explains, and grep the tests for the old arguments. A new scene in one module needs only that module.

   When sketch 1 of `tips-from_runner-follow-ups-2026-12-23.md` is applied too, make them one warning with this id, which fires on either its paths or this command.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /record-git -- /`
2. **Print a failed job's last lines** (confidence: high). In `scripts/build-job-reads.ts`, `recordOne` writes the job's stdout and stderr to a file beside its read log in `tmp/scratch/build-job-reads/`, and `main` prints the last 15 lines or so of it under the `failed while recording` line, with the file's path. The record and the exit code stay as they are.
   - **Tier:** `unattended`
   - **Probe:** `bash /build-job-reads -- --write/`

## Open questions

1. **Where should finding 1's fix sit?** (a) The warning of sketch 1. (b) The scoped check also selects each test whose git scene reaches a changed file through other modules, which is open question 1 (b) of `tips-from_runner-follow-ups-2026-12-23.md`. It would not have helped here, since the scoped check did select `optimize.test.ts`. **Recommendation:** (a) (confidence: medium).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call hung
OPT-110: not exercised, no store version raised; the owner ran `record-git -- --all --check` (call 44) after a scoped check failed on a recording that a changed git call made stale
OPT-152: not exercised, the pack has no *Machine stops* section, and the longest gap (5.3 min) was the full `verify` (313 s)
OPT-154: no effect, C1 added files and the owner ran no `--lints` first; its scoped check (call 31, 97 s) failed only on `lint meta docs`, fixed with that lint alone (call 32). The two failed checks of C2 and C3 failed on tests, not lint
OPT-158: not exercised, no test file was over its budget; the probe matched a grep of `test-cost-allow.tsv` (call 23)
OPT-161: not exercised, its trigger was not met: the recorded tests passed, and so did the full `verify`
OPT-195: not exercised, its trigger was not met: the lists were of code that runs commands, not examples the engine can judge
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
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-191: not exercised, probe matched nothing
OPT-192: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
