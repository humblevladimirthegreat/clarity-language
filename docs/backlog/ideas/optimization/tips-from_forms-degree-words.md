# Tips from forms-degree-words

**Status:** IDEA, 2026-12-22, retro of `forms-degree-words.md` (2 phases, $7.56 recorded, 2.8M weighted in the pack plus 2.3M the pack missed, 457 min of which about 56 were work)

## Problem

1. **The driver could not answer the request of a runner still on older code (about 400 critical-path minutes, and 161k weighted).** P2's first owner (subagent `ad4b22dd` of driver session `914a239b`) committed the landing and wrote its report by 06:10Z. The driver's `npm run -s launch-driver -- done forms-degree-words-phase-owner-p2-8a00b1ad` then failed with `… is not a launch file of schema …`. `model-tiers` had merged into `main` at 05:51Z and replaced `fableOverride` with `modelOverrides` in `scripts/lib/launch-requests.ts` (`readJson` parses with a strict schema). The runner, written before that, had asked for a reload, but a reload waits for the next phase boundary, and that never came because the `done` failed. The driver rightly did not work around it and waited for the user, from 06:10Z until the machine came back at 12:35Z. The heartbeat then read as 163 min quiet, so `conduct` failed the launch. The rest launch at 12:38Z was not claimed within 10 min: the run worktree's `conduct`, cut before the merge, wrote the old shape again, and the driver's `wait` crashed on it. A new driver session took the next launch at 12:49Z. That resume (`a9ca905f`, 161k weighted, 5 min, plus a 3.5-min shared-hold wait on `verify --wait`) found nothing to do and rebuilt a baseline only to confirm the landing. The run should have cost seconds here, as one `done`. Because the `done` never wrote its launch-log line, the pack shows phase 2's first launch as `no transcript` and $0.00, though its transcript holds 105 API calls and 2.3M weighted.
2. **The run worktree's `AGENTS.md` was loaded a second time into each driver-launched owner (about 185k weighted).** The cause is the same as the open opportunity `worktree-agents-md-reloaded`. P1 (`a329cbb0`) got `Contents of …/.claude/worktrees/forms-degree-words/AGENTS.md` (33.9k chars, about 8.5k tokens) as context on its first Read under the worktree (call 36, 05:19Z), on top of the main checkout's copy from its start, and carried it through about 87 more API calls (about 90k weighted, its cache write included). P2's first owner (`ad4b22dd`) loaded it early, at transcript line 53 of 698, and carried it through about 95 API calls (about 95k). It should have cost nothing. The P1 report's *140k before any work* misreads this: the owner started at 25k, and the 49-call map brought it to 143k, the second copy included.

## Sketch

1. In `scripts/lib/launch-requests.ts`, make the driver's readers (`done`, and `wait`'s listing) tolerate a request of the previous shape: parse requests with a schema that strips unknown keys and defaults the new ones (`modelOverrides` to `{}`), while the runner's own writes stay strict. Add a test that answers a request carrying `fableOverride` and no `modelOverrides`. A schema change on the runner-to-driver contract would then never strand a request already out, nor one that a run worktree's older `conduct` writes. Confidence high.
   **Tier:** needs-user: the runner's transport (`launch-requests.ts` is read by `conduct`, `runAgent` and `launch-driver`), a contract change
   **Probe:** `report /resumed with nothing left to do|already committed the landing/i`
2. `worktree-agents-md-reloaded`: as the ledger's fix size already says, either a `claudeMdExcludes` pattern for `.claude/worktrees/*/AGENTS.md` in `.claude/settings.json`, or launching the driver's owners with the run worktree as their cwd.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 185k weighted per run

## Open questions

- **Where #1's guard sits: a tolerant reader, or a lock on the contract.** (a) The tolerant reader of sketch 1. (b) Have the runner refuse to merge a change to `scripts/lib/launch-requests.ts` while a request is out, or reload at once on such a merge. (c) Version the schema and keep the previous version readable for one release. (a) also covers the run worktree's older `conduct`, which (b) does not. **Recommendation:** (a), high confidence.

## Ledger watch

OPT-011: not exercised, the probe matched `$f` and heredoc commands that ran in seconds; no Bash call ran to its timeout, and the 386 min between P2's report (06:10Z) and its recorded end came from the driver's failed `done` (schema), not a leftover task
OPT-051: not exercised, 6 heredoc calls in P1 and P2's first owner each ran in seconds; 0 `deny-stdin-read` and 0 `diagnose-background` fires for this story's owners
OPT-065: no effect, P1's 2 fires (05:14Z, 05:17Z, before call 36) were followed by 5 one-lookup chains of 3-4 turns costing 323k weighted (calls 28-30, 41-44, 86-89, 98-101, 129-132); P2's first owner fired twice by 05:46Z, then 3 chains of 3 turns cost 145k (calls 90-94, 125-127, 131-133); only the resume owner batched its lookups after its fire (calls 5-8)
OPT-071: no effect, both long owners spent their 2 fires (`CHAIN_FIRES`) in their first minutes, so the later chains (P1 323k, P2 145k, at 96k-226k context) got no re-armed nudge
OPT-117: harm, P2's resume owner (`a9ca905f`, an ended-phase resume with no new decision) loaded `apply-user-decision` at call 2 (about 1.9k tokens it never used, about 8k weighted), since every rest prompt says *A decision the user settled is recorded…* (`scripts/conduct.ts` 357-358), whether or not one was just settled
OPT-123: not exercised, trigger not met: the longest one-lookup run past 150k context was 4 turns (P1 calls 98-101, 96k weighted), well under 10 turns and 200k

## Sizes

- `forms-job-role-letters-close` (2), `forms-job-role-letters-rows` (2), `forms-job-role-letters-structure` (2), `forms-job-role-letters-words` (3): left alone. The overrun came from the fixed map phase that a size-1 story crossing three engines adds, which phase 1's forecast named and these sizes already hold. Their work is a typing sweep over many readers, not one set's gloss by job.
- `forms-tree-trade-trial` (1): left alone, since it is a trial over a scratch worktree, a different kind of work.
- Outside the epic: none like it. No other open story glosses one closed set by its job across the glosser, the reader and the realizer.
