# Kin numbers by closeness: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight done, C1 under way).
**Landable cut:** none (C1 changes what the parser refuses and how it reads, still without its pages).

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | closeness on `/ɡ/ /z/ /d/ /b/`, a count on `/x/ /h/ /v/` and `/y/` without `-n`, held by rows of their own | C1 | open |
| D2 | a test of the fifteen words; `growubayabal` = `growubal`, `x#1e-1` ≠ `x#e-1` | C1 | open |
| D3 | `zrowubal`, `drowubal`, `browubal` a relative, `zragel` an amount, side by side in a test | C1 | open |
| D4 | `zrowubal blazozon vowurol.` refused, the message names `zeyel growubal blazozon` | C1 | open |
| D5 | `g#-1e0` / `g#0e0` refused with advice, `x#-1e2` / `x#0e0` read, `unassigned-reserved.md` lists them open | C1 | open |
| D6 | `-m`, `-n`, `-r` on a kin number, a test each, `yrowuban` a call, `yrowubal` a shouted place | C1 | open |
| D7 | `generations.md` rewritten, Practice too | C2 | open |
| D8 | `kin-words` on `say-people-places.md` | C2 | open |
| D9 | `parts-of-speech-on-numbers` on `number-markers.md` | C2 | open |
| D10 | no page, cheat sheet, review or corpus line with the old rule | C2, C4 | open |
| D11 | the English helper's kin answers and cases | C3 | open |
| D12 | **Not chosen** in `design-decisions.md`, D-22 unchanged, **Kin pairs** bullet gone | C4 | open |
| D13 | `engine-diff -- --diff` changes only kin texts | C5 | open |
| D14 | `round-trip -- --check` and `build` pass | C5 | open |
| D15 | `verify -- --since origin/main` passes | C5 | open |

- C1 (D1, D2, D3, D4, D5, D6): not landable (the reading and the refusals without their pages).
- C2 (D7, D8, D9, D10): landable.
- C3 (D11): landable.
- C4 (D12, D10): landable.
- C5 (D13, D14, D15): landable.

Forecast: C1 one context, C2 with C4 one, the close one: 3 phases, the story's size. C3 shares no file with the rest and goes to a leaf.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6): `src/grammar/numbers/` (a new file for the generation rows, `exponents.ts`, `special-values.ts`, `markers.ts`), `src/grammar/clause/core.ts` (the `bl-` advice), `src/parse/enforce-word.ts`, `src/parse/construction-trace.ts`, `src/parse/scope.ts` (`newMemberHead`), `src/interpret/` (`value.ts`, `read-context.ts`, `read-terms.ts`, `equal.ts`, `translate-helpers.ts`), `src/realize/`, and their tests.
2. C3, a leaf (D11): `src/english-helper/` (`cases.tsv`, `analyze.ts`, `analyze.test.ts`, `detectors.ts`, `wild.tsv`), `src/generated/english-helper-baseline-items.json`.
3. C2 (D7, D8, D9, D10): `docs/grammar/advanced/generations.md` (whole), `docs/grammar/say-people-places.md` (`kin-words`), `docs/grammar/intermediate/number-markers.md` (`parts-of-speech-on-numbers`), `docs/grammar/advanced/special-values.md` (`zero-exponent`), `docs/grammar/advanced/review-advanced.md` (item 4), `docs/grammar/cheat-sheets/numbers.md` (the two generations tables), and the row text those sections own (`src/grammar/numbers/exponents.ts`, `measures.ts`, `roles.ts`, `clause/core.ts`).
4. C4 (D12, D10): `docs/meta/syntax-test-corpus.md`, `docs/meta/syntax-test-results.md`, `docs/meta/design-decisions.md`, `docs/meta/procedures/lexicon.md`.
5. C5 (D13, D14, D15): no file of its own; the checks.

## Open files

None yet.

## Facts

- Today `g#e-1` parses with no digit group (`digitlessExp` `e-1`) and `g#1e-1` with one (`exponentSign`, `exponentDigits`, `mantissa`), so the two compare apart until C1 gives both one closeness.
- `gruowamol` (`#-` with an exponent and no digit) is refused already on every letter, by `specialValueMarker`.
- `yrowuban` reads as a call and `yrowubal` as a shouted word already.
- `zrowubalx` is refused already by `numberPlural`.
- Approach check: preflight: kept, the clusters are different work, not cases of one recipe.

## Decisions settled

- **What a kin noun reads as** (autonomous, *Following the grammar*): a thing that brings in a new member, as `zeyel` does, not a number term; with `-n` a name. A number term is one constant value, so *a parent walks* and *a parent doesn't walk* would clash.
- **Which words are kin numbers** (autonomous, *Following the grammar*): a rank with one exponent and at most one whole digit group. A rank with a comma (`g#2,3e1`) or a point (`g#1.5e1`) keeps its reading of today, since the story gives it none.
- **`/y/` with `-n`** (autonomous, *Following the grammar*): `y@#-1e0` and `y@#0e0` are refused as on a noun letter, since the digit is closeness there too.

## Decisions for the user

None.
