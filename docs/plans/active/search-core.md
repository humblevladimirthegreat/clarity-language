# search-core handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.
**Landable cut:** none (no cluster built yet).

## Work map

- D1 (`structural-search.md#result` in `src/search/`, browser entry bundled): C1, open.
- D2 (decisions 1, 2 and 3 built as decided: Ageben passages and queries only, `widen` and `infer` on): C1, open.
- D3 (`#headings`: each heading, its order, *Not settled*, never filed under *Asserted*): C1, open.
- D4 (`#worked-example` as a test, its passage checked in one `parse.mjs` call): C2, open.
- D5 (a test per mode heading, and *told by*, *held by*): C1, open.
- D6 (fill question returns each blank's term; yes/no returns whether any match and under which headings): C1, open.
- D7 (pronoun and topic-stretch matches, or a follow-up for what the reader does not resolve): C2, open.
- D8 (a sentence not read listed under *Not read*): C1, open.
- D9 (`#filters`: source filter, holder filter, each count): C1, open.
- D10 (the CLI `ask` flag for the grouped view, in `--help`, with a CLI test): C3, open.
- D11 (`docs/meta/structural-search.md` owns the design; `AGENTS.md` editor notes row): C4, open.
- D12 (`npm run verify -- --changed` passes): every cluster, checked at the end.

- C1 (D1, D2, D3, D5, D6, D8, D9): landable.
- C2 (D4, D7): landable.
- C3 (D10): landable.
- C4 (D11): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D1, D2, D3, D5, D6, D8, D9), the search module and its tests: `src/search/search.ts` (new), `src/search/browser.ts` (new), `src/search/search.test.ts` (new), `docs/grammar/.vitepress/config.ts` (a `@search-browser` alias, which `src/browser-entries.test.ts` then bundles). Reads `src/interpret/ask.ts`, `standing.ts`, `evidence.ts`, `in-force.ts`, `log.ts` (`readQuestion`, `Log.rejected`), `types.ts` (`Reading.unread`), none edited.
2. **C2** (D4, D7), the worked example and pronoun / topic tests: `src/search/worked-example.test.ts` (new); a follow-up in `docs/backlog/follow-ups.md` if the reader resolves a pronoun or topic case it should not miss.
3. **C3** (D10), the CLI flag: `src/interpret/cli.ts` (`conversation`, lines 320-354), `src/interpret/cli-args.ts` (`ask` spec, lines 61-80), `src/interpret/cli.test.ts` (the `ask` tests, lines 87-145); the text formatter in `src/search/format.ts` (new) so `cli.ts` only calls it.
4. **C4** (D11, D12), the meta page and the end check: `docs/meta/structural-search.md` (new), `AGENTS.md` (editor notes table row), `docs/meta/interpreter.md` (a link from [matching](../../meta/interpreter.md#matching) to the new page, if the page's links call for it).

## Open files

none.

## Facts

- `ask(question, log, host)` in `src/interpret/ask.ts` returns `Match[]` (`reading`, `entry`, `binding.blanks[{ at, term }]`, `path`, `unsettled`, `switches`); `host = { lexicon: tables, switches: { widen: true, infer: true } }`.
- `standingOf(path)` gives `Step[]` (`mode` / `owner` / `unclassified` / `unsettled`); `commitment(steps, owner?)` gives `yes` / `denial` / `no`. `Mode` order in `standing.ts`: denied, asked, directed, supposed, conditional, possible, aimed, former, ruled, scoped, unsaid.
- `evidenceOf(path)` gives `Evidence[]` (`channel`, `strength`, `source`, `hand`, `whose`, `holder`); `inForce(log)` the top-level readings in force.
- Not read: `log.rejected` (a turn that does not parse, with `error`) and any reading with `unread` entries (`Unread.construction`, `reason`).
- The CLI `ask` already takes `--widen`, `--infer`, `--json`, `--as`; fixtures `src/interpret/fixtures/paid.txt` and `paid-query.txt` hold a *who paid Ana?* log.

## Decisions settled

- **Not settled covers unclassified frames too** (Autonomous, Following the grammar): `#headings` says *a frame no standing row holds*; `commitment` returns `no` with `unclassified` or `unsettled`, and either files the match under *Not settled*.
- **The `unsaid` mode is a heading** (Autonomous, Following the grammar): `standing.ts` gives it a row, so it sits after `scoped` in `Mode` order.
- **A browser entry of its own** (Autonomous, Code shape): `src/search/browser.ts` under a `@search-browser` alias, rather than re-exported from `@interpret-browser`, so the search module stays apart from the reader's entry.
