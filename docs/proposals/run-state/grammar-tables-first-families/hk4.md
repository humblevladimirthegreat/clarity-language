# HK4: hook compound and hooked join rows

Rows in `src/grammar/hooks/joined.ts` (23: 9 reservation word rules, 14 construction rows). None is live: no row names a sited position or `scope: "clause"`; `engine-diff --diff` printed 0 differences.

## Differences (page against engine)

Every witness was checked with one `node scripts/parse.mjs --check-lexicon` call (2026-12-03); each gave what `m6b-hooks.md` quotes. The prose pass (HK4b, `--prose hook-compounds.md hooked-joins.md`) judged 42 sentences: hook-compounds.md 10 backed, 4 noise; hooked-joins.md 9 backed, 18 noise, 1 pending. One difference, kept as `prose.pending` in `joined.ts`:

### hooked-joins.md: Endings and items (`#hooked-joins-endings`)

- Page: *The join inside a hooked join is still a join, so it takes every join ending with its usual reading, under any hook ending.* The join's `-n` (taught on `set-joins.md`: `zuan vezuvel.` parses as `NAME[z-everything]`) and the hook's `-n` are rejected inside a hooked join, with no rejection id (`reserved.hookedJoin.nEnding`, open).
- Repro: `node scripts/parse.mjs --check-lexicon 'zuan vezuvel.' 'zoxuan blohahal vezuvel.' 'zonxual blohahal vezuvel.'` printed `NAME[z-everything] | v-sleep`, then `ERROR word "zoxuan": Expected [lmr] but "n" found.`, then `ERROR word "zonxual": Expected [aeou], … but "x" found.`

### Checked, no difference

- hook-compounds.md `#hook-prefixes`, *with no landmark to point back to* (noise, a reading claim): `zuoxoduvul vowurol. zazozon vezuvel ul boduvur.` parses (`b-←duel`), but so does `zazozon vezuvel ul boduvur.` with no antecedent at all, so the parser states nothing here; whether the reader binds `boduvur` to the prefix's stem was not checked (`reading.mjs probe` printed only *no clash*).
- hooked-joins.md `#hooked-joins`, a SHARED `/ɡ/` word after the landmark (backed by `sentence.npJoinClose.joinLandmark`): `zexual blohahal gogozel vezuvel.` parses, `zexual gogozel blohahal vezuvel.` is `hookedJoinLandmark`.
- *Every hook in the extra-noun grid* (both pages, backed): `zaemxual`, `zuomxual`, `zoemxual`, `zaoxual` + `blohahal vezuvel.` and `zazozon vowurolaem.`, `zazozon vowuroluom.` all parse.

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
