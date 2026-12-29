# Page checks that need no table

**Status:** IDEA, 2026-12-03. Carried from the rejected plan `checkable-section-rules.md` (its units C1 to C5) through the *Later, not planned* list of `executable-grammar-tables.md`. User decision 2026-12-04: the plan is an [audited run](../../../.runner/node_modules/story-runner/docs/decisions.md#audited-runs); the user audits the grammar afterwards.
**Related:** [what the build checks](../../meta/doc-style.md#what-the-build-checks), [marking Ageben](../../meta/grammar-docs.md#marking-ageben), `src/lint/free-english.ts` (`exampleBlocks`), `src/lint/practice-items.ts`, `src/lint/ageben-docs.ts`, `src/lint/learning-order.ts`, [terminology.md](../../grammar/terminology.md); the unit briefs in `checkable-section-rules.md`.
**Decisions:** *audited*

## Problem

Five kinds of slip on stage pages pass the build today and are found only by a reader. None needs the grammar tables: each reads the pages alone.

## Sketch

One check each, reporting first and failing the build once its findings are cleared:

- **Translation index.** One Ageben sentence given two different English translations across the stage pages, or a translation that uses neither a content root's gloss nor any of its aliases.
- **Fix it sentences.** The correction must parse, and must differ from the wrong sentence in one run of adjacent words. The parser stops at the first failure, so a second changed place is how a second error shows.
- **Expected failures.** An example moved inline because a tool check failed carries the gap's id in a marker (`<!-- lint: gap ID -->`); the build exempts it from that check and fails when the check would pass, saying to remove the marker. The examples under *Realizer and gloss gaps* in `TODO.md` are the first users.
- **Page shape.** Two leads or none; bold or code in a heading; a syllable breakdown whose letters differ from its form; two sentences on one page that share 90% of their words; a test title citing a `page.md:N` that no longer holds its example.
- **Term order.** A house term used in prose before the page that first teaches it, with the terms and their first-taught anchors taken from `terminology.md`. The learning-order lint already does this for forms.

## Open questions

1. **Which fail the build.** Options: (a) all five once clean; (b) only those with no false positives on the first report. **Recommendation: (medium)** (b). The near-duplicate sentence rule and the translation index will flag deliberate repeats, and a noisy gate gets an allowlist that hides real findings; the Fix it check and the expected-failure marker are exact and can fail at once.
2. **Whether the translation index wants a ruling per mismatch.** A root's gloss missing from a translation is sometimes a better English word. Options: (a) add the word as an alias; (b) change the translation. No basis to choose in general: it is a lexicon choice per root.
