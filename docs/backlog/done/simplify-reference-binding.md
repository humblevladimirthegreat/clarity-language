---
{
  "epic": "simplify-reference.md",
  "after": [
    "simplify-reference-restate"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
The binding model of `simplify-reference.md#binding`, with the cells decisions 1 to 3 settled (`simplify-reference.md#od-reset`, `#od-fallback`, `#od-windows`): the key / selector / window / fallback table of every pointing word, and each reference page's own row stated in one sentence. Decision 1 (a): the role-pointer reset at a topic change goes, with the "repeat the topic to clear anchors" rule. Decision 2 (b): one fallback rule keyed by what the lookup searches for; `darth` (every `-rth` stand-in) and hook `-r` with nothing before them read as the claim or place you both know, and a name resume with no antecedent falls back to the person you both know, so the `resumeUnbound` row and check go. Decision 3 (a): a goodbye ends whole-stem resume and role pointers, and a quote opens its own windows for them. Each reading change lands in the parser, the reader rows and the carry slots with its page edit.

Pages: `docs/grammar/beginner/pronouns.md`, `docs/grammar/intermediate/{topic,tag-pronouns,stand-in-vowels,sentence-linkers,resume-sense}.md`. Outside the cluster: `docs/grammar/intermediate/word-reach.md` (its carry section, which `scope-traits.md` restructures: the table and the carry-list additions go there), `docs/grammar/cheat-sheets/word-reach.md` if its carry rows list the slots, `src/parse/discourse-slots.ts` (the new carry rows), the parser (`src/parse/enforce-binding.ts` for `resumeUnbound`, the pointer-anchor reset at an `/x/` word), the rows in `src/grammar/pronouns/{pointers,resume}.ts`, `src/grammar/topic.ts` and the `-rth` / hook `-r` rows (with a reading key for the shared-knowledge fallback), and, batched at the end, `docs/meta/unassigned-reserved.md` for `zamananur`-type resumes that become accepted.

## Definition of Done

- `word-reach.md` has the key / selector / window / fallback table of every pointing word, a row per mechanism and no row linking forward, and each reference page states its own row in one sentence.
- Decision 1 (a): the role-pointer reset at a topic change is gone, with the "repeat the topic to clear anchors" rule.
- Decision 2 (b): one fallback rule keyed by what the lookup searches for: `darth` and hook `-r` with nothing before them read as the claim or place you both know, a name resume with no antecedent as the person you both know, and the `resumeUnbound` row and check are gone.
- Decision 3 (a): a goodbye ends whole-stem resume and role pointers, and a quote opens its own windows for them.
- Each settled decision is on its owning page, in the parser, in the reader rows and in the carry slots.
- `unassigned-reserved.md` records the `zamananur`-type resumes that become accepted.
- `npm run -s lint:forward-links` is clean.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
