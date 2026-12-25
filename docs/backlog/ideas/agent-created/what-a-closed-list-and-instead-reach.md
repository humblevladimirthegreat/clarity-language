# What a closed list and *instead* reach in a clause with another list, and two more open points

**Status:** IDEA (2026-12-25). Found in `solver-truth-pairs.md`, whose check puts every truth rule inside every other. No page settles the first three points, so the check keeps both answers and lists the sentence under *questions of reach* (`npm run truth-check`, then `tmp/logs/truth-check.txt`). The solver gives one of the two today.

**Related:** [endings on a join](../../../grammar/beginner/joins.md#join-endings), [respectively](../../../grammar/intermediate/list-structure.md#respectively), [verb-phrase and clause forms](../../../grammar/intermediate/verb-and-stance-joins.md#vp-clause-forms), [instead](../../../grammar/beginner/hooks.md#instead-el); code `src/interpret/translate-closed.ts` (`closedLists`), `src/interpret/translate-phrase-hooks.ts` (`hookedClaims`), `src/interpret/translate.ts` (`verbJoin`), `src/truth-check/pairs.ts` (`twoLists`, `inside`).

## Problem

- **What a closed list shuts out beside a second list.** `zazozon zal vowurol vozuyel vam.` says that Azozon, and nobody else, walks and sings. Nobody else does both, or nobody else does either? The solver says that Alazun doesn't walk (*either*). In the first reading he may still do one of the two.
- **What *instead* takes back from a list.** `zazozon zalazun zal el zahelan vowurol.` is *Azozon and Alazun, or instead Ahelan, walks*. The solver says that neither of the two walks (each item is replaced). If the list is replaced as a whole, only *the two of them walk* is taken back, and one of them may.
- **A joined subject with a joined verb.** `zazozon zalazun zal vowurol vozuyel val.` is *Azozon and Alazun walk and sing*. The solver says that each of them does both. `list-structure.md#respectively` says "Two *and*-lists in one clause do not say who goes with what", and its example is a subject list and an object list. The verb page says "one clause holds several acts by one subject", and `wubam` pairs the two lists when it is there.
- **Whether *everyone* says that there is someone of a kind.** (Found in `solver-truth-rest.md`.) After `zual vowurol.` (*everyone walks*) or `zual gebayol vowurol.` (*every police officer walks*), the solver answers *does a police officer walk?* (`zebayol vowurol.`) with yes: the one the question speaks of is taken to be there, and everyone walks. If nobody is a police officer, the right answer is that we can't tell. The check counts such worlds, so 22 answers are marked in `src/truth-check/known.ts`.
- **What a question with a *should* asks.** (Found in `solver-truth-rest.md`.) `for-a-sake.md#whose-stake` says that a question "asks only about the act", so after `zazozon vowurol.` a question with a motive (`thawethom`) is now *yes*. With a prescription (`zazozon vowurol thawethem.`, *should Azozon walk, for a good reason?*) the solver says it can't tell, since a *should* does not claim the act.
- **What *almost* and *not yet* deny of two.** (Found in `solver-truth-rest.md`.) `zazozon abam zalazun vowurol hruwul.` is *Azozon, before Alazun, almost walks*. The solver says that neither of the two walks. If *almost* is only about the *before*, both may. `zazozon el zalazun vowurol thelom.` is *Alazun instead of Azozon doesn't walk yet*: the solver says that Alazun doesn't walk, and nothing of Azozon.

## Sketch

- One sentence on the owning page for each point, a `truth` rule that quotes it, and the settled reading alone in `src/truth-check/pairs.ts`. Where the answer is not what the solver says today, its rule changes with the page.

## Open questions

Each with what the agent who found it would pick, weighed by what a learner would guess from English.

1. Does a closed list shut the others out of each act, or of all the acts together? *Each act* (medium): *Azozon and nobody else walks and sings* leaves nobody else walking, and the answer is the one the solver gives.
2. Does *instead* take back each item of a list, or the list as a whole? *Each item* (medium): the new phrase stands in the place of everyone named.
3. Do a joined subject and a joined verb say that each person does each act? *Yes* (medium): English says so, and *respectively* is there for the other meaning. The sentence on `list-structure.md` would then speak of two lists of people or things.
4. Does a question about *a police officer* take for granted that there is one? *Yes* (medium): an English speaker who asks *does a police officer walk?* after *everyone walks* expects *yes*, and the question about existence itself (`vuzuvem`) already says it can't tell. The check's worlds would then hold someone of each kind the question names.
5. Does a question with a prescription ask about the *should*? *Yes* (medium): *should he walk?* and *does he walk?* are two questions in English, so the page's sentence would speak of motives and of met and unmet sakes alone.
6. Do *almost* and *not yet* deny the act of each of the two people? *Yes* (medium): in English, *Azozon almost walks before Alazun* says at least of Azozon that he doesn't, and one rule for both is easier to learn.
