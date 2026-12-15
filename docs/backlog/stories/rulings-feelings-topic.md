---
{
  "epic": "grammar-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null
}
---
The feelings, topic and word-reach differences settled on their rows: each item of `grammar-rulings.md#feelings-topic` by the rule it names, worked as `grammar-rulings.md#how` says.

**Why `xhigh`:** FT1 gives the solver a say × say reading, which must reuse the say encoding exactly or pass every check but `engine-diff` unseen.

Save an `engine-diff` record before the first change. Measure FT3's doc examples with `node scripts/find.mjs … --count` before the parser change and rewrite with `--from REV` after it.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- FT1 (rules 6 and 7): two say words in one clause are not left `noRow wordFamily:say`, and two that clash across turns clash in one clause.
- FT2 (Text): no comment in `src/interpret/` names `permission-consent.md#requirement`.
- FT3 (rule 1): `xazozon zodozel om zalen vowurol.` is rejected, a reject witness of the row citing `topic.md#topic-pronoun`.
- CL1 (rule 8): `word-reach.md#reach-sizes` and the reader name `thevemem`'s class alike.
- `npm run grammar-rows -- --check` passes for `src/grammar/feelings/`, `src/grammar/topic.ts`, `src/grammar/knowing/say.ts` and `src/grammar/word-reach.ts`.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `node scripts/find.mjs --from REV`, `REV` the commit before the parser change, lists no broken doc example.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
