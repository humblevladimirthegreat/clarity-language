# Realizer: one walk for a new member (handoff)

**Status:** IN PROGRESS (2026-12-23, phase 1 preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: the seven texts of `realizer-new-member-walk.md` written back as themselves, and one text per place the four old lookups served; cluster C1, open
- D2: `npm run engine-diff -- --diff` shows only trips that were gaps before; cluster C1, open
- D3: `npm run round-trip -- --check`; cluster C1, open
- D4: `npm test`; cluster C1, open (run inside the phase's full `verify`)
- D5: `npm run verify -- --changed`; cluster C1, open

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. One walk over the view's details in `src/realize/frames-binder.ts`, asked by `hostedNewMember`, `binderListOf`, `unspecifiedMemberOf` and by `stancePlace` in `src/realize/frames-stance.ts`; size ~39k by `outline --cluster`.

Forecast: one phase, as the story's size says.

## Done items that hold

none

## Closed files

none

## Clusters left

- C1 (D1, D2, D3, D4, D5): `src/realize/frames-binder.ts`, `src/realize/frames-binder.test.ts`, `src/realize/frames-stance.ts`, `src/realize/frames-stance.test.ts`; also the writers of a noun's hook when they do not take the ending from `slots.hostedEndings` (`src/realize/claim.ts`, `src/realize/terms-list.ts`)

## Open files

none

## Facts

- Approach check: the seven texts are cases of one recipe (a lookup per place): kept, the story is the general change and the user picked it (decision 1).

## Decisions settled

- The two decisions of the story are the user's, 2026-12-23: one walk (1a), and the claim's own details first when two hosts hold one term (2a).
- The relation and channel texts of the seven are held to the realizer's own word order and an `ok` round trip, not to their typed order (accepted at high confidence, ledger line `realizer-new-member-walk-1`).
