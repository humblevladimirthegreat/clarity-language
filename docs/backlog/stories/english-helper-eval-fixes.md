---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "tooling",
  "audit": "review"
}
---
Make the English-helper eval score a draft the reading step refuses as a no-parse, and bring the procedure page's stored `--only` sample up to today's line numbers.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`agent-summaries.md` P3): "`scripts/english-helper-eval.ts` `evaluate()` stores a draft the checker throws on (the bare `zazozon` on `roles.md:448`) as an unscored error row; it should count as a no-parse."
- 2026-12-07 (`agent-summaries.md` P3): "`docs/meta/procedures/english-helper.md` line 122, the 2026-12-01 `--only` list still has the old line numbers; every item has moved."

**State at the refill (2026-12-08):** the parse check is not what throws: `verifyDraft` (`src/english-helper/verify.ts` line 177) catches its own errors, and `zazozon` parses (`node scripts/parse.mjs --check-lexicon 'zazozon'` glosses it). The stored row's error is the reading's *a body with no verb and no subject + predicate is a short reply, and a short reply needs a sentence before it to answer …* (from `src/grammar/fill-ask.ts`), thrown by the back-translation step: `promptForPassage([reply.ageben], …)` at `scripts/english-helper-eval.ts` line 418, inside `evaluate()` (line 338), whose one `catch` (line 429) stores any error as `row.error`, and error rows are left out of the score. On the page, line 122's list (`clause-sequence.md:62` … `restrictors.md:242`) has the lines of commit `a89957596` (the closed-forms phase 3, which wrote it); line 124 gives today's lines for the first 20 items only. Line 122 also cites the run's commit as `8377d21`, which this repository does not know; `a89957596` (*order rule*) is the one the sentence describes.

**The change.**

1. `scripts/english-helper-eval.ts` `evaluate()`: run the back-translation prompt build (line 418) in its own `try`; when it throws, the draft has no reading, so set `row.parses = false`, `row.outcome = "no-parse"`, keep the message in a new optional `Row` field (`readError`), and return the row, as the parse-failure branch (line 406) does. Errors from the model calls and the verdict check stay error rows. Where the report lists no-parse drafts, show `readError` beside the draft. So that a test can reach it without model calls, move the decision into a small exported function (for instance `readsOrNoParse(draft, tables, ctx)` in `src/english-helper/verify.ts`, returning the prompt or the message) and add a case to `src/english-helper/verify.test.ts` with `zazozon` (refused) and `zazozon geyel.` (read).
2. `docs/meta/procedures/english-helper.md` lines 122 and 124: for each of the 40 items, read its line at `a89957596` (`git show a89957596:docs/grammar/<band>/<page>`), find the same English on today's page, and write one list of all 40 at today's lines in line 122, saying the lines are as of the commit that edits them; cut line 124's partial list and keep its sentence that the 2026-12-07 batches used the first 20. Replace `8377d21` with `a89957596`. Check the list with `npm run english-helper-eval -- --dry --only <the list>`, which fails on a line with no item (`--only: no item at …`).

**Files:** `scripts/english-helper-eval.ts`, `src/english-helper/verify.ts`, `src/english-helper/verify.test.ts`, `docs/meta/procedures/english-helper.md`.

**Definition of Done:** `npm test -- src/english-helper/verify.test.ts` passes with the new case; `npm run english-helper-eval -- --dry --only <the 40 items>` lists 40 items with no `no item at` error and costs nothing; `npm run verify -- --changed` passes. Not cloud: step 2 reads commit `a89957596`, which a shallow clone lacks.
