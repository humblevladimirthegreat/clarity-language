# Grammar tables

**Design authority:** the grammar pages under `docs/grammar/`. A row records what the engines do today, and where a page and an engine differ, the row follows the engine until the difference is ruled on.

The grammar tables are typed rows under `src/grammar/` that state, for one family of forms, what the parser accepts and rejects, how words combine, and what a combination means. Each row cites the page sentence it rests on and carries example sentences the build runs, so a page cannot reword a rule away and an engine cannot drift from its rows without a failure. How each engine works stays in its own note: [interpreter](interpreter.md), [solver](solver.md), [realizer](realizer.md). `npm run class-row` and `npm run solve-rows` print the reader's classification keys and the solver's translation table from the rows, and a rule still in code is a key of `PREDICATE_FNS` or `SOLVE_FNS`.

## What a row holds
<a id="rows"></a>

A grammar file holds literals only (`GrammarFile`, `src/grammar/types.ts`), with no function, no call and no computed value, which `npm run grammar-rows -- --lint` checks. Where no field can state a rule, the row names a function by id and the code stays with its engine ([functions that stay](#functions-that-stay)); a rule no field holds is reported as a missing field, never worked around with code in the file.

- **Witnesses:** the example sentences that prove a row: `accept`, `reject`, and the pairs `same` and `differ`, which must read alike or differently.

A reject witness must fail with its row's rejection (`src/grammar/check.test.ts`).

The registry of construction and rejection ids is derived from the rows (`src/grammar/registry.ts`), and an entry's anchor is its `taughtAt` or `messageAt`, else the row's first cite, else its `site` (`src/grammar/registry.test.ts`). A summary, a message or a reader note is output text (`ConstructionError`'s message, the reading prompt), so it moves between rows character for character. A rejection id the parser raises before any row carries it takes its entry from the file's `unruledMessages` until a ruling gives it a row.

The reader's classification keys live on the rows: a construction row names the key its reading gives in `reads.classKey`, else the key its id maps to in `idKey`, and a frame key is a form of its family row (`forms`). A key no row states fails, and so do two different notes for one key (`src/grammar/check.test.ts`).

- **Trait:** one of a family's scope traits, stated in its row's `traits` (`src/grammar/traits.ts`): the glossary's [seven traits](../grammar/beginner/clause.md#which-covers-which), each value taught in [how far a word reaches](../grammar/intermediate/word-reach.md); a member row states only the keys where it differs from its family.

Every family row, and every member row by its effective traits, agrees with the fields that state the same rule, and where they disagree the fix is the trait (`src/grammar/traits.test.ts`). Nothing derives from the traits yet, since the engine and the row blocks read the fields; deriving them is the idea `trait-tables.md`.

A row's `solve` entry is a template or a function by name (`{ fn }`), and a `fn` entry carries the rule texts and head terms its function writes, so the function keeps only the guard and what it computes. A `fn` is a key of `SOLVE_FNS` (`src/interpret/solve-fns.ts`), so renaming or removing one fails `tsc`, and the test fails a `fn` that is no key (`src/interpret/solve-fns.test.ts`). An entry's `table` line makes it one row of the translation table, and the rows are the table's only copy.

A construction row's `prefer` states the form the realizer writes where several forms mean the same, one [canonical choice](realizer.md#canonical-choices).

### Functions that stay
<a id="functions-that-stay"></a>

A rule that stays code is a key of `PREDICATE_FNS` (`src/interpret/predicate-fns.ts`), or of `REALIZE_FNS` (`src/realize/realize-fns.ts`) for the realizer, with a reason and one line on why, so renaming or removing one fails `tsc`. Each test fails a row's name that is no key and a key no row names (`src/interpret/predicate-fns.test.ts`, `src/realize/realize-fns.test.ts`).

- **Reasons:** `classifier` picks an outcome by first match, `reader` writes a reading rather than a rejection, `resolve` is a rule of the resolve stage, and `field` waits on a field no row has yet.

## Families with rows
<a id="families"></a>

A family is a folder under `src/grammar/`, its files named by rule group, or one file until it passes the [file size limit](code-layout.md); each file's `prose.judged` lists the pages it judges. A family row may carry only a frame key's form, with no rule of its own. A row cited only on a meta page has no block on a grammar page, and the check reads its cite on the meta page.

## Statuses
<a id="statuses"></a>

Every construction row, word rule and exception has a `status`, and the check fails one that lacks what its status needs (`src/grammar/check.test.ts`):

- **`allowed`:** accepted with a real reading; needs a cite.
- **`unruled`:** accepted with no real reading (a bare gloss, no job, or an `unsettled` reading); needs a cite.
- **`open`:** a rejection with no reading yet; needs a `note` saying what is missing.
- **`closed`:** a rejection ruled out; needs a `decision`, a D-id or an anchor on [design decisions](design-decisions.md).

A cited `allowed` row that enforces a rejection states a taught rule, so its rejection counts as ruled.

- **Reservation row:** a row with status `open` or `closed`; it needs a reject witness, or `noSpelling` when it has no form to write down, and only it carries `advice` and `site`.

A `noWord` row raises no rejection id, so a second pass (`wordShapeHit`, `src/parse/word-shape-rows.ts`) lays its `wordShape` over the word only after a failure, and the error keeps its class and gains the hit as its `shape`. The rows check holds each shape to its own row's rejects, and no shape matches a word on the grammar pages that parses (`src/grammar/word-shapes.test.ts`). The reservation rows are the generated entries of [unassigned and reserved forms](unassigned-reserved.md) (`src/grammar/render-reserved.test.ts`).

## Cites and verdicts
<a id="verdicts"></a>

A cite is `{ anchor: "page.md#id", quote }`, and the quote must stand in the anchor's section, compared with whitespace, `*` and `_` removed, so the check fails when a page loses the sentence. A row's first cite is where the row sits, and its generated block goes beside that section's agent summary.

Every sentence with an absolute (*always*, *never*, *only*, *every*, *no*) on a judged page has a verdict:

- **backed:** a row's cite quotes the sentence.
- **noise:** an entry in the file's `prose.noise`, with the quote and one clause on why the sentence states no rule.
- **pending:** an entry in `prose.pending`: the engine accepts what the sentence rules out, or no field can state the rule yet.

A noise or pending quote is checked like a cite, so a reworded sentence loses its verdict and fails until someone judges it again.

## Section stamps
<a id="stamps"></a>

Each generated row block on a grammar page carries one **stamp** line, right after its first line (`src/grammar/stamp.ts`):

`stamp: #ID | rows HASH | prose HASH | confirmed by WHO DATE, prose changed`

- **rows** is a hash of the rule-bearing content of every row, family and pair exception the block shows: every field but those that are only words about the row (cites and their quotes, notes, decisions, advice, the registry's lines; `WORDS_ONLY`), witnesses included. It is taken from a canonical dump of the rows, never from the rendered block, so a change to the block's format changes no stamp.
- **prose** is a hash of the section's prose and agent summary when the stamp was written: the heading's lines up to the next heading, with every generated block and badge left out.
- **The rest** says how the stamp was written: `first stamp by WHO DATE`, or `confirmed by WHO DATE` with `prose changed` or `prose unchanged`, against the prose hash of the stamp it replaced. WHO is `agent` in a Claude Code session and `user` otherwise.

`npm run grammar-rows -- --render` fails a block whose rows no longer hash to its stamp, with or without `--write`. Its message names the page and section, each row that changed with the fields that differ (against the block as git holds it at its stamp), the sentences those rows quote, and the section's agent summary. `--render --write` keeps a stamp line as it finds it and rewrites the rest of the block. It gives a new block its first stamp, since the new block's rows quote the section already.

**Confirming.** `npm run grammar-rows -- --confirm PAGE#ID` prints the same comparison for each block of the section the id is in, then writes a new stamp on each. Run it after editing the section's prose and agent summary, or after reading them and finding them still right. The stamp forces that look; it does not judge the sentence. A confirm with no prose change is the case to audit: `--bare-confirms` lists each block whose last confirm changed no prose or summary, with who confirmed it. A row cited only on a meta page has no block and no stamp.

## Positions and scopes
<a id="positions"></a>

A position is a site in the parse tree where a rule runs, shared by the parser and the hook-job pass (`POSITIONS`, `src/grammar/types.ts`), and not a realizer slot. A live row with a field the parser cannot read fails every parse with an error naming the row (`src/parse/enforce-rows.test.ts`).

## Tools
<a id="tools"></a>

- `npm run grammar-rows`: the rows' jobs: check, page coverage, lint, statuses, rulings, prose and render, the [section stamps](#stamps)' `--confirm` and `--bare-confirms`; `--help` lists its modes.
- `npm run unassigned-rows`: renders, writes or checks the generated entries of the unassigned page, and finds the reservation rows that take a form.
- `npm run grammar-sets`: writes the set and id inventories (`src/grammar/sets.generated.ts`, `src/grammar/ids.generated.ts`) and fails when they are stale.
- `npm run class-row`: prints a classification key's row, and the construction ids mapped to it.
- `npm run solve-rows`: prints the translation table from the rows.
- `npm run engine-diff`: records what the parser, reader, solver and realizer give for the doc examples and the round-trip corpora, and compares a later run.
- `npm run -s rejection-of`: prints, for each sentence, the value `engine-diff` records, with the matching reservation row's id after a failed word.

The build's `grammar rows` job runs the rulings, check, render and prose jobs, and its `unassigned rows` job the unassigned check, so a judged page's sentence with no verdict and a block whose stamp no longer matches its rows fail the build.

## Changing a family with rows
<a id="changing"></a>

For a family with rows, a change to what the parser accepts, rejects or how a form reads is a row change, with its regenerated views in the same change:

1. Change the row (its fields, status, witnesses and cite), with the grammar-page edit, and with the engine change when the rule is not yet read from the row.
2. Rewrite the doc examples the change breaks with `node scripts/find.mjs --from REV`, per [rewriting examples after a grammar change](procedures/read-ageben.md#rewrite-examples).
3. Run `npm run grammar-rows -- --check FILE`, then `npm run engine-diff -- --diff` against a record saved before the change: a difference you did not mean is a bug.
4. Regenerate the views: `npm run grammar-rows -- --render --write`, and `npm run unassigned-rows -- --write` when a reservation row changed.
5. Confirm each section whose stamp now fails: read its prose and agent summary against the comparison, edit what no longer says what the rows do, then run `npm run grammar-rows -- --confirm PAGE#ID` ([section stamps](#stamps)).

A new construction states its classification key on its row in the same change.

A new family row states its traits, and a new member row only the keys where it differs; `npm test -- src/grammar/traits.test.ts` checks them.

Assigning a reading to a rejected spelling removes its reservation row or makes it `allowed` with its cite, closing it gives it `closed` and a `decision`, and reopening it gives it `open` and a `note`; then run `npm run unassigned-rows -- --write`.
