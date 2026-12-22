# Tips from the run of `inspect-search-worker.md`

**Status:** IDEA, 2026-12-22

## Problem

One phase, 860k weighted tokens, 44 minutes, no subagents. One cause qualified.

1. **Browser checks rerun for faults in the hand-written probe and its servers** (phase 1, owner, calls 24 to 27, 29 and 38 to 40): about **130k weighted tokens and 8 critical-path minutes**. The check itself, one pass on the built site and one on the dev site, was needed, and so was the later comparison with the base commit.
   - **Probe faults** (calls 24 to 27: three reruns, about 65k and 4 minutes). Call 24 failed with `__name is not defined`: `tsx` adds a helper to a named function inside a `page.evaluate` callback, and the page does not have it. Call 25 failed because `getByRole("button", { name: "Search", exact: true })` also matches the site's own search button. In call 26 the dev half timed out on a status line that was not there; Vite had also reloaded the page after finding new dependencies.
   - **A build without the feature** (call 29, about 22k and 0.7 minutes). The probe ran against the main checkout's `dist/` from December 19, which has no example search, and waited out a 30 s timeout. The date was in call 28's output.
   - **A stale preview server** (calls 38 to 40, about 43k and 3.4 minutes, the share of call 38 estimated from the same timeouts in call 39). The preview server started before the second `npm run build` returned 404 for the new asset names, so the search box stayed disabled until the 30 s and 60 s timeouts. Call 39 stopped it by the pid of its `npx` wrapper, which left the `node` server on port 5391. The new server failed with `EADDRINUSE`, unseen in its log, and the probe met the old one again.

   It should have cost close to nothing beyond the needed passes: each fault is known in advance and has a one-line remedy.

## Sketch

1. **Warn at the first edit of a site component how to probe the site in a browser.** Add a warning `site-probe` to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, with its case in `scripts/hooks/procedure-at-edit.test.ts`, for a `.vue` or `.ts` path under `docs/grammar/.vitepress/`. No warning covers those paths now. Its text, roughly:

   > site-probe: to check the site with a Playwright script, start each server as `node node_modules/.bin/vitepress preview docs/grammar --port N`, not through `npx`, so the pid you save is the server's. After every build, stop the preview server and start it again, and read its log before you probe: an old one returns 404 for the new assets. Pass `page.evaluate` a string when its code names a function (`tsx` adds a helper the page lacks), and scope locators to the component, since the site's header has a *Search* button too. Load the page on the dev server once before you measure, since Vite reloads it when it finds new dependencies.

   Expected saving: about 100k weighted tokens and 6 minutes in a run that checks a component in a browser. Confidence: medium (each remedy is one this run found, but only one run shows the cause).
   **Tier:** unattended
   **Probe:** `bash /vitepress(\.js)? preview/` or `bash /from "playwright"/`

2. **A shared script that serves the site and opens a page for a probe**, such as `scripts/site-probe.ts`: it starts the built or dev site on a free port, refuses a build older than the sources, runs a given probe file with a ready page, prints console errors and failed requests, and stops its servers. `scripts/lint-cheat-sheet-print.ts` already starts a server and Chromium, so the start could be shared. Confidence: low, since stories that need a browser are rare so far.
   **Tier:** deferred: a later retro finds browser probe reruns again, for probe or server faults, after sketch 1 is in place
   **Probe:** `bash /from "playwright"/`

## Open questions

1. **A warning or a script first?** (a) The warning alone, with the script deferred. (b) The script now. **Recommendation:** (a), medium confidence: the warning is a few lines and covers every fault seen but the old `dist/`, and one run does not show that a script would be used.

## Ledger watch

OPT-039: not exercised, the probe matched call 30's detached worktree, which built the site at the base commit to compare browser timings, not round-trip runs
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire, and none of the 18 matched calls ran to its timeout
OPT-133: helped, the owner edited the agent summary in `inspect.md` and ran `grammar-rows -- --summaries` on it (call 23) before the scoped verify (call 47), which passed; it added no verdicts
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-134: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
