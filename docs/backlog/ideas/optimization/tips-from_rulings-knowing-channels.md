# Tips from the run of rulings-knowing-channels

**Status:** IDEA, 2026-12-20

**Related:** `scripts/launch-driver.ts`, `scripts/lib/launch-requests.ts`, `.claude/agents/phase-owner.md`, `docs/meta/procedures/conducting.md`

The run was one phase, launched twice. The phase took 275 minutes of critical path for $9.69 and 3.86M weighted tokens. The first launch (`rulings-knowing-channels-phase-owner-p1-f74e01f5`) ran 231 minutes, exited 3, committed nothing and left no transcript. The rest (`ae579211`, 44 minutes, 157 API calls) built the whole story with one worker leaf (C4, 5 minutes). Nothing waited on the heavy lock. Below the threshold: the first-launch work map read 16k to 74k of files per cluster (mean ratio 2.05 against `CLUSTER_FACTOR` 3.25), and the three `grammar-rows --summaries` rounds at calls 166-173 each cut their output with `tail -2`. Those rounds cost about 80k weighted beyond what was needed, and they are counted in finding 1.

## Problem

1. **Branch-wide verify used as the cluster check** (P1 `ae579211`). The owner checked its clusters with `verify --since main` at call 83 and again at call 103. It ran a full `verify` at call 160 and `verify --since main` at call 175. Each of the first three failed and needed a diagnosis round at 185k-250k context. Calls 84-87 and 161-163 cost about 170k weighted. The fixes behind the failures were generator writes and tests of the code it had changed. They appeared one round at a time: `UPDATE_GOLDEN` at calls 95 and 105, `test-doc-reads --write` at calls 118 and 175, `page-readers --write` at calls 83 and 176, `cheat-sheet-blocks --write` at call 106, and the reader-audit test and the NOTIONAL summary cites at calls 164-173. That added about 100k weighted. `conducting.md#checks` already says what to do before a cluster's commit: run each `--write` from `POST_MERGE_GENERATORS`, then `verify --changed` and `npm test -- FILE`. The full verify runs once, at the end. The owner's *Inefficient* line names the skipped scoped check after C3. Total: about 270k weighted and 10.2 minutes of verify runs (gaps of 2.6, 2.3, 2.8 and 2.5 minutes). It should have cost about 100k weighted and about 5 minutes: one scoped check per cluster and one end verify.

2. **A discarded `launch-driver -- wait` claimed the phase's launch, and nobody saw it for 231 minutes** (the driver session `0e054091`, 15:47 UTC). At 15:47:09 the driver ran `npm run -s launch-driver -- wait >/dev/null 2>&1 &` beside its real wait. It then killed that process at 15:47:22 and wrote that it had stopped it "before it claimed anything". It had not. At 15:47:21 the runner wrote this story's P1 request (run id `rulings-knowing-channels@2026-12-20T15:47:21.574Z`). The stray wait claimed it, and the claim's printout went to `/dev/null`, so no agent ever started. The runner fails a claimed request only when the driver's heartbeat goes quiet. The driver kept beating, so the runner waited until the heartbeat happened to be 29 minutes old, at 19:38. It then launched the phase again as its rest. In the meantime the queue log shows the epic's other stories, and every story sharing the areas engine or language, blocked behind this one. Cost: about 225 critical-path minutes and no tokens. It should have cost seconds: either a wait that refuses to claim with its output discarded, or a request taken back within minutes once no agent started for it.

## Sketch

1. **Name the cluster check in the phase owner's file.** Add a sentence to `.claude/agents/phase-owner.md`, beside the `npm run verify` line (line 70). A cluster's check is `npm run verify -- --changed` plus `npm test -- FILE` for the tests of the code it changed, after running the `--write`s from `POST_MERGE_GENERATORS` that its change touches. `verify --since main` or a full `verify` used as a cluster check fails once per stale generator or test, and each round is a 2-3 minute run plus its diagnosis at full context. Confidence: medium. The procedure already holds the rule, and the agent file is the carrier that every owner reads.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /npm run -s verify -- --since main/`

2. **A wait whose output is discarded claims nothing.** In `scripts/launch-driver.ts` `wait`, before the first poll, `fstatSync(1)`. When stdout is the `/dev/null` device (same `rdev` as `statSync("/dev/null")`), exit 2 with one line saying so, without claiming. The request then stays open for the real wait. Add a test with the exact command from the driver transcript. Confidence: high.
   **Tier:** needs-user: the driver's launch path, the runner's machinery

## Open questions

1. **Guard the wait, or have the driver acknowledge each launch?** (a) Only the `/dev/null` refusal of sketch 2. It closes this exact hole, but not a wait killed between its claim and its print. (b) A `launch-driver -- started <request> --agent <id>` line, which the driver runs after the Agent call and which writes a stamp. In `requestLaunch` (`scripts/lib/launch-requests.ts`), the runner then takes back a claimed request that has no stamp after a few minutes. That closes every lost-claim path at the cost of one more driver step per launch. **Recommendation:** (a) now and (b) as its own story. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the owner's report came seconds before its exit; the probe matched `$W` variables set in the same command and heredoc scripts
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; the 17 heredoc calls (owner and C4 leaf) all returned at once
OPT-065: no effect, the fire came at P1 call 17; the owner's later one-lookup chains still cost about 147k flagged (calls 32-34, 143-145, 147-149) inside 13 one-search turns at calls 138-150
OPT-071: promote, P1's one-lookup chains after its 19:40 `lookup-chain` fire cost about 147k weighted (calls 32-34 39k, 143-145 53k, 147-149 55k), over the 50k trigger; as its entry says, a second fire is outside the *Unattended* envelope, so it goes to the user
OPT-085: not exercised, one worker leaf ran, under the cap, and no nudge fired
OPT-106: helped, leaf C4 ran `engine-diff -- --diff` once after its last edit, with no shell `timeout` wrapper
OPT-115: not exercised, C4's `engine-diff -- --diff` copied the parent checkout's record ("copied"), computing no fork base
OPT-117: helped, the resumed owner's first procedure call named `apply-user-decision` (the story holds four **User decision** lines), and it never pulled `conducting#open-decisions` later
OPT-122: helped, the `lookup-chain` fire came at P1 call 17, after the opening (calls 1-4), not at call 3
OPT-123: promote, P1 at 228k-238k context made 13 one-search lookup turns in a row (calls 138-150, hunting where `scope.ts` handles a number member), about 340k weighted, over the 10-turn and 200k trigger
OPT-024: not exercised, probe matched nothing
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
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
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
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
