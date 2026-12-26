---
{
  "epic": null,
  "after": [
    "prose-in-step-judge-advanced"
  ],
  "related": [
    "prose-in-step-summary-verdicts"
  ],
  "effort": "xhigh",
  "model": "opus",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
**Why `xhigh`:** each exception is held by a new row field or marked noise, and a wrong noise verdict or a field that misstates a rule passes every check unseen.

**Design authority:** the grammar pages under `docs/grammar/`, each exception's owning section; how a row holds a rule is `docs/meta/grammar-tables.md`'s.

## Problem

`npm run grammar-exceptions` lists the exceptions the grammar rows hold: partner and template exceptions, scope order other than text order, pair exceptions, the join grid's fixed phrases (the generated page is `docs/meta/grammar-exceptions.md`). Prose is no longer the authority on the grammar, but many exceptions are still stated only in prose. Some are worded as an exception (*the one exception*, *except*, *unless*, *other than*, *only when*), and some sit inside a table cell. Any of these that no row holds is missing from the list. The `RuleException` field on word rules (`src/grammar/types.ts`) has no rows at all.

## Goals

Every exception a grammar page teaches to a rule, whether the rule is on the same page or another, is held by a row field, so the generated list shows the grammar's exceptions in full, and an exception a page rewords away fails the row check.

## Scope

This story runs after the prose-in-step epic has judged every agent summary sentence (`prose-in-step.md#summary-verdicts`). Those judging stories already give a row to each summary sentence that states a rule an existing field can hold, exceptions included. This story starts from what they leave, and does not survey the pages afresh.

- **Pending exceptions.** Among the `pending` summary verdicts in the grammar files, take each one that states an exception to a rule and is pending because no field can state it yet. Each one needs a new field, or a new use of an existing field such as `WordRule.exceptions` (`RuleException`, which has no rows yet). The field then needs a kind in `KINDS` in `scripts/grammar-exceptions.ts`. A pending verdict whose engine disagrees with the page stays pending: that is a design question, not part of this story.
- **Exceptions outside summaries.** Go through the form-trigger report from `prose-in-step-summary-verdicts` (prose sentences on judged pages with a backticked form and a word of order or requirement, and no verdict), and also any sentence worded as an exception (*except*, *unless*, *other than*, *the one exception*). For each that states an exception to a rule, give it a row field the same way, or a `noise` verdict when it states no rule. The *everything except* reading of `universals-domains.md` is a reading, not an exception. An editor's `<!-- Exception to … -->` comment is about house style, not grammar.
- **Rows.** Each new row field has a cite quoting the sentence that states it, and the witnesses its status needs. Under the teaching-witness rule (`prose-in-step.md#teaching-witnesses`), it also needs a teaching witness shown in that section.
- **Fixed phrases.** The `idiom` cells of `JOIN_ARITY` (`src/grammar/joins/arity.ts`) cite no section, so the list prints them with no link. Give each cell the anchor of the section that teaches it.

## Definition of Done

- Each `pending` summary verdict that states an exception no field could hold is now held by a row field and shows in `npm run grammar-exceptions`, or is still pending because the engine disagrees with the page. The final phase report lists each one with its outcome.
- Each new field, or new use of an existing field, has a kind in `KINDS` (`scripts/grammar-exceptions.ts`), so its rows show in the generated list.
- Each exception found outside the summaries is held by a row field with a cite quoting its sentence and shows in `npm run grammar-exceptions`, or has a `noise` verdict. The final phase report lists each one with its outcome.
- Each `idiom` cell of `JOIN_ARITY` names the section that teaches it, and the generated list links it.
- Where a page states an exception the engine does not enforce or read, the story changes no reading on its own: the row follows the engine (`grammar-tables.md#rows`), and the mismatch is raised as a decision for the user.
- `npm run grammar-exceptions -- --write` has been run, and `npm run grammar-rows -- --check` and the build pass.
- `npm run engine-diff -- --diff` shows no change in what the parser, reader, solver or realizer gives, except where an item above names one.
