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

2. **A shared script that serves the site and opens a page for a probe**, such as `scripts/site-probe.ts`: it starts the built or dev site on a free port, refuses a build older than the sources, runs a given probe file with a ready page, prints console errors and failed requests, and stops its servers. `scripts/lint-cheat-sheet-print.ts` already starts a server and Chromium, so the start could be shared. Confidence: low, since stories that need a browser are rare so far.
   **Tier:** deferred: a later retro finds browser probe reruns again, for probe or server faults, after OPT-136 (the `site-probe` warning) is in place
   **Probe:** `bash /from "playwright"/`
