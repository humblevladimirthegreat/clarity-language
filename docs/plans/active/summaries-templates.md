# Handoff: summaries-templates

**Status:** IN PROGRESS, 2026-12-24, phase 2 ended.

**Landable cut:** C2: D1, D2, D4, D5 and D8 hold through it, D1 but for the forms check on a rendered sentence (C3).

## Work map

- D1 (one renderer over a row's fields, tags on its fragments): C2 wrote it. Its output is still to be checked with `npm run lint:agent-summaries -- --forms`, which reads the pages, so C5 runs it once a template's sentence renders. Holds but for that.
- D2 (a row says template or owned text): C1, holds.
- D3 (each accepted sentence rendered by the template, its owned text gone): C3 marks them, C5 deletes. Open.
- D4 (`--summaries` lists each rule only owned text states, by row and field lacking): C2, holds.
- D5 (`--summaries` counts per page and band by source): C2, holds. The template count is 0 until C5.
- D6 (the review park answered): C4, open.
- D7 (follow-on stories, and the dry-run count in the epic's Stories section): C5, open. One pass covers every family (**Decisions settled** 1), so none is left for a follow-on story; the section gets the count and says so.
- D8 (`grammar-tables.md#rows` states the templates): C2, holds.
- D9 (`engine-diff -- --diff` at zero, `npm run build`): C5, open.
- D10 (`verify -- --since origin/main`): C5, open.

- C1 (D2): landable.
- C2 (D1, D4, D5, D8): landable.
- C3 (D3): landable. The owned text still renders until C5.
- C4 (D6): not landable (it only waits for the user's review).
- C5 (D3, D7, D9, D10): landable.

## Done items that hold

- D2: phase 1, `src/grammar/summary-templates.test.ts` (*a section with a template's sentence*).
- D4: phase 2, `npm run grammar-rows -- --summaries` prints *126 rule(s) only owned text states* and opens its list with them.
- D5: phase 2, the same command's lines per page and band.
- D8: phase 2, the table of templates and the paragraph under it.

## Closed files

- `src/grammar/summary-templates.ts` and its test
- `src/grammar/summary-text.ts`
- `src/grammar/summary-homes.ts`
- `src/grammar/types.ts`
- `src/grammar/check.ts`
- `src/lint/grammar-literals.ts`
- `scripts/grammar-rows.ts`
- `scripts/lib/grammar-rows-own-text.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

1. C3 (D3): mark the sentences of the list under **Facts**, each with a `home`, and add the template entry it names. Files, all under `src/grammar/`: `knowing/core.ts`, `knowing/may.ts`, `residue/contrary.ts`, `residue/core.ts`, `residue/phase.ts`, `intention/core.ts`, `intention/ability.ts`, `roles/parts.ts`, `joins/verbs.ts`, `joins/clauses.ts`, `joins/universals.ts`, `speech/more-turns.ts`, `hooks/discourse.ts`. Then `npm run grammar-rows -- --homes` (`tmp/out/summary-homes.md`), and read each pair in it before the commit.
2. C4 (D6): park with the story's one decision, (a) accept the report or (b) the sentences that keep their owned text. Say how many sentences the templates carry of the 2,142, and that each loses its English examples in brackets (*five dogs*, *Alazun*).
3. C5 (D1, D3, D7, D9, D10): the accepted owned text deleted, the order lists naming the template sentences, `lint:agent-summaries -- --forms`, the stamps confirmed, `docs/backlog/epics/summaries-from-rows.md` (Stories section), the landing.

## Open files

None.

## Facts

- **The form.** `agentText` takes `{ anchor, template, name? }`; an order list names it by the row's id, as the row's own text. The kinds are `hosted`, `endings`, `letters`, `members`, `slots`, `partner`, `at`, `count`, `reach`.
- **Waiting for the review.** A row's own sentence takes `home`, the name of the sentence that is to replace it (a template entry's name, or `near ROW`), or a list of two names where it says the rule of two rows. The name is as an order list writes it: `ROW`, `#NAME` where the entry has a `name`, ` (FILE)` where another file than the order list's holds the row. The replacement stays out of the order list. A row that owns a sentence in the section already needs a `name` on its template entry. `--homes` lists the pair.
- **The sentences to mark**, chosen by reading the 695 owned sentences of at most 110 characters, and every one of at most 260 whose words overlap a template's in its section. `OWNER at ANCHOR ← TEMPLATE of ROW`:
  - `hostedJob` at `mirative.md#mirative` ← `hosted` of `overlay.mirative.stance`
  - `hostedJob` at `notional.md#notional-as-if-framing` ← `hosted` of `overlay.notional.stance`
  - `hostedJob` at `knowing.md#may` ← `hosted` of `overlay.may.stance` (the first of the two rows with that id, whose words are all three endings)
  - `hostedJob` at `try.md#trying` ← `hosted` of `overlay.attempt.adverb`
  - `hostedJob` at `can-and-cant.md#ability-fallback` ← `hosted` of `overlay.ability.adverb`
  - `hostedJob` at `residue-and-former.md#former-climate` ← both `hosted` of `overlay.residue.adverb` and of `overlay.former.adverb`
  - `hostedJob` at `already-still-yet.md#stage-of-change` ← both `hosted` of `overlay.phasal.adverb` and of `overlay.phasal.stance`; the first has more words than a sentence lists (`MAX_FORMS`, 8), so it needs one of the narrower rows or stays owned
  - `overlay.plan.stance#whole-sentence-scope` at `intention.md#plan` ← `reach` of its own row
  - `pointerOtherState` at `role-parts.md#content-of-the-event` ← both `slots` of its own row and of `pointerOtherExtent`
  - `stackedJoinResume#goes-only-on` at `joins.md#unspecified-member-r-phrase` ← `slots` of its own row
  - `sequenceSeries` at `list-verbs.md#list-verbs` ← `slots` of its own row: the owned text lists the series that exist, the template the ones that don't
  - `turnWordModifier` at `more-turn-words.md#describe-turn-word` ← `partner` of its own row
  - `liveWithMemory` at `knowing.md#live-vs-memory` ← `partner` of its own row
  - `pluralKindAfterUniversal` at `universals-domains.md#universals-domains-generics` ← `partner` of its own row
  - `discourseHookCall` at `discourse-hooks.md#discourse` ← `at` of its own row
  - `hookBeforeJoin` at `hooks.md#including-am-al` ← `at` of its own row
  - `odaSlot` at `can-and-cant.md#ability-fallback` ← `letters` of its own row
  - `odaEnding` at `can-and-cant.md#ability-fallback` ← `endings` of its own row
- **The forms check, not yet run on any template sentence.** The build fails a summary that names a backticked form its section does not hold (`npm run lint:agent-summaries -- --forms`), and a template names every ending of the row's word (`themem`, `themel` or `themer`) or every join vowel, where the owned text names the one the section teaches. A waiting sentence does not render, so the check passes until C5. C3 tests each pair first: put its entry in the order list, run `grammar-rows -- --render --write` and the check, then take it back out. A pair that fails stays owned, or its entry goes on a narrower row.
- **Left owned on purpose**, since the template would drop part of the rule: `reserved.tieDegree` and `tagPlural` (the reason), `hookResumeNoun` (the phrase on its left), the hinge and sake sentences of `hostedJob` with advice after the rule, and the attitude, speech manner and number-stance ones, whose rows the template cannot fill.
- **Misstatements found by reading the output.** No check catches one, so read each sentence. The templates refuse a rule whose slots leave out the word it is of (`letters` said *never under `/h/`* of a say word's plural), a required partner on a row that rejects nothing (*may have*), the position `hosted`, and the order of a remark or a ground, which commute.
- **The dry-run count**, before the templates existed. Rows own 2,142 sentences in 68 files. By words, 84 hold only forms and content words a field of the owner's own row gives, at most 4 in one family; by hand, about 7 of 60 drawn at random. The epic's section takes the count of sentences C3 marks, not these estimates.
- What most other sentences hold, and no field does: a reading, an example with its English, a contrast, or advice.
- A row's owned text is in its section stamp and a template's sentence is not (its fields are), so deleting owned text makes stamps stale: `npm run grammar-rows -- --render` names them, then `--confirm`.
- Approach check: at preflight, a story per family: kept as one pass over every family, **Decisions settled** 1.

## Decisions settled

1. **One pass over every family, not first families and a story for each one left** (autonomous, *general fix or case by case*, chosen before any work started). No family carries most of the sentences, so a story per family would be about 60 stories of a few sentences each or none. The review park states the yield.
2. **A template entry sits on the row whose field states the rule**, not on the row that owned the sentence (autonomous, *code shape*), so the sentence follows the field it is written from.
3. **A template refuses a row rather than write a sentence that may be false of it** (autonomous, *code shape*): a slot field with no words, a `predicate`, or a rule whose word no field names is a missing field, and the owned text stays.
