# Handoff: rulings-stances-and-viewpoint

**Status:** IN PROGRESS, 2026-12-31, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (every idea built or dropped): C1 to C3; `## Dropped` of the story holds what phase 1 dropped or sent on.
- D2 (each sentence of the probe table is a test): C1 and C2 the parser's lines, C3 the solver's.
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): C1 and C3, each its own claims.
- D4 (own commit and ledger line for each review-later decision): C2 (decision 3). Decision 2 is sent on.
- D5 (`npm run engine-diff -- --diff`): C3, at its end.
- D6 (`npm run sweep -- --diff`): C3, at its end.
- D7 (`npm run round-trip -- --check`): C3, at its end.
- D8 (`npm run build`): C3, by the full `verify`.
- D9 (`npm test`): C3, by the full `verify`.
- D10 (`npm run verify -- --changed`): C3, by the full `verify`.

Clusters:

- C1 (D1, D2, D3: the parser's lines that a page states): landable. A hand count beside LIVE or MEMORY is refused in every clause; `blrel` after NOTIONAL and MAY; an arrow root with `th` and `e` refused on every letter that takes no `bl-` word. Files: `src/grammar/knowing/channels.ts`, `src/grammar/types.ts`, `src/grammar/traits.ts`, `src/grammar/summary-templates.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `src/grammar/hosted-kinds.ts`, `src/grammar/residue/core.ts`, `src/grammar/knowing/may.ts`, `src/grammar/roles/core.ts`, `src/grammar/compounds.ts`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/intermediate/viewpoint.md`, `docs/meta/unassigned-reserved.md`.
- C2 (D1, D2, D4: decision 3, a gravity word with a reach vowel): landable. Files: `src/grammar/roles/core.ts`, `src/parse/enforce-word.ts`, `src/parse/invalid-forms.test.ts`, `docs/grammar/intermediate/viewpoint.md`, `docs/meta/unassigned-reserved.md`, `docs/backlog/agent-decisions.tsv`.
- C3 (D1, D2, D3, D5 to D10: the solver's lines, then the checks of the whole branch): landable. *Only while* says *while*; a result of being *so very* tired; `welazem hadurom` before `hahom`; `dwam` after `zwal`. Files: `src/interpret/looser.ts`, `src/interpret/translate-result.ts`, `src/interpret/translate-result.test.ts`, the solver site of a tag on `-m` (`src/interpret/read-terms.ts`, `src/interpret/normalize.ts`), their tests, and the claims in `src/grammar/causation/because.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/pronouns/tags.ts`.

Forecast: 3 phases (C1 and C2; C3; a reader's comparison of the changed claims with the branch's checks), against size 4, so no resize. The lines are seven causes with no shared recipe, so there is no general change to weigh.

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

In this order, each with its files as the work map lists them:

1. C1: the parser's lines of D1, D2 and D3.
2. C2: decision 3, of D1, D2 and D4.
3. C3: the solver's lines of D1, D2 and D3, then D5, D6, D7, D8, D9 and D10.

## Open files

- none

## Facts

- The rows `handDepthChannel` and `handDepthChannel.live` read the scope `mainClause`, which no other row reads. The scope `clause` has a site that runs on each clause's own stance words, a clause-join member and a dependent sentence included.
- `enforceBoundRows` (`src/parse/enforce-structure.ts`) runs `landmarkLateralBound` only on a word that can host a `bl-` word (`/ɡ/`, `gl-`, `/h/`, `/th/`), so `zewuhothel`, `dewuhothel`, `vewuhothel`, `wewuhothel` and `yewuhothel` pass.
- `zazozon thebam blrel vowurol.` parses as a source of the kind `label`; the kind `date` of `HOSTED_KINDS` is `bl_#22,7` alone.

## Decisions settled

- The story's decisions 1 and 3, as its `## Decisions settled` gives them.
- Decision 2 (`guwaxawethal`) is blocking by the story's audit, with a medium pick. No other line waits on it, so it is sent on as an idea and the story goes on (`conducting.md#check-items`). Autonomous.
- `blrel` after MAY is taken, as after NOTIONAL (`dated-channel.md#counting-from-now`: after either, "a date dates the event too"). After PLAN it stays refused, as after WANT (`want-and-decide.md#whose-intention`). Autonomous, Following the design.
