---
{
  "epic": null,
  "after": [
    "hygiene-test-cost-slowest"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
The realizer's gloss index fills a root's forms on the first lookup that needs it, so a traded tables object costs only the roots it spells.

**Design authority:** none (engine internals; no grammar row or page changes).

**Problem.** `bareGlossIndex` (`src/parse/gloss-inverse.ts`) builds one index per tables object, and `buildGlossIndex` runs `indexRootForms` over every published root and compound: each root's surface under every PoS prefix and ending, glossed by a full word parse (`glossOne`). That is about 3 s per tables object, most of it in the generated word parser. The default tables pay it once per process, but every tables object a trade makes pays it again, whether or not the trade touches root words: the drill (`tradedTables` in `src/forms/drill.ts`, about 2 s a set, the reason for `src/forms/drill.test.ts`'s row in `scripts/lib/test-cost-allow.tsv`), `npm run forms -- --drill`, and each test that realizes under a traded inventory. Story `hygiene-test-cost-slowest` worked around it in four tests by building their traded tables over their texts' roots only (`tablesOver` in `src/forms/lean-test-tables.ts`).

Reproduction: profile `npm test -- src/forms/drill.test.ts -- --cpu-prof --cpu-prof-dir=<dir>`; `bareGlossIndex` → `buildGlossIndex` → `indexRootForms` holds most of each traded set's time.

**Goals.** A trade costs about what the roots it spells cost, and the realizer spells every word as it does today, under every inventory.

**Design.** Keep the index's closed parts eager (series, hooked joins, say forms, same-role forms, overlays, pronouns: `indexSeriesForms` to `indexPronounForms`, which `seriesGlossIndex` already builds alone), and fill the root parts on demand:

- Every reader of the bare index looks an entry up by key: `index.forms.get(gloss)` (`gloss-leaf-indexed.ts`, `gloss-leaf-holder.ts`) and `index.roots.get(sense)` (`gloss-leaf-resume.ts`, `gloss-leaf-lateral.ts`, `gloss-leaf-ability.ts`, `gloss-numbers.ts`). None walks the whole bare index (the walks in `acts.ts`, `body-stand-in.ts` and `terms-stand-in.ts` are over `seriesGlossIndex`, which holds no roots). So the bare index's `forms` and `roots` can answer a key by first indexing the roots whose sense that key names, with `indexRootForms`, as `formsOf` in `src/realize/words.ts` and `src/game/voice.ts` already do for a few roots.
- From a key to its roots: a map from each root's sense label to the roots that carry it, built from the published and compound rows with `senseLabel` (`src/parse/morph-gloss-labels.ts`), with no word parse. The owner checks that this label is the one `glossOne` writes for each kind of root (a five-letter root, a compound, a listed compound ending in `l`, `m` or `n`, a hostless ability root, a sake root), and where a kind's label cannot be told from its row, indexes that kind eagerly.
- The filled entries belong to the one tables object's index (the `bareIndexes` WeakMap), never to a cache another tables object reads, so no inventory's forms reach another's (the rule `src/forms/inventory-isolation.test.ts` guards).
- `buildGlossIndex` itself stays eager: `scripts/spell-docs.ts`, `src/parse/gloss-doc-misses.ts` and `src/round-trip/variants.ts` build the whole index on purpose, and `glossCollisions` walks every root.

Rejected: reusing the default index's root entries when a trade leaves root words alone, since which sets touch root words would be a hand-kept list whose mistakes leak one inventory's forms into another's; and building a root's glosses from its parts without a parse, which copies the glosser and drifts from it.

Effort is `xhigh`: a lazy entry that answers otherwise than the eager index does, for a kind of root no doc example spells, would pass every check unseen.

## Definition of Done

- `bareGlossIndex` builds the closed parts of the index at once and indexes a root's forms only when a lookup of `forms` or `roots` names its sense, keeping the filled entries on that tables object's index alone.
- A test compares the lazy index with `buildGlossIndex` on the same tables, key by key, for a sample of roots of each kind (five-letter, compound, listed compound, hostless ability, sake), under the default inventory and under a role-letter trade, and fails on any key whose forms or roots differ.
- `src/forms/inventory-isolation.test.ts` passes, and has a case that realizes a root first under one inventory and then under the other, so a filled entry that leaked across tables would show.
- `npm run round-trip -- --check` names no key that rose, and `npm run spell-docs` reports the same misses as on `main`.
- `src/realize/act-and-denial.test.ts`, `src/realize/terms-bar.test.ts`, `src/realize/role-letters.test.ts` and `src/forms/inventory-isolation.test.ts` build their traded tables over the whole lexicon again, and `src/forms/lean-test-tables.ts` keeps only `warmRealizer`, unless a file then goes over the test cost budget (`docs/meta/testing.md#test-cost`), in which case it keeps `tablesOver` and the story says why in its commit.
- `src/forms/drill.test.ts`'s row in `scripts/lib/test-cost-allow.tsv` is dropped if the file is now within the budget, or its reason rewritten to what still costs.
- `npm run -s hygiene -- --check test-cost` lists none of the files this story changed.
- `npm test` passes.
- `npm run verify` passes, run once, last.
