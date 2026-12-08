# Scope traits: one vocabulary for reach, order, layer and carry

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` (its open questions 1, 2, 4 and 5) and the audit `grammar-simplification/traits-scope.md`, with `clause-words.md` S9, `knowing-residue-intention.md` S4 and S9, `reference.md` S6, `speech-questions-spans.md` S6. Decided 2026-12-07 (user, recommendations applied): (1) layer names *act / remark / ground / claim*, with the role pointers' skip lists stated positively on their own page; (2) generated badge lines plus the glossary, trialed on two or three pages before the rollout; (3) a channel commutes with a sake on the clause, after checking the sake pages for a stated order; (4) FORMER gains the text-order form `helam hual …` beside the fixed `hual … helam`; (5) D-44 is amended to add "and which of two scope-taking words covers the other"; (6) `traits` on family and member rows, checked against today's fields, derived from in `trait-tables.md`. Plan `scope-traits-glossary.md` landed 2026-12-08 (phase 3: word-reach Box, Owner and Carry; the word-reach cheat sheet around the traits; style tail; verify PASS, engine-diff 0 differences). *Decided by agent* (`scope-traits-glossary.md`): (1) 2026-12-07, the force × force pair cites `clause.md#which-covers-which` before `more-turn-words.md#stacked-acts` (the derived order; `FROZEN` and three tests updated, engine-diff 0 differences), because a `self` anchor standing in for the general one would only rename the exception (`binder` and `intention` keep the general anchor first), high, not flagged, carried in e0c265c95, recorded 17fce0704. (2) 2026-12-07, clause § which covers which defines every trait value but *frame* and *intensify*, one line each, naming holders not yet taught in words with no form and no link, medium, not flagged, carried in bbcc6deef, recorded 5c22aab73. (3) 2026-12-08, word-reach keeps its five section ids, each heading retitled to name its trait with words close to the id, plus new `#layer` and `#doubling` (open decision 1), because the ids already name each trait's concept and 37 row cites and nine pages point at them, high, not flagged, carried in a7ec4a9cf, recorded f1a163777. Plan `scope-traits-reading-changes.md` landed 2026-12-08 (phase 1: a channel commutes with a sake on the clause; FORMER's text-order form `helam hual …`, with every `/h/` word that has a frame reading of its own ending a restrictor's occasion list; `as-of.md` brought in line; style tail; verify PASS, engine-diff only intended differences). *Decided by agent* (`scope-traits-reading-changes.md`): (1) 2026-12-08, every `/h/` word with a frame reading of its own (FORMER, RESIDUE, the as-of word, phasal and ATTEMPT words, ABIL and the like) ends a restrictor's occasion list and keeps its frame, while content words on `/h/` stay occasions (plan open decision 1, option (a)), medium, not flagged, carried in 5968c3318, recorded b523381ba. Plan `scope-traits-row-fields.md` landed 2026-12-08 (phase 1: `src/grammar/traits.ts`, the optional `traits` field, the agreement test; phase 2: traits on all 21 family rows and the two member overrides; phase 3: `grammar-rows --check` refuses a family row with no traits, the plain-words badge (`src/grammar/trait-badge.ts`, a generated region `--render` places and checks) trialed on `contrary-to.md#contrary-to-stance`, `evidentiality.md#evidence-clause` and `joins.md#everything-ua`, style tail; verify PASS, engine-diff 0 differences). For `scope-traits-badges`, from the trial's style review: the glossary (`clause.md#which-covers-which`) lists the contrary word as owner *speaker* while its row states owner *view* (agreement rule 3), so its badge shows no owner; layer *ground* reads *Backs the claim*, which fits a channel but not the holder; layer *act* reads *Makes the act*; carry *frame* stays unlinked on Intermediate pages before `word-reach.md`, though `evidentiality.md#carry-forward` teaches it earlier. Plan `scope-traits-badges.md` landed 2026-12-08 (48 generated badges on 35 pages, headings derived from the rows; `grammar-rows --render` names a missing badge; § *Trait badges* in `grammar-docs.md`; the glossary's owner line in line with the rows; labels in plain words; verify PASS). *Decided by agent* (`scope-traits-badges.md`): 2026-12-08, no badge under `evidentiality.md#carry-forward`, named in `BADGE_SKIP` with its reason (high, not flagged, e6ded7447).

**Priority:** 0.75

**Related:** [word-reach](../../../grammar/intermediate/word-reach.md) ([reach sizes](../../../grammar/intermediate/word-reach.md#reach-sizes), [earlier covers later](../../../grammar/intermediate/word-reach.md#earlier-covers-later), [boxes](../../../grammar/intermediate/word-reach.md#boxes), [whose it is](../../../grammar/intermediate/word-reach.md#whose-it-is), [past the period](../../../grammar/intermediate/word-reach.md#past-the-period)), its [cheat sheet](../../../grammar/cheat-sheets/word-reach.md), [clause § which covers which](../../../grammar/beginner/clause.md), [contrary-to](../../../grammar/intermediate/contrary-to.md), [sakes](../../../grammar/beginner/sakes.md), [residue-and-former](../../../grammar/intermediate/residue-and-former.md), [evidentiality](../../../grammar/intermediate/evidentiality.md); [design-decisions](../../../meta/design-decisions.md) (D-44); [interpreter.md](../../../meta/interpreter.md) (frame families, family profiles, boundaries, discourse slots); [grammar-tables.md](../../../meta/grammar-tables.md); code [scope-profiles.ts](../../../../src/parse/scope-profiles.ts), [boundaries.ts](../../../../src/parse/boundaries.ts), [discourse-slots.ts](../../../../src/parse/discourse-slots.ts), [types.ts](../../../../src/grammar/types.ts), [render.ts](../../../../src/grammar/render.ts).

**Depends on:** nothing unlanded.

**Order:** wave 1 of the grammar-simplification epics, beside `ending-grades.md` and `vowel-series.md`. Its last story, `scope-traits-badges`, writes into every page with a scope-taking heading, so it runs after `ending-grades-principle` and `vowel-series-principle`. The cluster epics `simplify-*.md` that cite these traits wait for this one; the engine epic `trait-tables.md` builds on its row fields.

**Design authority:** the learner-facing names and definitions of seven scope traits; restatements of four rules with no reading change ([restatements](#restatements)); two reading changes if [decisions 3 and 4](#open-decisions) accept them: a channel commutes with a sake on the clause, and FORMER gains a second, text-order form `helam hual …`; the wording of D-44.

## Problem

A few properties decide how a scope-taking word behaves: how far it reaches, which of two words covers the other, whether it frames the claim or is part of it, whose it is, what it carries past a period, and what a box lets in. No page names them. [word-reach](../../../grammar/intermediate/word-reach.md) gathers the results in five tables, but its rows read as separate facts, and each family page re-teaches its own. The engine is further along: nine ordered rules over family profiles produce 154 of the 158 pair rows. Yet four separate lists name reach sizes (the learner's five, `FrameReach`, `Reach`, `SCOPES`), and the box table (56 cells) and carry table (9 slots) are written by hand. A new family can fall silently to text order, because nothing makes it state these properties.

## Goals

1. [word-reach](../../../grammar/intermediate/word-reach.md) becomes the glossary: one short section per trait, each value with the one rule it predicts.
2. Each value is defined at the earliest stage that has a word with it, so a later badge never links forward.
3. Four exceptions are removed by restating what the grammar already reads.
4. Family and member rows state their traits, checked against today's fields.
5. A generated badge line under each heading that teaches a scope-taking word names its traits in plain words.

## Non-goals

- Deriving the box and carry tables from the traits: `trait-tables.md`, once the cluster epics have removed their exceptions.
- Restating each family page in trait terms beyond the badge: each cluster epic does its own pages.
- `inShortReply` against layer (parent idea question 5(d)): investigate first; no change here.
- Letting a carried frame enter your own aside: the current cell is cited (`spans.md#asides-th`); it stays.
- NOTIONAL as `ground` over a hinge: *if it rains, imagine …* and *imagine: if it rains …* differ, so NOTIONAL × hinge stays text order.

## Design

### The traits {#the-traits}

| Trait | Values | One rule per value (summary) |
|---|---|---|
| Reach | `word` < `operand` < `span` < `clause` < `onward` < `sentence` < `talk` | what stretch the word is about; a newer `onward` or `talk` value of the same kind ends the old one; the smaller reach wins for its word |
| Order | `text`, `covers`, `free`, `none` | the earlier covers the later; covers all it owns wherever it sits (the seam word); commutes (a call); takes no part (adverbs, names, operand words) |
| Layer | `act`, `remark`, `ground`, `claim` | makes the act; your comment, outside what is asked; backs or frames the claim, starts a carried frame, turned to the listener in a question; part of what is claimed and asked |
| Owner | `speaker`, `view` | always yours; whoever's view the clause gives |
| Carry | `frame`, `thread`, `pointer`, `address` | who reads it later and what ends it; a goodbye ends all; a quote starts empty; a statement word ends only `frame` |
| Box | `part`, `argument`, `speech` | open inward; fills a role (outer clause-reach words stay out); a speech act of its own |
| Doubling | `intensify`, `nest`, `free` | stronger and commutes; text order; commute |

Negation, question behavior and host position follow from reach and layer, so they get no trait. The full value lists, holders and coverage test are in the audit (`traits-scope.md` §1–2); the plan copies what it needs. Layer names per [decision 1](#open-decisions).

The fixed pairs that stay (channel over hinge, occasion over hinge, FORMER over a restrictor before it) get one learner rule, **when only one order makes sense, place doesn't matter**, with all three listed; occasion over hinge is missing from the page today.

### Restatements (no reading change) {#restatements}

1. `uom` + its stance is one `operand` frame, not a clause frame: removes the `contrary-stance` and `contrary-intention` exceptions and own-rule row 5.
2. A `/th/` join after stance words, a list join, and `/w/` on an adjective have `operand` reach: own-rule row 9; the negation behaviors unify.
3. A frame whose content is a pointed sentence orders at that content's place (after `blarl` → last; `blarth` → first): own-rule row 8 and the two hinge text anchors.
4. Drop the `stacked-acts` exception: the `repeat` member case plus a `text` anchor on force × force gives the same cases (check the derived-equals-written test for anchor order).

### Page fixes on word-reach {#word-reach-fixes}

- The carry table gains `addressees` (*you all*), resume, role pointers and tags, and says that a sentence-start `xan` clears the topic; `supposition` is named beside the frame.
- The fixed-pair list gains occasion over hinge.
- D-44's "word order carries no meaning beyond the speech act's default order" gets a carve-out for which of two scope words covers the other ([decision 5](#open-decisions)).

### Row fields {#row-fields}

`traits` on `FamilyRow` and `MemberRow` (member overrides family): `{ reach, order, layer, owner, carry?, doubling? }`. In this epic they are stated, not yet used to derive: a test checks that each agrees with today's `seat`, `order`, `remark`, `asks`, `escapes.holder` and `carries` (`reach: sentence` ⇔ `seat: edge`; `owner: speaker` ⇔ `escapes.holder` with `seat: edge`; `layer: ground` ⇔ `carries`), and a lint refuses a new family row with no traits. Per [decision 6](#open-decisions).

### Badges {#badges}

A generated line under each heading that teaches a scope-taking word, rendered from the row's traits in plain words, for example under *Contrary to a stance*: *Reach: the word after it · Order: none · Yours, outside a question*. Agent summaries already carry a machine badge from the same rows ([render.ts](../../../../src/grammar/render.ts)), so this is a second rendering and cannot drift. A badge links each value to its definition only when the definition's stage is not later than the page's; `lint:forward-links` checks it. The rollout is a [fenced automated rewrite](../../../meta/procedures/conducting.md#fence-automated-rewrites), after a trial on two or three pages. Per [decision 2](#open-decisions).

### Reading changes {#reading-changes}

- **Channel × sake commute** ([decision 3](#open-decisions)): a channel already commutes with attitude and mirative; the page's own reason (*it backs the claim, is not part of it*) predicts the same with a sake on the clause.
- **FORMER's second form** ([decision 4](#open-decisions)): the occasion list holds only occasion words, so `helam hual …` is grammatical and follows text order; `hual … helam` keeps its fixed reading.

## Open decisions

None open; all six were settled 2026-12-07 as recommended (Status line). A decision the user must settle that turns up later goes here, and this epic moves back to `refining/`.

### Settled

1. **Layer names and the pointer skip lists.** The audits name the layer three ways: *act / remark / ground / claim* (`traits-scope.md`), a tier *act > remark > warrant > claim* (`knowing-residue-intention.md` S4), and *event / frame / act* (`clause-words.md` S9), the last built to explain the role pointers' skip lists, which skip MAY (a `claim` word here). Options: (a) *act / remark / ground / claim*, with the pointer skip lists described positively on their own page ("a quality pointer reads only event words: manner, state, reason, extent"); (b) a second trait for the pointers' event / frame split; (c) the tier names.
   **Recommendation:** (medium) (a). One layer trait predicts the channel's cases, carry, asks and question behavior; the pointer rule is local to role pointers and reads more simply stated positively.
2. **Badges for learners.** Options: (a) generated badge lines plus the glossary, with a trial on two or three pages before the rollout; (b) the glossary only; (c) neither.
   **Recommendation:** (medium) (a). The learner learns seven properties once instead of re-reading them per page; the trial tests the wording before it reaches 50+ headings.
3. **Channel commutes with a sake on the clause.** Options: (a) yes, as with attitude and mirative; (b) keep text order and state why sake differs.
   **Recommendation:** (medium) (a). The distinction lost (*I hear it is for my sake* vs *for my sake, I hear*: whether the stake is part of the report) is not one any sake page draws. Check the sake pages for a stated order first.
4. **FORMER's second form.** Options: (a) add `helam hual …` as a text-order form beside the fixed `hual … helam`; (b) keep FORMER over a restrictor as a fixed pair only.
   **Recommendation:** (medium) (a). A second way to say it is no cost, and the new form follows the general rule, so the learner exception applies only to the old form.
5. **D-44's wording.** D-44 says word order carries no meaning beyond the speech act's default order (and which verb a word goes with); earlier-covers-later gives order a second job. Options: (a) amend D-44 to add "and which of two scope-taking words covers the other"; (b) leave D-44 and note on word-reach that D-44 is about information focus.
   **Recommendation:** (high) (a). The design note should state what the grammar does; a contradiction in `design-decisions.md` misleads every later design pass.
6. **Traits as row data.** Options: (a) `traits` on family and member rows, checked against today's fields, then (in `trait-tables.md`) used to derive the box and carry tables with cited overrides; (b) traits in the docs only; (c) no traits.
   **Recommendation:** (high) (a). It applies the method the pair table already proved, and it makes every new family state its scope.
