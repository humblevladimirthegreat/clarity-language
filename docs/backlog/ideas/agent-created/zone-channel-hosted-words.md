# The hosted words of a zone's stance

**Status:** IDEA, 2026-12-18. From the follow-ups refill `follow-ups-refill-2026-12-17`.

**Related:** [contrary-to.md](../../../grammar/intermediate/contrary-to.md), [permission-consent.md](../../../grammar/intermediate/permission-consent.md), [`src/interpret/read.ts`](../../../../src/interpret/read.ts), [`src/interpret/translate-say.ts`](../../../../src/interpret/translate-say.ts), [`src/grammar/residue/contrary.ts`](../../../../src/grammar/residue/contrary.ts).

## Problem

After `uom` (*contrary to*), the stance word that names the zone can host words of its own, as it does in the unit list. The reader and the solver take only some of them:

- **Grounds.** `zazozon vowurol uom theyom blarl zalazun vezuvel.` reads its grounds (`readHook`'s zone case, `src/interpret/read.ts:364`, lines 383 to 387), but `zoneOf` (`src/interpret/translate-say.ts:255`) has no row for a channel with grounds and leaves it: `left noRow hookJob:zone`, as the row `sentence.hookUnit.zone` says. What the grounds are to `against(T, channel(..))` is not stated.
- **A say word's party and a channel's source or offset.** The zone case reads no other hosted word (the comment at line 384), so `zazozon vowurol uom hwuvul blalazun.` reads as the rules' ban (`say(…)` with no party), where permission-consent.md makes the `bl-` word who says it; `uom thebam blalazur` and `uom thebam blawan` lose their source and offset.

## Sketch

Read every hosted word of the zone's stance as the unit list reads it (`hostedTerm`), then give the translator a row per word: the say word's party as `say(Who, …)`'s `Who`; a channel's source and offset as the unit list's channel writes them; the grounds as a term beside `against(T, channel(..))`. The reader half alone leaves the solver an unused link for each, as the unit list's are left today.

## Open questions

1. **What are the grounds to `against(T, channel(..))`?** Options: (a) `grounds(G, T)` beside it, as the unit list writes; (b) grounds of the channel, `grounds(G, channel(..))`; (c) left, as today. **Recommendation (low):** (a), matching the unit list, but contrary-to.md states no reading of grounds under a zone.
2. **Read the party and source in one story with their rows, or the reader first?** Reading them alone moves no answer but adds `unused` lefts. **Recommendation (medium):** one story, so no `unused` left lands alone.
