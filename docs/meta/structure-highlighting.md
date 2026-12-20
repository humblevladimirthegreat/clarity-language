# Structure highlighting

The code is `src/highlight/`; `npm run highlight -- '<text>'` prints a passage's annotations, one line each. The marks are drawn in two places: on grammar pages at build time ([grammar pages](#grammar-pages)), and on the Inspect page, over the pasted passage in the browser ([the Inspect page](#inspect-page)).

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

Nothing reachable from `src/highlight/index.ts` may import a `node:` module or a `load*()` helper, since the Inspect page loads it, as `@highlight-browser`; `src/browser-entries.test.ts` bundles it with the site's other aliases ([browser entries](code-layout.md#browser-entries)).

## Grammar pages
<a id="grammar-pages"></a>

The docs build marks grammar pages as it renders them: `structureMarks` (`docs/grammar/.vitepress/lib/highlight-md.ts`), registered in the `markdown.config` hook of `docs/grammar/.vitepress/config.ts`, reads each span with the default tables and leaves its marks in the page as static elements, so a page loads no parser or interpreter for them.

**Which spans.** Each inline code span, and each `<code>…</code>` of plain text (a span holding `<…>`), gets the class the docs lint gives it (`classifyAgebenSpan`, with its `SELF` slots filled):

| Span | Marks |
|------|-------|
| sentence, or one marked `<!-- lint: moved -->` | read with the other sentences of its blockquote |
| phrase | read alone |
| fragment (`<!-- lint: fragment -->`) | read inside the first sample context that parses (`fragmentContext`, `src/lint/template-trace.ts`); only marks wholly inside its own words are drawn, and a pronoun keeps only antecedents there (`clipAnnotations`) |
| word, English, template, unclassified, `<!-- lint: error -->` | none: the span renders as it did |

Morph-gloss lines, English and prose are never touched, and neither is an `ageben` fence: the site's fences hold only span cites, which draw nothing.

**One passage per blockquote.** The sentence spans of one blockquote, the innermost when they nest, are joined by a space in page order and read as one text (`passageMarks`), so a topic stretch or a pronoun link runs from one span to the next and never past the blockquote. When the joined text reads to nothing while a span alone reads to something, each span is read alone. A sentence span outside any blockquote is its own passage.

**The markup.** `markupText` (`src/highlight/markup.ts`) wraps each mark's characters in a `<span>` and adds no text, so a marked span's text, its spacing and what a copy yields are the unmarked span's (`docs/grammar/.vitepress/lib/highlight-md.test.ts`). A marked span is `<code class="ab-marked">`. Each annotation becomes elements by `annotationMarks` (`src/highlight/passage.ts`):

| Annotation | Element |
|------------|---------|
| `fence` | `ab-fence`, with `data-list`, `data-series`, `data-line` (`open` or `closed`) and `data-depth` |
| `clauseFence` | one `ab-fence ab-clause` per segment, so the underline breaks at each join word |
| `topic` | `ab-topic` on the opening word, with `data-opening`; `ab-topic-line` on each sentence of the stretch, except after a clearing linker, which leaves no topic |
| `pronoun` | `ab-pronoun`, with `data-sort` and `data-to`, the ids of its antecedents; each antecedent stretch is one `ab-antecedent` with a page-unique `data-ab-id` |

A span with a `SELF` slot keeps the site's name filling: each stretch of text between two mark edges that holds a slot is a `<SelfCode bare>`, inside the marks that cover it.

**The drawing.** `docs/grammar/.vitepress/theme/highlight.css` draws the marks, in light and dark mode, with no padding, border or margin on a mark. A fence is an underline whose hue is its series' first vowel, solid when closed and dashed when open, lower by its depth so an outer fence sits under an inner one. A topic's opening word has a line above it, solid to introduce, double for a change, dotted for a return and wavy for a clear; each sentence it governs has a rule at its left edge. The topic pronoun keeps a colour and a bold weight, a tag another colour and a slant. Hovering any pronoun outlines its antecedents: `installPronounHover` (`docs/grammar/.vitepress/theme/highlight-hover.ts`) reads the ids the build wrote.

## The Inspect page
<a id="inspect-page"></a>

The Inspect page is the second place the marks are drawn. Its viewer (`docs/grammar/.vitepress/components/GlossViewer.vue`) reaches `src/highlight/` only through the `@highlight-browser` alias of `docs/grammar/.vitepress/config.ts`, and reads the marks in the browser from the parse it already made for the gloss: `highlightReadings` over `readParse` of that parse, so the passage is parsed once.

**A sentence that fails.** When the whole passage reads to nothing (a word or a sentence does not parse, or its words do not map), `textMarks` (`src/highlight/passage.ts`) reads each sentence alone, split after each end mark, and shifts its marks into the passage, so the sentence that fails draws nothing and the others keep their marks; a pronoun then points only inside its own sentence (`src/highlight/passage.test.ts`).

**Inside each word's box.** The Gloss view draws each word in a box that takes its click, hover and selection, so each box gets its share of the marks (`tokenMarks`), drawn by `markupText` inside it; a topic's sentence rule goes on the stretch's first word only. The stream gets the class `ab-marked`, so `highlight.css` draws the marks with the rules it uses on grammar pages, and each box keeps room below its text for the deepest stack of fence underlines. Antecedent ids are `gv1`, `gv2`, …, apart from the page's own build-time `ab` ids, and `installPronounHover` outlines them as on a grammar page. It only listens, so hovering or clicking a pronoun still opens the word's card (`docs/grammar/.vitepress/theme/highlight-hover.test.ts`).
