# Structural search

The code is `src/search/`, reached in the browser through `src/search/browser.ts` (the `@search-browser` alias, [browser entries](code-layout.md#browser-entries)); the interpreter CLI's `ask --grouped` prints its grouped view.

**Structural search** asks an Ageben query of one or more passages and groups every clause whose reading fits the query's by how the clause is put forward: asserted, denied, asked, supposed, told by a source, held by a holder, the content of someone's act. It is a surface over the interpreter. The query is read against each passage with `readQuestion`, so its pronouns bind to the passage's terms, and asked with `ask` with `widen` and `infer` on ([matching](interpreter.md#matching), which owns every matching rule). Every heading, label, filter and count is read from what `ask`, `standingOf`, `commitment`, `evidenceOf` and `inForceReport` return. The search adds no matching rule and no frame rule of its own, so a fix to what a clause matches or how it stands goes to the interpreter, never here.

## What it never does

- **Rank.** A clause matches or it does not; within a heading, matches keep their place in the passage.
- **Guess.** A field the sentence does not state shows as *not stated*, and every match is explained by two readings: no model takes part.
- **Read English.** Passages and queries are Ageben only. Paraphrase through other roots (a WordNet near-synonym) is not a match.
- **Hide a miss.** A sentence the interpreter does not read is listed under *Not read*, so a silent miss never looks like *no match*.

## Result

A **passage** is one log. Each match shows the clause with its place (sentence through the passage, and turn), the **answer** (for a fill question, the term each blank binds; for a yes/no question, whether any match exists and under which headings), the **steps** of its standing outermost first, its **evidence** in words or *evidence not stated*, whether it is **in force**, **former** (a later reading withdraws it, or a `former` step holds it) or **in a stored plan** ([a plan](knowledge-store.md#types) orders nothing, so nothing in one is ever in force), and a label for each **switch** it went through. A switch names its kind only, so `infer` has one label for a list member, an instance of *every K* and a value in a range.

**Not read** lists each turn that does not parse, with the parser's error, and each sentence with a construction the reader left unread, with the construction and its reason.

## Headings

A heading is a [standing](interpreter.md#standing):

- **Asserted** when `commitment` gives the speaker `yes`; **Denied** when it gives `denial`.
- **Not settled** for a path with a pair no rule orders or a frame no standing row holds. Such a match is never filed under *Asserted*.
- Otherwise the heading names the steps that hold the claim back, innermost first. *Denied, told by azozon* is an owner step, then a `denied` step.

An owner step says whose the clause is. A place no word fills is *someone* after *told by*, as for the words of any quote, and is left out after *content of*:

| Heading | The clause is |
|---------|---------------|
| *Told by X* | a sourced report, a quote, or the sentence after a verb in `-rn` that is not the speaker's own act (`zazozon varn`) |
| *Held by X* | in a holder's view |
| *Content of V by X* | what X's act V is about: `V` is the verb as a bare citation (*Content of ezuyol by azozon*), since no page says which verbs have their doer hold the content |

A mode step names its mode:

| Heading | The clause is |
|---------|---------------|
| *Asked*, *Directed* | asked, or commanded or prohibited |
| *Ought to happen* | an act that ought to happen for a sake ([prescription](../grammar/beginner/ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake)) |
| *Proposed* | an action someone agrees to or declines (`vaern`, `vuern`) |
| *Disputed* | a sentence whose premise someone disputes (`vuarn`) |
| *Supposed*, *Conditional* | a condition, a scene in NOTIONAL, or the outcome of a condition |
| *Possible*, *Aimed*, *Former*, *Ruled*, *Scoped* | what may or can be or one clause of an *or* join, a wish or a plan, what no longer holds, what someone has a say over, or a claim about some cases only or a clause of a rank join |
| *Unsaid* | inside a denied telling, or a part of a sentence that is denied as a whole |

Headings come in this order: Asserted, Denied, the headings of steps, Not settled last. The headings of steps sort by their steps outermost first, an owner step before any mode and the modes in the order of `Mode` in `standing.ts`, so an owner heading comes before the mode headings beneath it. A party is shown as a bare citation (`azozon`), whatever role or seam word named it. Evidence is a label on the match, not a heading: an unsourced hearsay channel is no step, so a hearsay claim is Asserted, labelled *by hearsay*.

## Filters

- **Source** keeps the matches whose evidence gives a channel, a hand, or both. A hand is *first-hand* for a channel of the speaker's own, *by report* for a REPORTED channel or a hand count past `#1` ([second-hand and further](../grammar/intermediate/evidentiality.md#hand-depth)), else *not stated*.
- **Holder** keeps the matches that a holder, named by root, commits to: `commitment` with that holder's owner step as the owner gives `yes`.
- **Shape.** A query that carries a frame (*if*, a plan, a list) keeps only paths that carry it, as `ask`'s question filters already do; the search builds no filter of its own.
- **Counts.** Each heading counts its matches, and a tally counts the matches by owner (the innermost owner step's party, else the turn's speaker), by hand, and by in force, former and in a stored plan.

## Where it runs

- **The interpreter CLI.** `npm run -s reading -- ask --grouped FILE QUERY` prints the grouped view of a conversation file's log in place of the flat match list; `--json` prints the result as JSON.
- **The site.** `src/search/browser.ts` is the entry a site page bundles; it takes the parser's tables as an argument, as the reader's entry does. On the [Inspect page](../grammar/inspect.md#search), `PassageSearch.vue` asks the query of the pasted passage as one passage of one turn by `speaker` (`passageOf`), and choosing a match marks its clause in the gloss: `matchWords` gives the matched clause's words without its dependent, or for a match inside a quote the words of the clause that holds it, since a quote's word positions are its own parse's. The same box can ask the grammar's examples instead ([corpus](#corpus)); a match there links to every section that has its example and marks nothing, since its clause is not in the gloss. The page shows a **plain result** (`shownResult`): each heading's title and each match's words, answer, steps and labels as text, with no reading, term or log.
- **The worker.** A search over the examples runs in a Web Worker (`docs/grammar/.vitepress/components/passage-search.worker.ts`), so the page stays responsive; a pasted passage is searched on the main thread. The worker posts back the plain result, since a copied reading would lose the identity `matchWords` compares by.

## Corpus

The grammar's examples are the search's second corpus. At build time the data loader `docs/grammar/.vitepress/lib/search-examples.data.ts` runs `collectExampleSpans` (`src/search/corpus.ts`), which reads every page under `docs/grammar/` with the doc example reader (`collectPageSpans` in `src/find/examples.ts`) and keeps each span it classes as a sentence, a span the parser rejects included. It leaves out phrases, single words and struck-out spans (`~~…~~`), since a struck-out span is a deliberately wrong example and would be filed as a claim.

The loader ships **text**: each span as an `ExampleSpan`, its text as the parser reads it (`SELF` filled with the default name, a teaching stub's slots dropped), its page as the site serves it (`clause.md` for `beginner/clause.md`), and the id and title of the nearest heading before it. When the reader chooses the examples, the page loads the spans, starts the worker and posts them to it, before any query, since a new worker's parser is cold and reading the examples takes it several seconds: VitePress runs no data loader in a worker's bundle, and the page needs the spans for its links. The worker makes each distinct text one passage of one turn (`examplePassages`) and keeps the passages for later searches. A passage's id names the index of every span with its text (`spanIndexes` reads it), so a text in several places is read, asked and counted once, and its match links to each place. A span the reader does not read is listed under *Not read* with each page and section that has it.

Text was chosen over readings by measure (5,586 spans, in Node). The text is about 0.7 MB, 60 kB gzipped, and the first search reads every passage's log first. The logs serialized come to 13.5 MB by Node's V8 serializer (0.96 MB gzipped) or 58.7 MB as JSON, and JSON loses their Sets and Maps. Shipping readings saves only the log build, since each search still parses every passage's window again with the query (`readQuestion`).

## Invariants

- Each mode `standing.ts` gives a row has its heading, as do *told by*, *held by* and *content of* (`src/search/search.test.ts`).
- A pair no rule orders, or a frame no row holds, files a match under *Not settled*, never *Asserted* (`src/search/search.test.ts`).
- The acceptance test is a five-sentence passage asked *who paid Azozon?*: two Asserted payers (one by hearsay, its *her* resolved), one *Denied, told by azozon*, one *Supposed*, and no match for the reversed roles (`src/search/worked-example.test.ts`).

## How to change it

A new heading, label or count reads what the interpreter returns; when the interpreter does not return it, change the interpreter first ([how to change it](interpreter.md#how-to-change-it)). Check with `npm test -- src/search/` and `src/interpret/cli.test.ts`.
