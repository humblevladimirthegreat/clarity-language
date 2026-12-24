# Forms follow-ups 2026-12-23: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1, preflight.

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (C1): open. Interpreter and lexicon-review tests, a `role` subject's key ends in its job.
- D2 (C1): open. 34 lines of `gold.jsonl`, only `key`.
- D3 (C1): open. `engine-diff -- --diff` after C1.
- D4 (C1): open. `round-trip -- --check`.
- D5 (C2): open. Registry and lexicon-review tests.
- D6 (C2): open. `typecheck`, no caller of the old name.
- D7 (C3): open. Word grammar and word-shape row tests.
- D8 (C3): open. `parse.mjs 'zazozon vabamuel.'` prints the advice.
- D9 (C3): open. `add-verdicts` tests, three cases.
- D10 (C3): open. `slot-match` test under a trade of `topic` and `generic`.
- D11 (C3): open. `engine-diff -- --diff`, only the new row.
- D12 (C3): open. `round-trip -- --check`.
- D13 (C3): open. `forms -- --drill --compare`.
- D14 (C4): open. `llm-prompt` test on `red/adj`.
- D15 (C4): open. `src/game/engine.test.ts`.
- D16 (C4): open. `typecheck` refuses a letter given to `leaf`.
- D17 (C5): open. The worklist is empty.
- D18 (C5): open. Worklist and fragment tests.
- D19 (C5): open. `build`, tags alone changed on the four pages.
- D20 (C6): open. The vowel-tag script again.
- D21 (C6): open. `--tag-fragments`, nothing untagged, nothing failed.
- D22 (C6): open. `git diff --word-diff docs/grammar`, only `{data-form=…}`.
- D23 (C6): open. `verify -- --changed`, and the full `verify`.

- C1 (D1, D2, D3, D4): landable.
- C2 (D5, D6): landable.
- C3 (D7, D8, D9, D10, D11, D12, D13): landable.
- C4 (D14, D15, D16): landable.
- C5 (D17, D18, D19): landable.
- C6 (D20, D21, D22, D23): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4), role letters in stored keys (about 5k): `src/interpret/actions.ts`, `src/interpret/standing-orders.ts`, `scripts/lib/lexicon-review-subjects.ts`, `scripts/lib/lexicon-review.test.ts`, `data/lexicon-review/gold.jsonl`.
2. C2 (D5, D6), server config (about 6k): `scripts/lib/models/registry.ts`, `scripts/lib/models/registry.test.ts`, `scripts/lib/lexicon-review-runner.ts`, `scripts/lib/lexicon-review.test.ts`, `scripts/lexicon-review.ts`, `scripts/phase5-metaphor-assign.ts`.
3. C3 (D7, D8, D9, D10, D11, D12, D13), row slots, the three-letter root, verdict lines (about 40k): `src/forms/word.peggy`, `src/generated/word-parser.js`, `src/forms/word-shape-fns.ts`, `src/forms/word-shape-rows.test.ts`, `src/forms/word.test.ts`, `src/grammar/hooks/joined.ts`, `docs/meta/unassigned-reserved.md`, `src/grammar/add-verdicts.ts`, `src/grammar/add-verdicts.test.ts`, `src/grammar/types.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/topic.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/roles/core.ts`, `src/grammar/predication/reach.ts`, `src/grammar/fixtures/expand-rows.jsonl`, `docs/grammar/advanced/hook-compounds.md`.
4. C4 (D14, D15, D16), spellings of the helper and the game (about 20k): `src/game/voice.ts`, `src/game/generate.ts`, `src/game/quests.ts`, `src/closed-roots.ts`, `src/english-helper/detectors.ts`, `src/english-helper/llm-prompt.ts`, `src/english-helper/llm-prompt.test.ts`.
5. C5 (D17, D18, D19), fragment tags on four pages (about 10k): `docs/grammar/intermediate/list-structure.md`, `docs/grammar/beginner/clause-sequence.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/advanced/special-values.md`, `src/forms/tags-read.json`.
6. C6 (D20, D21, D22, D23), vowel tags (about 30k): `docs/grammar/beginner/pronouns.md`, `docs/grammar/intermediate/conversation-length.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/intermediate/compound-families.md`, `docs/grammar/cheat-sheets/why-allowed.md`, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/word-reach.md`, `docs/grammar/cheat-sheets/roles.md`, `docs/grammar/beginner/intention.md`, `docs/grammar/intermediate/try.md`, `docs/grammar/cheat-sheets/knowing-intending.md`, `docs/grammar/say-amounts.md`, `docs/grammar/advanced/stance-bars.md`, `docs/grammar/beginner/review.md`, `docs/grammar/intermediate/role-parts.md`, `docs/grammar/cheat-sheets/vowels.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/cheat-sheets/word-shape-clause.md`, `docs/grammar/cheat-sheets/people-pointing.md`, `docs/grammar/say-people-places.md`, `docs/grammar/beginner/label-seams.md`.

## Open files

None.

## Facts

- Forecast: about 110k of cluster context over the start, so 1 to 2 phases, as the story's `size` of 2 says; no resize.
- The worklist of C5 is 65 tags now, not 89 (special-values 31, list-structure 15, stand-in-vowels 12, clause-sequence 7).
- C6's tags are 378 now, not 375 (45 after a seam and 333 alone).

## Decisions settled

None yet; the story leaves none open that its parts do not settle.
