---
{
  "epic": "agent-ideas.md",
  "after": [
    "simplify-joins-adjective-swap",
    "simplify-joins-front-joins"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user where a hosted `/h/` relation, an `/h/` aside and a point-back hook with no verb usually go, and whether a cite's close marks must be well formed, then makes each ruling a row change with its page.

Three of the four rulings meet one gap: a page states or shows one place while a row's `preferSlot` or a `PLACEMENT_FALLBACKS` entry writes another.

**Ideas:**

- `hosted-h-relations-usual-place.md`, *The usual place of a hosted `/h/` relation*:

  > A hosted `/h/` relation and its landmark may go anywhere in the sentence, as any adverb may. The realizer writes every one right before the verb (`preferSlot: "detailsBefore"`), and the pages show them after it:
  >
  > - `clause.md#extra-nouns` shows `zodozel vezuvel hewem blazozon.`, which the realizer writes back as `zodozel hewem blazozon vezuvel.`
  > - `of-relations.md` shows `zazozon vudurol hobom bleguval.`, which the realizer writes back with `hobom bleguval` before the verb.
  >
  > Neither page names a usual place, so a learner who copies the page and one who copies the realizer's output see two shapes. For the locatives the story settled this: `locative-relations.md#locative-relations` now names right before the verb as the usual place and shows `zalazun hedam bledavol blezahol bal vehohel.` The likeness and of-relation pages were outside the story.
  >
  > The story also left one place that differs: an aside on `/h/` is written after the verb, where its row and every example of `spans.md#asides-th` put it, while a native adverb, a loan adverb and a hosted relation are written before the verb.

- `page-rulings-2026-12-18.md`, *Six rulings the pages leave open*, its cases 5 and 6 (case 1 went to `rulings-time-on-stance-words.md`, 3 and 4 to `rulings-knowing-channels.md`, and case 2 was stale). The idea's opening:

  > Each case below parses, or is refused, by a rule no page states, so a learner who writes it gets a reading or an error the pages do not explain, and the engine work it needs waits on the ruling. Checked on 2026-12-18 with `node scripts/parse.mjs` and `node scripts/reading.mjs`.
  >
  > 5. **A point-back hook in a sentence with no verb.** `in-clause-hooks.md:290` says the hook comes after the predicate (*after the piece English would put after* is). As a first sentence, `zazozon guzemel ar.` and `zazozon gadamul guzemel er.` are refused as `shortReplyNoSentence`; after a sentence, `zazozon vowurol. zalazun guzemel ar.` parses as a short reply (`[z-Alazun | g-sleepy] | in.there`); with the hook before the predicate, `zazozon ar guzemel.` parses as subject and predicate. The realizer writes the hook before the predicate (`PLACEMENT_FALLBACKS`, `src/realize/body-order.ts:83`; the row `hookJob.resume`, `src/grammar/hooks/in-clause.ts:135`), against the page.
  > 6. **A cite whose inside does not parse.** `zazozon d[abezum##] vezuyol.`, `d[abezum#|#]` and `d[abe|zum]` parse as `d-CITE["abezum##"]` and the like: the inside is kept as unread wording, so a malformed close mark passes with no error. Neither `spans.md` nor `span-nesting.md` says whether a cite's inside may fail to parse.

**State at the refill (2026-12-19):** all hold. The realizer writes `zodozel vezuvel hewem blazozon.` back as `zodozel hewem blazozon vezuvel.` and `zazozon vudurol hobom bleguval.` as `zazozon hobom bleguval vudurol.`; only `locative-relations.md:151` names a usual place. `zazozon guzemel ar.` is refused (`shortReplyNoSentence`); `zazozon vowurol. zalazun guzemel ar.` reads as a short reply and leaves `unused hookJob:resume`; `zazozon ar guzemel.` parses as `z-Azozon | in.there | g-sleepy` and the realizer gives it back unchanged. `zazozon d[abezum##] vezuyol.` parses as `z-Azozon | d-CITE["abezum##"] | v-tell`. Page text: `clause.md:293` says only that an `/h/` adverb can go "anywhere in the sentence"; `in-clause-hooks.md#hook-resume` says "the hook comes after the piece English would put after *is*"; `spans.md:219` says "A cite's words are read as Ageben and an opaque span's inside is kept as spelled, unread"; no page names an aside's usual place.

**Decisions:**

1. **The usual place of the likeness and of-relations.** (a) Right before the verb, as the locatives now say and as the realizer writes: each page gains a line, and no realized text changes. (b) After the verb, as the pages' examples show: the rows' `preferSlot` changes to `detailsAfter`, and the locatives' line changes with them, so the hosted relations keep one place. **Recommended:** (a), medium: one place for every `/h/` word that describes the action, and the realizer's output is what a learner sees most.
   **User decision (2026-12-20):** (a), as recommended, and the pages' examples move with it: each example of a hosted `/h/` likeness or of-relation after the verb on `clause.md` and `of-relations.md` is rewritten right before the verb, so the page shows the place it names, keeping at most one after the verb, said to mean the same.
2. **The usual place of an `/h/` aside.** (a) After the verb, as the page shows every aside; (b) before the verb, as the adverbs, named on `spans.md#asides-th`. **Recommended:** (a), low: an aside is a side comment, and the page shows every aside trailing the clause. The ruling's ledger line (`spanSlot.aside`) is flagged for the user's audit, which may settle this first.
   **User decision (2026-12-20):** (a), for a reason the page states: an aside may hold a whole clause (`h(zalazun vezuvel)`), and before the verb it would push the verb away from its subject.
3. **A point-back hook with no verb.** (a) The page holds: the parser reads `zazozon guzemel ar.` as subject, predicate and hook (no short reply), and the realizer writes the hook after the predicate; (b) the page changes to put the hook before the predicate, as the parser and realizer already do. **Recommended:** (b), low: it needs no parser change and keeps the hook in the place a verb's hook takes, so a learner learns one place.
   **User decision (2026-12-20):** (a). The recommendation's reason does not hold: with a verb, a point-back hook goes after the verb (`zalazun vehohel er.`, the page's examples; `resumes` after `verb` in `STATEMENT_ORDER`), so (b) gives the hook two places, after the verb but before a predicate, while (a) gives it one, last in the body, where English puts *there*. Its cost, accepted: a verbless body of noun, adjective and point-back hook is a claim, never a short reply, so `zazozon vowurol. zalazun guzemel ar.` reads *Alazun is sleepy in there*, not the reply *sleepy Alazun, in there*.
4. **A cite's inside.** (a) It must parse; (b) any wording, but the cite's own close marks must be well formed (`##`, `#|#` and a bare `|` refused); (c) as now. **Recommended:** (b), medium: a cite quotes what someone said, which may be broken Ageben, while its marks are the speaker's own syntax.
   **User decision (2026-12-20):** (a) with (b)'s refusals: a cite's inside must be Ageben unless its close carries `#`, and a malformed close mark is refused either way. The recommendation's reason does not hold: the language already marks faulty wording, the editorial `#` (`span-nesting.md#close-forms-complete-editorial-close-all`), and foreign wording, the opaque `<…>`; under (b) a cite left unmarked passes as freely as one marked, so `#` says nothing. (a) also makes `spans.md`'s own sentence true: a cite's words are read as Ageben.

**The change.** Written for the user's picks (2026-12-20).

1. Run `npm run engine-diff -- --save --reuse` first.
2. **Hosted relations** (decision 1). One clause naming right before the verb as the usual place, as `locative-relations.md:151` does, on `docs/grammar/beginner/clause.md#extra-nouns` (rows at lines 456-472; the adverb sentence at 293) and `docs/grammar/intermediate/of-relations.md#of-relations` (lines 29, 53-54, 133). Rewrite each example there with a hosted `/h/` likeness or of-relation after the verb to put it right before the verb (`zodozel vezuvel hewem blazozon.` → `zodozel hewem blazozon vezuvel.`, `zazozon vudurol hobom bleguval` → `zazozon hobom bleguval vudurol`), keeping at most one after the verb with a clause that it means the same; list them with `node scripts/find.mjs` and read each page's read-by block first. Move the teaching witnesses to match on `overlay.ewem.h` (`src/grammar/clause/core.ts:282`) and `overlay.obom.h` (`src/grammar/relations/of-and-locative.ts:47`), each with a `same` pair of the two orders, as `spanSlot.aside` has; `preferSlot` stays `detailsBefore`.
3. **Aside** (decision 2). One clause on `docs/grammar/beginner/spans.md#asides-th` (line 269) naming after the verb as the usual place of `h(…)`, with its reason: an aside may hold a whole clause, and before the verb it would push the verb away from its subject, so unlike an adverb it usually trails. `spanSlot.aside` (`src/grammar/spans/core.ts:239`, `detailsAfter` at 260) cites it, and its comment at 259 names the reason in place of "as the page does". `h(…)` still sits anywhere an adverb may.
4. **Point-back hook** (decision 3). The page's rule holds (`docs/grammar/intermediate/in-clause-hooks.md#hook-resume`, line 290); add after it one example in a sentence with no verb, `zazozon vowurol al blohahal. zalazun guzemel ar.` (*Alazun is sleepy in there*), and one sentence that a body with no verb, a subject, a predicate and a point-back hook after it is a claim, not a short reply; check `docs/grammar/intermediate/fill-ask-jobs.md#short-replies` for a line that says otherwise. Parser: `verblessKind` (`src/parse/verbless.ts`) reads such a body as subject + predicate, so `zazozon guzemel ar.` and `zazozon gadamul guzemel er.` parse as first sentences and `shortReplyNoSentence` (`src/parse/enforce-structure.ts:937`) no longer fires on them, and in `zazozon vowurol al blohahal. zalazun guzemel ar.` the hook resolves to the house, with no `unused hookJob:resume`. Realizer: drop the `resumes` entry of `PLACEMENT_FALLBACKS` (`src/realize/body-order.ts:91`), so the hook is written after the predicate. Row `hookJob.resume` (`src/grammar/hooks/in-clause.ts:135`): replace the comment at 141-143, add `zazozon guzemel ar.` as an accept witness and the two-sentence example as a teach witness, cited on the new sentence; `zazozon ar guzemel.` stays accepted (an `/h/` word may sit anywhere), with a `same` pair if `engine-diff` shows the two readings match. If another short reply ending in a point-back hook still leaves `unused hookJob:resume`, log a follow-up (`docs/meta/procedures/backlog.md#follow-ups`).
5. **A cite's inside** (decision 4). A cite's inside must be Ageben: words that parse, or one bare spelling of a well-formed root or word shape (`phonotactics.md`), in the lexicon or not, as a mention spells a word (`glegol z[odoze] gamezem.`, `y[odoze].`, `y@[azozon alazun].` stay accepted). Wording that is not is kept as written only with the editorial `#` (`zazozon d[abezum#] vezuyol.`, `zazozon d[abez#] vezuyol.` stay accepted). A malformed close mark is refused, with `#` or without. Add a rejection row (or two, one per message) beside `closedSpanBracket` and `closeMarkOrder` in `src/grammar/spans/core.ts`, enforced where the cite's inside is now kept as unread wording (`enforceSpanClosers`, `src/parse/enforce.ts:106`, and the reading of a cite's inside; find it from `quoteParse`, `src/interpret/read-terms.ts`), with the advice: mark faulty wording `#`, or quote a foreign word in `<…>`. Reject witnesses: `zazozon d[abezum##] vezuyol.`, `zazozon d[abezum#|#] vezuyol.`, `zazozon d[abe|zum] vezuyol.`, and one cite whose unmarked inside is no Ageben (a spelling with a letter Ageben lacks, such as `zazozon d[tree] vezuyol.`); accept witness `zazozon d[tree#] vezuyol.` (each checked with `parse.mjs` before it is written down). The comment at `src/grammar/spans/core.ts:218` (`y[Wow].` reads `y-CITE["wow"]`) changes with the rule, and any test that feeds an unmarked cite no Ageben (`src/interpret/*.test.ts`, the users of `quoteParse`) moves to `#` or `<…>`. Pages: on `docs/grammar/beginner/spans.md` (the `#y-spans` summary at 219 and its prose, "As everywhere on this page, the words in a cite `[…]` are read as Ageben"), one sentence that a cite's words must be Ageben, unless `#` marks them as cut off or faulty; on `docs/grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all`, one sentence that `#` is how faulty wording goes into a cite, and that a doubled or stray mark is refused. Each newly rejected spelling goes in `docs/meta/unassigned-reserved.md`, and `docs/meta/design-decisions.md` gains the rejected alternative (any wording in a cite) with its reason: unmarked faulty wording would leave `#` saying nothing.
6. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `docs/grammar/beginner/clause.md`, `docs/grammar/intermediate/of-relations.md`, `docs/grammar/beginner/spans.md`, `docs/grammar/advanced/span-nesting.md`, `docs/grammar/intermediate/in-clause-hooks.md`, `docs/grammar/intermediate/fill-ask-jobs.md` (only if a line says otherwise), `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `src/grammar/clause/core.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/spans/core.ts`, `src/grammar/hooks/in-clause.ts`, `src/parse/verbless.ts`, `src/parse/enforce.ts`, `src/realize/body-order.ts`, `src/interpret/read-terms.ts` and its tests.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `node scripts/parse.mjs` reads `zazozon guzemel ar.` as subject, predicate and hook, and `zazozon vowurol al blohahal. zalazun guzemel ar.` with the hook on the house (no `unused hookJob:resume` from `node scripts/reading.mjs`)
- `node scripts/parse.mjs --rejections` refuses `zazozon d[abezum##] vezuyol.`, `zazozon d[abe|zum] vezuyol.` and an unmarked cite no Ageben, and accepts `zazozon d[abezum#] vezuyol.` and `glegol z[odoze] gamezem.`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
