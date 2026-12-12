# Tips from the engine-small-fixes run

**Status:** IDEA, 2026-12-12. Written by the retro after the `npm run run-queue` run of `engine-small-fixes.md`: phase 1 in two launches, 2026-12-12 15:53 to 16:39 UTC (parked on three decisions), then 16:44 to 16:52 UTC (done).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [package.json](../../../../package.json)

## Problem

The run cost about 3.6M weighted tokens ($10.33) over 54 minutes on its critical path (the owner's 37 minutes plus C6's 17). Most of it was the task: six workers on nine parts, two of them stopping on story premises that did not hold. One cause qualifies.

Tokens:

1. **The site's browser check started with `npm run build`, which does not build the site (about 98k weighted tokens, and a 7-minute heavy build off the critical path).** Part 3 step 2 says to build the grammar site and check a hash redirect in a browser. Nothing the owner read names a way to do that. In the first launch the owner (e686b2df) ran `npm run build` (call 41), waited on it in a poll (call 44, a 4.4-minute gap), then spent calls 46 to 49 finding out from `build.log`, `verify --help`, `docs/grammar/.vitepress/dist` and `scripts/build.mjs` that it builds no site. Only then did it start `vitepress dev` (call 50). Those six calls cost about 87k at a 103k to 119k context. The build also held the heavy lock for about 7 minutes while five workers ran scoped checks. In the second launch the owner (103a4fcd) spent call 14 (11k) searching for a browser-check script to reuse before writing one. The check should have cost about one call to start the dev server and one to run a script, about 20k. The `ageben-forms` and other path warnings fire on `docs/grammar/.vitepress/` edits, but none says how to serve the site.

## Sketch

1. **Add a `grammar-site` warning to the edit-time hook** (`scripts/hooks/procedure-at-edit.mjs`, `WARNINGS`). It applies to a path under `docs/grammar/.vitepress/` and fires once per session when that path is edited, by Edit or by a Bash write, as the owner's Python heredoc was. Text, about: "grammar-site: `npm run build` runs the checks and generators but builds no site. For a browser check, start `npm run dev -- --port 5199 --strictPort` in the background, wait until `curl -s -o /dev/null -w '%{http_code}' http://localhost:5199/grammar/` prints 200, then drive it with a Playwright script in `tmp/scratch/` (`import { chromium } from 'playwright'`). Stop the server with `pkill -f 'vitepress dev'`." Add a test case beside the other warnings' cases, using the path `docs/grammar/.vitepress/theme/Layout.vue` from this run. Confidence: high. It is an advisory path warning in the first carrier that can hold it, about 10 lines.
   **Tier:** unattended
   **Probe:** `edit docs/grammar/.vitepress/*` or `edit docs/grammar/.vitepress/**/*` or `bash /vitepress (dev|build|preview)|from 'playwright'/`

## Open questions

1. **A warning, or a script that runs the check.** Both launches wrote a Playwright script of their own (`tmp/scratch/hash-check.mjs`, session 1 call 36 and session 2 call 9) to open old anchors and print where each lands. Options: (a) the warning in Sketch 1 only; (b) also a `site-check` script that starts the dev server, opens each `path#anchor` it is given, prints the final URL and the heading's offset, and stops the server. **Recommendation:** (a) for now, with **medium** confidence. Site browser checks are rare (this is the second story to need one, after `browser-checks.md`), and the scripts were about 9k to 17k each. Make (b) only if a later retro finds another session writing its own Playwright script. That makes (b) `needs-user` (it is a new script), with the trigger as its `deferred` condition.

## Ledger watch

OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, C5's 3 log calls (12 to 14, about 13k) looked for a missing PASS/FAIL line, not a hidden `no verdict` line; its two stale `grammar rows` blocks showed in its tail
OPT-026: not exercised, a queue run has no runner transcript
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: no effect, C6 and C8 ran `sweep --diff` without a `--save` before editing; the owner's start save (calls 8, 11) reached their worktrees, so neither reran `--diff`, read `sweep.ts` or set edits aside (C8: 1 call on `--help` and the record's head)
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, no worker searched `verify-last.log` for baseline keys; C5's 3 calls there were about a missing verdict line
OPT-051: not exercised, 0 hook fires; about 10 heredoc calls (C4, C6, C7, owner), none ran to a timeout
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: no effect, the loops in C2, C4, C7 and C8 ended on the verify line, but C5's ran its full 270 s, then a `sleep 100` and a 250 s rerun (about 9 minutes, off the critical path), since its `verify --changed` wrote no PASS/FAIL line, then spent 3 calls on the log
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-076: not exercised, phase 1 parked and then finished DONE, so no `HANDOFF` gate ran
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
