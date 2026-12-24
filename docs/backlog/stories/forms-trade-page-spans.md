---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-trade-old-words"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Written on 2026-12-24 by the trial of `forms-tree-trade-trial`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: the Markdown spans that the closed-form retie skips or respells wrongly for another reason than the word grammar it reads with, which is `forms-trade-old-words`. The walk is `respellMarkdownForms` in `src/forms/retie.ts`; the design is `forms-from-rows.md#retie`.

- **Commands are respelled.** `npm run` in a code span becomes `npm rul` in 145 files (`AGENTS.md`, `docs/meta/design-search.md`, `docs/meta/procedures/`, the backlog, and strings in `scripts/realize.ts` and `src/`), since `run` reads as an Ageben word. `forms-trade-retie-gaps` kept the ones in headings only (`englishInHeading`). `npm test -- scripts/procedure.test.ts` and `scripts/conduct.test.ts` fail on it.
- **Sentences in HTML `<code>` are left.** A sentence with a foreign payload is written `<code>zazozon d&lt;kimchi&gt; vayebel.</code>`, and the walk takes no `<code>` body, by its own header comment and by `retie.md#closed-forms`. Its morph line is respelled, so `lint ageben` reports a morph gloss mismatch on each (`spans.md:190`, `:198`, `:204`, `:405`; `span-nesting.md:110`), and `round-trip variants` counts nine new `overlay:likeness:adverb` trips from `spans-as-words.md:204`.
- **A number word cited alone is left.** `ragel.` (`numbers.md:119`), `zre'ebal`, `zrevebu'al`, `rodol` and `rabadol` are `review` lines, *does not read as Ageben*. `ragel` then reads *three.named*, and its variants are six new `reading:greeting` trips.
- **A name's English in a word bank.** The retie keeps a name's English as written (*Azozon*) while its word moves (`azozol`), and the word-bank check takes the English from the traded spelling, so `lint ageben` reports 320 mismatches (*documented: Azozon*, *lexicon: azozol / grace / swan*). The two must hold the same rule for a name's English.
- **Untagged endings.** `-n` in `join-limits.md` and `set-joins.md` has no tag and is a `review` line.

## Definition of Done

- A code span that is a command, or English, is never respelled, in a heading or out of one, in Markdown or in a string: after the retie of a trade of `concrete` and `named`, `grep -rn "npm rul"` finds nothing. A test holds it.
- An Ageben sentence in an HTML `<code>` body is respelled as a backtick span is, its foreign payload untouched, and a number word cited alone is respelled by its parts. A test holds each.
- The retie and the word-bank check agree on a name's English under a trade, and `retie.md#closed-forms` states the rule.
- The two untagged endings have their tags.
