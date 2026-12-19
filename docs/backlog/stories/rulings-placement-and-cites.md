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
2. **The usual place of an `/h/` aside.** (a) After the verb, as the page shows every aside; (b) before the verb, as the adverbs, named on `spans.md#asides-th`. **Recommended:** (a), low: an aside is a side comment, and the page shows every aside trailing the clause. The ruling's ledger line (`spanSlot.aside`) is flagged for the user's audit, which may settle this first.
3. **A point-back hook with no verb.** (a) The page holds: the parser reads `zazozon guzemel ar.` as subject, predicate and hook (no short reply), and the realizer writes the hook after the predicate; (b) the page changes to put the hook before the predicate, as the parser and realizer already do. **Recommended:** (b), low: it needs no parser change and keeps the hook in the place a verb's hook takes, so a learner learns one place.
4. **A cite's inside.** (a) It must parse; (b) any wording, but the cite's own close marks must be well formed (`##`, `#|#` and a bare `|` refused); (c) as now. **Recommended:** (b), medium: a cite quotes what someone said, which may be broken Ageben, while its marks are the speaker's own syntax.

**The change.** Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **Hosted relations** (decision 1). One clause naming right before the verb as the usual place, with one example there, on `docs/grammar/beginner/clause.md#extra-nouns` (rows at lines 456-472; the adverb sentence at 293) and `docs/grammar/intermediate/of-relations.md#of-relations` (lines 29, 53-54, 133); each example as a teaching witness on its row: `overlay.ewem.h` (`src/grammar/clause/core.ts:282`, `preferSlot` at 291) and `overlay.obom.h` (`src/grammar/relations/of-and-locative.ts:47`, 52). Under (b), `preferSlot: "detailsAfter"` on those rows and on `overlay.locative.h` (`of-and-locative.ts:81`, 89), and `docs/grammar/intermediate/locative-relations.md:151` changes to match.
3. **Aside** (decision 2). Under (a), one clause on `docs/grammar/beginner/spans.md#asides-th` (line 269) naming after the verb as the usual place; `spanSlot.aside` (`src/grammar/spans/core.ts:239`, `detailsAfter` at 260) cites it. Under (b), the slot moves and the page says so.
4. **Point-back hook** (decision 3). Under (b), reword `docs/grammar/intermediate/in-clause-hooks.md#hook-resume` (line 290) to put the hook before the predicate in a sentence with no verb, with `zazozon ar guzemel.` as its example, and cite it on `hookJob.resume` (`src/grammar/hooks/in-clause.ts:135`); the realizer (`src/realize/body-order.ts:83`, 91) stays. Under (a), the parser reads the verbless sentence with a trailing hook, and `PLACEMENT_FALLBACKS` moves the hook after the predicate.
5. **Cite marks** (decision 4). A rejection row for a malformed close mark inside a cite, read where the cite's inside is kept as unread wording (find the site with `grep -rn CITE src/parse/boundaries.ts src/grammar/spans/core.ts`), with reject witnesses `zazozon d[abezum##] vezuyol.`, `d[abezum#|#]` and `d[abe|zum]`; one sentence on `docs/grammar/beginner/spans.md` (line 219) and `docs/grammar/advanced/span-nesting.md` saying a cite's words may be any wording but its marks must be well formed.
6. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `docs/grammar/beginner/clause.md`, `docs/grammar/intermediate/of-relations.md`, `docs/grammar/intermediate/locative-relations.md` (only under 1(b)), `docs/grammar/beginner/spans.md`, `docs/grammar/advanced/span-nesting.md`, `docs/grammar/intermediate/in-clause-hooks.md`, `src/grammar/clause/core.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/spans/core.ts`, `src/grammar/hooks/in-clause.ts`, `src/realize/body-order.ts` (only under 3(a)), `src/parse/boundaries.ts`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
