# Grammar tables: the close, the tables and the first of the refactor

**Status:** READY, 2026-12-05; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`); **P1 Done** 2026-12-05 (the three worklists and F1's class fields; *Settled in P1* records the translation rows by unit, T1's names and the four shapes; the start baseline's 2 `test` errors are not this run's); **P2 Done** 2026-12-05 (the class keys, anchors and notes on the rows, `grammar-class-keys.ts --check` at 0; the solve fields and `npm run solve-rows`; `class-row`, `grammar-rows` and `page-readers` read no Markdown class rows; *Settled in P2* records what P3 and P4 build on; verify PASS, `engine-diff` 0, sweep unchanged); **P3 Done** 2026-12-05 (the class table, the id maps, the last frame keys and the hinge profile read the rows; all 60 translation rows on grammar rows, `solve-rows --against` at 60 of 60, `SOLVE_FNS`; the move script deleted; *Settled in P3* records what P4 builds on; verify PASS, 0 new, the 2 baseline `test` errors still not this run's; `engine-diff` 0, sweep unchanged); **P4 Done** 2026-12-05 (`interpreter.md` and `solver.md` lose their tables, `solve-rows` loses `--against`; F3's landmark slot and number-body fields; the four process lines; *Settled in P4* records what P5 to P7 build on; verify PASS, 0 new, the 2 baseline `test` errors still not this run's; `engine-diff` 0, sweep unchanged).
**Proposal:** `grammar-tables-later-batches.md`, the part *the close, the rest* (the ticket `grammar-tables-close-tables` of the table in `grammar-tables-later-batches.md#the-queue`, the last batch of `grammar-tables-later-batches.md#design`), its first part: the classification table and the *Construction ids* table of `interpreter.md` and the translation table of `solver.md` read from rows, and the refactor's first four rule shapes, as [a migration batch](../../meta/grammar-tables.md#batch-template). The rest of the refactor, the last check of the rejection ids and the migration's end are the carryover ticket `grammar-tables-close-refactor`.
**Related:** [grammar tables](../../meta/grammar-tables.md), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [`types.ts`](../../../src/grammar/types.ts), [`check.ts`](../../../src/grammar/check.ts), [`classes.ts`](../../../src/interpret/classes.ts), [`read-rows.ts`](../../../src/interpret/read-rows.ts), [`scope.ts`](../../../src/parse/scope.ts), [`scope-rows.ts`](../../../src/parse/scope-rows.ts), [`scope-profiles.ts`](../../../src/parse/scope-profiles.ts), [`translate.ts`](../../../src/interpret/translate.ts), [`translate-rows.ts`](../../../src/interpret/translate-rows.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`enforce-binding.ts`](../../../src/parse/enforce-binding.ts), [`class-row.ts`](../../../scripts/lib/class-row.ts), [`grammar-rows.ts`](../../../scripts/grammar-rows.ts), [`page-readers.ts`](../../../scripts/page-readers.ts).
**Depends on:** none; `grammar-tables-close.md` has landed. **Order:** the thirteenth ticket of the queue `grammar-tables.json`, before its carryover `grammar-tables-close-refactor`.
**Decisions:** *audited*

## Implementation plan

The second part of the close, under the rules of [a migration batch](../../meta/grammar-tables.md#batch-template): nothing changes what the parser, the reader or the solver give, every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged, no sentence on a grammar page is edited, and every difference between a page and an engine is logged for a rulings idea and not settled. Seven phases: the surveys and the class fields; the class keys moved onto the rows and the solve fields; the engines that read the class rows, and the translation rows written; the two pages cut and the refactor's first fields; then three phases that restate the rows of four rule shapes and delete the code they replace.

**What this plan builds**, of the ticket's six items:

- *(1) The classification table and the Construction ids table read from rows:* whole. The 14 keys by hand and the `hinge` profile come from rows, `constructionKey` reads each id's key from its row (`SENTENCE`, `TOKEN_TABLE` and the switch go), the notes move onto the rows, `class-row`, `grammar-rows -- --page`, `page-readers` and the tests read the rows, and `interpreter.md` loses both tables.
- *(2) The translation table read from rows:* whole. Each of the 60 rows is a `solve` on a grammar row, a template or a named function that a registry resolves, the four cites of `solver.md#translation-table` are re-cited, a tool prints the table, and `solver.md` loses it.
- *(3) The refactor:* its first four rule shapes, of the fourteen the census found (Findings): the hosted partner with an ending condition, the number body, the plural slot, and the slot that is any of several sets. They are 27 rows, held today by 14 named functions.
- *(4) The rejection ids:* checked at this plan's end (`grammar-rows -- --statuses` lists `pointerOtherState` and `pointerOtherExtent` and no other), and checked again by the carryover, which ends the migration.
- *(5) The bound-tag hand entries:* nothing to do. The list *Left by the close, part one* names none left by hand, and the worktree agrees: the four rows of `src/grammar/joins/universals.ts` are `closed` with D-71, D-72 and D-73, and their entries on `unassigned-reserved.md` (306 to 309) sit inside a generated block.

**What it hands back** (the carryover ticket `grammar-tables-close-refactor`): the other ten rule shapes of the refactor and the named functions that are no parser rejection (classifiers, reader and solver functions), from the worklist S4 writes; the last check of item (4); and item (6), the migration's end.

**Why it is cut there.** The budget is 14 phases. Items (1) and (2) take the first four. The refactor's field units all edit `src/grammar/types.ts`, `src/grammar/check.ts` and `src/parse/enforce-rows.ts`, so one runs per phase, and a shape is three phases long (the field, its rows restated, its sites switched). The four shapes here are the ones whose rule is a test on one word or on the word hosted in it, with sites in three parser files that two units a phase can share out. The other ten need a new dispatcher (bindings, a failed parse's tokens), a site in the structure visitor that changes which rejection fires first, or data a word slot does not carry (a pointer's vowel is on its binding); each is sized from a probe of its sites, which S4 takes once the four shapes show what a field unit, a restating unit and a site unit cost. The cut is where [phases](../../meta/procedures/planning.md#phases) puts one: the next units depend on a measurement. The last ticket's four phases cost +0, +1, +0 and +1 points of the 7-day window (`usage-window --deltas`), 16 to 28 minutes each.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases* (ledger entry OPT-013).

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-close-tables/<unit-id>.md`. A survey writes a worklist. Every other unit writes what it changed, and two lists: under **Differences**, each difference between a page and an engine, with its reproduction line and what printed; under **Fields**, each rule it left in code and the field it would need. Later units are briefed from their item text, the worklists and the conductor's notes (`--notes`), never from another unit's report or diff.

From the last batches' runs:

- The conductor builds a phase's briefs (`npm run brief`) after `npm run unit-worktree -- add`, so the stub-read lines carry the worktree paths.
- Each engine unit saves its `engine-diff` record before its first edit. The conductor starts the phase's `npm run engine-diff -- --diff --save` once and never stops and reruns it.
- One suite run per phase: the full verify's `test` job (OPT-012). A cite that changes a derived table is checked with a one-file `npm test` before the full verify, not after it.
- To block until a background run ends, the conductor polls its log with a bounded `until grep -q` loop. Never `tail -f LOG | grep -m1 …`: the last run lost ten minutes to one (the retro `tips-from_grammar-tables-close.md`).
- A script-only unit needs no `engine-diff`; a unit saves its record before any edit or not at all.
- A failure the phase's baseline already holds is not this run's: a conductor does not rerun it.

**The rejection probe.** `node scripts/parse.mjs` prints a failed parse's message and not its rejection id. In P1, before the units, the conductor writes the probe once, as in the last batches: a `tsx` script, `tmp/scratch/rej.ts`, that takes sentences as arguments, parses each with `parseWithTables` (`src/parse/parse-core.ts`) on the tables `loadDefaultTables()` gives (`src/parse/index.ts`), and prints one line per sentence: the `rejection` of the `ConstructionError` (`src/parse/enforce.ts`) it throws, `no id` with the message for another error, or `accepted`. It pastes the source into S3's notes, and later into the notes of E4 to E7, since `tmp/` is not shared with a unit worktree.

### Findings

Measured on `796e4e08`, by probes over `GRAMMAR_FILES` and the registry.

| What | Count | How |
|---|---|---|
| Classification table (`docs/meta/interpreter.md` 56 to 251) | 189 rows at 62 to 250, columns *Key type, Key, Class, Anchor, Note*; 142 with a note (the longest 1,753 characters, 8 with a link into the page) | the page |
| *Construction ids* table (1136 on) | 164 rows at 1142 to 1305, holding the 645 ids of `constructionRegistry()` | the page |
| `CLASSES` (`src/interpret/classes.ts` 166) | 202 keys: 133 of `OTHER_TABLE` (121 `FROM_ROWS`, 12 by hand) and 69 of `FRAME_KEYS` (`src/parse/scope.ts` 126: 67 `FROM_ROWS`, 2 by hand, `unit:writingSpan` and `lexReading:unknown`); 13 keys the Markdown lacks (ten `joinSeries:*:standalone`, `lexReading:sake:g`, `lexReading:restrictor:w`, `lexReading:number:th`) | a probe |
| The 12 hand keys of `OTHER_TABLE` | 8 that rows state with another anchor or several (`unit:np`, `unit:vp`, `unit:h`, `wordFamily:joinMarker`, `xFamily:numeric`, `shared:ordinary`, `reading:amountScale`; `joinSeries:oe`, whose one row already agrees) and 4 no row states (`lexReading:overlay`, with no construction id; `wordFamily:content`, `ending:l`, `body:fragment`, whose rows `word.family.content`, `word.ending.l` and `sentence.sentence.fragment` in `src/grammar/endings.ts` have no `reads`) | the same |
| Files whose rows state a hand key | `joins/lists.ts`, `joins/verbs.ts`, `joins/structure.ts`, `clause/core.ts`, `clause/modifiers.ts`, `comparatives/core.ts`, `comparatives/arity.ts`, `fill-ask.ts`, `speech/turns.ts`, `numeric-prefixes.ts` | `grep classKey` |
| Registry ids by how their key is found | 645, each on a row; 485 rows state `reads.classKey`, each equal to `constructionKey(id)`; 160 state none (`sentence.*` 23, `token.*` 2, `overlay.*.cite` 6, and 129 through the switch: `number` 27, `role` 21, `pointer` 17, `sake` 17, `hook` 11, `join` 11, `scope` 10, `word` 6, `restrictor` 5, `polar` 2, `span` 1, `reading` 1), in 29 files | the same |
| Of those 160, rows whose first cite is not the key's anchor | 111 of the 131 that are no frame: a `reads.classKey` on them would make `fillFromRows` (`src/parse/scope-rows.ts` 29) throw | the same |
| The id → key maps | `SENTENCE` (`classes.ts` 189, 39 patterns), `TOKEN_TABLE` (232, 19 entries, 13 by hand), `HOOK_ROWS` (257), `constructionKey` (267, 21 cases) | the file |
| The `hinge` profile | by hand in `PROFILE_TABLE` (`src/parse/scope-profiles.ts` 107, at 113 to 119); `familyProfile` of the row in `src/grammar/hinge.ts` gives the same profile and its five `members` | a probe |
| Readers of the Markdown tables | `scripts/lib/class-row.ts` (`parseClassTable`, which misses line 95, whose anchor cell is empty), `scripts/class-row.ts`, `scripts/grammar-rows.ts` (`registries`, 144), `scripts/page-readers.ts` (`registryRefs`, 305; the registry `interpreter` at 83), `src/interpret/classes.test.ts` (13 to 57), `scripts/lib/class-row.test.ts` (42) | `grep` |
| Translation table (`docs/meta/solver.md` 54 to 210) | 60 rows at 60 to 119 (23 and 24 sit between 17 and 18), columns *#, Row, Classification row, Grammar anchor, Program*; *Notes on the rows* at 121 to 128 and five H3s after it, which number rows of their own | the page |
| Rows with a `solve` | 9 construction rows (`hooks/discourse.ts` 6, `knowing/holder.ts` 1, `joins/relations.ts` 2); translation rows 37, 41 and 42 are theirs, and row 3 is the every-program rules `clash` and `clash.fits` | a probe |
| How a `solve` is read | `hookAction` (`src/interpret/translate-rows.ts` 18) and the holder's rule (61); `{ fn }` resolves through no registry (`"excepted"` is compared as a string at 21), and `check.ts` (105) checks a template's placeholders only | the files |
| Cites of `solver.md#translation-table` | 4, in `src/grammar/every-program.ts` (45, 50, 55, 60: `rank.clash`, `tie.clash`, `place.clash`, `place`), each quoting a table cell; links at `solver.md` 27 and `interpreter.md` 114 | `grep` |
| Translation rows by what writes them | about 27 by a function of their own or a branch (`members`, `ranked`, `verbJoin`, `nounHinge`, `clauseSequence`, …), about 29 by a fixed rule list written inline in `Translator.body`, `hinge` or `asOne`, 4 on rows already | a survey of `src/interpret/translate*.ts` |
| Named functions | 164 rows name 77 functions as `predicate`; 37 are named by two or more rows (124 rows); 9 are registered (`PREDICATES` 7, `UNITS_PREDICATES` 1, `SIDE_PREDICATES` 1, `src/parse/enforce-rows.ts` 22, 727, 636), each named by one row | `tmp/scratch/predicate-census.ts` |
| Rule shapes the 164 rows wait on | fourteen with nine or more rows: number-body fields 28, a plural slot 23, a part consonant or pointer vowel 22, x-family slot fields 21, sited positions 20, a count over another scope 13, a hosted partner with an ending condition or an exception 13, a span bracket 12, any of several sets 11, a binding reader 11, a root list 11, a failed parse's tokens 9, act-series agreement 9, a `bl-` slot 9 | the census against the proposal's lists |
| Rejection ids; with no status | 161; 2 (`pointerOtherState`, `pointerOtherExtent`; 40 ruled, 67 open, 52 closed) | `grammar-rows -- --statuses` |

**The four shapes of this plan**, with their rows and the functions that hold them today:

| Shape | Rows | Functions (file) |
|---|---|---|
| A. A hosted partner with an ending condition | `asOfIntroduceBound`, `asOfResumeBound` (`relations/as-of.ts`), `landmarkLateralBound` (`roles/core.ts`), `likenessIntroduceModel`, `reserved.likenessIntroduceModel` (`relations/core.ts`) | `enforceAsOfWord`, `enforceLikenessPair` (`src/parse/enforce-binding.ts` 67, 75; called at `enforce-structure.ts` 511 to 522) |
| B. The number body | `handDepth`, `handDepth.digitless` (`knowing/channels.ts`), `number.reserved.stanceMinus`, `number.reserved.degreeCount`, `number.reserved.degreeRank` (`numbers/roles.ts`), `number.reserved.fromEndSpecial`, `number.reserved.discourseFromEnd` (`numbers/special-values.ts`), `number.reserved.shortGroup` (`numbers/exponents.ts`), `numberPlural` (`numbers/core.ts`) | `enforceStanceNumber`, `enforceThousandsGroups`, `enforceSpecialValueMarker`, `enforceDegreeNumber`, `isPluralLabel` (`src/parse/enforce-word.ts` 389 to 457) |
| C. A plural slot | `genericPlural` (`pronouns/resume.ts`), `reserved.pluralOnPos`, `reserved.pluralStance`, `pluralInterjection` (`plurality.ts`), `tagPlural`, `reserved.tagPairPlural` (`pronouns/tags.ts`), `reserved.pointerSharePlural` (`pronouns/pointers.ts`), `joinPlural` (`joins/clauses.ts`) | `enforceWord` (`enforce-word.ts` 280), `enforceTag` (444), `enforcePointer` (`enforce-binding.ts` 35), and the registered `enforceJoinPlural` |
| E. Any of several sets | `barKind`, `reserved.barKind` (`sakes/bars.ts`), `handDepthChannel`, `handDepthChannel.live` (`knowing/channels.ts`), `sentence.hookUnit.zone` (`residue/contrary.ts`) | `isBarStance`, `isZoneStance` (`src/parse/classify.ts` 481, 507), `enforceHandDepthChannel` (`enforce-structure.ts` 192, called at `enforce.ts` 174) |

### Settled in P1

From the worklists `S1.md`, `S2.md` and `S3.md` and F1's `F1.md` (run-state folder), each settled by the conductor as an autonomous decision (how the rows and tools carry what the engines already do; no output changes). A later brief copies the lines it needs into its notes.

**The translation rows by unit**, as *owner (file): rows, `solve`*. A `{ fn }` names what `SOLVE_FNS` registers; `noRule` carries `takes` and `rules: []`. Each row's `table` line sits on the owner's entry for that row; an owner with several rows has a list `solve` in row order.

- **Q1 (7):** `joinSeries.u` (`joins/lists.ts`): 2, 4, 26 `Translator.body`; 16 `noRule`, `takes: ["joinSeries:u:standalone"]`; 18 `hinge`. `joinSeries.a` (`joins/lists.ts`): 11 `Translator.members`; 43 `Translator.verbJoin`.
- **Q2 (14):** `joinSeries.ua` (`joins/clauses.ts`): 8, 10 `Translator.body`. `slot.newMember` (`joins/clauses.ts`): 14 `Translator.firstMention`. `joinSeries.o` (`joins/clauses.ts`): 17 `Translator.ranked`. `sentence.clause.midJoin` (`joins/clauses.ts`): 50 `clauseSequence`. `scope.joinSeries.u.kind` (`joins/universals.ts`): 9 `Translator.body`. `shared.scale` (`joins/structure.ts`): 23, 32 `Translator.ranked`. `joinSeries.oe` (`joins/structure.ts`): 24 `Translator.ranked`. `joinSeries.ue` (`joins/structure.ts`): 25 `Translator.body`. `shared.distribute` (`joins/structure.ts`): 27 `Translator.sharedDetails`; 28 `Translator.asOne`. `overlay.ubam.w` (`joins/structure.ts`): 44 `Translator.verbJoin`. `shared.collective` (`plurality.ts`): 29 `Translator.asOne`.
- **Q3 (14):** `overlay.ohem.th` (`causation/core.ts`): 5, 22 `hinge`. `overlay.ebem.th`: 6 `hinge`. `overlay.ewum.th`: 7 `hinge`. `overlay.ohem.g`: 20 `nounHinge` (the writer in `translate-conditions.ts`, not the test in `translate-helpers.ts`). `overlay.ahum.th` (`dependents/hinges.ts`): 21 `nounCondition`. `overlay.erom.h` (`dependents/hinges.ts`): 47 `duringRules`. `overlay.ezem.th` (`dependents/hinges.ts`): 59 `although`. `overlay.evidential.th` (`knowing/channels.ts`, a set row): 30 `noRule`, `takes: ["overlay:evidential:th", "lexReading:number:th", "carry:channel"]`; 31 `groundsOf`; 53 `noRule`, `takes: ["overlay:evidential:th"]`. `word.reading.standInBack` (`dependents/stand-in-vowels.ts`): 40 `Translator.term`. `overlay.notional.th` (`residue/core.ts`, a set row): 45 `wrapOf`. `word.xFamily.holder` (`knowing/holder.ts`): 57 `wrapOf`, after its own Holders template, which stays first.
- **Q4 (13):** `force.soft` (`questions/core.ts`): 19 `hits`. `reading.blankAnswer` (`questions/core.ts`): 46 `fill` (`src/interpret/solve.ts`). `token.linker` (`speech/turns.ts`): 33 `talkRules`. `force.a` (`speech/turns.ts`): 52 `noRule`, `takes: ["edge:force"]`. `token.polar` (`questions/polar.ts`): 34 `talkRules`; 35 `noRule`, `takes: ["edge:polar"]`. `sentence.npPackage.tag` (`pronouns/tags.ts`): 36 `noRule`, `takes: ["slot:tag"]`. `hook` (`hooks/discourse.ts`, a set row): 37 on its own `solve`. `hook.el`: 41 on its own `solve` (`hook.em` and `hook.ur` keep theirs, with no `table`). `hook.ul`: 42 on its own `solve` (`excepted`; `hook.um` keeps its, with no `table`). `sentence.hookUnit.Hook` (`hooks/discourse.ts`): 51 `clauseSequence`. `hookJob.resume` (`hooks/in-clause.ts`): 39 `resumedDetails`. `standIn.e.blank` (`fill-ask.ts`): 49 `reportedQuestion`.
- **Q5 (12):** `sentence.unit.vpCoord` (`clause/core.ts`): 1 `Translator.body`. The every-program rules `clash` and `clash.fits` (`every-program.ts`): 3, a `table` on each, the same. `word.xFamily.compound` (`compounds.ts`): 12 `Translator.finish`. `word.family.number` (`numbers/core.ts`): 13 `Translator.finish`. `word.reading.restrictor` (`restrictors/core.ts`): 15, 38 `Translator.body`. `sake.stance.a` (`sakes/core.ts`): 48 `sakeRow`. `word.reading.sake` (`sakes/core.ts`): 58 `motiveRow`. `reading.feelingLandmark` (`feelings/more.ts`): 54 `noRule`, `takes: ["slot:th"]`; 55 `noRule`, `takes: ["slot:th", "xFamily:holder"]`. `overlay.plan.th` (`intention/core.ts`, a set row): 56 `wrapOf`. `word.xFamily.numeric` (`numeric-prefixes.ts`): 60 `prefixedKind`.

The owners chosen where the rule gave none or two: 12, 19, 22, 54 and 55 take the nearest row of their anchor's section (no construction row states their key; a new row or a family `solve` is the carryover's to weigh); 16 and 30 are `noRule`, since the claim is row 1's and only notes are written; 28 stays with `shared.distribute` by the owner rule; 38 moves to `word.reading.restrictor` (row 15's owner, whose code writes it) and 50 to `sentence.clause.midJoin` (`sequenceSeries` is an open rejection row).

**For F2:** a `table` on a set row (`hook`, `overlay.evidential.th`, `overlay.notional.th`, `overlay.plan.th`) is counted once: the check that fails two entries with one number, and `solve-rows`, read the rows as written, not `expandRows`, as F1's `checkClassFields` does.

**For T1:** the names, once (26): `Translator.asOne`, `Translator.body`, `Translator.finish`, `Translator.firstMention`, `Translator.members`, `Translator.ranked`, `Translator.sharedDetails`, `Translator.term`, `Translator.verbJoin`, `although`, `clauseSequence`, `duringRules`, `excepted`, `fill` (`src/interpret/solve.ts`), `groundsOf`, `hinge`, `hits` (`src/interpret/solve.ts`), `motiveRow`, `nounCondition`, `nounHinge` (`translate-conditions.ts`), `prefixedKind`, `reportedQuestion`, `resumedDetails`, `sakeRow`, `talkRules`, `wrapOf`. `hits` is not exported: T1 adds `export` to it in `src/interpret/solve.ts`, that word only.

**The four shapes** (S3 gives each restated row's exact text):

- **A** (F3, R4, E4): all five rows restated, as `partner` rows with `slot: {}`. F3 adds no `whenEnding` or `unlessEnding`: each as-of row states its ending in its host slot, and no row reads them (S3, medium). F3 adds `SET_PARTS` entries `overlay.clauseHinge` and `overlay.likeness` (`overlayForm`) and a `Slot` field `landmark`.
- **B** (F3, R5, E5): restated: `handDepth`, `handDepth.digitless`, `number.reserved.stanceMinus`, `number.reserved.degreeCount`, `number.reserved.degreeRank`, `number.reserved.fromEndSpecial`, `number.reserved.discourseFromEnd`. Stay: `number.reserved.shortGroup` (a per-group test) and `numberPlural` (a code-group test). F3 reads `digits`, `tails`, `groups`, `decimal`, `percent` and `percentPoints` as S3's table says, and adds `value`, `plain`, `special` and `notTails` to `NumberBody`; no sign field and no blank field. The forms the code rejects that S3's restated slots miss keep their rejection: `handDepth` gains the slot `{ letters: ["th"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } }` (`th#2,3`, `th#2.5`, `th#2e3`, `th#50%`, `th#3e`), and `rua` and `rue` join the markers of `degreeCount`'s first two slots (`wrual`, `wruel`; `wruer` stays accepted). Both go in R5's **Differences** for the rulings idea; neither is ruled.
- **C** (F4, R6, E6): restated: `tagPlural`, `reserved.pointerSharePlural` (the slot `{ endings: ["m"], plural: true }`, the pointer left to the site), `joinPlural`, `pluralInterjection`. Stay: `reserved.tagPairPlural`, `genericPlural`, `pluralOnPos`, `reserved.pluralOnPos`, `reserved.pluralStance`. F4 adds `Slot.plural`. Before E6, a `/y/` writing span with `-x` is probed for `pluralInterjection`.
- **E** (F4, R7, E7): Open decision 9 is settled as neither option: the alternatives of `barKind` and `zoneKind` differ in more than their set (letter, say answer, sake vowel, reading, family), so each alternative is its own slot, in `slots` with `slotsList: "allowed"` or a placement's `choice` (S3, high). F4 adds no several-sets field. Restated: `handDepthChannel` and `handDepthChannel.live`, as `partner` rows with `scope: "mainClause"`, run at `src/parse/enforce.ts` 174 where `enforceHandDepthChannel` runs, so no rejection moves (S3's **Order**). Stay: `barKind`, `reserved.barKind`, `sentence.hookUnit.zone` (they need say, sake, reading, family and holder-host fields). F4 adds `SET_PARTS` entries (`overlayForm`) for `overlay.notional`, `overlay.want`, `overlay.formerClimate`, `overlay.ability`, `overlay.decision`, `parser.MEMORY_CHANNELS` and `parser.LIVE_CHANNELS`, and the `mainClause` scope with its entry point for E7.

### Settled in P2

What P3 and P4 build on (run-state `K1.md`, `R1.md`, `F2.md`, `E3.md`):

- **The rows.** The move wrote 147 `idKey`, 65 `classAnchor`, 101 `classNote` and 40 form `note` lines; `join.series` (`joins/lists.ts`) carries `idKey: "joinSeries:{member}"`. R1's rows: `reads` with a `classAnchor` on `word.family.content`, `word.ending.l` and `sentence.sentence.fragment`; the plain row `word.reading.overlay` (`endings.ts`, key `lexReading:overlay`); the family rows `quote` (`unit:writingSpan`) and `unknown` (`lexReading:unknown`, anchor `""`) in `spans/core.ts`, with `engine-diff` at 0 (Open decision 4's tripwire did not fire). `check.ts` passes a family form's empty `anchor` as no cite, as `FamilyRow.forms` allows. So **E2** drops both hand frame keys of `FRAME_KEY_TABLE`, and **E1** all 12 hand keys of `OTHER_TABLE`: every one is on a row.
- **The solve fields.** `solvesOf(row)` and `firstSolve(row)` in `src/grammar/expand.ts`; `checkTableRows` in `check.ts` fails a `table` number given twice (two every-program rules may share one only when all four cells match) or not a whole number from 1; the renderer writes one `solve:` line per entry and no `table` cells. `npm run solve-rows` exists; on P2's end it prints `0 of 60` agree with `docs/meta/solver.md`.
- **The tools.** `npm run class-row -- KEY … [--ids]` prints `src/grammar/FILE:LINE  key  class  anchor  note`, `classes.ts` for a key by hand; `--ids` takes ids from `constructionKey`. `page-readers -- --write` ran after P2's merge (73 read-by blocks lost the `interpreter` registry); P3's after-merge run is still needed for E2's hinge refs.
- **`page-readers`:** `docs/meta/interpreter.md` stays in `READ_FILES` of `scripts/page-readers.ts`: its link, property and pair tables still carry an Anchor column (found in P4).

### Settled in P3

What P4 to P7 build on (run-state `E1.md`, `E2.md`, `T1.md`, `Q1.md` to `Q5.md`):

- **The class table from rows.** `OTHER_TABLE` keeps its order but holds only `FROM_ROWS` (`rowClasses()` orders the keys otherwise, and adds `edge:vocative`, which `FRAME_KEYS` fills); `constructionKey` reads `rowIdKeys()` for every id but an overlay; `SENTENCE`, `TOKEN_TABLE`, `TOKEN`, `HOOK_ROWS` and the switch are gone. `classes.test.ts` reads no Markdown. `rowTokenKeys` (`src/interpret/read-rows.ts`) has no caller left: the carryover's to delete. `FRAME_KEY_TABLE` and the `hinge` profile read their rows; `PAIR_ROWS` unchanged. E2 made `memberRules` of `scripts/cheat-sheet-blocks.ts` look a member's learner name up only when it has a rule (the hinge row's five members have none).
- **The translation rows.** All 60 sit on grammar rows: `npm run -s solve-rows -- --against docs/meta/solver.md` at 60 of 60, every `fn` in `SOLVE_FNS` (`src/interpret/solve-fns.ts`; `excepted` is the function of `src/interpret/translate-links.ts`), and `solve-fns.test.ts` checks the numbers 1 to 60. `scripts/grammar-class-keys.ts` and its test are deleted; nothing else checks the class table's text against the rows, so D1 deletes it as is.

### Settled in P4

What P5 to P7 build on (run-state `D1.md`, `D2.md`, `F3.md`):

- **The pages.** `interpreter.md` has no classification table and no *Construction ids* table: each section says where a key's class, anchor, note and ids are stated and how `class-row` prints them. `solver.md` has no translation table: its rows are `solve` entries with a `table` line, and *Notes on the rows* holds rows 17, 24 and 32, which the four every-program cites quote (`every-program.ts` unchanged). `solve-rows` has no `--against`.
- **F3's fields.** `Slot.landmark` (an `x` word whose family has `landmark`); `SET_PARTS` `overlay.clauseHinge` and `overlay.likeness`; `whenEnding` and `unlessEnding` still refused. `NumberBody` gains `notTails`, `value`, `plain` and `special`; `slotMatches` reads every body field through `bodyMatches` in the new `src/parse/number-body.ts` (moved there from `enforce-rows.ts` and `enforce-word.ts`); any body field fails on a word that is not a number, so `body: {}` means *a number*; `checkBody` in `check.ts` checks a body's bounds, `tails` against `notTails`, and `value` with `plain: false`. `rua` and `rue` read as markers. **R4 and R5 copy the exact row text from `F3.md`**, *The text a row gains*, into their notes.
- **Logged, not settled:** D1 two Differences (the gloss-override key is `overlay:<kind>:*:<gloss>`, fixed on the page; the deleted list of keys with no id missed `slot:newMember` and `slot:th`), F3 one (`groups`, `decimal`, `percent`, `percentPoints` read as *has one*, while the numeric-prefix templates write them as *allowed*; nothing reads them today) and two Fields (`shortGroup`, `numberPlural`). P7's end work takes them from the run-state files.

### Phases

- **P5 Shapes A and B restated; the fields of C and E.** Units: F4, R4, R5. F4 edits the three field files; R4 the rows of shape A; R5 the rows of shape B. No file is shared: `knowing/channels.ts` is R5's here. None needs another's output: F3's fields landed in P4. Cut: P6's site units read rows restated and checked.
- **P6 Shapes C and E restated; the sites of A and B.** Units: R6, R7, E4, E5. R6 and R7 edit grammar files (`knowing/channels.ts` is R7's here); E4 edits `enforce-binding.ts` and `enforce-structure.ts`; E5 edits `enforce-word.ts`. No file is shared, and each site unit reads rows P5 restated. Cut: the tree is green with two shapes read from rows.
- **P7 The sites of C and E, the notes, and the carryover's worklist.** Units: E6, E7, N1, S4. E6 edits `enforce-word.ts` and `enforce-binding.ts`; E7 edits `classify.ts`, `enforce-structure.ts`, `enforce.ts` and `enforce-rows.ts`; N1 edits `docs/meta/grammar-tables.md`; S4 writes a worklist. No file is shared. N1 writes what P6 made true and what the briefs of E6 and E7 say they will. *After the merge:* the conductor's end work (below), then the phase checks. This is the last phase.

A site unit whose rows *Settled in P1* marks all to stay is left out. When that would leave a phase with one worker unit, the conductor carries that unit out itself.

### Units

**F4 Fields: the plural slot and the slot of several sets.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [positions and scopes](../../meta/grammar-tables.md#positions).
(1) Shape C, from S3's worklist: a slot field `plural` (`true`, the word carries the plural; `false`, it does not) on `Slot` (`src/grammar/types.ts` 129), in `SLOT_FIELDS` (`src/parse/enforce-rows.ts` 49), read by `slotMatches` (225) from the word's plural flag, with its test.
(2) Shape E, from S3's worklist and *Settled in P1* (Open decision 9: no several-sets field): `SET_PARTS` (76) gains the seven parts *Settled in P1* names, and the scope `mainClause` is added to the sited scopes with an entry point E7 calls at `src/parse/enforce.ts` 174 with the body's `/h/` unit words. No row is edited. Tests in `src/parse/enforce-rows.test.ts`, one case each way for each field. In the run-state file, give the exact text a row gains, for R6 and R7. Check: as F3.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/parse/` and its tests (the one parser unit of its phase; the item names `enforce-rows.ts`), `docs/plans/run-state/grammar-tables-close-tables/F4.md`.

**R4 Rows: shape A restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) Each row of shape A that *Settled in P1* marks as stated whole (`asOfIntroduceBound`, `asOfResumeBound`, `landmarkLateralBound`, `likenessIntroduceModel`, `reserved.likenessIntroduceModel`) is written with F3's fields in the text S3's worklist gives, and loses its `predicate`; its id, status, cites and witnesses stay as they are, and a witness is added where a field has none of its own. A row marked to stay is not edited. The sites still run their code, so no parse changes. Check: `npm run grammar-rows -- --check relations/as-of.ts relations/core.ts roles/core.ts` and `--lint`, then `npm run verify -- --changed`.
**May edit:** `src/grammar/relations/as-of.ts`, `src/grammar/relations/core.ts`, `src/grammar/roles/core.ts`, `docs/plans/run-state/grammar-tables-close-tables/R4.md`.

**R5 Rows: shape B restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) The same as R4's item for shape B: `handDepth` and `handDepth.digitless` (`knowing/channels.ts`), `number.reserved.stanceMinus`, `number.reserved.degreeCount` and `number.reserved.degreeRank` (`numbers/roles.ts`), `number.reserved.fromEndSpecial` and `number.reserved.discourseFromEnd` (`numbers/special-values.ts`), `number.reserved.shortGroup` (`numbers/exponents.ts`) and `numberPlural` (`numbers/core.ts`), each with a `body` in the text S3's worklist gives, and the two additions *Settled in P1* names for `handDepth` and `degreeCount`, which keep today's rejections; log both under **Differences**. Check: `npm run grammar-rows -- --check` on the five files and `--lint`, then `npm run verify -- --changed`.
**May edit:** `src/grammar/knowing/channels.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/numbers/core.ts`, `docs/plans/run-state/grammar-tables-close-tables/R5.md`.

**R6 Rows: shape C restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) The same as R4's item for shape C, with F4's `plural`: `genericPlural` (`pronouns/resume.ts`), `reserved.pluralOnPos`, `reserved.pluralStance` and `pluralInterjection` (`plurality.ts`), `tagPlural` and `reserved.tagPairPlural` (`pronouns/tags.ts`), `reserved.pointerSharePlural` (`pronouns/pointers.ts`) and `joinPlural` (`joins/clauses.ts`). `joinPlural` names the registered predicate `enforceJoinPlural`, so its site reads the row at once when the `predicate` goes: for that row run the engine checks of the digest, and revert it and list it under **Fields** when `engine-diff` is not 0. Check: `npm run grammar-rows -- --check` on the five files and `--lint`, then `npm run verify -- --changed` and `npm run round-trip -- --check`.
**May edit:** `src/grammar/pronouns/resume.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/plurality.ts`, `src/grammar/joins/clauses.ts`, `src/realize/clause-join.ts` (named for the round-trip rule; no edit is expected), `docs/plans/run-state/grammar-tables-close-tables/R6.md`.

**R7 Rows: shape E restated.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) The same as R4's item for shape E, with F4's field: `barKind` and `reserved.barKind` (`sakes/bars.ts`), `handDepthChannel` and `handDepthChannel.live` (`knowing/channels.ts`) and `sentence.hookUnit.zone` (`residue/contrary.ts`). The zone row names the registered predicate `isZoneStance`, so it reads its slots at once when the `predicate` goes: for that row run the engine checks of the digest, and revert it and list it under **Fields** when `engine-diff` is not 0. Check: `npm run grammar-rows -- --check` on the three files and `--lint`, then `npm run verify -- --changed`.
**May edit:** `src/grammar/sakes/bars.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/residue/contrary.ts`, `docs/plans/run-state/grammar-tables-close-tables/R7.md`.

**E4 Engine: the sites of shape A.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) The three call sites of `src/parse/enforce-structure.ts` (511 to 522) run the restated rows through `enforceAfterRow` (`src/parse/enforce-rows.ts` 330) in place of `enforceAsOfWord` and `enforceLikenessPair`, in the order the code raised them, and the two functions (`src/parse/enforce-binding.ts` 67, 75) lose the branches a row now runs; a function with no branch left is deleted with its import. A row R4 left with its `predicate` keeps its branch. Tripwire: `engine-diff` is not 0, a case of `src/parse/invalid-forms.test.ts` gives another rejection, or a probe of S3's worklist run again prints another line; then that site is reverted and listed under **Fields**. Check: `npm test -- src/parse/invalid-forms.test.ts`, then the engine checks of the digest.
**May edit:** `src/parse/enforce-binding.ts`, `src/parse/enforce-structure.ts`, `docs/plans/run-state/grammar-tables-close-tables/E4.md`.

**E5 Engine: the sites of shape B.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) In `src/parse/enforce-word.ts`, each test of `enforceStanceNumber` (389), `enforceThousandsGroups` (407), `enforceSpecialValueMarker` (420), `enforceDegreeNumber` (431) and `isPluralLabel` (453) that a restated row states is run through `enforceWordRow` (`src/parse/enforce-rows.ts` 260) at the place the code raised it, and the code goes; a function with nothing left is deleted. A row R5 left with its `predicate` keeps its code. Tripwire and check as E4.
**May edit:** `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-close-tables/E5.md`.

**E6 Engine: the sites of shape C.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) The plural tests of `enforceWord` (`src/parse/enforce-word.ts` 280) and `enforceTag` (444), and the one of `enforcePointer` (`src/parse/enforce-binding.ts` 35) behind `reserved.pointerSharePlural`, are run through `enforceWordRow` on the rows R6 restated, at the place the code raised them, and the code goes. A row R6 left with its `predicate` keeps its code, and every other test of the three functions stays as it is. List under **Unused** the registered predicate `enforceJoinPlural` when `joinPlural` no longer names it. Tripwire and check as E4.
**May edit:** `src/parse/enforce-word.ts`, `src/parse/enforce-binding.ts`, `docs/plans/run-state/grammar-tables-close-tables/E6.md`.

**E7 Engine: the sites of shape E.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions), [changing a family with rows](../../meta/grammar-tables.md#changing).
(1) The callers of `isBarStance` (`src/parse/classify.ts` 481) that raise `barKind` and `reserved.barKind` run the rows R7 restated, and `enforceHandDepthChannel` (`src/parse/enforce-structure.ts` 192, called at `src/parse/enforce.ts` 174) runs its two rows through the dispatcher at the place it is called today, so the order of rejections holds (S3's **Order**). A function with nothing left is deleted; `isBarStance` and `isZoneStance` stay where another caller reads them (name it).
(2) In `src/parse/enforce-rows.ts`, the entries of `PREDICATES` (22) that no row names any more (`grep -rn 'predicate: "NAME"' src/grammar`: `enforceJoinPlural` and `isZoneStance` when R6 and R7 restated their rows) are deleted with their imports. Tripwire and check as E4.
**May edit:** `src/parse/classify.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/enforce-rows.ts`, `src/parse/classify.test.ts`, `src/parse/enforce-rows.test.ts`, `docs/plans/run-state/grammar-tables-close-tables/E7.md`.

**N1 The grammar-tables note.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [doc style](../../meta/doc-style.md), [grammar tables](../../meta/grammar-tables.md#rows).
(1) `docs/meta/grammar-tables.md`, from the conductor's notes (the run-state files of F1 to F4, T1 and E1 to E5, and the briefs of E6 and E7). Under [what a row holds](../../meta/grammar-tables.md#rows): the class fields (`reads.classAnchor`, `reads.classNote`, `idKey`, a form's `note`) and what reads them; a `solve` as a list, its `table` line and `SOLVE_FNS`; the slot and partner fields F3 and F4 added. Under [positions and scopes](../../meta/grammar-tables.md#positions): what the parser now reads on a partner after the word and on a number body. Under [tools](../../meta/grammar-tables.md#tools): `npm run class-row` and `npm run solve-rows`. Under [changing a family with rows](../../meta/grammar-tables.md#changing): a new construction states its classification key on its row. The Status line, [families with rows](../../meta/grammar-tables.md#families) and *Sizing* are the conductor's.
**May edit:** `docs/meta/grammar-tables.md`, `docs/plans/run-state/grammar-tables-close-tables/N1.md`.

**S4 Survey: what the refactor has left.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [positions and scopes](../../meta/grammar-tables.md#positions).
(1) A worklist for the carryover's planner, from the tree as P6 left it. The census again (`grep -rn 'predicate:' src/grammar`, and the `fn` names of `SOLVE_FNS` with the rows that name each): the rows, the functions, those named by two or more rows. Then, for each rule shape that two or more rows wait on and this plan did not move (the other ten of Findings, and any the run-state files' **Fields** add): the field it needs and the type that gains it; the reader or dispatcher that would read it, by file and line; each row, with the function and the lines that hold its rule; whether the rows are rejections or readings (a classifier such as `classifySharedRole`, `stackKind` or `markMentions` is no rejection, and `hookJob`'s first-match order stays a predicate); which parser files its sites are in, so two site units of one phase can be told apart; and each row whose restated form would change which rejection raises first. Close with the functions named by one row, by engine, and the solver functions several translation rows name (`Translator.body`, `Translator.ranked`, …), each with what a template would need to state it.
**May edit:** `docs/plans/run-state/grammar-tables-close-tables/S4.md`.

### Rule digest

> **The batch.** This plan closes three hand-written tables into the grammar rows with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)): the classification table and the *Construction ids* table of `docs/meta/interpreter.md`, and the translation table of `docs/meta/solver.md`; then it restates the rows of four rule shapes with new fields and deletes the parser code they replace. Rows state what the engines do today. Where a page and an engine differ, the row follows the engine, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A survey edits only its worklist. A row unit never edits an engine, and an engine unit never edits a row (a comment line is not a row). A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - No check is dropped: a test that read a table this plan deletes keeps each assertion, on the rows, or you stop and report the assertion.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Only F1 to F4 add a field to `src/grammar/types.ts`. Never pick a status the brief does not give; report the id.
> - A rule no field holds stays code or a named predicate. List it under **Fields** in your run-state file: the rule, its row, and the field it would need.
> - A key, an anchor, a note and a cell of the translation table move as they are, character for character, links and backticks included.
> - A restated row keeps its id, status, cites and witnesses. A row whose `predicate` is registered in `src/parse/enforce-rows.ts` is read by its site as soon as the `predicate` goes: run the engine checks for it.
> - A failed parse's rejection id: `node scripts/parse.mjs` does not print it. Your notes carry the probe's source when your item probes one; write it to `tmp/scratch/rej.ts` and run `npx --no-install tsx tmp/scratch/rej.ts '<a>' '<b>' …` on a whole batch.
> - Build and check one item before reading for the next. Your notes carry the worklist and the probe output for your sites; do not survey code the worklist already maps.
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, then `npm run verify -- --changed`. In a unit worktree, read-by blocks and `grammar-rows` blocks that are stale for the pages your rows cite are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine and field items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop. A unit that edits scripts or notes only runs none of the four but `verify -- --changed`.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write`, `grammar-sets -- --write` or `realizer-tables -- --write`: the conductor regenerates after the merge.
> - Move a declaration with `npm run move-decl`, never by hand, and make a scripted edit from a script file under `tmp/scratch/`, never a heredoc. A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)). `src/parse/enforce-rows.ts` is at 742 and `src/parse/enforce-structure.ts` at 821: a field unit that would take a file past its limit reports it, and does not split the file.
> - Your run-state file is `docs/plans/run-state/grammar-tables-close-tables/<unit-id>.md`. For a survey it is the worklist; else what you changed, **Differences** and **Fields**, and **Unused** or **Order** where your item says so.
> - Report in at most 15 lines: done, files touched, `engine-diff` and `sweep` results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for F1 to F4), `src/grammar/render-reserved.ts`, `src/grammar/registry.ts`, `src/grammar/agent-rulings.tsv`, every `*.generated.ts`, `src/parse/word.peggy`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, every file under `src/realize/`, `AGENTS.md`, `.claude/`, `docs/meta/` (but for the pages of D1, D2 and N1), every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items name.
- **Phase**, after the merge, the conductor's hand edits and then the regenerations (`npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run page-readers -- --write`, each alone in a commit and only where it changes a file): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0 and `npm run sweep -- --diff` unchanged. Then one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one run of the suite. P7's full verify is the final check.
- **The order of rejections.** A site switched to a row may raise another rejection first where two rules meet. `src/parse/invalid-forms.test.ts` and the probes of S3's **Order** hold it, and a site that fails either is reverted.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end (P7, conductor)

After P7's units merge, and before the full verify:

1. `npm run grammar-rows -- --statuses`: it lists `pointerOtherState` and `pointerOtherExtent` and no other id. Another id with no status is a stop-and-alert finding, not a status to pick.
2. [Grammar tables](../../meta/grammar-tables.md): the Status line; [families with rows](../../meta/grammar-tables.md#families) where R1 added family rows; and *Sizing*, with this plan's costs per unit (`npm run token-report -- --agent <ID>`).
3. The proposal `grammar-tables-later-batches.md`: a list *Left by the close, part two* under Design, with what was done (the fields added, the keys, notes and translation rows moved, the tables and code deleted, the rows restated per shape and the functions gone), each unit's **Fields**, the tripwires that fired, the two rejection ids and the ruling they wait on (Open decision 10), and S4's worklist in short, by shape, under *For the carryover*; the queue table gains the ticket `grammar-tables-close-refactor`; and the plan's clause goes on the Status line. The proposal is not deleted: its carryover is unplanned.
4. The rulings idea `grammar-tables-close-tables-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, each with its reproduction line; none is settled. With no difference logged, the idea says so in one paragraph.
5. `TODO.md`, where it names these tables or rules.

### Commits

- One commit per unit after its scoped check: `grammar-tables-close-tables <unit-id>: <what> [skip-cd]`.
- Before the units of a phase, in one commit: the conductor's notes and the run-state setup.
- Each of `grammar-rows -- --render --write`, `unassigned-rows -- --write` and `page-readers -- --write` alone, in any phase where it changes a file.
- The end work of P7 in one: `grammar-tables-close-tables: end [skip-cd]`.

## Open decisions

Of the conductor's classes: how the rows and the tools carry what the engines and the pages already say, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs). An optional field is autonomous there; none of these drops a check or a proposal item. The four process lines are spelled out above, so they are no decision.

1. **Where a class row's anchor and note sit.** A key's anchor is today the first cite of every row that states it, and they must agree; eight hand keys are stated by rows that do not, and a note belongs to a key that many rows state.
   - Options:
     - (a) Optional fields on `Reads`: `classAnchor`, the key's anchor where it is not the row's first cite, taken as written (two hand anchors are a page with no section), and `classNote`, on one row per key; a frame key's note on its family form. The check fails two notes for one key.
     - (b) Reorder each row's cites so the first is the key's anchor.
     - (c) A list of class rows on `GrammarFile`, beside the rows.
   - **Recommendation: (medium)** (a). (b) moves the generated blocks of about a hundred rows to other sections, and (c) keeps a second list beside the rows, which the close removes; the last plan chose `taughtAt` over both for the registry.
2. **How an id names its key.** 160 registry ids sit on rows that state no `reads.classKey`, and for 111 of them a `reads.classKey` would claim the key's class row with the wrong anchor.
   - Options:
     - (a) An optional row field `idKey`: the key the id maps to, on a row that states no class row; a `{member}` template on a set row. `constructionKey` reads `reads.classKey`, else `idKey`.
     - (b) `reads.classKey` with a `classAnchor` on all 160.
     - (c) Keep `SENTENCE`, `TOKEN_TABLE` and the switch as code.
   - **Recommendation: (medium)** (a). (b) makes 160 rows restate a class and an anchor that one row owns, and adds a `reads` fact to their generated blocks; (c) leaves the table by hand, which the ticket rules out.
3. **The key no construction has.** `lexReading:overlay` is the reading of every overlay word, and no construction id maps to it.
   - Options:
     - (a) A plain row in `src/grammar/endings.ts`, beside `word.reading.ordinary`, with no `summary` (so it is no registry id), that states the key with the page's anchor as its `classAnchor`.
     - (b) Leave the key by hand.
   - **Recommendation: (medium)** (a). The reader gives the reading to real words, so a witness can show it, and (b) keeps one entry of the table in code.
4. **The two frame keys by hand.** `unit:writingSpan` (family `quote`) and `lexReading:unknown` (family `unknown`) have no family row to carry a form.
   - Options:
     - (a) Family rows `quote` and `unknown` in `src/grammar/spans/core.ts`, written as `bar`'s row is, each with its one form; the empty anchor of `lexReading:unknown` stays empty. Tripwire: `engine-diff` is not 0 with the rows in; then they are reverted and the keys stay by hand.
     - (b) A frame-key reader over construction rows.
     - (c) Leave both by hand.
   - **Recommendation: (medium)** (a), *tentative*. `bar` is the precedent for a family row that only carries a form, and `NEVER_PAIRS` already names all three; whether a new family row moves a pair verdict is tested by the work.
5. **How a translation row sits on a grammar row.** Several translation rows share one owner (`joinSeries.u` owns five), and the table's cells are prose no template states.
   - Options:
     - (a) `solve` may be a list; each entry may carry a `table` line, the row's number and its four other cells as the page had them; row 3 is a `table` on its two every-program rules. `npm run solve-rows` prints the table from them.
     - (b) One new construction row per translation row.
     - (c) Keep the cells on the page and move only the `solve`.
   - **Recommendation: (medium)** (a). (b) writes about fifty rows that state no rule of the parser, and (c) leaves the table by hand; with (a) the notes and comments that say *row 17* still find it.
6. **A template or a function.** About 29 translation rows write a fixed rule list, but inline in a larger function (`Translator.body`, `hinge`), and `Translator.rule` adds the `fired` and `used` twins, a gate and a choice that no template states.
   - Options:
     - (a) A row keeps a template only where the solver reads it from the row today (the hooks, the holder's view) or writes no rule (`noRule`); every other row is `{ fn }`, naming the function that writes it, and `SOLVE_FNS` holds each name to its function. Making the translator read a template is the refactor's, for the functions several rows name.
     - (b) Rewrite the translator to read the 29 templates now.
   - **Recommendation: (medium)** (a). The proposal asks for *a template or a named function*, and (b) must leave 23 golden programs identical line for line while it changes what writes them, which is the refactor's own unit of work, sized by S4.
7. **The hinge profile's members.** The family row gives the hand profile and five `members` it lacks; no member has cases, so no pair row is derived from them, and `page-readers` gains their two anchors as refs.
   - Options:
     - (a) Take the profile from the row. Tripwire: a line of `PAIR_ROWS` differs; then the place stays by hand.
     - (b) Leave it by hand.
   - **Recommendation: (high)** (a). The generated read-by blocks are the only thing that moves.
8. **The tests that read the tables.** `classes.test.ts` checks the note against the code, and `class-row.test.ts` parses the real page.
   - Options:
     - (a) Each assertion keeps a home: that the note and the code agree is shown at 0 by the move script before the table goes, and from then on there is one source; the coverage assertions (every id has a key the table holds, every frame key is a frame row) move onto the rows.
     - (b) Delete the tests with the tables.
   - **Recommendation: (high)** (a). Dropping a check is blocking under [audited runs](../../meta/procedures/conducting.md#audited-runs).
9. **How a slot names several sets.**
   - Options:
     - (a) `Slot.set` takes one set or a list, and the word is a member of any.
     - (b) A new field `anyOf`, a list of slots.
   - **Settled in P1:** neither; one slot per alternative, since the alternatives differ in more than their set (*Settled in P1*, shape E).
   - **Recommendation: (low)** (a), unless S3 finds a row whose alternatives differ in more than their set (a letter with one set, an ending with another); then (b). What would settle it is S3's worklist, which the conductor reads before F4's brief.
10. **The two rejection ids with no status.** `pointerOtherState` and `pointerOtherExtent` keep their hand entry and sit in `unruledMessages` of `src/grammar/roles/parts.ts`, waiting on item 9 of `grammar-tables-roles-intention-rulings.md`.
    - Options:
      - (a) They stay as they are; the end records them, and the carryover checks again.
      - (b) Write the cited `allowed` rows now.
    - **Recommendation: (high)** (a). (b) settles a logged difference, which the standing request forbids a batch.
11. **Which shapes the refactor starts with.**
    - Options:
      - (a) The four of Findings (A, B, C, E): tests on one word or its hosted word, 27 rows, 14 functions, sites in `enforce-word.ts`, `enforce-binding.ts`, `enforce-structure.ts` and `classify.ts`.
      - (b) The four with the most rows (the number body, the plural slot, the part consonant, the x-family fields).
    - **Recommendation: (medium)** (a). A pointer's vowel and part are on its binding and not on the word a slot reads, and the x-family fields serve 4 predicate rows of 21, so (b) would spend two field units on rows that mostly stay.
