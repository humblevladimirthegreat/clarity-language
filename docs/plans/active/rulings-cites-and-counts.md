# Rulings: cites beside a `>`, and counts in a stance word's `/b/`

**Status:** IN PROGRESS (2026-12-22, phase 1, preflight)

**Landable cut:** none (no cluster is committed yet)

## Work map

The story's three decisions carry the user's answers: 1 (b), 2 (a), 3 (a). None is left for the user.

- D1 (`engine-diff -- --diff`): C1, C2; open. The start record is the baseline's `--harness` save.
- D2 (`round-trip -- --check`): C1, C2; open.
- D3 (`npm test`): C1, C2; open.
- D4 (`npm run build`): C1, C2; open.
- D5 (`verify -- --changed`): C1, C2; open.

- C1 (D1, D2, D3, D4, D5): landable. The cite: `enforceSpanInside` lets only a bare `>` pass unmarked; the row `citeNotAgeben`, `say-people-places.md#literal-content` and its practice item.
- C2 (D1, D2, D3, D4, D5): landable. The count: a new row beside `offsetHost` for the words whose `/b/` has no job for a counted noun, `intentionHost`'s number exemption narrowed for WANT and PLAN, and each word's page.

Forecast: 1 phase (the story's size is 1), both clusters well under the split size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `src/parse/enforce.ts`, `src/grammar/spans/core.ts`, `docs/grammar/say-people-places.md`; and `docs/grammar/beginner/spans.md` only if its `#y-spans` text misses the rule.
- C2 (D1, D2, D3, D4, D5): `src/grammar/knowing/core.ts`, `src/grammar/intention/core.ts`, `src/grammar/types.ts`, `src/grammar/expand.ts`, `src/grammar/check.ts`, `src/grammar/render.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `docs/grammar/beginner/knowing.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/intermediate/residue-and-former.md`, `docs/grammar/intermediate/mirative.md`, `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/feelings.md`, `docs/grammar/intermediate/try.md`, `docs/grammar/intermediate/want-and-decide.md`, `docs/meta/unassigned-reserved.md`.

## Open files

None.

## Facts

- The survey for decision 3 (agent summaries, `find.mjs` over every doc `/b/`, probes). A counted noun keeps its job after: a channel, with or without a holder (`/b/` = the source, the grounds or the population), CAUSE (the causers), a sake word (whose stake), a say word (who says it), every hinge and relation word, exchange (the price), and an ordinary `/h/` word (its landmark).
- It has no job after, so C2 refuses it: MAY (with or without a holder), NOTIONAL, RESIDUE, FORMER, MIRATIVE, a speaker attitude (a `/th/` word on an ordinary root), `th+N`, the phase words (already, still, not yet, no longer), ATTEMPT, ABIL, WANT and PLAN. DECISION already refuses any `/b/`.
- No doc example puts a counted noun after any of the refused words; the only `/b/` after them is a date on MAY and PLAN, a time offset on WANT and PLAN, `thagom bol` (bars.md) and a wrong option on MAY (holder.md, Pick one).
- WANT and PLAN refuse a plain noun (`intentionHost`) but let the same noun through once a number follows it (`thalom blodozel grazal`): the pair's `offset` reads any noun, with no `amountOn`.
- A plain noun after the other refused words (`helam bluberem`) also parses with no reading a page teaches; it is outside the story's rulings, so it goes to the follow-ups.

## Decisions settled

- Which words refuse the count (the survey under **Facts**): autonomous, *following the grammar*, since the user's ruling 3 (a) hands the list to each word's owning section.
- WANT and PLAN keep their own row (`intentionHost`) for it: autonomous, *following the grammar*. `want-and-decide.md#whose-intention` already says neither takes a `/b/` for whose it is, and only a time measure is excepted.
