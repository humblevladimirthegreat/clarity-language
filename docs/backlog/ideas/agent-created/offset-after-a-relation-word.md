# *Later* after a relation word

**Status:** IDEA, 2026-12-30. Sent on by `rulings-hooks-and-places`, phase 1, since it goes against an entry of the design decisions, so it is the user's.

**Related:** [locative relations](../../../grammar/intermediate/locative-relations.md#locative-relations), [design decisions](../../../meta/design-decisions.md) D-10 and D-103; code `hostedJob` in `src/grammar/knowing/core.ts`, the pending claim in `src/grammar/relations/of-and-locative.ts`.

## Problem

The page says that a hook and a relation root take their landmark the same way, in a `bl-` word right after them. With an offset from now they differ: `zalazun al blral vowurol.` is a sentence and `zalazun hegalom blral vowurol.` is refused (`hostedJob`). A learner who has read the page has to know which of two like words takes *later*.

D-10 gives the reason for the refusal: a bare *later* would date an event without saying how you know it, so an offset in the `/b/` of any `/th/` or `/h/` word outside a short list is not a sentence. A hook is on neither letter, so D-10 does not speak of `al blral`.

## Sketch

- **(a)** The parser takes an offset after a relation root, as after a hook, and D-10 gets relation words as one more exception. No page says what `hegalom blral` (*past* and *later*) then means.
- **(b)** The page says the one difference: an offset from now goes after a hook, never after a relation root. The claim is cut to every other landmark.
- **(c)** The parser refuses the offset after a hook too, so both words are alike and D-10 has one rule.

## Open questions

1. **Which side changes?** (a), (b) or (c) above. **Recommendation (medium):** (b). It keeps D-10's reason, takes no sentence away, and costs the learner one line. The refill had picked (a), before the audit found D-10.
2. **What does `al blral` say?** No page gives it a meaning of its own. If it has none, (c) is the better answer.
