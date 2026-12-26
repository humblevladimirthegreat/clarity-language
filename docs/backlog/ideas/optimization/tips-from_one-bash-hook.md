# Tips from one-bash-hook

**Status:** IDEA, 2026-12-26 (retro of `one-bash-hook.md`).
**Related:** [optimizations.md](../../../meta/procedures/optimizations.md#tiers), [queues.md](../../../meta/procedures/queues.md#granted-commands)

One phase, no subagents: 1.9M weighted tokens, $5.92, 55 min. The effort (`xhigh`) fitted: a hook that decides wrongly loosens a guard with every test passing. "Avoidable" is an estimate; the costs and times beside it are measured.

## Problem

Tokens:

2. **`grant-run-queue` refused a write that ran no `claude` command**: **about 80k avoidable** (medium confidence).
   - P1 call 35 wrote four files by heredoc (21.8k characters). One body held a grant's words, as the constant the story was moving. The call was refused, and calls 36 to 39 sent the same files again with Write. Call 35 cost 77k and its text 26k more in carry.
   - `toolDenial` refuses a body with those words when a command's text matches `/(?:^|[^\w-])claude\b/i`. The only match outside the bodies was the folder `.claude` in `cd /workspaces/clarity-language/.claude/worktrees/one-bash-hook`. Every call in a run worktree starts with such a `cd`, so there any heredoc that quotes a grant is refused.

No finding is about time alone. The search of the Claude Code binary (call 22) held the owner up for 2.1 min, under the bar.

## Sketch

2. **For finding 2:** in `toolDenial` (`scripts/hooks/grant-run-queue.mjs`), don't count a path's `.claude` folder as a `claude` command: `/(?:^|[^\w.-])claude\b/i`. `/usr/bin/claude`, `~/.claude/local/claude` and `npx @anthropic-ai/claude-code` still match. Add two tests: call 35's shape (a `cd` into `.claude/worktrees/`, then a heredoc with a grant's words) passes, and the same `cd` followed by `claude -p` with those words is refused. (high confidence in the cause, medium in the fix; the hook can't be run by hand, so it was read and not tried)
   - **Tier:** needs-user: it narrows a deny hook that guards what only the user may grant
   - **Probe:** `hook grant-run-queue`

## Open questions

- **Finding 2: should the hook look for a `claude` command by the command's name instead of anywhere in its text?** That would also end refusals of an argument that merely says "claude", but it would miss `bash -c`, `npx` and `env` forms unless each is unwrapped. **Recommendation:** the one-character change of sketch 2, which gives up only the folder's name (medium confidence).
