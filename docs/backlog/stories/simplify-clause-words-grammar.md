---
{
  "status": "todo",
  "epic": "simplify-clause-words.md",
  "priority": null,
  "after": [
    "simplify-clause-words-glosses"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The cluster's grammar decisions, `simplify-clause-words.md#grammar`, carried out as the user settles the epic's **Open decisions**. (1) Pointer skip lists (S9): on `role-parts.md#content-of-the-event`, write the reading the user chose. The recommended one says what each quality pointer reads, positively, and adds no layer trait. (2) Hostless `gorem`: if accepted, the parser rule and its row (`src/grammar/predication/core.ts`, `src/parse/enforce-word.ts`) with `label-reach.md#identity-endings` and `predication.md#identity`, and the `unassigned-reserved.md` entry moved from open to assigned; if rejected, the reason goes on label-reach next to `gorel` and in `design-decisions.md`. (3) Conversation bid (S5): the framing the user chose on conversation-length. The recommended one is a cross-link noting the shared `x` + vowel shape, with no merge. Batch every `design-decisions.md` and `unassigned-reserved.md` edit into one unit.

Pages: `intermediate/role-parts.md`, `intermediate/label-reach.md`, `beginner/predication.md`, `intermediate/conversation-length.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, and the identity rows and parser file named above.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run build` clean; `npm test` for any parser file changed; a newly accepted form parses with its reading and has a grammar row with its classification key.
