# Joined adjectives after a relation word's landmark

**Status:** IDEA (2026-12-30). Found by `parser-and-writers-follow-ups-2026-12-29`, phase 1, from the follow-up of 2026-12-28 on a lone `/ɡ/` join. Its other half, the same row after an `/h/` or `/th/` word, is fixed there.

**Related:** [complex chaining](../../../grammar/intermediate/longer-chains.md#complex-chaining), [respectively](../../../grammar/intermediate/list-structure.md#respectively), [denying a list](../../../grammar/intermediate/set-joins.md); code `landmarkHosted` in `src/parse/grammar/modifier-rules.ts`, `src/parse/gloss-structure.ts`.

## Problem

`zagayul gewem blodozel gelazem gamahum gal.` ends a row of adjectives with `gal`, and no page says what `gal` closes. The parser takes the adjectives as the dog's and leaves `gal` with a list of one, *the guard is just like a big, challenging dog*:

`z-guard | [[g-like | [bl-dog | g-big | g-challenge]] | g-and]`

Two pages pull apart:

- *Complex chaining*: a plain adjective after the pair describes the noun on `bl-`. So the adjectives are the dog's, and the join right after them could close them, as it does after a hook's landmark (`al blodozel gelazem gamahum gal`).
- *Respectively*: with `wubam gal` at the end, every `/ɡ/` in the row belongs to the list, so the same adjective is the next item (`gewem blagayul guzemel wubam gal`: like the guard, and sleepy).

A learner who writes `zagayul gewem blodozel gelazem gal.` for *the guard is like a dog, and big* gets something else and no error.

`gul` makes the choice matter. `zalazun gorel blazozon guzemel gul.` now denies the whole label, *Alazun isn't the sleepy Azozon*, which is how `gorel blazozon gul` is taught.

## Sketch

One sentence in *complex chaining* says what the join closes, with an example, and the parser and the gloss follow it. No page example has this shape today, so no example changes.

## Open questions

1. **What does a `/ɡ/` join close when it stands after a relation word, its landmark and one or more plain adjectives?**
   - (a) The whole row: each plain adjective before the join is an item beside the relation word, as in a respectively list. `gewem blodozel gelazem gal` is *like a dog, and big*; a big dog needs a sentence of its own, since `gl-` takes no `bl-` noun after it.
   - (b) The landmark's adjectives, as after a hook. `gewem blodozel gelazem gamahum gal` is *like a dog that is big and challenging*, and `gorel blazozon guzemel gul` turns into *is Azozon, who isn't sleepy*.
   - (c) The relation word with all that describes its landmark, as now, stated on the page: `gul` denies the whole label, and `gal` says *just*.

   **Recommendation (medium):** (c). It keeps the taught denial `gorel blazozon gul` working when the name gets an adjective, and it needs one sentence. (a) reads the same adjective in two ways by a word that comes later.
