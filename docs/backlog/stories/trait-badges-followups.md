---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 13,
  "after": [],
  "related": [
    "trait-tables-reach-scale",
    "trait-tables-boxes",
    "trait-tables-carry-slots"
  ],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "skipRetro": true,
  "kind": "other",
  "audit": "review"
}
---
Tidy the plain-words trait badges: share the overlay-to-member map with the parser, fix the test's stale badge line, and make the badges that read against their section (and the glossary's *Carry* and *covers all it owns*) agree with what the pages teach.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`scope-traits-row-fields.md` P3): "the `placeBadges` test in `src/grammar/trait-badge.test.ts` places an arbitrary line `*Order: none*` that no label renders any more (the label is now *takes no part*); use a rendered badge line."
- 2026-12-08 (`scope-traits-badges.md` P1): "`OVERLAY_MEMBER` in `src/grammar/trait-badge.ts` copies the overlay-kind-to-member mapping inline in `overlayFrame` (`src/parse/scope.ts`, about line 255); export it from `scope.ts` so the two cannot drift."
- 2026-12-08 (`scope-traits-badges.md` P1): "`bars.md#bars` shows no reach on its badge: the family row says reach *operand*, while its nested `slot:bar` form maps to *span*. Check whether the row or the nested-to-span rule in `src/grammar/trait-badge.ts` is off."
- 2026-12-08 (`scope-traits-badges.md` P1): "badges that read against their section, from the style tail; check each one's rows: `speech-moves.md#vocative` (layer *act* over "a call only says who you're talking to"), `speech-moves.md#interjections-reactions` and `tone-marks.md#showing-your-tone` (reach *the whole claim* over a reaction that stands alone, a mark on one word), `word-endings.md#greeting` (carry and doubling the section never teaches), `for-a-sake.md#whose-stake` (reach from the `/ɡ/` form only), and `knowing.md#knowing` (the H1 badge says *part of the claim* while the page teaches channels, and repeats the `#may` badge)."
- 2026-12-08 (`scope-traits-badges.md` P1): "the glossary in `clause.md#which-covers-which` defines *Carry* only for words with *talk* reach, yet badges show a carry beside *the whole sentence* and *the whole claim*; and *covers all it owns* is opaque in both the glossary and the badges."

**State at the refill (2026-12-08):** all five hold. `trait-badge.test.ts` lines 95 to 101 still use `*Order: none*`. `trait-badge.ts` line 44 holds `OVERLAY_MEMBER`, and `overlayFrame` in `src/parse/scope.ts` (line 253) still spells the same map as a chain of ternaries. `bars.md#bars` (`docs/grammar/intermediate/bars.md` line 70) shows only *Order · Part of the claim*: the `bar` family row (`src/grammar/sakes/bars.ts` line 206) has `traits.reach: "operand"`, its form `slot:bar` (line 210) has `reach: "nested"`, which `FORM_REACH` (`trait-badge.ts` line 47) maps to `span`, so the two words share no reach. The badges named in the fourth item are all still rendered as the item says (the vocative and greeting rows are in `src/grammar/speech/frames.ts` lines 16 and 56 with forms at lines 40 and 59; the reaction and tone forms are `src/grammar/feelings/more.ts` lines 22 and 23; the stake form is `src/grammar/sakes/core.ts` line 21; the knowing family is `src/grammar/knowing/core.ts` line 215 with the MAY form at line 251). The glossary is `docs/grammar/beginner/clause.md` lines 340 to 390; *Carry is who can still use a word with *talk* reach after the period* is line 371, and *covers all it owns wherever it sits* is line 355; the same words are the `covers` label in `trait-badge.ts` line 121 and the comment in `src/grammar/traits.ts` line 14.

**The change.**

1. In `src/grammar/trait-badge.test.ts` (lines 95 to 101), build the badge from a real label: take its line from `badgeLine({ order: "none" }, "p.md")` or from `pageBadges` of a fixture row, so the test's line is what the renderer writes (`*Order: takes no part*`), and the stale-line case edits that line.
2. Export the overlay-kind-to-member map from `src/parse/scope.ts` (name it `OVERLAY_MEMBER`, typed `Readonly<Record<string, FrameMember>>`), have `overlayFrame` read its member from it in place of the ternary chain, and have `trait-badge.ts` import it and drop its copy. Check first that `src/parse/scope.ts` reaches nothing a `src/grammar/` file may not import (`npm run -s deps`); `trait-badge.ts` is not a browser entry. Output unchanged.
3. `bars.md#bars`: the bar's reach is a grammar question, which the planner settles from the page (see **Open decisions**). Either set the `bar` family's `traits.reach` in `src/grammar/sakes/bars.ts` to what the page teaches, or give `formReach` a way for a form to state its badge reach where `nested` does not mean *what its brackets hold* (the rank fence is not a bracket). Either way the badge under `#bars` gains a *Reach* part.
4. For each heading in the fourth item, read the section and its rows, and make the badge say only what the section teaches: correct the row's `traits` where the trait is wrong (for example, layer *act* on the call when the page teaches that it only names the addressee; reach on a standalone reaction and a one-word mark), drop a heading into `BADGE_SKIP` (`trait-badge.ts` line 22) with its reason where the section is not the place that teaches the word's traits (the `knowing.md#knowing` H1, which repeats `#may`; `word-endings.md#greeting`, if the greeting's traits are taught in `speech-moves.md`), and for `for-a-sake.md#whose-stake` make the heading's traits come from all its words, not the `/ɡ/` form alone. A trait change that alters the engine's scope stage needs `engine-diff` clean or a reading change named in the report; if a fix needs a new reading, leave the row and say so under the story's report.
5. In the glossary (`clause.md` line 371), define *Carry* for every word that has one, not only *talk* reach (a speech-act word's *thread* carry and a call's *address* carry reach past the period through the conversation's state), and reword *covers*: *covers all it owns, wherever it sits* becomes words a reader can apply (for example *covers its whole clause, wherever it sits*, as the cheat-sheet block's rule already says). Change the `covers` label in `trait-badge.ts` (line 121) and the comment in `traits.ts` (line 14) to the same words. If a reworded sentence is quoted by a row (`grep -rn` the old sentence under `src/grammar/`), change the quote in the same edit.
6. Regenerate the badges and row blocks with `npm run grammar-rows -- --render --write` for the pages whose badge changed.

**Open decisions:** the bar's reach (step 3): *operand* (the bar is about the ranking it sits in, as `uom` with its stance is) or *span* (what the rank fence holds). Recommendation: *operand*, keeping the family row and mapping the `slot:bar` form to it, because the page says the bar "is inside the comparison and says what you rank against" and is not a stance on the claim (medium confidence).

**Files:** `src/grammar/trait-badge.ts`, `src/grammar/trait-badge.test.ts`, `src/parse/scope.ts`, `src/grammar/traits.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/speech/frames.ts`, `src/grammar/feelings/more.ts`, `src/grammar/sakes/core.ts`, `src/grammar/knowing/core.ts`, `docs/grammar/beginner/clause.md`, and the pages whose badges regenerate (`bars.md`, `speech-moves.md`, `tone-marks.md`, `word-endings.md`, `for-a-sake.md`, `knowing.md`). The `trait-tables-*` stories edit `src/parse/scope.ts` and the family rows' traits too; whichever lands second rebases onto the other.

**Definition of Done:** `npm test -- src/grammar/trait-badge.test.ts` passes; `npm run -s grammar-rows -- --check` passes; `grep -n "Reach" docs/grammar/intermediate/bars.md` shows a *Reach* part on the `#bars` badge; `npm run -s grammar-rows -- --prose clause.md` says `0 with no verdict`; `npm run engine-diff -- --diff` shows no difference (or only the reading changes the report names); `npm run verify -- --changed` passes; `npm run build` clean.
