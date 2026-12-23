---
{
  "epic": "knowledge-store.md",
  "after": [
    "store-packs"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ]
}
---
The taxonomy, item 3 of `knowledge-store.md#first-entries`: a pack of classification sentences over published roots, from the WordNet link, which widening past a compound's head and method inheritance need.

## Definition of Done

- A command generates the taxonomy pack: for each published root whose WordNet sense has a hypernym among the published roots, one classification sentence in morph gloss (`predication.md#classification`), in the entry format of `knowledge-store.md#entries`.
- The command finds a root's senses through the link the English helper's WordNet index already makes by sense words (`src/english-helper/wordnet-index.ts`) and adds no mapping of its own; a root with no synset, or with senses whose hypernyms disagree, is listed in the command's report and given no sentence.
- Every generated sentence spells, parses and is typed as a fact; a test pins a few.
- The taxonomy has no cycle, and a test checks it.
- The pack is committed as text and rebuilt by the command; the WordNet download stays under `tmp/cache/`, as `src/wordnet.ts` keeps it.
- `docs/meta/knowledge-store.md` owns the taxonomy pack and its command.
- `npm run verify -- --changed` passes.
