# Tips from claims-intermediate-rest

**Status:** IDEA, 2026-12-27 (retro of `claims-intermediate-rest.md`).
**Related:** [the scoped check](../../../../scripts/verify.ts), [the claims run](../../../../scripts/claims.ts), [the claims stamps](../../../meta/grammar-tables.md#claims-stamps)

Two phases in three launches, 18 workers, 17 researchers: 21.5M weighted tokens, $67.47, 273 minutes, with 31.5 more between launches while the user decided. The effort (`xhigh`) fitted: a claim that says less than its sentence passes every check. The story did not run far from its size. Savings are estimates.

`claims-advanced.md`, the story after this one, writes 71 more claimed sentences and times the claims again, so fix 6 would serve it.

## Problem

Token findings:

2. **Phase 2 went on through four commits past the context warning** (medium confidence). The warning came at 21:26, at about 305k of context. The phase had one cluster, the time of the claims, and each speed-up was a commit of its own. After the commits of call 83 it built and committed three more (calls 84 to 99, about 790k at 316k to 363k), until the session compacted itself at 367k (call 100, 61k). A new phase after call 83 would have done the same work at about 100k of context. Net of its start, about 250k.

Time findings:

6. **A time item that a few seconds decide, on a machine other sessions share** (medium confidence that part was avoidable, low on how much). The Definition of Done asks that no part of the claims take longer than the build's slowest other job. In phase 2, from call 90 (21:53) to the last timed build (22:32), about 39 minutes and 390k went to moving a difference of 1 to 2%: 184 s against 180, 206 against 204, 207 against 203. The end result, 159 and 161 s against 166 and 167, is a margin of 4%, still within what the load moves. The two changes made in that time are real gains (30% off the longest solver part), but 8.7 minutes went to `--max-semi-space-size` (call 90), which was slower and which `full-check-word-test` had also tried in vain. Phase 1's last timing (call 81, 4.6 minutes) settled nothing for the same reason.

Not findings:

- **Settling what the readers found:** eight fixers, 2.3M. Readers found a difference in 31 of about 150 sentences, against 70 of 219 in `claims-beginner`, and each fixer had to read its leaf's drafts and rules.
- **The first owner's calls at 200k to 353k**, while its leaves ran: it could not hand off with claims nobody had compared, as `tips-from_claims-beginner.md` (finding 2) says.
- **The tool that puts claims into a file**: one shared `put-claims.ts` served all the leaves (112 runs), for about 60k. `tips-from_claims-beginner.md` (sketch 3) holds the lasting command. The landing deleted the script with the run state; `git show 8fadfd70a:docs/plans/run-state/claims-intermediate-rest/put-claims.ts.txt` still prints it.
- **The waits of one or two calls on each leaf's scoped check**, which passed 175 s with eight leaves running.
- **The build the memory guard stopped** (phase 2, call 60): it led to the fix that took the parser's claims job from 5.0 to 2.8 GB.
- **The largest *Shared reads***, the grammar slices and rules each leaf needed.

## Sketch

2. **For finding 2:** in `.claude/agents/phase-owner.md`, *Hand off at a cluster boundary*, after "finish your cluster, run its tests, commit, and stop": a cluster that betters a measure step by step (a time, a memory use) ends at its next commit after the warning, so hand off there with the measurements so far.
   - **Confidence:** medium
   - **Tier:** `needs-user: the warning of runner/src/hooks/context-threshold.mjs, which the owner gets at that moment, can carry it, so the sentence in the agent file fails the carrier rule: choose the warning or the sentence`
   - **Probe:** `report /past the context (?:threshold|warning)/i`
6. **For finding 6:** in `docs/backlog/stories/claims-advanced.md`, give the time item a margin: no part of the claims takes more than 10% longer than the build's slowest other job, in one build with no pass kept.
   - **Confidence:** medium-low
   - **Tier:** `needs-user: it loosens an item of a story's Definition of Done`

## Open questions

1. **How should the time item of `claims-advanced.md` allow for a shared machine?** (a) A margin of 10%. (b) Leave it, and have the owner time it only when no other session runs. (c) Drop it, since the epic ends there. **Recommendation:** (a), **medium** confidence. It still catches a part that has grown out of line, and a queue seldom leaves the machine idle for (b).
