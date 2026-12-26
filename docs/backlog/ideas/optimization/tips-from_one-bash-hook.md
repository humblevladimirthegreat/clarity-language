# Tips from one-bash-hook

**Status:** IDEA, 2026-12-26 (retro of `one-bash-hook.md`).
**Related:** [optimizations.md](../../../meta/procedures/optimizations.md#tiers), [queues.md](../../../meta/procedures/queues.md#granted-commands)

One phase, no subagents: 1.9M weighted tokens, $5.92, 55 min. The effort (`xhigh`) fitted: a hook that decides wrongly loosens a guard with every test passing. "Avoidable" is an estimate; the costs and times beside it are measured.

## Problem

Tokens:

1. **The replay of old commands was written from nothing, and its own faults cost three extra runs**: **about 150k and 12 min avoidable** (medium confidence on the tokens, high on the minutes).
   - P1 calls 54 to 59 cost 230k and took 22 min (00:11 to 00:33). With a ready tool, about 80k and 10 min.
   - Call 55 (1.9 min for the 600-command trial): the copy of the old tree lacked files the hooks read, so 234 comparisons failed.
   - Call 57 (6.7 min, all 215,151 commands): the harness registered `tsx` again for each command until the stack overflowed, and 70,896 comparisons were false. The 600-command trial was too short to show it.
   - Call 58 repeated the full run and passed. Its check through real processes gave both sides one session id, so call 59 ran that check again (3.3 min).
   - `hook-shell-reader` paid for the same kind of harness (the open opportunity `scratch-hook-replay-harness`).
2. **`grant-run-queue` refused a write that ran no `claude` command**: **about 80k avoidable** (medium confidence).
   - P1 call 35 wrote four files by heredoc (21.8k characters). One body held a grant's words, as the constant the story was moving. The call was refused, and calls 36 to 39 sent the same files again with Write. Call 35 cost 77k and its text 26k more in carry.
   - `toolDenial` refuses a body with those words when a command's text matches `/(?:^|[^\w-])claude\b/i`. The only match outside the bodies was the folder `.claude` in `cd /workspaces/clarity-language/.claude/worktrees/one-bash-hook`. Every call in a run worktree starts with such a `cd`, so there any heredoc that quotes a grant is refused.
3. **The preflight read hooks whole**: **about 75k avoidable** (medium confidence).
   - P1 calls 8, 9, 11, 12 and 14 to 18 printed hook files with `cat` and long `sed -n` ranges, about 188k of carry. The owner did edit the 13 hooks, but by script, on their imports, their `decide` functions and their last lines. `shell-read.mjs` (call 14, 27k) was not edited at all. Outlines and those ranges would have cost about 110k.

No finding is about time alone. The search of the Claude Code binary (call 22) held the owner up for 2.1 min, under the bar.

## Sketch

1. **For finding 1:** a script `scripts/hook-replay.ts`, as the open opportunity describes. This run adds what it must do (medium confidence):
   - take the old side from a full checkout of the base commit, not from a list of folders
   - register `tsx` once for each process, and keep the pages it has parsed
   - stop early when over 1% of the comparisons are errors on one side only
   - give each side and each sample its own session id, and leave the id out of the comparison
   - start from this run's `replay.mjs`: the scratch copy is deleted, but calls 54, 56, 58 and 59 of transcript `a43abb7d` hold its text and its three edits. Build it before `agent-guards.md`, which changes every hook again.
   - **Tier:** opportunity: scratch-hook-replay-harness, about 150k weighted tokens and 12 critical-path minutes per run that changes how hooks read or judge commands
2. **For finding 2:** in `toolDenial` (`scripts/hooks/grant-run-queue.mjs`), don't count a path's `.claude` folder as a `claude` command: `/(?:^|[^\w.-])claude\b/i`. `/usr/bin/claude`, `~/.claude/local/claude` and `npx @anthropic-ai/claude-code` still match. Add two tests: call 35's shape (a `cd` into `.claude/worktrees/`, then a heredoc with a grant's words) passes, and the same `cd` followed by `claude -p` with those words is refused. (high confidence in the cause, medium in the fix; the hook can't be run by hand, so it was read and not tried)
   - **Tier:** needs-user: it narrows a deny hook that guards what only the user may grant
   - **Probe:** `hook grant-run-queue`
3. **For finding 3:** nothing new; the open opportunity counts it.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens per run

## Open questions

- **Finding 2: should the hook look for a `claude` command by the command's name instead of anywhere in its text?** That would also end refusals of an argument that merely says "claude", but it would miss `bash -c`, `npx` and `env` forms unless each is unwrapped. **Recommendation:** the one-character change of sketch 2, which gives up only the folder's name (medium confidence).

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire on a binary search that outlived its 120 s (P1 call 22), and the next call (24) stopped that process by its pid with no `ps` or poll; 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-060: not exercised, no follow-ups refill: the owner only read the file and added one item
OPT-101: not exercised, no parked handoff; the match is a look at `docs/plans/active` before the first handoff
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the one lock wait (143 s, the baseline, in the background)
OPT-154: not exercised, no `--lints` run, and none of the scoped checks failed on a lint job
OPT-161: not exercised, trigger not met: the one full `verify` passed
OPT-186: not exercised, trigger not met: the copied tree was an older commit for a replay, which a scene test's helper would not build
OPT-195: not exercised, trigger not met: scripts grouped the replay's differences, and no list was sorted by hand
OPT-220: no effect, a Done item names `verify -- --changed`; the last code cluster (C2) ran it (112 s, call 51) and then the full `verify` on the same commit (call 53), and C3 ran it twice more (61 s and 85 s, calls 61 and 62)
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-216: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
