# forms-code-table: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (one table of every set read by code, one row each): C1, open.
- D2 (one function reads a word's code; the classify shapes read through it): C1, open.
- D3 (`SET_PARTS` entries of the table's sets from the table): C1, open.
- D4 (one `spellCode` replaces the nine spellers; callers moved, old functions deleted): C2, open.
- D5 (a test adds a fixture row and reads and spells its words with no other code): C1, open.
- D6 (forms drill: row-driven sets stay so, no set differs on more texts than phase 1 recorded): C2, open.
- D7 (`word.test.ts` unchanged and passing; `engine-diff --diff` zero differences): C2, open.
- D8 (grammar-tables.md states the table): C3, open.
- D9 (`word-code-per-set.md` deleted): C3, open.
- D10 (`verify --changed` passes): C3, open.

- C1 (D1, D2, D3, D5): landable (the old spellers stay beside `spellCode` until C2).
- C2 (D4, D6, D7): landable.
- C3 (D8, D9, D10): landable.

Forecast: C1 ~44k, C2 ~31k, C3 ~10k by `outline --cluster`; one context holds all three, so one phase plus the landing in it. `size` 3 stands (no resize: the trigger is not met).

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D1, D2, D3, D5): `src/parse/code-table.ts` (new: the table), `src/parse/word-codes.ts`, `src/parse/word-codes.test.ts` (new), `src/parse/classify.ts:31`, `:120-131`, `:734-811`, `src/parse/slot-match.ts:1-130`, `src/parse/word-blocks.ts:11`, `:95`.
2. C2 (D4, D6, D7): every caller of the nine spellers and of `actCodeForm` (the `grep -rlwE` of the function names over `src`): `src/realize/{words,acts,lists,terms,terms-blank,terms-special,terms-stand-in,body-stand-in,frames-ability,frames-stance,frames-say,frames-sake}.ts`, `src/realize/meaning.test.ts:158`, `src/parse/{gloss-inverse,gloss-built,gloss-numbers,morph-gloss,resolve}.ts`, `src/parse/gloss-leaf-*.ts` (resume, scale, greeting, greeting-special, digitless, tag, name, number-label, holder, ability, fraction, sake); then the old functions deleted from `word-codes.ts`.
3. C3 (D8, D9, D10): `docs/meta/grammar-tables.md` (a section on the table, near `#forms-drill`), `docs/backlog/ideas/root-cause/word-code-per-set.md` (deleted).

## Open files

none.

## Facts

- `npm run forms -- --drill --compare` of the start commit is recorded under **Decisions settled** once it ends (D6's measure).
- `readsSet` (`slot-match.ts`) decides `constructionPrefix` in `src/grammar/check-slots.ts`: a `parser.*` set with a slot reader is read on a word, not as a construction group. `parser.WORD_ENDING_CONSTRUCTIONS` and `parser.RANGE_MEMBER_CONSTRUCTIONS` are construction groups (`CONSTRUCTION_ID_PREFIXES`), so their rows say no slot reads them.

## Decisions settled

1. **The table's columns** (autonomous, the story leaves them to the owner): `set`, `part`, `after`, `same`, and two more: `plural` (the pronoun's `-x`, a column rather than code) and `slot: false` (a construction group a slot reads by its ids, not on a word). A hooked join's hook is the `hook` part, read through every `hook` row as `hookCodeSpelling` did.
2. **The series sets** (autonomous): the rows are `parser.JOIN_SERIES` and the series sets the slot readers read (`parser.KIND_SERIES`, `parser.RANK_SERIES`, `parser.STAND_IN_CONSTRUCTIONS`, each `same: parser.JOIN_SERIES`); the hook sets naming `parser.HOOK_EXTRA_NOUN` and the channel sets naming `overlay.evidential` are rows too, so every `SET_PARTS` entry of a code set comes from the table.
