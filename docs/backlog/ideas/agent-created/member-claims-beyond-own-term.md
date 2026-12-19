# Member claims beyond the claim's own term

**Status:** IDEA, 2026-12-18. From the follow-ups refill `follow-ups-refill-2026-12-17`.

**Related:** [same-role-words.md](../../../grammar/intermediate/same-role-words.md), [hooks.md](../../../grammar/beginner/hooks.md), [predication.md](../../../grammar/beginner/predication.md), [`src/interpret/translate-members.ts`](../../../../src/interpret/translate-members.ts), [`src/interpret/steps.ts`](../../../../src/interpret/steps.ts).

## Problem

Two rows derive a claim about each member of a list or a same-role word, and each derives it only in the plainest case:

- **Row 76** (`src/interpret/translate-members.ts`) writes a derived member claim only from the claim's own term. Inside a holder's view or under a say word nothing is derived (after *Alazun thinks Azozon walks ahead of Ahelan*, whether Alazun thinks Ahelan walks), nor under a universal, beside a rank list or a verb join. A same-role word's B that is a new noun is written as its kind, so after `zodozel abam zogozel vowurol.` the existence question for `zogozel` (predication.md) is not answered.
- **Row 75's member lists** (`claimMemberLists`, `src/interpret/steps.ts:90`) take a landmark list only on a verbless place claim (line 94, `target.verb ? undefined : …`): after `zazozon vowurol el blohahal blezahol blal.` the solver answers `zazozon vowurol el blezahol.` *unknown*.

## Sketch

For row 76, a wrapped rule (`holds(view(H, M)) :- holds(view(H, T)), on(Id).`, the say wrap the same way) and a first mention for B at a place of its own beside A's. For row 75, the member rule the verbless claim has, over a verb's place list too: `holds(T[X]) :- member(ls(Id, place), X, G), on(Id).`

## Open questions

1. **Does the holder hold B's claim too?** same-role-words.md does not say. Options: (a) yes, the derived claim is wrapped as the source is; (b) no. **Recommendation (low):** (a), since the holder's claim is the whole sentence, but this is a ruling.
2. **Is B brought in as a new thing?** Options: (a) a first mention of its own; (b) its kind, as today. **Recommendation (low):** (a); no page states it.
3. **Does a verb's place list distribute (*walks at the house and the school* is at each)?** hooks.md states it for a verbless claim and a denial only. **Recommendation (medium):** yes, as the verbless claim; a route reading would need its own word. Either way it adds an inference, so the row is review-later (`solver.md#adding-a-row`).
