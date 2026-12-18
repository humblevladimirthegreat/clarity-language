# Tips from the run of prose-in-step-judge-beginner

**Status:** IDEA, 2026-12-17

**Related:** `.claude/agents/phase-owner.md`, `.claude/agents/worker.md`, `.claude/settings.json`, `scripts/hooks/context-threshold.mjs`, `scripts/engine-diff.ts`

The run: 6 phases and a phase 2 fix session, 29 leaves, 41.9M weighted tokens, $118.09, effort `xhigh` (fitted: judging every Beginner summary sentence against its rows and settling the differences in rows and engine code).

## Problem

Token findings:

1. **`AGENTS.md` loads as nested memory in every worktree, workers included.** Claude Code adds a worktree's `AGENTS.md` (30.9 KB, about 8k tokens) as `tool.call` context at an agent's first file call under that worktree. The 6 owner sessions from P2 on got it beside the copy in their system prompt (P4 at transcript line 59 of 346, P5 at line 300). The 29 workers, whose agent file sets `omitClaudeMd: true`, got it anyway: about 15 once (their unit worktree) and about 14 judge leaves of P2 and P3 twice, because their brief sent them to `tmp/scratch/judge-brief.md` in the run worktree before their own (C7 at lines 26 and 71 of 551). That is about 53 copies of 8k, each carried 20 to 170 calls: about 3M weighted tokens (estimated from about 8k × (1.25 + 0.1 × calls left) each). Should cost nothing: the owner has the text in its system prompt and the worker was meant to run without it. The open opportunity `worktree-agents-md-reloaded`, seen again, and larger than its ledger estimate because it now counts workers.
2. **Worker lookup chains.** 38 flagged chains of one small lookup per turn across the leaves of P2 to P5, 168 turns, 2.9M weighted tokens: C5a calls 22-28 and 32-38 (302k), C2 calls 36-41 and 73-76 (209k), C11b four chains (279k), C12 calls 83-87 (101k), and 30 more at 49k to 111k each. Batched, one turn a chain: about 0.8M, so about 2.1M avoidable. The `lookup-chain` nudge still fires only for main sessions and phase owners (`chainDue` in `scripts/hooks/context-threshold.mjs`): its 7 fires were all owners. The open opportunity `worker-lookup-chains`, seen again.
3. **Leaves sort a failed scoped verify's keys by hand.** After `verify --changed --allow-generate` failed on keys a judge leaf expects (its own page's `no verdict on a judged page` lines until its `c13.tsv` is applied, `read-by block stale`, `the rows changed since the stamp`), the leaf grepped `tmp/logs/verify-last.log` 4 to 6 times to learn that nothing else failed: C12 calls 83-87 at 224k context (about 125k), C11b calls 66-70 (about 110k), and the same shape in C6b, C11a, C10a, C9b and C3a. About 0.7M weighted (estimated from those two, over about 8 leaves). Should have cost one call each. The `no verdict on a judged` grep recurs in 5 subagents; OPT-025's trigger is met (see the watch).
4. **Phase 2 handed off with its gate red, and a fix session mapped the phase again.** The P2 owner started its second wave of 8 leaves at 149k context (call 54). Their returns and merges took it to 170k at the full verify (call 68), which failed (`render-reserved.test.ts`), and it handed off red with "C13 and C14 finish it" (call 78, 184k). The runner's fix session (`aca2566f`, 814k weighted, 9 minutes, after a 3.1-minute hold) spent calls 1-13 (22k to 64k context) on the prompt, `conducting`, the handoff and `verify --last` before its first fix, and P3 then picked up C13 and C14 again. About 300k weighted and 8 critical-path minutes avoidable. Had P2 started only the leaves that fit, it would have kept room to fix its gate or handed off green.

Time findings:

5. **A unit's `engine-diff --diff` refused a stale parent record.** In P4, C15r (the phase's slowest leaf, 29 of its 45 critical-path minutes) ran `engine-diff --diff` (call 131, refused, 3.8 minutes), set its edits aside and ran `--save` (call 134, 3.7 minutes), then `--diff` under `timeout 265`, which ran out (call 135, 5.0 minutes), and once more without it (call 136). About 12.5 minutes where one diff against a ready base takes about 2. In P5 the leaves could not run it at all (record on `840b3a9f`). About 10 critical-path minutes avoidable. The lone story `engine-diff-base-on-demand.md`, now in the backlog on `main`, is this fix.

## Sketch

1. **AGENTS.md reload.** As the ledger's fix size says: a `claudeMdExcludes` pattern in `.claude/settings.json` for `.claude/worktrees/*/AGENTS.md` and `tmp/worktrees/*/AGENTS.md` (the worker's `omitClaudeMd` shows the intent for leaves), or launching owners and leaves with their worktree as cwd. Confidence high on the cause, medium on the exclude pattern reaching nested memory.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 3M weighted tokens per run with many leaves
2. **Worker lookup chains.** `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript as well, keyed by agent id. Confidence medium.
   **Tier:** opportunity: worker-lookup-chains, about 2M weighted tokens per run with many leaves
3. **Expected scoped-verify keys.** OPT-025's fix, promoted below, shortens the failed `grammar rows` job to its no-verdict lines. Measure it first; if leaves still sort the log, `verify --changed` could end with one line per job counting keys on the leaf's own changed pages against the rest. Confidence medium.
   **Tier:** deferred: a later retro, after OPT-025's fix is applied, finds leaves that spend 3 or more calls in `verify-last.log` after a failed scoped verify
   **Probe:** `worker: bash /verify-last\.log/`
4. **Room for the gate before a wave.** In `.claude/agents/phase-owner.md`, after the *Hand off leaves* paragraph: "Before you start a wave of leaves, count about 3k of context for each leaf's return and merge and about 25k for the phase-end `verify` and its fixes; start only the leaves that fit under your threshold and hand the rest to the next phase. A P2 owner that started 8 leaves at 149k reached its gate at 170k, handed off red, and cost a fix session." Confidence medium.
   **Tier:** unattended
   **Probe:** `report /known red|gate (was )?red|finish it/i`
5. **Stale unit record.** The lone story `engine-diff-base-on-demand.md` (on `main` at `6289aa398`): `--diff` finds or computes its base. Nothing more to add.
   **Tier:** needs-user: already a lone story in the backlog
   **Probe:** `worker: bash /engine-diff -- --save/`

## Open questions

1. **Which AGENTS.md fix?** (a) `claudeMdExcludes` patterns; (b) launch each agent with its worktree as cwd. **Recommendation:** (a) first, tried on one worker leaf, since it touches no runner machinery. Confidence medium.

## Ledger watch

OPT-011: not exercised, probe matched 40 owner commands with shell variables; none ran to a timeout and no owner left a background task
OPT-025: promote, C11b calls 66-68 and C12 calls 83-86 each spent 3 or more calls grepping `no verdict on a judged` and other keys in `verify-last.log` (about 110k and 125k)
OPT-046: no effect, leaves that tailed a scoped verify still searched `verify-last.log` to learn whether keys were theirs (C12, C11b, C6b, C11a; 4 to 6 calls each, about 0.7M across about 8 leaves)
OPT-051: harm, the merger before P5 was denied `grep -c '^<<<<<<<' $(git diff --name-only --diff-filter=U)` (its files came from the command substitution, so it would not have read stdin), one extra turn; 34 `diagnose-background` fires (29 workers) were each followed by a single wait on the output file
OPT-065: no effect, P4's owner made a 4-turn one-lookup chain (calls 29-32, about 80k) after its fire at transcript line 88; 7 fires, one per owner session
OPT-068: helped, 25 worker wait loops on a backgrounded scoped verify, none ran to its 170 s timeout and each was followed by reading the verdict
OPT-071: promote, P4's owner chained calls 29-32 (about 80k weighted, at least 50k) after its `lookup-chain` fire
OPT-085: not exercised, P2 started 8 judge leaves at once at its `unit-cap`, the nudge did not fire, and the machine did not run short of memory
OPT-089: not exercised, probe matched one `sed -i` edit; no `cherry-pick --abort` and no forced `remove`
OPT-092: not exercised, every matched `verify --changed` ran on a tree with uncommitted edits
OPT-094: not exercised, the C1 block was on a 160-line grammar page, not a saved output, and no saved output read was refused
OPT-101: not exercised, the match was P4's `git log --grep` for a leaf commit, not a parked handoff
OPT-105: helped, mean ratio 6.20 over 9 spans in 6 phases against 3.25, but the owner-built clusters ran 2.1 to 4.8 (P1 C0 2.1, P2 C0 3.2, P4 C15 3.2, P6 C16 3.6) and the high spans are leaf merges with little reading (C4a 8.7, C15a 28.2); no owner passed its threshold inside a cluster sized as fitting
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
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
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
