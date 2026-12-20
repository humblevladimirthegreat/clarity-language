# Tips from the run of highlight-layer

**Status:** IDEA, 2026-12-20, the retro of `highlight-layer.md` (one phase, 19 min, 1.58M weighted, $4.56).

## Problem

1. **The run worktree's `AGENTS.md` loaded a second time** (token). The phase owner ran with the main checkout as its cwd (its saved outputs sit under the main checkout's project folder), so its first Read under the run worktree, the epic at call 7, added the worktree's `AGENTS.md` (32.8k chars, about 9k tokens) as nested memory: context went from 43k at call 7 to 60k at call 8 on a 4k result. The owner's own *Inefficient* line names it. That text was already in its system prompt, and it was carried through the remaining ~60 API calls, about 75k weighted (roughly 7 weighted tokens per token carried, as call 7's carry shows). It should have cost nothing. This is the open opportunity `worktree-agents-md-reloaded`, its fifth retro.

The rest of the run cost what the task needed. The procedure prints (calls 4, 19, 20, 25, 57, about 20k tokens) were the sections the phase needed. The one full `verify` (call 73, 3.9 min including 0.9 min on the heavy lock) was the landing check. The span probe that ran twice (calls 43 and 55) cost a few thousand tokens.

## Sketch

1. Keep the worktree's `AGENTS.md` out of an owner that already holds the main checkout's copy, in one of the two shapes the ledger's opportunity names: a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` in `.claude/settings.json`, or launching owners with the run worktree as their cwd (`scripts/lib/launch-requests.ts`). Confidence: high on the cause, low on which shape works.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 75k weighted tokens per phase owner launched with the main checkout as its cwd

## Open questions

1. Which shape? The settings pattern is one line but may also drop the copy from a `claude -p` owner started inside a worktree, which has no other copy. The cwd change is in the runner's machinery. **Recommendation:** first test whether a `claude -p` session started in a worktree still loads its `AGENTS.md` when the pattern is set, then take the pattern if it does (medium).

## Ledger watch

- OPT-011: not exercised, no phase-owner Bash call ran to its timeout; the report (call 75) and the hand-back (call 76) came one after the other; the probe matched heredoc scripts that set their own variables
- OPT-051: not exercised, 11 heredoc calls in the phase owner, none ran to its timeout, and no `deny-stdin-read` or `diagnose-background` fire
- OPT-065: helped, one `lookup-chain` fire at 01:34 (around calls 32-36, 131k context); the lookups after it came as chained commands (calls 42, 44, 64), with no one-lookup chain of three turns
- OPT-071: not exercised, trigger not met: 0 one-lookup chains of three or more turns after the phase owner's one `lookup-chain` fire
- OPT-122: helped, the one fire came mid-phase on the C1 edits (around call 32), not at the opening (calls 1-7 were procedure, saved-output and backlog reads)
- OPT-123: not exercised, the owner was past 150k context from call 46 on but made no run of one-search lookup turns longer than two (calls 56-57); its lookups were interleaved with edits
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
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
- OPT-106: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-115: not exercised, probe matched nothing
- OPT-117: not exercised, probe matched nothing
- OPT-118: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-120: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
