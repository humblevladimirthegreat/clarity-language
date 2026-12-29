---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "root-cause",
  "audit": "auto"
}
---
Has the parse record which noun or list a hook describes, so that the reader, the gloss and the realizer stop working it out from the words before it.

**Why `xhigh`:** a hook given to the wrong noun reads as a sensible sentence about somebody else, and no check but the story's own table sees it.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `hook-host-from-the-parse.md`, *The noun a hook describes, from the parse*:

  > **Problem.**
  >
  > The parser keeps a hook as a unit of its clause and does not say which noun or list it describes. The reader and the gloss work it out afterwards from the words before the hook, and `sharedHookJoin` decides from those words whether the hook is the whole list's. Each sentence it got wrong let one more kind of word through:
  >
  > - `engine-follow-ups-2026-12-23` C2: a hook right after the join word;
  > - `knowledge-realizer-follow-ups-2026-12-24` C4: `om` after a kind and its adjectives (`zual godozel gelazem om blazozon`);
  > - `shared-adjective-then-genitive`: `om` after a list's shared adjective, then after a rank join's scale;
  > - `rulings-lists-before-instead` C3: `om` after the shared `gegunum` and its `bl-` word. This one lets through every word that belongs to a `/ɡ/` word.
  >
  > These still differ on 2026-12-26. The gloss puts the `om` on the list, and the reader leaves it on the clause:
  >
  > | Sentence | What the solver or reader does |
  > |----------|--------------------------------|
  > | `zodozel zogozel zol hagamum om blahelan vowurol.` | the `om` after an `/h/` scale is the claim's |
  > | `zazozon zalazun zoel gelazem hradol om blahelan.` | the `om` after the factor of a tie is the claim's |
  > | `zazozon vowurol vayebel val dodozel dogozel dal om blahelan.` | the `om` is the claim's, and `zazozon vayebel dogozel om blahelan.` is *unknown* with nothing reported as left out. A single noun after the verb list does the same. |
  >
  > In the last one the hook sits in the verb list's shared units, and the reader looks for it only among the clause's own units.
  >
  > **Sketch.**
  >
  > The parse says it once. When the parser has checked that a noun comes before the hook (`genitiveHost`), it already knows the phrase the hook follows. It records on the hook unit what the hook describes: one noun, or a list by its join word. What comes after the join word inside the list's own phrase is the list's, whatever its role letter, so no list of word kinds is needed. The reader, the gloss and the realizer read that record, and `sharedHookJoin` and the walk in `leftDetails` go.
  >
  > `npm run engine-diff -- --diff` should then change only sentences like the three above.

**Cases so far:** four, as the idea lists them. **Cases still open:** the three sentences of its table. `solver-unread-sentences-2026-12-28` holds two follow-ups on the hook of one item of a list and one on an `om` after a rank's scale: phase 1 checks what it settled.

**Open stories it would trim:** none whole.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one kind of word at a time.**
   - (a) The general change: the parser writes on the hook unit what the hook describes, one noun or a list by its join word. About three phases, since the parser, the reader, the gloss and the realizer all read it.
   - (b) Case by case: `sharedHookJoin` lets one more kind of word through, about half a phase each. Three are open.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). `genitiveHost` knows the answer already, and each case so far was found by a wrong answer.
2. **Whose `om` is after an `/h/` scale or a factor:** `zodozel zogozel zol hagamum om blahelan vowurol.` and `zazozon zalazun zoel gelazem hradol om blahelan.`
   - (a) Every item's, as after a `/ɡ/` scale: the first compares Ahelan's dog and Ahelan's cat. A learner has one rule, whatever the scale's letter.
   - (b) No sentence, since `om` follows a noun and its `/ɡ/` words, and an `/h/` word is neither. A learner who follows the `/ɡ/` example gets an error.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). The scale's letter says only whether the items or their acts are ranked, and the gloss puts the `om` on the list already.

**The change.** What comes after the join word inside the list's own phrase is the list's, whatever its role letter. `sharedHookJoin` and the walk in `leftDetails` go. The section on *whose* says decision 2 in one sentence with an example.

**Files:** `src/parse/scope.ts`, `src/interpret/read-units.ts`, `src/parse/gloss-structure.ts`, `docs/grammar/beginner/social-ties.md`, the realizer's file for a list's hook, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- The parse's hook unit says what the hook describes, and the reader, the gloss and the realizer read it there; `sharedHookJoin` is gone
- Each of the three sentences of the idea's table is a test: the `om` is the list's in the reading and in the gloss, and `zazozon vayebel dogozel om blahelan.` follows from the third
- Decision 2 is stated on `social-ties.md#genitive`, in its own commit and with its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only sentences with a hook after a list or after a verb list's object
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`
