# Find: mass edits of examples after a grammar change

**Status:** READY, 2026-12-08, planned by the run queue. Phase 1 done 2026-12-08 (F1, E1, K1, G1; full verify PASS); next: phase 2. Settled 2026-12-08 as recommended (autonomous): a query is optional on the broken-examples listing; the `--order` gap rule (words a `...` gap matched stay in place); deliberately wrong examples still match and list, and every rewrite path refuses them; reject witnesses and reservation rows are recognized by value; the free-gloss shapes are G1's survey's, a table's English column to the left of the example included (the list errs toward listing); positional edits act on one `--word` / `--seq` query's hits and give a review for an overlapping hit, an unplaced word or a shared chunk.

**Story:** `find-mass-edit.md`

**Related:** [read-ageben.md § searching by construction](../../meta/procedures/read-ageben.md#find), [grammar-tables.md § changing a family with rows](../../meta/grammar-tables.md#changing), [conducting.md § fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites), `src/find/`.

**Depends on:** nothing unlanded.

## Implementation plan

One phase left, one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 built the four pieces (`--from REV` with its broken-examples listing on `--map`, the edit library, the never-rewritten marking, the free-gloss detector; see [built in phase 1](#built-in-phase-1)). Phase 2 wires the new edit flags into the pass and the CLI, and writes the policy and tool docs from the merged code. At the end of the phase the plan lands.

No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/`, `src/realize/` or the reader, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check. The story changes no form or reading (`find-mass-edit.md#spec`, design authority *none*).

### Fixed for every unit

Where the code stands today (checked 2026-12-08):

- **Flags and usage** live in `src/find/pass.ts` (583 lines): `FindOptions` 39–60, `FindUsageError` 93–100, `FIND_USAGE` 102, `FIND_HELP` 105–190, `BATCH_QUERY_FLAGS` 217–228, `parseFindArgs` 267–378 (`--diff` 308–310, `--word` 311–313, `--seq` 314–321, `--map` 325–331, the post-loop usage checks 358–376). `cli.ts` (137 lines) catches `FindUsageError` (21–33), runs `--diff` (41–72) and prints (`printText` 93–106, parse errors 119, exit 1 at 137).
- **The pass:** `parseFile` 427–430 calls `collectFileSpans(file, original, tables)` with no parser, so it always uses `CURRENT_PARSER`; `matchFile` 448–514 matches, calls `rewriteExample` (483) and, on `--write`, `rewriteMarkdownSpans` / `rewritePlainSpans` (501–504). `matchQuery` 381–397 returns one flat `number[]`: for `--seq` it flattens `matchSequenceHits` (`query.ts` 373–401), which returns one array per hit holding the non-gap terms' word indexes in term order; a `...` gap's words are not recorded.
- **Parsers:** `FindParser` is `examples.ts` 42 (`CURRENT_PARSER` 44–48); `collectFileSpans` (`walk.ts` 109), `collectPageSpans` (`examples.ts` 197) and `parseSpanBody` already take one. `reparseSpan` (`examples.ts` 216) always uses the current parser and tables, which is what every rewrite needs. `loadRevParser` / `importRevParser` (`rev-parser.ts` 96–149, 77–93) load the parser at REV; `pool.ts` `runTask` 53 picks `task.rev ? revParser : current`, and `worker.ts` 16–17 imports the rev module and re-parses the args.
- **Rewriting:** `rewrite.ts` (471 lines): `spliceWord` 161–306, `replacePositionCore` 310–326, `applySpanPatches` 328–335, `ExampleRewrite` 337–341 (`nextSource`, `replacements`, `reviews`), `rewriteExample` 344–375, `rewriteMarkdownSpans` 390–423 (morph glosses through `reglossMarkdown`, `src/regloss.ts` 47), `rewritePlainSpans` 426–449. `src/round-trip/variants.ts` 17 and `walk.ts` 22 import `MAP_FIELDS`, `mapSlot`, `replacePositionCore` and `spliceWord`: their signatures do not change.
- Line numbers above predate phase 1 (`pass.ts` is now 621 lines, `cli.ts` 153, `rewrite.ts` 482): grep the names.

The decisions the units build on:

- **`--from REV`** (`find-mass-edit.md#spec`, part 1) matches with the parser and tables at REV and rewrites against that parse; every reparse and morph gloss uses the current working tree's tables. It takes `--map`, the four new edit flags, `--write`, `--tests` and `--check-ambiguity`; with `--diff` or `--batch` it is a usage error. With no edit flag it lists the **broken examples**: those that parse at REV and fail `reparseSpan` with the current parser, each with the current reason; `--count` prints only their number. A query is optional there: with one, only examples that match it at REV are listed (settled; Status line).
- **The edit library** is `src/find/edits.ts`. Its entry, `planEdits(example: Example, hits: number[][], spec: EditSpec, maps: FieldMaps): ExampleRewrite`, takes one array per hit holding its terms' word indexes in term order (a `--word` hit is `[i]`), applies the `--map` splices (through `spliceWord`) and the new edits to the original parse, from the end of the span backward, and returns the `ExampleRewrite` shape of `rewrite.ts`, so `rewriteMarkdownSpans` and `rewritePlainSpans` take its `nextSource` unchanged. `EditSpec` is `{ replace?: string; order?: number[]; insertBefore: { index: number; text: string }[]; insertAfter: { index: number; text: string }[]; delete: number[] }`, indexes 1-based. With an empty spec, `planEdits` gives exactly what `rewriteExample` gives for the flattened hits.
- **`--replace TEMPLATE`** names `{raw}`, `{root}`, `{pos}`, `{ending}` and each `MAP_FIELDS` name; an unknown name, or one the word lacks, is a review for that word and no write; other text is literal.
- **`--order PERM`**: slot *i* (the place of the hit's *i*-th term) receives the word of term PERM[*i*]; words a `...` gap matched stay where they are (settled; Status line). PERM must be a permutation of 1..*n*, *n* the query's non-gap terms.
- **Insert and delete:** an inserted word is joined to its neighbour with the separator the span uses between those two words (a space unless the span shows another); a deleted word takes one adjacent separator with it, the following one, or the preceding one at the span's end.
- **Which hit the indexes name.** A word has no character offsets, only its whitespace-chunk `position` (`FoundWord`, `query.ts` 11–23; -1 when unplaced), so `planEdits` works on chunks, peeling punctuation as `replacePositionCore` does. `--order`, `--insert-before`, `--insert-after` and `--delete` index the hit of the run's one `--seq` query (or its one `--word` query, index `1`); more than one `--word` / `--seq` flag with any of them is a usage error, while `--construction`, `--same-clause` and the scope flags still filter. A hit whose chunks overlap an earlier hit's in the same example, a hit word that is unplaced, and a hit word that shares its chunk with another parsed word (a fused compound) each get a review for that hit and no write; `--map` and `--replace` keep acting on every highlighted word as today.
- **Never rewritten** (`find-mass-edit.md#spec`, part 5): `Example.fixed?: string` holds the reason (`struck out`, `reject witness`, `reservation row`, `unassigned-reserved.md`, `design-decisions.md`). Such an example is still matched and listed, never rewritten, and every rewrite path reports it as a review *deliberately wrong: REASON* (settled; Status line).
- **Free glosses:** `src/find/free-gloss.ts` exports `freeGlossNear(path: string, text: string, example: Example): string | null`, the English gloss that sits next to the example, clipped, or `null` (settled; Status line). The dry run and the `--write` report list each rewritten example that has one.

### Built in phase 1
<a id="built-in-phase-1"></a>

- **F1** (`pass.ts`, `cli.ts`, `pool.ts`, `worker.ts`, `rev-parser.ts`): `FindOptions.from`; `FindResult.reason?`, set only on the broken listing; `parseFile(file, tables, cwd?, from?)`, `scanFile(file, options, tables, cwd?, from?)`, `matchFile(parsed, options, tables, from?)`, `runPass(files, options, tables?, from?)`, `poolPass(files, options, workerUrl, revParser?)`. `passFiles` takes no parser, since it only lists files. `revCommit`, `importRevParser` and `loadRevParser` take a last `flag = "--diff"` argument that their errors name. The listing is chosen by `from && !maps` in `parseFindArgs` and in `matchFile`: W1 extends that test to every edit flag (`hasEdits`), and makes the listing leave out examples with `fixed`. With `--from` and `--values` / `--constructions` the run tallies the REV parse and does not filter to broken examples; the spec does not cover this, so it stays.
- **E1** (`edits.ts`): `IndexedText`, `EditSpec` (inserts typed `IndexedText[]`), `hasEdits`, `parseOrder(text, terms?)`, `parseIndexedText(text, flag = "--insert-before")`, `planEdits(example, hits, spec, maps)`. The parsers throw a plain `Error`; `pass.ts` wraps it in `FindUsageError` as it does for `parseMap`. `planEdits` does not know `fixed` yet: W1 makes it refuse a fixed example as `rewriteExample` does. Rules E1 settled (code shape, for D1 to document): in a move, punctuation stays in its slot and only the word moves; inserts and deletes follow the term's word wherever `--order` puts it, and inserted text sits inside the chunk's punctuation; deleting the first or last word moves its outer punctuation to the new first or last word; edits that would remove every word are a review and no write; in a template, `{raw}` and the map-field names give the value after `--map`, and `{root}` needs exactly one root, otherwise a review. No test covers the shared-chunk (fused compound) review yet: W1 adds one to `edits.test.ts`.
- **K1** (`examples.ts`, `walk.ts`, `rewrite.ts`): `Example.fixed?: string`, set to `struck out` (between a `~~` pair on one line, in `collectPageSpans`), `unassigned-reserved.md` or `design-decisions.md` (by repo path, in `collectFileSpans`), and `reservation row` or `reject witness` (a literal under `src/grammar/` equal to a rejected spelling, from `GRAMMAR_FILES` and `reservedEntries`; `reservation row` wins when both). `rewriteExample` gives a fixed example no replacement and the review *deliberately wrong: REASON* for each word the edit would have changed; hits it would not change get none, so a listing is unchanged. `rewriteMarkdownSpans` and `rewritePlainSpans` skip a fixed example's patch. Witnesses that parse: `src/grammar/roles/core.ts` (`gewuhothul`, `vwuzeduyol`).
- **G1** (`free-gloss.ts`): `freeGlossNear(path, text, example)` returns the gloss as written (markup kept, whitespace collapsed, cut at 100 characters with `…`). Shapes: in Markdown, an italic or quoted gloss right after the code span (also after `,`, inside `(…)`, or after ` = ` / ` → `); a table's first italic or quoted cell to the right that holds no code and no morph gloss, else the nearest one to the left; the first quoted line after the example in its blockquote, passing over morph lines and stopping at the next line with a code span. In a TSV, the `english` / `gloss` / `translation` / `meaning` column, else a cell that reads as an English sentence. In source, an `english`, `en`, `free`, `freeGloss`, `translation`, `meaning` or `gloss` string property of the same object literal. A morph gloss, a literal inside an array and a fenced `ageben` block give `null`.

### Phases

- **Phase 2, the wiring and the docs.** Units: W1, D1. Then the steps in [after each merge](#after-each-merge), then the [dry run](#the-dry-run).
  - Ownership: W1 holds `pass.ts`, `cli.ts`, `query.ts`, `edits.ts`, the arg-split importers and their tests; D1 holds the four policy pages under `docs/meta/` and reports its `AGENTS.md` edits as text. They share no file.
  - D1 documents the flags from this plan's fixed list and the merged phase 1 code, not from W1's diff, so it needs none of W1's output.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**W1 Wire the edit flags into the pass and the CLI** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/read-ageben.md` (*Searching examples by construction*); `docs/meta/code-layout.md` (*Splitting a file*).
(1) Parse `--replace TEMPLATE`, `--order PERM`, `--insert-before N:TEXT`, `--insert-after N:TEXT` and `--delete N` (the last three repeat) into an `EditSpec` on `FindOptions`, with E1's parsers. Usage errors: `--order` without `--seq`; `--order`, an insert or `--delete` with more than one `--word` / `--seq` flag; an index past the query's non-gap terms (`1` only for `--word`); a PERM that is not a permutation; `--write` with neither `--map` nor an edit flag; any edit flag with `--batch` (the `--batch` check in `parseFindArgs` and `BATCH_QUERY_FLAGS`). List every new flag in `FIND_USAGE` and `FIND_HELP`. Spec: `find-mass-edit.md#spec`, parts 2–4.
(2) Keep each `--seq` hit's term indexes (`matchQuery` returns `number[][]`; highlighting and listings use the flattened set as today) and call `planEdits` in `matchFile` in place of `rewriteExample` whenever `--map` or an edit flag is given, with or without `--from`. An example with `fixed` is listed with its review and never rewritten; F1's broken-examples listing leaves out examples with `fixed`.
(3) For each rewritten example, `freeGlossNear` gives its free gloss; `cli.ts` prints these under a *check the free gloss* heading in the dry run and after `--write`, with the count, and `--json` carries them.
(4) Tests in a new `src/find/edit-pass.test.ts`, through `parseFindArgs` and `scanFile` on temp copies of E1's fixtures: each edit flag with `--write` on the Markdown, source and TSV fixture; `--map` with `--order` in one run; `--from` with a stub parser and `--order`; the free-gloss report. Usage errors in `pass.test.ts` and `batch.test.ts`. Spec: `find-mass-edit.md#tests`.
(5) If `pass.ts` passes 800 lines, move the usage text and argument parsing (`FIND_USAGE` through `parseFindArgs`) to a new `src/find/args.ts` with `npm run move-decl` ([splitting a file](../../meta/code-layout.md#splitting-a-file)), as the last step.
Run `npm test -- src/find/` and `npm run verify -- --changed`.
**May edit:** `src/find/pass.ts`, `src/find/cli.ts`, `src/find/query.ts`, `src/find/edits.ts`, `src/find/args.ts`, `src/find/worker.ts`, `src/find/batch.ts`, `src/find/pool.ts`, `src/find/edit-pass.test.ts`, `src/find/pass.test.ts`, `src/find/batch.test.ts`, `src/find/from.test.ts`, `src/find/edits.test.ts`, `src/find/frames.test.ts`, `src/find/scope-diff.test.ts`, `src/find/pool.test.ts`.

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

- **Phase 2:** about five: W1 (two with the split), D1, the `AGENTS.md` edits, the consolidation.

Messages start `find-mass-edit F1:` and so on (`find-mass-edit phase 1:` for a consolidation), then the co-author line.
