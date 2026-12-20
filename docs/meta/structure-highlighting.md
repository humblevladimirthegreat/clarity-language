# Structure highlighting

The code is `src/highlight/`; `npm run highlight -- '<text>'` prints a passage's annotations, one line each. No page draws them yet.

The interpreter's readings are the authority, as for the [mind map](mind-map.md): the reader's classes are owned by the [classification table](interpreter.md#classification-table). This page owns the marks, what each annotation says, and where each comes from; it decides no reading.

The **structure highlighting** marks in an Ageben line what its spelling does not show: where a list begins and which join closes it, which words make each clause of a clause join, which sentences a topic governs, and what a pronoun points back to. `highlight(text, tables)` in `src/highlight/index.ts` gives a passage's flat annotation list; `highlightReadings(text, readings, inventory)` gives it for readings already read.

## What it never does

- **Classify.** It draws each list, clause and link where the reader put it, so a construction drawn wrong is fixed through the classification table, never by a rule here.
- **Walk the parse tree.** It reads only the readings from `readParse`: the parse tree brackets `thevemem` inside the whole clause list, while the reading puts it on the first clause (`src/highlight/annotate.test.ts`).
- **Read a link kind itself.** Cross-links come from the mind map's `linkLayer` (`src/mind-map/links.ts`), each decided by its classification row; topic stretches from `topicStretches` (`src/interpret/topic-stretches.ts`); lists from the list walk the mind map draws its brackets by, `src/interpret/list-walk.ts`. A new construction is taught to one place, and both read it.
- **Guess a position.** A passage whose words do not all map to its text gets no annotations at all, never misplaced ones (`src/highlight/annotate.test.ts`).
- **Go into a quote.** A quote's or a mention's readings point into their own parse, so the walk takes the span's own word and draws nothing inside it; a span keeps its literal brackets and gets no fence of its own.

## The marks
<a id="marks"></a>

Each annotation has its `words`, the first and last word index it covers, and its `range`, the character range of the source text. Fences stack by `depth`: how many fences sit inside one, 0 nearest the text, an outer fence drawn lower.

| Mark | Covers | Says |
|------|--------|------|
| `fence` | a list term, from its first member's first word to the join word that closes it; joined verbs (`list: "verb"`) and a `/th/` join's stance list (`list: "stance"`) too | `join` (its index), `series` (the join's vowels, which set the hue), `open` (an `-m` join, dashed; else solid), `depth` |
| `clauseFence` | a clause join (`claim.clauses`), from the first clause's first word to the last clause's last word | `joins` (where the underline breaks), `series`, `open`, `depth`, and `segments`, each clause's extent: every word of its reading, its own frames included |
| `topic` | the word that opened a topic stretch | `opening`: `introduce` the first topic, `change` a new topic while another stood, `return` a `-r` return, `clear` a clearing linker; `sentences`, each sentence of the stretch |
| `pronoun` | a pronoun or tag | `to`, each antecedent's stretch (a role pointer bound to a list's join covers the whole list); `sort`: `topic` the topic pronoun and `tag` a tag pronoun, which carry a constant colour, `plain` the rest, hover only |

A join that opens a sentence (`xal` after a period) draws no fence across the period: the reader gives it a linker link, and the sentence's own joins get their own fences. A join word standing for a clause (`xal.`) has no members and draws nothing (`src/highlight/annotate.test.ts`).

## Positions
<a id="positions"></a>

A word's index is its `LexWord`'s `at`, counted over the passage's words, end marks left out. `wordRanges` (`src/highlight/ranges.ts`) fills each `SELF` slot as the parser reads it (`fillSelf`), splits the filled text into words with the tokenizer, finds each word in turn, and maps it back to the text as written, so a range over a `SELF` word covers the slot. A span (`d[…]`, `d<…>`) is one word. When a word is not found where it should be, there are no ranges, and so no annotations (`src/highlight/annotate.test.ts`).

Nothing reachable from `src/highlight/index.ts` may import a `node:` module or a `load*()` helper, since the Inspect page will load it; `src/browser-entries.test.ts` bundles it as an entry ([browser entries](code-layout.md#browser-entries)).
