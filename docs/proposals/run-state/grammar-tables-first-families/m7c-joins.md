# M7c: joins on verbs and stances, list verbs, clause sequence, by engine and row shape

What this lists: every rule an engine applies to the joins taught on `verb-and-stance-joins.md`, `list-verbs.md` and `clause-sequence.md`, with `file:line`, the row that would hold it and what is missing; the 13 pair ids, each as composes, exception or cannot be stated; the parser sets a row would name that `src/grammar/sets.generated.ts` lacks; what the parser gives each spelling of `unassigned-reserved.md` § *Joins* that belongs to these pages; then the worklist for JN5 (`joins/verbs.ts`), JN6 (`joins/list-verbs.ts`) and JN2 (`joins/clauses.ts`). Surveyed at commit `aff9ce07`. Read-only: no source changed. Every witness below was run through one `node scripts/parse.mjs --check-lexicon -` batch (86 inputs) and two `node scripts/reading.mjs probe` files at that commit; glosses and errors are quoted as printed (errors cut before the anchor).

File abbreviations: `C` = `src/parse/constructions.ts`, `CL` = `src/interpret/classes.ts`, `S` = `src/parse/scope.ts`, `SP` = `src/parse/scope-profiles.ts`, `ES` = `src/parse/enforce-structure.ts`, `EW` = `src/parse/enforce-word.ts`, `MR` = `src/parse/grammar/modifier-rules.ts`, `VR` = `src/parse/grammar/vp-rules.ts`, `T` = `src/interpret/translate.ts`.

## Coverage

`npm run grammar-rows -- --page PAGE`:

- `verb-and-stance-joins.md`: 41 ids (14 construction, 2 rejection, 12 class, 13 pair); 40 named by no row. The one with a row is the pair `polarity×stance` (named by `src/grammar/holder.ts:288`, the seam-channel exception `under: { anyOf: ["polarity", "occasion", "binder"] }`).
- `list-verbs.md`: 13 ids (11 construction, 2 class); 13 named by no row.
- `clause-sequence.md`: 1 id (1 rejection); 1 named by no row.

| page / H3 (anchor) | kind | id | registered at |
|---|---|---|---|
| vsj / Verb-phrase and clause forms (`#vp-clause-forms`) | construction | `sentence.vpCoordPart.vpItemUnit`, `sentence.vpItemUnit.dCoord` `.bCoord` `.hCoord` `.hookUnit` | `C:161-165` |
| vsj / vp-clause-forms | construction | `sentence.vJoinClose.sharedAfterJoin`, `sentence.sharedAfterJoin.hUnitRule` | `C:168`, `C:228` |
| vsj / vp-clause-forms | construction / class | `reading.verbFirstItem`, `reading.verbSharedNoun` / `reading:verbFirstItem`, `reading:verbSharedNoun` | `C:424-425` / `CL:155-156` |
| vsj / vp-clause-forms | rejection | `verbSharedOwn` (closed D-47), `stackedJoinResume` (open) | `C:845`, `C:887` |
| vsj / Stance joins (`#stance-joins`) | construction | `sentence.hCoord.hCoordPart`, `sentence.hCoordPart.hJoinClose`, `sentence.hJoinClose.JoinH` | `C:180`, `C:182`, `C:185` |
| vsj / Stance join before `blarl` (`#stance-join-before-barl`) | construction | `sentence.hCoordPart.lateBound` | `C:184` |
| vsj / Standalone stance joins (`#standalone-stance-joins`) | construction | `sentence.hCoordPart.standaloneJoin` | `C:183` |
| vsj / standalone-stance-joins | class | `joinSeries:{u,a,o,ao,ua,uo,e,ae,oe,ue}:standalone` (10) | frame table `S:98-107` (`u` → `polarity`, the other nine → `stance`; reach `clause`) |
| vsj / standalone-stance-joins + How far a stance join reaches (`#stance-join-reach`) | pair | `polarity×{hinge, mirative, attitude, sake, contrary, say, intention, ability, phase, residue, notional, occasion}` (12, no row); `polarity×stance` (row) | polarity profile `SP:166-174`; pair rows built into `PAIR_ROWS` (`S`), checked `src/parse/scope-profiles.test.ts:136-150` |
| list-verbs / List verbs (`#list-verbs`) | construction | `token.listVerb` | `C:239` |
| list-verbs / list-verbs | construction | `overlay.{an,on,aon,un,uan,uon,en,aen,oen,uen}.v` (10) | built from the lexicon overlay, `src/parse/construction-trace.ts:13` |
| list-verbs / list-verbs | class | `lexReading:listVerb`, `overlay:list_verb:v` | `CL:54`, `CL:82` (key map `CL:238`) |
| clause-sequence / Sequence (`#clause-sequence`) | rejection | `sequenceSeries` (open) | `C:927` |

(`vsj` = `verb-and-stance-joins.md`.)

## The engines today

### Parser: grammar and words

- **Verb lists and items** (`VR:142-195`, item units `VR:73-89`, `vpItemsStart` `VR:154`): items end at their verb; an `/h/` `/d/` `/b/` word or a hook with its `/b/` before a later verb is that verb's (`vpItemUnit.*`); the first item starts at the subject. Item logic in `src/parse/verb-items.ts` (`firstItem` `:54`, `sharedAfter` `:76`, `joinAdverb` `:96`). Shared words after the join: `vJoinClose.sharedAfterJoin` (`VR:173`, `vJoinCloseRule` `VR:212`). Construction rows (`placement` on the shape) hold these.
- **Reading marks** (`src/parse/construction-trace.ts:461-462`): `reading.verbFirstItem` when the first part's item units include its first verb; `reading.verbSharedNoun` when a part has shared `np` or `h` units. A row needs a trace predicate (see *Fields missing*).
- **Stance lists** (`MR:96-143`): `hCoord` of `hCoordPart`s; a part is `hUnitRule`s then `hJoinClose`, or `hJoinClose` alone (`standaloneJoin`, `MR:105`), with `LateOdo` (`lateBound`, `MR:112`) after the join; `LateOdo` is a token switch (`src/parse/mark-context.ts:493`, `isLateOdoAt` `:554`).
- **Standalone frame** (`S:270-283`): a `/th/` join that closes no stance words gives `joinSeries:<series>:standalone` (`u` → polarity, the rest stance), except a blank `-r` under a question (no frame). Gloss switch `JOIN_JOB_STANDALONE` (`src/parse/morph-gloss-labels.ts:202`).
- **List verbs** (`src/parse/classify.ts:140`: `overlay.kind === "list_verb"` → `listVerb`): from the lexicon overlay `overlay.listVerb` (already in `GRAMMAR_SETS`).
- **Clause sequence**: `xan` `xen` `xun` `xaen` `xuon` are ordinary clause joins (JN2's `clause.midJoin`); `xen` / `xaen` opening a sentence are rejected under `sentence-linkers.md` (not this page's id).

### Parser: rejections

| id | site | shape | `at` | `scope` |
|---|---|---|---|---|
| `verbSharedOwn` (closed D-47) | `enforceUnitList` `ES:418-420`, `doubledVerbSlot` `src/parse/verb-items.ts:146` | `count`: a joined verb with its own `/d/` (or `/b/`) and a shared one (before the subject or after the join) | `anywhere` | `unitList` (per verb item) |
| `stackedJoinResume` (open) | `enforceStackedJoinR` `EW:228-232` (called `EW:362`); `/th/` outside a question `src/parse/resolve.ts:997` | word shape: stacked series + `-r` on `z d b v x g h`; on `th` only outside a question | `anywhere` | — (the `th` case needs "under a question") |
| `sequenceSeries` (open) | `enforceSequenceSeries` `EW:250-255` (called `EW:365`) | word shape: `x` join, no hook, ending `n`, series not in `SEQUENCE_SERIES` (`a e u ae uo`) | `anywhere` | — |

### Reader (`src/interpret/`)

- Verb items: `verbShared` links `read-terms.ts:608` (`np`), `:612` (`h` adverb); used when every shared detail of the list is (`T:516-527`, `useSharedLinks`); coverage `coverage.ts:195`. Scope: a clause reads its own phrases and the shared ones `S:400`, verb items with own words `S:553`.
- List verbs: `read-context.ts:500` (`word.reading === "listVerb"`).
- Clause sequence: `xun` denies the next clause `read.ts:508` (test `read-clauses.test.ts:28`).
- Standalone frames: notes (below).

### Solver (`src/interpret/`)

- Standalone `/th/` joins: `readingFrames` `T:493-494` puts every `joinSeries:*:standalone` in `frames.standalone`; used `T:680`, noted `T:695` (R1-9). `bareFrames` `translate-helpers.ts:281` and `translate-conditions.ts:67` refuse a reading with one. Probe: `zazozon vowurol thul.` → `note joinSeries:u:standalone`, `zazozon vowurol thual.` → `note joinSeries:ua:standalone`.
- Stance list denial (`thomam thul`): `mayDenied` in `readingFrames` (`T:472`, `:476`); `useDenied` `T:509-513`; a stance list not denied that way is `noRow` (`T:458`). Probe: `zazozon vowurol thomam thul.` → `note joinSeries:u`.
- Clause sequence: `translate-links.ts:220` (`xan` claims each, row 50's order `:265`); a reading with `claim.clauses` left as `clauseJoin` `T:457`. Probes: `xan`, `xun` → no clash, nothing left; `xen`, `xaen`, `xuon` (in one sentence) and `xal.` → `left noRow clauseJoin`; sentence-initial `xuon` → `note unit:linker`.
- Verb lists, list verbs: nothing specific (list verb realized `src/realize/terms.ts:514`).

## Pair rows (13)

Where they live today: the scope stage's polarity profile `SP:166-174` (`text: [{ anchors: [STANDALONE], except: ["binder"] }, { anchors: [REACH], with: REACH_FAMILIES }]`, `REACH_FAMILIES` `SP:116`). Each is a `textOrder` rule. The solver never asks `pairRule` about polarity: `src/interpret/translate-pairs.ts` has no `frameRefs` line for `polarity` (`pairFrame` would throw), and a standalone frame is a note.

- **Scope stage** (all 13): **composes**, stated by a `polarity` family row's `textCites` (the two entries above): `with` the 8 reach families, `except: ["binder"]` for the standalone cite. Reach cite as well as standalone: hinge, mirative, attitude, sake, contrary, intention, notional (and stance); standalone cite only: say, ability, phase, residue, occasion. `polarity×stance` and `polarity×notional` add the holder seam case (`order: over`, `seam`), which the holder rows already state.
- **Solver**:
  - `polarity×stance` (MAY): **composes** as a note. `thomam zazozon vowurol thul.` and `thul zazozon vowurol thomam.` → `note overlay:may:th`, `note joinSeries:u:standalone`, no clash.
  - `hinge×polarity`: **exception**, no row today, both orders: `thohem blalazun zazozon vowurol thul.` and `thul thohem blalazun zazozon vowurol.` → `left noRow overlay:clause_hinge:th` (without `thul` the hinge is kept). **Cannot be stated** as `{ over, under, rules: "noRow" }`: `polarity` has no `frameRefs` line, and the leave comes from the hinge path's plainness check (`translate-conditions.ts:67` counts `cf.standalone`), not from `pairRule`.
  - The other 11 (mirative, attitude, sake, contrary, say, intention, ability, phase, residue, notional, occasion): **cannot be stated**: the solver's rule is "a standalone frame is a note and leaves the other frame's result unchanged" (`T:493-494`, `:695`). `composesWith` means *composes by its wrap*, and no field says *a note, no wrap*. Not probed (no witness forms at hand for these families with `thul`); expect the other frame's own result.

## Parser sets missing from `sets.generated.ts`

| set | where today | rows that would name it |
|---|---|---|
| `SEQUENCE_SERIES` (`a e u ae uo`) | inline `EW:250` | `sequenceSeries` (and the clause-sequence readings) |
| standalone frame family per series (`u` → polarity, the other nine → stance) | frame table `S:98-107` | the ten `joinSeries:*:standalone` class ids |
| stacked `-r` PoS (`z d b v x g h`) | inline `EW:231` | `stackedJoinResume` (also in M7a) |
| `REACH_FAMILIES`, `MAY_FAMILIES` | `SP:115-116` | the polarity (and stance) family rows' `textCites` `with` (a literal list in the row is enough; not a set) |

`overlay.listVerb` is already a set (the ten `overlay.*.v` ids and `token.listVerb`).

## Unassigned-reserved § Joins: the parser today

| entry | row kind | status | spellings → parser today |
|---|---|---|---|
| stacked **-r** (`stackedJoinResume`) | rejection, word shape | open | `zazozon vowurol thaer.`, `zazozon vowurol thuor.`, `yel zazozon vowurol vaer.`, `yel zuar vowurol.` → `ERROR …: stacked join vowels take no -r on /z/ /d/ /b/ /v/ /x/ /ɡ/ /h/ /th/ …`; allowed `yel thaer zazozon vowurol.` → `y-question | th-how-to-take-it | z-Azozon | v-walk`, `yel thuor …` → `th-what-objection`. The non-`th` spellings outside a question are in M7a. |
| clause sequence **-n** beyond the five (`sequenceSeries`) | rejection, word shape | open | `zazozon vehohel xuan zazozor vowurol.`, `xuen`, `xon`, `xaon`, `xoen` → all `ERROR …: sequence -n is on xan xen xun xaen xuon only …`; the five parse (`xaen` → `x-and-or-else`, `xuon` → `x-and-before-that`). |
| shared `/d/` or `/b/` on a verb with its own (D-47, `verbSharedOwn`) | rejection, `count` | closed D-47 | `dabedal vugudol vozedal val daledel.`, `dabedal zazozon vugudol daledel vozedal val.`, `zazozon vugudol daledel vozedal val dabedal.` → all `ERROR two objects for one verb: a joined verb with its own object or recipient takes no shared one …`. Recipient spellings not run. |

No spelling of these entries parses today outside the allowed fill-asks.

## Differences seen (not hunted)

1. **A stance join before `blarl` after a hinge with its `/b/`** (Stance join before `blarl`): the page says the join fits *only when the last stance word before it is a hinge with no `/b/` yet*; `zazozon vowurol thahum blerulal thul blarl zalazun veruvol.` is rejected, but by a general `bl-` rule (`ERROR blarl: a bl- word completes the /ɡ/ /h/ or /th/ word right before it …`, anchor `clause.md#extra-nouns`), and after MAY by the hosted stand-in rule (`zazozon vowurol thomam thul blarl zalazun veruvol.` → `ERROR thomam blarl: a hosted stand-in is blarl after a listed hinge …`). No id of this page is named; the row would cite those ids. Not a behavior difference.
2. **Solver on clause joins** (Verb-phrase and clause forms; Sequence): `xen`, `xaen`, `xuon` between clauses, and `xal.`, parse with the page's glosses but the solver leaves them (`left noRow clauseJoin`, `T:457`); `xan` and `xun` are kept. Engine coverage, not a page/engine conflict.

Every page example run parses with the gloss the page prints (54 witnesses across the three pages, `zazozon vowurol veruvol val.` … `yol vehohel xan vowurol.`).

## Fields missing

1. **Note-only family in the solver**: a `FamilyRow` field for "the solver notes this frame and leaves the claim untouched" (R1-9), so `polarity` (standalone `u`) and the nine standalone stance keys can say how they pair; today `composesWith` only names composing by wrap.
2. **`frameRefs` for polarity**: no line exists, so a pair exception naming `polarity` would throw in `pairFrame`. A data line, not a new field, but the orchestrator must place it (which file: `joins/verbs.ts` or `holder.ts`).
3. **Exception raised outside `pairRule`**: `hinge×polarity` is left by a plainness check on the hinge's condition (`translate-conditions.ts:67`); a pair exception has no way to say "this pair is refused by the condition path".
4. **Per-member family on a set row**: the ten `joinSeries:*:standalone` keys are one set row over `JOIN_SERIES`, but `u` is `polarity` and the rest `stance` (as M7a's per-member frame).
5. **Under a question** on a word-shape rejection: `stackedJoinResume` on `th` holds only outside a question (`resolve.ts:997`); a word rule needs a `force` / question condition.
6. **Trace predicates**: `reading.verbFirstItem` and `reading.verbSharedNoun` are set by tree tests (`construction-trace.ts:461-462`), not a construction shape.
7. **Count per verb item**: `verbSharedOwn` counts `/d/` (or `/b/`) per joined verb, own item plus shared; `count` has scope `unitList` only.
8. **Token switch by context**: `LateOdo` (`mark-context.ts:493`) turns `blarl` into a late-bound stand-in after a stance join; no field for a token chosen by what comes before.

## Worklist

### JN5 (`verb-and-stance-joins.md`, `joins/verbs.ts`)

#### Verb-phrase and clause forms
- **Rows to write**: `vpCoordPart.vpItemUnit`, `vpItemUnit.dCoord` `.bCoord` `.hCoord` `.hookUnit` (one row family, item words before their verb); `vJoinClose.sharedAfterJoin`, `sharedAfterJoin.hUnitRule` (`afterListJoin`); `reading.verbFirstItem` / `reading:verbFirstItem`, `reading.verbSharedNoun` / `reading:verbSharedNoun` (field 6); `verbSharedOwn` (closed D-47, field 7); `stackedJoinResume` (open, field 5; M7a says its rule is also taught on `joins.md`, its anchor is here).
- **Parser rules to move**: `VR:73-89`, `VR:142-212`; `verb-items.ts:54-146`; `ES:418-420`; `EW:228-232`, `resolve.ts:997`; `construction-trace.ts:461-462`.
- **Reader keys**: `read-terms.ts:608`, `:612`; `T:516-527`; `S:400`, `S:553`.
- **Solver**: none verb-list specific; clause-join `noRow` `T:457` (Difference 2).

#### Stance joins
- **Rows to write**: `hCoord.hCoordPart`, `hCoordPart.hJoinClose`, `hJoinClose.JoinH` (the `/h/` row of M7a's list-shape family).
- **Parser rules to move**: `MR:96-143`.
- **Reader keys / solver**: stance-list denial `T:472-476`, `T:509-513`; undenied stance list `noRow` `T:458`.

#### Stance join before `blarl`
- **Rows to write**: `hCoordPart.lateBound` (field 8). The *hinge with no `/b/`* limit is held by other pages' ids (Difference 1).
- **Parser rules to move**: `MR:112`, `mark-context.ts:493`, `:554`.

#### Standalone stance joins
- **Rows to write**: `hCoordPart.standaloneJoin`; the ten `joinSeries:*:standalone` class ids as one set row over `JOIN_SERIES` (field 4); the `-l` / `-m` / `-r` readings (M7a's arity field); the `-r` fill-ask under a question (no frame).
- **Parser rules to move**: `S:98-107`, `S:270-283`; `morph-gloss-labels.ts:202`.
- **Solver**: R1-9 note `T:493-494`, `:680`, `:695`; `translate-helpers.ts:281`; `translate-conditions.ts:67`.

#### How far a stance join reaches (and the 12 pairs)
- **Rows to write**: a `polarity` family row with `textCites` (standalone cite `except: ["binder"]`; reach cite `with` the 8 reach families), which states the 12 scope pairs; a `frameRefs` line for polarity (field 2); the solver side per *Pair rows* (fields 1, 3).
- **Parser rules to move**: `SP:166-174`, `SP:116`; `S:278-280`.

### JN6 (`list-verbs.md`, `joins/list-verbs.ts`)

#### List verbs
- **Rows to write**: `token.listVerb`; the ten `overlay.*.v` ids as one set row over `overlay.listVerb` (memberEnglish from the page's table: `van` includes … `vuon` deprioritizes); class rows `lexReading:listVerb`, `overlay:list_verb:v`.
- **Parser rules to move**: `classify.ts:140`.
- **Reader keys**: `read-context.ts:500`; `CL:238`.
- **Solver**: none found (`src/realize/terms.ts:514` realizes it).

### JN2 (`clause-sequence.md`, `joins/clauses.ts`)

#### Sequence (`-n`, clause only)
- **Rows to write**: `sequenceSeries` (open, word shape over `SEQUENCE_SERIES`, which needs a set).
- **Parser rules to move**: `EW:250-255`.
- **Reader keys**: `read.ts:508` (`xun`).
- **Solver rules**: `translate-links.ts:220`, `:265`; `T:457`.

## Counts

- Ids: `verb-and-stance-joins.md` 41 (14 construction, 2 rejection, 12 class, 13 pair), 40 with no row; `list-verbs.md` 13 (11 construction, 2 class), 13 with no row; `clause-sequence.md` 1 rejection, no row. Total 55, 54 with no row.
- Pair rows (13): scope stage, all 13 compose through the polarity family row's `textCites`. Solver: 1 composes (`polarity×stance`, as a note; it has a row), 1 exception (`hinge×polarity`, `noRow`, cannot be stated today), 11 cannot be stated (note-only, no field).
- Unassigned § Joins: 3 entries for these pages; spellings that parse today: 0 (beyond the allowed `/th/` fill-asks).
- Parser sets missing: 3 (plus 2 profile constants that need no set).
- Fields missing: 8. Differences: 2 (neither a page/engine conflict on an id of these pages).
