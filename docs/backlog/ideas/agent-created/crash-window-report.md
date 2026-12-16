# What ran just before a machine crash

**Status:** IDEA (2026-12-16). Written by follow-ups refill `follow-ups-refill-2026-12-16` from a follow-up of `optimization-refill-2026-12-16` (tips `tips-from_lean-tests-corpus.md`, sketch 1). That run's retro tiered it *deferred, until a later retro finds a session searching by hand again*, so it waits for that trigger rather than going into a story.

**Related:** code `scripts/token-report.mjs`, `scripts/lib/token-report-parse.ts` (`listTranscripts`), `scripts/lib/mem-guard.mjs` (writes `tmp/logs/mem-guard.log`), `scripts/machine-load.ts`; logs `tmp/state/heavy-runs.jsonl`, `tmp/logs/machine-load.txt`.

## Problem

When the dev machine crashes or runs out of memory mid-run, the session that picks up has no tool that shows what was running at that moment. It searches transcripts across sessions and subagents, and the editor's logs, by hand, which cost the `lean-tests-corpus` run a long stretch of greps. Each piece it needs is already on disk: every transcript's Bash calls with their times and task ids, the heavy lock's runs, the memory guard's stops, and the machine-load samples, in the main checkout and in each run worktree.

## Sketch

`npm run -s token-report -- --around <ISO time> [--minutes N]` (default 10 minutes on each side) prints one time-ordered list:

- each Bash call any transcript made in the window, main sessions and subagents alike: time, session or agent description, the command clipped, its background task id, and whether a result came back;
- the `tmp/state/heavy-runs.jsonl` lines (asked, started, ended) and `tmp/logs/mem-guard.log` reports in the window, from the main checkout and every run worktree (`tmp/worktrees/*`, `.claude/worktrees/*`);
- the `tmp/logs/machine-load.txt` samples in the window, so the memory curve sits beside the calls.

A worked use: a crash at 11:48 shows a `verify --changed` in one worktree and a full `npm test` in another starting within a minute, both under the heavy lock's two slots, and the memory samples climbing past 90% between them.

## Open questions

1. **Where it lives.** Options: (a) a `--around` mode of `token-report`, as the tips sketch says, since it already lists every transcript; (b) a script of its own (`npm run crash-window`), since its output is not about tokens. **Recommendation:** (a), since `listTranscripts` already reads every transcript in a time window and a new script would repeat it. Confidence: medium.
2. **When to build it.** The retro's trigger: a later retro finds a session searching by hand for what ran before a crash. Until then it stays an idea.
