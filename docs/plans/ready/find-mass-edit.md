# Find: mass edits of examples after a grammar change

**Status:** READY, 2026-12-08, planned by the run queue.

**Story:** `find-mass-edit.md`

**Related:** [read-ageben.md § searching by construction](../../meta/procedures/read-ageben.md#find), [grammar-tables.md § changing a family with rows](../../meta/grammar-tables.md#changing), [conducting.md § fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites), `src/find/`.

**Depends on:** nothing unlanded.

## Implementation plan

Two phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 builds the four pieces that need nothing of each other: `--from REV` with its broken-examples listing (on `--map`, the one edit flag that exists today), the new edit operations as a library, the never-rewritten marking, and the free-gloss detector. Phase 2 wires the new edit flags into the pass and the CLI, and writes the policy and tool docs from the merged code. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/`, `src/realize/` or the reader, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check. The story changes no form or reading (`find-mass-edit.md#spec`, design authority *none*).

### Fixed for every unit

Where the code stands today (checked 2026-12-08):

- **Flags and usage** live in `src/find/pass.ts` (583 lines): `FindOptions` 39–60, `FindUsageError` 93–100, `FIND_USAGE` 102, `FIND_HELP` 105–190, `BATCH_QUERY_FLAGS` 217–228, `parseFindArgs` 267–378 (`--diff` 308–310, `--word` 311–313, `--seq` 314–321, `--map` 325–331, the post-loop usage checks 358–376). `cli.ts` (137 lines) catches `FindUsageError` (21–33), runs `--diff` (41–72) and prints (`printText` 93–106, parse errors 119, exit 1 at 137).
- **The pass:** `parseFile` 427–430 calls `collectFileSpans(file, original, tables)` with no parser, so it always uses `CURRENT_PARSER`; `matchFile` 448–514 matches, calls `rewriteExample` (483) and, on `--write`, `rewriteMarkdownSpans` / `rewritePlainSpans` (501–504). `matchQuery` 381–397 returns one flat `number[]`: for `--seq` it flattens `matchSequenceHits` (`query.ts` 373–401), which returns one array per hit holding the non-gap terms' word indexes in term order; a `...` gap's words are not recorded.
- **Parsers:** `FindParser` is `examples.ts` 42 (`CURRENT_PARSER` 44–48); `collectFileSpans` (`walk.ts` 109), `collectPageSpans` (`examples.ts` 197) and `parseSpanBody` already take one. `reparseSpan` (`examples.ts` 216) always uses the current parser and tables, which is what every rewrite needs. `loadRevParser` / `importRevParser` (`rev-parser.ts` 96–149, 77–93) load the parser at REV; `pool.ts` `runTask` 53 picks `task.rev ? revParser : current`, and `worker.ts` 16–17 imports the rev module and re-parses the args.
- **Rewriting:** `rewrite.ts` (471 lines): `spliceWord` 161–306, `replacePositionCore` 310–326, `applySpanPatches` 328–335, `ExampleRewrite` 337–341 (`nextSource`, `replacements`, `reviews`), `rewriteExample` 344–375, `rewriteMarkdownSpans` 390–423 (morph glosses through `reglossMarkdown`, `src/regloss.ts` 47), `rewritePlainSpans` 426–449. `src/round-trip/variants.ts` 17 and `walk.ts` 22 import `MAP_FIELDS`, `mapSlot`, `replacePositionCore` and `spliceWord`: their signatures do not change.
- **Never rewritten, today:** spans marked `<!-- lint: fragment -->` (any `lint:` marker but `moved`) are already dropped by `collectPageSpans` (`examples.ts` 200–206, through `walkAgebenSpans`, `src/lint/ageben-docs.ts` 494–524). Struck-out `~~…~~` text, `reject` witnesses (`Reject[]`, `src/grammar/types.ts` 589) and reservation rows (`status` `open` / `closed`), and anything in `docs/meta/unassigned-reserved.md` or `docs/meta/design-decisions.md` are not skipped. `Example` (`examples.ts` 14–30) has no skip field.
- **Free glosses:** nothing detects them; only morph lines are regenerated.

The decisions the units build on:

- **`--from REV`** (`find-mass-edit.md#spec`, part 1) matches with the parser and tables at REV and rewrites against that parse; every reparse and morph gloss uses the current working tree's tables. It takes `--map`, the four new edit flags, `--write`, `--tests` and `--check-ambiguity`; with `--diff` or `--batch` it is a usage error. With no edit flag it lists the **broken examples**: those that parse at REV and fail `reparseSpan` with the current parser, each with the current reason; `--count` prints only their number. A query is optional there: with one, only examples that match it at REV are listed ([Open decisions](#open-decisions) 1).
- **The edit library** is `src/find/edits.ts`. Its entry, `planEdits(example: Example, hits: number[][], spec: EditSpec, maps: FieldMaps): ExampleRewrite`, takes one array per hit holding its terms' word indexes in term order (a `--word` hit is `[i]`), applies the `--map` splices (through `spliceWord`) and the new edits to the original parse, from the end of the span backward, and returns the `ExampleRewrite` shape of `rewrite.ts`, so `rewriteMarkdownSpans` and `rewritePlainSpans` take its `nextSource` unchanged. `EditSpec` is `{ replace?: string; order?: number[]; insertBefore: { index: number; text: string }[]; insertAfter: { index: number; text: string }[]; delete: number[] }`, indexes 1-based. With an empty spec, `planEdits` gives exactly what `rewriteExample` gives for the flattened hits.
- **`--replace TEMPLATE`** names `{raw}`, `{root}`, `{pos}`, `{ending}` and each `MAP_FIELDS` name; an unknown name, or one the word lacks, is a review for that word and no write; other text is literal.
- **`--order PERM`**: slot *i* (the place of the hit's *i*-th term) receives the word of term PERM[*i*]; words a `...` gap matched stay where they are ([Open decisions](#open-decisions) 2). PERM must be a permutation of 1..*n*, *n* the query's non-gap terms.
- **Insert and delete:** an inserted word is joined to its neighbour with the separator the span uses between those two words (a space unless the span shows another); a deleted word takes one adjacent separator with it, the following one, or the preceding one at the span's end.
- **Which hit the indexes name.** A word has no character offsets, only its whitespace-chunk `position` (`FoundWord`, `query.ts` 11–23; -1 when unplaced), so `planEdits` works on chunks, peeling punctuation as `replacePositionCore` does. `--order`, `--insert-before`, `--insert-after` and `--delete` index the hit of the run's one `--seq` query (or its one `--word` query, index `1`); more than one `--word` / `--seq` flag with any of them is a usage error, while `--construction`, `--same-clause` and the scope flags still filter. A hit whose chunks overlap an earlier hit's in the same example, a hit word that is unplaced, and a hit word that shares its chunk with another parsed word (a fused compound) each get a review for that hit and no write; `--map` and `--replace` keep acting on every highlighted word as today.
- **Never rewritten** (`find-mass-edit.md#spec`, part 5): `Example.fixed?: string` holds the reason (`struck out`, `reject witness`, `reservation row`, `unassigned-reserved.md`, `design-decisions.md`). Such an example is still matched and listed, never rewritten, and every rewrite path reports it as a review *deliberately wrong: REASON* ([Open decisions](#open-decisions) 3 and 4).
- **Free glosses:** `src/find/free-gloss.ts` exports `freeGlossNear(path: string, text: string, example: Example): string | null`, the English gloss that sits next to the example, clipped, or `null` ([Open decisions](#open-decisions) 5). The dry run and the `--write` report list each rewritten example that has one.

### Phases

- **Phase 1, the four pieces.** Units: F1, E1, K1, G1. Then the steps in [after each merge](#after-each-merge).
  - Ownership: F1 holds `pass.ts`, `cli.ts`, `pool.ts`, `worker.ts`, `rev-parser.ts` and their tests; E1 holds the new `edits.ts`; K1 holds `examples.ts`, `walk.ts`, `rewrite.ts` and their tests; G1 holds the new `free-gloss.ts`. Each has its own fixtures. They share no file.
  - Each builds on today's code and the interfaces fixed above, so none needs another's output: F1 proves `--from` with `--map`, E1 tests its library by calling `rewriteMarkdownSpans` / `rewritePlainSpans` directly, K1 refuses in `rewriteExample`, G1 is a pure function.
  - The phase ends here because the wiring reads all four.
- **Phase 2, the wiring and the docs.** Units: W1, D1. Then the steps in [after each merge](#after-each-merge), then the [dry run](#the-dry-run).
  - Ownership: W1 holds `pass.ts`, `cli.ts`, `query.ts`, `edits.ts`, the arg-split importers and their tests; D1 holds the four policy pages under `docs/meta/` and reports its `AGENTS.md` edits as text. They share no file.
  - D1 documents the flags from this plan's fixed list and the merged phase 1 code, not from W1's diff, so it needs none of W1's output.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**F1 `--from REV`: match with the old parser, list what broke** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/read-ageben.md` (*Searching examples by construction*); `docs/meta/code-layout.md` (*Splitting a file*, only if `pass.ts` passes 800 lines).
(1) Parse `--from REV` in `parseFindArgs` into `FindOptions.from`; refuse it with `--diff` and with `--batch` (add it to `BATCH_QUERY_FLAGS` handling and the check at 360–361) as `FindUsageError`s; let a `--from` run with no edit flag take no query (the check at 366–369). Add the flag to `FIND_USAGE` and `FIND_HELP`. Spec: `find-mass-edit.md#spec`, part 1.
(2) Thread a matching `FindParser` (with its tables) through `parseFile`, `scanFile`, `matchFile`, `passFiles` and `runPass` as an optional argument that defaults to the current parser; keep the current tables for `rewriteMarkdownSpans` / `rewritePlainSpans` and for every reparse. In `cli.ts`, load the parser with `loadRevParser` as the `--diff` branch does (41–72, `cleanup()` in a `finally`, `FindDiffError` → exit 2); in `pool.ts` / `worker.ts`, give scan tasks the rev module so `--jobs N` matches with the REV parser too.
(3) The broken-examples listing: with `--from` and no `--map`, each example that parses at REV and gets a reason from `reparseSpan` with the current parser is a result carrying that reason; with a query, only examples that match it at REV. Print one per line (path:line, span, reason); `--count` prints the number; `--json` gives the records.
(4) Tests in a new `src/find/from.test.ts`, with a stub `FindParser` and no git commit: a stub that accepts an old form the current parser rejects (for example, one that parses a same-length valid twin and restores each word's `raw` to the source text); with `--map`, the old form matches and is written to a temp copy of a new fixture, and a rewrite into a form the current parser also rejects is listed under `parseErrors` and left as written. The listing names exactly the broken examples of the fixture. Usage errors: `--from` with `--diff`, `--from` with `--batch`.
Run `npm test -- src/find/from.test.ts src/find/pass.test.ts src/find/pool.test.ts` and `npm run verify -- --changed`.
**May edit:** `src/find/pass.ts`, `src/find/cli.ts`, `src/find/pool.ts`, `src/find/worker.ts`, `src/find/rev-parser.ts`, `src/find/scope-diff.ts`, `src/find/from.test.ts`, `src/find/pass.test.ts`, `src/find/pool.test.ts`, `src/find/fixtures/from-old.md`.

**E1 The edit library: replace, order, insert, delete** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/read-ageben.md` (*Searching examples by construction*).
(1) Create `src/find/edits.ts` (header comment, a doc comment on each export) with `EditSpec`, `hasEdits(spec)`, `parseOrder`, `parseIndexedText` (the `N:TEXT` form) and `planEdits`, as fixed in [fixed for every unit](#fixed-for-every-unit). Spec: `find-mass-edit.md#spec`, parts 2–5. Reuse `spliceWord`, `replacePositionCore` and the chunk peeling `rewriteExample` uses (`rewrite.ts` 344–375) by import; do not edit `rewrite.ts`. Read the word's parts for `--replace` from its `FoundWord` / `LexWord` (`src/parse/types.ts` 153, 210) and the slot values `spliceWord` reads; a missing part is a review. All edits plan on the original parse and apply from the end of the span backward, so `--map` combines with the others.
(2) Tests in `src/find/edits.test.ts`: `--replace` (a template with `{root}` and literal text, an unknown name as a review), `--order` (a two-term swap, a three-term hit with a `...` gap whose words stay in place), insert before and after, delete, `--map` with `--order` on one hit, and the reviews of [fixed for every unit](#fixed-for-every-unit) for overlapping hits and an unplaced word, each on a Markdown span of a new fixture written to a temp copy through `rewriteMarkdownSpans` (the morph gloss line regenerated), on a source literal and on a TSV cell through `rewritePlainSpans`. One test shows an empty spec gives `rewriteExample`'s result.
Run `npm test -- src/find/edits.test.ts` and `npm run verify -- --changed`.
**May edit:** `src/find/edits.ts`, `src/find/edits.test.ts`, `src/find/fixtures/edits.md`, `src/find/fixtures/edits.ts`, `src/find/fixtures/edits.tsv`.

**K1 Never rewrite a deliberately wrong example** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/grammar-tables.md` (*What a row holds*, for `reject` and reservation rows).
(1) Add `fixed?: string` to `Example` (`examples.ts` 14–30) with a doc comment, and set it: `struck out` for a span inside a `~~…~~` pair (in `collectPageSpans`, from the span's offset on its line); `unassigned-reserved.md` and `design-decisions.md` for every span of those two files (by path, in `collectFileSpans`, `walk.ts` 109); `reject witness` and `reservation row` for a literal in a file under `src/grammar/` whose text equals a `reject` witness or a reservation row's spelling, from a set built once from the loaded grammar rows ([Open decisions](#open-decisions) 4): a row's `reject: Reject[]`, where `Reject` is a string or `{ text, rejection }` (`src/grammar/types.ts` 589, 334–335, 682–683), and the reservation rows `reservedEntries` selects (`src/grammar/render-reserved.ts` 222–233, `status` `open` / `closed`). A `<!-- lint: fragment -->` span is already dropped and tested for matching (`src/find/query.test.ts` 147–165); K1 adds the rewrite test. Spec: `find-mass-edit.md#spec`, part 5.
(2) In `rewriteExample`, an example with `fixed` gets the review *deliberately wrong: REASON* and no replacement; `rewriteMarkdownSpans` / `rewritePlainSpans` skip a patch whose example has `fixed`.
(3) Tests, one per kind, in `src/find/walk.test.ts` and `src/find/rewrite.test.ts`: a struck-out span and a `<!-- lint: fragment -->` span in a new fixture page are left as written by a `--map` rewrite; a span of each meta file (fixture text passed with that path) and a real reject witness and reservation row from one `src/grammar/` file are marked and left as written.
Run `npm test -- src/find/walk.test.ts src/find/rewrite.test.ts` and `npm run verify -- --changed`.
**May edit:** `src/find/examples.ts`, `src/find/walk.ts`, `src/find/rewrite.ts`, `src/find/walk.test.ts`, `src/find/rewrite.test.ts`, `src/find/fixtures/never-rewrite.md`.

**G1 The free-gloss detector** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/glosses.md` (the free gloss and where it sits).
(1) Create `src/find/free-gloss.ts` with `freeGlossNear` as fixed in [fixed for every unit](#fixed-for-every-unit) (header comment, doc comment). First survey where free glosses sit beside examples on the real pages, with `node scripts/find.mjs` listings and `grep -c` on a few pages, not whole-page reads: in Markdown, the line or lines after an example in its blockquote, a table's English column on the example's row, and an inline gloss right after the code span; in a TSV, another English cell on the example's row; in source, an English property beside the literal in the same object. Cover the shapes the survey finds, and return `null` for a morph gloss line. Spec: `find-mass-edit.md#spec`, part 5.
(2) Tests in `src/find/free-gloss.test.ts` on a new fixture page and inline TSV and source text: each shape found, a morph line that is not a free gloss, and an example with none.
Run `npm test -- src/find/free-gloss.test.ts` and `npm run verify -- --changed`.
**May edit:** `src/find/free-gloss.ts`, `src/find/free-gloss.test.ts`, `src/find/fixtures/free-gloss.md`.

**W1 Wire the edit flags into the pass and the CLI** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/read-ageben.md` (*Searching examples by construction*); `docs/meta/code-layout.md` (*Splitting a file*).
(1) Parse `--replace TEMPLATE`, `--order PERM`, `--insert-before N:TEXT`, `--insert-after N:TEXT` and `--delete N` (the last three repeat) into an `EditSpec` on `FindOptions`, with E1's parsers. Usage errors: `--order` without `--seq`; `--order`, an insert or `--delete` with more than one `--word` / `--seq` flag; an index past the query's non-gap terms (`1` only for `--word`); a PERM that is not a permutation; `--write` with neither `--map` nor an edit flag; any edit flag with `--batch` (the check at 360–361 and `BATCH_QUERY_FLAGS`). List every new flag in `FIND_USAGE` and `FIND_HELP`. Spec: `find-mass-edit.md#spec`, parts 2–4.
(2) Keep each `--seq` hit's term indexes (`matchQuery` returns `number[][]`; highlighting and listings use the flattened set as today) and call `planEdits` in `matchFile` in place of `rewriteExample` whenever `--map` or an edit flag is given, with or without `--from`. An example with `fixed` is listed with its review and never rewritten; F1's broken-examples listing leaves out examples with `fixed`.
(3) For each rewritten example, `freeGlossNear` gives its free gloss; `cli.ts` prints these under a *check the free gloss* heading in the dry run and after `--write`, with the count, and `--json` carries them.
(4) Tests in a new `src/find/edit-pass.test.ts`, through `parseFindArgs` and `scanFile` on temp copies of E1's fixtures: each edit flag with `--write` on the Markdown, source and TSV fixture; `--map` with `--order` in one run; `--from` with a stub parser and `--order`; the free-gloss report. Usage errors in `pass.test.ts` and `batch.test.ts`. Spec: `find-mass-edit.md#tests`.
(5) If `pass.ts` passes 800 lines, move the usage text and argument parsing (`FIND_USAGE` through `parseFindArgs`) to a new `src/find/args.ts` with `npm run move-decl` ([splitting a file](../../meta/code-layout.md#splitting-a-file)), as the last step.
Run `npm test -- src/find/` and `npm run verify -- --changed`.
**May edit:** `src/find/pass.ts`, `src/find/cli.ts`, `src/find/query.ts`, `src/find/edits.ts`, `src/find/args.ts`, `src/find/worker.ts`, `src/find/batch.ts`, `src/find/pool.ts`, `src/find/edit-pass.test.ts`, `src/find/pass.test.ts`, `src/find/batch.test.ts`, `src/find/from.test.ts`, `src/find/edits.test.ts`.

**D1 The policy and the tool docs** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/read-ageben.md` (*Searching examples by construction*); `docs/meta/doc-style.md` for wording.
(1) `docs/meta/procedures/read-ageben.md` (`## Searching examples by construction`, 19–40): beside **Rewriting matches** (35) and **Paths** (37), document `--from REV`, `--replace`, `--order` (with the gap rule in [fixed for every unit](#fixed-for-every-unit)), `--insert-before` / `--insert-after` / `--delete`, the broken-examples listing, the never-rewritten kinds and the free-gloss check list. Add a short subsection on rewriting examples after a grammar change with the five steps and the requirement, stated once there with its own anchor. Spec: `find-mass-edit.md#docs`.
(2) Point to that anchor from `docs/meta/grammar-tables.md` (`## Changing a family with rows`, 259–273: a numbered step after step 1, 264), `docs/meta/procedures/planning.md` (*What an epic holds* and *What a plan holds*: the measured count and the exact rewrite command when the work changes a form) and `docs/meta/procedures/conducting.md` (the tool list of *Fence automated rewrites*, 308: the new flags).
(3) Report the `AGENTS.md` edits as exact old and new text, for the conductor: the **Never by hand** bullet (136) gains the example rewrite with a link to the new anchor, and the procedure table's `read-ageben.md` row (112) names the task *rewrite doc examples after a grammar change*. Do not edit `AGENTS.md`.
Run `npm run verify -- --changed`.
**May edit:** `docs/meta/procedures/read-ageben.md`, `docs/meta/grammar-tables.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/conducting.md`.

### After each merge

1. Apply any `AGENTS.md` edit a unit reported (phase 2: D1's two), as its own commit.
2. `npm run test-doc-reads -- --write` for any new test file that `npm run test-doc-reads` lists as reading a doc.
3. One `npm test`, then the full `npm run verify` against the phase's baseline.

### The dry run

The story's Definition of Done (`find-mass-edit.md#tests`) asks for one dry run on the real docs, shown in phase 2's report, and no commit from it. After phase 2's full verify, the conductor runs two dry runs with no `--write`:

1. A `--from HEAD` run with a `--map` swap that matches examples today (for example the join-series swap of `src/find/rewrite.test.ts` 122, as a query over the default paths), with `--count` first and then the listing.
2. A `--from HEAD` run with `--order 2,1` on a two-term `--seq` query that matches examples today.

The report gives each command and its counts: matched examples, rewritten spans, parse errors, reviews (*deliberately wrong* among them), and free-gloss checks. `git status` must show no change after them.

### Rule digest (pasted into every brief)

> - The design is the story's (`find-mass-edit.md#spec`); the names, shapes and rules in the plan's [fixed for every unit](#fixed-for-every-unit) list are settled. Never change the signatures of `spliceWord`, `replacePositionCore`, `mapSlot` or `MAP_FIELDS`: `src/round-trip/variants.ts` and `walk.ts` import them.
> - Without `--from` and without a new edit flag, every pass behaves exactly as today: the existing `src/find/` tests pass unchanged.
> - No grammar page, grammar row or parser file changes in this plan. Tests use fixtures under `src/find/fixtures/` (the walker skips that folder) and write only to temp copies; never `--write` to a real page.
> - A unit that changes `src/` beyond its **May edit** files stops and reports.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline.
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for a test you wrote or changed; never the full verify, `npm run build` or `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports added, with their signatures), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, before its commit, and the tests its items name.
- **After each phase's merge:** the steps in [after each merge](#after-each-merge); in phase 2, then the [dry run](#the-dry-run).
- **The story's Definition of Done** (`find-mass-edit.md#tests`):
  - Every test the story lists passes: `--from` (F1, W1), each edit flag on the three target kinds (E1, W1), the combined run (E1, W1), each never-rewritten kind (K1), the usage errors (F1, W1).
  - The docs are edited (D1, and `AGENTS.md` by the conductor).
  - `npm run verify -- --since origin/main` passes at the end of phase 2.
  - The dry run is in phase 2's report, with no commit.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit that changes nothing makes no commit. W1's `move-decl` split, if it runs, is a commit of its own.

- **Phase 1:** about six: F1, E1, K1, G1, the test-doc-reads record if any, the consolidation.
- **Phase 2:** about five: W1 (two with the split), D1, the `AGENTS.md` edits, the consolidation.

Messages start `find-mass-edit F1:` and so on (`find-mass-edit phase 1:` for a consolidation), then the co-author line.

## Open decisions

1. **A query is optional on a broken-examples listing.**
   - The story's step 5 runs `--from REV` with no edit flag to list what is still broken; it does not say whether a query is needed.
   - **Recommendation:** no query lists every example that broke; a query keeps only those that match it at REV, which narrows a big listing to the construction the change touched.
   - Class: autonomous.
2. **The gap rule for `--order`.**
   - The story proposes that words a `...` gap matched stay in place between the moved slots, and lets the planner choose another rule.
   - **Recommendation:** keep it: slot *i* receives term PERM[*i*]'s word and gap words do not move. It is the only rule that needs no choice about where a gap's words go, and the matcher does not record them anyway.
   - Class: autonomous.
3. **Deliberately wrong examples are listed, not hidden.**
   - The story says they are never rewritten; it does not say whether a search still lists them.
   - **Recommendation:** they still match and list as today, so a count is unchanged; every rewrite path refuses them with a review naming the reason, and the broken-examples listing leaves them out.
   - Class: autonomous.
4. **How a reject witness or reservation row is recognized.**
   - The walker reads `src/grammar/` files as plain string literals and knows no row fields.
   - **Recommendation:** by value: a literal in a file under `src/grammar/` whose text equals a `reject` witness or a reservation row's spelling, from a set built once from the loaded rows. It needs no TypeScript AST and stays right when a row file is reshaped; a valid example that happens to equal a witness's text in the same file is the only miss, and it is refused, not rewritten wrongly.
   - Class: autonomous.
5. **What counts as a free gloss next to an example.**
   - The story asks for a hand-check list of rewritten examples whose free gloss sits next to them.
   - **Recommendation:** the shapes G1's survey finds on the real pages (blockquote lines after the example, a table's English column, an inline gloss after the code span, a TSV English cell, an English property in the same source object); the list errs toward listing, since it only asks for a look.
   - Class: autonomous.
6. **Positional edits act on one query's hits, and refuse what they cannot place.**
   - Words carry a whitespace-chunk `position`, not character offsets, and today the matcher merges every query's hits into one set, so overlapping hits and several `--seq` queries have no defined order or slot.
   - **Recommendation:** the rule in [fixed for every unit](#fixed-for-every-unit) (*Which hit the indexes name*): one `--word` / `--seq` query per positional edit, and a review, never a guess, for an overlapping hit, an unplaced word or a shared chunk. The broken-examples listing then hands those to the hand fix.
   - Class: autonomous.
