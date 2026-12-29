# Tips from runner-own-folder

**Status:** IDEA, 2026-12-28 (retro of `runner-own-folder.md`).
**Related:** [quiet verification](../../../../.runner/node_modules/story-runner/docs/conducting.md#quiet-verification), [the context hook](../../../../.runner/node_modules/story-runner/docs/queues.md#the-context-hook)

Eight phases, no subagents: 12.1M weighted tokens, $37.18, 239 minutes. The effort (`high`) fitted: no phase was redone, and each failed check was fixed once. The story ran 8 phases against a first estimate of 3 and a map forecast of 4. That was not case after case of one recipe: the approach checks of P6 and P7 kept the plan because what was left was different work each time (the hook's split, the names check, the paths, the rehearsal), and the measurement agrees. Savings are estimates.

## Problem

Time findings:

5. **Four phases ran the scoped check on their last cluster and then the full `verify` on the same code** (high confidence on the cause, medium on the saving).
   - P3 call 40: 998 s, about 9 minutes of it waiting for memory and more for a test slot, with 44k of context left. The full `verify` after it ran 654 s.
   - P4 call 48: 137 s, 46k left. P6 call 38: 188 s, 33k left. P1 call 42: 155 s, 72k left, with a next cluster larger than that.
   - About 24.6 minutes in all. The checks of P3 and P6 found faults that the full `verify` would have shown instead, so about 20 minutes were avoidable.
   - `phase-owner.md` already says that such a cluster takes no scoped check. The context hook says it too, but only past the threshold, and in P3 that came after both checks. The story that was to settle this, `verify-changed-owner-gaps`, is done.

## Sketch

5. **For finding 5:** a nudge before the check, where the hook of today speaks after it. A new rule file `runner/src/hooks/nudge-last-cluster-check.mjs`, listed in `RULES` of `runner/src/hooks/bash.mjs`, with its test.
   - It fires at most once per phase owner, on the project's `quick` check without `--lints`, when less than 60k is left before the context threshold (`owner` in `context-threshold.mjs` gives the limit). It never denies.
   - Its text: *About Nk is left, so this is likely the phase's last cluster. If the full check comes next, skip this one: run the cluster's tests by name and the lints, commit, and run the full check. Keep it when another long check runs first.*
   - It would have fired in P3, P4 and P6, not in P1. It belongs to the opportunity `scoped-verify-before-full-verify`, whose story is done though the cause came back.
   - **Confidence:** medium
   - **Tier:** `needs-user: a note given before a Bash call reaches the owner only with that call's result, and the checks of P3, P4 and P6 started in the foreground, so this nudge comes after most or all of the time is spent`. A note in time would come from `runner/src/hooks/context-threshold.mjs`, which speaks after a call: once per owner, at the first call with less than 60k left. That is another design than this sketch, and nobody has tried it.
   - **Probe:** `hook nudge-last-cluster-check`

## Open questions

- **Finding 5, how much room marks a last cluster?** (a) A fixed 60k; (b) the smallest cluster left in the handoff, by its size. **Recommendation:** (a), **medium**: it needs no reading of the handoff, and three of the four cases here were under 50k. It misses a case like P1's, where the next cluster was larger than the 72k left.

## Sizes

- `runner-any-project`: 3 to 5. It turns more of this repo's facts in the runner's code into settings, each site judged by hand, which is what made this story's later clusters (C6, C8, C9) grow, and then adds sample projects, `init` and `doctor`. Under the ratio's 8, since the move of the files is done and one sample project stands.
- `runner-repository`: left at 2. The folder already stands alone and its rehearsal has a pattern; its cost is the switch, built in a session with the user.
- `runner-machine-limits`: left at 2. Its work is locks shared between projects, not sites to convert.
- `runner-changes-anywhere`: left at 3. It adds one landing path over two repositories.
- `runner-language-verdict`: left at 1. It writes a report.
- Stories outside the epic: left alone. None moves code or turns this repo's facts into settings.
