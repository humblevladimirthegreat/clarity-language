---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-time-landmarks"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
One rule for how a word between two phrases finds its first phrase (A), and one carry rule for every point-back. From the idea `between-pair-a-rule.md` (2026-12-11), found by the probes of story `simplify-hooks-relations-restate`. The user decided on 2026-12-11 that that story states both A rules as they are and that a hooked join's point-back carries past a goodbye, and left unifying either to this idea. Runs after `rulings-time-landmarks`, which changes which landmarks are times.

**Design authority:** `hooks.md#closed-open` (the between-pair box), `in-clause-hooks.md#parallel-chains`, `same-role-words.md#same-role-words`, `in-clause-hooks.md#hook-resume`, `hooked-joins.md#hooked-joins-point-back`; code `src/parse/resolve.ts` (`noteLandmark`, `bindLandmark`, `enterMove`), `src/parse/discourse-slots.ts` (the `hookResume` slot).

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it. Its A rule is a `precedent` ruling that later hook and same-role work builds on.

## Problem

Two word kinds stand between two phrases of one role, A WORD B, and they find A by different rules:

- A **hook** takes A from the phrase right before it, and the parser rejects a phrase of another role in between (`zazozon dodozel al zalazun vayebel.` is an error). In a chain each later hook pairs with the chain's first phrase: `zuvayal am zazozon ul zalazun` is the family, including Azozon, except Alazun.
- A **same-role word** takes the nearest phrase before it with B's role letter, even past another phrase (`zazozon dodozel abam zahelan vayebel.` parses). In a chain each word pairs with the nearest such phrase: in `zazozon abam zahelan abam zalazun vowurol.`, Ahelan is the A of the second `abam`.

The learner meets two rules for one shape, and the box on hooks can't be the whole story for same-role words.

Point-back carry splits too. A free point-back hook (`er`, `ar`) sees only a landmark named on an extra-noun hook, and a goodbye ends it. A hooked join's point-back (`zerxual`, on `/h/` `hurxal`) sees any landmark of its kind (a hook's `/b/`, a hosted `bl-` word, a hooked join's landmark) and carries past a goodbye. So after `zexual blohahal vezuvel.`, a following `er` finds nothing, while `zerxual` would find the house.

## Items

1. **The A rule.** Ruling: the idea's recommendation (a, medium), `precedent`, *load-bearing*, stated once in the box on hooks and on the family rows' traits (settling rule 8, one slot, one rule): both kinds follow the hook rule. A is the phrase right before the word, and a chain's later words pair with its first phrase; a same-role chain then reads *Azozon walks ahead of both*, and `zazozon dodozel abam zahelan vayebel.` is rejected. Its stated cost of the other rule: two rules for one shape. Hook chains already teach "every later member relates to the first", and a line of people (*A ahead of B ahead of C*) is still sayable as two sentences or a route join (`zaol`). The options not taken: (b) both follow the same-role rule, so `zuvayal am zazozon ul zalazun` takes Alazun out of Azozon; (c) keep both. Breakage: `node scripts/find.mjs --word 'raw=abam|abal|alam|alal|erom|erol|ewem|ewel,role=' --count` matches 102 same-role words; the ones this rejects or rereads (a phrase of another role between A and the word, or a chain) are counted with `find.mjs --from HEAD --count` once the rule is in the working tree, and `same-role-words.md`'s line example of a chain changes with it.
2. **A goodbye ends a hooked join's point-back.** Ruling: the idea's recommendation (a, high), `precedent`: a goodbye ends it, as for free point-back hooks, since a goodbye ends every other value that carries past a period. A hooked join with `r` after a goodbye then needs a new landmark, and the parser rejects it with none. This replaces the 2026-12-11 statement on `hooked-joins.md#hooked-joins-point-back`, which the user left to this idea. Breakage: counted with `find.mjs --from HEAD --count` once the rule is in the working tree.
3. **One landmark store.** Ruling: the idea's recommendation (a, medium): a free point-back hook sees a hooked join's or a hosted `bl-` landmark too, from one store of landmarks for both, with one set of end events (a new landmark, a goodbye).

## Definition of Done

- The box on `hooks.md#closed-open` states one A rule for hooks and same-role words; `same-role-words.md#same-role-words` and its agent summary follow it; `zazozon dodozel abam zahelan vayebel.` is a `reject` witness and a same-role chain reads with every later word paired to the first phrase; the ruling is a *load-bearing* ledger line.
- A hooked join's point-back after a goodbye with no new landmark is a `reject` witness, and `hooked-joins.md#hooked-joins-point-back` says a goodbye ends it.
- After `zexual blohahal vezuvel.`, a following `er` finds the house, with a test, and `in-clause-hooks.md#hook-resume` names the landmarks a free point-back sees.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
