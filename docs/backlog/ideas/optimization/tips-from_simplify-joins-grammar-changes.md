# Tips from the simplify-joins-grammar-changes run

**Status:** IDEA, 2026-12-11. Written by the retro of `simplify-joins-grammar-changes.md`. `npm run run-queue` ran it in two phases (02:20 to 03:20 UTC, $7.14, 2.6M weighted tokens): P1 822k over 20 min, the gate 10.7 min, P2 1.73M over 29 min. Neither phase started a subagent. The pack's *Ledger triage* and *Hook fires* matched no session: `optimization-ledger --triage` reads the main checkout's `tmp/state/full-runs.jsonl`, and the pack reads the main checkout's hook-fire log (both are already in `follow-ups.md`). So the watch lines below judge the entries whose probes do match this run's transcripts, its phase reports and the run worktree's `tmp/state/hook-fires.jsonl`.
**Related:** [changed-scope.ts](../../../../scripts/lib/changed-scope.ts), [unassigned-rows.ts](../../../../scripts/unassigned-rows.ts), [cluster-size.ts](../../../../scripts/lib/cluster-size.ts), [conducting.md, checks](../../../meta/procedures/conducting.md)

## Problem

Time findings:

1. **The scoped verify does not check `docs/meta/unassigned-reserved.md`, so the gate's reuse was voided: about 11 critical-path minutes.** C1 of P1 changed `choiceJoinOpens` in `src/grammar/dependents/linkers.ts`, a reservation row. Its `verify --changed` passed (call 40, 202 s), because `LINT_JOBS` in `scripts/lib/changed-scope.ts` includes `grammar rows`, `realizer tables` and `cheat sheet blocks` but not the build's `unassigned rows` job (`unassigned-rows --check`, 4.6 s). The phase's full verify (call 43, 190 s) then failed on that page alone. The owner ran `unassigned-rows --write`, committed it alone (`ea06b9cb4`), and ran another `verify --changed` (67 s). That commit was outside `docs/backlog/`, `docs/plans/` and `tmp/`, so at the gate (runner log, 21:40 to 21:51 ET) `verify --since main --reuse` printed `no reuse: docs/meta/unassigned-reserved.md changed since 06272061dd52`. It ran the scoped check (1m55s), and then the full `npm test` (8m40s, more than 5 min of it waiting for a heavy-build slot that other runs held). Had C1's scoped check run the page check, the full verify would have passed first time. The gate would then have reused it in seconds and skipped `npm test`, saving about 10.6 min at the gate and 1 min in P1.

Not findings: P1's two extra `verify --changed` runs for C1 (calls 39 and 40, about 3.3 min avoidable) and P2's second scoped verify (call 75) were the per-cluster checks that `conducting.md` requires after a fix. P2's foreground check past its timeout cost about 2 min (gap after call 19). The chains of one-lookup turns that P2 made after its `lookup-chain` fire (125k) are OPT-071's trigger; see *Ledger watch*.

Watch-driven (OPT-064), no cost claimed:

2. **`CLUSTER_FACTOR` (2.5) undershoots every run recorded.** This run's *Cluster growth* has a mean ratio of 4.10 over 4 spans in 2 phases (P1 C1 3.9, P1 C3 8.2, P2 C3 3.3, P2 C2 1.0). P2's C3 read 39k and grew 129k, against the 97k its size gave. OPT-064's runs now hold 11 phases over 22 spans. Their span-weighted mean is about 4.9, or about 4.0 without the landmarks run's C4 (24.0 on a 0k read). Each run's own mean is 3.45 or more.

## Sketch

1. **Run `unassigned rows` in the scoped check** (`scripts/lib/changed-scope.ts`, its test `scripts/lib/changed-scope.test.ts`). Add `["unassigned rows", "scripts/unassigned-rows.ts", "--check"]` to `LINT_JOBS` (4.6 s). In `regeneratedBlockKeys`, explain its stale-page key when a `src/grammar/` file changed, as `regeneratedRowBlockKeys` does, so a leaf (which never runs `--write`) is not failed by it. Count it in the stale-block note the owner reads, which names `npm run unassigned-rows -- --write`. About 15 lines plus tests. Confidence: **high** on the cause, **medium** on the shape (see *Open questions*).
   **Tier:** needs-user: it adds a job to the scoped check and changes what that check lets through for a leaf.
   **Probe:** `phase-owner: report /unassigned rows/i`

2. **Raise `CLUSTER_FACTOR` from 2.5 to 3.75** (`scripts/lib/cluster-size.ts`; its test reads the constant). 3.75 is the most that an unattended threshold move allows. It still sits below every recorded run's mean ratio, and it sizes P2's C3 at about 146k against the 129k it grew. Confidence: **medium**. The spread within a run stays wide, and the previous retro recommended holding until respelling clusters are sized by grep. But this run had no respelling cluster and still came out at 4.1.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /git (?:-C \S+ )?commit[\s\S]* C\d+[a-z]?\b/`

## Open questions

- **Sketch 1's shape.** (a) Add the page check to the scoped verify, as above. (b) Let `sinceReuse` (`scripts/lib/verify-reuse.ts`) rerun the `unassigned rows` job when the commits since the full run touch only that generated page, as it reruns the reader jobs for the backlog and plan folders. (c) A sentence in `conducting.md` step 6: when the full verify fails only on a generated page, run its `--write` and the full verify again before the handoff. **Recommendation:** (a). It catches the stale page at the cluster, before any full run, and costs 4.6 s a scoped check. (b) only saves the gate, and (c) spends a heavy run (and a slot wait) to save one. Confidence: **medium**.
- **The factor's harm shape.** In this run, one span is under half the mean (C2 1.0) and one is at twice it (C3 8.2). In the landmarks run, three of four spans were. **Recommendation:** apply 3.75 now and record each later run's mean. If the spread stays this wide over 5 more phases, size clusters by what kind of edit they make rather than by one factor. Confidence: **low**.

## Ledger watch

OPT-026: not exercised, a queue run has no runner transcript
OPT-076: not exercised, the gate's `--reuse` rightly refused (P1's full verify failed and `docs/meta/unassigned-reserved.md` was committed after it), so there was no passed run to reuse; the gate took 10.6 min (1m55s scoped check, 8m40s `npm test` with more than 5 min of slot wait), with no harm (sketch 1)
OPT-011: not exercised, its `$var` clause matched only a sed `,$p` address; no stdin hang, `kill` or leftover task
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: helped, `diagnose-background` fired 5 times (P1 near calls 2 and 43, P2 near calls 2, 19 and 88); after each, the owner waited once (P1 call 49 `verify --wait`, P2 call 92 one `tail --pid`) or read the saved output once (P2 call 22) and went on, with no polling and no heredoc call hung
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: no verdict, mean ratio 4.10 over 4 spans in 2 phases (P1 C1 3.9, P1 C3 8.2, P2 C3 3.3, P2 C2 1.0) against 2.5; the runs recorded now hold 11 phases over 22 spans, with a span-weighted mean of about 4.9 (about 4.0 without the landmarks run's C4); sketch 2 proposes 3.75
OPT-065: no effect, `lookup-chain` fired in both owners (P1 02:21, near call 4, with no chain flagged after it; P2 02:52, near call 6, followed by chains at calls 39 to 42, 52 to 54 and 60 to 62, 125k weighted)
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, `lookup-chain` fired only in phase owners, not in an interactive session
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-071: promote, after its `lookup-chain` fire P2's owner made one-lookup chains costing 125k weighted tokens (calls 39 to 42 52k, 52 to 54 37k, 60 to 62 36k), over the 50k trigger
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
