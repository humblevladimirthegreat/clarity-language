# Handoff: rulings-realizer-places

**Status:** IN PROGRESS, 2026-12-17, phase 2 done (C1: items 4, 5, 6; C3 in phase 1: item 1); phase 3 starts at C2.

Story: `rulings-realizer-places.md`, of the epic `idea-rulings.md` (**Decisions:** audited). The `engine-diff` start record is of the branch's fork from `main` (`--harness` on each phase's baseline).

## Work map

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | each item's ruling on its row, the page and the engine to match, each ruling not autonomous a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out | C2 (C1, C3 done) | open: items 1, 4, 5, 6 landed, items 2 and 3 left |
| D2a | item 1 (a locative relation's place): the page names the realizer's place as the house form | C3 | holds |
| D2b | item 2 (a loan adverb's place): `prefer` names the page's place, or the page names the realizer's | C2 | open |
| D2c | item 3 (a one-word `/h/` aside's place), the same | C2 | open |
| D2d | items 4 and 5 (a `/b/` blank, a blank joined to a noun), ruled the same way | C1 | holds |
| D3 | `OPENING_ORDER` has no `topic` position after `linker` | C1 | holds |
| D4 | each move of the round-trip ratchets (`--lower`, `--variants --lower`) is one a ruling names, listed in this handoff | C4 | open |
| D5 | `npm run engine-diff -- --diff` against the start record shows only the differences the rulings name | C4 | open |
| D6 | `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads the story's ledger lines | C4 | open |
| D7 | `npm run round-trip -- --check` passes | C4 | open |
| D8 | `npm run build` is clean, each section whose stamp a ruling broke confirmed | C4 | open |
| D9 | `npm run verify -- --changed` passes | C4 | open |

## Done items that hold

- D2a: phase 1, C3. `overlay.locative.h` keeps `preferSlot: "detailsBefore"`, and `locative-relations.md#locative-relations` names right before the verb as the usual place.
- D2d: phase 2, C1. The new row `ask.fillAsk` (`src/grammar/questions/core.ts`) has `prefer: { preferSlot: "lead" }`; `npm run -s realize -- view 'yel bar zahelan vowurol. bazozon.'` writes `yel bar zahelan vowurol.`, and `view 'yel zazozon vayebel dodozel dar.'` writes `yel dodozel dar zazozon vayebel.` (`src/realize/claim.test.ts`).
- D3: phase 2, C1. `OPENING_ORDER` is `["opening", "front", "actWords", "polar", "linker", "body"]` (`src/realize/body-order.test.ts`).

## Closed files

- `src/grammar/relations/of-and-locative.ts`
- `docs/grammar/intermediate/locative-relations.md`
- `src/realize/claim.ts`
- `src/realize/claim.test.ts`
- `src/realize/body-order.ts`
- `src/realize/link-linker.ts`
- `src/realize/link-linker.test.ts`
- `src/realize/link-entries.test.ts`
- `src/realize/link-grounds.test.ts`
- `src/realize/link-stand-in.test.ts`
- `src/realize/link-verb-shared.test.ts`
- `src/realize/residue.test.ts`
- `src/grammar/questions/core.ts`
- `src/grammar/speech/turns.ts`
- `src/grammar/spans/words.ts`
- `docs/grammar/beginner/questions.md`
- `docs/grammar/intermediate/sentence-linkers.md`
- `docs/grammar/intermediate/topic.md`
- `docs/grammar/intermediate/fill-ask-roles.md`

## Clusters left

In order. Sizes are `outline --cluster` (× 3.25).

1. **C2, the loan adverb and the `/h/` aside (items 2, 3; D1, D2b, D2c).**
   - `src/grammar/spans/core.ts:150-215` (`spanSlot.aside` `preferSlot: "detailsAfter"`, `spanSlot.cite` `preferSlot: "restrictors"`)
   - `src/realize/details-aside.ts` (`placeOf`: `/h/` goes to `out.before` by code), `src/realize/details-aside.test.ts`, `src/realize/frames-span.ts:15-35` (`quoteFrame` writes a loan adverb with `wordsAt(slots, preferOf("spanSlot.cite").preferSlot)`), `src/realize/frames-occasion.ts:19-28` (`wordsAt` knows only `restrictors`, `zones`, `stanceList`, `grounds`), their tests
   - `src/realize/residue-linkers.test.ts` and any other test that pins an aside's or a loan adverb's realized place: list them first with `grep -rlE 'h\(|h<' src/realize src/round-trip --include='*.test.ts'`, since the scoped verify may not run them (see Facts)
   - `docs/grammar/beginner/spans.md:263-470` (`#asides-th`, `#pos`), `docs/meta/realizer.md:24-34` (the *No field* bullet names a second place for one row as code; reword it if item 3 removes the only such place)
   - `src/grammar/agent-rulings.tsv`
   - Size: ~7k read, ~24k.
2. **C4, the ratchets and the closing checks (D4, D5, D6, D7, D8, D9).**
   - `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/round-trip-ratchet-notes.tsv`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv`
   - `npm run round-trip -- --lower`, `--variants --lower`, `npm run engine-diff -- --diff`, `npm run grammar-rows -- --check`, `--rulings`, `npm run unassigned-rows -- --check`, `npm run build`, the full `verify`; then the style tail on the grammar prose the story changed (`locative-relations.md#locative-relations`'s new sentence, and what C2 adds; C1 added no prose).
   - At landing, the idea named under Facts.

## Open files

- `src/grammar/agent-rulings.tsv`: append only. It holds the lines of items 1 (`overlay.locative.h`), 4 and 5 (`ask.fillAsk`) and 6 (`sentence.bodyClause.Linker`); C2 appends its two in its commit.

## Facts

- **Items 4 and 5 as landed (C1).** `ask.fillAsk` is a predicate row (`predicate: "resolveVisitor"`, `idKey: "ask:fillAsk"`) on `questions.md#fill-ask`, citing *Put the blank first in the body, and the other words in their statement order after it.*, two sentences of `questions.md#fill-all` and one of `fill-ask-roles.md#fill-ask-arity`. Its teaching witnesses are `yel dar zazozon vayebel.`, `yel bar zazozon vezuyol.`, `yel zazozon dar vayebel.` and `yel dodozel dar zazozon vayebel.`; its `same` pairs hold each statement place equal to the blank-first form. `bodyPieces` moves every blank role's piece (a `blank` term, or under `style.fillAsk` a `list` whose join or a part's join ends in `r`) to the position the row names, in role order, so several blanks all come first (`yel zar bar vezuyol.`). No page changed but for generated blocks. A `/v/` blank is not ruled (a follow-up).
- **Item 6 as landed (C1).** `LinkWords` has no `topics` list; `token.linker` and `sentence.bodyClause.topicMarker` have `preferSlot: "linker"`, and `LINK_WORD_LISTS` has no `topic` key. `sentence.bodyClause.Linker` cites *A linker and a topic word don't share a sentence.* (`sentence-linkers.md#sentence-linkers`), with `zazozon vowurol. xavedam xodozel zalen vowurol.` as a reject witness. No realized text changed.
- **Stamps confirmed in C1:** `questions.md#fill-ask`, `sentence-linkers.md#sentence-linkers`, `topic.md#topic`; each page's prose already said what the rows now do.
- **Ratchet moves so far (D4):** none written. C1 changes realized text, and `round-trip -- --check` passed inside the phase's full `verify` with the ratchets as they were; C4 runs `--lower` and `--variants --lower`, where a fall is a fill-ask blank now written first (items 4 and 5).
- **Engine diff so far (D5):** after C1, `npm run engine-diff -- --diff` shows 70 lines: 53 `sub: added`, the substitution probes of item 1's page example `zalazun hedam bledavol blezahol bal vehohel.`; and 17 `realize: spelling and gloss changed`, each a `/b/` blank now first (`yel bar zahelan vowurol. bazozon.` with `bar`, `ber`, `bor`, `bur`; `yel bar zazozon vezuyol. balazun bahelan bal.` and its four variants) or a blank joined to nouns now first (`yel dodozel dar zazozon vayebel.` and `yel dodozel dogozel dar zazozon vayebel.`, each with `dar`, `der`, `dor`, `dur`). Nothing else changed or was removed.
- **The scoped verify can miss a pinning test.** `npm run verify -- --changed` after C1 did not run `src/realize/residue.test.ts`, which pinned the old order and failed in the full `verify`. Before C2's commit, run by name every realizer test that holds an aside or a loan adverb.
- **`scripts/verify.test.ts`** failed once inside the phase's full `verify` (*runs jobs side by side but logs them in job order*) and passed on its rerun alone: a timing test under load, not this story's.
- **Item 1's wording, for items 2 and 3 to reuse.** *Usual place* is the learner-facing name for a house form (`locative-relations.md`: *and the usual place is right before the verb*; `tone-marks.md`: *and the start is the usual place*). A page edit also needs `npm run page-readers -- --write` when a row gains a cite of the page, `npm run grammar-rows -- --render --write` for the row blocks, and `npm run grammar-rows -- --confirm PAGE#ID` for each stamp the render names.
- **Where each place left is stated today.**
  - Item 2: `spanSlot.cite` has `prefer: { preferSlot: "restrictors", realize: "quoteVerbWord" }`; `quoteFrame` (`frames-span.ts`) writes the loan adverb as a frame's word through `wordsAt`, which has no list for `detailsBefore`. The view holds the loan adverb as a frame (family `quote`, key `unit:writingSpan`), not a claim detail.
  - Item 3: `spanSlot.aside` has `prefer: { preferSlot: "detailsAfter", realize: "asideDetail" }`, which places a `/th/` aside; `placeOf` in `details-aside.ts` sends an `/h/` aside to `out.before` in code. Both orders are accept witnesses of the row already.
- **What the pages say** (read at preflight).
  - `clause.md#adverbs-h`: an adverb *describes the action whichever word it's next to, so you can put it anywhere in the sentence*; its first example has it before the verb, and the realizer's `detailsBefore` cites this section.
  - `spans.md#pos`: *A loan word sits where a native word with its letter sits. So `w<molto>` goes right before the word it applies to, as `welazem` *very* does, and a loan adverb goes anywhere in the sentence*, with `zazozon h<allegro> vowurol.`
  - `spans.md#asides-th`: *the aside sits where a word with that letter sits*; `h(…)` sits *anywhere an adverb may sit*; both `/h/` examples (`zazozon vowurol h(al blabahal).`, `zazozon vowurol h(hugowul).`) and every `/th/` example have the aside after the verb.
- **Ledger format.** A line of `src/grammar/agent-rulings.tsv` is tab-separated: date, plan (`rulings-realizer-places.md`), target (the row id), rule, confidence, marks, reviewed (empty), note. The story's lines so far: `overlay.locative.h` (`loosen-page`, low, flagged), `ask.fillAsk` (`loosen-page`, medium, flagged), `sentence.bodyClause.Linker` (`page-wins`, high, flagged). `npm run grammar-rows -- --rulings` reads 53 lines, 0 problems.
- **A question outside the story, for an idea at landing.** The pages of the other hosted `/h/` relations show them after the verb too (`zodozel vezuvel hewem blazozon.` on `clause.md#extra-nouns`, `zazozon vudurol hobom bleguval.` on `of-relations.md`), the realizer writes them before it (`overlay.ewem.h`, `overlay.obom.h`: `detailsBefore`), and neither page names a usual place. The story names only the locatives, so the owner that lands it writes this up as an idea (`ideas.md`); it is a design question, not a follow-up.

## Decisions settled

- **Item 1, a locative relation's place** (audited epic, `loosen-page` applying settling rule 9; low, *flagged*; ledger line `overlay.locative.h`, in C3's commit). The page states no preference and an adverb goes anywhere, so `prefer` stays `detailsBefore` and the page names that place. Not taken: `preferSlot: "detailsAfter"`.
- **Items 4 and 5, a fill-ask blank's place** (audited epic, `loosen-page` applying settling rule 9; medium, *flagged*; ledger line `ask.fillAsk`, in C1's commit). `questions.md#fill-ask` teaches one place (*Put the blank first in the body*), `questions.md#fill-all` says the blanks usually come first, and `fill-ask-roles.md#fill-ask-arity` shows a blank joined to a noun first, so the engine follows the pages for every role. Not taken: a page line naming a second usual place for a `/b/` blank.
- **Item 6, no topic position** (audited epic, `page-wins`; high, *flagged* as the story asks; ledger line `sentence.bodyClause.Linker`, in C1's commit). `sentence-linkers.md#sentence-linkers` says a linker and a topic word don't share a sentence, and the parser rejects the form, so the position goes and the row holds the sentence and a reject witness. Not taken: a reading for a linker followed by a topic word.
- **The row for the blank's place** (autonomous, code shape). `ask:fillAsk` is a form of the force family, which holds no `prefer`, so the place is stated on a new predicate row beside `ask.none`, with `idKey` naming the form's key; adding a row with an optional field changes no format.

The rulings the preflight reading points to for the items left, each to be confirmed in C2 and logged there as a *flagged* ledger line:

- **Item 2** (settling rule 9): the page ties a loan word's place to its native word's, and its example has the loan adverb before the verb, where the realizer writes a native adverb, so `preferSlot` changes to `detailsBefore`; staying at `restrictors` would need a page line saying a loan adverb's usual place differs from a native adverb's.
- **Item 3** (settling rule 9): the row's one `preferSlot`, after the verb, is the place of every aside example on the page, so the realizer follows the row for `/h/` too and the code's second place goes.

No decision is the user's: none meets a test of the audited-runs blocking list.
