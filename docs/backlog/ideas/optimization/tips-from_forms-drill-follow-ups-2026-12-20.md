# Tips from the run of forms-drill-follow-ups-2026-12-20

**Status:** IDEA, 2026-12-20. Retro of `forms-drill-follow-ups-2026-12-20.md`: one phase at effort xhigh, phase owner `acdc1ed8` (130 API calls, context 24k to 281k) and one worker leaf (C2, `af0a3010`), 4.1M weighted tokens, $11.10, 60 min (critical path 60 min). Bisecting the stale drill baseline found the parser commit `85eb1e0a9`; the owner first fixed the respeller, which the story's lead suspected, and reverted that fix.

**Related:** `.claude/agents/phase-owner.md`, `.claude/settings.json`, `scripts/lib/launch-requests.ts`

## Problem

1. **A fix built on the story's lead after the bisect had named another commit** (P1 owner, calls 51 to 95). The background bisect (call 25) named `85eb1e0a9` (forms-word-gen-words C1), a parser commit, and `git bisect run` printed its whole stat. Call 51 then read that commit's diff only for `src/forms/respell.ts`, the file the story suspected (`git show refs/bisect/bad -- src/forms/respell.ts`). Calls 61 to 84 built a respeller-side fix on that reading: hook-word respelling in `respell.ts` (edits 65, 66, 76) and moving the hook sets in `drill.ts` (77, 78, 83), with three probe drills (67, 79, 84) that still showed the differences. Calls 85 to 94 found the double decode in `hookShape` (`src/parse/classify.ts`), and call 95 reverted both files. That came to about 500k weighted tokens (calls 61 to 84 cost about 530k, at 155k to 199k context) and about 10 critical-path minutes (16:26 to 16:37). The wrong path also added about 40k of context that the remaining 64 calls carried. It should have cost about 50k: read the first bad commit's whole `--stat`, then the hunks it made under `src/parse/`, which is where calls 86 to 94 went next.
2. **The run worktree's `AGENTS.md` loaded again as nested memory** (open opportunity `worktree-agents-md-reloaded`). The owner's session context already held the main checkout's `AGENTS.md` (33.6 KB, about 8.5k tokens). Its first Read under the run worktree (16:04, near call 9) added the worktree's copy as `tool.call` context, which then rode along for about 120 API calls to the phase's end: about 120k weighted. The phase report lists it under *Inefficient*. It should have cost nothing.

## Sketch

1. In `.claude/agents/phase-owner.md`, under *Harness*, add one sentence: when a bisect names its first bad commit, read that commit's whole `git show --stat` (and the hunks under the failing path) before acting on the file the story suspects. The story's lead is a guess, and a fix built on it before the commit's diff is read gets reverted. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /git bisect (run|log|start)/` or `worker: bash /git bisect (run|log|start)/`
2. No new fix. The open opportunity's fix stands: a `claudeMdExcludes` pattern, or launching the driver's owners with the run worktree as their cwd. Confidence: high on the cause.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 120k weighted tokens per run (one phase owner)

## Open questions

1. Where does the bisect sentence go? Options: `phase-owner.md` (every owner reads it), or a debugging section of `conducting.md` that has no edit-time tag for a bisect. **Recommendation:** `phase-owner.md`, since no hook or path warning sees a bisect's output, medium confidence.

## Ledger watch

OPT-011: not exercised, no P1 Bash call ran to its timeout; the probe matched `${`, heredoc and `for` lookups, none of them a file-list variable that read stdin
OPT-039: not exercised, P1's one `git worktree add --detach` (call 24) built the bisect worktree for `forms --drill`, not for a round-trip comparison, and no scratch script compared round-trip runs
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; P1's heredoc commands (calls 55, 70, 73, 80, 101, 113, among others) each returned at once
OPT-065: no effect, P1's one `lookup-chain` fire (16:06:38, near call 28) was followed by one-lookup chains at 199k to 229k context: calls 85 to 94 (10 turns, about 267k weighted) and 107 to 112 (6 turns, about 154k)
OPT-071: promote, P1's one-lookup chains after its 16:06 `lookup-chain` fire cost about 420k weighted (calls 85 to 94 and 107 to 112), over the 50k trigger; a second fire per session is outside the *Unattended* envelope, so it goes to the user
OPT-085: not exercised, trigger not met: one worker leaf (C2), never more than one at once
OPT-106: helped, the one worker (C2) ran `engine-diff -- --diff` once (call 58), after its last edit, with no shell `timeout` around it
OPT-115: not exercised, trigger not met: C2's `engine-diff -- --diff` (call 58) took about 2 min, under the 5 critical-path minutes
OPT-118: not exercised, P1's two edits of `scripts/lib/forms-drill-run.test.ts` named no epic or story and did no rename, and `verify -- --changed` passed
OPT-122: helped, P1's `lookup-chain` fire came near call 28, after the opening (calls 1 to 4), not at call 3; its later chains are OPT-065's and OPT-071's evidence
OPT-123: promote, P1 at 199k to 211k context made 10 one-search lookup turns in a row (calls 85 to 94: greps, a `sed -n` and Reads of `classify.ts`, `types.ts` and `code-respell.ts`), about 267k weighted, over the trigger's 10 turns and 200k
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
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
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
