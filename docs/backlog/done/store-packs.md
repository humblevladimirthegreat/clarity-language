---
{
  "epic": "knowledge-store.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
The first part of `knowledge-store.md`: entries and packs (`knowledge-store.md#entries`), the root index of `knowledge-store.md#finding`, and the wizard pack, item 1 of `knowledge-store.md#first-entries`. Every later story of the epic reads the format it builds.

## Definition of Done

- A browser-safe module `src/knowledge/` (no Node API, [browser entries](../../meta/code-layout.md#browser-entries)) loads a pack, a folder of entry files in the line format of `knowledge-store.md#entries` (`@ id`, one line of morph gloss, `= English`), spells each line from its gloss, and gives one interpreter log per pack.
- Each entry's type (fact, rule, tool, method, policy) is read by the table of `knowledge-store.md#entries` from `statementKind`, `standingOf` and `commitment`, with no frame rule of the store's own, and a test pins one entry of each type.
- A tool entry is a function of a generic-UI manifest, loaded with `loadManifest` (`src/generic-ui/manifest.ts`); the store keeps no second tool format.
- The live store is what `inForce` returns: in a test a later entry withdraws an earlier one, which is then not live and still resolves by its `@ id`.
- The sidecar holds only the fields `knowledge-store.md#entries` names, and loading refuses any other field.
- The root index of `knowledge-store.md#finding` maps each lexicon row to the entries whose readings use it, is rebuilt from the text, and limits which entries a search asks the matcher over; a test gets the same matches with and without it, `widen` on and off.
- A command generates the wizard pack from the engine (`src/game/`): each verb handler that `src/interpret/fixtures/actions-wizard.txt` describes becomes a tool with an in-process binding, and the world model's starting state becomes facts. A test checks that every generated entry spells, parses and reads.
- Structural search (`src/search/`) runs over a pack with no change to its own code; a test asks one query of the wizard pack.
- `docs/meta/knowledge-store.md` owns the entry format, the typing table, packs, the sidecar and the index, with its row in `AGENTS.md`'s editor notes table.
- `npm run verify -- --changed` passes.
