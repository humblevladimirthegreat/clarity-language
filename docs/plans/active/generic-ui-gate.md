# Handoff: `generic-ui-gate`

**Status:** IN PROGRESS, 2026-12-22, phase 1 preflight.
**Landable cut:** none (no cluster is committed yet).

## Work map

Forecast: one phase (C1 to C3 fit one context; `size` stays 2, inside the resize trigger).

- D1: the check answers for a command's own claim, same verdict table, silence setting and question. C2.
- D2: role-naming grants and bans, tests for allow, deny and ask. C1 (the solver half), C2 (the tests of the check).
- D3: a solver row only for a taught reading; an untaught or unrowed one stays `beyond`, with a follow-up. C1, C3.
- D4: holds only if D2's grants wait on a follow-up; probed, they do not, so the manifest-class first cut is not built. C2.
- D5: the call the check takes today answers as before; its tests unchanged. C2.
- D6: `agent-permissions.md` states the claim form (the call, the act, the verdict). C3.
- D7: `engine-diff -- --diff` changes only this story's rows. C1.
- D8: `round-trip -- --check` and `npm test` pass. C3.

- C1 (D2, D3, D7): landable. A set grant or ban whose act names fewer roles than the act asked about, or names a list of recipients, holds on a payload span.
- C2 (D1, D2, D4, D5): not landable (the claim form is without its page).
- C3 (D3, D6, D8): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D2, D3, D7): `src/interpret/translate.ts`, `src/interpret/solve-say.test.ts`, `src/interpret/translate-universals.test.ts`, `docs/meta/solver.md` if a stated rule changes.
2. **C2** (D1, D2, D4, D5): `src/agent/permissions/check.ts`, `src/agent/permissions/check-claim.test.ts` (new), `src/agent/ageben.ts` (type exports).
3. **C3** (D3, D6, D8): `docs/meta/agent-permissions.md`, `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

Probed at the branch's start, act `zazozon d<src/a.ts> vobohal balazun.` (*Azozon sends src/a.ts to Alazun*), fact `z<src/a.ts> gavonal.`:

- Hold already, with no new row: `zazozon d<src/a.ts> vobohal balazun hwuval.`, `zazozon dual gavonal vobohal balazun hwoval.` (and not for `bahelan`, nor for a send with no recipient), `zazozon d<src/a.ts> vobohal hwuval.`, `zazozon d<src/a.ts> vobohal balazun bahelan bal hwoval.`
- Missed silently (`none`, nothing in `left`): a set whose act names fewer roles (`zazozon dual gavonal vobohal hwovul.`, `dual gavonal vobohal hwovul.`), and a set beside a list (`zazozon dual gavonal vobohal balazun bahelan bal hwovul.`). A host runs a command unless the check says *forbidden*, so a missed ban lets the command run. Cause: `Translator.individuals` holds names and first-mention nouns, not literals, so `templateClaims` pools no instance with the payload for `sayStands` to fit. The reading is taught: permission-consent.md#say-reach, *over a list or an every, the say word applies to each member, a ban included*.
- `beyond`, reported in `left`: two universals in one clause (`zazozon dual gavonal vobohal bual geyel hwovul.`, `join.everythingBut` `noRow`), a set grant under an *if* (`frameCombination`).

## Decisions settled

- **What the claim form takes** (autonomous, code shape): the command's `Claim`, the agent's name word, and per role the value the host resolved, a name word or a payload with its `kind` and `folders`. The claim's own noun gives the value's kind, so *the file* needs no `kind`.
- **A role with no value that names no one thing** (a common noun, a pronoun, a list, a blank) (autonomous, following the grammar): `beyond`, naming the role, never `silence`. A ban over a set cannot be tested against *some file*, and a host that runs a command unless it is forbidden must not read that as silence.
