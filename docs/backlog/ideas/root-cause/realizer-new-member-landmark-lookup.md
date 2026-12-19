# One lookup for the detail that hosts a new member

**Status:** IDEA, 2026-12-17.

**Related:** [`src/realize/frames-binder.ts`](../../../../src/realize/frames-binder.ts), [joins.md#new-member-in-a-statement](../../../grammar/beginner/joins.md#new-member-in-a-statement).

## Problem

The realizer writes a new-member frame (`slot:newMember`) with the hook whose landmark brings the member in. To find that hook, `binderFrame` and `unspecifiedMemberOf` in `src/realize/frames-binder.ts` search a list of places a detail can sit, and each place was added when a trip stopped on it:

- the claim's own details (the first lookup);
- `stanceHostedDetails`, the details of a stance word's hosted phrase (`2670e47e8`, `realizer-tidy-order` B1: an `el` member under a `bl-` channel word);
- `listSharedDetails`, the SHARED details of a list in a role (`3f91d3d55`, `realizer-gaps-stances-joins` U5: the hooked source on an everything join);
- `nounDetails`, the details on each role's noun and on the nouns they host (`rulings-realizer-unread-forms` C3, the commit *a join on -r with no items in a statement, tone-marked, as a noun's hook landmark or in a clause join*: `zodozel om blar vowurol.`).

A follow-up of 2026-12-17 (`prose-in-step-judge-beginner`, phase 5) found one more: a new member on a noun's hook landmark, `zodozel om blodozel vowurol.`, gives `slot:newMember: frame slot:newMember`, since `hostedNewMember` looks only at clause details.

Each fix adds one more place to search, and `hostedNewMember` and `unspecifiedMemberOf` search different subsets of them. The next place a hook can carry a landmark (a hook on a list part's noun, a detail of a predicate noun, a relation's hosted phrase) will fail as `gap:noRule` until another lookup is added.

## Sketch

One function walks every detail the meaning view holds, wherever it hangs: the claim's details, each role's noun and list (its shared details and its parts), the nouns those details host, recursively, and each stance frame's hosted term. It returns each detail together with the term that writes it. `hostedNewMember`, `unspecifiedMemberOf` and `binderListOf` all search that one list, and the three helpers go away. A new place a detail can sit is then one more branch of the walk, which every caller gets.

## Open questions

1. **Does one walk change which detail wins when two host the same list?** The current order tries the claim's details first. Options: (a) keep that order inside the walk, (b) treat two hosts as a bug and throw. **Recommendation (medium):** (a), since `npm run engine-diff -- --diff` would show any change of order.
2. **Which open stories would it trim?** `rulings-realizer-variants-claims-frames.md` carries the variant ratchet's `slot:newMember` key (62 on 2026-12-17), and `engine-follow-ups-2026-12-16.md` has a `slot:newMember` item (a predicate `gorelx`). The walk would make neither one obsolete, but a trip of either that stops on a missing lookup would need no fix of its own.
