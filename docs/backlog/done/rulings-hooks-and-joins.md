---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 4,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle the rulings on how hooks, landmarks, clause lists and linkers read, all in the parser's resolve and clause structure. From the ideas `time-landmarks-and-as-of-hosting.md`, `between-pair-a-rule.md`, `bl-span-body.md`, `clause-list-gaps.md` and `linker-no-sentence-before.md`. Work the time landmarks before the one landmark store of the A-rule section, which builds on which landmarks are times.

**Why `xhigh`:** the A rule and the one landmark store (items 1 and 3 of *One A rule*) change how every hook and same-role word binds its point-back, and the clause-list items give the solver readings for *or* lists and *everything but* between clauses; a wrong binding or reading passes every check but `engine-diff` unseen.

## Time landmarks and the as-of resume

Settle two time-landmark questions left by the hooks readings: whether a free hook's `blarl` is a time landmark for the `/h/` point back, and whether an as-of resume hosts its snapshot. From the idea `time-landmarks-and-as-of-hosting.md` (2026-12-14), two follow-ups of story `simplify-hooks-relations-readings`.

**Design authority:** `hooks.md#since`, `hooked-joins.md#hooked-joins-point-back`, `as-of.md#as-of`; code `src/parse/resolve.ts` (`noteLandmark`, `bindLandmark`, `considerAsOf`), `src/realize/details-hinge.ts` (`hingeLabel`).

#### Items

1. **A free hook's `blarl` and the `/h/` point back.** A free hook with `blarl` takes a time reading (`ul blarl` *since*, `al blarl` *while*: `hooks.md#since`). The `/h/` point back of a hooked join (`bindLandmark`) looks for the latest *time* landmark, and `noteLandmark` marks a landmark as a time only for a time hinge's `bl-` word (a `bound` slot under a time host), an `/h/` hooked join's landmark, or a `blarl` in either. A free hook's `blarl` is noted as no time landmark, so an `/h/` point back after `zazozon vowurol ul blarl zalazun vezuvel.` skips it and binds an older time, or none. Ruling: the idea's recommendation (a, medium), `rule-covers` (settling rule 6): every `blarl` that a hook with a time reading takes is a time landmark, as the hinge's `bl-` word is; *since that moment* is as much a time as *after the storm*. The owner probes the `/h/` point back after each of `ul blarl`, `el blarl`, `al blarl` before and after. The option not taken: only a hinge's or a hooked join's, as now, with `hooked-joins.md#hooked-joins-point-back` saying so.
2. **An as-of resume's snapshot.** An as-of resume (`henar`) binds its pair's snapshot in resolve (`kind: "asOf"`), but the reader does not host that snapshot on the resume's detail, and the realizer assumes a resume hosts nothing: `details-hinge.ts` writes a resume bare (header, and `hingeLabel`'s `!detail.hosted && ending === "r"` arrow label). The meaning view of a resume so does not say which time it resumes, though resolve knows it. Ruling: the idea's recommendation (a, low, so *flagged*): the reader hosts the bound snapshot on the resume's detail (`hosted`), and the realizer writes a hosted resume as it writes a resume today (bare `henar`, with its arrow label), never the snapshot again, since the snapshot is the meaning, not a word to spell. The option not taken: keep it in resolve's binds only, where the solver can read it.

## One A rule and one point-back carry

One rule for how a word between two phrases finds its first phrase (A), and one carry rule for every point-back. From the idea `between-pair-a-rule.md` (2026-12-11), found by the probes of story `simplify-hooks-relations-restate`. The user decided on 2026-12-11 that that story states both A rules as they are and that a hooked join's point-back carries past a goodbye, and left unifying either to this idea.

**Design authority:** `hooks.md#closed-open` (the between-pair box), `in-clause-hooks.md#parallel-chains`, `same-role-words.md#same-role-words`, `in-clause-hooks.md#hook-resume`, `hooked-joins.md#hooked-joins-point-back`; code `src/parse/resolve.ts` (`noteLandmark`, `bindLandmark`, `enterMove`), `src/parse/discourse-slots.ts` (the `hookResume` slot).

#### Problem

Two word kinds stand between two phrases of one role, A WORD B, and they find A by different rules:

- A **hook** takes A from the phrase right before it, and the parser rejects a phrase of another role in between (`zazozon dodozel al zalazun vayebel.` is an error). In a chain each later hook pairs with the chain's first phrase: `zuvayal am zazozon ul zalazun` is the family, including Azozon, except Alazun.
- A **same-role word** takes the nearest phrase before it with B's role letter, even past another phrase (`zazozon dodozel abam zahelan vayebel.` parses). In a chain each word pairs with the nearest such phrase: in `zazozon abam zahelan abam zalazun vowurol.`, Ahelan is the A of the second `abam`.

The learner meets two rules for one shape, and the box on hooks can't be the whole story for same-role words.

Point-back carry splits too. A free point-back hook (`er`, `ar`) sees only a landmark named on an extra-noun hook, and a goodbye ends it. A hooked join's point-back (`zerxual`, on `/h/` `hurxal`) sees any landmark of its kind (a hook's `/b/`, a hosted `bl-` word, a hooked join's landmark) and carries past a goodbye. So after `zexual blohahal vezuvel.`, a following `er` finds nothing, while `zerxual` would find the house.

#### Items

1. **The A rule.** Ruling: the idea's recommendation (a, medium), `precedent`, *load-bearing*, stated once in the box on hooks and on the family rows' traits (settling rule 8, one slot, one rule): both kinds follow the hook rule. A is the phrase right before the word, and a chain's later words pair with its first phrase; a same-role chain then reads *Azozon walks ahead of both*, and `zazozon dodozel abam zahelan vayebel.` is rejected. Its stated cost of the other rule: two rules for one shape. Hook chains already teach "every later member relates to the first", and a line of people (*A ahead of B ahead of C*) is still sayable as two sentences or a route join (`zaol`). The options not taken: (b) both follow the same-role rule, so `zuvayal am zazozon ul zalazun` takes Alazun out of Azozon; (c) keep both. Breakage: `node scripts/find.mjs --word 'raw=abam|abal|alam|alal|erom|erol|ewem|ewel,role=' --count` matches 102 same-role words; the ones this rejects or rereads (a phrase of another role between A and the word, or a chain) are counted with `find.mjs --from HEAD --count` once the rule is in the working tree, and `same-role-words.md`'s line example of a chain changes with it.
2. **A goodbye ends a hooked join's point-back.** Ruling: the idea's recommendation (a, high), `precedent`: a goodbye ends it, as for free point-back hooks, since a goodbye ends every other value that carries past a period. A hooked join with `r` after a goodbye then needs a new landmark, and the parser rejects it with none. This replaces the 2026-12-11 statement on `hooked-joins.md#hooked-joins-point-back`, which the user left to this idea. Breakage: counted with `find.mjs --from HEAD --count` once the rule is in the working tree.
3. **One landmark store.** Ruling: the idea's recommendation (a, medium): a free point-back hook sees a hooked join's or a hosted `bl-` landmark too, from one store of landmarks for both, with one set of end events (a new landmark, a goodbye).

## A span as a `bl-` word's body

Accept a span as a `bl-` word's body, as a plain `/b/` takes one. From the idea `bl-span-body.md` (2026-12-08), which the user settled as a direction on 2026-12-08: no cost has been stated for banning the form, so it is allowed.

**Design authority:** `clause.md` (extra nouns), `spans.md`, `predication.md#identity`; `src/parse/mark-context.ts` (`hostedType`), `src/parse/tokens.ts` (`WritingSpanB`), `src/parse/enforce-word.ts` (`enforceLocks`), `src/grammar/clause/core.ts` (`blNoHost`, `blAfterRole`, `blListItem`).

#### Problem

`zanaxageran gorel bl<loans>.`, `zanaxageran hewem bl<loans>.` and `zazozon gorel bl@<Sam>.` all fail with `blNoHost` (*a bl- word … needs one there*), though a `/ɡ/` or `/h/` host stands right before each. `hostedType` retypes only a `B` or `JoinB` token as hosted. A span after `bl-` is tokenized as `WritingSpanB`, so it is never attached, and `enforceLocks` throws. A plain `/b/` takes a span (`zazozon vowurol b@<Sam>.` parses, and `spans.md` lists a foreign-name `/b/`), so the same span as a second label comes naturally.

#### Ruling

`rule-covers` (settling rule 6), by the user's direction: `hostedType` takes `WritingSpanB`. `gorel bl@<Sam>` names a second label, here a foreign name, and `bl<…>` cites one. The idea's two open questions, with no recommendation, are the owner's by the audited-runs rules: which sections teach it and which examples carry it (`band` or `new-form`), and whether a mention span (`<…>`) and a foreign-name span (`@<…>`) read alike after `bl-` (`meaning`, settling rule 2). Nothing is newly rejected, so no example breaks (`node scripts/find.mjs --seq 'role=g|h' 'raw=bl' --count`: 0).

## Clause lists the solver leaves

Settle the two kinds of clause list the solver still leaves: a group as one option of an *or* list or one item of a denial, and `xual` / `xuel` / `-r` with clause items. From the idea `clause-list-gaps.md` (2026-12-14), split from `clause-set-join-rows.md`, which gave the solver row 62 for set joins between clauses.

**Design authority:** `joins.md#clause-joins`, `scope-islands.md#clause-groups`, `set-joins.md`; `docs/meta/solver.md#adding-a-row`; `clauseList` in `src/interpret/translate-links.ts`; `docs/meta/unassigned-reserved.md`.

#### Items

Both reach the solver with no row today (`noRow clauseJoin` in `npm run sweep`).

1. **A group as one option of an *or* list, or as one item of a denial.** The grammar teaches it: `zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.` (*Either Azozon walks, or Alazun runs and Ahelan sleeps*), `zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.`, and `zazozon vehohel xan zalazun vowurol xel zahelan veruvol.` (*(A and then B) or C*). Row 8's *or* list joins each item on one term (`fits(i(Id, K), P)`), and a group has none. Ruling: the idea's recommendation (a, low, so *flagged*): a group item gets a term the *or* bounds can join on, a new predicate `grp(Id, K)`, held when every member of the group holds (and, for a sequence, its `then` steps). It adds to `RESERVED` and keeps row 8's join unchanged; under an audited epic it is a review-later solver row, so a ledger line. The option not taken: expand the *or* list into one choice per group, with the group's members tied to it. The sweep had three such texts on 2026-12-14.
2. **`xual`, `xuel` and `-r` with clause items** (`zazozon vowurol xual zalazun veruvol.`, `… xuel …`, `… xar …`). The parser accepts them, the gloss reads *everything but* / *anything but* / *something*, and no page states what they claim between clauses; `sequenceSeries` already says *everything but* and *anything but* "have no clause job". Ruling: the idea's recommendation (a, medium), `no-reading` (settling rule 3): reserve them, *open* (no natural reading yet), as the sequence `-n` forms are: a parser rejection, a reservation row with its reject witness, and a grammar sentence. A learner has `xel` and `xael` for the clause choices that come up. Breakage: the idea found no doc example joining clauses with them; `node scripts/find.mjs --word 'role=x,raw=xual|xuel|xar' --count` matches 14, each a lone citation or a phrase or verb join, and the owner confirms none joins two clauses before the rejection lands.

## A linker with no sentence before it

Reject a sentence linker, a discourse hook or a polar word with no sentence before it, as a short reply is rejected there. From the idea `linker-no-sentence-before.md` (2026-12-14), found by `simplify-reference-binding` (2026-12-12) and confirmed by a refill checker on 2026-12-14.

**Design authority:** `sentence-linkers.md#past-a-period`, `word-reach.md#past-the-period`, `fill-ask-jobs.md#short-replies`; `src/grammar/fill-ask.ts` (`shortReplyNoSentence`), `docs/meta/unassigned-reserved.md`.

#### Problem

A sentence linker, a discourse hook or a polar word with no sentence before it parses: `yaol.` reads as *yes* and `xezem zazozon vehohel.` as *however, Azozon sits*, each as the first sentence of a conversation. A short reply in the same place is rejected (`shortReplyNoSentence`). The pages say all of these words have nothing to read there: `sentence-linkers.md#past-a-period`, and the binding table and fallback paragraph on `word-reach.md#past-the-period` (*with none there, a linker or a polar word has nothing to read, and a short reply is not a sentence*). So the pages treat the four kinds alike, and the parser rejects only one.

#### Ruling

The idea's recommendation (a, medium), `page-wins` (settling rules 1 and 4): a new rejection, such as `linkerNoSentence`, so the parser matches the pages, as other talk-keyed pointers are rejected when the talk has not set their key. The parser already knows whether a sentence stands before (`sentenceBeforeReply`, behind `shortReplyNoSentence`). The rejection gets a row in `src/grammar/fill-ask.ts` or the linkers' family file, a reservation entry, and a line on `sentence-linkers.md#past-a-period` that names it. The pages say the window is empty after a goodbye and at the start of a quote too, so the rejection applies there as well. A new rejection id is added only where the message the learner reads would mislead under `shortReplyNoSentence` (settling rule 4). The options not taken: (b) leave it parsing and reword both pages so these words read as if nothing came before; (c) treat a polar word as a short reply and give the linkers and discourse hooks a rejection of their own.

Breakage: no query key marks a conversation's first sentence, so the count is taken with `node scripts/find.mjs --from HEAD --count` once the rejection is in the working tree, and recorded in the handoff. A doc example that opens a conversation with one of these words is rewritten to give it a sentence before, or marked as the error.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- A free hook's time `blarl` is a time landmark: an `/h/` point back after `zazozon vowurol ul blarl zalazun vezuvel.` binds it, with a test, and `hooked-joins.md#hooked-joins-point-back` names it among the time landmarks; the ruling is a ledger line.
- The reader hosts an as-of resume's bound snapshot on its detail, with its `interpreter.md` sentence, and the realizer writes a hosted resume bare: `npm run round-trip -- --check` passes on the `as-of.md` examples; the ruling is a ledger line.
- The box on `hooks.md#closed-open` states one A rule for hooks and same-role words; `same-role-words.md#same-role-words` and its agent summary follow it; `zazozon dodozel abam zahelan vayebel.` is a `reject` witness and a same-role chain reads with every later word paired to the first phrase; the ruling is a *load-bearing* ledger line.
- A hooked join's point-back after a goodbye with no new landmark is a `reject` witness, and `hooked-joins.md#hooked-joins-point-back` says a goodbye ends it.
- After `zexual blohahal vezuvel.`, a following `er` finds the house, with a test, and `in-clause-hooks.md#hook-resume` names the landmarks a free point-back sees.
- The idea's three sentences are `accept` witnesses of the row that teaches a span after `bl-`, and each parses with the span as the `bl-` word's body.
- The owning sections teach it with an example each, and say how a mention span and a foreign-name span read after `bl-`.
- The reader places the span body, and `npm run round-trip -- --check` passes on the new examples.
- The solver reads a group as an option of an *or* list and as an item of a denial through `grp(Id, K)`: `npm run sweep -- --diff` no longer lists item 1's three sentences as `noRow clauseJoin`, and the row's fixture asks a question of each; the ruling is a ledger line.
- `xual`, `xuel` and `-r` joining two clauses are reject witnesses of an `open` reservation row, rendered into `unassigned-reserved.md`, and `joins.md#clause-joins` says they join no clauses.
- `yaol.` and `xezem zazozon vehohel.` as a conversation's first sentence, and a linker, discourse hook or polar word right after a goodbye and at the start of a quote, are `reject` witnesses of the row that cites `sentence-linkers.md#past-a-period`, and the parser rejects each.
- `sentence-linkers.md#past-a-period` names the rejection, and `word-reach.md#past-the-period` agrees with it.
- Each doc example the rejection broke is rewritten or marked as an error.
- `npm run sweep -- --diff` shows no move but those of this story's solver rows.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Phase cap reached.** Story `rulings-hooks-and-joins` ran 10 phase(s), the runner's `phaseCap`, and its Definition of Done does not hold yet: its handoff `docs/plans/active/rulings-hooks-and-joins.md` on `run/rulings-hooks-and-joins` lists what is left. Raise `phaseCap` in the runner's settings (the runner UI) and answer to let it run on, or split the rest into a story of its own.

   **User decision (2026-12-17):** phaseCap raised; let it run on. One cluster (C8b: style tail, closing checks, landing) is left.
