# Handoff: the noun a hook describes, from the parse

**Status:** IN PROGRESS, 2026-12-30, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

**Files:** `src/parse/hook-jobs.ts`, `src/parse/types.ts`, `src/parse/scope.ts`, `src/parse/gloss-structure.ts`, `src/interpret/read-units.ts`, `src/interpret/reply-clause.ts`, `src/interpret/translate.ts`, `src/realize/terms-list.ts`, `src/realize/lists.ts`, `src/grammar/relations/core.ts`, `src/grammar/joins/structure.ts`, `docs/grammar/beginner/social-ties.md`, `docs/meta/glosses.md`, `docs/backlog/agent-decisions.tsv`, and the tests beside them

## Work map

- D1 (every idea is built or dropped): C1, C2. The one idea holds: all three sentences of its table still differ (probed 2026-12-30).
- D2 (the hook unit says what the hook describes; the reader, the gloss and the realizer read it; `sharedHookJoin` is gone): C1; the realizer in C2.
- D3 (each of the three sentences is a test: reading, gloss, and `zazozon vayebel dogozel om blahelan.` follows from the third): C1 the reading and the gloss, C2 what follows.
- D4 (decision 2 on `social-ties.md#genitive`, in its own commit with its ledger line): C3.
- D5 (`engine-diff -- --diff` changes only the sentences named): C3.
- D6 (`round-trip -- --check`): C2, again in C3.
- D7 (`npm run build`): C3.
- D8 (`npm test`): C3.
- D9 (`verify -- --changed`): C3.

- C1 (D1, D2, D3): landable. The parse's record, the reader, the gloss, a reply's rebuilt clause, their tests.
- C2 (D2, D3, D6): landable. What the realizer and the solver make of the new readings.
- C3 (D4, D5, D6, D7, D8, D9): landable. Decision 2 on its page with its row, the meta pages, the final checks, the landing.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `src/parse/hook-jobs.ts`, `src/parse/types.ts:512-535`, `src/parse/scope.ts:527-565`, `src/parse/gloss-structure.ts`, `src/interpret/read-units.ts:378-566`, `src/interpret/reply-clause.ts:504-546`, tests in `src/parse/hook-jobs.test.ts` (or beside `morph-gloss.test.ts`) and `src/interpret/read-units.test.ts` (or where the shared hook is tested now).
2. C2: `src/realize/terms-list.ts`, `src/realize/lists.ts`, `src/interpret/translate.ts` (only if the third sentence's item does not follow), their tests.
3. C3: `src/grammar/relations/core.ts:355-475`, `docs/grammar/beginner/social-ties.md`, `docs/meta/glosses.md`, the ledger, the landing.

## Open files

None.

## Facts

- The parser sets `onLeft` on a genitive and on an extra-noun hook right after a `/b/` word. A verb list's shared units (`sharedUnits`) get jobs too, but `readUnit` reads them with the outer clause, so `clause.units.indexOf(unit)` is -1 there: that is why the third sentence's `om` falls to the claim.
- `HUnit.closes` is the precedent for a record by word position (`at`) and not by word: the tree stays a tree. `reply-clause.ts` moves those positions while it reads a rebuilt clause and puts them back.
- `engine-diff`'s `parse` kind records glosses, so a new field of the tree does not show there.
- A follow-up in `docs/backlog/follow-ups.md` (`solver-wrong-answers-follow-ups-2026-12-28`, phase 4) already holds the hook right after a topic word, read as the claim's. It stays there.

## Decisions settled

- The general change, not one kind of word at a time (the story's decision 1).
- `om` after a list's join word is every item's, whatever the letter of the words between (the story's decision 2, medium): C3 states it.
- The record is a word position, as `closes` is (autonomous, Code shape): a word in two places of the tree would be met twice by the walkers that find words by shape.
