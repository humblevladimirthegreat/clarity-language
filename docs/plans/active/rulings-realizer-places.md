# Handoff: rulings-realizer-places

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight written; no cluster started).

Story: `rulings-realizer-places.md`, of the epic `idea-rulings.md` (**Decisions:** audited). The baseline and the `engine-diff` start record were started at the phase's start (`npm run verify -- --baseline --reuse --snapshot --harness`).

## Work map

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | each item's ruling on its row, the page and the engine to match, each ruling not autonomous a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out | C1, C2, C3 | open |
| D2a | item 1 (a locative relation's place): `prefer` names the page's place, or the page names the realizer's place as the house form | C3 | open |
| D2b | item 2 (a loan adverb's place), the same | C2 | open |
| D2c | item 3 (a one-word `/h/` aside's place), the same | C2 | open |
| D2d | items 4 and 5 (a `/b/` blank, a blank joined to a noun), ruled the same way | C1 | open |
| D3 | `OPENING_ORDER` has no `topic` position after `linker` | C1 | open |
| D4 | each move of the round-trip ratchets (`--lower`, `--variants --lower`) is one a ruling names, listed in this handoff | C4 | open |
| D5 | `npm run engine-diff -- --diff` against the start record shows only the differences the rulings name | C4 | open |
| D6 | `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads the story's ledger lines | C4 | open |
| D7 | `npm run round-trip -- --check` passes | C4 | open |
| D8 | `npm run build` is clean, each section whose stamp a ruling broke confirmed | C4 | open |
| D9 | `npm run verify -- --changed` passes | C4 | open |

The reproductions of all six items hold on this tree as the story states them (`npm run -s realize -- view …`, run at preflight).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. Sizes are `outline --cluster` (× 3.25).

1. **C1, the fill-ask blank's place and the opening order (items 4, 5, 6; D1, D2d, D3).** They share `claim.ts` and `body-order.ts`, so one cluster.
   - `src/realize/claim.ts:255-425` (`bodyPieces`: `blankRole` at 358 skips role `b` and misses a `list` term whose join is the blank; `groups` at 315 holds only the `z` and `d` roles, `after` at 339 the `b` role; `toneMarked` at 406-420 fills `linker` and `topic`)
   - `src/realize/claim.test.ts`, `src/realize/body-order.ts:17-97` (`BODY_POSITIONS.lead`, `OPENING_POSITIONS`, `OPENING_ORDER`, the `LinkWords` type at 99-114), `src/realize/body-order.test.ts`
   - `src/realize/link-linker.ts:48-75` (`LINK_WORD_LISTS`, `linkWordsAt`, `LINKER_LINKS`), `src/realize/link-topic-marker.ts`
   - `src/grammar/speech/turns.ts:418-470` (`sentence.bodyClause.Linker` `preferSlot: "linker"`, `token.linker` `preferSlot: "topic"`), `src/grammar/spans/words.ts:85-115` (`sentence.bodyClause.topicMarker` `preferSlot: "topic"`)
   - `src/grammar/questions/core.ts` (the row that takes the blank's place and its witnesses), `src/grammar/speech/frames.ts:37` (the `ask:fillAsk` form, read only)
   - `docs/grammar/beginner/questions.md:125-302` (`#fill-ask`), `docs/grammar/intermediate/topic.md:37-134` (`#topic`), and each page a changed row's block sits on (`speech-moves.md#continue-x`, `spans-as-words.md#mention`), for `--render --write` and `--confirm`
   - `src/grammar/agent-rulings.tsv`, `docs/meta/realizer.md:24-34,78-91`
   - Size: ~24k read, ~80k.
2. **C2, the loan adverb and the `/h/` aside (items 2, 3; D1, D2b, D2c).**
   - `src/grammar/spans/core.ts:150-215` (`spanSlot.aside` `preferSlot: "detailsAfter"`, `spanSlot.cite` `preferSlot: "restrictors"`)
   - `src/realize/details-aside.ts` (`placeOf`: `/h/` goes to `out.before` by code), `src/realize/details-aside.test.ts`, `src/realize/frames-span.ts:15-35` (`quoteFrame` writes a loan adverb with `wordsAt(slots, preferOf("spanSlot.cite").preferSlot)`), `src/realize/frames-occasion.ts:19-28` (`wordsAt` knows only `restrictors`, `zones`, `stanceList`, `grounds`), their tests
   - `docs/grammar/beginner/spans.md:263-470` (`#asides-th`, `#pos`)
   - `src/grammar/agent-rulings.tsv`
   - Size: ~7k read, ~24k.
3. **C3, a locative relation's place (item 1; D1, D2a).**
   - `src/grammar/relations/of-and-locative.ts:94-122` (`overlay.locative.h`, `preferSlot: "detailsBefore"`)
   - `docs/grammar/intermediate/locative-relations.md:30-203` (`#locative-relations`)
   - `src/grammar/agent-rulings.tsv`
   - Size: ~8k read, ~26k.
4. **C4, the ratchets and the closing checks (D4, D5, D6, D7, D8, D9).**
   - `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/round-trip-ratchet-notes.tsv`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv`
   - `npm run round-trip -- --check`, `--variants --check`, `npm run engine-diff -- --diff`, `npm run grammar-rows -- --check`, `--rulings`, `npm run unassigned-rows -- --check`, `npm run build`, the full `verify`.

## Open files

None: no file is opened yet.

## Facts

- **Where each place is stated today.**
  - Item 1: `overlay.locative.h` has `prefer: { preferSlot: "detailsBefore", realize: "landmark" }`; its eight accept witnesses hold both places (`zalazun vehohel hedam bledavol blezahol bal.`, a teaching witness, and `zalazun hedam bledavol blezahol bal vehohel.`). `npm run -s round-trip -- --prefer relations/of-and-locative.ts` passes on this tree, the preferred form the one before the verb.
  - Item 2: `spanSlot.cite` has `prefer: { preferSlot: "restrictors", realize: "quoteVerbWord" }`; `quoteFrame` (`frames-span.ts`) writes the loan adverb as a frame's word through `wordsAt`, which has no list for `detailsBefore`.
  - Item 3: `spanSlot.aside` has `prefer: { preferSlot: "detailsAfter", realize: "asideDetail" }`, which places a `/th/` aside; `placeOf` in `details-aside.ts` sends an `/h/` aside to `out.before` in code. Both orders are accept witnesses of the row already.
  - Items 4 and 5: no row states the blank's place. `ask:fillAsk` is a form of the force family (`src/grammar/speech/frames.ts:37`), which holds no `prefer`; the body position `lead` (`body-order.ts`) is *a question's first role group, or a fill-ask's blank role*.
  - Item 6: `OPENING_ORDER` is `["opening", "front", "actWords", "polar", "linker", "topic", "body"]`; `body-order.test.ts` holds it equal to the keys of `OPENING_POSITIONS`, and `src/grammar/check.ts:427-433` holds a row's `preferSlot` to those keys, so dropping `topic` also changes the two rows that name it (`token.linker`, `sentence.bodyClause.topicMarker`) and `LINK_WORD_LISTS`.
- **What the pages say** (read at preflight).
  - `clause.md#adverbs-h`: an adverb *describes the action whichever word it's next to, so you can put it anywhere in the sentence*; its first example has it before the verb, and the realizer's `detailsBefore` cites this section.
  - `locative-relations.md`: every `/h/` example has the relation word after the verb, and no sentence names a place.
  - `spans.md#pos`: *A loan word sits where a native word with its letter sits. So `w<molto>` goes right before the word it applies to, as `welazem` *very* does, and a loan adverb goes anywhere in the sentence*, with `zazozon h<allegro> vowurol.`
  - `spans.md#asides-th`: *the aside sits where a word with that letter sits*; `h(…)` sits *anywhere an adverb may sit*; both `/h/` examples (`zazozon vowurol h(al blabahal).`, `zazozon vowurol h(hugowul).`) and every `/th/` example have the aside after the verb.
  - `questions.md#fill-ask`: *Put the blank first in the body, and the other words in their statement order after it.* Its `/b/` examples have the blank first (`yel bar zazozon vezuyol. alazun.`).
  - `topic.md#topic`: a topic is set by an `/x/` word at the start of a sentence, and no example has a topic word after a linker.
- **Ledger format.** A line of `src/grammar/agent-rulings.tsv` is tab-separated: date, plan (`rulings-realizer-places.md`), target (the row id), rule, confidence, marks, reviewed (empty), note.

## Decisions settled

None is carried out yet. The rulings the preflight reading points to, each to be confirmed in its cluster and logged there as a *flagged* ledger line (the story gives items 1 to 5 no recommendation, and item 6 a low one):

- **Items 4 and 5** (audited epic, settling rule 9): the page teaches one place, the blank first, so the engine follows the page for a `/b/` blank and for a blank joined to a noun.
- **Item 6** (as the story recommends): drop the `topic` position; a topic word is written in the position the sentence's one `/x/` word takes.
- **Item 2** (settling rule 9): the page ties a loan word's place to its native word's, and its example has the loan adverb before the verb, where the realizer writes a native adverb, so `preferSlot` changes to `detailsBefore`.
- **Item 3** (settling rule 9): the row's one `preferSlot`, after the verb, is the place of every aside example on the page, so the realizer follows the row for `/h/` too and the code's second place goes.
- **Item 1** (settling rule 9): the page states no preference and an adverb goes anywhere, so `prefer` stays, with the other hosted relations, and the page gains a line naming the place before the verb as the house form.

No decision is the user's: none meets a test of the audited-runs blocking list.
