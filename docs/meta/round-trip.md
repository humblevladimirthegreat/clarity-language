# Round trip

<!-- retie: skip -->

The round trip checks the [realizer](realizer.md) against the reader, with `npm run round-trip`.

`realize` in `src/realize/realize.ts` takes one reading of the meaning view and returns its morph gloss with the Ageben that `spell` writes for it, or a **gap**: a kind, the key it is filed under and a detail. The kinds:

- `noRule`: the realizer has no rule for this key yet.
- `missingValue`: the view lacks what the realizer needs to choose a word, a gap in the reader.
- `noSpell`: the gloss does not spell.
- `noParse`: the spelled line does not parse to one tree.

A word's leaf gloss comes from the gloss index (`src/realize/words.ts`) or the glosser's label functions ([leaf labels](realizer.md#leaf-labels)), so the realizer never writes an English label or a spelling itself.

The round trip reads each doc example as one turn of a log, so links and pronouns cross its sentences. Each example gets one verdict: `ok`, `different`, `unsettled`, `gap:<kind>` or `skipped:<reason>`.

A gap is filed under the key of the reading's first part: its first frame's key, else its first claim detail's, its first stance list's or its first link's; a reading with none of these is the bare clause, filed as `claim` (`src/round-trip/round-trip.test.ts`). A trip that is not a gap is filed under the key of its first reading, or of the first reading that differs.

A new frame family or kind of claim detail gets a family file of its own ([adding a family](realizer.md#code)).

**The ratchet.** The ratchet holds an ok list (one line per `ok` trip), a count of failed trips per key, and the accepted notes. Its rules (`src/round-trip/round-trip.test.ts`; rule 2 over the whole corpus, `src/round-trip/round-trip-ratchet.test.ts`):

1. A failed trip counts once under the key of every part of every one of its readings (a reading with no parts counts as `claim`), not under the key it is filed under, which moves as the realizer gets further into a trip.
2. The test fails when a trip on the ok list is no longer `ok`, or when a key with no failures gains one.
3. A listed id that no longer occurs in the corpus is not a failure, so an edited example that stops round-tripping is caught only by the key counts, as a new example is.
4. The unit that improves the counts lowers the ratchet to them with `npm run round-trip -- --lower`.
5. A key that already has failures can rise without failing the test, when trips that stopped at an earlier item now get further. The unit that causes the rise records it with `npm run round-trip -- --lower --accept KEY … --reason TEXT`, so later units see the reason instead of tracing the rise again.
6. A key at 0 can't be accepted, because its rise means an `ok` trip failed. The [variant ratchet](realizer.md#variants) is the exception: its corpus gains texts the docs do not hold, so it accepts a key at 0 when no listed trip failed, since the rise then comes from texts new to the corpus.
7. A key the ratchet has never held can: the unit that adds it checks that no listed trip failed and that every trip filed under the key is `ok`, then accepts it the same way. So can a new key whose failing trips an open story names as its own to fix: the reason names that story, the key is held at its count so any further rise still fails, and that story's fix lowers it.
8. A note applies only while its key is stored at the count the note names, and is dropped when the key is lowered again.
9. `npm run round-trip -- --check` runs the same comparison as `--lower` and changes no ratchet file; it exits non-zero on a listed trip that is no longer `ok` or a key that rose or is new.

When the key counts conflict in a merge, take `main`'s side and rerun `--lower` ([rebasing onto `main`](../../.runner/node_modules/story-runner/docs/conducting.md#rebasing-onto-main)).

When risen keys have built up unsorted, compare each risen key's trips (`npm run round-trip -- --detail KEY`) in the main tree and in a temporary worktree at the commit that last changed the key counts. A text that is new since then is coverage, to accept; a text that was there and passed is a regression, to fix. A trip counts under every one of its part keys, so one new failing text raises several keys.

A trip stops at its first gap, so a key's count in the default run is only a lower bound. `npm run round-trip -- --all-gaps` records every gap instead, and writes a placeholder for each failed part so that the rest of the reading is still written. A gap is *nested* when a part inside its item failed first, or when it sits inside an item that already failed: its failure may come from a placeholder, so the counts keep nested gaps apart.

## Probes

Before opening a realizer file, run `npm run -s outline -- src/realize --exports` (`src/round-trip` likewise). `npm run realize` shows a text's meaning view and realization (`view --short` only its gloss and verdict, `view -` one text per line from stdin) or spells a gloss as the realizer does, and `npm run spell-docs` lists the doc glosses that do not spell. Triage of a key starts with `npm run round-trip -- --tally KEY`, then `--detail`. Before work that depends on spelling or on a reader field, run one probe over a few samples: a gloss that does not spell, or a field missing from the view, is a blocker to plan around, not to find mid-unit.

## Reader fields

`npm run reader-fields` lists, over the doc-example corpus, each word's typed fields that its reading part's meaning view does not carry, per part key and field, keyed as the round trip keys them. It is a report for planning a frame or detail family, not a test: a row is a field to triage before the unit starts.

## Trip cache

`npm run round-trip` keeps each trip by its text in a file under `tmp/cache/`, one per mode: `round-trip-trips.json`, and `round-trip-variants-trips.json` under `--variants`. The file also keeps each step of the variant corpus that parses: a doc text's turn, an original's gloss, a text's slot values, an example's slot and context candidates, a candidate's verdict and gloss, a context candidate's rejection, and whether a variant reads the same as its original. A trip depends on its text and the engine, never on the page around it, so after a page edit a run reads, realizes and judges only the texts that changed. A kept trip is served with the `source` of the entry it is served for. The functions of `src/round-trip/` take the cache as an optional parameter and do no file access for it (`src/round-trip/trip-cache.ts`); `npm test` calls them without one, so the ratchet test checks the uncached path.

- **What drops it.** The file is kept under a fingerprint of everything a trip reads: the import closure of the trip's modules and of the lookahead cache, the `data/` folder, `package-lock.json` and Node's version, hashed by the build job cache's recipe (`scripts/lib/trip-cache-file.ts`). A change to any of them drops the whole file; a grammar page or a ratchet file does not (`scripts/lib/trip-cache-file.test.ts`). A run saves only the entries it used, so the texts no longer in the corpus drop out, and writes nothing when it used exactly what the file held.
- **Modes.** `--detail` needs each gap trip's error for its `at:` frames, which the cache does not keep, so it runs with no trip cache, as `--all-gaps` and `--prefer` do.
- **`--no-cache`** runs with neither the trip cache nor the [lookahead cache](parser-pipeline.md#lookahead-cache), for a run to compare against. Deleting `tmp/cache/round-trip-trips.json`, `tmp/cache/round-trip-variants-trips.json` and `tmp/cache/lookahead.json` clears both; it costs only the next run's time.
