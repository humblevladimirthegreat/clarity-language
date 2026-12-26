# The noun a hook describes, from the parse

**Status:** IDEA, 2026-12-26.

**Related:** [`src/parse/scope.ts`](../../../../src/parse/scope.ts) (`sharedHookJoin`), [`src/interpret/read-units.ts`](../../../../src/interpret/read-units.ts) (`leftDetails`, `sharedHookList`), [`src/parse/gloss-structure.ts`](../../../../src/parse/gloss-structure.ts) (`sharedHostNode`), [a word for the whole list](../../../grammar/intermediate/list-structure.md#a-word-for-the-whole-list), [whose](../../../grammar/beginner/social-ties.md#genitive).

## Problem

The parser keeps a hook as a unit of its clause and does not say which noun or list it describes. The reader and the gloss work it out afterwards from the words before the hook, and `sharedHookJoin` decides from those words whether the hook is the whole list's. Each sentence it got wrong let one more kind of word through:

- `engine-follow-ups-2026-12-23` C2: a hook right after the join word;
- `knowledge-realizer-follow-ups-2026-12-24` C4: `om` after a kind and its adjectives (`zual godozel gelazem om blazozon`);
- `shared-adjective-then-genitive`: `om` after a list's shared adjective, then after a rank join's scale;
- `rulings-lists-before-instead` C3: `om` after the shared `gegunum` and its `bl-` word. This one lets through every word that belongs to a `/ɡ/` word.

These still differ on 2026-12-26. The gloss puts the `om` on the list, and the reader leaves it on the clause:

| Sentence | What the solver or reader does |
|----------|--------------------------------|
| `zodozel zogozel zol hagamum om blahelan vowurol.` | the `om` after an `/h/` scale is the claim's |
| `zazozon zalazun zoel gelazem hradol om blahelan.` | the `om` after the factor of a tie is the claim's |
| `zazozon vowurol vayebel val dodozel dogozel dal om blahelan.` | the `om` is the claim's, and `zazozon vayebel dogozel om blahelan.` is *unknown* with nothing reported as left out. A single noun after the verb list does the same. |

In the last one the hook sits in the verb list's shared units, and the reader looks for it only among the clause's own units.

## The general change

The parse says it once. When the parser has checked that a noun comes before the hook (`genitiveHost`), it already knows the phrase the hook follows. It records on the hook unit what the hook describes: one noun, or a list by its join word. What comes after the join word inside the list's own phrase is the list's, whatever its role letter, so no list of word kinds is needed. The reader, the gloss and the realizer read that record, and `sharedHookJoin` and the walk in `leftDetails` go.

`npm run engine-diff -- --diff` should then change only sentences like the three above.

## Open questions

1. **Whose `om` is after an `/h/` scale or a factor.** The page says it for a `/ɡ/` scale only (`zodozel zogozel zol garolem om blahelan.` is *Ahelan's dog is heavier than Ahelan's cat*).
   - (a) Every item's, as after a `/ɡ/` scale.
   - (b) No sentence, since `om` follows a noun and its `/ɡ/` words, and an `/h/` word is neither.

   **Recommendation (medium):** (a). The scale's letter says only whether the items or their acts are ranked, and a learner who has read the `/ɡ/` example expects the same of `om` after it.
