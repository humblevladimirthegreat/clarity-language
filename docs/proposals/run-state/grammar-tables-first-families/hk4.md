# HK4: hook compound and hooked join rows

Rows in `src/grammar/hooks/joined.ts` (23: 9 reservation word rules, 14 construction rows). None is live: no row names a sited position or `scope: "clause"`; `engine-diff --diff` printed 0 differences.

## Differences (page against engine)

None found while writing the rows. Every witness was checked with one `node scripts/parse.mjs --check-lexicon` call (2026-12-03); each gave what `m6b-hooks.md` quotes. The prose pass (`--prose`) is not done yet, so no sentence has been judged.

## Fields

- **In-word part of a word (hook part, join part).** No slot field picks out the hook part or the join part inside one word. The rows use `seam` (`x`, `mx`, `rx`) and `vowels` for the hook part, and `set` for the part a rule reads (`hookedJoinTime`: `parser.TIME_HOOKS` is the hook part with its ending; `hookedJoinRestrictor`: `parser.TIME_JOINS` is the join part). Holding these properly needs a slot on a `word` template position (or a `part` field on `Slot`).
- **Hooked join apart from a hook prefix.** Both carry `x` / `mx`; a slot of `letters` + `seam` picks out both. The `word.hookedJoin` template tells them apart (a join series after the seam, not a root), but no slot can name a template. Repro: `node scripts/parse.mjs --check-lexicon 'zazozon gexohahal.' 'zexual blohahal vezuvel.'`.
- **A hosted `bl-` word as a partner.** No slot field picks one out (`notBl` is its negation only), so the landmark partners have `slot: {}` (`sentence.npJoinClose.joinLandmark`, `hookedJoinLandmark`, `hookedJoinPointBackLandmark`).
- **Five-letter published root** (`word.family.hookCompound`, D-50): the template says `root: true` (`V(CV)+`); no field says *five letters* or *in the lexicon*.
- **Binding in play** (`hookedJoinUnbound`, `resolve.landmark.bound`): `reach: "antecedent"` says there is an antecedent; no field says *the latest landmark*, or *a time landmark on /h/*.
- **Letters from `word-slots.csv`** (`hookPrefixSlot` `g z d b h`, `hookedJoinSlot` `z d b h`): no parser set holds them; the rows write the letters out.
- **Hook-prefix vowels** (`ao ae oe ua ue uo a e o u`, `HookPrefixVowels` in `word.peggy`): no parser set; the templates spell them.

## Notes

- `reserved.hookCompound.threeLetterRoot` (D-50) is a `noWord` row, though the parser reads its witness as another word (`zazozon vanalul.` → `not in the lexicon: vanalul`); the row check counts that as rejected.
- `hookedJoinRestrictor` had no note in its hand entry; the row's note (*Another join bounded by a time has no reading yet.*) is new text.
