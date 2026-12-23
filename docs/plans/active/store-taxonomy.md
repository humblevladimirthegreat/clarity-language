# Handoff: store-taxonomy

**Status:** IN PROGRESS, 2026-12-23, phase 1 preflight.
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (the command and its sentences): C1, open.
- D2 (senses through the helper's link, no mapping, the report): C1, open.
- D3 (each sentence spells, parses, is a fact; a few pinned): C1, open.
- D4 (no cycle, tested): C1, open.
- D5 (committed as text, rebuilt by the command, WordNet under `tmp/cache/`): C1, open.
- D6 (`docs/meta/knowledge-store.md`): C2, open.
- D7 (`verify -- --changed`): C2, open.

Clusters:

- C1 (D1, D2, D3, D4, D5): not landable (the pack without its page). Forecast one phase, about 33k by `outline --cluster`, as `size` says.
- C2 (D6, D7): landable.

## Done items that hold

None.

## Closed files

None.

## Clusters left

1. C1 (D1, D2, D3, D4, D5): `src/english-helper/wordnet-index.ts` (the shared link: a sense word's form and its senses, moved from the builder), `scripts/english-helper-wordnet.ts` (uses it; its output must not change), `src/knowledge/taxonomy.ts` and `src/knowledge/taxonomy.test.ts` (new), `scripts/taxonomy-pack.ts` (new), `package.json`, `data/packs/taxonomy/` (written), `scripts/unit-worktree.ts:310-323` (`POST_MERGE_GENERATORS`) with `scripts/unit-worktree.test.ts` and its recorded scene.
2. C2 (D6, D7): `docs/meta/knowledge-store.md`, `docs/meta/procedures/english-helper.md:28`.

## Open files

None.

## Facts

- `src/generated/english-wordnet.json` cannot give a root's senses: it holds only English words with no lexicon row. The link the story names is made by its builder, `scripts/english-helper-wordnet.ts`: `wnForm` gives a sense word's WordNet spelling, `BROADER_RANK` (4) says how many of its first senses count as the root's, and `grafts` puts role nouns under *person*.
- Measured over 1,422 roots: 467 have no noun synset. With the rule below 102 get a sentence. No two roots share a `concrete` sense.

## Decisions settled

1. **Where the link is** (autonomous, code shape). The builder's sense lookup moves into `wordnet-index.ts`, and both commands call it. No second lookup is written.
2. **When a root's senses agree** (review later, medium). A root gets a sentence only when each of its first four noun senses reaches the same nearest root; a sense that reaches none counts as disagreeing. A hypernym counts as a root only by the first sense of that root's word. The two rows must have the same `kind` in the lexicon, else the pair is reported and gets no sentence. Without these limits the pack states false facts: *ball is a weapon*, *saxophone is wood*, *factory* 🏭 *is a plant* 🪴, *aries* ♈ *is a person*. The cost is coverage: *dog*, *cat* and *lion* have a person sense too, so the story's own rule leaves them out.

## Decisions for the user

None.
