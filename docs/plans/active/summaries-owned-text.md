# Summaries, owned text: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (owned text on a row, family row, pair exception, member row; shared sentences): C1, open.
- D2 (noise and pending entries as owned sentences): C1, open.
- D3 (order lists, a section owned by two files): C1, open.
- D4 (listed pages, the render writes the summary line): C1, open.
- D5 (`--render` with no `--write` fails a stale summary line and shows it): C1, open.
- D6 (the bulk flag and its coverage report): C2, open.
- D7 (on a listed page, a cite may not quote a summary, and no verdict is read): C1, open.
- D8 (the stamp on a listed page): C1, open.
- D9 (`retie-docs` and `--forms` respell owned text): C2, open.
- D10 (the summary lints, the outline, the agent files and the helper prompt on a listed page): C4, open.
- D11 (the bare cite with a reason): C1, open.
- D12 (the summary-only report): C3, open.
- D13 (`causation.md` listed and rendered): C4, open.
- D14 (the docs): C5, open.
- D15 (`verify --since origin/main`): C5, open.

- C1 (D1, D2, D3, D4, D5, D7, D8, D11): landable (no page is listed, so nothing changes yet).
- C2 (D6, D9): landable.
- C3 (D12): landable.
- C4 (D10, D13): not landable (the docs do not say yet how a listed page's summary is edited).
- C5 (D14, D15): landable.

Forecast: C1 about 130k, C2 about 60k, C3 about 50k, C4 and C5 about 40k each, by `outline --cluster`, so 2 to 3 phases; the story's size of 3 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D7, D8, D11): `src/grammar/types.ts`, `src/grammar/summary-text.ts` (new, with its test), `src/grammar/render.ts`, `src/grammar/stamp.ts`, `src/grammar/check.ts`, `src/grammar/expand.ts`, `src/lint/grammar-absolutes.ts`, `src/lint/summary-verdicts.ts`, `scripts/grammar-rows.ts` (`--render`, `--summaries`), and their tests.
2. C2 (D6, D9): `src/grammar/own-summaries.ts` (new, with its test), `scripts/grammar-rows.ts` (the bulk flag), `src/retie/retie-tokens.test.ts`, `src/forms/retie.test.ts`.
3. C3 (D12): `src/grammar/summary-only.ts` (new, with its test), `scripts/grammar-rows.ts` (the report flag).
4. C4 (D10, D13): `src/grammar/causation/core.ts`, `docs/grammar/beginner/causation.md` (rendered only), `src/grammar/fixtures/expand-rows.jsonl`.
5. C5 (D14, D15): `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`.

## Open files

None yet.

## Facts

- `causation.md` is still the proof page: it has backed, noise and pending summary sentences, all from `src/grammar/causation/core.ts`, and every row that quotes its summary quotes that section's prose too.
- Both reties already respell a string literal that holds Markdown as they respell a page, tags included (`isMarkdown`, `src/retie/source.ts`; `respellSourceForms`, `src/forms/retie.ts`), so D9 is a test unless it finds a gap.

## Decisions settled

1. **Field names** (Autonomous). A row's `agentText` is a list of `{ anchor, says, name? }` (a sentence it owns) and `{ anchor, saidBy }` (a sentence another owner says). A `summaries.noise` or `summaries.pending` entry owns a sentence with `{ anchor, says, why, name? }` in place of `quote`. `summaries.rendered` lists the pages, and `summaries.order` holds `{ anchor, order }`. A bare cite is `{ anchor, noQuote: "<reason>" }`.
2. **How a sentence is named** (Autonomous). A text ref is `OWNER`, with `#NAME` where the owner has more than one sentence in the section and ` (FILE)` where another file holds the owner. A stated name keeps a shared sentence's ref right when a sentence is put in before it, which a count would not.
3. **Which file holds a section's order list** (Autonomous). The file that lists the page in `summaries.rendered`, so one page's lists stay together.
