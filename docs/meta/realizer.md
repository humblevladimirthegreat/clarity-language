# Realizer

<!-- retie: skip -->

The realizer takes a reading and writes an Ageben text that says the same thing. The round trip checks it: read a doc example, realize each reading, read the result again, and compare the two readings with [equal readings](interpreter.md#equal-readings). A pass shows that the reading holds the whole meaning of the text. A failure shows a place where the meaning still lives only in a word's spelling.

The realizer writes Ageben for a reading; it never decides what a reading means.

The realizer is in `src/realize/`, and the round trip in `src/round-trip/`.

## Meaning view

The realizer never reads a reading directly. It reads the **meaning view**: a copy of the reading with its form taken out, made by `project` in `src/realize/meaning.ts`. If the realizer could see the parsed words, it could copy their spellings, and a round trip would pass without the reading holding the meaning. With the words taken out, any meaning missing from the reading shows up as a wrong word in the realized text.

- No object in the view has a `raw` field, the mark of a parsed word (`src/realize/meaning.test.ts`).
- [Reader rule 3](interpreter.md#reader-rules) leaves the order of an unsettled pair open, so the view keeps the order the text gave and the realizer never picks one (`src/realize/meaning.test.ts`).
- The identities the view keeps (a thing's roots, a name, a literal's payload, a number's stem) are spellings by design: a different root or name is a different thing, not a different way to say the same thing.
- The view drops the `unread` list: a reading with an unread construction is marked `unread`, and the round trip skips it with that reason, since its reading is known to be incomplete.
- A file in `src/realize/` other than `meaning.ts` imports only what the allowlist names, so `meaning.ts` is the only way from a reading to the realizer; test files may import anything (`src/realize/meaning.test.ts`).
- A reading rule the realizer must follow but may not import, it keeps its own copy of, and a test holds the two equal (`src/realize/meaning.test.ts`).

**Number glosses.** A number's stem is an identity the view keeps, so the realizer writes a number word's gloss label itself (`src/realize/numbers.ts`) and does not import the glosser's `numberLabel`, which is outside the import rule. `spell` keeps only a line that glosses back to the label, so a label that drifts from the glosser's fails the round trip rather than passing silently.

## Canonical choices

Where the grammar allows several forms with the same meaning, the realizer writes one. Each choice is stated on its grammar row's `prefer` ([what a row holds](grammar-tables.md#rows)), and the realizer reads the row when it writes the part ([code](#code)). `npm run round-trip -- --prefer` checks that the row's preferred form is the one the round trip writes back (`src/round-trip/prefer-witnesses.test.ts`). A choice must give a text that [equal readings](interpreter.md#equal-readings) finds the same as the original; when none does, the part is a gap.

Some choices stay code:

- **A condition, a rewrite or a label.** A choice that depends on the sentence or that rewrites the words is a function, which the row names in `prefer.realize` ([code](#code)).
- **A family form.** A key that is a frame family's form, not a construction row, has no row to hold a `prefer`, so its choice stays in the code that writes it.
- **No field.** `preferSlot` holds one position, so a second place for one row stays code, as do a choice no row states, a gloss label and the order of the positions.
- **A gated site.** Where the callers write a word on one side of its host only, a row that names the other side is a `noRule` gap, not a misplaced word.

## Round trip

`realize(view, tables)` in `src/realize/realize.ts` takes one reading of the meaning view and returns its morph gloss with the Ageben that `spell` writes for it, or a **gap**: a kind, the key it is filed under and a detail. The kinds:

- `noRule`: the realizer has no rule for this key yet.
- `missingValue`: the view lacks what the realizer needs to choose a word, a gap in the reader.
- `noSpell`: the gloss does not spell.
- `noParse`: the spelled line does not parse to one tree.

A word's leaf gloss comes from the gloss index for its root, role letter and ending (`src/realize/words.ts`), so the realizer never writes an English label or a spelling itself.

`src/round-trip/round-trip.ts` reads each doc example as one turn of a log (`buildLog`), so links and pronouns cross its sentences. Each example gets one verdict: `ok`, `different`, `unsettled`, `gap:<kind>` or `skipped:<reason>`.

A gap is filed under the key of the reading's first part: its first frame's key, else its first claim detail's, its first stance list's or its first link's; a reading with none of these is the bare clause, filed as `claim` (`src/round-trip/round-trip.test.ts`). A trip that is not a gap is filed under the key of its first reading, or of the first reading that differs.

A new frame family's rules go in a `src/realize/frames-<family>.ts` file that exports a `frameEntry`, and a new kind of claim detail in a `details-<family>.ts` file that exports a `detailEntry`; `npm run realizer-tables -- --write` then lists the entry for its table ([code](#code)).

**The ratchet.** The ratchet holds an ok list (one line per `ok` trip), a count of failed trips per key, and the accepted notes. Its rules (`src/round-trip/round-trip.test.ts`; rule 2 over the whole corpus, `src/round-trip/round-trip-ratchet.test.ts`):

1. A failed trip counts once under the key of every part of every one of its readings (a reading with no parts counts as `claim`), not under the key it is filed under, which moves as the realizer gets further into a trip.
2. The test fails when a trip on the ok list is no longer `ok`, or when a key with no failures gains one.
3. A listed id that no longer occurs in the corpus is not a failure, so an edited example that stops round-tripping is caught only by the key counts, as a new example is.
4. The unit that improves the counts lowers the ratchet to them with `npm run round-trip -- --lower`.
5. A key that already has failures can rise without failing the test, when trips that stopped at an earlier item now get further. The unit that causes the rise records it with `npm run round-trip -- --lower --accept KEY … --reason TEXT`, so later units see the reason instead of tracing the rise again.
6. A key at 0 can't be accepted, because its rise means an `ok` trip failed.
7. A key the ratchet has never held can: the unit that adds it checks that no listed trip failed and that every trip filed under the key is `ok`, then accepts it the same way.
8. A note applies only while its key is stored at the count the note names, and is dropped when the key is lowered again.
9. `npm run round-trip -- --check` runs the same comparison as `--lower` and changes no ratchet file; it exits non-zero on a listed trip that is no longer `ok` or a key that rose or is new.

When the key counts conflict in a merge, take `main`'s side and rerun `--lower` ([rebasing onto `main`](procedures/conducting.md#rebasing-onto-main)).

When risen keys have built up unsorted, compare each risen key's trips (`npm run round-trip -- --detail KEY`) in the main tree and in a temporary worktree at the commit that last changed the key counts. A text that is new since then is coverage, to accept; a text that was there and passed is a regression, to fix. A trip counts under every one of its part keys, so one new failing text raises several keys.

A trip stops at its first gap, so a key's count in the default run is only a lower bound. `npm run round-trip -- --all-gaps` records every gap instead, and writes a placeholder for each failed part so that the rest of the reading is still written. A gap is *nested* when a part inside its item failed first, or when it sits inside an item that already failed: its failure may come from a placeholder, so the counts keep nested gaps apart.

### Probes

Before opening a realizer file, run `npm run -s outline -- src/realize --exports` (`src/round-trip` likewise). `npm run realize -- view TEXT` shows a text's meaning view with what the realizer writes for it, `npm run realize -- spell GLOSS` spells a gloss as the realizer does, and `npm run spell-docs` lists the doc glosses that do not spell. Triage of a key starts with `npm run round-trip -- --tally KEY`; then `--detail KEY … --per-key 1` shows one trip in full from each key, and `npm run realize -- view --key KEY --has FIELD` finds the readings that carry a field. Before work that depends on spelling or on a reader field, run one probe over a few samples: a gloss that does not spell, or a field missing from the view, is a blocker to plan around, not to find mid-unit.

### Reader fields

`npm run reader-fields` lists, over the doc-example corpus, each word's typed fields that its reading part's meaning view does not carry, per part key and field, keyed as the round trip keys them. It is a report for planning a frame or detail family, not a test: a row is a field to triage before the unit starts.

## Code

The realizer's rules live in family files, one file per family, so the files that dispatch to a family do not grow when one is added. A family joins its table by exporting an entry, a constant built by the table's helper.

- An entry is one line, `export const NAME = <table>Entry(…`, in `src/realize/*.ts` or `src/parse/gloss-leaf*.ts`, not a test file. `npm run realizer-tables -- --write` lists each entry in a generated file, which holds exactly the entries (`src/realize/tables.test.ts`), and `--check`, which the build runs, writes nothing and fails when a generated file is out of date.
- A key that no entry claims is a `noRule` gap, as is a part whose family returns false (`src/round-trip/round-trip.test.ts`).
- Each consumer builds its table from the generated list with `tableOf` the first time it is called, never while its module loads, since a table built at load would read an entry that is not set yet. `tableOf` throws when two entries claim one key, naming both files, so a clash fails a test instead of giving a wrong reading (`src/realize/tables.test.ts`).
- A piece is a function of the `BodyContext` that returns its position's words, and a position holds one piece. A new piece goes in a new `body-<name>.ts` file; one that needs something the context lacks also adds the field to `BodyContext` and fills it in `bodyPieces`.
- A new position is a hand edit to `body-order.ts`: the position with its anchor, and its place in both orders. That changes the clause order, which the grammar rarely does, so the plan names the one unit of a phase allowed to make it.
- A site reads its row's `prefer` each time it writes, so a row edit changes the text with no code edit (`src/realize/rows.test.ts`).
- A choice with a condition, a rewrite or a label names its function in `prefer.realize`. `REALIZE_FNS` ([`realize-fns.ts`](../../src/realize/realize-fns.ts)), shaped as the parser's [`PREDICATE_FNS`](grammar-tables.md#functions-that-stay), ties each name to its function by import, so renaming or removing one fails `tsc`, and gives a reason and a `why`, one line on why it stays code. Nothing calls a function through the table: the realizer calls its code directly. The test fails a `prefer.realize` of the expanded rows that is no key, a key no row names, and an entry with no function or no `why` (`src/realize/realize-fns.test.ts`).
- `npm run round-trip -- --prefer` checks each row's `prefer` against the row's own witnesses, and a row with no accept witness that the round trip writes back as itself fails (`src/round-trip/prefer-witnesses.test.ts`).
- The reader puts `wohevem` ([knowing.md#when-unsure](../grammar/beginner/knowing.md#when-unsure)) on the frame of the word it marks, as an `unpicked` detail. A word writer passes the frame through `unpickedPieces` in `src/realize/unpicked.ts`, so the marker's word goes right before the marked word, in the same unit; before the tie `zoem` or a hooked join on `-m`, the marker is in the list part's `details` and goes right before the join word (`src/realize/unpicked.test.ts`). A writer that does not do this leaves the frame as a `noRule` gap.
- A leaf's candidate forms keep the leaf families' order, and a family that marks its forms `last` stops the families after it, so the order changes what a leaf spells as. A new family takes a free order number between its neighbors, and `tableOf` sorts the families by number and throws when two share one (`src/realize/tables.test.ts`).
- Only the tool writes a `*.generated.ts` file: a unit runs `--write` in its worktree so that its own checks see its entries, and never stages the output ([commits](procedures/conducting.md#commits)).

**Adding a family.**

1. Write the family file with its entry: `src/realize/<family>.ts` (`frames-<family>.ts`, `details-<family>.ts`, `terms-<family>.ts`, `link-<kind>.ts`, `body-<name>.ts`), or `src/parse/gloss-leaf-<family>.ts` with a free order number.
2. Write a test file of the same name (`<family>.test.ts`).
3. Run `npm run realizer-tables -- --write`.

The family edits no shared file, unless it adds a body position.

## Variants

The variant corpus (`src/round-trip/variants.ts`) tests the realizer on texts the docs do not hold. The round trip runs on the variants with a ratchet of their own, in the same format as the doc ratchet. That run is too slow for `npm test`, so run `npm run round-trip -- --variants --check` after a realizer or reader change. A variant that reads the same as its original counts as `sameAsOriginal`: the two glosses differ, so it is a lost distinction or an unstated equivalence, triaged as a `different` trip is.

## Gaps

This section lists each meaning the grammar pages leave unsaid where the round trip needs one, with a recommendation and its confidence. The realizer skips these until a page settles them. The unit that then writes the rule puts it in a family file ([code](#code)) and lowers the ratchet ([round trip](#round-trip)).

- **Reach on a role pointer on `-l`** (`dwudel` → `dwodel`, `zwuzel` → `zwozel`). A new one on `-l` is written as the noun it copies, so its reach is lost, and role-parts.md#reach gives reach on `-r` and `-m` pointers only. **Recommendation (low):** that section says whether `zwozel` is *a new one, in the practiced role* or the same as `zwuzel`.
- **A role pointer that names the event's unsaid part** (`dugedel vayebel. zwuzur veruvol.`). With no filler the resolver binds the pointer to the verb, and equal readings compares an `-r` pointer by its referent alone, so `zwuzur`, `zwudur` and the resume `zayeber` all compare equal. **Recommendation (medium):** the referent of a pointer bound to its event keeps the pointer's part, from a view value the reader sets when the bind has no filler.
- **A calendar date with a digitless exponent** (`groewal`, `g_#e`). The glosser drops or respells the exponent, and no page reads `_#` with `e`. **Recommendation (low):** [special-values.md](../grammar/advanced/special-values.md) says whether `_#` with a digitless exponent is rejected, as `#-` is.
- **A rank amount in a channel's offset measure** (`zazozon thebam blagorum grogel vowurol.`). [dated-channel.md](../grammar/intermediate/dated-channel.md#counting-from-now) reads the measure as a signed time, and a rank amount says no length. **Recommendation (low):** the page decides between *the third hour* and no reading.
- **The hostless ability word on `-r`** (`hodaxor`). It glosses the same as `hodaxol` on `-l`, and no page says what `-r` means on the hostless ability root. **Recommendation (low):** [can-and-cant.md](../grammar/beginner/can-and-cant.md) settles it; if it is a plain ending, the gloss marks it as `-m` is marked.
- **A date on PLAN, LIVE or a holder seam's channel** (`thagom bl_#22,7`, `thugem bl_#22,7`). The same section dates the event when a label follows a channel word, the reader does so only on a channel that is not a holder seam's host, and LIVE takes no offset yet parses with a date. **Recommendation (medium):** PLAN dates the planned act the same way; for LIVE, reject the date or have the page say LIVE takes none.
- **`blaerl` after a channel** (`verulal theyol blaerl zugalal gagulel.`). The glosser writes it as `bl-that-clause`, as it writes `blarl`, but the parser opens no dependent clause after it, and the reader keeps it as a spelled thing on `-rl`, which the realizer cannot write. **Recommendation (medium):** the glosser glosses a `bl-` stand-in only on the series the reader takes as one, or the parser rejects `blaerl` there.
