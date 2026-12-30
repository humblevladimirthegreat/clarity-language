# Handoff: rulings-hooks-and-places

**Status:** IN PROGRESS, 2026-12-30, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (every idea built or dropped): C1 to C5; `## Dropped` of the story holds what phase 1 dropped or sent on.
- D2 (each sentence of the probe table is a test): C1 the parser's lines, C2 to C5 the solver's.
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): C1 to C5, each its own claims.
- D4 (own commit and ledger line for decisions 2, 3 and 4): C3 (decision 2), C4 (decision 4), C5 (decision 3).
- D5 (`npm run engine-diff -- --diff`): C5, at its end.
- D6 (`npm run sweep -- --diff`): C5, at its end.
- D7 (`npm run round-trip -- --check`): C5, at its end.
- D8 (`npm run build`): C5, by the full `verify`.
- D9 (`npm test`): C5, by the full `verify`.
- D10 (`npm run verify -- --changed`): C5, by the full `verify`.

Clusters:

- C1 (D1, D2, D3: the parser's lines): landable. `wohevem` and no other `/w/` word before a hooked join on `/h/`; `-x` on a joined adjective of the kind itself; a hook compound on a citation the dictionary lacks. Files: `src/parse/mark-context.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce-structure.ts`, `src/parse/classify.ts`, `src/grammar/joins/structure.ts`, `src/grammar/joins/universals.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/relations/of-and-locative.ts` (the claim cut in two), `docs/meta/unassigned-reserved.md`.
- C2 (D1, D2, D3: the solver's lines a page states): landable. `em` and `el`, a later hook after `am`, *between* a plural, `zexor` and `zor`. Files: `src/interpret/translate-phrase-hooks.ts`, `src/interpret/translate-reading.ts`, `src/interpret/match.ts`, `src/interpret/translate-links.ts`, their tests, and the claims in `src/grammar/hooks/in-clause.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/hooks/joined.ts`.
- C3 (D1, D2, D4: decision 2, a later hook after `el` or `em`): landable. Files: `src/interpret/translate-phrase-hooks.ts` and its test, the claim in `src/grammar/hooks/in-clause.ts`, `docs/grammar/intermediate/in-clause-hooks.md`, `docs/backlog/agent-decisions.tsv`.
- C4 (D1, D2, D4: decision 4, `zexer` and `zer`): landable. Files: the solver site of C2's `zexor`, `src/grammar/hooks/joined.ts`, `docs/grammar/advanced/hooked-joins.md`, `docs/backlog/agent-decisions.tsv`.
- C5 (D1, D2, D4 to D10: decision 3, the exact form says its looser twin): landable. Files: the solver's hook, range and number details (`src/interpret/match.ts`), `docs/grammar/intermediate/locative-relations.md`, `docs/grammar/intermediate/extra-noun-hooks.md`, `src/grammar/hooks/core.ts`, `docs/backlog/agent-decisions.tsv`; then the checks of the whole branch.

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

In this order, each with its files as the work map lists them:

1. C1: the parser's lines of D1, D2 and D3.
2. C2: the solver's lines of D1, D2 and D3 that a page states.
3. C3: decision 2, of D1, D2, D3 and D4.
4. C4: decision 4, of D1, D2 and D4.
5. C5: decision 3, of D1, D2 and D4, then D5, D6, D7, D8, D9 and D10.

## Open files

- none

## Facts

- `wohevem hexam` is refused because `isOccasionBeforeH` (`src/parse/mark-context.ts`) takes `wohevem` for an occasion word, so its token has no host.
- The idea's glosses of one pair are wrong: `dramoxaram` is *a wiped debt* and `dramomxaram` *a nearly wiped debt* (`numeric-derivation.md#null-anti-null-by-pos-0-0`), not *exactly 1,000 parts* and *about 1,000*. The pair is still an exact number before `x` and the same number with the approximate seam, which is what decision 3 is about.
- `yel zer vezuvel.` after `zazozon vezuvel.` gets *yes* today.

## Decisions settled

- The story's decisions 1 to 4, as its `## Decisions settled` gives them, less the line on `hegalom blral` (sent on, blocking).
- `hegalom blral` goes against D-10, so it is a blocking decision with a medium pick. No other line waits on it, so it is sent on as an idea and the story goes on (`conducting.md#check-items`). Autonomous.
