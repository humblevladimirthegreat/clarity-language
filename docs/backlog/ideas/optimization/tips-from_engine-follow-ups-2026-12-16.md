# Tips from the run of engine-follow-ups-2026-12-16

**Status:** IDEA, 2026-12-17 (retro of `engine-follow-ups-2026-12-16.md`).
**Related:** `.claude/agents/phase-owner.md`, `docs/meta/procedures/conducting.md`

## Problem

The run took one phase, 50 min, 2.6M weighted tokens, at `xhigh`; its critical path was 38 min.

1. **Under the driver, an owner's own clusters run one after another behind foreground leaves** (time first, tokens second). Phase 1's owner ran as a subagent of the driver, so its leaves run in the foreground. It mapped six clusters, handed C3, C4 and C5 to leaves, and kept C1 and C2 for itself because "their engine-diff and sweep checks read one checkout's record". These things then ran one after another, with nothing else running:
   - owner calls 18-20: the three leaves; the owner sat idle for 14.2 min.
   - calls 21-81: the merges and C1 by hand, about 22 min.
   - call 82: C2, after all, as a leaf. The owner sat idle another 12.2 min, and C2 saved its own engine-diff record in its worktree (74 s), because the parent's record was stale for it anyway.

   C2 shared no file with C1, and the leaf cap was 8. Started with C3-C5 in the first message, C2 would have cost about 0 min on the critical path, against about 12 min. With C1 as a leaf at the story's effort too, the critical path would have been about the longest leaf plus the merges and the final verify (about 25 min), against 50 min. As a fresh leaf, C1 would also have spent about 0.5M weighted tokens less than the owner did: about 53 calls at a context of 100k-170k, about 1.07M.

## Sketch

1. **Start every leaf in the first message under the driver** (`.claude/agents/phase-owner.md`, the *Driver worktree* bullet that says to start leaves in the foreground). Add one sentence to it: "Your own work runs only after your foreground leaves return, so keep at most one cluster for yourself. Every other cluster that shares no file runs as a leaf in that first message. A leaf whose harness diff needs a record saves its own with `engine-diff -- --save` in its worktree." This is confidence medium: the owner's reason (one checkout's record) did not hold, since C2's leaf saved its own record.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /unit-worktree -- add C\d+ (?!C\d)/`
2. **Under the driver, hand even the owner's own cluster to a leaf at the story's effort** (`.claude/agents/phase-owner.md` and `docs/meta/procedures/conducting.md#running-with-subagents`). Keep only the merges, the generators and the phase's checks for the owner. This saves about 13 min more of critical path, and about 0.5M weighted tokens, in a run like this one. Confidence medium: it trades the owner's own reasoning on the hardest cluster for a leaf's, and it changes how many leaves run at once and at what effort.
   **Tier:** needs-user: it changes leaf effort and how many leaves a phase runs (spending)
   **Probe:** `phase-owner: bash /unit-worktree -- add C\d+ (?!C\d)/`

## Open questions

- Should a leaf get `xhigh`, so that sketch 2 keeps the reasoning the story was set to `xhigh` for? Options: the leaf takes the story's effort; or the owner keeps a cluster that needs the story's effort, and only that one. **Recommendation:** the leaf takes the story's effort, since otherwise the owner's cluster still runs alone after the leaves. Confidence medium.

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout; under the driver there is no process exit to time
OPT-025: not exercised, C3's 2 reads of `verify-last.log` were for a section-stamp failure, not a `no verdict` line
OPT-046: not exercised, the start baseline reached every job; C3 grepped `verify-last.log` twice (about 2k) because 29 fill-ask stamp lines filled its `tail`
OPT-051: helped, 4 `diagnose-background` fires (owner 1, C3, C4, C5): each worker then waited on the running verify with `until grep` and started no second copy; no `deny-stdin-read` fires and no heredoc timeouts
OPT-065: helped, `lookup-chain` fired once for the owner after call 38 (chain 35-38, 62k); the 53 calls after it had no flagged one-lookup chain
OPT-068: helped, the wait loops in C3 (calls 29-31), C4 (25-27) and C5 (12-14) each ended within a poll of the verify line; only the polls that ran before the line was written ran their full 170 s
OPT-071: not exercised, no one-lookup chain after the owner's `lookup-chain` fire (0 tokens)
OPT-085: not exercised, the 3 leaves ran in the foreground, under the cap of 8
OPT-092: not exercised, every `verify --changed` (owner calls 76, 79; C2, C3, C4, C5) ran on uncommitted changes
OPT-097: not exercised, the owner started 3 leaves under a cap of 8
OPT-101: no effect, the owner still searched for an earlier handoff (calls 13-14: `git log --diff-filter=A` on `docs/plans/active/`, then `git show`, about 17k); `handoff-check` passed on its draft
OPT-105: no effect, mean ratio 2.09 over 1 span (C1) in 1 phase against 3.25; the owner did not hand off or split a cluster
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
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
