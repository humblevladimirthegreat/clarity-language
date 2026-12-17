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
2. **When to build it, and what watches for the trigger.** The `lean-tests-corpus` retro tiered the sketch `deferred: a later retro finds a session again searching transcripts or editor logs by hand for what ran before a machine crash`, with the probe `` `bash /cursor-server\/data\/logs|dmesg -T/` ``. A deferred sketch normally becomes an optimization-ledger entry with that probe: every later retro's triage checks it, and a `promote` verdict applies it. This one never did. The optimization refill took it from the tips file into `follow-ups.md`, and the follow-ups refill turned it into this idea, so the ledger has no entry for it and no retro reads it. As things stand, the trigger can be met without anyone noticing, and *until then it stays an idea* means for good.

   What the trigger depends on:
   - **How often the machine crashes.** Three runs crashed it on 2026-12-12 and 2026-12-13: a test's runaway child processes (`lean-tests-mock-clock`), eight test-running leaves at once (`lean-tests-trim-workflow`), and a second full `npm test` on a machine already short of memory (`lean-tests-corpus`). Guards against each cause have landed since: the memory guard and earlyoom (OPT-083), the heavy lock waiting for free memory (`f5f9dc5df`, 2026-12-13), and the leaf-cap nudge (OPT-085, 2026-12-15). The ledger's crash probes (OPT-081 `report /crash/i`, OPT-083 `report /mem-guard|crash|out of memory/i`) have matched no run retro'd since. The trigger may not come up for a long time.
   - **Whether anyone asks why it crashed.** In `lean-tests-corpus` the hand search happened only because the user asked for the cause. A session that just resumes after a crash does not search. So the trigger follows the user's questions more than the runs.
   - **What one search costs.** About 0.9M weighted tokens by hand (`c3e8127a` calls 23 and 25 to 61, about 230k of it on false matches in week-old transcripts), against about 150k with the view: about 0.75M saved for each crash someone investigates.

   Options:
   - (a) **Keep waiting, unwatched**, as now. It gets built only if someone remembers it.
   - (b) **Give it a ledger entry**, `deferred:` with the trigger above, so every retro's triage checks the probe. Only the applier and the user edit the ledger, so this is the user's edit. Widen the probe to the other half of the hand search, scripts over transcript files: `` `bash /cursor-server\/data\/logs|dmesg -T|\.claude\/projects\/.*\.jsonl/` ``. A `promote` applies a fix only inside the *Unattended* envelope, and a new `token-report` mode is probably outside it. So a promote would leave it in the tips file for the user, which still brings it up. After 10 retros where the probe matches nothing, the entry goes dormant, and that is evidence for (d).
   - (c) **Build it now as a story.** The data it reads already exists, and it pays for itself on the first crash someone investigates. Against it: that crash may never come, and the logs it reads (`heavy-runs.jsonl`, `mem-guard.log`, `machine-load.txt`) may change shape first, untested against a real crash.
   - (d) **Drop it.** The guards now stop most runaways before the machine goes down, and their own logs (`mem-guard.log` names the job it stopped, `heavy-runs.jsonl` which runs held the slots) answer most of the question without transcripts.

   **Recommendation:** (b). It costs one ledger entry, keeps the retro's call, and makes *waits for that trigger* something a retro actually checks; dormancy settles (d) later on evidence. Confidence: medium. (c) is the better choice if the user expects to keep asking why the machine went down.
