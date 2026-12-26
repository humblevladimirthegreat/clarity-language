---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "meta-doc",
  "audit": "auto"
}
---
Reword the sentences the `meta-content` rules flag on eight editor pages: figures the code owns, and runs of words two pages share. No rule is added and no procedure step changes.

**Findings:**

- `meta-content: docs/meta/form-tables.md:110: history: 3 s (duration)`
- `meta-content: docs/meta/forms-drill.md:29: history: 4 minutes (duration)`
- `meta-content: docs/meta/knowledge-store.md:254: history: 0.4 s (duration)`
- `meta-content: docs/meta/releases.md:11: history: 14 days (duration)`
- ``meta-content: docs/meta/procedures/backlog.md:98: restated: adds the new story to the `after` of each story not done whose `after` names the parent (17 words, also at docs/meta/procedures/final-phase.md:23)``
- ``meta-content: docs/meta/procedures/backlog.md:237: restated: sets the keyword to `READY` with the day's date in the same commit (13 words, also at docs/meta/procedures/planning.md:38)``
- ``meta-content: docs/meta/procedures/decisions.md:126: restated: its cells are `DECISION_COLUMNS` in `scripts/lib/agent-decisions.ts` with the meaning of each on the type `AgentDecision` (15 words, also at docs/meta/procedures/refinement.md:23)``
- ``meta-content: docs/meta/procedures/decisions.md:153: restated: becomes a `reject` witness of the row that cites the sentence and the engine rejects it (16 words, also at docs/meta/grammar-tables.md:326)``
- `meta-content: docs/meta/procedures/final-phase.md:13: restated: final phase ends with the definition of done holding or at a landable (13 words, also at docs/meta/procedures/planning.md:111)`
- `meta-content: docs/meta/procedures/final-phase.md:13: restated: the branch merges with the done items that hold and the rest (12 words, also at docs/meta/procedures/planning.md:111)`
- ``meta-content: docs/meta/procedures/final-phase.md:23: restated: adds the new story to the `after` of each story not done whose `after` names the parent (17 words, also at docs/meta/procedures/backlog.md:98)``
- ``meta-content: docs/meta/procedures/final-phase.md:23: restated: naming a story file on the run branch whose `from` names the story any other `- Split:` stops the story with the reason (22 words, also at docs/meta/procedures/runs.md:91)``
- `meta-content: docs/meta/procedures/ideas.md:13: restated: one cause that several fixes made one case at a time share (12 words, also at docs/meta/procedures/conducting.md:26)`

**The change.**

1. **Figures.** Say what the figure tells the reader, without it:
   - `docs/meta/form-tables.md:110`: *Those lengths and the 32 walks an alternative keep one comparison near 3 s*: say that they keep one comparison short enough for `npm test`.
   - `docs/meta/forms-drill.md:29`: *where a full drill takes about 4 minutes*: say that it runs every set.
   - `docs/meta/knowledge-store.md:254`: keep that the rules are the slow part and a slice is quick, without the two times.
   - `docs/meta/releases.md:11`: *more than 14 days old*: the constant `PASSES_LIMIT_DAYS` follows in the same sentence, so say *older than* it.
2. **Shared words.** One page keeps the sentence and the other says it shorter, with the link it has already. Each edit below clears the finding on the other page too, so no other page is touched:
   - `docs/meta/procedures/final-phase.md:13` shares its rule of how a final phase ends with `planning.md:111`, twice. Word it here by the **landable cut** alone.
   - `final-phase.md:23` shares what a `- Split:` must name with `runs.md:91`, and the new story's place in the `after` lists with `backlog.md:98`. Reword the first. `final-phase.md` keeps the second, since it says when the runner adds it, and `backlog.md:98` states only what follows for the stories that wait, with a link to `final-phase.md#cap-cut`.
   - `docs/meta/procedures/decisions.md:126`: cut *Its cells are …*. The line opens with a link to the ledger's section in `refinement.md`, which keeps the sentence.
   - `decisions.md:153`: the ruling's cell says the page wins and links to *settling*, rules 1, 3 and 4, in `grammar-tables.md`, which keeps the words.
   - `docs/meta/procedures/backlog.md:237`: the end of the item on `REFINING` shares a run with `planning.md:38`. Reword it here.
   - `docs/meta/procedures/ideas.md:13`: reword what a root-cause idea is. `conducting.md:26` keeps its table row.
3. Reread each sentence beside its old form: whatever a reader could act on before is still there or one link away.

**Files:** `docs/meta/form-tables.md`, `docs/meta/forms-drill.md`, `docs/meta/knowledge-store.md`, `docs/meta/releases.md`, `docs/meta/procedures/final-phase.md`, `docs/meta/procedures/decisions.md`, `docs/meta/procedures/backlog.md`, `docs/meta/procedures/ideas.md`

## Definition of Done

- `npm run -s hygiene -- --check meta-content` lists none of the story's files.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes, run once, last.
