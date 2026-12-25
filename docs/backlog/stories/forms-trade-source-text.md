---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-trade-page-spans"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-24 by the trial of `forms-tree-trade-trial`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: the spellings in source and data files that the closed-form retie does not carry. They are nearly all of the `test` job's failures: with the two masks below lifted, 185 test files fail. The walk is `respellSourceForms` and `walkForms` (`src/forms/retie.ts`, `scripts/lib/retie-forms.ts`); the design is `forms-from-rows.md#retie`.

- **One-word literals.** 3,662 `review` lines say *literal not read as Ageben (one word, or English in it)*. An act word (`"yel"`), an ending (`"l"`) or a hook in a test or an engine list keeps the old spelling: *yel: an act or polar series word takes -l / -m / -r, never the call ending -n* in 13 test files. `LEXICAL_ENDING_FORMS` in `src/flashcards.ts:305` (`"elol"`, `"ahul"`) is one in engine code, and stops the flashcards build (*ending note phasal: -n reads lasting / sure*).
- **Names in gloss text.** A morph gloss in a test, a fixture or a pack writes a name as it was spelled (`z-Azozon`), and the retie respells name labels only on a page's morph lines (since `forms-trade-page-spans`, in a page's English and a source literal too, by `nameMoves` in `src/forms/retie.ts`; fixtures and packs are left): *GlossSpellError: no Ageben form glosses as z-Azozon* in 12 test files, and the expected glosses of `src/interpret/`, `src/realize/`, `src/spec/` and `src/mind-map/` tests.
- **Names in JSON.** The retie walks no JSON. `"application": "eguyen"` in `src/game/application.json` and `data/packs/wizard/tools.binding.json`, and `"avonan"` in `src/generic-ui/fixtures/files.json`, give *ManifestError: the binding's application is no name word*. That error in a hook stopped a whole test shard (0 of 1,739 passed), so it hid the rest of that shard until the trial respelled the three by hand.
- **Prose verdicts.** 63 `noise` and `pending` entries of the grammar rows quote a page sentence that holds a form (`src/grammar/restrictors/core.ts`, `knowing/moods.ts`, `reviews.ts`), and the job `grammar rows` fails: *the section no longer holds "…"*.
- **Rejection messages.** A row's `message` names bare endings (*takes -l / -m / -r, never the call ending -n*, `src/grammar/speech/turns.ts:204`) that stay as they were, beside code spans in the same message that move.
- **Heading ids in tests.** `scripts/lint-anchors.test.ts:45` holds `rather-ol`, which its own fixture's heading no longer gives.
- **The tests of `src/forms/` and `src/retie/`.** The retie skips both folders, which hold both spellings, so 20 test files of `src/forms/` fail on any trade committed to the tree.

A literal whose spelling the test is not about is better named by its job, as `forms-fixed-codes` did in the engines; the retie carries the rest.

## Definition of Done

- After a trade of `concrete` and `named` is committed and retied, no test fails on a spelling the retie left in a source literal, a gloss text, a JSON file, a prose verdict or a rejection message: each is respelled by the retie, or names its member by its job. A test of the retie holds one case of each kind.
- `LEXICAL_ENDING_FORMS` names its members by set and job.
- A test under `src/forms/` or `src/retie/` that trades members builds its spellings from the inventory, so it passes on a tree whose own spelling moved; one that must hold a spelling on purpose says why in the file.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
