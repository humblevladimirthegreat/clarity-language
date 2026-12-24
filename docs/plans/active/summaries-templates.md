# Handoff: summaries-templates

**Status:** IN PROGRESS, 2026-12-24, phase 1 ended.

**Landable cut:** C1: D2 holds through it.

## Work map

- D1 (one renderer over a row's fields, tags on its fragments): C1 built five templates; C2 adds the fields still without one (positions, partners, a count that fits a row, reach, family) and checks the output with `npm run lint:agent-summaries -- --forms`. Open.
- D2 (a row says template or owned text): C1, holds.
- D3 (each accepted sentence rendered by the template, its owned text gone): C3 marks them, C5 deletes. Open.
- D4 (`--summaries` lists each rule only owned text states, by row and field lacking): C2, open.
- D5 (`--summaries` counts per page and band by source): the template count is printed (C1). C2 confirms it on a page with a template sentence. Open.
- D6 (the review park answered): C4, open.
- D7 (follow-on stories, and the dry-run count in the epic's Stories section): C5, open. One pass covers every family (**Decisions settled** 1), so none is left for a follow-on story; the section gets the count and says so.
- D8 (`grammar-tables.md#rows` states the templates): C1 wrote the table; C2 brings it in line with the templates it adds or drops. Open.
- D9 (`engine-diff -- --diff` at zero, `npm run build`): C5, open.
- D10 (`verify -- --since origin/main`): C5, open.

- C1 (D2): landable.
- C2 (D1, D4, D5, D8): landable.
- C3 (D3): landable. The owned text still renders until C5.
- C4 (D6): not landable (it only waits for the user's review).
- C5 (D3, D7, D9, D10): landable.

## Done items that hold

- D2: phase 1, `src/grammar/summary-templates.test.ts` (*a section with a template's sentence*).

## Closed files

- `src/grammar/summary-text.ts`
- `src/grammar/summary-homes.ts`
- `src/grammar/check.ts`
- `src/lint/grammar-literals.ts`

## Clusters left

1. C2 (D1, D4, D5, D8): `src/grammar/summary-templates.ts` and its test, `src/grammar/types.ts` (`TEMPLATE_KINDS`, `TemplateText`), `scripts/grammar-rows.ts` (`runSummaries`), `scripts/lib/grammar-rows-own-text.ts`, `docs/meta/grammar-tables.md` (`#rows`, `#owned-text`).
2. C3 (D3): the rows a template carries, across the files under `src/grammar/`; start with the `hostedJob` sentences in `src/grammar/knowing/core.ts` (**Facts**). Then the coverage report, `npm run grammar-rows -- --homes` (`tmp/out/summary-homes.md`).
3. C4 (D6): park with the story's one decision, (a) accept the report or (b) the sentences that keep their owned text. Say how many sentences the templates carry of the 2,142.
4. C5 (D3, D7, D9, D10): the accepted owned text deleted, the stamps confirmed, `docs/backlog/epics/summaries-from-rows.md` (Stories section), the landing.

## Open files

- `src/grammar/summary-templates.ts`: two faults found by running it over the real rows, neither covered by a test.
  - `count` (in `TEMPLATES`) fills no row: every count in the files has a key, a condition, a minimum or another slot. Widen it to counts the rows hold, or drop it from `TEMPLATE_KINDS` and the page's table.
  - `members`: `needs` passes 169 rows whose words have no English (`join.series`, `joinSeries.and`, …), and `says` then throws, so the row check misses what the render stops on. `needs` sees no inventory.
- `src/grammar/types.ts`: `TEMPLATE_KINDS`, when a template is added or dropped.
- `scripts/grammar-rows.ts`: `runSummaries`, the missing-field list.
- `docs/meta/grammar-tables.md`: the table of templates under `#rows`.

## Facts

- **The form.** `agentText` takes `{ anchor, template, name? }` (`TemplateText`); an order list names it by the row's id, as the row's own text. `templateProblem(kind, row)` gives the missing field or undefined, and `check.ts` reports it. `templateText(kind, { row, file, inventory })` writes the sentence. `templateSay(files, inventory)` is the writer that `pageSentences`, `renderedSummaries` and `homePairs` take; `scripts/grammar-rows.ts` builds it once in `sayTemplate()`.
- **Waiting for the review.** A row's own sentence takes `home`, the name of the sentence that is to replace it (a template entry's row id, or `near ROW`). It still renders, the replacement stays out of the order list, and `--homes` lists the pair under `row`.
- **Run over the real rows, 2026-12-24** (`tmp/scratch/real-run.ts`, not kept): rows each template fills: `hosted` 53, `endings` 23, `letters` 67, `members` 135, `count` 0. That counts rows with the fields, not owned sentences a template matches. No page has a template sentence yet.
- **The first sentences to mark.** `hostedJob` (`src/grammar/knowing/core.ts`) owns about 20 sentences on what goes in `/b/` after another row's word, and that row's `hosted` states the rule, so the template entry goes on that row:
  - Same rule, by reading the two side by side: `mirative.md#mirative` (`overlay.mirative.stance`), `notional.md#notional-as-if-framing` (`overlay.notional.stance`), `knowing.md#may` (`overlay.may.stance`; two rows have that id's words), `residue-and-former.md#former-climate` (`overlay.residue.adverb` and `overlay.former.adverb`, two sentences for one), `can-and-cant.md#ability-fallback` (`overlay.ability.adverb`), `already-still-yet.md#stage-of-change` (`overlay.phasal.adverb` and `.stance`; the template lists every ending, nine words for `/h/` alone).
  - Loses the advice after the rule (*to say when → a time hinge …*): `dependents.md#hinges`, `dependents.md#so-that`, `because-and-iff.md#choosing-a-hinge`, `for-a-sake.md#whose-stake`, `permission-consent.md#permission`.
  - Not carried: attitudes, a number on `/th/`, speech manner, `howam` and a holder on MAY, whose jobs sit on `sentence.hUnitRule.H` or a holder row by kind of word (`when`).
- **The dry-run count**, before the templates existed. Rows own 2,142 sentences in 68 files.
  - By words: 84 hold only forms and content words a field of the owner's own row gives, at most 4 in one family. It counts hand-written strings (`summary`, `message`, `advice`) as fields. It read only the owner's row, so it missed the `hostedJob` sentences, whose field is on another row.
  - By hand: of 60 drawn at random, about 7 say what a template could render, on one reader's generous judgment, so roughly 5% to 22%.
  - The epic's section takes the count of sentences C3 marks, not these estimates.
- What most other sentences hold, and no field does: a reading, an example with its English, a contrast, or advice.
- Fragment tags: an ending is tagged `{data-form=parser.WORD_ENDING_CONSTRUCTIONS.<job>}`; a whole word and a letter in slashes take none on the pages.
- `summary-templates.ts` is on `EXEMPT` in `src/lint/grammar-literals.ts`, the list of code modules in `src/grammar/`.
- A row's owned text is in its section stamp and a template's sentence is not (its fields are), so deleting owned text makes stamps stale: `npm run grammar-rows -- --render` names them, then `--confirm`.
- Approach check: at preflight, a story per family: kept as one pass over every family, **Decisions settled** 1.

## Decisions settled

1. **One pass over every family, not first families and a story for each one left** (autonomous, *general fix or case by case*, chosen before any work started). No family carries most of the sentences, so a story per family would be about 60 stories of a few sentences each or none. The review park states the yield.
2. **A template entry sits on the row whose field states the rule**, not on the row that owned the sentence (autonomous, *code shape*), so the sentence follows the field it is written from.
