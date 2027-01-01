# Parser pipeline

<!-- retie: skip -->

**Design authority:** [`docs/grammar/`](../grammar/introduction.md) — parsers implement the docs; they do not define the language.

Library-first multi-stage parser for CLI checks, fixtures that lock the grammar docs, and later UI. Recursive / ordered-choice structure lives in Peggy and Chevrotain; TypeScript is wiring, table lookup, AST assembly, and a discourse post-pass.

What the parser never does:

- When a parse fork is not in the docs, the docs are fixed or the input is rejected; no stage backtracks across stages to paper over it.
- The word grammar's actions build a `MorphWord` only: there are no lexicon calls inside Peggy.
- Recovery is off: an illegal left fence or a binderless island throws `SentenceParseError` (`src/parse/sentence-parser.test.ts`).
- Resolve only annotates: its records sit on `ParseResult.resolve`, and the parse tree is unchanged after it.

## Closed forms follow the lexicon
<a id="closed-forms-follow-lexicon"></a>

A hosted overlay is the published root for its host plus the overlay ending: a new closed overlay spells an existing published row's root plus its ending, with no private spelling and no root coined just to host it (`src/lexicon-search.test.ts`). Vowel-series morphology (the list verb and join-relation stems, join fences, restrictor cores) is exempt, since it is keyed by `a` / `o` / `e` / `u` and not by a lexicon row.

## Overlay kinds
<a id="overlay-kinds"></a>

[`lexicon-overlays.csv`](../../data/lexicon-overlays.csv) has `kind` (taxonomy) and `gloss` (stable English tag), and the kinds are `OVERLAY_KINDS` in [`lexicon-search.ts`](../../src/lexicon-search.ts). `classify` maps `kind` → `LexReading`; morph gloss uses `gloss`.

A `/th/` row of a stance kind carries a `grade` that `stanceGrade` derives from its ending, held in no CSV column (`src/parse/overlay-grade.test.ts`).

A row of `pos` `cite` is a same-role word: every tool spells it through `overlaySpelling` / `overlayPrefix` in [`classify.ts`](../../src/parse/classify.ts), and it reads as a same-role word only inside a clause, staying the root's ordinary citation alone (`src/parse/parse.test.ts`).

Special pronouns stay published rows with a gloss, not overlay rows, until they need a parse fork.

### Adding an overlay kind
<a id="adding-an-overlay-kind"></a>

A new kind touches these places, in pipeline order. The `unpicked` kind is the worked model: grep `unpicked` to see each one.

1. **Row.** The kind in `OVERLAY_KINDS` ([`lexicon-search.ts`](../../src/lexicon-search.ts)), and its row in [`lexicon-overlays.csv`](../../data/lexicon-overlays.csv).
2. **Reading.** `overlayReading` in [`classify.ts`](../../src/parse/classify.ts) maps the kind to a `LexReading`; a kind that reads as plain `overlay`, as `unpicked` does, needs no case. A kind that takes scope gets a `FRAME_KEYS` row in [`scope.ts`](../../src/parse/scope.ts) (`overlay:mirative:stance`, `overlay:stimulus:adjective`).
3. **Host check.** A word rule in a grammar file that lists the letters the host may take (`unpickedHost` in [`knowing/core.ts`](../../src/grammar/knowing/core.ts)), the check in [`enforce-word.ts`](../../src/parse/enforce-word.ts) (`enforceUnpicked`), and each rejection id's `message` on the row that owns it ([word slots](#word-slots)).
4. **Interpreter.** The key's class row: `reads.classKey` (`overlay:<kind>:<role>`, the role by job, with its `classNote`) on the overlay's construction row in its grammar file (`overlay:unpicked:nextDescriber` in `knowing/core.ts`), or for a frame key the form on its family row (the `FRAME_KEYS` key of step 2); the rows fill `CLASSES` ([`classes.ts`](../../src/interpret/classes.ts), [classification table](interpreter.md#classification-table)); the reader rule (`unpick` in [`read-context.ts`](../../src/interpret/read-context.ts), and [`read-joins.ts`](../../src/interpret/read-joins.ts) for a join), where `coverage` ([`coverage.ts`](../../src/interpret/coverage.ts)) places the word, and the test (`classes.test.ts`).
5. **Realizer.** The writer under [`src/realize/`](../../src/realize/) (`unpicked.ts`), checked with `npm run realize -- view`.
6. **Teaching.** The `introduces` of the page's checkpoint [allowlist](procedures/drill-generation.md#allowlist) entry, and the [terminology.md](../grammar/terminology.md) row (**UNPICKED**).
7. **Doc reads.** `npm run test-doc-reads -- --write FILE…` for each test you edited.

## Word slots
<a id="word-slots"></a>

The letter rules of single words are the `wordRules` rows of the grammar files: `enforce` reads a rule's letters through `wordRuleAllows` ([`enforce-rows.ts`](../../src/parse/enforce-rows.ts)) and keeps no letter sets of its own, and ending rules stay in code in the `enforce` files (`src/parse/enforce-rows.test.ts`). A spelling the word grammar gives no word for raises no rejection id: its rejection is the `wordShape` of its reservation row ([statuses](grammar-tables.md#statuses)).

## Why the remaining passes stay
<a id="why-passes-stay"></a>

Each post-parse pass retypes a word that stays ambiguous until a later word arrives, and reading it by place in the grammar fails `grammar-check`'s LR(1) check, because a production would have to choose before the deciding word. Revisit a declared nearest-host precedence if later work keeps adding host kinds: without it each new host is one more `hosted` case and token type, and with it each is one declaration.

## Reshaping that stays after the parse
<a id="reshaping-stays"></a>

The rules in `src/parse/sentence-build.ts` that move or retype material after the parse stay there because each decides on a word the parser has not read when a production would have to choose. Moving one into the grammar would trade a post-parse rule for a context retype.

## Lookahead cache
<a id="lookahead-cache"></a>

The sentence parser predicts with ALL(*) (`src/parse/allstar/`), whose DFAs start empty in each process and take seconds to learn over the doc corpus. The lookahead cache (`src/parse/lookahead-cache.ts`, Node only) saves them to `tmp/cache/lookahead.json` and seeds a later process's parser from it. The site bundles the parser and never this module.

- **Opt-in.** A process uses the cache by calling `useLookaheadCache()`, which seeds the shared parser when it is built and saves its DFAs at exit when it learned a state the file did not hold. `npm run round-trip` calls it, and so does each `npm test` shard whose files share one process, through the preload `scripts/lib/lookahead-preload.ts`; a shard that runs each file in its own process starts cold, so a run does not rewrite the file once per file. A `find` worker thread seeds only (`save: false`): its pool terminates the last workers, and a terminated thread fires no `exit`. A build job whose row in the job table says `seeds` (`BUILD_JOBS`, `scripts/lib/build-jobs.ts`) seeds only too, through the preload `scripts/lib/lookahead-seed.ts`, and leaves the save to the test shards and `npm run round-trip`; the process in which `docs:publish` makes the site's data starts seeded the same way ([build job cache](test-caches.md#build-job-cache)), and every other build job that parses starts cold. A job takes the field when the file cuts its user CPU by 10% or more, measured with a file that fits the grammar, since loading the file costs time too. The `package.json` scripts `grammar-rows`, `lint:ageben` and `lint:agent-summaries` name the same preload, so a run by hand is seeded too. `grammar-check` never calls it: a parser reports an ALL(*) ambiguity only the first time a sentence reaches it, which a seeded parser skips.
- **The key.** The file holds one key, a sha256 of the ATN (each state's place in the ATN's state list, number, type, rule and transitions, each token by its type index) and of the token vocabulary (each type's index and categories). A change to a rule or a token misses, and a file under another key is ignored and replaced at the next save, never patched. Each DFA is stored under its decision and its predicate values, so gate code is not in the key.
- **A cache only.** A missing file, or one that does not parse as a saved cache, leaves the parser cold; any other read error throws. A save writes a temporary file and renames it, so processes saving at once leave one whole file. A save that would pass `LOOKAHEAD_CACHE_CAP` is skipped. An accept state is saved without its configs, and a seeded state builds its configs only when a prediction misses from it. A config names its ATN states by their places in the state list, never by state number, which two states can share once the ATN builder removes states.
- **Same parse.** A parser seeded from the DFAs learned on half the doc examples parses every doc example as the parser that learned them does, rejections included, on the half it learned from and on the half where it misses and learns (`src/parse/lookahead-cache.test.ts`).
- **Clearing it.** Delete `tmp/cache/lookahead.json`; the next process that opts in starts cold and saves it again.
