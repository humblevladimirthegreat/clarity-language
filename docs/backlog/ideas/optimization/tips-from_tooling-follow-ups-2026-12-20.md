# Tips from the run of tooling-follow-ups-2026-12-20

**Status:** IDEA, 2026-12-20, from the retro of `tooling-follow-ups-2026-12-20.md` (one phase, owner `a115e2b7` as a subagent of the driver, effort `high`, 7 worker leaves: 3.2M weighted tokens, $9.37, 43 min, critical path 37 min).

## Problem

1. **Under the driver, the owner kept cluster C1 for itself behind six foreground leaves** (tokens and time). The owner said at call 18 "C2 to C7 go to leaves now; C1 stays with me after they're started", and started C2 to C7 in one message (calls 18-23). As a driver subagent it starts leaves in the foreground (`phase-owner.md`, *Driver worktree*), so it sat idle 10.4 min (13:35:43 to 13:46:05) until the last leaf (C5) returned, then built C1 by hand from 13:48 to 14:04.
   - **Time:** about 10 critical-path minutes. Run as a seventh leaf in the first wave (the leaf cap is 8), C1 would have finished inside or just past C5's 10.4 min. The tail after it also ran in series: the full `verify` at call 69 (4.0 min) ran before C1's last edits, so two `verify --since main` followed (calls 82 and 90, 2.0 and 2.2 min), around a C8 leaf (5.4 min) the owner started only after the land check, though C2 and C3 had reported its gaps at 13:44.
   - **Tokens:** C1's calls 40-82 ran at 117k to 168k context and cost about 780k weighted; they also took the owner to 183k, past 13 `context-threshold` nudges. A fresh leaf at about 15k to 70k would have cost about 300k, so about 480k was avoidable.
   - **Recurs:** the same cause is in `tips-from_design-search-audit.md` (key `owner-cluster-behind-foreground-leaves`, about 7 min and 400k), `tips-from_engine-follow-ups-2026-12-16.md`, `tips-from_phase-cap-cut.md`, `tips-from_doc-tools-and-hook-fixes.md` and `tips-from_tooling-follow-ups-2026-12-17.md`. The key has no ledger opportunity yet.

## Sketch

1. **Under the driver, give the owner's own cluster a leaf in the same message as the others**, when it shares no edited file with them and the leaf cap allows; the owner keeps the merges, the generators and records, the phase's one full `verify` (after the last edit), and the handoff. Leaf follow-ups the first wave reports go out as one more leaf as soon as that wave is merged, not after the land check. This would go on the *Driver worktree* bullet of `.claude/agents/phase-owner.md` and in `docs/meta/procedures/conducting.md#running-with-subagents`. Confidence medium. It is the same cause as the open key, so this tier adds this run's cost to it.
   **Tier:** opportunity: owner-cluster-behind-foreground-leaves, about 10 critical-path minutes and 480k weighted tokens per run whose driver-subagent owner keeps a cluster beside foreground leaves

## Open questions

1. **A leaf for the owner's cluster, or a way to work while leaves run?** As in `tips-from_design-search-audit.md`: a leaf needs no machinery and keeps the owner's context small; a background start with a blocking `unit-worktree -- wait <IDs>` keeps the owner's reasoning on its cluster but touches runner-side waiting. Here C1 changed `npm test`'s file list, the test cache key and `record-git`, all outside the leaves' files, so a leaf would have worked. **Recommendation:** the leaf hand-off. Confidence medium.

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout (longest the 4.0 min full verify under 600 s); the owner is a driver subagent, with no process exit to time
OPT-051: helped, 5 `diagnose-background` fires (C2, C3, C4, C6, C7) on scoped verifies moved to the background at 180 s; each leaf then waited once and read the verdict, with no rerun; no `deny-stdin-read` fire
OPT-065: helped, 1 fire at owner call 34 (13:46), after the opening; no owner one-lookup chain was flagged after it, and later lookups came paired (calls 36-37, 40-41)
OPT-068: helped, 5 leaf wait loops each ended within a poll of the verify line (23 s to 104 s after the move, none ran its 170 s)
OPT-071: not exercised, trigger not met: 0k of owner one-lookup chains after the fire, against the 50k trigger
OPT-085: not exercised, 6 leaves at once, then 1, against a cap of 8
OPT-093: not exercised, the C5 leaf only grepped `full-runs.jsonl`; no line was corrected in the main checkout
OPT-097: not exercised, all 6 first-wave leaves started in one message within the cap, so no later wave
OPT-106: helped, all 7 leaves ran `verify --changed` with the 175000 ms Bash parameter and no shell `timeout`, once each after their last edit; no `engine-diff`
OPT-110: not exercised, no store-version raise; the owner's one `record-git -- --all --check` (2.3 min) checked C1's own `record-git` change
OPT-118: helped, 13 test-file edits (owner and 5 leaves), no scoped verify failed the cite-backlog lint or `epic-folders.test.ts`, no `xargs sed -i`
OPT-120: not exercised, no runner test files ran; the owner's 4 multi-file `npm test` runs all carried `--test-timeout=20000` and none reached its timeout
OPT-122: helped, it fired at owner call 34, after the opening, not at call 3; no owner chain was flagged after it
OPT-123: not exercised, trigger not met: the owner, past 150k from call 63, made no run of 10 one-search turns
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
