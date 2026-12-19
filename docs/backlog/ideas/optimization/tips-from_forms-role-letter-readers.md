# Tips from forms-role-letter-readers

**Status:** IDEA, 2026-12-19 (retro of `forms-role-letter-readers.md`)

**Related:** [conducting.md#approach-check](../../../meta/procedures/conducting.md#approach-check), [queues.md#cutting-a-story](../../../meta/procedures/queues.md#cutting-a-story), [`scripts/lib/backlog-decide.ts`](../../../../scripts/lib/backlog-decide.ts)

## Problem

Token findings, most costly first:

1. **An approach-check answer (b) took two owner sessions to land.** Phase 1 parked on its approach check after C1, and the user answered (b), "stop for the general change". The answer came with no `backlog cut` mark, so the runner resumed phase 1 (a9142634, 520k weighted, 5 min). That session spent calls 6-18 (~210k) working out how to apply (b): the cut procedure, `backlog new --help`, `planning write-story`, `ideas`, grepping for "root-cause". It then wrote `forms-words-spelled-once` from the root-cause idea and ran `backlog cut` itself. The cut's final phase then had to be one more session (a69e77d8, 369k, 6 min, plus 3.3 min between the sessions) that wrote the rest story, the ledger line and landed at C1. Total: ~890k weighted, ~14 min on the critical path. If `decide` had set the cut mark, the runner would have launched the resumed phase as the cut's final phase, and one session of ~450k and ~7 min would have done it all. Avoidable: **~440k weighted, ~7 min**.
2. **A repo-wide reader hunt done in the owner at 160-190k context.** In phase 1 (a4c3edb1), calls 57-75 were 19 one-search turns hunting every place that reads a role letter as written (`startsWith`, `.slice(1)`, `POS` sets, `antecedent`, `stemOf`, `Inventory`). Each result was small, but each turn re-read a context of 158k-186k. Total: **~430k weighted**. The answer was a list of sites, and an `Explore` subagent would have found it for ~150k-200k, leaving the owner's context ~25k smaller for C1 (C1's cluster ratio was 4.5 against `CLUSTER_FACTOR` 3.25). AGENTS.md's *Delegated searches* rule covers this by the tokens read (about 15k), and this search fell under that bar while still costing a lot. Avoidable: **~230k**.

Time findings: none apart from finding 1's ~7 min. Phase 1's 6.4 min full `verify` was the phase's one required run (`conducting.md`, step 6).

## Sketch

1. **`decide` sets the cut mark for an approach-check (b).** When `npm run backlog -- decide <id> <n>` answers a **Scope** decision whose chosen option names `npm run backlog -- cut <id>`, it also writes the cut mark, with the decision's title as the reason, or at least prints the `cut` command left to run. The runner then launches the story's next phase as the cut's final phase. That one session writes the general-change story from the root-cause idea, applies the decision, and lands at the **Landable cut:**. Also add one sentence to `conducting.md#approach-check` (b) naming the command for the general-change story (`npm run backlog -- new <id> --epic … --after …` from the idea's Problem and Sketch, then `git rm` the idea), and add `cap-cut` to the `when:` tag of `conducting.md#settling-a-decision`, which phase 2 lacked (*Procedure misses*). Files: `scripts/lib/backlog-decide.ts`, `docs/meta/procedures/conducting.md`. Confidence: medium.
   **Tier:** needs-user: it changes what `decide` writes to the store, and the runner acts on that mark.
   **Probe:** `phase-owner: bash /backlog -- cut /` or `report /no .backlog cut. mark/i`
2. **Delegate a reader hunt by turn count once the owner's context is large.** Add a sentence to `.claude/agents/phase-owner.md`: past about 150k context, a search that will take more than about five lookup turns goes to an `Explore` subagent, whatever its result size, because each turn re-reads the whole context. Confidence: low, from a single run; the hunt also fed C1's edits directly.
   **Tier:** deferred: a later retro finds a phase owner past 150k context making 10 or more one-search lookup turns that cost 200k weighted or more.

## Open questions

- **Where the cut for an approach-check (b) is set.** Options: (a) `decide` writes the mark itself; (b) `decide` prints the `cut` command and the runner UI's answer button runs both; (c) the runner, on lifting a park, sets the mark when the answer is (b) of a decision titled by the approach check. **Recommendation:** (a), since it covers the UI and the CLI in one place and `--clear` can undo it. Confidence: medium.
