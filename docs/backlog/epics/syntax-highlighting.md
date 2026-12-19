# Structure highlighting for Ageben examples

**Status:** READY, 2026-12-19. Written from the idea of 2026-12-05 at the user's request. User decision (2026-12-19), syntax-highlighting.md, decision 1: (a). Grammar pages stay light and draw the same on every load, and the viewer, which parses anyway, gets the layer at no cost. User decision (2026-12-19), syntax-highlighting.md, decision 2: (a). The mind map already decides each link by its classification row; a second reader would have to be taught every new construction again and could drift from the map. User decision (2026-12-19), syntax-highlighting.md, decision 3: (a). An example's blockquote is what a learner reads as one passage; wider grouping would link a pronoun to an antecedent in an unrelated example. User decision (2026-12-19), syntax-highlighting.md, decision 4: (c). Grouping, a stance word's reach and a stand-in's reach are the structure this epic targets; the readings and the mind map already hold the extents, and learners get one rule: an underline is a list. A divider shows where clauses split but not how they group.
**Related:** the reader [read.ts](../../../src/interpret/read.ts) and its types [types.ts](../../../src/interpret/types.ts); the topic stretch helper [topic-stretches.ts](../../../src/interpret/topic-stretches.ts); the mind map's link layer [links.ts](../../../src/mind-map/links.ts) and list brackets [build.ts](../../../src/mind-map/build.ts), with their drawing rules [mind-map.md](../../meta/mind-map.md); the doc example reader [examples.ts](../../../src/find/examples.ts) and the span classifier `classifyAgebenSpan` in [ageben-docs.ts](../../../src/lint/ageben-docs.ts) ([marking Ageben](../../meta/grammar-docs.md#marking-ageben)); the docs build's markdown hook in [config.ts](../../../docs/grammar/.vitepress/config.ts) and the learner name slots [learner-name-md.ts](../../../docs/grammar/.vitepress/lib/learner-name-md.ts); the Inspect page [inspect.md](../../grammar/inspect.md) and its [GlossViewer.vue](../../../docs/grammar/.vitepress/components/GlossViewer.vue); grammar pages [joins](/joins), [list structure](/list-structure), [topic](/topic), [pronouns](/pronouns), [tag pronouns](/tag-pronouns).
**Areas:** `engine`, `learner`
**Design authority:** *none* (tooling: it adds no form and changes no reading; it draws what the readings already hold).

## Problem

Role letters show in the spelling, so colouring by role adds little. What a skimmer cannot see in a flat string is the structure the spelling does not mark:

- **Join fences.** A join closes on the right ([right-close](/joins#right-close)): nothing marks where a list began until its join arrives, and nested fences ([fence nesting](/list-structure#fence-nesting)) stack joins with no visual cue. Clause joins group the same way, and which words belong to which clause is not visible: in `thevemem zazozon vowurol xam zalazun veruvol.` the doubt covers the first clause only ([clause joins](/joins#clause-joins)).
- **Topic.** A topic is set by an `/x/` word at the start of a sentence ([topic](/topic#topic)). Which sentences a topic governs, and where it resets, is not visible.
- **Pronoun antecedents.** Resumes, role pointers, tags and the topic pronoun reach across sentences ([role pointers](/pronouns#role-pointers)).

The mind map on the Inspect page shows much of this, but as a tree beside the text. A learner reading a grammar page sees only the flat line.

## Goals

- On grammar pages, each Ageben example sentence or phrase shows its join fences, its topic stretches and its pronoun links in the line as written.
- The Inspect page's viewer shows the same layer over a pasted passage.
- Every mark comes from the interpreter's readings; where the readings state nothing, nothing is drawn. A wrong highlight is worse than none.

## Non-goals

- **Not yet:** a stance and attitude layer (evidentials, polar particles, interjections, tone marks), muting glue words (hooks, linkers, subordinators), seam marks inside compounds, items shared after a join (SHARED), *respectively* pairs, hooked-join bounds, and a switch to turn the layer off.
- **Spans** (`d[…]`, `d<…>`) keep their literal brackets and get no fence of their own.
- **Classifying anything.** The layer never decides a reading; a construction drawn wrong is fixed through the [classification table](../../meta/interpreter.md#classification-table), as for the mind map.

## Design

### What is drawn
<a id="marks"></a>

1. **Fence underlines.** One underline per list term, from its first member's first word to the join word that closes it. Nested fences stack, the outer one lower. The join's vowel sets the hue; closed `-l` is solid and open `-m` dashed. A `/th/` join's stance list (`stanceLists`) is a fence like any other.
2. **Clause joins.** A clause-join list term (`claim.clauses`) is a fence too: one underline from the first clause's first word to the last clause's last word, broken at each join word so each clause's extent shows, with hue, solid or dashed, and stacking as in item 1. A clause's extent holds every word of its reading, its own frames included (`thevemem` sits in the first clause's segment). A join that opens a sentence (`xal` after a period) draws no fence across the period: the reader gives it a linker link, and the sentence's own joins get their own fences. A join word standing for a clause (`xal.`, `xar`) has no list term and draws nothing.
3. **Topic stretch.** A marker on the topic-setting `/x/` word, and a left rule beside each following sentence of the same passage until the topic changes or clears. Introducing, returning and clearing look different.
4. **Pronoun to antecedent.** Hovering a pronoun outlines its antecedent. The topic pronoun and tags also carry a constant colour; other pronouns get the hover only, since a colour per referent stops being distinguishable after three or four.

**Constraints.** The channels do not collide: underlines for fences, a margin rule for topics, text colour or hover for pronouns. Underlines rather than backgrounds, so nesting stays legible and dark mode works. Each colour has a cue that is not colour (dash or solid, weight, stacking), for colour-blind readers. Highlighting never changes the text, its spacing or what a copy yields.

### Where the marks come from
<a id="source"></a>

The layer reads readings only (`readParse`), never the parse tree: the parse tree brackets `thevemem` inside the whole clause list, while the reading puts it on the first clause.

- **One extraction for the layer and the mind map.** The highlighter takes cross-links from the mind map's `linkLayer` (each link decided by its classification row) and lists from the same walk that gives the mind map its brackets, and topic stretches from `topicStretches`. Where that walk lives inside the mind map's builder, it moves to a module both read, so a new construction is taught to one place.
- **The output** is a flat list of annotations, each with its word indices, its text range and what it marks, printed by a CLI for checking by eye. Positions come from each `LexWord`'s `at`, mapped to character ranges of the source text.
- **Cases the mapping must hold for**: spans (`d[…]`, `d<…>`), multi-sentence input, words the tokenizer reshapes, and the `SELF` slot, which the site fills with the learner's name after the build. A span whose words do not map gets no marks.

### Which text it marks
<a id="eligible"></a>

On grammar pages, the code spans the docs build already classes (`classifyAgebenSpan`, read by `collectPageSpans`):

| Class | Marks |
|-------|-------|
| sentence, phrase | yes, from its readings |
| fragment (`<!-- lint: fragment -->`) | only its own words, read with the sample context the build already supplies; the context is never drawn |
| word | none |
| English, unclassified, a `lint: error` span | never |

Morph-gloss lines are plain text and are never touched. The spans of one blockquote are read as one passage, in order, so a topic stretch or a pronoun link can run from one span to the next within the blockquote and never beyond it.

### Where it runs
<a id="surfaces"></a>

- **Grammar pages, at build time.** A markdown-it transform in the docs build's `markdown.config` hook marks each eligible span with elements, data attributes and classes; CSS draws the marks, and a small script or CSS alone does the hover. Grammar pages load no parser for it. The same `markdown` config registers an `ageben` language for the highlighter (an alias to plain text, or a minimal grammar), so a ` ```ageben ` fence is a known tag and `vitepress dev` stops warning *The language 'ageben' is not loaded*.
- **The Inspect page.** The viewer draws the same annotations over the pasted passage through the browser entries it already loads (`@parse-browser`, `@interpret-browser`, `@mind-map`), with the same CSS.

A meta page, `docs/meta/structure-highlighting.md`, owns the drawing rules once they are built, as `mind-map.md` owns the map's, with its row in `AGENTS.md`'s editor notes table.

## Stories

| Story | Part | After |
|-------|------|-------|
| `highlight-layer` | `syntax-highlighting.md#marks`, `#source`: the shared extraction, the annotation list and its CLI, the meta page | none |
| `highlight-pages` | `syntax-highlighting.md#eligible`, the grammar pages bullet of `#surfaces`, the CSS | `highlight-layer` |
| `highlight-inspect` | the Inspect page bullet of `syntax-highlighting.md#surfaces` | `highlight-pages` |

## Open decisions

1. **Where grammar pages get their marks.** The site already ships the parser and interpreter to the browser for the Inspect page, so either path works.
   - (a) Build time on grammar pages, as static markup; the Inspect viewer uses the browser path it already has.
   - (b) In the browser everywhere, parsing each example on page load.
   - (c) Build time everywhere; the viewer gets no marks.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Grammar pages stay light and draw the same on every load, and the viewer, which parses anyway, gets the layer at no cost.

   **User decision (2026-12-19):** (a). Grammar pages stay light and draw the same on every load, and the viewer, which parses anyway, gets the layer at no cost.

2. **Whether the layer shares the mind map's extraction.**
   - (a) One extraction both read: `linkLayer`, the list walk and `topicStretches`.
   - (b) The highlighter reads link kinds and list terms itself.

   **Class:** blocking, Maintainability.
   **Recommendation (high):** (a). The mind map already decides each link by its classification row; a second reader would have to be taught every new construction again and could drift from the map.

   **User decision (2026-12-19):** (a). The mind map already decides each link by its classification row; a second reader would have to be taught every new construction again and could drift from the map.

3. **How multi-sentence context is grouped on grammar pages.**
   - (a) Per blockquote.
   - (b) Per section.
   - (c) Per page.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). An example's blockquote is what a learner reads as one passage; wider grouping would link a pronoun to an antecedent in an unrelated example.

   **User decision (2026-12-19):** (a). An example's blockquote is what a learner reads as one passage; wider grouping would link a pronoun to an antecedent in an unrelated example.

4. **How clause joins are drawn.**
   - (a) Nothing.
   - (b) A divider at each join word.
   - (c) The fence underline of other joins, over the whole clause list, broken at each join word.

   **Class:** blocking, Scope.
   **Recommendation (high):** (c). Grouping, a stance word's reach and a stand-in's reach are the structure this epic targets; the readings and the mind map already hold the extents, and learners get one rule: an underline is a list. A divider shows where clauses split but not how they group.

   **User decision (2026-12-19):** (c). Grouping, a stance word's reach and a stand-in's reach are the structure this epic targets; the readings and the mind map already hold the extents, and learners get one rule: an underline is a list. A divider shows where clauses split but not how they group.
