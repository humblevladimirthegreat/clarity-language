# Tips from the run of lone-vul-after-place-claim

**Status:** IDEA, 2026-12-17.

**Related:** `.claude/agents/phase-owner.md` (*Phase report*, *Choosing your work*), `scripts/conduct.ts` (`buildPrompt`, `reportRel`), `scripts/hooks/context-threshold.mjs`

The run used phase 1 in two sessions: $16.27, 5.9M weighted tokens, 40 min in transcripts and 176 min between them. The first owner (a547a285) mapped, ran leaves C1 to C3, then handed off C5 when its context hit the hook. It wrote its report to the main checkout, so `conduct` read it as `FAIL report missing`. The run stopped until a *rest of phase 1* (a90f8460) took C5 and landed the story. Cluster growth was 12.9 against `CLUSTER_FACTOR` 2.5 over 3 spans. Effort `high` fitted.

## Problem

### Tokens

1. **The owner traced each cluster's cause during mapping, then its leaves traced it again** (phase 1, owner a547a285, calls 8-44; leaves C1 a57f81d6, C2 a5eca602, C3 a3c756e1). The map took 37 one-lookup turns into `read-reply.ts`, `translate*.ts`, `mark-context.ts`, `lists.ts`, `solve.ts` and the probes, about 530k weighted. Context grew from 44k to 124k before the first leaf started. The leaves then reread the same files: *Shared reads* gives 280k of carry on 8 files the owner read first, `read-reply.ts` alone 87k. C2's first 16 calls redo the owner's `reading.mjs` probes. The extra 80k of owner context rode along on the 44 calls after it, about 350k more. Because of it the owner reached its context limit at 188k and handed off C5, a cluster one session could have held. Total about 900k weighted. A map of files and line ranges from `grep` and `outline --cluster` with no cause-tracing, at about 150k, would have let the leaves start from the briefs.
2. **Workers made one small lookup per turn at high context** (C2 calls 10-12, 34-36, 70-73, 91-94 and 103-105, about 210k; C1 calls 9-11, 14-16, 32-34 and 38-40, about 74k; C3 calls 7-11, 15-20, about 51k). These chains cost about 335k. Batched, they would have cost about 120k, so about 215k was avoidable. The `lookup-chain` nudge still fires only in main sessions. This is the open opportunity `worker-lookup-chains` again.

### Time

1. **The first owner wrote its phase report to the main checkout, not the run worktree** (owner a547a285, call 87: `mkdir -p /workspaces/clarity-language/tmp/state/full-runs && cat > /workspaces/clarity-language/tmp/state/full-runs/lone-vul-after-place-claim-phase-1.md`). The owner ran as a subagent of the driver session, and its launch prompt sat in the main checkout. `buildPrompt` names the report as a repo-relative `tmp/state/full-runs/<id>-phase-<N>.md`, so the owner resolved it against the main checkout. `conduct` looks under the worktree, found no report, and printed `FAIL report missing`. The run stopped: 176 min passed between the sessions before the rest of phase 1 was launched. The handoff was committed and correct, so phase 2 could have started at once. The whole 176 min was on the critical path, and avoidable. The rest owner found the cause itself (a90f8460, call 66, `stat` of both paths).

## Sketch

1. **Map files and ranges, not causes, for a cluster a leaf will take.** In `.claude/agents/phase-owner.md`, *Choosing your work* (the paragraph that begins "Map before you edit"), add a sentence. For a cluster you will hand to a leaf, map only its files and line ranges (`grep`, `outline --cluster`) and leave the tracing of its cause to the leaf. When you have already traced one, put the file:line and what you found in the brief, so the leaf does not trace it again. Confidence medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /unit-worktree -- add/`
2. **Name the report's path under the worktree.**
   - (a) In `.claude/agents/phase-owner.md`, *Phase report*, after "Write the report to the path your prompt names", add: under a driver worktree, that path is under the worktree, never the main checkout where your launch prompt sits. A report written there reads as missing and stops the run. Confidence high.
     **Tier:** `unattended`
     **Probe:** `report /report missing/i` or `phase-owner: bash /> ?\/workspaces\/clarity-language\/tmp\/state\/full-runs\//`
   - (b) In `scripts/conduct.ts`, have `buildPrompt` give the absolute report path under the run worktree when the launch goes through the driver session (`launchInSession`). Confidence high.
     **Tier:** `needs-user: runner machinery (scripts/conduct.ts)`
     **Probe:** `report /report missing/i`
3. **Worker lookup chains.** Same fix as the open opportunity: `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript, keyed by agent id. It waits on the user's call on the `regressed` OPT-065.
   **Tier:** `opportunity: worker-lookup-chains, about 215k weighted tokens per run`

## Open questions

1. **Report path: agent sentence, conduct change, or both?** The sentence (2a) can land unattended now. Only the absolute path (2b) keeps a later owner from resolving the path against the wrong root. **Recommendation:** both. 2a now, 2b when the user next touches `conduct.ts` (high).
2. **Mapping: shallow map, or traced map handed down?** A shallow map keeps the owner's context small. A traced map handed down in the brief saves the leaf's tracing but makes for long briefs. **Recommendation:** shallow by default, and hand down what was already traced (medium).

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout on an empty variable; both owners are subagents, so neither has a process exit to time
OPT-025: not exercised, no worker searched for a `no verdict` sentence; their `verify-last.log` greps looked for the PASS/FAIL line (judged under OPT-046)
OPT-040: helped, C1's one `sweep --diff` (call ~80) ran on the owner's baseline snapshot with no rerun, no read of `scripts/sweep.ts` and no edits set aside
OPT-046: no effect, workers that tailed a scoped verify still searched `verify-last.log` or reran to learn whether keys were theirs: C2 calls 99-105 (7 calls, ~127k), C3 calls 30-31 and 40-42 (~40k)
OPT-051: helped, diagnose-background fired twice on the owners (a90f8460's baseline `verify` moved to the background); the owner waited for it with no rerun, and none of the 20+ worker heredocs ran to a timeout
OPT-065: no effect, lookup-chain fired on a547a285 at call 28 and a90f8460 at call 12; a547a285's calls 29-44 stayed one lookup a turn, and a90f8460 ran chains after it at calls 22-26 (91k), 27-30 (34k) and 59-63 (60k)
OPT-071: promote, a90f8460's one-lookup chains of three or more turns after its lookup-chain fire cost ~185k weighted (calls 22-26, 27-30, 59-63), over the 50k trigger
OPT-085: not exercised, the owner started its three workers in one message within `unit-cap`, no nudge fired and memory did not run short
OPT-092: not exercised, every `verify --changed` (C2, C3, style-editor) ran with uncommitted changes
OPT-094: harm, guard-long-read refused a547a285's whole Read of its saved `procedure conducting own-phase` output (call 4). The owner needed all of it and read it whole with `limit: 224` next turn (call 5, 9k result), so the refusal cost two extra turns (~10k)
OPT-097: not exercised, all three test-running leaves started in one wave, so no leaf waited for a later wave
OPT-101: not exercised, no parked preflight handoff; a547a285's `git log -- docs/plans/active/` (call 84) checked its own handoff commit
OPT-102: no effect, both owners ran `--help` before probing: a547a285 `reading.mjs --help` (call 12) before its probe file at call 30; a90f8460 `find.mjs --help` (call 27) and `reading.mjs --help` (call 60), ~45k
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
