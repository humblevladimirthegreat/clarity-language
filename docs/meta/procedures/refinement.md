# Refinement (editors)

How a sitting with the user keeps the product backlog current, how a finished epic is closed, and how the user reviews what agents decided. Stories, priorities and the rules for both are [backlog.md](backlog.md)'s.

| Task | Load it with `npm run -s procedure -- refinement <task>` when you |
|------|------|
| `refine` | hold a refinement sitting with the user |
| `close-epic` | close a finished epic |
| `review` | review the agent decisions ledger |

## Finished epics
<a id="finished-epics"></a>
<!-- when: task=close-epic, refine; edits=docs/backlog/epics/** -->

An epic is **finished** when it is `READY`, is not a [standing epic](standing-epics.md), and at least one story names it and every story that names it is done (`finishedEpic`, `scripts/lib/backlog.ts`). A finished epic is **closed**: its file and its record are deleted, and nothing moves, since its stories' [agent decisions](#agent-decisions) are in the ledger already. It then counts as landed for each **Depends on:** line that names it. Unreviewed agent decisions never hold an epic back.

When the runner lands an epic's last story, it closes the epic on the story's run branch, so the deletion reaches `main` with the merge. An epic finished outside the runner shows up under *finished epics* at the next [refinement](#refinement), and `npm run backlog -- close-epic <name>` closes it.

### Agent decisions
<a id="agent-decisions"></a>
<!-- when: task=review, close-epic, refine; edits=docs/backlog/agent-decisions.tsv -->

`docs/backlog/agent-decisions.tsv` is the ledger of the review-later decisions phase owners settle ([settling a decision](decisions.md#settling-a-decision)), and of the blocking ones they accept at high confidence ([accepted at high confidence](decisions.md#high-confidence-blocking)), one line each, with the date, the story, its epic, the decision and its reason, its confidence, and the commits that carry it. Its cells are `DECISION_COLUMNS` in `scripts/lib/agent-decisions.ts`, with the meaning of each on the type `AgentDecision`. It is tab-separated, with a `#` header naming the cells and `-` for an empty cell, and git merges it by union (`.gitattributes`): lines are appended, never reordered, and only a line's review cells are filled in later. A line's id is `<story>-<n>`, `n` counting that story's lines from 1, and a story's lines stay when its file moves or is deleted. The `commits` cell names each commit by its subject, never its hash, since the runner rebases a run branch; lines from before the ledger hold hashes.

`npm run backlog -- review` lists the lines not yet reviewed, grouped by story: flagged ones first, then low, medium and high confidence. `--all` lists every line. A subject in `commits` is shown with the hash it resolves to in the checkout.

- `review <id> --ok [--note TEXT]` fills the line's `reviewed` cell (`YYYY-MM-DD <who>`) and its `verdict`.
- `review <id> --revert [--note TEXT]` fills them with the verdict `revert` and adds a [follow-up](backlog.md#follow-ups) naming the line and its commits, each subject with its hash. It never runs `git revert`: the follow-up's fix undoes the decision.

`review` writes as `agent` in a Claude Code session and as `user` otherwise, as [`priority`](backlog.md#who-sets-a-priority) does, `--by` included, and commits its files alone, as [`decide`](backlog.md#decide) does. `npm test` checks the ledger: every line has every cell, ids are unique, the story id is well formed, and `confidence`, `class`, `marks` and `verdict` hold allowed values. The [refinement](#refinement) report counts the lines not yet reviewed. An audited epic's rulings go to [the rulings ledger](decisions.md#the-rulings-ledger) instead.

## Refinement
<a id="refinement"></a>
<!-- when: task=refine -->

`npm run backlog -- refine` prints one report:

- stories whose epic changed after the story's last edit, or whose epic is `REFINING` or in `rejected/`;
- epics and lone stories with no priority, which wait until they get one;
- **no Definition of Done**: each `todo` story with no Done list ([ready and next](backlog.md#ready-and-next)), with its epic's file name or `lone`, which waits until it gets one;
- ready epics with no story, and old ideas with no epic;
- **shared causes**: each idea under `docs/backlog/ideas/root-cause/` that no epic names, whatever its age, and each cluster `npm run backlog -- follow-ups-prune --clusters` finds ([the follow-ups refill](backlog.md#follow-ups-refill)), with its item count and shared names, for the user to turn into an epic, leave to the next refill of `agent-ideas.md`, which writes the ideas as stories, or drop;
- **finished epics**: each [finished epic](#finished-epics) the runner did not close, for `close-epic`;
- **agent decisions to review**: how many lines of the [agent decisions](#agent-decisions) ledger are not yet reviewed, for `review`, and each line an agent marked reviewed, for the user to check;
- stories blocked on what will never land (a rejected epic, a cycle), and epics whose open stories are all blocked;
- **size against spent**: each epic's stories, and the lone stories, with `effort` and `size` beside what the done ones spent, and for a done story the efforts its phases ran at, from their lines in `tmp/state/full-runs.jsonl` in phase order (`phases at high, high/xhigh`: a phase's distinct efforts joined by `/`, `?` for a line that kept none), so effort can be weighed against spend as size is against phases;
- **above high**: each story not `done` at `xhigh` or `max`, with its epic's file name or `lone`, for the user to confirm its effort by [choosing effort](planning.md#choosing-effort);
- **standing epics**: one line per [standing epic](standing-epics.md): its priority, how many of its stories are ready and how many await review, its open [refill](standing-epics.md#refill) and open urgent refill, if any, its last refill's outcome, and, when its **Source:** file has [urgent items](backlog.md#follow-ups), their count and the oldest one's age, with each urgent item listed first under it, and, when it has a **Passes:** line, [how old its checks' last full pass is](standing-epics.md#passes-age), for the user to write a refill or give the open one a priority;
- **awaiting review**: each standing epic's stories not `done` with no priority, with their kind and `audit` label, for the user to give a priority or [turn down](backlog.md#turning-down);
- **agent-set priorities**: each story not `done` whose record's priority was set by `agent` ([who sets a priority](backlog.md#who-sets-a-priority));
- **no retro (skipRetro)**: each story not `done` whose record sets `skipRetro`, with its epic's file name or `lone`, for the user to check that it should skip its retro;
- the [optimization ledger](../optimization-ledger.md)'s open opportunities.

A **refinement** is a sitting with the user that walks the report from top to bottom. Each decision goes where it belongs: a story's part, links or size into the story; a priority into the store, with `priority`; an answer to a story's or epic's decision into its file, and the store for a park, with [`decide`](backlog.md#decide); a story turned down into its epic's `## Turned down`, with `turn-down`; a runner settings change into a command for the user to run or a runner UI control to use (a launch flag, [the settings](queues.md#the-settings)); an epic's design or, for a standing epic, its kinds into the epic. Hold one before the first unattended run and whenever the runner exits with no ready story, since that is when the backlog's order and the user's word on it are what is missing.

Before the first such change, load the tasks of [backlog.md](backlog.md) that hold its rules: `npm run -s procedure -- backlog write-story set-priority turn-down`.
