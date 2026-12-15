# Idea: vocab flashcards v3

**Status:** IDEA 2026-11-21. v2 shipped 2026-11-21: four Ageben packs (Beginner, Intermediate, Advanced, Everything), unlocked one checkpoint at a time, with overlay, ending, set and closed-word notes, built at publish and offered on the [Flashcards](../../grammar/flashcards.md) page; [`docs/meta/flashcards.md`](../../meta/flashcards.md) owns it.

**Related:** [`src/flashcards.ts`](../../../src/flashcards.ts), [`src/flashcards-examples.ts`](../../../src/flashcards-examples.ts), [`scripts/flashcards-package.py`](../../../scripts/flashcards-package.py), [`scripts/flashcards-check.py`](../../../scripts/flashcards-check.py), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv).

## Problem

The v2 packs drill each word and grammar form on its own: a word note gives the bare form or one anchor example, and a set note blanks one member of a closed set. A learner never has to produce a form inside a fresh sentence, never sees a root with its ending applied as a prompt, and never has to tell apart two forms that look or sound alike.

## Sketch

- **Cloze from sentences.** Blank a form inside a checked example sentence from its anchor section, never from a checkpoint item (checkpoints stay fresh for the page's Practice).
- **Inflected prompts.** Show a root with a part-of-speech letter and ending applied (as the lessons use it) instead of only the citation form.
- **Confusable pairs.** Cards that set two near forms side by side (a spelling or a meaning), so that the learner must pick one.

## Open questions

- **Which confusable pairs.** A measured list (spelling distance, shared host, same kind) or a hand list? No basis to choose yet; a measurement over the lexicon and overlays would settle it.
- **Stage tag on root and compound notes.** v2 root and compound notes carry `ageben::root` / `ageben::compound` and the checkpoint tag, but no `ageben::stage::<band>` tag (overlay and closed-word notes do). Add it, or drop the stage tag everywhere since the checkpoint tag names the band? **Recommendation:** (medium) add it, so one search by band works across every note type.
