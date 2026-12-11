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
2. **Reading.** `overlayReading` in [`classify.ts`](../../src/parse/classify.ts) maps the kind to a `LexReading`; a kind that reads as plain `overlay`, as `unpicked` does, needs no case. A kind that takes scope gets a `FRAME_KEYS` row in [`scope.ts`](../../src/parse/scope.ts) (`overlay:mirative:th`, `overlay:stimulus:g`).
3. **Host check.** A word rule in a grammar file that lists the letters the host may take (`unpickedHost` in [`knowing/core.ts`](../../src/grammar/knowing/core.ts)), the check in [`enforce-word.ts`](../../src/parse/enforce-word.ts) (`enforceUnpicked`, called from `enforce.ts`), which reads the rule through `wordRuleAllows` ([`enforce-rows.ts`](../../src/parse/enforce-rows.ts)), and each rejection id's `message` on the row that owns it ([word slots](#word-slots)).
4. **Interpreter.** The key's class row: `reads.classKey` (`overlay:<kind>:<pos>`, with its `classNote`) on the overlay's construction row in its grammar file (`overlay:unpicked:w` in `knowing/core.ts`), or for a frame key the form on its family row (the `FRAME_KEYS` key of step 2); the rows fill `CLASSES` ([`classes.ts`](../../src/interpret/classes.ts), [classification table](interpreter.md#classification-table)); the reader rule (`unpick` in [`read-context.ts`](../../src/interpret/read-context.ts), and [`read-joins.ts`](../../src/interpret/read-joins.ts) for a join), where `coverage` ([`coverage.ts`](../../src/interpret/coverage.ts)) places the word, and the test (`classes.test.ts`).
5. **Realizer.** The writer under [`src/realize/`](../../src/realize/) (`unpicked.ts`, called from `terms.ts`, `lists.ts` and `frames-stance.ts`), checked with `npm run realize -- view`.
6. **Teaching.** The checkpoint's *Introduces* cell in [drill-generation.md](procedures/drill-generation.md#allowlist-beginner), and the [terminology.md](../grammar/terminology.md) row (**UNPICKED**).
7. **Doc reads.** `npm run test-doc-reads -- --write` for each test you edited.

## Word slots
<a id="word-slots"></a>

The letter rules of single words are the `wordRules` rows of the grammar files: `enforce` reads a rule's letters through `wordRuleAllows` ([`enforce-rows.ts`](../../src/parse/enforce-rows.ts)) and keeps no letter sets of its own, and ending rules stay in code in the `enforce` files (`src/parse/enforce-rows.test.ts`). A spelling the word grammar gives no word for raises no rejection id: its rejection is the `wordShape` of its reservation row ([statuses](grammar-tables.md#statuses)).

## Why the remaining passes stay
<a id="why-passes-stay"></a>

Each post-parse pass retypes a word that stays ambiguous until a later word arrives, and reading it by place in the grammar fails `grammar-check`'s LR(1) check, because a production would have to choose before the deciding word. Revisit a declared nearest-host precedence if later work keeps adding host kinds: without it each new host is one more `hosted` case and token type, and with it each is one declaration.

## Reshaping that stays after the parse
<a id="reshaping-stays"></a>

The rules in `src/parse/sentence-build.ts` that move or retype material after the parse stay there because each decides on a word the parser has not read when a production would have to choose. Moving one into the grammar would trade a post-parse rule for a context retype.
