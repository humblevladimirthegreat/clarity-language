# summaries-drop-cues: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 no summary holds a memory cue: C1, open
- D2 each rule a cue stated stays, without the label: C1, open
- D3 the `cue` home is gone: C1, open
- D4 `cue` fields of form table members removed, learner cues unchanged: C1, open
- D5 `lint:agent-summaries` fails a labelled cue, with a test: C1, open
- D6 the three meta sections: C2, open
- D7 `engine-diff -- --diff` zero, `build` passes: C2, open
- D8 `verify -- --since origin/main`: C2, open

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. About 50 order-list entries and 25 owned sentences over the grammar files, the home's code, the lint, then the renders and stamps.
- C2 (D6, D7, D8): landable. The meta pages and the phase's checks.

Forecast: one phase, as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `src/grammar/summary-homes.ts`, `src/grammar/summary-text.ts`, `src/grammar/types.ts`, `src/grammar/data-cues.generated.ts`, `src/grammar/summary-homes.test.ts`, `src/grammar/summary-text.test.ts`, `scripts/grammar-sets.ts`, `scripts/grammar-rows.ts`, `scripts/lint-agent-summaries.ts`, `src/lint/agent-summaries.ts`, `src/lint/agent-summaries.test.ts`, the nine files of `src/grammar/forms/` with a `cue` field, the grammar files that own a cue sentence or name one in an order list, `docs/grammar/claritish/allowed-required-agreed.md`, and the stage pages the render writes.
- C2 (D6, D7, D8): `docs/meta/grammar-docs.md`, `docs/meta/grammar-tables.md`.

## Open files

None.

## Facts

- Rules that cue sentences state and that stay: the vowel order of tag pairs (`tag-pronouns.md#tag-pairs`), the pointer vowels `a` `o` `u` (`pronouns.md#role-pointers`), *the role letter changes with the role, the tail stays* and *no grammar rule depends on the tail* (`root-tails.md#root-tails`), the two senses of `uremel` (`how-you-feel.md#feeling-label`), the consonant groups of the digits (`numbers.md#counts`), and the stack rule (`extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m`).
- Every other cue names a rule its section's summary already states.

## Decisions settled

None: the story leaves none open.
