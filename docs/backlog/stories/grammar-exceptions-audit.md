---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
**Design authority:** the grammar pages under `docs/grammar/`, each exception's owning section; how a row holds a rule is `docs/meta/grammar-tables.md`'s.

## Problem

`npm run grammar-exceptions` lists the exceptions the grammar rows hold: partner and template exceptions, scope order other than text order, pair exceptions, the join grid's fixed phrases (the generated page is `docs/meta/grammar-exceptions.md`). Prose is no longer the authority on the grammar, but many exceptions are still stated only in prose. Some are worded as an exception (*the one exception*, *except*, *unless*, *other than*, *only when*), and some sit inside a table cell. Any of these that no row holds is missing from the list. The `RuleException` field on word rules (`src/grammar/types.ts`) has no rows at all.

## Goals

Every exception a grammar page teaches to a rule, whether the rule is on the same page or another, is held by a row field, so the generated list shows the grammar's exceptions in full, and an exception a page rewords away fails the row check.

## Scope

- **The audit.** Survey the grammar pages (the stage pages; not `say-*.md`, `claritish/` or `cheat-sheets/`, which add no forms) for sentences that state an exception to a rule. A researcher subagent can do the survey, writing its report to a file under `tmp/`. Sort each candidate into one of these:
  1. already held by a row, so it appears in the generated list;
  2. an exception an existing field can hold (`WordRule.exceptions`, `Partner.unlessEnding` / `except`, a template `except`, a member's `cases`, a family's `order`, `remark` or `operand`, a pair exception);
  3. an exception no field holds yet, which needs a new field (or a new reading of one), and then a kind in `KINDS` in `scripts/grammar-exceptions.ts`;
  4. not an exception to a rule: the *everything except* reading of `universals-domains.md`, a word used in passing, or an editor's `<!-- Exception to … -->` comment about the house style rather than the grammar.
- **Rows.** Give each candidate in 2 and 3 its row field, with a cite that quotes the sentence that states it and the witnesses its status needs.
- **Fixed phrases.** The `idiom` cells of `JOIN_ARITY` (`src/grammar/joins/arity.ts`) cite no section, so the list prints them with no link. Give each cell the anchor of the section that teaches it.

## Definition of Done

- The audit has sorted every candidate on the stage pages into one of the four outcomes, and the final phase report lists each candidate in outcomes 2 to 4 with its outcome and where it now lives.
- Each candidate in outcome 2 is held by an existing row field, with a cite quoting its sentence, and appears in `npm run grammar-exceptions`.
- Each candidate in outcome 3 is held by a new field, the field has a kind in `KINDS` (`scripts/grammar-exceptions.ts`), and it appears in `npm run grammar-exceptions`.
- Each `idiom` cell of `JOIN_ARITY` names the section that teaches it, and the generated list links it.
- Where a page states an exception the engine does not enforce or read, the story changes no reading on its own: the row follows the engine (`grammar-tables.md#rows`), and the mismatch is raised as a decision for the user.
- `npm run grammar-exceptions -- --write` has been run, and `npm run grammar-rows -- --check` and the build pass.
- `npm run engine-diff -- --diff` shows no change in what the parser, reader, solver or realizer gives, except where an item above names one.
