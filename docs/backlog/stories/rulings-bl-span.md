---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language"
  ]
}
---
Accept a span as a `bl-` word's body, as a plain `/b/` takes one. From the idea `bl-span-body.md` (2026-12-08), which the user settled as a direction on 2026-12-08: no cost has been stated for banning the form, so it is allowed.

**Design authority:** `clause.md` (extra nouns), `spans.md`, `predication.md#identity`; `src/parse/mark-context.ts` (`hostedType`), `src/parse/tokens.ts` (`WritingSpanB`), `src/parse/enforce-word.ts` (`enforceLocks`), `src/grammar/clause/core.ts` (`blNoHost`, `blAfterRole`, `blListItem`).

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Problem

`zanaxageran gorel bl<loans>.`, `zanaxageran hewem bl<loans>.` and `zazozon gorel bl@<Sam>.` all fail with `blNoHost` (*a bl- word … needs one there*), though a `/ɡ/` or `/h/` host stands right before each. `hostedType` retypes only a `B` or `JoinB` token as hosted. A span after `bl-` is tokenized as `WritingSpanB`, so it is never attached, and `enforceLocks` throws. A plain `/b/` takes a span (`zazozon vowurol b@<Sam>.` parses, and `spans.md` lists a foreign-name `/b/`), so the same span as a second label comes naturally.

## Ruling

`rule-covers` (settling rule 6), by the user's direction: `hostedType` takes `WritingSpanB`. `gorel bl@<Sam>` names a second label, here a foreign name, and `bl<…>` cites one. The idea's two open questions, with no recommendation, are the owner's by the audited-runs rules: which sections teach it and which examples carry it (`band` or `new-form`), and whether a mention span (`<…>`) and a foreign-name span (`@<…>`) read alike after `bl-` (`meaning`, settling rule 2). Nothing is newly rejected, so no example breaks (`node scripts/find.mjs --seq 'role=g|h' 'raw=bl' --count`: 0).

## Definition of Done

- The idea's three sentences are `accept` witnesses of the row that teaches a span after `bl-`, and each parses with the span as the `bl-` word's body.
- The owning sections teach it with an example each, and say how a mention span and a foreign-name span read after `bl-`.
- The reader places the span body, and `npm run round-trip -- --check` passes on the new examples.
- Each ruling is a line of `src/grammar/agent-rulings.tsv`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
