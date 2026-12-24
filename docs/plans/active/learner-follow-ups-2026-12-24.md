# Handoff: learner follow-ups of 2026-12-24

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight)

**Landable cut:** none (no cluster is committed yet)

## Work map

Every quoted item was checked and holds, so nothing is dropped. The forecast is one phase, as `size` says: C1 about 25k, C2 about 20k and C3 about 48k by `outline --cluster`.

- D1 (Part 1, its three items): C2, open.
- D2 (Part 1, a test for each English sentence): C2, open.
- D3 (Part 1, `npm run build`): C2, open.
- D4 (Part 2, its item): C3, open.
- D5 (Part 2, `npm run lint:cheat-sheet-print`): C3, open.
- D6 (Part 3, its two items): C1, open.
- D7 (Part 3, a test for the link and the label): C1, open.
- D8 (Part 3, `npm run engine-diff -- --diff`): C1, open.
- D9 (`npm run verify -- --changed`): each cluster, open.

- C1 (D6, D7, D8): landable.
- C2 (D1, D2, D3): landable.
- C3 (D4, D5): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D6, D7, D8), an error's link and an empty box: `src/parse/enforce.ts`, `src/parse/enforce-rows.ts` and its test, `src/mind-map/build.ts` and its test, `docs/meta/mind-map.md`.
2. C2 (D1, D2, D3), the kin table and the helper: `src/english-helper/analyze.ts` and its test, `src/english-helper/cases.tsv`, `docs/grammar/say-people-places.md` (`#kin-words`, its agent summary too).
3. C3 (D4, D5, D9), the four sheets in print: `docs/grammar/cheat-sheets/people-pointing.md`, `docs/grammar/cheat-sheets/why-allowed.md`, `docs/grammar/cheat-sheets/word-reach.md`, `docs/grammar/claritish/cheat-sheet.md`.

## Open files

None.

## Facts

- `hostedJobsOf` reads the rules of `rulesOfHosted()`, which keep a row's slots and jobs and drop the row itself; the row's first `cite` anchor is the section wanted (`overlay.former.adverb`: `residue-and-former.md#former-climate`).
- No cue row of the helper has a form `digitWordPattern` matches (a probe over the 2,344 rows of the cue index), and `numberCuePhrase` is its only caller.
- *Mom* is skipped in `analyzeEnglish` by `first.proper ? undefined : cueMatches…`; *my mom* already gets both kin rows. *My son* and *my daughter* get only an alias, and *my eldest child* gets the *eldest sibling* row.
- `MapNode.part` of a clause in a quote is the clause's around it, so a label may not be read from it there.
- Pages over at the fork: `people-pointing` page 2 (1209px of 979px), `why-allowed` after page 4, `word-reach` page 5 by one sentence, `claritish` pages 1 and 2 (4 printed for 2).

## Decisions settled

- **Which section an error of `hostedJob` links** (autonomous, following the grammar): the first cite of the row whose `hosted` jobs the check read.
- **What an empty clause box says** (autonomous, writing): the clause's own words, as the item proposes, by a drawing rule in `docs/meta/mind-map.md`.
- **How *Mom* reaches its row** (autonomous, code shape): a name matches a cue only when a row's cue is that word written with its capital.
