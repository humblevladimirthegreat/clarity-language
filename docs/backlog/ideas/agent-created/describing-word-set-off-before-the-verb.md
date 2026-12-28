# A describing word set off before the verb

**Status:** IDEA, 2026-12-28. Found by `engine-follow-ups-2026-12-28`, phase 1.

**Related:** [design decisions](../../../meta/design-decisions.md) (D-33), [realizer](../../../meta/realizer.md); code `src/realize/placement.ts` (`PLACEMENT_FALLBACKS`).

## Problem

The reader takes a `/ɡ/` word that a hook or an `/h/` word sets off from the noun before the verb as a second thing said of the subject (`zazozon huzugom guzemel vowurol.`, `zodozel gragel ar grazal vowurol.`). D-33 refuses the same word right after the verb, and no page gives the word before the verb a meaning.

## Sketch

- (a) Refuse it too, with an error that says to write a second sentence (recommended, medium).
- (b) State its meaning on `predication.md`.

## Open questions

1. (a) or (b)?
