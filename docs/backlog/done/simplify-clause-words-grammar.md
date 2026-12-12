---
{
  "epic": "simplify-clause-words.md",
  "after": [
    "simplify-clause-words-glosses"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
The cluster's grammar decisions, `simplify-clause-words.md#grammar`, as the epic's **Decisions** settle them. (1) Pointer skip lists (S9): `role-parts.md#content-of-the-event` says what each quality pointer reads, positively (`h`: the event's manner, state, reason or extent words on `/h/`; `th`: sake words, feeling roots and causation hinges), drops both skip lists, and adds no layer trait; the `g` pointer's fallback and the no-`a` rule on `g` / `w` pointers stay as exceptions. (2) Hostless `gorem`: after a noun it reads *basically the same one already mentioned*, the open twin of `gorel`'s anaphoric reading. First check what a hostless `gorel` does with no earlier noun of that kind in play, and give `gorem` the same there. Then the parser rule and its row with its classification key (`src/grammar/predication/core.ts`, `src/parse/enforce-word.ts`), `label-reach.md#identity-endings` and `predication.md#identity`, and the `unassigned-reserved.md` entry moved from open to assigned. (3) Conversation bid (S5): conversation-length gains a one-line cross-link to ability noting the shared `x` + vowel shape; the two constructions stay separate. Make every `design-decisions.md` and `unassigned-reserved.md` edit in one commit, at the story's end.

Pages: `intermediate/role-parts.md`, `intermediate/label-reach.md`, `beginner/predication.md`, `intermediate/conversation-length.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, and the identity rows and parser file named above.

## Definition of Done

- `role-parts.md#content-of-the-event` says what each quality pointer reads, positively (`h`: the event's manner, state, reason or extent words on `/h/`; `th`: sake words, feeling roots and causation hinges), with no skip list and no new layer trait; the `g` pointer's fallback and the no-`a` rule on `g` / `w` pointers stay as exceptions.
- What a hostless `gorel` does with no earlier noun of that kind in play is checked first, and a hostless `gorem` after a noun reads *basically the same one already mentioned*, the same there.
- The hostless `gorem` parses with its reading, through the parser rule and its row with its classification key (`src/grammar/predication/core.ts`, `src/parse/enforce-word.ts`).
- `label-reach.md#identity-endings` and `predication.md#identity` teach hostless `gorem`, and its `unassigned-reserved.md` entry moves from open to assigned.
- Conversation-length has a one-line cross-link to ability noting the shared `x` + vowel shape; the two constructions stay separate.
- `npm test` passes for any parser file changed.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.

## Open decisions

1. **A unit names the batching.** The body says *Batch every `design-decisions.md` and `unassigned-reserved.md` edit into one unit*; the phase-owner runner has no units.
   - (a) *Make every `design-decisions.md` and `unassigned-reserved.md` edit in one commit, at the story's end.*
   - (b) Drop the sentence.

   **Recommendation:** (a) (high). It keeps the batching the story asks for, in today's words.

   **User decision:** (a), accepting the recommendation.
