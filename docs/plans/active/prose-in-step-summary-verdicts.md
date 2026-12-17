# Handoff: prose-in-step-summary-verdicts

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

Builds `prose-in-step.md#summary-verdicts`: the machinery and both reports. Judges no page.

## Work map

- D1 (summary split at a sentence end outside code spans, test with `→`, `≈`, a semicolon list, a period in a code span): C1.
- D2 (grammar file lists judged summary pages and holds noise and pending summary verdicts, as literals; `grammar-rows -- --lint` passes): C1.
- D3 (a row backs a summary sentence when a cite quotes it, while the engine rejects each reject witness): C1.
- D4 (on a judged page a summary sentence with no verdict fails, and a noise or pending quote the summary no longer holds; build unchanged with no page judged): C1.
- D5 (a `grammar-rows` flag reports each summary sentence per page and per band; totals per band in the phase report): C1.
- D6 (form-trigger report, never a gate; count per band in the phase report): C1.
- D7 (fixture test: backed, noise, pending, reworded that fails): C1.
- D8 (`grammar-tables.md#verdicts` and `grammar-docs.md#agent-summaries` state the summary verdicts and rejudging): C2.
- D9 (`npm run verify -- --changed` passes): C1, C2.
- D10 (`npm run build` clean): C2.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, code: `src/lint/grammar-absolutes.ts` (export the sentence splitter and the verdict logic), new `src/lint/summary-verdicts.ts` and `src/lint/summary-verdicts.test.ts`, `src/lint/grammar-absolutes.test.ts`, `src/grammar/types.ts` (`GrammarFile.summaries`), `src/grammar/check.ts` (cite comment), `scripts/grammar-rows.ts` and `scripts/grammar-rows.test.ts` (`--summaries`, `--form-triggers`, the gate in `--prose`), `scripts/lib/changed-scope.ts` and `scripts/lib/changed-scope.test.ts` (frame key of the new `--prose` lines). Settles D1, D2, D3, D4, D5, D6, D7, D9.
2. C2, docs: `docs/meta/grammar-tables.md` (`#verdicts`), `docs/meta/grammar-docs.md` (`#agent-summaries`). Settles D8, D9, D10.

## Open files

None.

## Facts

- `headingSummaries(markdown)` (`src/lint/agent-summaries.ts`) gives each heading with its summary text; a section's span (`pageSections`) starts at its heading, so the cite check's section text already holds the summary line.
- The build runs `grammar-rows --rulings --check --render --prose` (`scripts/lib/changed-scope.ts`, the `grammar rows` job); verify keys a line by its text before `:`, and `ROWS_FRAME_KEY` lists the frame lines.

## Decisions settled

1. **Where summary verdicts are stored.** A `summaries` field beside `prose` on `GrammarFile`, of the same shape (`judged`, `noise`, `pending`). Class: autonomous (Code shape). Reason: the epic keeps them beside the prose verdicts and checks them the same way.
2. **Where the gate runs.** `--prose` with no page (the build's run) also checks the summary-judged pages and the summary entries, printing nothing while no page is judged and no entry exists; `--summaries [PAGE|BAND…]` is the report, every stage page with no name. Class: autonomous (Code shape). Reason: the build's flags and output stay unchanged until a judging story lists a page.
3. **Which pages the form-trigger report reads.** `--form-triggers [PAGE|BAND…]`: with no name, the summary-judged pages; it also counts, per band, the unjudged stage pages, so the count is useful before any page is judged. Class: autonomous (Code shape). Reason: the epic ties the report to the judged pages; the per-band count of the rest is for the user's later decision.
