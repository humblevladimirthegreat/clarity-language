# JN1: joins.md, *And-lists* to *Negation*

Rows in `src/grammar/joins/lists.ts` (44 after expansion: one set row giving `join.a` … `join.uo`, 34 written rows). `--check joins/lists.ts` 0, `--lint` 0, `--page joins.md` 12 unnamed (all JN2's: `midJoin`, `standIn`, `crossJoin`, `join.plural`, `joinPlural`, `retiredSomeone`, `clauseSingleItem`, `unit:clauseCoord`, `joinSeries:o`, `joinSeries:ua`, `slot:newMember`, `binder×binder`), `--prose joins.md`: the 11 absolutes of these five H3s backed. `engine-diff --diff` 0 (no row is live). Checked at 4a489897.

Not judged: `joins.md:26` (`#joins`, the H1 intro, *Sometimes you only care that the items belong together…*), outside these H3s; JN2 judges it with the page.

## Differences (page against engine)

None of behavior in these H3s: every page example parses with the printed gloss, and every taught rejection rejects (`zazozon zalazun vowurol.` and `zazozon dodozel vayebel dogozel.` → `joinlessRun`; `zal zazozon zalazun vowurol.` → `leftFence`).

### How many items

1. **`slot:boundJoin` anchor.** `classes.ts` anchors `slot:boundJoin` on `joins.md#standalone-phrase`, and the H3 teaches `hewem blal` there, but the parser gives the class to a hosted `/b/` list closed by a join (`*.boundJoinTail`, rows in `joins/relations.ts`, cited on `locative-relations.md`). `hewem blal` is a lone `bl-` join (`sentence.hUnitRule.B`). Repro: `node scripts/parse.mjs --constructions 'zazozon vowurol hewem blal.'` lists no `boundJoinTail`; `'zazozon han blalazun blahelan bal vowurol.'` does. The row `slot.boundJoin` names the key with both witnesses. No behavior differs.

### Right-close fence

2. **`joinlessRun` skips a unit right after a hook** (`enforceOnePerRole`, enforce.ts): `zazozon ol balazun vezuyol ol bahelan.` parses with two `/b/` units. The page says a second noun in a filled role *is not a sentence*; the hooks pages teach the exception. Kept as the predicate.

## Fields

### And-lists (`a`)

- **Per-member reads on a set row.** `join.series` (over `parser.JOIN_SERIES`) can hold no `reads`: the members differ in class (structure for `a o ao e ae oe`, `frame:polarity` reach `list` for `u ue`, `frame:binder` reach `clause` for `ua uo`), and `classKey` has no `{member}` form (`memberRow`, expand.ts, fills only witnesses, ids and `to`). Needed: `classKey: "joinSeries:{member}"` filled per member, and a per-member `class` / `family` / `reach` (or a `readsByMember`). Meanwhile each member's key is a class row in its page's file (`joinSeries.a`, `.e`, `.u` here; `o` and `ua` for JN2, `ao ae oe ue uo` for JN3).
- **A join series' job.** `reads.job` takes a `JobId` (the inventory jobs) or `fromMember`; the join series' gloss jobs (`and`, `or-exactly-one`, `not`, …, `ParserJoinSeriesJob`) are not `JobId`s, so the class rows `joinSeries.a`, `.e`, `.u` carry no `job`, and `fromMember` on the set row would need the set's jobs typed as `JobId`.
- **Per-member anchor.** The set row's cites are on `joins.md#joins`; five members are taught on `rank-joins.md`, `set-joins.md` and `comparatives.md` (`oe`). The check accepted the row as it is.
- **Join letter = items' letter.** `token.join` lists the nine letters of `parser.JOIN_BY_POS` in `letters` (a slot names one set, and `set` is `parser.JOIN_SERIES`); no field says the join's letter matches its items'.

### Right-close fence

- **`leftFence`**: `at: ["listFirst"]` holds the place, but no field says *the list has two or more parts and its first part is a lone join*; predicate `enforceLeadingFence` kept. Also no field for *`diagnoseParseError` names this id on a failed parse* (both rejections).
- **`joinlessRun`**: a `count` (`perLetter`, max 1, `unitList`) over `z d b v`, but `v` counts verb-phrase units, not `/v/` words, and the hook exception (a unit right after a hook is not counted) has no field; predicate `enforceOnePerRole` kept.
- **Fence grouping**: a new join word closes everything before it as one group on the left (`zazozon zal zalazun zal vowurol.` → `[[z-Azozon | z-and] | z-Alazun | z-and]`, sentence-build.ts). No field.

### How many items

- **Reading by arity and ending** (list / single-item / standalone × `-l` / `-m`): the rows hold it only as `differ` pairs; `JOIN_JOB_STANDALONE` and the gloss code give the readings.
