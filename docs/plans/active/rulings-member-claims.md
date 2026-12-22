# Handoff: rulings-member-claims

**Status:** IN PROGRESS (2026-12-22, phase 1, preflight)
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (`npm run engine-diff -- --diff`): C1, C2; open. Start record: the baseline's `--harness`.
- D2 (`npm run round-trip -- --check`): C1, C2; open.
- D3 (`npm test`): C1, C2; open.
- D4 (`npm run build`): C1, C2; open.
- D5 (`npm run verify -- --changed`): C1, C2; open.

- C1 (D1, D2, D3, D4, D5; the story's decision 3, row 75): landable.
- C2 (D1, D2, D3, D4, D5; the story's decisions 1 and 2, row 76): landable.

Forecast: 1 phase, as the story's size says (about 95k for both clusters by `outline --cluster`, less when the pages are read by section).

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D2, D3, D4, D5): `src/interpret/steps.ts` (`claimMemberLists`), `src/interpret/steps.test.ts`, `src/interpret/translate-members.test.ts` or the row's own test, `src/grammar/hooks/core.ts` (row 75's `table`), `docs/grammar/beginner/hooks.md` (`#extra-noun`).
2. C2 (D1, D2, D3, D4, D5): `src/interpret/translate-members.ts`, `src/interpret/translate-members.test.ts`, `src/interpret/translate-body.ts` (`memberRules`), `src/grammar/relations/same-role.ts` (row 76), `docs/grammar/intermediate/same-role-words.md`, `docs/grammar/intermediate/holder.md`, `docs/grammar/beginner/predication.md` (`#existence`).

## Open files

none

## Facts

- `src/interpret/translate.ts` is not edited (the story's step 2; `rulings-solver-terms` names it). Its line 934 calls `memberClaimsOf` only with no wrap, so the claim inside a holder's view is written from `memberRules` (`translate-body.ts`), which writes a list's members inside a view already (R2-5).
- `Translator.firstMention(term, place, ctx)` is public, so B's first mention is written from `memberClaimRows` with a place of its own.
- Before any edit, `zazozon zahelan zal vowurol el blohahal blezahol blal.` answers `? zahelan vowurol.` *yes*: a verb's place list may not take the subject list's members away.

## Decisions settled

- The story's three decisions are the user's (2026-12-22): (a), (a), (a).
- With a joined subject or object beside a verb's place list, the role's list keeps its members and the place list stays whole (autonomous, following the grammar: it is what the solver does today, and two unpaired lists are kept whole).
