---
{
  "epic": "syntax-highlighting.md",
  "after": [
    "highlight-layer"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "learner"
  ]
}
---
The marks on grammar pages: `syntax-highlighting.md#eligible` and the grammar pages bullet of `syntax-highlighting.md#surfaces`, drawn from the annotation list `highlight-layer` built.

## Definition of Done

- Decisions 1 and 3 of `syntax-highlighting.md#open-decisions` are built as their User decisions say: a markdown-it transform in the docs build's `markdown.config` hook marks each eligible span of `syntax-highlighting.md#eligible` at build time, and reads the spans of one blockquote as one passage, in order.
- Decision 4 of `syntax-highlighting.md#open-decisions` is drawn as its User decision says, on a page.
- Grammar pages load no parser or interpreter code for the marks.
- The theme's CSS draws each mark of `syntax-highlighting.md#marks` within its constraints: a hue per join vowel, solid for `-l` and dashed for `-m`, stacked fences with the outer one lower, a margin rule for a topic stretch, the hover outline for a pronoun's antecedent and a constant colour for the topic pronoun and tags, each legible in light and dark mode and each with a cue that is not colour.
- A test shows that a marked span's text content equals the unmarked span's, so the text, its spacing and what a copy yields are unchanged.
- A test shows that a morph-gloss line, an English span, a word span, an unclassified span and a `<!-- lint: error -->` span are left as they were, and that a fragment's sample context is never drawn.
- A span with a `SELF` slot still has the learner's name filled in by the site, and its marks still sit on the right words.
- The transform's rule for which spans it marks and how a blockquote is grouped is on `docs/meta/structure-highlighting.md`.
- The handoff records the docs build's time before and after the transform.
- In the built site, the clause-joins section of `joins.md` and the topic section of `topic.md` show their marks as `syntax-highlighting.md#marks` says, and the handoff records it.
- The docs build's `markdown` config registers an `ageben` language for its highlighter, as the grammar pages bullet of `syntax-highlighting.md#surfaces` says, and `vitepress dev` no longer prints *The language 'ageben' is not loaded* for the ` ```ageben ` fences in `docs/grammar/say-people-places.md`.
- `npm run build` passes.
