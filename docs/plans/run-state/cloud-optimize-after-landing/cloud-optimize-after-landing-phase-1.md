PARKED
- Blocked: `npm run verify` (the phase's one full verify, run with `HEAVY_MIN_FREE_MB=8000`) was stopped by the memory guard, which saw 2.5 GB left. Some 40 `npm run run-story -- --watch cloud-push-probe` processes hold about 11 GB, and the runner UI starts one more each minute while that launch is held; a full verify needs about 12 GB. I was in no cluster: all four (C1 to C4) are committed, every Done item holds, and nothing is uncommitted. Once those watchers are stopped, the landing needs only the full verify and the `git rm` of the handoff.
- Incidents: the memory guard stopped the full verify; C3 and C4's scoped `verify --changed` ran under `HEAVY_MIN_FREE_MB=6000`, since the default floor (15.6 GB) was never free. The watcher leak is an urgent follow-up item. No leaf, no closed file fixed, no ledger line.
- Checks: `verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open` (last scoped run); full verify: stopped by mem-guard, not run.
- Inefficient: two scoped verifies each waited 10 minutes for memory before giving up (exit 69).
- Same fix again: none
- Approach check: none
- Resized: none (a forecast of about 70k over four clusters, one phase, as `size` 1 says); no other story of `max-cloud.md` judged.
