---
{
  "status": "running",
  "epic": null,
  "priority": 0,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null
}
---
Mass edits of example sentences after a grammar change. Two halves: make `find.mjs` able to rewrite the examples a grammar change breaks, and make the editor policy require it.

**Design authority:** none for the grammar: this is tooling and editor policy, and it changes no form or reading. The tool's rules are [searching by construction](../../meta/procedures/read-ageben.md#find), which this story extends. The policy pages it edits are listed under [Docs](#docs).

## Background

`node scripts/find.mjs QUERY --map field=from:to --write` rewrites matched examples today ([rewrite.ts](../../../src/find/rewrite.ts)). It has two limits that make it unusable for most grammar changes:

1. **One parser for both sides.** It matches each example with the current parser, splices the word, then reparses the new span with the current parser (`rewriteMarkdownSpans` and `rewritePlainSpans`, through `reparseSpan` in [examples.ts](../../../src/find/examples.ts)). A span that does not reparse is left as written and listed under `parseErrors`. So the old form and the new form must both parse under one parser. Change the parser first and the old examples no longer parse, so nothing matches; rewrite first and the new forms fail the reparse. Today it works only for swaps between two forms that are both valid, or with a parser that accepts both forms for a while.
2. **Letter slots only.** `--map` splices the series, form, marker, scope, answer, stance, pointer and locus slots of a matched word (`spliceWord`). It cannot replace a whole word, reorder words, or add or drop a word, which is what a change of word order or of an obligatory particle needs.

The policy does not require the tool either. [read-ageben.md](../../meta/procedures/read-ageben.md#find) and [retie.md](../../meta/procedures/retie.md) say series-letter examples use `find.mjs --map`, and [fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites) says to commit the output alone, but nothing says a grammar change that breaks many examples must rewrite them with the tool, and nothing covers the order of the parser change and the rewrite.

The `--diff REV` pass already loads the parser and reader at an older commit ([rev-parser.ts](../../../src/find/rev-parser.ts), the `FindParser` type in `examples.ts`), which part 1 reuses.

Related idea, not in scope: `structural-search.md` (richer structural queries).

## Spec

**1. Match with the old parser: `--from REV`.** With `--from REV`, a pass parses and matches every example with the parser and reader at `REV` (the `--diff` loader), plans the edits on that parse, and checks each rewritten span with the current working-tree parser. The intended flow: edit the grammar rows and parser in the working tree, then run `find.mjs --from HEAD QUERY EDIT` (dry run), then `--write`. Without `--from`, a pass behaves as today.

- `--from` takes every edit flag (`--map` and the three below), `--write`, `--tests` and `--check-ambiguity`. `--from` together with `--diff` is a usage error.
- Splicing reads the `REV` parse's words, so `spliceWord` and the new edits take the word model from whichever parser matched; the reparse always uses the current tables.
- **Broken examples.** `--from REV` with no edit flag lists the examples that parse at `REV` and fail with the current parser, with the current parser's reason: the worklist a grammar change leaves. With `--count` it prints only the number. After a `--write`, the same run with no edit flag lists what is still broken, which is the hand-fix list.
- The code takes the matching parser as an injected `FindParser`, so tests can pass a stub parser and need no git commit.

**2. Word replacement: `--replace TEMPLATE`.** Each highlighted word is replaced by `TEMPLATE`, which may name the matched word's parts in braces: at least `{raw}`, `{root}`, `{pos}`, `{ending}`, and each `--map` field (`{series}`, `{form}` and so on). An unknown name, or a name the matched word lacks, is a review item for that word, not a write. Literal text in the template is written as is.

**3. Reordering: `--order PERM`.** On a `--seq` hit, `PERM` lists the hit's terms in their new order, 1-based (`--order 2,1` swaps a two-term hit). Words a `...` gap matched stay in place between the moved slots; the planner may choose another rule if this one proves wrong, and states the chosen one in `read-ageben.md`. `--order` without `--seq` is a usage error.

**4. Inserting and deleting: `--insert-before N:TEXT`, `--insert-after N:TEXT`, `--delete N`.** `N` is a term's 1-based index in the `--seq` hit, or `1` for a `--word` query. Each flag may repeat. Spacing around an inserted or deleted word follows the span's own spacing.

**5. Shared rules for every edit.**

- All edits of one run apply to the original parse, from the end of the span backward, as `--map` does now, so a run can combine `--map` with the others.
- Every rewritten span is reparsed with the current parser (with `--check-ambiguity`, also refused when it gives two trees). A span that fails is left as written and reported, and the rest of the file is still written, as today.
- Markdown morph glosses regenerate for each rewritten span, as `--map --write` does now. Free (English) glosses are not touched. The dry run and the `--write` report list each rewritten example whose free gloss sits next to it, for a hand check when the edit changes what the sentence says (an insert or delete usually does).
- **Never rewritten:** examples that are deliberately wrong. That means struck-out negatives (`~~`…`~~`), spans marked `<!-- lint: fragment -->`, the `reject` witnesses and reservation rows under `src/grammar/`, and anything in `docs/meta/unassigned-reserved.md` or `docs/meta/design-decisions.md`. The planner checks which of these the example walker already skips and makes it skip the rest; a test covers each.
- `--batch` keeps refusing the edit flags.

## Docs

Policy and tool docs, in the same change as the code:

- **[read-ageben.md](../../meta/procedures/read-ageben.md#find).** Document `--from`, the three new edit flags and the broken-examples listing beside **Rewriting matches**. Add a short section on rewriting examples after a grammar change: (1) measure with `find.mjs QUERY --count` and record the count; (2) make the grammar and parser change in the working tree; (3) dry run with `--from HEAD`; (4) commit the hand-made work, then run `--write` and commit its output alone, naming the command ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)); (5) run `--from REV` with no edit flag, where REV is the commit before the grammar change, and fix what it lists by hand in the next commit.
- **The requirement.** When a grammar change breaks or changes more than 5 doc examples and the edit can be written with the tool's flags, the rewrite goes through `find.mjs`, never by hand. Hand edits are allowed only for what the tool reports it could not do. An epic or plan that changes a form records the measured count and the exact rewrite command. State the rule once in `read-ageben.md`, and point to it from:
  - `AGENTS.md`: the **Never by hand** bullet gains the example rewrite, and the procedure table's `read-ageben.md` row names the task "rewrite doc examples after a grammar change";
  - [grammar-tables.md](../../meta/grammar-tables.md#changing): **Changing a family with rows** gains the rewrite step;
  - [planning.md](../../meta/procedures/planning.md): **What an epic holds** and **What a plan holds** ask for the count and the command when the work changes a form;
  - [conducting.md](../../meta/procedures/conducting.md#fence-automated-rewrites): the list of tools names the new flags.
- `find.mjs --help` and `FIND_USAGE` list the new flags.

## Tests

- `--from` with a stub `FindParser` that accepts an old form the current parser rejects: the old form matches, the rewrite writes, and a rewrite into a form the current parser also rejects is reported and not written.
- `--from` with no edit flag lists exactly the examples that broke.
- `--replace`, `--order` (including a `...` gap) and `--insert-before` / `--insert-after` / `--delete`, each on a Markdown span (morph gloss regenerated), a source literal and a TSV cell.
- A combined run (`--map` with `--order`) applies both to the original parse.
- Each never-rewritten kind is left as written.
- Usage errors: `--from` with `--diff`, `--order` without `--seq`, an index past the hit's terms, edit flags with `--batch`.

**Definition of Done:** the tests above pass; `npm run verify -- --since origin/main` passes; the docs above are edited; and one dry run on the real docs is shown in the plan's last phase report: a `--from HEAD` run with a `--map` swap and with `--order`, with its counts. The dry run must not commit.

**Files:** `src/find/rewrite.ts`, `src/find/pass.ts`, `src/find/cli.ts`, `src/find/examples.ts`, `src/find/rev-parser.ts`, `src/find/pool.ts` / `worker.ts` as the pass needs, their tests and fixtures; `docs/meta/procedures/read-ageben.md`, `docs/meta/grammar-tables.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/conducting.md`, `AGENTS.md`. Split `rewrite.ts` with `npm run move-decl` if it outgrows the [size limit](../../meta/code-layout.md).

**Settled with the user (2026-12-08):** match with the old parser (not a policy of temporary dual acceptance); add word replacement, reordering, and inserting and deleting; require the tool above 5 examples; no priority yet.

**Open decisions:** none.
