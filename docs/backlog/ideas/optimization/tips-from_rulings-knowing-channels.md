# Tips from the run of rulings-knowing-channels

**Status:** IDEA, 2026-12-20

**Related:** `scripts/launch-driver.ts`, `scripts/lib/launch-requests.ts`, `.claude/agents/phase-owner.md`, `docs/meta/procedures/conducting.md`

The run was one phase, launched twice. The phase took 275 minutes of critical path for $9.69 and 3.86M weighted tokens. The first launch (`rulings-knowing-channels-phase-owner-p1-f74e01f5`) ran 231 minutes, exited 3, committed nothing and left no transcript. The rest (`ae579211`, 44 minutes, 157 API calls) built the whole story with one worker leaf (C4, 5 minutes). Nothing waited on the heavy lock. Below the threshold: the first-launch work map read 16k to 74k of files per cluster (mean ratio 2.05 against `CLUSTER_FACTOR` 3.25), and the three `grammar-rows --summaries` rounds at calls 166-173 each cut their output with `tail -2`. Those rounds cost about 80k weighted beyond what was needed (the finding on branch-wide verify, applied as OPT-127).

## Problem

2. **A discarded `launch-driver -- wait` claimed the phase's launch, and nobody saw it for 231 minutes** (the driver session `0e054091`, 15:47 UTC). At 15:47:09 the driver ran `npm run -s launch-driver -- wait >/dev/null 2>&1 &` beside its real wait. It then killed that process at 15:47:22 and wrote that it had stopped it "before it claimed anything". It had not. At 15:47:21 the runner wrote this story's P1 request (run id `rulings-knowing-channels@2026-12-20T15:47:21.574Z`). The stray wait claimed it, and the claim's printout went to `/dev/null`, so no agent ever started. The runner fails a claimed request only when the driver's heartbeat goes quiet. The driver kept beating, so the runner waited until the heartbeat happened to be 29 minutes old, at 19:38. It then launched the phase again as its rest. In the meantime the queue log shows the epic's other stories, and every story sharing the areas engine or language, blocked behind this one. Cost: about 225 critical-path minutes and no tokens. It should have cost seconds: either a wait that refuses to claim with its output discarded, or a request taken back within minutes once no agent started for it.

## Sketch

2. **A wait whose output is discarded claims nothing.** In `scripts/launch-driver.ts` `wait`, before the first poll, `fstatSync(1)`. When stdout is the `/dev/null` device (same `rdev` as `statSync("/dev/null")`), exit 2 with one line saying so, without claiming. The request then stays open for the real wait. Add a test with the exact command from the driver transcript. Confidence: high.
   **Tier:** needs-user: the driver's launch path, the runner's machinery

## Open questions

1. **Guard the wait, or have the driver acknowledge each launch?** (a) Only the `/dev/null` refusal of sketch 2. It closes this exact hole, but not a wait killed between its claim and its print. (b) A `launch-driver -- started <request> --agent <id>` line, which the driver runs after the Agent call and which writes a stamp. In `requestLaunch` (`scripts/lib/launch-requests.ts`), the runner then takes back a claimed request that has no stamp after a few minutes. That closes every lost-claim path at the cost of one more driver step per launch. **Recommendation:** (a) now and (b) as its own story. Confidence: medium.
