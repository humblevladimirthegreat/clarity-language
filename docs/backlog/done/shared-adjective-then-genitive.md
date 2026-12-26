---
{
  "epic": "agent-ideas.md",
  "after": [
    "knowledge-realizer-follow-ups-2026-12-24"
  ],
  "related": [
    "simplify-joins-front-joins"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "auto"
}
---
Says whose *used by* (`om`) is when it follows an adjective that the whole list shares, and makes the reader and the realizer agree with the page and with the parser's gloss.

*Its idea is quoted as it was found: phase 1 [checks it](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `genitive-after-shared-adjective.md`, *Whose used by after a list's shared adjective*:

  > **Problem.**
  >
  > A hook right after a list's join word belongs to every item: `zodozel zogozel zal om blahelan vowurol.` is *Ahelan's dog and cat walk*. An adjective there does too: `zodozel zogozel zal gamahum vowurol.` is *a challenging dog and a challenging cat*. No page says what `om` belongs to when both stand there:
  >
  > > `zodozel zogozel zal gamahum om blahelan vowurol.`
  >
  > The reader gives `om blahelan` to the whole claim, and a test holds it there (`src/interpret/read-audit.test.ts:262`, its last assertion). The page on `om` speaks against that: `om` goes with the nearest noun before it, after that noun's `/ɡ/` words. The parser's gloss puts it with the list, so the sentence also fails to come back from the realizer.
  >
  > The other forms of the item (a chain of two, a hook after a hosted list's join, a join with no items) are settled by the pages, and a story of the same refill fixes them.
  >
  > **Sketch.**
  >
  > The page on a word for the whole list says it in one sentence, with the example above, and the reader, the test and the realizer follow.

**Probes at the refill (2026-12-24).** Every form parses. The parser's gloss keeps the hook inside the noun phrase's bracket in each. The reader agrees in the first three, and gives the hook to the claim in the last three.

| Sentence | `om blahelan` in the reading |
|----------|------------------------------|
| `zodozel zogozel zal om blahelan vowurol.` | each item's |
| `zodozel gamahum om blahelan vowurol.` | the dog's |
| `zodozel zogozel gamahum om blahelan zal vowurol.` | the cat's |
| `zodozel zogozel zal gamahum om blahelan vowurol.` | the claim's |
| `zazozon dodozel dogozel dal gamahum om blahelan vayebel.` | the claim's |
| `zodozel zogozel zol garolem om blahelan vowurol.` | the claim's |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **Which noun `om` belongs to in `zodozel zogozel zal gamahum om blahelan vowurol.`**
   - (a) Every item, as the adjective before it: *Ahelan's challenging dog and challenging cat walk*.
   - (b) The last item alone: *a challenging dog, and Ahelan's challenging cat*.
   - (c) Neither: the sentence is refused, and the adjective goes on each noun instead.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). It joins two rules a learner already knows: any word that could go with one item is written once after the join for all of them (`list-structure.md#a-word-for-the-whole-list`), and `om` comes after its noun's `/ɡ/` words (`social-ties.md#genitive`). (b) already has a spelling of its own, with `gamahum om blahelan` before `zal`. (c) bans a form that a learner would build from those two rules, at no stated gain.
2. **Whether the same holds after a rank join**, whose shared adjective is the scale: `zodozel zogozel zol garolem om blahelan vowurol.`
   - (a) Yes: the adjective is still the scale, and `om` is each item's. *Ahelan's dog is heavier than Ahelan's cat*, and they walk.
   - (b) No: after a rank join, `om` there is refused, or stays with the claim.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). The page ties what a shared *adjective* says to the join, and a shared hook says the same after each join: with no adjective, `zol om blahelan` already reads as each item's. The other order does not say it, since in `zol om blahelan garolem` the adjective describes Ahelan.

**The change.** `list-structure.md#a-word-for-the-whole-list` says in a sentence that a hook after the list's shared adjective is shared too, with the first example above, and its grammar row holds the reading. The reader puts such a hook on the list, on every role letter, and the realizer writes it back after the adjective. The assertion in `src/interpret/read-audit.test.ts` that holds the hook to the claim then expects each item's.

**What it waits on.** `knowledge-realizer-follow-ups-2026-12-24` changes the same function of the reader (`sharedHookList`). It does not wait on `simplify-joins-adjective-swap` or `simplify-joins-front-joins`, which edit the same page: that epic has no priority, and it moves every shared word of the page together, this one too.

**Files:** `src/interpret/read.ts`, `src/interpret/read-audit.test.ts`, `src/realize/lists.ts`, `src/grammar/joins/lists.ts`, `docs/grammar/intermediate/list-structure.md`, `docs/grammar/beginner/social-ties.md`

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- `list-structure.md#a-word-for-the-whole-list` states decisions 1 and 2, with an example of the first, and its grammar row holds the reading
- Tests read `om blahelan` as each item's in the last three sentences of the table, and as before in the first three
- `npm run realize` writes each of those three sentences back with no gap
- Each review-later decision has its own commit and its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only sentences with a hook after a list's shared adjective
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`
