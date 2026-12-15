---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language"
  ]
}
---
Reject a sentence linker, a discourse hook or a polar word with no sentence before it, as a short reply is rejected there. From the idea `linker-no-sentence-before.md` (2026-12-14), found by `simplify-reference-binding` (2026-12-12) and confirmed by a refill checker on 2026-12-14.

**Design authority:** `sentence-linkers.md#past-a-period`, `word-reach.md#past-the-period`, `fill-ask-jobs.md#short-replies`; `src/grammar/fill-ask.ts` (`shortReplyNoSentence`), `docs/meta/unassigned-reserved.md`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Problem

A sentence linker, a discourse hook or a polar word with no sentence before it parses: `yaol.` reads as *yes* and `xezem zazozon vehohel.` as *however, Azozon sits*, each as the first sentence of a conversation. A short reply in the same place is rejected (`shortReplyNoSentence`). The pages say all of these words have nothing to read there: `sentence-linkers.md#past-a-period`, and the binding table and fallback paragraph on `word-reach.md#past-the-period` (*with none there, a linker or a polar word has nothing to read, and a short reply is not a sentence*). So the pages treat the four kinds alike, and the parser rejects only one.

## Ruling

The idea's recommendation (a, medium), `page-wins` (settling rules 1 and 4): a new rejection, such as `linkerNoSentence`, so the parser matches the pages, as other talk-keyed pointers are rejected when the talk has not set their key. The parser already knows whether a sentence stands before (`sentenceBeforeReply`, behind `shortReplyNoSentence`). The rejection gets a row in `src/grammar/fill-ask.ts` or the linkers' family file, a reservation entry, and a line on `sentence-linkers.md#past-a-period` that names it. The pages say the window is empty after a goodbye and at the start of a quote too, so the rejection applies there as well. A new rejection id is added only where the message the learner reads would mislead under `shortReplyNoSentence` (settling rule 4). The options not taken: (b) leave it parsing and reword both pages so these words read as if nothing came before; (c) treat a polar word as a short reply and give the linkers and discourse hooks a rejection of their own.

Breakage: no query key marks a conversation's first sentence, so the count is taken with `node scripts/find.mjs --from HEAD --count` once the rejection is in the working tree, and recorded in the handoff. A doc example that opens a conversation with one of these words is rewritten to give it a sentence before, or marked as the error.

## Definition of Done

- `yaol.` and `xezem zazozon vehohel.` as a conversation's first sentence, and a linker, discourse hook or polar word right after a goodbye and at the start of a quote, are `reject` witnesses of the row that cites `sentence-linkers.md#past-a-period`, and the parser rejects each.
- `sentence-linkers.md#past-a-period` names the rejection, and `word-reach.md#past-the-period` agrees with it.
- Each doc example the rejection broke is rewritten or marked as an error.
- The ruling is a line of `src/grammar/agent-rulings.tsv`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
