# A linker with no sentence before it

**Status:** IDEA, 2026-12-14.  
**Related:** grammar pages [sentence linkers](/sentence-linkers#past-a-period), [word reach](/word-reach#past-the-period), [short replies](/fill-ask-jobs#short-replies); `src/grammar/fill-ask.ts` (`shortReplyNoSentence`), `docs/meta/unassigned-reserved.md`.

Not design authority. Found by `simplify-reference-binding` (2026-12-12); a refill checker confirmed it on 2026-12-14.

## Problem

A sentence linker, a discourse hook or a polar word with no sentence before it parses: `yaol.` reads as *yes* and `xezem zazozon vehohel.` as *however, Azozon sits*, each as the first sentence of a conversation. A short reply in the same place is rejected (`shortReplyNoSentence`). The pages say all of these words have nothing to read there: `sentence-linkers.md#past-a-period` and the binding table and fallback paragraph on `word-reach.md#past-the-period` (*with none there, a linker or a polar word has nothing to read, and a short reply is not a sentence*). So the pages treat the four kinds alike, and the parser rejects only one.

## Sketch

Reject a sentence linker, a discourse hook or a polar word with no sentence before it, as other talk-keyed pointers are rejected when the talk has not set their key. The parser already knows whether a sentence stands before (`sentenceBeforeReply`, behind `shortReplyNoSentence`). The new rejection would get a row in `src/grammar/fill-ask.ts` or the linkers' family file, an entry in `docs/meta/unassigned-reserved.md`, and a line on `sentence-linkers.md#past-a-period` that names it.

## Open questions

- **Reject or read?** (a) A new rejection, such as `linkerNoSentence`, so the parser matches the pages. (b) Leave it parsing, and reword both pages to say these words read as if nothing came before (a polar word then answers nothing, and a linker links to nothing). (c) Treat a polar word as a short reply (under `shortReplyNoSentence`), and give the linkers and discourse hooks a rejection of their own. **Recommendation:** (a). The pages already say these words have nothing to read, and the short reply is rejected for the same reason. Confidence: medium.
- What happens after a goodbye and at the start of a quote: the pages say the window is empty there too, so the rejection would apply there as well.
- Whether any doc example starts a conversation with a linker or `yaol` (count them with `node scripts/find.mjs` before choosing).
