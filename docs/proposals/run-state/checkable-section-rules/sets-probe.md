# Sets probe (M1)

Measurement for open decision 1 of `checkable-section-rules.md`: the inventories a summary claim (`only[SET: …]`, `all[SET]`, `none[SET]`) could name with no new data.
Counts come from `tmp/scratch/sets-probe.ts` (not committed), which loads the data through `loadClosedWords()` and `loadDefaultTables()` and imports the exported parser constants; the unexported ones were counted in the source.

## Sets per source

| Source | Sets | Notes |
| --- | --- | --- |
| `closed:<kind>` | 5 | 44 rows |
| `overlay:<kind>` | 27 | 250 rows; 50 sets as `overlay:<kind>/<pos>` |
| `lexicon:<kind>` | 13 | 1422 published roots; `lexicon-compounds.csv` (1009 rows) has no `kind` |
| `slot:<feature>` (`data/word-slots.csv`) | 22 | letters or endings per word feature |
| parser inventories | 34 | 26 with an exported value or type, 8 only as an unexported constant; listed below |

## Data sets

### `closed:<kind>` (`data/closed-words.csv`, `CLOSED_WORD_KINDS` in `src/closed-words.ts`)

| Set | Members |
| --- | --- |
| `closed:linker` | 9 |
| `closed:polar` | 19 |
| `closed:pronoun` | 5 |
| `closed:stance` | 7 |
| `closed:turn` | 4 |

### `overlay:<kind>` (`data/lexicon-overlays.csv`, `tables.overlays`)

Members are rows (a form on two letters counts twice); the letter split follows each.

| Set | Members | By letter |
| --- | --- | --- |
| `overlay:ability` | 2 | h 1, w 1 |
| `overlay:attempt` | 3 | h 3 |
| `overlay:cause` | 2 | th 1, w 1 |
| `overlay:clause_hinge` | 56 | cite 6, g 19, h 12, th 15, w 4 |
| `overlay:decision` | 3 | th 3 |
| `overlay:evidential` | 42 | th 21, w 21 |
| `overlay:exchange` | 2 | g 1, h 1 |
| `overlay:former_climate` | 2 | h 1, w 1 |
| `overlay:identity` | 1 | g 1 |
| `overlay:join_relation` | 20 | g 10, h 10 |
| `overlay:likeness` | 8 | cite 2, g 2, h 2, w 2 |
| `overlay:list_verb` | 10 | v 10 |
| `overlay:locative` | 14 | g 7, h 7 |
| `overlay:may` | 6 | th 3, w 3 |
| `overlay:mention` | 2 | g 2 |
| `overlay:mirative` | 3 | th 3 |
| `overlay:notional` | 6 | th 3, w 3 |
| `overlay:of_relation` | 12 | g 6, h 6 |
| `overlay:pairing` | 1 | w 1 |
| `overlay:phasal` | 24 | h 9, th 3, w 12 |
| `overlay:plan` | 3 | th 3 |
| `overlay:proxy` | 2 | g 1, h 1 |
| `overlay:residue` | 2 | h 1, w 1 |
| `overlay:sake` | 18 | th 9, w 9 |
| `overlay:stimulus` | 1 | g 1 |
| `overlay:unpicked` | 2 | g 1, w 1 |
| `overlay:want` | 3 | th 3 |

### `lexicon:<kind>` (`data/lexicon-published.csv`, `tables.published`)

`lexicon:body` 122, `lexicon:counting` 94, `lexicon:creature` 106, `lexicon:doing` 87, `lexicon:food` 121, `lexicon:mind` 87, `lexicon:named` 262, `lexicon:nature` 92, `lexicon:person` 98, `lexicon:place` 100, `lexicon:sign` 83, `lexicon:title` 65, `lexicon:tool` 105.

### `slot:<feature>` (`data/word-slots.csv`, `SLOT_FEATURES` in `src/parse/word-slots.ts`)

Each row is a set of PoS letters, of endings, or both: 15 rows name letters (1 to 8 letters each), 7 name endings (1 to 3 each; 2 rows name both), 2 (`self pointer`, `scope island`) name neither. The proposal's naming sources do not list this file; it is the only data that ties endings or letters to a feature.

## Parser inventories

| Set | Members | Where in code |
| --- | --- | --- |
| `series:join` | 10 | `src/parse/series.ts` `JOIN_SERIES`; also `JOIN_SERIES_CONSTRUCTIONS` in `src/parse/constructions.ts`, and an unexported copy `SERIES` in `src/parse/gloss-inverse.ts` |
| `series:rank` | 4 | `src/parse/series.ts` `RANK_SERIES` |
| `series:bar` | 3 | `src/parse/series.ts` `BAR_SERIES` |
| `series:scale` | 3 | `src/parse/series.ts` `SCALE_SERIES` |
| `series:kind` | 2 | `src/parse/series.ts` `KIND_SERIES` |
| `series:implied-subject` | 5 | `src/parse/sentence-build.ts` `IMPLIED_SUBJECT_SERIES`, not exported |
| `series:named-stand-in` | 9 | `src/parse/classify.ts` `NAMED_STAND_IN_SERIES`, not exported |
| `series:stand-in` | 4 | `src/parse/classify.ts` `STAND_IN_SERIES`, not exported; `STAND_IN_CONSTRUCTIONS` keys (4) are exported |
| `ending:all` | 9 | `Ending` type in `src/parse/types.ts` (a type, no value); `WORD_ENDING_CONSTRUCTIONS` keys in `src/parse/constructions.ts` |
| `ending:plain` | 3 | `src/parse/gloss-inverse.ts` `ENDINGS` (`l m n`) |
| `ending:join` | 8 | `src/parse/gloss-inverse.ts` `JOIN_ENDINGS`, not exported |
| `pos:all` | 10 | `Pos` type in `src/parse/types.ts`; value copies `POS` in `src/parse/gloss-inverse.ts` and `POS_LETTERS` in `src/parse/word-slots.ts`, not exported |
| `pos:plural` | 6 | `WORD_PLURAL_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `pos:clause-role` | 6 | `src/parse/classify.ts` `CLAUSE_ROLE_POS`, not exported |
| `family` | 10 | `WORD_FAMILY_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `xfamily` | 10 | `WORD_XFAMILY_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `reading` | 11 | `WORD_READING_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `force` | 5 | `FORCE_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `polar` | 2 | `POLAR_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `restrictor` | 5 groups, 24 forms | `RESTRICTOR_CONSTRUCTIONS` keys, `src/parse/constructions.ts`; the forms are `RESTRICTOR_CORE` in `src/parse/classify.ts`, not exported |
| `hook:form` | 27 | `HOOK_FORM_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `hook:extra-noun` | 37 | `src/parse/morph-gloss-tables.ts` `HOOK_EXTRA_NOUN` |
| `hook:vowel` | 10 | `src/parse/gloss-inverse.ts` `HOOK_VOWELS`, not exported |
| `range-member` | 5 | `RANGE_MEMBER_CONSTRUCTIONS` keys, `src/parse/constructions.ts` |
| `linker` | 9 | `src/parse/linkers.ts` `LINKER_ENGLISH` (same count as `closed:linker`) |
| `linker:clearing` | 2 | `src/parse/linkers.ts` `CLEARING_LINKERS` |
| `overlay-kind:holder-host` | 3 | `src/parse/classify.ts` `HOLDER_HOST_KINDS` |
| `overlay-kind:graded-stance` | 8 | `src/parse/overlay-grade.ts` `GRADED_STANCE_KINDS` |
| `overlay-kind:clause-adverb` | 4 | `src/parse/classify.ts` `CLAUSE_ADVERB_KINDS`, not exported |
| `overlay-kind:bar` | 6 | `src/parse/classify.ts` `BAR_OVERLAY_KINDS`, not exported |
| `overlay-kind:zone` | 4 | `src/parse/classify.ts` `ZONE_OVERLAY_KINDS`, not exported |
| `stance:ungraded` | 1 | `src/parse/overlay-grade.ts` `UNGRADED_STANCE_FORMS` |
| `closed-root` | 44 | `src/closed-roots.ts` `CLOSED_ENTRIES` |
| `nested` | 7 | `src/parse/boundaries.ts` `NESTED_KINDS` |

The set names in the first column are suggestions in the proposal's style; only `series:join` and `ending:noun` come from the proposal.

## Findings

- **No per-PoS ending table.** `ending:noun` and the like have no source: the endings are one `Ending` type for every letter, and the only letter-to-ending ties are the `word-slots.csv` rows and the checks in `enforce-word.ts`. A per-PoS ending set needs new data or a new exported table.
- **Several inventories are types or unexported constants** (`Pos`, `Ending`, `JOIN_ENDINGS`, `RESTRICTOR_CORE`, the stand-in series, the overlay-kind groups in `classify.ts`). A check that names them needs them exported first, or reads the `*_CONSTRUCTIONS` keys that mirror some of them.
- **Duplicated inventories**: the join series has three copies (`JOIN_SERIES`, `JOIN_SERIES_CONSTRUCTIONS`, unexported `SERIES`), and the PoS letters at least three (`Pos`, `POS`, `POS_LETTERS`). A named set should resolve to one of them.
- **`overlay:<kind>` alone mixes letters**: 17 of the 27 kinds sit on two or more letters, so a claim about one page's letter needs the `/pos` form, and the `cite` rows (8) have no letter at all.
