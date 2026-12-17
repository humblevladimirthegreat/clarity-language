---
{
  "epic": "engine-gap-classes.md",
  "after": [],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Builds a short reply's reading by reading the full sentence it stands for, as `engine-gap-classes.md#short-replies` designs it, in place of splicing the question's reading.

**Why `fable`:** every short reply's reading changes, and the owner settles, as a review-later decision, which reply kinds keep the splice.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`rulings-predication-questions`, phase 3): a short reply that fills a hooked `bl-` blank keeps the blank's detail beside its own. `node scripts/reading.mjs 'yel el blar zahelan vowurol. el blagayul.'` gives the reply both `detail place hookJob:extraNoun el of blagayul` and `detail place hookJob:extraNoun el of blank blar`: `merge` (`src/interpret/read-reply.ts`) drops a base detail only when the blank is among the detail's own `words`, and a hook detail holds the hook word, with the blank as its term. `fill-ask-jobs.md#short-replies` says a word that fills a blank replaces the blank.
- 2026-12-16 (`rulings-predication-questions`, phase 3): a short reply rebuilt on a sentence with a quote orders its frame over the carried quote frame, which the same sentence said whole does not. `zalazun d[zazozon vozuyel] varuyol. hal.` gives `order lexReading:restrictor > unit:writingSpan (rule)`, and `zalazun d[zazozon vozuyel] varuyol. hal zalazun d[zazozon vozuyel] varuyol.` gives no such pair (`covers` in `merge`, `src/interpret/read-reply.ts`, orders every reply frame over every carried frame), so the two are no `same` pair of `reading.shortReply` (`src/grammar/fill-ask.ts`).
- 2026-12-17 (`rulings-pages-and-data`, phase 4): a short reply that fills a blank inside a clause-join member loses the join: `merge` in `src/interpret/read-reply.ts` builds the rebuilt claim from `roles`, `predicate` and `details` and drops `claim.clauses`, so the reply of `yel zar vowurol xal zogozel vehohel. zazozon.` reads as an empty claim (`claim verb -`), and so does an `om` + `bl-` reply whose pair sits in a member (`zodozel om blalazun vowurol xal zogozel vehohel. om blazozon.`). Carrying `clauses` over is not enough: each member's own frames still hold the question's act frame (`frame force edge:force "yel"` inside `t:0.0/m0`), which `carries` filters only at the top level, so the member frames need the same cut.

## Definition of Done

- Phase 1 tries the rebuild of `engine-gap-classes.md#short-replies` on the `same` pairs of `reading.shortReply` (`src/grammar/fill-ask.ts`) and on the items above, and the handoff records each reply kind it rebuilds and each it leaves to the splice, with the reason.
- `rebuildReplies` (`src/interpret/read-reply.ts`) builds each reply kind the spike keeps by reading the rebuilt sentence, and the splice code for those kinds is gone.
- `node scripts/reading.mjs 'yel el blar zahelan vowurol. el blagayul.'` gives the reply no `detail place hookJob:extraNoun el of blank blar`.
- `zalazun d[zazozon vozuyel] varuyol. hal.` and `zalazun d[zazozon vozuyel] varuyol. hal zalazun d[zazozon vozuyel] varuyol.` are a `same` pair of `reading.shortReply`.
- The reply of `yel zar vowurol xal zogozel vehohel. zazozon.` keeps the clause join, with `zazozon` in the member that held the blank, and so does `zodozel om blalazun vowurol xal zogozel vehohel. om blazozon.`; neither member keeps the question's act frame (`node scripts/reading.mjs`; an empty claim today).
- An act word written before a clause join gives its act frame to the sentence, not to the join's first member, as an act word left out does: `yal vehohel xan vowurol.` and `vehohel xan vowurol.` are `same` (`sameReadings`), and no variant trip is `different` for it under `edge:force` (`npm run round-trip -- --variants`; 12 on 2026-12-17, the act-scope cause of `idea-rulings.md#realizer-causes`).
- `docs/meta/interpreter.md` says how a short reply is read, and names each reply kind that keeps the splice.
- `npm run grammar-rows -- --check` passes.
- `npm run engine-diff -- --diff` shows only short replies changing, each to the reading of its full sentence.
- `npm run round-trip -- --check` passes.
- `npm run verify -- --changed` passes.
