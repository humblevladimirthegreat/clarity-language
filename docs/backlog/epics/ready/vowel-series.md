# Vowel series: `a o e u` stated once

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` (its open question 9) and the audits `grammar-simplification/form-reuse.md` §1b and §2, `clause-words.md` S3, S5 and bold idea 1, `knowing-residue-intention.md` S3, `hooks-relations.md` S10, `speech-questions-spans.md` S5. Decided 2026-12-07 (user, recommendations applied): (1) each series is stated where its first family is taught (size with label reach or ability, join with joins), and phonology keeps only `u` = undo and the pitch; (2) the pointer vowels are relabeled onto the join series, no form changes; (3) each extra-noun vowel is taught through a bridge from the join series, and the six stacks as compositional under the stack rule, with the English kept as the primary cue. Plan `vowel-series-principle.md` landed 2026-12-08. *Decided by agent* (`vowel-series-principle.md`, unreviewed): 2026-12-08, the extra-noun bridges live on hooks `#extra-noun` (one bridge paragraph) and on extra-noun-hooks (the stack rule over all six stacks, replacing the two-hook memory aid), tables kept (medium, not flagged, c7ec75b70); 2026-12-08, reach pairs on label-seams `#reach-stacks` and role-parts `#reach` follow the stack rule in place of *each pair has its own meaning*, no reading changed (high, not flagged, 7a390518d, a265a5bb0).

**Priority:** 0.5

**Related:** [phonology § vowels](../../../grammar/beginner/phonology.md) ([opposite vowels](../../../grammar/beginner/phonology.md#opposite-vowels), [vowel pitch](../../../grammar/beginner/phonology.md#vowel-pitch)), [vowels cheat sheet](../../../grammar/cheat-sheets/vowels.md#scales) (its [tree](../../../grammar/cheat-sheets/vowels.md#vowel-tree), [extra-noun stacks](../../../grammar/cheat-sheets/vowels.md#extra-noun-stacks), [join stacks](../../../grammar/cheat-sheets/vowels.md#join-stacks)), [pronouns](../../../grammar/beginner/pronouns.md) (pointer vowels), [extra-noun-hooks](../../../grammar/beginner/extra-noun-hooks.md), [ranges](../../../grammar/intermediate/ranges.md), [label-seams](../../../grammar/beginner/label-seams.md), [can-and-cant](../../../grammar/beginner/can-and-cant.md), [conversation-length](../../../grammar/intermediate/conversation-length.md), [design-decisions](../../../meta/design-decisions.md) (*Stacked vowels*, *Stacked reach readings*, *Hooks and relations*).

**Depends on:** nothing unlanded.

**Order:** wave 1 of the grammar-simplification epics, beside `ending-grades.md` and `scope-traits.md` (no shared page). The cluster epics `simplify-*.md` that restate their own vowel tables wait for this one.

**Design authority:** the statement of which series each set of four vowels belongs to, the stack rule, and the named misfits; no form or reading changes ([decision 2](#open-decisions) relabels the pointer vowels without respelling them).

## Problem

Every family with four vowels teaches its four from scratch: label reach, conversation-length bid, ability, root size, pointers, joins, act words, stand-ins, say-word answers, same-role hooks, extra-noun hooks, number markers, restrictors, polar words, feeling urges. The vowels cheat sheet already sorts them into a **size** series and a **join** series, plus **order** (1st to 4th), and most series fit their parent well. But no grammar page states either series, so a learner meets about fifteen four-way tables with no shared key. Three places fit badly and are taught as if arbitrary: the pointer vowels are filed under size though they aren't ordered by distance; the extra-noun hooks *for* / *at* don't follow the join series their *in* / *from* do; and the extra-noun stacks are said to "keep their own English meaning", which hides the `u`-first inversion they share with the join stacks.

`u` is already uniform (undo or none, in every series), and the stack pitch backs it (every `u` stack falls, every other rises). A learner gets that for free only if someone says it.

## Goals

1. One section states the series once: **size** (`a` widest or most, `o`, `e`, `u` narrowest or none), **join** (`a` add, `o` rank, `e` pick one, `u` undo), and **order** (1st to 4th); `u` = undo or none in every series; a stack with `u` first inverts the other vowel, any other pair combines; pitch rises `a` → `u`, and every `u` stack falls.
2. Each family names which series it uses; its own table stays as glosses (the cluster epics' work on their pages).
3. The misfits are named with a bridge or a one-line reason.
4. The vowels cheat sheet's scales and tree become the series table plus the misfit list; its pointer-vowel and extra-noun-stack rows are corrected.

## Non-goals

- Rewriting each family page's vowel table: each cluster epic (`simplify-*.md`) does that on its own pages once this lands.
- Moving the conversation-length bid into ability's shape (`clause-words.md` S5): that is the clause-words epic's to propose.
- Respelling the range `uol`: a three-vowel stack breaks the six-stack rule.

## Design

### The series {#the-series}

| Series | `a` | `o` | `e` | `u` | Families |
|---|---|---|---|---|---|
| Size | widest, most | | | narrowest, none | root middle vowel, label reach (type > role > pair > episode), conversation-length bid, ability (can > not for now > not yet > never), sake stance (met … unmet) |
| Join | add, *and* | rank | pick one | undo, *not* | joins, act words, stand-ins, say-word answers, same-role hooks and glue, restrictors, number markers (`+ # _ -`), root last vowel, pointer vowels ([decision 2](#open-decisions)), extra-noun hooks ([decision 3](#open-decisions)) |
| Order | 1st | 2nd | 3rd | 4th | digits, tags, finger code, pitch |

Stacks: `u` first inverts (`ua` everything but, `ue` anything but, `uo` rank reversed); any other pair combines (`ao` A then B, `ae` and/or, `oe` tie). Polar words read by their first vowel, the family ([*Stacked vowels*](../../../meta/design-decisions.md)).

### Where it is taught {#where}

Per [decision 1](#open-decisions) (b): the size series is stated where its first family is taught (label reach or ability), the join series with joins, and [phonology](../../../grammar/beginner/phonology.md) keeps only `u` = undo and the pitch. The cheat sheet's [scales](../../../grammar/cheat-sheets/vowels.md#scales) and [tree](../../../grammar/cheat-sheets/vowels.md#vowel-tree) become the table above plus the misfits; the pointer row (`vowels.md:32`) moves to the join series and the extra-noun stacks note (`vowels.md:188`) says they follow the stack rule. Generated tables come from `npm run cheat-sheet-blocks -- --write`.

### Misfits {#misfits}

- **Pointer vowels** (`a` another one, `o` this sentence, `e` the latest, `u` unsaid): not ordered by distance, so not a size series. Under the join series they read *add another*, *own*, *pick the one*, *not said*. Per [decision 2](#open-decisions).
- **Extra-noun hooks** `a` *in*, `o` *for*, `e` *at*, `u` *from*: `a` and `u` already bridge from the join series (included, taken out); `e` *at* bridges as the join's *one point*, `o` *for* as *ranked first, meant for*. The stacks then compose: `ua` not in → *out of*, `uo` not for → *against*, `ue` not stopping at → *through*, `oe` for + at → *toward*, `ae` in + at → *on*, `ao` in + for → *using*. Per [decision 3](#open-decisions).
- **Range `uol`** (*strictly between*): the reading left over; one cell to memorise.
- **Sake stance middle** (motive `tho`, prescription `the`): the ends fit the size series; the middle two are not clearly ordered. Named, no change.

## Open decisions

None open; all three were settled 2026-12-07 as recommended (Status line). A decision the user must settle that turns up later goes here, and this epic moves back to `refining/`.

### Settled

1. **Where the series are stated.** [phonology](../../../grammar/beginner/phonology.md) is the first beginner page and has no forms yet to hang the meanings on. Options: (a) a short section after [vowel pitch](../../../grammar/beginner/phonology.md#vowel-pitch) that names the series and says each family will show which it uses; (b) state each series where its first family is taught (size with label reach or ability, join with joins), with phonology keeping only `u` = undo and the pitch; (c) only the cheat sheet.
   **Recommendation:** (medium) (b). A meaning sticks when it arrives with words that use it, and the forward-link rule keeps phonology from pointing at forms not yet taught. (a) is defensible as a preview with no links.
2. **Pointer vowels.** Options: (a) relabel them onto the join series (no form changes; the pages' English cues stay); (b) keep them as a named exception to every series; (c) respell them so the order is monotone in distance (moves the commonest pointer, `zwuzer`, and every example; `-m` / `-l` gaps differ by vowel).
   **Recommendation:** (medium) (a). It removes the exception and costs nothing; the size-scale claim on the cheat sheet is the only thing that misleads now. The parent idea recommended (b); (a) supersedes it because the join reading fits all four vowels.
3. **Extra-noun hooks and their stacks.** Options: (a) teach each extra-noun vowel through a bridge from the join series and the six stacks as compositional (the stack rule); (b) keep "each keeps its own English meaning", with the inversion noted.
   **Recommendation:** (medium) (a). Six stacks become one rule the join stacks already taught; the bridges for `o` and `e` are the weak part, so the page keeps the English as the primary cue.
