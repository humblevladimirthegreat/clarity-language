**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).

## Work map

- D1 `--impact NAME…` input and row selection: C1
- D2 rows in view: C1
- D3 teaching sections, marked when a block shows a row in view: C1
- D4 doc example counts, `find.mjs` command, `--from REV` form, kinds not searched: C1
- D5 `allowed` construction rows with no example: C1
- D6 other rows reached through witnesses: C1
- D7 links in, grouped, with the `page-refs` command: C1
- D8 rejections and decisions: C1
- D9 generated views, with the help's field rules: C1
- D10 hand-written engine tables: C1
- D11 never fails, long list to `tmp/logs/grammar-rows-impact.txt`: C1
- D12 a test holding each section on one grammar file's rows: C1
- D13 comparison with `simplify-joins-front-joins`' *Pages:* and *Code:*: C2
- D14 follow-ups for each possible omission: C2
- D15 comparison with one landed story's merge: C2
- D16 misses and noise fixed, unrevealable misses named in the help: C2 (fixes land in C1's files)
- D17 the help's sentence on new forms: C1
- D18 `grammar-tables.md` *Tools* bullet: C3
- D19 `grammar-tables.md` *Changing a family with rows* begins with `--impact`: C3
- D20 `planning.md` *How a story is built*, by the comparisons' result: C3
- D21 `npm run verify -- --changed` passes: every cluster

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the mode (code).** D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D17 and D21. Files: `scripts/lib/grammar-rows-impact.ts` (new), `scripts/lib/grammar-rows-impact.test.ts` (new), `scripts/grammar-rows.ts` (flag `impact`, `Args.impact`, `parseArgs`, `run`, imports; lines 53-237, 968-987), `scripts/page-refs.ts` (export `grammarRefs`, line 130).
2. **C2, the comparisons.** D13, D14, D15, D16 and D21. Runs `--impact` on `joins/*` files and on one landed story's rows; writes the sorted differences into this handoff, follow-ups into `docs/backlog/follow-ups.md`; each fix goes into C1's files.
3. **C3, the docs.** D18, D19, D20 and D21. Files: `docs/meta/grammar-tables.md:113-157`, `docs/meta/procedures/planning.md:47-68`.

## Open files

none.

## Facts

- Generators and the row fields they read (an `Explore` survey of their sources, phase 1):
  - `grammar-rows --render --write`: page blocks from raw `GRAMMAR_FILES` (constructions, families, pairExceptions) at `rowSite`/family `anchor`; nearly every construction field shows; the stamp hashes every field but the words-only ones (cite, quote, anchor, note, decision, advice, summary, memberEntries, message, messageAt). Trait badge: a family row's `traits`, `members[]`, `forms[]`.
  - `unassigned-rows --write`: rows with status `open` or `closed` (expanded), and every `wordRules[].exceptions[]`.
  - `grammar-exceptions`: word-rule `exceptions`, a partner with `unlessEnding` or `except`, a template item with `except`, a family with `order !== "text"`, `remark` or `operand`, member `cases`, the file's `pairExceptions`; also `JOIN_ARITY` idioms (not rows).
  - `grammar-sets`: `ids.generated.ts` from a row with `message` (id `rejection ?? id`) and `unruledMessages`; `sets.generated.ts` from form tables, never row fields.
  - `realizer-tables`: reads no row; it scans `src/realize/*.ts` and `src/parse/gloss-leaf*.ts` for `*Entry(` exports. So no row field triggers it: a kind of thing the report does not see.
  - `cheat-sheet-blocks`: family rows through `PROFILES` (`order`, `orderCite`, `remark`, `escapes`, `holderSeam`, `operand`, `textCites`, member `claims`, `escapes`, `cases`, `anchor`), plus `JOIN_ARITY`, `BOUNDARIES`, `DISCOURSE_SLOTS`.
- Engine tables: `src/parse/scope-profiles.ts` `PROFILE_TABLE` entries are `{ fromRows: "<family>" }` or hand-written profiles; `boundaries.ts` rows are by nested kind, with a column per family's `boundaryColumn`; `discourse-slots.ts` slots, which a family reaches through `carries.slot`.
- `page-refs.ts` `grammarRefs(page)` gives `PageRef { file, line, id, how, context }` for a grammar page key (`pageKeyArg`).
- `find.mjs` takes `--batch FILE --json` (one JSON object keyed by label) and `--construction /regex/`; paths `docs/grammar src/spec/fixtures`.

## Decisions settled

1. **How the mode gets example hits.** Autonomous (Code shape): one `find.mjs --batch` pass, one query per construction id, over `docs/grammar` and `src/spec/fixtures`, read as JSON; the module takes the hits through a dependency so its test stubs them.
2. **`realizer-tables` in section 8.** Autonomous (Code shape): it reads no row, so the report always lists it as *not from rows* and the help names it among what the report does not see.
