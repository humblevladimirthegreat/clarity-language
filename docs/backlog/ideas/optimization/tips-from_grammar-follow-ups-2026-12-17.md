# Tips from the run of grammar-follow-ups-2026-12-17

**Status:** IDEA, 2026-12-18. Retro of `grammar-follow-ups-2026-12-17.md`: two phases, each owned by a driver subagent (P1 `a880a2df` with eight worker leaves, P2 `a0c3965a` with none). The run used 9.3M weighted tokens over 74 minutes and cost $26.72.

**Related:** [nudge-read-before-edit.mjs](../../../../scripts/hooks/nudge-read-before-edit.mjs), [unit-worktree.ts](../../../../scripts/unit-worktree.ts), [conducting.md#harness-diff](../../../meta/procedures/conducting.md#harness-diff), [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs)

## Problem

Tokens:

1. **Worker lookup chains (`worker-lookup-chains`).** Six of the eight P1 leaves made 16 chains of three to seven turns, each turn one small independent lookup: C10 six chains (calls 4-6, 24-26, 34-36, 39-41, 47-53, 59-61; 171k), C8 three (16-18, 35-38, 45-50; 131k), C9 three (11-13, 14-18, 38-42; 114k), C7 three (25-27, 28-30, 51-55; 100k), C5 one (41-44; 37k) and C3 one (39-41; 24k). Together they cost about 553k weighted. Batched into one turn each, they would have cost about 220k, so about 330k was avoidable. The `lookup-chain` nudge still fires only in main sessions.
2. **The run worktree's `AGENTS.md` was loaded a second time (`worktree-agents-md-reloaded`).** Both owners hold the root `AGENTS.md` and also the worktree's copy, about 8k tokens of the same text (P1's report: "AGENTS.md was loaded twice"). The copy is carried over P1's 89 API calls and P2's 76: about 84k and 74k, so about 160k weighted. One copy would have cost nothing extra.
3. **A whole-handoff Write was refused as stale.** At call 26 the P1 owner wrote the handoff, then at call 27 changed it with `sed -i`. About 60 calls later, at call 90, it wrote the whole 13.7k-character handoff again, and Write refused it because the file had changed since the last write. Then came a Read of its first lines (call 91) and the same Write again (call 93). Calls 90 and 91 cost about 131k weighted at 260k of context. A one-line Read before the Write would have cost about 10k. The existing `nudge-read-before-edit` hook fires only on a `cat`, `head` or `sed -n` read, not on a `sed -i` rewrite.

Time:

4. **Two leaves' `engine-diff -- --diff` computed their fork's base record on the heavy slot.** Before forking its leaves, the P1 owner committed C11 (`d75b1f9c`), so its `--harness` start record (of the fork from `main`) did not serve the leaves' fork. C3's diff (call 44, 02:04) computed the base in a snapshot. It queued behind this checkout's heavy lock and the one machine slot, which another story's build and baseline held (`story-stop-controls`), and returned at 02:19. C5's diff (call 54) waited 11 minutes for that same computation. The diffs themselves ran in 73 s and 56 s. C3 and C5 were the phase's last leaves (both ended 02:26); the next-slowest, C7, ended at 02:19. That is about 7 critical-path minutes, plus some 10 minutes of each of the two leaves. If the fork's record had been computed while the owner wrote the briefs, both diffs would have reused it, with no heavy slot needed.

## Sketch

1. **Opportunity: worker lookup chains.** This is the open opportunity's cause again: `chainDue` in `scripts/hooks/context-threshold.mjs` should fire once per worker transcript, keyed by agent id.
   **Tier:** opportunity: worker-lookup-chains, about 330k weighted tokens per run with six or more judging leaves
2. **Opportunity: worktree `AGENTS.md` reloaded.** This is the open opportunity's cause again. Its fixes (a `claudeMdExcludes` pattern, or launching owners with the worktree as their cwd) stay with the user.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 160k weighted tokens per run the driver launches two owners for
3. **Nudge on an in-place rewrite of a file the agent wrote or read.** Extend `scripts/hooks/nudge-read-before-edit.mjs`: on an agent's first `sed -i` (or `perl -i`) of a watched file under `docs/`, `src/` or `scripts/`, add one line of context: "Edit and Write now refuse this file as changed since you read it: Read a line of it before your next Edit or Write, or change it with Edit." It keeps its own once-per-agent key beside the read key, logs as `nudge-read-before-edit`, and never denies. Its test uses the call-27 command from this run. Confidence medium: the nudge lands 60 calls before the Write it protects.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /\b(sed|perl) -i\b/` or `worker: bash /\b(sed|perl) -i\b/`
4. **Compute a leaf fork's engine record when the leaves are forked.** Add a flag to `npm run unit-worktree -- add` (`scripts/unit-worktree.ts`), such as `--engine-base`, that starts computing the engine-diff record of the fork commit into the clone's store in the background, unless the store already has it. Add one sentence to `conducting.md#harness-diff`: when the owner has committed engine or row edits since the start record and forks leaves whose checks name `engine-diff -- --diff`, it adds them with `--engine-base`. Confidence medium-low: the computation needs the same heavy slot, so it gains only the minutes between the fork and the leaves' first diff (here about 8).
   **Tier:** deferred: a later retro finds a leaf whose `engine-diff -- --diff` computed its fork's base record and held up its phase by 5 critical-path minutes or more
   **Probe:** `worker: bash /engine-diff -- --(diff|wait)/`

## Open questions

- Sketch 3: nudge at the `sed -i`, or tell owners to keep the handoff in Edit calls? A Write-time hook cannot help, because the costly output is already generated when it runs. The agent-file sentence holds no matter how far apart the rewrite and the Write are, but a hook comes first in the carrier order. **Recommendation:** the nudge, and a sentence in `phase-owner.md` only if a later retro finds the same refusal after a fire. Confidence medium.
- Sketch 4: a flag on `unit-worktree add`, or a separate `engine-diff -- --save-base REF` that the owner starts itself? A flag on the command the owner already runs is one less step to forget. **Recommendation:** the flag. Confidence medium-low.

## Ledger watch

OPT-011: not exercised, the 10 matches are ordinary shell variables in the owners' commit and merge commands; no owner Bash call ran to its timeout
OPT-024: helped, C5 edited `data/closed-words.csv` and ran its test file (calls 21 and 53); P1's full verify failed on no test that reads it
OPT-025: not exercised, C3's 3 and C7's 4 `verify-last.log` calls looked for stale stamps and read-by blocks their own row edits caused; no `no verdict` sentence
OPT-046: not exercised, the keys C3 and C7 searched `verify-last.log` for came from their own edits; no unbaselined note was involved
OPT-051: helped, 10 `diagnose-background` fires across 8 leaves, each followed by a wait on the same task (C3 `engine-diff -- --wait`, the rest a wait loop) and no rerun; 0 `deny-stdin-read` fires
OPT-065: no effect, P1's fire after calls 11-13 (39k) was followed by a 55k one-lookup chain at calls 62-64; P2's fire after calls 12-14 (28k) by none
OPT-068: helped, the `until grep` loops of C1, C3, C4, C7, C8, C9 and C10 ended at the verify line; C4's first loop (call 27) exited 124 while its verify still ran, and the next (call 28) ended at the line
OPT-071: promote, P1's one-lookup chain at calls 62-64 cost 55k weighted after its `lookup-chain` fire, over the 50k trigger
OPT-085: not exercised, P1 started 8 leaves at a leaf cap of 8; no nudge, and no memory shortfall
OPT-094: not exercised, the hook's 2 fires were the long-file nudge on the story (P1 call 5) and on the handoff (P2), not a refusal of a saved tool output
OPT-097: not exercised, all 8 leaves started in one wave at a cap of 8
OPT-106: helped, none of the 8 leaves wrapped `verify` or `engine-diff` in a shell `timeout`; C3 and C5 ran one `engine-diff -- --diff` each, after their last edit
OPT-109: no effect, P1 ran `outline --cluster` before handing 8 clusters to leaves, with no fire; P2's one fire came at its start, and it kept C12 itself (growth 172k, ratio 1.9)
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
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
OPT-113: not exercised, probe matched nothing
