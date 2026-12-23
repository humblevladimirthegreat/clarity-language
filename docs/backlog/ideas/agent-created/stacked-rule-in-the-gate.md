# What a stacked rule says to the permissions check

**Status:** IDEA, 2026-12-23. Written by the follow-ups refill `follow-ups-refill-2026-12-23` from one follow-up item of `generic-ui-host`.

**Related:** [two act words](../../../grammar/intermediate/more-turn-words.md#stacked-acts), [say words](../../../grammar/intermediate/permission-consent.md#say-words), [which word covers which](../../../grammar/beginner/clause.md#which-covers-which), [statement kinds of a spec](../../../meta/ageben-spec.md#statement-kinds), [the generic UI's gate](../../../meta/generic-ui.md#the-gate).

## Problem

A rule that starts with `yul yal` or `yol yal` never reaches the permissions check:

- `yul yal zazozon davonal vobohal hwovul.` holds a say word. The solver leaves the sentence out, since an act word other than the statement word has no row. The question *is Azozon forbidden to send a file?* is *unknown*; without `yul yal`, or after `yal yal`, it is *yes*.
- `yul yal zazozon davonal vobohal.`, the same house rule with no say word, is left out the same way.

The generic UI names each such rule under `unreadRules` on a call that the rule did not hold back, so the miss is not silent. The call still runs.

The pages do not agree on what the first sentence says:

- `more-turn-words.md#stacked-acts`: the first word is the real act, and the second only says how it sounds. So `yul yal` forbids and states nothing.
- `clause.md#which-covers-which`: the act word covers the rest of its sentence, the say word too. The reader orders them this way. Read strictly, the sentence forbids a ban.
- `ageben-spec.md#statement-kinds`: a sentence with both is a norm *and* a requirement, and both are allowed.

## Sketch

Question 1 decides what a say word under a command or prohibition word says, and `permission-consent.md` gets a sentence for it. Question 2 decides whether the act word itself is a say. If it is, the solver writes a stacked rule as the say term it amounts to, and the check, `unreadRules` and the spec's kinds follow.

## Open questions

1. **Does a say word under `yul yal` or `yol yal` still state its say?**
   - (a) No. The act word covers it, so no say is stated. The solver answers *unknown* as today, and `ageben-spec.md` no longer calls the sentence a requirement.
   - (b) Yes, whatever the act word: the say word holds as in a plain statement. Then `yul yal … hwoval`, a prohibition with *may* in it, reads as a permission.
   - (c) Yes, but only where the two agree: `yul yal` with a ban, `yol yal` with a requirement. Any other pair is not a sentence, or has no reading.

   **Recommendation:** (a). It is what the two grammar sections say, and (b) turns a prohibition into a permission. (c) fits what a writer most likely means, but needs a new rule for one pair of words. Confidence: medium.
2. **Does a stacked rule with no say word count as a say in the check?**
   - (a) No. A rule for the check needs a say word, and the report tells the writer so.
   - (b) Yes, as the speaker's own say: `yul yal S` as `S hwovum`, `yol yal S` as `S hwovom`, since a house rule is a standing one.
   - (c) As (b), for every command and prohibition, with the reach of this one act when no `yal` follows.

   **Recommendation:** (a). `permission-consent.md` keeps `yol`, the speaker telling the listener now, apart from a say word, and a spelled-out say word also gives the source and the reach. Confidence: medium.
3. **Should the report say how to write the rule?** (a) No, as today: the rule's text alone. (b) Yes: `unread` gives the reason *a say word under a command or prohibition*, and the page says to write the plain statement. **Recommendation:** (b), whatever questions 1 and 2 decide, unless they make such a rule readable. Confidence: high.
