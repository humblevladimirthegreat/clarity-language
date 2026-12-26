# Tips from the run of `solver-small-readings.md`

**Status:** IDEA, 2026-12-26

**Related:** [`phase-owner.md`](../../../../.claude/agents/phase-owner.md), [`deny-pattern-kill.mjs`](../../../../scripts/hooks/deny-pattern-kill.mjs)

## Problem

The run cost $5.68 and 1.8M weighted tokens over one phase in two sessions, 42 minutes, with a park for the user's decision between them. One cause that passed the token bar is still open; none passed the 5-minute bar.

1. **A phase owner has no tool to stop its own background task: about 78k weighted tokens.** In the first session (`04281a0d`), the owner started the laws, truth check, sweep, claims and word test as two background tasks (calls 42 and 43), then found one more fault to fix, so both had to stop. Its `kill` over `pgrep` output was denied (call 48, 43k), and the edit sent in the same command was lost with it. It then listed process groups with `ps` (call 49, 35k) and stopped both by group id (call 50). The denial names TaskStop first, but the `tools:` line of `phase-owner.md` does not list it. With TaskStop, the two stops would have gone out beside the edit, for almost nothing. The cost is high because each turn re-read about 255k of context.

## Sketch

1. **Give the phase owner TaskStop.** Add `TaskStop` to the `tools:` line of `.claude/agents/phase-owner.md`. The denial in `scripts/hooks/deny-pattern-kill.mjs` then names a tool the owner has. Confidence: high on the cause; medium on the fix, since no run has yet tried the tool in a phase owner.
   - **Tier:** needs-user: it changes which tools an agent may use
   - **Probe:** `hook deny-pattern-kill`

## Open questions

1. **How an owner stops a background task.** (a) TaskStop in its tools. (b) No new tool: the `solver-long-checks` warning has each launch write its process group to a file, and the owner stops it with `kill -- -<pgid>`. **Recommendation (medium):** (a). It covers every background task, not only the solver's checks, and stops only what the session started.
