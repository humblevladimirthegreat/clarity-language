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
- A file in `src/realize/` other than `meaning.ts` imports only what the allowlist names, so `meaning.ts` is the only way from a reading to the realizer; test files may import anything (`src/realize/meaning.test.ts`). What it imports from the parser is the glosser's label functions and tables ([leaf labels](#leaf-labels)): each takes a stem, a spelling or a series and gives an English label, never a reading. It reads every other closed spelling through the lookups of `src/forms/inventory.ts`, in the inventory of the tables it is given, never the default inventory itself.
- A reading rule the realizer must follow but may not import, it keeps its own copy of, and a test holds the two equal (`src/realize/meaning.test.ts`).

### Leaf labels
<a id="leaf-labels"></a>

The realizer takes each leaf's English label from where the glosser takes it, so the two never label one shape two ways:

- A word's root gloss comes from the gloss index (`src/realize/words.ts`).
- A number word's label is the glosser's `numberLabel` (`src/parse/morph-gloss-labels.ts`), called with the stem the realizer rebuilds from the view's number and marker (`numberStem` in `src/realize/numbers.ts`). Its ending's suffix, a blank, a scale word and a fraction are the glosser's `numberEndingSuffix`, `numberBlankLabel`, `scaleLabel` and `fractionLabel` (`src/parse/morph-gloss-tables.ts`).
- A hook's label is the glosser's table for its series (`extraNoun`, `hookInClause`, `spanHookGloss`), a hooked join's hook is `hookedJoinHookLabel`, and a join's label is `fenceJoinLabel`.
- Inside a titled phrase (`NAME[…]`), `namedInPackage` drops the `.named` a hook's label carries alone.

The realizer decides only *when* a label applies, from the view: whether a minus number is a fraction (right after a plain noun or count, as the glosser decides it from the word before), whether a digitless number is a scale word, whether a number is a blank. `spell` keeps only a line that glosses back to the label, so a decision that drifts from the glosser's fails the round trip as a `noSpell` gap rather than passing silently.

## Canonical choices

Where the grammar allows several forms with the same meaning, the realizer writes one. Each choice is stated on its grammar row's `prefer` ([what a row holds](grammar-tables.md#rows)), and the realizer reads the row when it writes the part ([code](#code)). `npm run round-trip -- --prefer` checks against the row's own witnesses that its preferred form is the one the round trip writes back (`src/round-trip/prefer-witnesses.test.ts`). A choice must give a text that [equal readings](interpreter.md#equal-readings) finds the same as the original; when none does, the part is a gap.

Some choices stay code:

- **A condition, a rewrite or a label.** A choice that depends on the sentence or that rewrites the words is a function, which the row names in `prefer.realize` ([code](#code)).
- **A family form.** A key that is a frame family's form, not a construction row, has no row to hold a `prefer`, so its choice stays in the code that writes it.
- **No field.** A choice no row states, a gloss label, the order of the positions and the order of the words within one position stay code.
- **A gated site.** Where the callers write a word on one side of its host only, a row that names the other side is a `noRule` gap, not a misplaced word.

**The placement check.** A word goes first where its row's `preferSlot` puts it, and `realize` checks the line as it checks every line: the spelled line must gloss back to the realized gloss (`spellGloss`), else the parser attaches some word to another part. Then the realizer moves one word at a time to the next position `PLACEMENT_FALLBACKS` (`src/realize/body-order.ts`) allows for the word's position, each fallback citing the page that allows the word there, and keeps the first line that reads back (`src/realize/placement.ts`). A word with no fallback that reads back leaves the line a `noSpell` gap. A row whose preferred place reads back otherwise in some clause keeps it as its default, with a comment naming the page that says why.

## Round trip

`realize` in `src/realize/realize.ts` takes one reading of the meaning view and returns its morph gloss with the Ageben that `spell` writes for it, or a **gap**: a kind, the key it is filed under and a detail. The kinds:

- `noRule`: the realizer has no rule for this key yet.
- `missingValue`: the view lacks what the realizer needs to choose a word, a gap in the reader.
- `noSpell`: the gloss does not spell.
- `noParse`: the spelled line does not parse to one tree.

A word's leaf gloss comes from the gloss index (`src/realize/words.ts`) or the glosser's label functions ([leaf labels](#leaf-labels)), so the realizer never writes an English label or a spelling itself.

The round trip reads each doc example as one turn of a log, so links and pronouns cross its sentences. Each example gets one verdict: `ok`, `different`, `unsettled`, `gap:<kind>` or `skipped:<reason>`.

A gap is filed under the key of the reading's first part: its first frame's key, else its first claim detail's, its first stance list's or its first link's; a reading with none of these is the bare clause, filed as `claim` (`src/round-trip/round-trip.test.ts`). A trip that is not a gap is filed under the key of its first reading, or of the first reading that differs.

A new frame family or kind of claim detail gets a family file of its own ([adding a family](#code)).

**The ratchet.** The ratchet holds an ok list (one line per `ok` trip), a count of failed trips per key, and the accepted notes. Its rules (`src/round-trip/round-trip.test.ts`; rule 2 over the whole corpus, `src/round-trip/round-trip-ratchet.test.ts`):

1. A failed trip counts once under the key of every part of every one of its readings (a reading with no parts counts as `claim`), not under the key it is filed under, which moves as the realizer gets further into a trip.
2. The test fails when a trip on the ok list is no longer `ok`, or when a key with no failures gains one.
3. A listed id that no longer occurs in the corpus is not a failure, so an edited example that stops round-tripping is caught only by the key counts, as a new example is.
4. The unit that improves the counts lowers the ratchet to them with `npm run round-trip -- --lower`.
5. A key that already has failures can rise without failing the test, when trips that stopped at an earlier item now get further. The unit that causes the rise records it with `npm run round-trip -- --lower --accept KEY … --reason TEXT`, so later units see the reason instead of tracing the rise again.
6. A key at 0 can't be accepted, because its rise means an `ok` trip failed. The [variant ratchet](#variants) is the exception: its corpus gains texts the docs do not hold, so it accepts a key at 0 when no listed trip failed, since the rise then comes from texts new to the corpus.
7. A key the ratchet has never held can: the unit that adds it checks that no listed trip failed and that every trip filed under the key is `ok`, then accepts it the same way. So can a new key whose failing trips an open story names as its own to fix: the reason names that story, the key is held at its count so any further rise still fails, and that story's fix lowers it.
8. A note applies only while its key is stored at the count the note names, and is dropped when the key is lowered again.
9. `npm run round-trip -- --check` runs the same comparison as `--lower` and changes no ratchet file; it exits non-zero on a listed trip that is no longer `ok` or a key that rose or is new.

When the key counts conflict in a merge, take `main`'s side and rerun `--lower` ([rebasing onto `main`](procedures/conducting.md#rebasing-onto-main)).

When risen keys have built up unsorted, compare each risen key's trips (`npm run round-trip -- --detail KEY`) in the main tree and in a temporary worktree at the commit that last changed the key counts. A text that is new since then is coverage, to accept; a text that was there and passed is a regression, to fix. A trip counts under every one of its part keys, so one new failing text raises several keys.

A trip stops at its first gap, so a key's count in the default run is only a lower bound. `npm run round-trip -- --all-gaps` records every gap instead, and writes a placeholder for each failed part so that the rest of the reading is still written. A gap is *nested* when a part inside its item failed first, or when it sits inside an item that already failed: its failure may come from a placeholder, so the counts keep nested gaps apart.

### Probes

Before opening a realizer file, run `npm run -s outline -- src/realize --exports` (`src/round-trip` likewise). `npm run realize` shows a text's meaning view and realization or spells a gloss as the realizer does, and `npm run spell-docs` lists the doc glosses that do not spell. Triage of a key starts with `npm run round-trip -- --tally KEY`, then `--detail`. Before work that depends on spelling or on a reader field, run one probe over a few samples: a gloss that does not spell, or a field missing from the view, is a blocker to plan around, not to find mid-unit.

### Reader fields

`npm run reader-fields` lists, over the doc-example corpus, each word's typed fields that its reading part's meaning view does not carry, per part key and field, keyed as the round trip keys them. It is a report for planning a frame or detail family, not a test: a row is a field to triage before the unit starts.

### Trip cache

`npm run round-trip` keeps each trip by its text in a file under `tmp/cache/`, one per mode: `round-trip-trips.json`, and `round-trip-variants-trips.json` under `--variants`. The file also keeps each step of the variant corpus that parses: a doc text's turn, an original's gloss, a text's slot values, an example's slot and context candidates, a candidate's verdict and gloss, a context candidate's rejection, and whether a variant reads the same as its original. A trip depends on its text and the engine, never on the page around it, so after a page edit a run reads, realizes and judges only the texts that changed. A kept trip is served with the `source` of the entry it is served for. The functions of `src/round-trip/` take the cache as an optional parameter and do no file access for it (`src/round-trip/trip-cache.ts`); `npm test` calls them without one, so the ratchet test checks the uncached path.

- **What drops it.** The file is kept under a fingerprint of everything a trip reads: the import closure of the trip's modules and of the lookahead cache, the `data/` folder, `package-lock.json` and Node's version, hashed by the build job cache's recipe (`scripts/lib/trip-cache-file.ts`). A change to any of them drops the whole file; a grammar page or a ratchet file does not (`scripts/lib/trip-cache-file.test.ts`). A run saves only the entries it used, so the texts no longer in the corpus drop out, and writes nothing when it used exactly what the file held.
- **Modes.** `--detail` needs each gap trip's error for its `at:` frames, which the cache does not keep, so it runs with no trip cache, as `--all-gaps` and `--prefer` do.
- **`--no-cache`** runs with neither the trip cache nor the [lookahead cache](parser-pipeline.md#lookahead-cache), for a run to compare against. Deleting `tmp/cache/round-trip-trips.json`, `tmp/cache/round-trip-variants-trips.json` and `tmp/cache/lookahead.json` clears both; it costs only the next run's time.

## Code

The realizer's rules live in family files, one file per family, so the files that dispatch to a family do not grow when one is added. A family joins its table by exporting an entry, a constant built by the table's helper.

- An entry is one line, `export const NAME = <table>Entry(…`, in `src/realize/*.ts` or `src/parse/gloss-leaf*.ts`, not a test file. `npm run realizer-tables -- --write` lists each entry in a generated file, which holds exactly the entries (`src/realize/tables.test.ts`); the build fails when a generated file is out of date.
- A key that no entry claims is a `noRule` gap, as is a part whose family returns false (`src/round-trip/round-trip.test.ts`).
- Each consumer builds its table the first time it is called, never while its module loads, since a table built at load would read an entry that is not set yet. Two entries that claim one key fail a test instead of giving a wrong reading (`src/realize/tables.test.ts`).
- A piece is a function of the `BodyContext` that returns its position's words, and a position holds one piece. A new piece goes in a new `body-<name>.ts` file; one that needs something the context lacks also adds the field to `BodyContext` and fills it in `bodyPieces`.
- A new position is a hand edit to `body-order.ts`: the position with its anchor, and its place in both orders. That changes the clause order, which the grammar rarely does, so the plan names the one unit of a phase allowed to make it.
- Hosted content has one set of writers, `HostedWriters` in `src/realize/frames.ts`: a clause as its stand-in word or a point-back, a cite span and an opaque span, each on a letter. The frame slots carry them (`slots.writers`), so every frame realizer and the claim writer write a hosted clause, cite or opaque span the same way (`hostedLandmark` for a `bl-` word), and a rule that cannot write one is a gap under its own key, never a writer left out. Before the stand-in words are made, and in a clause join, the clause writer writes none.
- A site reads its row's `prefer` each time it writes, so a row edit changes the text with no code edit (`src/realize/rows.test.ts`).
- A choice with a condition, a rewrite or a label names its function in `prefer.realize`, which `REALIZE_FNS` ([`realize-fns.ts`](../../src/realize/realize-fns.ts)) ties to its function and to a `why`, one line on why it stays code, as the parser's [`PREDICATE_FNS`](grammar-tables.md#functions-that-stay) does (`src/realize/realize-fns.test.ts`).
- The reader puts `wohevem` ([knowing.md#when-unsure](../grammar/beginner/knowing.md#when-unsure)) on the frame of the word it marks, as an `unpicked` detail. A word writer passes the frame through `unpickedPieces` in `src/realize/unpicked.ts`, so the marker's word goes right before the marked word, in the same unit; before the tie `zoem` or a hooked join on `-m`, the marker is in the list part's `details` and goes right before the join word (`src/realize/unpicked.test.ts`). A writer that does not do this leaves the frame as a `noRule` gap.
- A leaf's candidate forms keep the leaf families' order, and a family that marks its forms `last` stops the families after it, so the order changes what a leaf spells as. A new family takes a free order number between its neighbors, and `tableOf` sorts the families by number and throws when two share one (`src/realize/tables.test.ts`).
- Only the tool writes a `*.generated.ts` file: a unit runs `--write` in its worktree so that its own checks see its entries, and never stages the output ([commits](procedures/conducting.md#commits)).

**Adding a family.**

1. Write the family file with its entry: `src/realize/<family>.ts` (`frames-<family>.ts`, `details-<family>.ts`, `terms-<family>.ts`, `link-<kind>.ts`, `body-<name>.ts`), or `src/parse/gloss-leaf-<family>.ts` with a free order number.
2. Write a test file of the same name (`<family>.test.ts`).
3. Run `npm run realizer-tables -- --write`.

The family edits no shared file, unless it adds a body position.

## Variants

The variant corpus (`src/round-trip/variants.ts`) tests the realizer on texts the docs do not hold. It holds two kinds of variant, each kept only when it parses and reads as one turn, deduped by gloss with the original's:

- **Slot variants.** Each doc example is changed one letter slot at a time, to every other value the corpus holds for that slot, up to `VARIANT_CAP` per example.
- **Context variants.** Each statement example is also tried in four contexts, up to `CONTEXT_CAP` per example: as a yes/no question, denied, as the sentence after the speech-act verb `varn` ([stand-in-roles.md#speech-act-verbs](../grammar/advanced/stand-in-roles.md#speech-act-verbs)), and with the first item of a `bl-` list moved to just before the join word that closes it. A phrase, a text of more than one sentence, or a reading that is not a statement gets none. A context variant's source ends in its context in brackets (`(question)`, `(denied)`, `(varn)`, `(<item> later)`).

A context candidate the parser rejects counts in no ratchet. `npm run round-trip -- --variants --rejected` lists the rejected ones for triage: a count per rejection id, then those whose rejection has no id, each a failure of its own; the full list goes to `tmp/logs/round-trip-variants-rejected.txt`.

The round trip runs on the variants with a ratchet of their own, in the same format as the doc ratchet. That run is too slow for `npm test`, so the build runs it as its `round-trip variants` job (`npm run round-trip -- --variants --check`), which fails on a rise or a lost `ok` trip, each line of it a `verify` key. The [build job cache](testing.md#build-job-cache) skips it while its inputs (the parser and rows, the reader, the realizer and the corpus) are unchanged, and `npm run verify -- --since` runs it when they changed. When it runs after a page edit alone, the [trip cache](#trip-cache) serves every trip whose text is unchanged; its file and the lookahead cache's are caches of the job's own, outside its key. A variant that reads the same as its original counts as `sameAsOriginal`: the two glosses differ, so it is a lost distinction or an unstated equivalence, triaged as a `different` trip is.

## Gaps

This section lists each meaning the grammar pages leave unsaid where the round trip needs one, with a recommendation and its confidence. The realizer skips these until a page settles them. The unit that then writes the rule puts it in a family file ([code](#code)) and lowers the ratchet ([round trip](#round-trip)).

No gap is open.
