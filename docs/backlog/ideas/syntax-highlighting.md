# Structure highlighting for Ageben examples

**Status:** IDEA. Not design authority; fold into grammar / meta docs, then drop.

## Problem

Role letters are visible in the spelling, so colouring by role adds little. What a skimmer cannot see in a flat string is structure the spelling does not show:

- **Join fences.** A join is right-close: the items come first and the join word closes them ([joins](/joins#right-close)). Nothing marks where a list began until its closer arrives, and nested fences ([fence nesting](/list-structure#fence-nesting)) stack closers with no visual cue.
- **Topic.** A topic is set only by an `/x/` word at the start of a sentence ([topic](/topic#topic)). Which stretch of text a topic governs, and where it resets, is not visible.
- **Pronoun antecedents.** Resumes, role pointers, tags and the topic pronoun can reach across sentences and turns ([role pointers](/pronouns#role-pointers)).

Spans (`[…]`, `<…>`, `th(…)`) already carry literal brackets, so they need at most a light tint.

## Scope

In:

1. **Fence underlines** from each join word back over the items it closes. Nested fences stack, outer lower. Join type (the vowel) sets hue; closed (-l) versus open (-m) sets solid versus dashed, so *and possibly more* is visible without reading the ending.
2. **Topic stretch**: a marker on the topic-setting `/x/` word, and a left rule or tint on each following sentence until the topic changes or clears. Introduce, return and clear look different.
3. **Pronoun to antecedent**: hover on a pronoun outlines its antecedent. The topic pronoun and tags may also carry a constant colour; other pronouns get hover only, because colour per referent stops being distinguishable after three or four.

Out for now (possible later): a stance / attitude layer (evidentials, polar particles, interjections, tone marks), glue words (hooks, linkers, subordinators) muted against content roots, and seam dividers inside compounds.

Rule for all of it: where the parser cannot resolve something, show nothing. A wrong highlight is worse than none.

## Data source

The interpreter's readings already carry all of it (`readParse` in [read.ts](../../../src/interpret/read.ts), types in [types.ts](../../../src/interpret/types.ts)). The highlighter reads readings only, never the parse tree or the resolve records, and where a reading states nothing it shows nothing.

- **Fence extents** come from list terms (`kind: "list"`): each of a list term's `parts` holds its `members` and the `join` that closes them, so a fence runs from the first member's first word to that join word. A list nested in a member is a fence inside it. A reading's `stanceLists` hold the stance words a `/th/` join closes, and a clause join is a list term whose members are clause readings.
- **Antecedents** come from links: an `anaphor` link carries the resolver's `bind` (`AnaphorBind`) with the pronoun's kind and its antecedent, absent when nothing matches; a `tag` link names the term the tag names.
- **Topic stretches** come from the helper `src/interpret/topic-stretches.ts`, which the mind map adds (`mind-map-view.md`): it reads each sentence's `linker` link on its opening `/x/` word (introduce, return on `-r`, clear on *next* or *by the way*) and the topic-pronoun terms (`sort: "topic"`).
- **Positions** come from each term's words: a term's `word` or `head`, a link's `words`, and a frame's `words` are `LexWord`s that carry `at`, their index in the input. Highlighting needs a mapping from word index to character range in the source text. Spans, multi-sentence input and any text the tokenizer reshapes are the cases to check.

The reading CLI's nested output is not the right shape. The prototype should emit a flat list of `{ word index, text range, annotation }`.

## Which text is Ageben

Examples on grammar pages are written as a blockquote: the Ageben line as an inline code span, then a morph-gloss line as plain text, then the English. Only a few fenced blocks exist. So eligibility comes from the build's own classification of code spans ([marking Ageben](../../meta/grammar-docs.md#marking-ageben)), not from fence tags:

| Class | Highlight |
|-------|-----------|
| sentence, phrase | yes, from a full parse and its readings |
| word | no structure to show; at most nothing |
| template, fragment | only if the build already parses it with sample context; otherwise leave plain |
| English, unclassified | never |

Morph-gloss lines (`z-Azawan | v-walk`) are not Ageben and must never be tagged or treated as such. They are plain text in a blockquote and are never touched.

### Fence tags

An audit found two fenced blocks tagged `ageben`, both in [say-people-places.md](../../grammar/say-people-places.md) (the fence-glyph examples near *opaque spans*). Both are Ageben cites, not glosses, so the tag is correct there. No incorrectly tagged gloss exists today.

Policy to keep:

- A gloss, English line, table or diagram is never tagged `ageben`. Use `text`.
- `ageben` is only for real Ageben, checked line by line by the build.
- If the audit later finds a gloss tagged `ageben`, retag it `text` in the same change.

## Warning

`vitepress dev` prints *The language 'ageben' is not loaded* once per tagged fence (two). Register an `ageben` language in the VitePress config (a minimal grammar, or an alias to plain text) so the tag is known and the warning goes away. This is independent of the highlighting work and can ship first.

## Approach

Build-time, not runtime. A markdown-it transform in the docs build:

1. Take each code span the build classes as sentence or phrase, plus the surrounding sentences of the same example for topic and pronoun context.
2. Parse it, read the parse into readings (`readParse`), and build the flat annotation list from the readings.
3. Emit spans with data attributes and CSS classes. Hover behaviour is a small script or pure CSS.

This ships no parser to readers. [browser.ts](../../../src/parse/browser.ts) suggests a client-side parser exists, but nothing here needs it.

## Design constraints

- Channels do not collide: fence underlines, a margin rule for topic, text colour or hover for pronouns.
- Underlines rather than backgrounds, so nesting stays legible and dark mode works.
- Non-colour cues (dash versus solid, weight) so colour-blind readers get the same information.
- Highlighting never changes the text, spacing or copy-paste result.
- Optional: a site toggle to switch it off.

## Open questions

- How examples spanning several sentences (topic and pronoun context) are grouped: per blockquote, per section, or per page.
- How a fragment with sample context should treat context sentences it does not display.
- Whether clause joins (`/x/`, between clauses, no right-close fence) get a divider or nothing.
- Whether word-index to range mapping holds for every span form.

## Plan

1. Register the `ageben` language to silence the warning.
2. Prototype: for a handful of doc examples, print the flat annotation list (fence extents, topic stretches, pronoun to antecedent) and check it by eye against the grammar pages.
3. If the mapping holds, add the build-time transform and CSS.
4. Fold the policy lines under *Fence tags* into [grammar-docs.md](../../meta/grammar-docs.md) and drop this proposal.
