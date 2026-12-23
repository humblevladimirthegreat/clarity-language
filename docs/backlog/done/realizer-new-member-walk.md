---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Gives the realizer one walk over every place a detail can sit, so a new member on a hook's landmark is written wherever the hook hangs, instead of failing until another lookup is added.

**Ideas:**

- `realizer-new-member-landmark-lookup.md`, *One lookup for the detail that hosts a new member*:

  > The realizer writes a new-member frame (`slot:newMember`) with the hook whose landmark brings the member in. To find that hook, `binderFrame` and `unspecifiedMemberOf` in `src/realize/frames-binder.ts` search a list of places a detail can sit, and each place was added when a trip stopped on it:
  >
  > - the claim's own details (the first lookup);
  > - `stanceHostedDetails`, the details of a stance word's hosted phrase (`2670e47e8`, `realizer-tidy-order` B1: an `el` member under a `bl-` channel word);
  > - `listSharedDetails`, the SHARED details of a list in a role (`3f91d3d55`, `realizer-gaps-stances-joins` U5: the hooked source on an everything join);
  > - `nounDetails`, the details on each role's noun and on the nouns they host (`rulings-realizer-unread-forms` C3, the commit *a join on -r with no items in a statement, tone-marked, as a noun's hook landmark or in a clause join*: `zodozel om blar vowurol.`).
  >
  > A follow-up of 2026-12-17 (`prose-in-step-judge-beginner`, phase 5) found one more: a new member on a noun's hook landmark, `zodozel om blodozel vowurol.`, gives `slot:newMember: frame slot:newMember`, since `hostedNewMember` looks only at clause details.
  >
  > Each fix adds one more place to search, and `hostedNewMember` and `unspecifiedMemberOf` search different subsets of them. The next place a hook can carry a landmark (a hook on a list part's noun, a detail of a predicate noun, a relation's hosted phrase) will fail as `gap:noRule` until another lookup is added.

**State at the refill (2026-12-22):** holds. The realizer still cannot write these texts, which the parser and the reader take:

| Text | Where the new member's hook hangs |
|------|-----------------------------------|
| `zodozel om blodozel vowurol.` | the subject's noun |
| `zazozon dodozel om blodozel vayebel.` | the object's noun |
| `zazozon vowurol el blohahal om blodozel.` | another hook's landmark |
| `zazozon godozel om blogozel.` | a claim with no verb |
| `zazozon vowurol hewem blodozel om blogozel.` | a relation's landmark |
| `zodozel zogozel zal om blar vowurol.` | a hook a whole list shares, with *something* as its landmark |
| `thebam blazozon el blar zazozon vowurol.` | the `bl-` word of a channel, with *something* as its landmark |

The first five give `gap:noRule`, `frame slot:newMember`; the sixth gives `a new member on -resume`; the last fails with the key `overlay:evidential:stance`. **No ratchet shows them:** no doc example or variant holds the shape, so the story brings its own test texts.

All in `src/realize/frames-binder.ts`: `hostedNewMember` (line 36), `stanceHostedDetails` (59), `listSharedDetails` (68), `binderListOf` (84), `unspecifiedMemberOf` (104), `nounDetails` (121), `hostDetails` (139) and `binderFrame` (153). `src/realize/frames-stance.ts:247` calls `hostedNewMember` with the claim's own details only.

**Cases so far**, each one more place to search:

- `2670e47e8` (`realizer-tidy-order` B1): `stanceHostedDetails`; 2 files, +40 −1
- `3f91d3d55` (`realizer-gaps-stances-joins` U5): `listSharedDetails`; 6 files, +77 −5
- `9f5215e98` (`rulings-realizer-unread-forms` C3): `nounDetails`; 5 files, +53 −5
- `490ff4a9c` (`realizer-follow-ups-2026-12-17` C8), since the idea was written: `hostDetails`; 6 files, +81 −4

**Cases still open:** the seven texts above.

**Open stories it would trim:** none names `frames-binder.ts`. `simplify-joins-front-joins` moves a list's shared words, so it would then change one walk and not three lookups.

## Open decisions

1. **The general change, or a lookup each time.** Three functions search three different subsets of the places a detail can sit.
   - (a) One walk returns every detail the meaning view holds with the term that writes it, and the three functions search it. One phase, for all seven texts and the next place.
   - (b) Carry on: a lookup for each place. The seven texts need about four more, each part of a cluster in the story that meets it.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). `zodozel om blodozel vowurol.` (*a dog of a dog walks*) is a plain sentence that Ageben cannot write back today, and no check would tell you which others are.

   **User decision (2026-12-23):** (a). `zodozel om blodozel vowurol.` (*a dog of a dog walks*) is a plain sentence that Ageben cannot write back today, and no check would tell you which others are.

2. **Which detail wins when two host the same term.** The lookups try the claim's own details first.
   - (a) Keep that order inside the walk.
   - (b) Treat two hosts as a bug and throw.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a). It keeps every result of today, `engine-diff` shows any change of order, and no text is known where two details compete.

   **User decision (2026-12-23):** (a). It keeps every result of today, `engine-diff` shows any change of order, and no text is known where two details compete.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. Write the walk in `src/realize/frames-binder.ts`. In this order it returns the claim's details; each role's noun and list, a list's shared details, its parts' shared details and its members' nouns; the predicate words' details; each stance frame's hosted term and every other frame's hosted term; and, from each, the nouns its details host, in turn. It visits a term once.
3. `hostedNewMember`, `unspecifiedMemberOf` and `binderListOf` search the walk, and `stanceHostedDetails`, `listSharedDetails`, `nounDetails` and `hostDetails` go. Keep the name `unspecifiedMemberOf`: `src/realize/realize-fns.ts:101` and the row at `src/grammar/joins/clauses.ts:197` name it.
4. `binderFrame` (line 167) takes a new member on `-l` and `-m` only and keeps the ending in `slots.hostedEndings`. Check that a noun's own hook writer reads the ending from there; it may write the landmark before the frame is reached. The two texts with *something* go through `unspecifiedMemberOf`, which runs first.
5. `hostedBinder` in `src/realize/frames-stance.ts:247` asks the same walk, so a stance word beside a new member on a noun's hook keeps the place the pages write it in.
6. `listSharedDetails` in `src/realize/frames-occasion.ts:92` is another function, for a verb list. Leave it.
7. Tests in `src/realize/frames-binder.test.ts`: each of the seven texts comes back as itself, and one text for each place the four old lookups served.

**Files:** `src/realize/frames-binder.ts`, `src/realize/frames-binder.test.ts`, `src/realize/frames-stance.ts`, `src/realize/frames-stance.test.ts`.

## Definition of Done

- `npm test -- src/realize/frames-binder.test.ts src/realize/frames-stance.test.ts`, with the seven texts each written back as itself
- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
