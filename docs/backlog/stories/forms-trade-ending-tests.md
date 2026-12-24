---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-24 by the trial of `forms-tree-trade-trial`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: code outside the parser that still reads an ending of the word-ending set by its letter, in a regular expression. `forms-trade-retie-gaps` named the job in the `endsWith` tests it listed; these it did not list, and `npm run lint:form-literals` passes on them.

- `src/flashcards.ts:312` (`coveredByEndingNote`, `/[lr]$/`): under the trade a concrete overlay is no longer covered by its ending note, so the build throws *overlay ugen: no example for any row at evidentiality.md#intermediate-practice*. It fails the jobs `flashcards` and `docs:publish`. `src/flashcards-overlays.ts:95` has the same test. With both respelled by hand, and `LEXICAL_ENDING_FORMS` with them (`forms-trade-source-text`), both jobs pass.
- Found by `grep`, their effect under the trade not seen on its own: `src/claritish-keywords.ts:44`, `src/english-helper/detectors.ts:390`, `src/lint/ageben-words.ts:92` and `:93` (which take `ln` for a name instance, `nl` under the trade), `src/forms/respell.ts:395` and `:419`, `src/round-trip/variants.ts:162`, `scripts/rename-language.ts:98`.
- **Round-trip rises of no traced cause.** The job `round-trip variants` writes `aol` as a variant of the hooks `an`, `am` and `un` (*in-clause-hooks.md:133 (an form an→aol)*), and those trips are new under `hookJob:clause` (0 → 6), `hookJob:span` (0 → 6) and `hookJob:extraNoun` (5 → 7). Under the trade `aol` is the named hook and `aon` the concrete one, so the variant's form comes from somewhere the trade didn't reach. Find it first.

## Definition of Done

- No code outside `src/forms/`'s spelling boundary tests an ending of the word-ending set by its letter, in a regular expression or otherwise: each site above names the job through a lookup, as `forms-fixed-codes` does.
- The round trip's hook variants take their forms from the inventory, so a trade of `concrete` and `named` raises no `hookJob` key of `round-trip variants`.
- `npm run lint:form-literals` fails on a regular expression with a class of ending letters (`/[lr]$/`, `/[lmr]$/`) in engine code. A test holds it.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
