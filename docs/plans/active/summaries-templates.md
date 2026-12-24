# Handoff: summaries-templates

**Status:** IN PROGRESS, 2026-12-24, phase 3 ended, parked on the user's review.

**Landable cut:** C3: D1, D2, D4, D5 and D8 hold through it.

## Work map

- D1 (one renderer over a row's fields, tags on its fragments): C2 wrote it, and C3's trial render passed the forms check. Holds.
- D2 (a row says template or owned text): C1, holds.
- D3 (each accepted sentence rendered by the template, its owned text gone): C3 marked 12, C5 deletes. Open.
- D4 (`--summaries` lists each rule only owned text states, by row and field lacking): C2, holds.
- D5 (`--summaries` counts per page and band by source): C2, holds. The template count is 0 until C5.
- D6 (the review park answered): C4, open: it waits for the user.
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

- D1: phase 3, a trial render of the 12 marked sentences on their 11 pages: `npm run lint:agent-summaries -- --forms` found 0 forms missing, and `npm run lint:ageben` passed. The trial was taken back out.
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

1. C4 (D6): the user's answer to the decision below.
2. C5 (D3, D7, D9, D10): the accepted owned text deleted and the order lists naming the templates, in the files of **Open files**; the stamps confirmed; `docs/backlog/epics/summaries-from-rows.md` (the `summaries-templates` row of its Stories section, with the count); the landing.

## Open files

For each accepted sentence, C5 deletes its entry (the lines below, each with a `home`), puts the names in its `home` in its place in the order list, and leaves the template entries as they are. A sentence the user keeps loses its `home`, and its template entries go.

- `src/grammar/knowing/core.ts`: the entries at lines 125, 309, 310, 311 and 316; the order list at 616
- `src/grammar/residue/contrary.ts`: the order list at 388
- `src/grammar/residue/core.ts`: the order lists at 339 and 342
- `src/grammar/intention/core.ts`: the entry at 69; the order lists at 289 and 290
- `src/grammar/intention/ability.ts`: the entries at 264 and 284; the order list at 419
- `src/grammar/roles/parts.ts`: the entry at 279, and the `saidBy` at 295 that names it; the order list at 343
- `src/grammar/joins/verbs.ts`: the entry at 249
- `src/grammar/joins/clauses.ts`: the order list at 590
- `src/grammar/speech/more-turns.ts`: the entry at 236; the order list at 361
- `src/grammar/hooks/discourse.ts`: the entry at 614; the order list at 678

## Facts

- **C5 by script.** `tmp/scratch/accept.py` (untracked, in the run worktree) makes all of those edits for the 12 at once; the trial ran it. It asserts 12 sentences, so for an answer (b) first take the `home` off each kept sentence and change that number.
- **After the edits:** `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, then `npm run grammar-rows -- --render --write`, which wrote 11 pages in the trial, then read and confirm the 8 sections it names: `npm run grammar-rows -- --confirm can-and-cant.md#ability-fallback dated-channel.md#counting-from-now discourse-hooks.md#discourse intention.md#plan joins.md#unspecified-member-r-phrase knowing.md#live-vs-memory more-turn-words.md#describe-turn-word role-parts.md#content-of-the-event`. Last, `npm run page-readers -- --write`. The page prose doesn't change, so the 8 stamps go stale only because a row's owned text is in its stamp and a template's sentence is not.
- **The form.** `agentText` takes `{ anchor, template, name? }`. A `home` is one name or a list of two, written as an order list writes it: `ROW#NAME`, with ` (FILE)` where another file than the order list's holds the row. A `saidBy` of the same row in the section may stand beside its template entry while the owned sentence waits.
- **The count for the epic:** 12 sentences from templates (14 template entries, on 11 pages) of the 2,142 hand-written rule sentences on the rows; the 2,721 summary sentences in all include the ones from data homes and those no row states. The estimates before the templates existed were 84 of 2,142 by words, and about 7 in 60 by hand.
- **Six candidates stay hand-written,** since the template would misstate the rule or say more than the section teaches:
  - `hostedJob` at `can-and-cant.md#ability-fallback`: the template names only `hodam`, and the rule holds for `hodaxol` and the other vowels too.
  - `hostedJob` at `knowing.md#may`: it adds that a date may go there, which a later page teaches.
  - `hostedJob` at `already-still-yet.md#stage-of-change`: the `/h/` row has nine words, so one sentence would become four.
  - `sequenceSeries` at `list-verbs.md#list-verbs`: it says there is no `/x/` join word with the vowel `o` in `-n`, but `xon` is the departure mark after a name; it also drops the five words that do exist.
  - `pluralKindAfterUniversal` at `universals-domains.md#universals-domains-generics`: it adds the `ue` join, which that section does not teach.
  - `hookBeforeJoin` at `hooks.md#including-am-al`: it adds an exception for `-r`, which that section does not teach.
- **The forms check is weak on short forms:** it looks for the text anywhere in the section, so `ue` passes inside another word. Read the section for a vowel or an ending.
- What most other sentences hold, and no field does: a reading, an example with its English, a contrast, or advice.
- Approach check: at preflight, a story per family: kept as one pass over every family, **Decisions settled** 1.

## Decisions settled

1. **One pass over every family, not first families and a story for each one left** (autonomous, *general fix or case by case*, chosen before any work started). No family carries most of the sentences, so a story per family would be about 60 stories of a few sentences each or none. The review park states the yield.
2. **A template entry sits on the row whose field states the rule**, not on the row that owned the sentence (autonomous, *code shape*), so the sentence follows the field it is written from.
3. **A template refuses a row rather than write a sentence that may be false of it** (autonomous, *code shape*): a slot field with no words, a `predicate`, or a rule whose word no field names is a missing field, and the owned text stays.
4. **A sentence is offered for review only when its template says what its section teaches and no more** (autonomous, *following the grammar*: a summary [states no rule its section does not teach](../../meta/grammar-docs.md#agent-summaries)). That kept the six above hand-written.

## Decisions for the user

1. **Review of the summary sentences the templates replace.** Templates can take over 12 of the 2,142 hand-written rule sentences in the agent summaries. Agents read these summaries; learners don't. Nothing has changed on a page yet. The other sentences stay hand-written, because no row field holds what they say (a reading, an example with its English, a contrast or advice). The 12, old then new (the same list is in `tmp/out/summary-homes.md` in the run worktree):
   - `mirative.md#mirative`: "Nothing goes in `/b/` right after MIRATIVE: a noun or a name there (*five dogs*, *Alazun*) = not a sentence." becomes "Nothing goes in `/b/` right after `themem`, `themel` or `themer`: a noun, a name, an offset from now or a date there = not a sentence."
   - `notional.md#notional-as-if-framing`, `try.md#trying` and `residue-and-former.md#former-climate`: the same change, naming `theyum` / `theyur` / `theyul` (only a date goes there), `howal` / `howam` / `howar`, and `haram` and `helam` in a sentence each.
   - `joins.md#unspecified-member-r-phrase`: "`-r` goes only on a one-vowel join (`a` / `o` / `e` / `u`), not on a two-vowel join such as `ua`." becomes "There is no `/z/`, `/d/`, `/b/`, `/v/`, `/x/`, `/ɡ/`, `/h/` or `/w/` join word with the vowel `ao`, `ua`, `uo`, `ae`, `oe` or `ue` in `-r`."
   - `discourse-hooks.md#discourse`: "A hook on `-n` (`an`, `on`, `en`, `un`) has no reading there." becomes "A discourse hook in `-n` never stands at the front of a sentence, at the start of a joined clause or right after a linker."
   - `knowing.md#live-vs-memory`: "Never both on one claim." becomes "A `/th/` MEMORY channel never shares a clause with a `/th/` LIVE channel."
   - `more-turn-words.md#describe-turn-word`: "A call takes no degree word." becomes "A `/y/` word in `-n` never goes right after a `/w/` word."
   - `role-parts.md#content-of-the-event`: "No `a` pointer on `g` or `w`." becomes "There is no role pointer with the vowel `a` for the part `/ɡ/`." and the same for `/w/`.
   - `intention.md#plan`: "Whole-sentence scope: next to another whole-sentence word, the earlier covers the later." becomes "Covers its whole clause; next to another word that covers as much, the earlier covers the later."
   - `can-and-cant.md#ability-fallback`, two sentences: "Only these three letters take `oda`." becomes "Goes only under `/h/`, `/w/` or `/v/`.", and "Its ending is `-l`, `-m` or `-r`." becomes "Ends only in `-l`, `-m` or `-r`."
   - (a) Accept the report: all 12 are replaced as listed.
   - (b) Keep some: name the sentences (by section) that stay hand-written; the rest are replaced.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Each new sentence states the same rule, and it follows the row when the row changes. In a trial render, every form they name was in its section. What is lost: the English examples (*five dogs*, *Alazun*), the join sentence's word that the one-vowel joins do take `-r`, and the terms *call* and *degree word* in the call sentence. If you want to keep any, keep those two.
