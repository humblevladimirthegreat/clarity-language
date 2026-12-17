---
{
  "epic": "design-search.md",
  "after": [
    "design-search-audit",
    "design-search-feature"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null
}
---
The dossier, as designed in `design-search.md#dossier`, with the paid build of a structural move (`design-search.md#building`) and the simulated learner.

`--build N` builds the top N candidates and runs the oracle on each. A searched move is already built in the process by story `design-search-oracle`; what this story adds is the structural move, which a `worker` agent builds in a unit worktree from the proposal. Take the worktree from `npm run unit-worktree -- add <ID>` and its path from `unit-worktree -- path <ID>` ([leaves and specialists](../../meta/procedures/conducting.md#running-with-subagents)).

`--dossier ID` writes one built candidate as an idea file per [ideas](../../meta/procedures/ideas.md). The simulated learner rides on the [fresh-reader test](../../meta/procedures/fresh-reader.md): a model drafts the paragraph and two examples the [easy to use](../../meta/feature-criteria.md#easy-to-use) criterion asks for, and the fresh reader predicts the candidate's witnesses from that draft alone.

Both paid steps are Spending decisions when run for real. Build and test them against recorded replies, and make one real dossier only on the user's answer. The dossier is where the tools stop: it writes an idea file and nothing else, sets no priority and writes no epic.

## Definition of Done

- `npm run design-search -- --build N` builds the top N candidates and runs the oracle on each; a searched move is built in the process, and a structural move by a `worker` agent in a unit worktree.
- A structural candidate that was built and passed is no longer printed as *unverified*.
- `npm run design-search -- --dossier ID` writes one built candidate as an idea file in `docs/backlog/ideas/` holding each item of `design-search.md#dossier`.
- The dossier gives the number of doc examples the candidate respells and the exact command that rewrites them.
- A model drafts the teaching paragraph and two examples, the fresh-reader test runs on that draft, and the dossier gives the share of the candidate's witnesses the fresh reader predicted, with the draft.
- The dossier ends with the feature criteria unanswered.
- Each paid step prints its estimated cost first and runs only with its flag, and the default of every mode calls no model.
- The command writes no file outside `tmp/` and the one idea file, changes no row, page or engine file on `main`, and sets no priority.
- One real dossier, for a recommendation of the audit, is written on the user's answer to the story's Spending decision.
- `docs/meta/procedures/design-search.md` states `--build` and `--dossier`, their cost and what the user does with a dossier.
- `npm run verify -- --changed` passes.
