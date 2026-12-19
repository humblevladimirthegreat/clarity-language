# Tips from forms-role-letter-readers

**Status:** IDEA, 2026-12-19 (retro of `forms-role-letter-readers.md`)

**Related:** [conducting.md#approach-check](../../../meta/procedures/conducting.md#approach-check), [queues.md#cutting-a-story](../../../meta/procedures/queues.md#cutting-a-story), [`scripts/lib/backlog-decide.ts`](../../../../scripts/lib/backlog-decide.ts), [`scripts/hooks/context-threshold.mjs`](../../../../scripts/hooks/context-threshold.mjs)

## Problem

Token findings, most costly first:

1. **An approach-check answer (b) took two owner sessions to land.** Phase 1 parked on its approach check after C1, and the user answered (b), "stop for the general change". The answer came with no `backlog cut` mark, so the runner resumed phase 1 (a9142634, 520k weighted, 5 min). That session spent calls 6-18 (~210k) working out how to apply (b): the cut procedure, `backlog new --help`, `planning write-story`, `ideas`, grepping for "root-cause". It then wrote `forms-words-spelled-once` from the root-cause idea and ran `backlog cut` itself. The cut's final phase then had to be one more session (a69e77d8, 369k, 6 min, plus 3.3 min between the sessions) that wrote the rest story, the ledger line and landed at C1. Total: ~890k weighted, ~14 min on the critical path. If `decide` had set the cut mark, the runner would have launched the resumed phase as the cut's final phase, and one session of ~450k and ~7 min would have done it all. Avoidable: **~440k weighted, ~7 min**.
2. **A repo-wide reader hunt done in the owner at 160-190k context.** In phase 1 (a4c3edb1), calls 57-75 were 19 one-search turns hunting every place that reads a role letter as written (`startsWith`, `.slice(1)`, `POS` sets, `antecedent`, `stemOf`, `Inventory`). Each result was small, but each turn re-read a context of 158k-186k. Total: **~430k weighted**. The answer was a list of sites, and an `Explore` subagent would have found it for ~150k-200k, leaving the owner's context ~25k smaller for C1 (C1's cluster ratio was 4.5 against `CLUSTER_FACTOR` 3.25). AGENTS.md's *Delegated searches* rule covers this by the tokens read (about 15k), and this search fell under that bar while still costing a lot. Avoidable: **~230k**.
3. **The lookup-chain nudge is used up by every owner's opening.** In all three owner sessions `lookup-chain` fired at call 3: the Read of the launch prompt, `procedure -- conducting own-phase…`, then `wc -l` of its saved output. Those are three fixed calls, not a chain of lookups. Because the nudge fires once per agent, the real chains that came later got no nudge: phase 1 calls 14-16 (24k) and 71-73 (48k), and the resume's calls 16-18 (32k), **104k** in all. Batched, those would have cost about a third as much. Avoidable: **~65k**.

Time findings: none apart from finding 1's ~7 min. Phase 1's 6.4 min full `verify` was the phase's one required run (`conducting.md`, step 6).

## Sketch

1. **`decide` sets the cut mark for an approach-check (b).** When `npm run backlog -- decide <id> <n>` answers a **Scope** decision whose chosen option names `npm run backlog -- cut <id>`, it also writes the cut mark, with the decision's title as the reason, or at least prints the `cut` command left to run. The runner then launches the story's next phase as the cut's final phase. That one session writes the general-change story from the root-cause idea, applies the decision, and lands at the **Landable cut:**. Also add one sentence to `conducting.md#approach-check` (b) naming the command for the general-change story (`npm run backlog -- new <id> --epic … --after …` from the idea's Problem and Sketch, then `git rm` the idea), and add `cap-cut` to the `when:` tag of `conducting.md#settling-a-decision`, which phase 2 lacked (*Procedure misses*). Files: `scripts/lib/backlog-decide.ts`, `docs/meta/procedures/conducting.md`. Confidence: medium.
   **Tier:** needs-user: it changes what `decide` writes to the store, and the runner acts on that mark.
   **Probe:** `phase-owner: bash /backlog -- cut /` or `report /no .backlog cut. mark/i`
2. **Delegate a reader hunt by turn count once the owner's context is large.** Add a sentence to `.claude/agents/phase-owner.md`: past about 150k context, a search that will take more than about five lookup turns goes to an `Explore` subagent, whatever its result size, because each turn re-reads the whole context. Confidence: low, from a single run; the hunt also fed C1's edits directly.
   **Tier:** deferred: a later retro finds a phase owner past 150k context making 10 or more one-search lookup turns that cost 200k weighted or more.
3. **Leave the opening out of the lookup chain.** In `lookupChain` (`scripts/hooks/context-threshold.mjs`), end the chain at a turn that is the opening: a Read of a path under `tmp/state/queues/launches/`, a Bash `npm run -s procedure --` call, or a lookup of a path under `tool-results/`. The nudge then fires on the owner's first real chain. Add a test in `scripts/hooks/context-threshold.test.ts` using the three opening calls from this run (`Read …/launches/forms-role-letter-readers-phase-owner-p1-ad56a725.prompt.md`, `npm run -s procedure -- conducting own-phase`, `wc -l …/tool-results/b44e7j0w8.txt`), which must not fire. This works alongside OPT-071's re-arm (promoted below). Confidence: high.
   **Tier:** unattended
   **Probe:** `hook lookup-chain`

## Open questions

- **Where the cut for an approach-check (b) is set.** Options: (a) `decide` writes the mark itself; (b) `decide` prints the `cut` command and the runner UI's answer button runs both; (c) the runner, on lifting a park, sets the mark when the answer is (b) of a decision titled by the approach check. **Recommendation:** (a), since it covers the UI and the CLI in one place and `--clear` can undo it. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call hit its timeout and no owner left a background task running past its report
OPT-051: not exercised, no deny-stdin-read or diagnose-background fire, and none of ~24 heredoc calls hit its timeout
OPT-065: no effect, fired at call 3 in all 3 owners on the fixed opening; later chains cost 24k+48k (P1) and 32k (resume), with no nudge
OPT-071: promote, P1's one-lookup chains after its call-3 fire cost 72k (calls 14-16 24k, 71-73 48k), over the 50k trigger
OPT-109: no effect, fired at P1 call 33; `outline --cluster` came only at calls 76-77, after ~25 more code reads; the owner ran no leaves
OPT-114: no effect, fired once (P1 call 116, `sed -i` on word.ts); that file was not edited again and had no refusal or whole-file read after
OPT-117: helped, the resume's first procedure call (call 2) named apply-user-decision, and it made no separate conducting#open-decisions pull
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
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
OPT-085: not exercised, probe matched nothing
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
