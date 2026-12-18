# Edits to files outside leaf C1's list

Each one meets the teaching rule for a `cross.tsv` cite (the row check fails without it) or adds the witness that proves a cite. Every form below was checked in one `parse.mjs --check-lexicon` batch: the accepts parse, and each reject fails with the row's own message.

## `src/grammar/sakes/bars.ts`

- `sentence.zCoordPart.bar`, `accept`:
  - mark `"zedudal hwuvam blalazun zol gral."` as `{ text, teach: true }` (teaching witness for `stance-bars.md#who-sets-the-bar`);
  - add `{ text: "zohahal hwuvom blalazun zoel gabobem.", teach: true }` (the `hwuvom` half of the say-word sentence);
  - add `{ text: "zuam gwuzunuvem thubom bleyelx gadamum zol hemebom vuzubal.", teach: true }` (teaching witness for `stance-bars.md#ranking-a-kind`).
- `barCount`, `accept`: add `{ text: "zanal theyomalazun thalom zuol garolem.", teach: true }` (`#who-sets-the-bar`) and `{ text: "zuam gwuzadamul thubom zol hral vabezum.", teach: true }` (`#ranking-a-kind`: the closed fence is one item, not a second comparee).
- `barKind`, `accept`: add the bars the `#which-bar` list names that no witness shows yet, and the `#limits-and-hopes` examples:
  `"zazozon helam zol guzemel."`, `"zazozon theyum zol guzemel."`, `"zanal thalol zuol garolem."`, `"zanal thalom zuol garolem."`, `"zanal thalor zuol garolem."`, `"zazozon thubor zol guzemel."`, `"zohahal hwuvom zoel gabobem."`, `"zedudal hwuvar zol gral."`, and as `{ text, teach: true }`: `"zazozon thubol zol guzemel."`, `"zohahal hwuvol zoel gabobem."`, `"zohahal hwuvor zoel gabobem."`, `"zedudal hwuval zol gral."`, `"zedudal hwudam zol gral."`, `"zanal theguyom zol gagebem."`, `"zanal thewemum zuol gagebem."`, `"zalazun hodaxal zoel hadurom vowurol."`, `"zubobal hodaxol zol gral."`, `"zubobal hodaxul zol gral."`.
- `barKind`, a new `differ` field (the bar's ending keeps its own reading; the parses give `PATTERN.strong` / `PATTERN.weak` / `PATTERN`, `WANT-lasting` / `WANT-these-days`, `REQUIRE-rule` / `REQUIRE-tacit`):
  `[["zazozon thubol zol guzemel.", "zazozon thubom zol guzemel."], ["zazozon thubor zol guzemel.", "zazozon thubom zol guzemel."], ["zanal thalol zuol garolem.", "zanal thalom zuol garolem."], ["zohahal hwuvol zoel gabobem.", "zohahal hwuvor zoel gabobem."]]`
- `reserved.barKind`, `reject`: add `{ text: "zazozon thahum zol bral vavurol.", rejection: "barKind" }` (a cause hinge; the list has the condition hinge `thohem` but no cause hinge).

## `src/grammar/knowing/channels.ts`

- `groundsChannel`, `accept`: add `{ text: "zanal theyom blarl zol garolem zanal gamezem.", teach: true }` (teaching witness for `stance-bars.md#ranking-a-kind`); `reject`: add `"zanal thebam blarl zol garolem zanal gamezem."` (a plain string, as the row's other rejects are).

## `src/grammar/clause/modifiers.ts`

- `sentence.hUnitRule.gPackage`, `accept`: add `{ text: "zazozon thubom blwozeluyolx guzemel zol gozuyel.", teach: true }` (teaching witness for `stance-bars.md#who-sets-the-bar`: an adjective after a `/th/` host's `/b/`).
