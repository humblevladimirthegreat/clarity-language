# Tips from the run of gap-classes-clause-composition

**Status:** IDEA, 2026-12-17.

The run took three phases, one owner session each (`ab0298eb`, `a284ffaf`, `af8db127`, no subagents): $21.19, 3.6M weighted tokens and 60 min of critical path. The heavy lock cost no waits. Every turn past call 30 of a phase re-sent 100k to 217k of context, so each extra turn cost about 15k to 30k weighted.

## Problem

Token findings:

1. **The story's effort was too low for a solver encoding, and two later phases overturned phase 1's design.** Phase 2 found that phase 1's handoff gave the group's key as the content's own id, which a question's goal never matches, and reworked it to `grp(Id, K)` inside C2. Phase 3 found that D3 did not hold, though the phase 1 handoff said it did: phase 1's test asked the statement back without `yel`. The fix became a new cluster, C6 (P3 calls 17 to 38, about 410k weighted, 102k of context growth). The story ran at `high`. The `xhigh` row of `planning.md#choosing-effort` names *a solver encoding*, and also an owner settling an open decision, which phase 1's preflight did. Caught in phase 1 at its lower context, the same fix would have cost about 150k. **About 250k avoidable** (low confidence on the amount).
2. **Probe rounds past the second in a cluster.** All three owners wrote a new probe file for each question they had, not one batch per cluster: P1 wrote 4 probe files and ran inline probes (calls 13, 18, 23, 24, 26 and 27, then 40), P2 wrote 3 (calls 12, 26 and 29, then 41), and P3 wrote 5 for C6 (calls 17, 20, 21, 31, 32, 34 and 35; its report says *four probe rounds where two would have done*). At 18k to 48k a turn, the rounds past an initial batch and one re-probe after the edit cost **about 190k** (8 to 9 turns); they should have cost nothing extra. `conducting.md#probe-in-batches` and the `reading-probe` warning of `procedure-at-edit.mjs` both state the rule, and both arrive once, early in the phase. Nothing reminds the owner when the third round starts.

Time findings:

3. **`scoped-verify-before-full-verify`: each phase checked its last cluster twice, and a scoped run failed first on stamps a tool refreshes.** Each owner ran `verify --changed` and then, right after the commit, the full `verify`: P1 calls 46 and 48 (1.5 and 2.0 min), P2 calls 46 and 48 (1.1 and 1.3 min), P3 calls 52 and 60 (2.7 and 1.4 min). The three scoped runs cost **about 5.3 critical-path minutes**. In P3, C4 edited rows in `src/grammar/joins/clauses.ts`, `lists.ts` and `dependents/stand-in-vowels.ts`, and its first `verify --changed` (call 47, 1.2 min) failed on *Section stamps the rows no longer match*. The owner then took calls 48 to 50 to find the sections in `verify-last.log` and the stamps log, ran `--confirm` (call 51) and ran the scoped verify again (call 52). That cost **about 1.2 min and 70k weighted**. Run before the scoped verify, `npm run grammar-rows -- --render <pages>` would have printed each stale block's confirm line in one turn (about 20k).

## Sketch

1. **Effort for solver-encoding stories.** In each open `engine-gap-classes.md` story whose Definition of Done changes a solver term or encoding, raise `effort` to `xhigh` and give the reason in one sentence: `gap-classes-carry-consumers.md`, `gap-classes-context-variants.md`, `gap-classes-normal-readings.md`, `gap-classes-row-checks.md` and `gap-classes-short-replies.md`, each after checking its Definition of Done against the row. `gap-classes-realizer-writers.md` stays at `high` unless it settles a solver term. Confidence: medium that `xhigh` fits; low that it would have caught both mistakes.
   **Tier:** needs-user: spending (efforts). **Probe:** `report /did not hold as the handoff said|mismatch with that handoff/i`

2. **A nudge on the third probe round of a cluster.** Add a new nudge-only PreToolUse hook on Bash, `scripts/hooks/nudge-probe-rounds.mjs`, registered in `.claude/settings.json`. It counts an agent's probe rounds since its last `git commit`: a round is a Bash call that runs `node scripts/reading.mjs` with sentences or `probe <file>`, or that writes a `*.probe` or `*probe*.txt` file under `tmp/scratch/`. On the third round it adds, once per agent: *This is your third probe round since the last commit. Put every sentence you still need into one probe file and run it once; re-probe only what surprised you (conducting.md#probe-in-batches).* Its test uses the commands from P3 calls 17, 20 and 21. About 60 lines and a test. Confidence: medium.
   **Tier:** unattended. **Probe:** `hook nudge-probe-rounds`

3. **Confirm stamps before the scoped verify.** Add a warning to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, id `grammar-row-stamps`, for an edit of a `src/grammar/**/*.ts` file that is not a `.test.ts`: *grammar-row-stamps: a row change leaves the stamp of each section its rows cite stale, and the scoped verify then fails on `grammar rows`. Before the scoped verify, run `npm run -s grammar-rows -- --render <pages the rows cite>`. Each stale block prints its comparison and its `--confirm PAGE#ID` line: read that section's prose and summary, edit what no longer holds, then confirm it.* Its test uses an edit of `src/grammar/joins/lists.ts`. Confidence: medium.
   **Tier:** unattended. **Probe:** `phase-owner: bash /grammar-rows -- --confirm/`

4. **Drop the scoped check on a phase's last cluster** (the open opportunity's own fix, in `conducting.md#quiet-verification`). When the full `verify` comes next, the owner skips `verify --changed` for that cluster, and runs every `--write` and `--confirm` the change touches before any scoped verify.
   **Tier:** opportunity: scoped-verify-before-full-verify, about 5.3 critical-path minutes and 70k weighted tokens per run

## Open questions

1. **Where the probe-round reminder lives.** The options are (a) a new hook, as sketch 2 says, or (b) letting `count-calls.mjs` or `lookup-chain` count probe rounds too. A separate hook keeps its fire easy to tell apart in *Hook fires*. **Recommendation:** (a), medium confidence.

## Ledger watch

- OPT-011: not exercised, no Bash call ran to its timeout and no session waited between its report and its exit; the probe's matches were `$f` and `$c` shell loops
- OPT-051: helped, 3 diagnose-background fires, one per phase, each on the baseline `verify --baseline` moved to the background; each owner kept working and collected the baseline with `verify --wait` or its first scoped check, with no rerun or kill; no heredoc call reached its timeout and deny-stdin-read never fired
- OPT-065: no effect, 3 lookup-chain fires (P1 about call 8, P2 about call 44, P3 about call 9); afterwards the one-lookup chains still cost about 92k in P1 (calls 19 to 22) and about 190k in P3 (calls 22 to 28 and 39 to 43), though many of those lookups depended on the one before
- OPT-071: promote, trigger met: after their fires, the P3 owner's one-lookup chains at calls 22 to 28 (about 107k) and 39 to 43 (about 83k), and P1's at calls 19 to 22 (about 92k), each exceed 50k
- OPT-092: not exercised, every `verify --changed` (P1 call 46, P2 call 46, P3 calls 37, 47 and 52) ran on a dirty tree before its commit
- OPT-105: helped, P2 sized C2 with `outline --cluster` (call 6) at 47k, which predicts 153k at 3.25 against 154k measured; no owner passed the threshold inside a sized cluster. The mean of 12.71 over 4 spans comes from C4's 1k read (ratio 36.9) and from C6 (7.8), an unplanned fix that no one sized
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
