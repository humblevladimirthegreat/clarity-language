---
{
  "epic": "optimization.md",
  "after": [
    "decisions-agent-context"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "ledger",
  "audit": "review",
  "opportunity": "worker-lookup-chains"
}
---
A story of standing epic `optimization.md` (kind `ledger`, audit `review`), from the 2026-12-20 refill (scout S3), for the ledger opportunity `worker-lookup-chains`: let the `lookup-chain` nudge fire once for a `worker` or `researcher` subagent too, as it does for a phase owner. Output is unchanged: only a hook and its test change, and no build, page or script output reads them.

**Why review, and why after `decisions-agent-context`:** the kind is `ledger`. The opportunity waited on the user's call on OPT-065 (the nudge itself, `regressed`); the user has since decided, in `decisions-agent-context.md` decision 1 (2026-12-20), to fix the nudge's measure, add OPT-071's re-arm and set OPT-065 and OPT-071 to `trial`. That story edits `chainDue` and its test too, so this one builds on its version and waits for it. **Reviewed (2026-12-20):** the nudge widens to `worker` and `researcher` subagents only, as the evidence covers, not to every subagent with an `agent_id` as `tips-from_optimization-refill-2026-12-18.md` sketch 2 says. Two additions from the review: a subagent's first fire waits for its opening (step 2), and the retros keep subagent fires apart from OPT-065's trial (step 6).

## The change

`chainDue` (`scripts/hooks/context-threshold.mjs:216-227` as of 2026-12-20; the lines move once `decisions-agent-context` lands) returns null at line 218 for any call with an `agent_id` unless `isOwnerSubagent(input)` holds (`scripts/hooks/launch-of.mjs:60-62`, `agent_type === "phase-owner"`). The header says so on purpose (`context-threshold.mjs:20-22`, "No other subagent gets it"), and the test pins it (`scripts/hooks/context-threshold.test.ts:185-196`, the test titled "… and never a leaf", the call at `:190`).

1. In `chainDue`, treat a call as a nudgeable subagent when `isOwnerSubagent(input)` holds, or when `input.agent_type` is `worker` or `researcher` and `input.agent_id` is a non-empty string. Every other subagent type (`checkpoint-writer`, `style-editor`, `run-merger`, `auditor`, `retro`, `optimization-applier`) still returns null.
2. For such a subagent the key is `input.agent_id` and the transcript is `transcriptPath(input)` (imported from `./count-calls.mjs`, used this way for owner subagents today). The marker stays under `tmp/cache/lookup-chain/`, the text stays `CHAIN_TEXT`, and `logFire("lookup-chain", …)` logs it unchanged, so the retros' probe `hook lookup-chain` sees subagent fires. The fire count and re-arm that `decisions-agent-context` adds apply per agent id, as for an owner subagent.
   A worker's or researcher's first calls often read files one after another because each read depends on the last, and OPT-122's `isOpening` only knows an owner's opening. So for a worker or researcher, `chainDue` returns null before the subagent's 10th tool call, counted as the re-arm counts calls. The researcher chains in the evidence start at call 11 or later, so the gate loses none of them.
3. Update the header comment and `chainDue`'s doc comment to say that a worker and a researcher get it too.
4. Leave `due`, `commitDue` and `sizeDue` alone: a worker's context notes stay with `scripts/hooks/count-calls.mjs`.
5. In `scripts/hooks/context-threshold.test.ts`, change the test at `:185-196`: a call with `agent_type: "worker"` and an `agent_id` gets null at a chain of 4 that ends before its 10th call, and gets `CHAIN_TEXT` at a chain of 4 that ends after it and null on a second call for the same id; a second worker id gets it again; a `researcher` call gets it once too; a `style-editor` call still gets null. Retitle it from "never a leaf".
6. Keep the subagent fires out of OPT-065's trial. `decisions-agent-context` puts OPT-065 and OPT-071 on `trial` with a **Watch:** that covers phase owners and main sessions. Leave that **Watch:** as it is. The fire log already records `agentType` (`scripts/hooks/fire-log.mjs`), so a retro can tell the fires apart. A retro judges a `lookup-chain` fire whose `agentType` is `worker` or `researcher` under the opportunity `worker-lookup-chains`, never under OPT-065 or OPT-071. Write that on the opportunity's ledger entry in `docs/meta/optimization-ledger.md`, in this story's commit, and run `npm run -s optimization-ledger -- --check`.

No `.claude/settings.json` change is needed: the hook already runs on subagents' tool calls, since `chainDue` sees their `agent_id` today.

**Files:** `scripts/hooks/context-threshold.mjs`, `scripts/hooks/context-threshold.test.ts`, `docs/meta/optimization-ledger.md`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-20/S3.md`, `## worker-lookup-chain-nudge`. The ledger's totals for `worker-lookup-chains` (`docs/meta/optimization-ledger.md:142`): about 80k to 330k weighted tokens per run, about 1.8M with eight or more judging or settling leaves, 4 retros, about 2.4M in total; the only one of the 7 open opportunities that passes the bar. Its causes (`:141`): the C4 leaf of `decision-records`, 21 of 22 leaves of `prose-in-step-judge-intermediate-1` (86 chains, 3.2M weighted where batched about 1.2M), leaves C1 to C3 of `runner-ui-done-panel`. `tips-from_optimization-refill-2026-12-18.md` sketch 2 adds the four research scouts of that refill: about 140k flagged, about 85k avoidable, none nudged. Carried from the 2026-12-18 refill's `## Left out`.

## Definition of Done

- `npm test -- scripts/hooks/context-threshold.test.ts` passes, with the changed test: a worker and a researcher are nudged once per agent id, not before their 10th call, and another subagent type is not.
- `npm run -s optimization-ledger -- --check` passes, and the `worker-lookup-chains` entry says a retro judges worker and researcher fires there.
- `npm test -- scripts/hooks/count-calls.test.ts` passes, unchanged.
- `npm run verify -- --changed` passes.
