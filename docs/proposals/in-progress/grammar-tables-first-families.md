# Grammar tables: positions and the first families

**Status:** IN PROGRESS, 2026-12-03 (planned at the user's request). **P1 done 2026-12-03** (S1, S2, M6a, M6b: four surveys, in the run-state folder). **P2 done 2026-12-03** (F2 fields, V1 prose gates, M7a and M7b surveys; full verify PASS, 0 new; engine-diff 0, sweep unchanged). **P3 done 2026-12-03** (the `checkWitnesses` change, E5, R12, X1 items 1, 2, 4, K1; full verify PASS, 0 new; engine-diff 0, sweep unchanged; gate number 1: 5 of 8 rulings are a table diff alone, in `gate.md`). **P4 done 2026-12-03** (HK1 to HK4, HK3 and HK4 each finished by a second worker, HK3b and HK4b; 227 rows in 11 files, 0 findings; full verify PASS, 0 new; engine-diff 0, sweep unchanged; round-trip held). **P5 done 2026-12-03** (E6 and E6b, E7, M7c; E8 not launched, since no hooks solver rule with a `solve` field was left to move; the six `-n` rows folded into `discourseHookCall`; full verify PASS, 0 new; engine-diff 0, sweep unchanged; round-trip held; gate number 2 for the hooks in `gate.md`). **P6 done 2026-12-03** (JN1 to JN4, 82 rows written in four files, none live; two class rows and the joins.md intro verdict by the orchestrator; 5 hand entries of `unassigned-reserved.md` replaced; 16 differences; full verify PASS, 0 new; engine-diff 0, sweep unchanged; round-trip held); next is P7. **Decided by agent:** 2026-12-03, `hook-jobs.ts` reads the hook positions from `at` and `atOnly` on `sentence.hookUnit.Hook` (HK1 writes them, E6 reads them), medium, not flagged, commit a4629881. **Blocking:** the holder-host guard and the status of a rule's rejection ([open decisions](#open-decisions)); no later phase needs either. The first step after the pilot of the grammar tables. The pilot's record is `executable-grammar-tables.md` (kept as it stood when the pilot ended, not extended): its Design and its decisions 1 to 7 (user, 2026-12-02) stand here, and so do the decisions of its second sitting (user, 2026-12-03), none carried out yet: the row types gain a closed vocabulary of positions and a clause-wide scope; reservation rows gain an advice field; the rows check `word.peggy` and do not drive it; no field points from a row to the sheets and tests it touches; the prose check stays, with sticky verdicts. Scope (user, 2026-12-03): only work that leaves every engine's output unchanged. **Decided by the user 2026-12-03, on the agent's recommendations, recorded only** ([decided](#decided)): (1) the first families are the hooks and the joins; (2) a prose verdict lives in the row files; (4) the class keys are renamed here, alone with their `sweep` diff; (5) `uor` keeps the engine's id, `stackedHookResume`. **Decision 3 settled by the orchestrator 2026-12-03 (autonomous, a code shape; medium): two lists.** `at` takes the closed list of [positions](#positions-and-scope), from S1, and `PREFER_SLOTS` stays as it is. Of its ten slots only `hook` and `first` name a site a check runs at; seven are placements relative to the roles, the verb or a host word, which no parser or reader check tests; and no engine reads `preferSlot` (only `src/grammar/render.ts:125`, for prose). Where both lists name the same tree site they share the name (`beforeVerb`, `afterVerb`).

**Related:** `src/grammar/` (`types.ts`, `expand.ts`, `check.ts`, `render.ts`, `render-reserved.ts`, `index.ts`, the row files), `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-holder.ts`, `src/parse/scope-rows.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-pairs.ts`, `src/lint/grammar-absolutes.ts`, `src/lint/grammar-literals.ts`, `scripts/grammar-rows.ts`, `scripts/unassigned-rows.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [realizer.md](../../meta/realizer.md), [drill-generation.md](../../meta/procedures/drill-generation.md); the hooks pages ([hooks.md](../../grammar/beginner/hooks.md), [extra-noun-hooks.md](../../grammar/beginner/extra-noun-hooks.md), [here-there.md](../../grammar/beginner/here-there.md), [in-clause-hooks.md](../../grammar/intermediate/in-clause-hooks.md), [ranges.md](../../grammar/intermediate/ranges.md), [abstract-landmarks.md](../../grammar/intermediate/abstract-landmarks.md), [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), [hook-compounds.md](../../grammar/advanced/hook-compounds.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md)) and the joins pages ([joins.md](../../grammar/beginner/joins.md), [clause-sequence.md](../../grammar/beginner/clause-sequence.md), [list-structure.md](../../grammar/intermediate/list-structure.md), [rank-joins.md](../../grammar/intermediate/rank-joins.md), [set-joins.md](../../grammar/intermediate/set-joins.md), [universals-domains.md](../../grammar/intermediate/universals-domains.md), [verb-and-stance-joins.md](../../grammar/intermediate/verb-and-stance-joins.md), [list-verbs.md](../../grammar/intermediate/list-verbs.md), [join-relations.md](../../grammar/intermediate/join-relations.md), [join-limits.md](../../grammar/advanced/join-limits.md), [named-phrases.md](../../grammar/advanced/named-phrases.md)); the pilot's evidence under `docs/proposals/run-state/executable-grammar-tables/` (`p5-gate.md`, `p5b-rows.md`, `p3-rows.md`, `p4-engines.md`, `l1-prose.md`, `u1-unassigned.md`, `u2-unassigned.md`, the surveys `m1-parser.md` to `m5-numeric-prefixes.md`).

**Depends on:** none. The pilot finished 2026-12-03 and its code is on `main`.

**Order:** before `pilot-ruling-leftovers.md`, whose two hook rejections test the position field as row diffs, and before `grammar-tables-later-batches.md`, which is sized from this plan's three numbers. The whole order is in `TODO.md`.

**Design authority:** *none*. No form is newly accepted or rejected and no reading changes: every phase holds `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged (the key rename of [decision 4](#decided) aside, which changes no reading). No sentence on a grammar page is edited. Pages gain only generated row blocks, and `unassigned-reserved.md` gains generated entries in place of hand-written ones.

## Design

The pilot's Design stands (`executable-grammar-tables.md` § Design). What this plan adds:

### Positions and scope
<a id="positions-and-scope"></a>

- **A closed list of positions** (S1, `s1-positions-parser.md` § 1, with each site, its `file:line` and the rules there): `turn`, `sentenceStart`, `leftEdge`, `afterJoin`, `afterLinker`, `afterTopic`, `clauseStart`, `beforeVerb`, `afterVerb`, `beforeJoin`, `clauseEnd`, `listFirst`, `listLast`, `afterListJoin`, `hosted`, and the default `anywhere`. The parser's sites sit in `structureVisitor` (`src/parse/enforce-structure.ts`: the utterance's left hooks at line 479, each clause's units at 485, the `clauseCoord` case at 519), and the opening hook runs after a join or a linker are defined in `src/parse/hook-jobs.ts:173-174, 183-191`. S2 (`s2-positions-reader-solver.md` § 1) maps the scope stage's, the reader's and the solver's sites in the same tree terms.
- **`at` on a slot rule.** A construction row of shape `placement` or `partner` names the positions it runs at. One dispatcher in `src/parse/enforce-rows.ts` runs, at each position, every row that names it; the visitor names no row id.
- **A hook's job, on the slot.** Ten hook tests dispatch on `unit.job`, not on the site alone (S1 § Fields lists them), so a row placed by its site alone would newly reject forms that parse today: `zazozon vowurol xam al xam zalazun vezuvel.` under `hookBeforeJoin`, `an bazozon zalazun vezuvel.` under the discourse rows. `Slot` gains a `job` field and positions stay tree sites (S1's recommendation, medium, taken as a code shape). S1 § 1 *Four facts* gives what each opening position must carry to keep today's behaviour.
- **A scope** on a partner or a count, from a closed list of seven (S1 § 2): `unitList`, `clause`, `mainClause`, `listPart`, `island`, `sentence`, `talk`. Today `enforceClausePartnerRow` infers `clause` from `reach: "clause"` with `adjacent: false`.
- **The rows keep today's positions exactly, the known bugs included.** `ur bazozon zalazun vezuvel.` is `hookResumeNoun`, while `zazozon vowurol xam ur bazozon zalazun vezuvel.` parses. `hookBeforeJoin` rejects a hook before a clause join, while `zazozon vowurol bazozon al.` parses (all four checked 2026-12-03 with `node scripts/parse.mjs --check-lexicon`, again by S1 and S2). `pilot-ruling-leftovers.md` changes both, each as a row diff. S1 § Differences logs five more, kept the same way: among them `predicateAfterVerb`, `handDepthChannel` and `hingeOffsetWarrant` never run inside a clause-join member, so their rows take the scope `mainClause`.
- **Two lists** ([decision 3](#open-decisions), settled on the Status line): `POSITIONS` for *where a rule runs*, `PREFER_SLOTS` (*where a form prefers to sit*) unchanged. S2 § 2 maps each slot to its tree sites and to the realizer's 32 positions in `src/realize/body-order.ts`, for when `grammar-tables-realizer.md` wires `preferSlot` to the realizer.

### Verdicts on page sentences
<a id="verdicts"></a>

[Decision 2](#decided): verdicts live in the row files.

- **backed:** a row's cite quotes the sentence. Nothing else is recorded.
- **noise:** an entry in the file's `prose.noise`, with the anchor, the quote and one clause saying why no rule is stated.
- **pending:** an entry in `prose.pending`: the engine accepts what the sentence rules out (a difference for the sitting, with its reproduction), or no field can state the rule yet. `--prose` prints the count.
- A *missing row* is not a stored verdict. The unit writes the row, and the sentence is then *backed*.
- `prose.judged` lists the pages the file's unit has judged. On a judged page, every sentence with an absolute needs a verdict, and the build fails on one with none. A noise or pending quote is checked like a cite, so a reworded sentence loses its verdict and fails until someone judges it again.

The type, in the tree since P2 (`src/grammar/types.ts`, on `GrammarFile`):

```ts
prose?: { judged: string[]; noise: ProseVerdict[]; pending: ProseVerdict[] };
// ProseVerdict = { anchor: string; quote: string; why: string }
```

### Family folders

The pilot's decision 6 puts a rule family in one file, split only at the [file size limit](../../meta/code-layout.md). `discourse-hooks.ts` alone is 499 lines for 31 rows, so each of these two families passes the limit. A family that does is a folder, its files named by rule group, and its family name is the folder's:

- `src/grammar/hooks/`: `discourse.ts` (moved from `discourse-hooks.ts`), `core.ts`, `in-clause.ts`, `joined.ts`
- `src/grammar/joins/`: `relations.ts` (moved from `join-relations.ts`), `lists.ts`, `clauses.ts`, `structure.ts`, `universals.ts`, `verbs.ts`, `list-verbs.ts`

`holder.ts`, `say.ts`, `hinge.ts`, `may.ts`, `numeric-prefixes.ts` and `every-program.ts` stay where they are: their families move in the later batches.

### Small items

Carried from the pilot. Each changes no output. P3 and P4 did the rest (git log); the holder-host guard is [open](#open-decisions).

| Item | Unit |
|---|---|
| Stale meta text, and the docs the tables make stale (the pilot's decision 7) | T1 |

## Implementation plan

Two phases left, P7 and P8 (P1 the surveys, P2 the fields, P3 the parser's positions and the leftovers, P4 the hooks rows, P5 the hooks engines and the last joins survey, P6 the first joins rows, all done 2026-12-03), run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9). **At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.** Each unit writes what later phases need into the run-state folder, `docs/proposals/run-state/grammar-tables-first-families/`, one file per unit, named by its ID (`s1-positions-parser.md`, `hk2.md`). P1 wrote `s1-positions-parser.md`, `s2-positions-reader-solver.md`, `m6a-hooks.md` and `m6b-hooks.md` there; P2 wrote `m7a-joins.md` (joins.md, 54 ids, worklist in two parts by H3 for JN1 and JN2) and `m7b-joins.md` (34 ids: `grammar-rows --page` prints 34, not 33). `gate.md` there holds the three numbers as each is known; P3 wrote the first. P4 wrote `hk1.md` to `hk4.md` (differences by H3, *Fields* missing, notes); P5 wrote `m7c-joins.md` (verb-and-stance-joins.md, list-verbs.md, clause-sequence.md; worklists for JN5 and JN6). P6 wrote `jn1.md` to `jn4.md` (differences by H3, *Fields* missing). **The run stops after P8 for the user's sitting.**

### What P2 to P6 built
<a id="p2-built"></a>

Paste the parts a unit uses into its brief.

- **Fields (F2, `src/grammar/types.ts`; all additive, no loader reads them yet).** `POSITIONS` / `Position` (the 16 of [positions](#positions-and-scope)); on `ConstructionRow`: `at: Position[]` (omitted means `anywhere`), `notAt` (an exception by position on an `anywhere` row), `atOnly: Partial<Record<Position, { run?: { max? }; when?: Partner }>>` (a run length, or a condition at one position only), `count: { slot; min?; max?; key?: CountKey; scope }` with `COUNT_KEYS` `perLetter`, `perRole`, `distinctRoles`. `SCOPES` / `Scope` (the seven) on `Partner.scope` and `Count.scope`. On `Slot`: `job: HookJob[]` (the type from `src/parse/hook-jobs.ts`), `kind` from `WORD_KINDS` (`hook`, `act`, `standIn`; the `-n` hooks are `{ kind: "hook", endings: ["n"] }`), `vowels` (a hook's vowel part), `notBl`. On `Partner`: `skip: Letter[]` (letters passed over), `agree: "letter" | "endpointKind"`. On `RejectionStatus` (open or closed only): `advice` (rendered after the note or decision link in `unassigned-reserved.md`) and `site` (`page.md#id`, read by `rowSite` after the cite and before the decision). `Reads.toByMember` (per member of a set row). `{other}` in a `same` / `differ` pair of a set row: each member after the row's own. `familyOf` gives the folder name for a file under `src/grammar/<folder>/`. The check has a finding kind `field` for these; the block renders `at:`, `not at:`, `count:` and `in SCOPE`.
- **Hooks fields not added (F2 item 7), held as named predicates by the HK units:** the job selection order (`hookJob` is an ordered first-match tree), a binding in play (J7, reads `resolve`'s result), the in-word template of H1, H4 and J1 (`m6b-hooks.md` names no missing part). Per-job reading is one row per form and job through `Slot.job`; J6 uses `whenEnding` / `unlessEnding`.
- **Prose gates (V1).** `--prose` counts a reject witness as accepted only when it parses with every word in the lexicon; an engine-accepted witness gives the label `accepted`. `--prose` with no page runs every page in some `prose.judged` and fails on a sentence with no verdict or a noise or pending quote that fails its check; the build's `grammar rows` job runs `--check --render --prose`. On an unjudged page it counts the cited sections and prints *N more outside cited sections*. `--check FILE` and `--lint FILE` take `hooks/discourse.ts`-style paths; the literals lint covers every file in a family folder.
- **The parser reads positions (E5, P3).** One dispatcher in `src/parse/enforce-rows.ts`, `enforceAt` (by position) and `enforceScope` (by scope); `structureVisitor` names no row id. `enforce-holder.ts`, `DISCOURSE_CALL_ROWS` and the per-position loops are gone. Live today: a row with a `rejection` whose `at` names `leftEdge`, `afterJoin`, `afterLinker` or `beforeJoin`, and a partner with `scope: "clause"` (`SITED_POSITIONS`, `SITED_SCOPES`; the other 11 positions and 6 scopes have no site yet). A row with no `at` is not run by position, though `types.ts` says omitted means `anywhere`: there is no `anywhere` site. A live row whose field the parser cannot read fails every parse with a build error naming it. `notAt`, `atOnly` and `count` are not read yet (no pilot row uses them). `at` is allowed only on `placement` and `partner` rows by `check.ts`, not on `word` rows. Predicates kept: `isHolderSeamW`, `isNonHostSeam`, and the new `isSameRoleWord` on `sameRoleSides` (`slots: [{ job: ["discourse"] }]`), since no `Slot` field holds a word's reading. `enforce-structure.ts` is 869 lines, past the soft limit.
- **Other P3 results.** The row check counts a reject witness that parses only as an unlisted compound as rejected (`acceptedWith`, now in `src/grammar/check.ts`, re-exported by `grammar-absolutes.ts`), so L2's `zalazun theguyomazozon vudurul.` passes `--check`. `constructionKey` (`classes.ts`) takes a `hook.*` id's key from its row's `reads.classKey` (`HOOK_ROWS`, from the expanded rows), and `sentence.hookUnit.Hook` maps to `hookJob:discourse`: no key string was renamed, so `sweep --diff` showed nothing; the 11 `hook.*` ids with no row keep `wordFamily:hook`. A discourse hook with no row now throws in the reader (`read-context.ts`, `linkValues`). `join-relations.ts` uses `{other}` pairs; `join-relations.md` and `numeric-derivation.md` are judged. The four `boundJoinTail` ids stay anchored on `join-relations.md#join-relations`: `locative-relations.md` is taught after three pages that use the form (their row cites quote `locative-relations.md#locative-relations`).
- **The hooks rows (P4).** Family folders `src/grammar/hooks/` (`discourse.ts`, moved; `core.ts`, `in-clause.ts`, `joined.ts`) and `src/grammar/joins/` (`relations.ts`, moved), all in `GRAMMAR_FILES`; `familyOf` gives `hooks` and `joins`, and `PLACEMENT` keys are `hooks|<site>` / `joins|<site>`. Parser sets now in `sets.generated.ts`: `parser.HOOK_JOBS` (the runtime list behind `HookJob`), `SPAN_VOWELS` (the parser's one copy; `RANGE_HOOK_VOWELS` is gone), `SPAN_ENDPOINT_KIND`, `STACKED_R_EXEMPT_VOWELS` (`series.ts`, read by `enforceStackedHookR`), `EXTRA_NOUN_HOOKS`, `HOOK_IN_CLAUSE`, `POINT_BACK_HOOKS`, `TIME_HOOKS`, `TIME_JOINS`. Not sets yet: all hook forms, the hook-prefix vowels, the `word-slots.csv` letters (each a `word.peggy` rule or a CSV feature). Every id on the nine hooks pages is named by a row; the nine pages are in `prose.judged`. No new row is live (none has a `rejection` at a sited position or a `scope: "clause"` partner); the six `-n` rows of `discourse.ts` stay live as before.
  - Differences logged (page against engine), 9 in all: `hk1.md` 3, `hk2.md` 3, `hk3.md` 2, `hk4.md` 1. Among them: `oel` with its members in either order reads differently (ranges.md), and a hooked join's `-n` is rejected where the page allows every ending (kept as `prose.pending`).
  - `unassigned-reserved.md`: the hooks' hand entries are now reservation rows, except *a range of named landmarks*, which has no rejection id for a row to hold.
- **The hooks engines (P5).** For E9 to E11, the mechanisms to reuse:
  - **Parser (E6, E6b), `src/parse/enforce-rows.ts` (384 lines).** `slotMatches` reads `kind` (`hook`, and `standIn` with `root` as the stand-in's series; `act` is a build error), `vowels`, `set` (through `SET_PARTS`, which says which part of a word a set's members spell: the hook for `POINT_BACK_HOOKS` and `TIME_HOOKS`, the series and ending for `TIME_JOINS`; any other set is a build error naming the row), `notBl`, and the `rx`/`mx` seams on a hooked join. `enforceWordRow` runs a word row with no predicate (rejects when no slot picks the word out). `openingAt(position)` reads `at`/`atOnly` of `sentence.hookUnit.Hook` (no `run` = one hook, `run: {}` = no limit; `when` read on the next unit's letter); `assignHookJobs` sets `opening` on the hook unit (`src/parse/types.ts`) and `enforceUnitList` reads it, so rulings 3 and 4 of `p5-gate.md` § 4 are now row diffs. `enforceSidesRow` reads a both-sides partner (`side: both`, `skip`, `agree` `letter`/`endpointKind`), beside a predicate list `SIDE_PREDICATES`. `enforceUnitListHook` runs the rows in the id list `UNIT_LIST_HOOK_ROWS` (`hookSameRoleStack`, `hookResumeNoun`), which name no `at`, until an `anywhere` site exists. Moved: the opening site, `hookSameRoleStack`, `hookResumeNoun`, `hookPrefixSlot`, `hookedJoinSlot`, `hookedJoinPointBack`, `hookedJoinRestrictor`, `hookedJoinTime`, `hookSameRole` (predicate `enforceSameRole` kept: it skips after a clause join). `enforce-structure.ts` is 844 lines.
  - **Left in code, with the reason:** `rangeEndpointKind` (`enforceSpanEnds`): the row now has `skip: ["w"]` like `edgeWord` (orchestrator, P5), so the move is one `enforceSidesRow("rangeEndpointKind", …)` call at the span site plus deleting `enforceSpanEnds`, with engine-diff at 0; `stackedHookResume` (`enforceStackedHookR`): the code skips `/w/` only before the hook, and no field gives `skip` per side; `hookStandIn`: the `ul` + series-`a` exception has no field; `stackedPointBackBeforeVerb`: no `beforeVerb` site, no field for *the unit before is not a hook or linker*; `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause`: `seam: "x"` means a holder to the parser, but these rows use it for a hooked join on an `-l` hook (they need their own seam spelling, such as `"lx"`, or a slot `kind`), and their partner sites (`word`, `join`, `hUnit`) are not built; the token-level `HookHosting` retype: no field. `hookJob`'s first-match order stays a predicate. `STACKED_R_EXEMPT_VOWELS` stays in `series.ts`.
  - **Reader (E7).** 12 hooks keys are `FROM_ROWS` in `classes.ts` (11 in `CLASSES`, plus `hook` in `TOKEN_TABLE`); `FRAME_KEYS` and `PROFILES` have no hooks key (`hookJob:zone` is the contrary family's). Kept by hand, since the rows' anchors differ from the hand entry's: `hookJob:discourse` (rows `discourse-hooks.md#discourse-placements`, hand `hooks.md#discourse-hooks`), `edge:hook` (17 rows split between `discourse-hooks.md#discourse-placements` and `#discourse`), `anaphor:landmark` (row `hooked-joins.md#hooked-joins-point-back`). `hookJob:genitive` and `hookJob:stray` have no row (social-ties.md).
  - **Solver (E8, not launched).** The only hooks `solve` fields are the discourse rows', read by `hookJobs` in `translate-rows.ts` since the pilot; `resumedDetails` has no field.
  - **Joins survey (M7c, `m7c-joins.md`).** `verb-and-stance-joins.md` 41 ids (40 with no row; the pair `polarity×stance` is named by `holder.ts`), `list-verbs.md` 13, `clause-sequence.md` 1. The 13 pair rows: in the scope stage all compose through the `textCites` of a polarity family row (`scope-profiles.ts`); in the solver, `polarity×stance` composes as a note, `hinge×polarity` is an exception that cannot be stated (`noRow` both ways, left at `translate-conditions.ts`, not by `pairRule`), and 11 cannot be stated (no field says a frame is only a note). 3 unassigned entries, 3 parser sets missing, 8 fields missing, 2 differences.
- **The first joins rows (P6).** Files `joins/lists.ts` (joins.md *And-lists* to *Negation*), `joins/clauses.ts` (joins.md *Everything* to *Clause joins*, clause-sequence.md; `prose.judged` holds joins.md), `joins/structure.ts` (list-structure.md, rank-joins.md, set-joins.md), `joins/universals.ts` (universals-domains.md, join-limits.md, named-phrases.md); stubs `joins/verbs.ts` and `joins/list-verbs.ts` wait, in `GRAMMAR_FILES`. Every id on these eight pages is named, except the pair `binder×binder`. All eight are judged. No row is live; engine-diff 0.
  - **The join series:** one set row `join.series` over `parser.JOIN_SERIES` in `lists.ts` (`memberId: "join.{member}"`, all ten `join.*` ids). It has no `reads`: `classKey` takes no `{member}`, so each member's key is a class row of its own, `joinSeries.<member>`, in the file of the page that teaches it: `a` `e` `u` (polarity, reach list) in `lists.ts`, `ua` (binder, reach clause) and `o` in `clauses.ts`, `ao` `uo` (binder) `ue` (polarity) `ae` `oe` in `structure.ts`. `slot:boundJoin` is the class row `slot.boundJoin` (`lists.ts`).
  - **Not written:** the `binder` family row and its pair `binder×binder` (text order with itself): the coverage count (`namedIds`, `check.ts`) counts neither `self` nor `textCites.with`, so the pair needs a check change or a pair field (`jn2.md` § Fields). The rank-threshold entry of `unassigned-reserved.md` (*a rank or route join with a number as a threshold*) stays a hand entry: its spellings parse, and rejecting them needs a new id. named-phrases.md has no id (its list closed with `-n` exists only in the gloss).
  - **Parser sets added** (`sets.generated.ts`): `parser.BINDER_SERIES`, `SEQUENCE_SERIES`, `STACKED_JOIN_R_POS`, `RESPECTIVELY_ENDINGS` (all `series.ts`, read by the parser), `PAIRING_JOINS` (`enforce.ts`), `JOIN_BY_POS` (`tokens.ts`), `JOIN_JOB_STANDALONE`, `JOIN_PLURAL_CONSTRUCTIONS`. Not sets (predicates or tables in code): `isQuantifierFence`, `isUnpickedJoinHost`, `classifySharedRole`, the `-x` join PoS rule, `PHRASE_SLOTS`, the standalone frame family per series.
  - **Predicates named by rows** (for E9): `enforceLeadingFence`, `enforceOnePerRole` (JN1); `newMemberHead`, `enforceJoinPlural`, `retiredSomeone` (JN2); `enforceRespectively` (2 rows), `isUnpickedJoinHost`, `classifySharedRole` (the four `shared.*` rows) (JN3); `enforceShared`, `enforceFenceTag` (2 rows), `enforceBindings` (2 rows) (JN4). No field holds any of them; the *Fields* lists of `jn1.md` to `jn4.md` say what each lacks.
  - **Reservation rows:** `joinPlural`, `retiredSomeone` (its entry moved from *Pronouns and plurality* to *Joins*), `clauseSingleItem`, `sequenceSeries`, `stanceJoinNamed`; PLACEMENT keys `joins|joins.md#unspecified-member-r-phrase`, `joins|joins.md#clause-joins`, `joins|clause-sequence.md#clause-sequence`, `joins|join-limits.md#allowed-joins-by-pos` → *Joins*.
  - **For P7:** `stackedJoinResume` is anchored on verb-and-stance-joins.md, so its row is JN5's; joins.md § *Unspecified member* teaches it, and its sentence there is `prose.pending` in `clauses.ts` until that row cites it. JN4 judged 11 sentences on join-limits.md and named-phrases.md that restate rules anchored elsewhere as noise. `unit:hook` is a `fromRows` class key anchored on hooks.md: a row that gives it with another first-cite anchor makes the class table refuse to load.
  - Differences logged: 16 (`jn1.md` 2, `jn2.md` 3, `jn3.md` 7, `jn4.md` 4). Among them: `xul zazozon vowurol.` parses as a crossJoin; `zazozon vezuvel vowurol valx.` parses against *`-x` goes after `-r` only*; `wubam` on either or both lists reads differently; `zuan gogozel vezuvelx.` is accepted (kept as `prose.pending`); no reader site emits `reading:kind`.
- **Left for a later batch (numeric and class keys, not these families):** advice on the reservations `seamNxRx`, `oneVowelStem`, `nesting` and `joinAfterSeam` of `numeric-prefixes.ts` (the hand entries gave no replacement form); `word.xFamily.numeric` has row key `lexReading:number` while `constructionKey` gives `xFamily:numeric`. Both go to `grammar-tables-later-batches.md`. So do the three hooks class keys E7 kept for their anchors, and the hooks rules left in code (above), unless E9 meets them.
- **Joins fields missing (M7a, M7b § *Fields missing*, and `jn1.md` to `jn4.md` § Fields):** no unit adds them; JN5 and JN6 report theirs under *Fields*. Among them: per-member `reads` on a set row (a `{member}` form for `classKey`), a cite anchor per member, a slot for plural `-x`, a count of a list part's items, a position *between two clauses*.

### Phases

- **P7, the joins rows, second wave (wave: JN5, JN6, L2).** One file per unit: `joins/verbs.ts`, `joins/list-verbs.ts` with `joins/relations.ts`, and `holder.ts`. Cut from P6 only by the four-unit limit. *Before the wave:* the stubs `joins/verbs.ts` and `joins/list-verbs.ts` exist (P6). *After the merge:* the `PLACEMENT` keys the units report, the blocks (`grammar-rows --render --write`, `page-readers --write`), the unassigned page (each fenced), then the hand entries of `unassigned-reserved.md` that the reservation rows replace, deleted in a commit of their own.
- **P8, the joins engines and the stale docs (wave: E9, E10, E11, T1).** *Before the wave* the orchestrator saves the harness (`engine-diff -- --save`, `sweep -- --save`), copies `tmp/state/engine-diff.json` and `sweep-accounting.json` into each worktree, and checks each engine unit's list against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol M7's worklists name). E9 and E10 both touch `src/parse/`, so each lists single files. An engine unit never edits a row: a row that is wrong stops that row and is reported. Before briefing E11, the orchestrator checks that some joins row has a `solve` field E11 could read (P5's E8 had none). T1 has pages under `docs/meta/` and edits no code. *After the merge:* the orchestrator applies T1's `AGENTS.md` text, records the joins' rows and agent time, writes `gate.md`, and stops for the sitting.

### Units

<a id="family-items"></a>**The family items**, which every HK and JN unit carries out for its pages, from its worklist (M6a, M6b, M7a to M7c):

1. A row for each construction id, rejection id, classification row and pair row the worklist lists, as the engines read it today, with its cite and witnesses. A slot rule states `at`. A rule no field holds is reported under *Fields*, never worked around.
2. Each unassigned entry the worklist lists becomes a reservation row, with its status, its note or decision, its `advice` and its example spellings as reject witnesses.
3. Every rejection id anchored on the pages is named by a row that gives it a status (`npm run grammar-rows -- --statuses`).
4. Each absolute on the pages is judged once (`npm run grammar-rows -- --prose PAGE…`): *backed*, a row written for a *missing row*, or a `prose.noise` or `prose.pending` entry. Then the page goes in `prose.judged`.
5. Every difference between a page and an engine is logged in the unit's run-state file, under the H3 that teaches it, with a reproduction line. None is acted on.

Check: `npm run grammar-rows -- --check FILE` and `--lint` at 0, `--page PAGE` names every id, and `npm run engine-diff -- --diff` at 0 when a row is live (a `rejection` at `leftEdge`, `afterJoin`, `afterLinker` or `beforeJoin`, or a `scope: "clause"` partner). No engine changes. Stale blocks in the unit's `verify --changed` are expected; the orchestrator regenerates them.

**JN5 Verb and stance join rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `verb-and-stance-joins.md` (40 ids with no row), in `joins/verbs.ts`. The 13 pair rows are pair exceptions or `composesWith`, as M7c found them (`m7c-joins.md`). M7c found that polarity has no `frameRefs` line and that the file to hold it is not chosen: the P7 orchestrator names it in JN5's brief (a code shape) or JN5 reports it under *Fields*.
**May edit:** `src/grammar/joins/verbs.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn5.md`.

**JN6 List verb rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The family items for `list-verbs.md` (13 ids), in `joins/list-verbs.ts`. In `joins/relations.ts`, only what F2's fields change and R12 left.
**May edit:** `src/grammar/joins/list-verbs.ts`, `src/grammar/joins/relations.ts`, `docs/proposals/run-state/grammar-tables-first-families/jn6.md`.

**L2 Verdicts for holder.md.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Family item 4 for `holder.md`, in `holder.ts`, from the table in `l1-prose.md`, rechecked with `npm run grammar-rows -- --prose holder.md`. The second sitting ruled two of its lines: holder.md:353 (*never with `theguyom`*) and holder.md:105 (*`-n` is never a seam*) hold, since each form reads only as an unlisted compound, so each is *backed* by a witness. The five *missing row* lines (holder.md:107, 146, 327, 365, and 375 if P5d's `holderHost` row does not quote it) get a row where a field can state the rule, else a pending entry that names the field.
**May edit:** `src/grammar/holder.ts`, `docs/proposals/run-state/grammar-tables-first-families/l2.md`.

**E9 The parser reads the joins rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For each parser rule on M7's worklists that a JN unit gave a row: the parser enforces it from its row, through the dispatcher and the word, sides and partner checks of `enforce-rows.ts` ([P5](#p2-built)), and the hand-coded check is deleted. A named predicate keeps its code, registered under the row's id. A row that gives another result than the code stops that rule and is reported. Work one rule at a time, engine-diff after each. Check: `npm run engine-diff -- --diff` at 0. Report, per shape: rules moved, lines deleted, predicates kept.
**May edit:** `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, the other single files under `src/parse/` that M7's worklists name (the orchestrator lists them, never `scope*.ts`), their tests.

**E10 The scope stage and the reader read the joins rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`{ fromRows }` markers in `PROFILES`, `FRAME_KEYS` and `CLASSES` for the joins family's keys, filled by `scope-rows.ts` and `read-rows.ts` from the rows, keeping each table's keys and order (as E7 did for the hooks: a key whose rows disagree with the hand entry stays by hand, with its reason), and `PAIR_ROWS` (`src/parse/scope.ts`) for the pair rows of `verb-and-stance-joins.md`. Check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change. Report the class rows moved and those kept, with the reason.
**May edit:** `src/parse/scope-rows.ts`, `src/parse/scope.ts`, `src/parse/scope-profiles.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, their tests.

**E11 The solver reads the joins rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For each solver rule on M7's worklists whose row has a `solve` field: `translate-rows.ts` reads it, and the code it replaces in the `translate*.ts` files is deleted; a pair goes through `translate-pairs.ts`, as the pilot's C1 did. The template must match the solver's program dump for the row's witnesses. Check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change. Report the rules moved and those kept as code, with the reason. If no joins row has a `solve` field, the orchestrator records that and does not launch E11.
**May edit:** the `src/interpret/translate*.ts` files and their tests.

**T1 Stale docs.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Recheck each line before editing it; some were fixed in P5d. (1) Stale text, fixed to the engine: `solver.md:137` writes the back rule of *a hinge over a say word* with `a`, where the engine uses the say word's own answer, `A`; `solver.md` MAY rows 15 and 16 (the `neg` line goes), *Holders* row 4, rows 37, 41 and 42 (by `gloss`; now by job); `realizer.md` rows 73 and 141 (`unpairedSpan`) and line 170; `interpreter.md:280` and `:927` (new text in `p4-engines.md`). (2) A new editor note, `docs/meta/grammar-tables.md`: what the rows are, the families that have them, the statuses, cites and verdicts, and the tools (`grammar-rows`, `unassigned-rows`, `grammar-sets`, `engine-diff`), taken from the pilot's Design and its *What … built* sections. No meta page describes them today. (3) The docs the tables make stale (the pilot's decision 7). The *How to use* table of `unassigned-reserved.md`: for a family in the rows, an entry is a reservation row, and assigning, closing or reopening one is a row change followed by `npm run unassigned-rows -- --write`. The drill guard of `drill-generation.md` (rule 7 of its fail list, and the table row *do not drill*): the guard also names `npm run unassigned-rows -- --taken FORM`. (4) Report, as exact old and new text for the orchestrator: the `AGENTS.md` rule *parser changes ship with grammar changes* gains *for a family whose rules are rows under `src/grammar/`, the change is a row change with its regenerated views, and a rejected spelling's entry is its reservation row*; an *Editor notes* row for `grammar-tables.md`.
**May edit:** `docs/meta/solver.md`, `docs/meta/realizer.md`, `docs/meta/interpreter.md`, `docs/meta/grammar-tables.md` (new), the hand-written part of `docs/meta/unassigned-reserved.md`, `docs/meta/procedures/drill-generation.md`.

### Rule digest (pasted into every brief)

```
Grammar tables, positions and the first families.
- Tooling only. No form is newly accepted or rejected and no meaning changes. The rows state what the
  engines do TODAY. Where a page and an engine differ, the row follows the engine and you log the
  difference (page sentence, H3, repro line, what printed). You never settle one, and you never edit
  a sentence on a grammar page.
- Files under src/grammar/ are literals: `export const grammar = <literal> satisfies GrammarFile`. No
  function, no call, no computed value. A rule no field holds is reported under Fields:, not worked
  around. Never add a field to src/grammar/types.ts unless your May edit list has it.
- Statuses: `allowed`; `unruled` (accepted today with no real reading); on a rejection row or
  exception, `open` (no reading yet, with a note) or `closed` (with its design-decisions.md anchor).
- An engine unit never edits a row, and a row unit never edits an engine. Report what the other needs.
- Tools: npm run grammar-rows -- --check FILE, --page PAGE, --lint, --statuses, --prose PAGE;
  npm run engine-diff -- --diff and npm run sweep -- --diff (after the orchestrator's --save).
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' …
  Readings in one probe file: node scripts/reading.mjs probe FILE (cases separated by ---).
  Never trust a form from memory, from this brief or from a run-state file without checking it.
- Read slices: npm run -s outline -- FILE (add --min-tokens 300 on a .ts file), then the ranges you
  need. Never read a whole long file. Grep with -l or -c first.
- Source files: about 800 lines soft, a 1500-line ceiling that warns. Report a file that passes 800.
- Scripts that can print a lot print a summary and write the rest under tmp/logs/ via tmpPath().
- Code units: run tests with npm test -- FILE, never a bare tsx --test. Check with
  npm run verify -- --changed, each long check in its own Bash call. Never the full verify.
- No prettier. Match the surrounding formatting by hand. Never edit AGENTS.md, files under .claude/,
  data/, package.json, a generated file, or anything not on your May edit list: report the exact old
  and new text. Never write generated blocks into a page you commit.
- Never link to a page under docs/proposals/; name it by filename in backticks.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a
  significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean
  point, leave the tree green, and report: done, left (as steps), files touched.
- Cap: about 40 tool calls. Stop at the first item boundary past it and report left:.
Report (about 150 words, plus any list a later unit is briefed from):
  done: one line | files: count | verify: the line | counts your unit text asks for |
  differences: count, by H3 (the list is in your run-state file) | Fields: needed and missing |
  predicates/functions kept: count and why | registry edits for the orchestrator (PLACEMENT keys,
  parser sets, hand entries replaced) | edited beyond the brief | left: | inefficient:
```

### Gates

- **Unit:** `npm run verify -- --changed` in its worktree, plus the check its text names. A survey unit (S, M) writes one file under `docs/proposals/` and runs no check.
- **P3 to P8:** after the merge and the regenerations, `npm run grammar-rows -- --check` and `--lint` at 0, `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` showing nothing, then one `npm test`, then one full `npm run verify` against the phase's baseline. P8's full `verify` is the final gate.
- **No style gate, recall gate or checkpoint work.** No unit edits a sentence under `docs/grammar/`: the pages change only by generated blocks. No unit edits `say-*.md`, `english.md` or `src/english-helper/`. T1's meta prose is checked by its writer against the [checklist](../../meta/doc-style.md#checklist).
- **Reserved to the orchestrator:** `src/grammar/index.ts`, `src/grammar/sets.generated.ts`, `src/interpret/inventory-jobs.generated.ts`, every `*.generated.ts`, `src/grammar/types.ts` outside F2, `src/grammar/render-reserved.ts` outside F2 (the `PLACEMENT` keys), `src/parse/constructions.ts` outside R12, `src/parse/invalid-forms.test.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/` outside K1 and T1 (with the generated part of `unassigned-reserved.md`), and every generated block on a page.
- **The three numbers**, written to `gate.md` as each is known. (1) After P3, from E5's report: of the eight rulings in the table of `p5-gate.md` § 4, how many are a table diff alone. (2) After P5 and P8: per family, the rows written and expanded (`grammar-rows --check`), and the agent time and tokens per unit (`npm run token-report -- --agent <ID>`, so name each launch by its unit ID). (3) After P8: the differences per teaching H3, summed from the HK, JN and L2 run-state files.

### Commits

One commit per unit after its scoped check, made in its worktree; the orchestrator's files before a wave in one commit; each tool's `--write` and each registry edit alone after the merge ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); then the consolidated proposal with the run-state files. Expected: P7 about 8, P8 about 8. Messages start `grammar-tables-first-families <ID>:` and end `[skip-cd]`.

## Open decisions
<a id="open-decisions"></a>

### Holder-host guard (blocking)

X1 (P3) skipped widening `holderHostForms` and `holderGrades` (`src/root-tails.ts:195`, `src/lexicon-place.ts:199`) to every `/th/` overlay form: the wider guard fails `src/root-tails.test.ts` (*clear of the holder check*) on 22 published roots that start with a non-host `/th/` overlay form: agora agoro agoru ahuma ahura ebela ebemo ememu enamo ezeme ezemo ezemu odema ogela ogele ogemu ogera ohele ohemu ovamu owema unomu. The collision exists today: `thogemuzozol` and `thagoruzozol` (unlisted compounds on `ogemu` and `agoru`) fail as `holderHost`. Blocking: (a) respells published roots (orthography, and outside this plan's scope of unchanged engine output); (b) changes what the parser accepts. No later phase builds on it.

- (a) Respell the 22 roots (`convert-word`, then `retie-docs`), then widen the guard.
- (b) `isNonHostSeam` skips a cut that is a published five-letter root; widen with an exemption for those roots.
- (c) Widen only to the overlay kinds with no published clash (notional, phasal, want, cause).

**Recommendation:** (medium) (a): it alone leaves no root whose compounds are rejected (X1's recommendation, unchanged by the orchestrator).

### Status of a rule's rejection (blocking)

Family item 3 asks that every rejection id on a page be named by a row that gives it a status. Four rows that state a rule the page teaches have status `allowed` and a `rejection`, which `--statuses` counts as no status: `hookBeforeJoin` (`hooks/discourse.ts`, from the pilot), and `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinUnbound` (`hooks/joined.ts`, HK4). `sameRoleSides`, `holderTwice` and four others outside these families are the same. P6 added ten joins rows of the same kind: `leftFence`, `joinlessRun` (`joins/lists.ts`), `joinDetail`, `unpickedJoin`, `respectivePartner` (`joins/structure.ts`), `pluralKindAfterUniversal`, `tagConstantBound`, `tagNegatedEvery`, `tagBoundExpired`, `tagBoundRebind` (`joins/universals.ts`). Blocking: (a) puts new closed spellings in `unassigned-reserved.md`; (b) loosens a check.

- (a) `closed` with a `design-decisions.md` anchor (`#hooked-joins` for the three hooked-join ids; none exists for `hookBeforeJoin`, which `pilot-ruling-leftovers.md` changes anyway).
- (b) `--statuses` counts a cited `allowed` row that enforces a rejection as ruled: the rejection is the rule, not an unassigned spelling.
- (c) Leave them listed.

**Recommendation:** (medium) (b): these rejections are taught rules, not spellings waiting for a reading, so an entry in `unassigned-reserved.md` would mislead (HK1 recommended (b); HK4 recommended (a) for its three).

### Decided
<a id="decided"></a>

Decided by the user 2026-12-03, on the agent's recommendations, kept here because later units cite them; 2, 4 and 5 are carried out (P3, P4), 1 runs through P8. The numbers are the ones the units cite.

1. **Which families first: the hooks and the joins,** the families the pilot started. Their sets already live in inventories, 54 of their 248 ids already have rows, and they are where position rules are densest, so they test the new field hardest. Not chosen: adding the knowing frames (mostly pair rows, which the pilot already measured); the Beginner pages in reading order.
2. **Where a verdict lives: in the row files** ([verdicts](#verdicts)). *Backed* is a row's cite, and each family file lists its noise and pending quotes. A verdict then breaks with the same cite check when its sentence is reworded, pages stay free of markers, and no new data format appears. Not chosen: a new file in `data/`; a marker in the page.
4. **The class keys: renamed here** (K1), as a rename that lands alone with its `sweep` diff, so later families start from the right keys. Where the rows and `constructionKey` disagree, the pilot's decision 3 says the rows win; the rename changes no reading. Not chosen: in `pilot-ruling-leftovers.md`.
5. **`uor`: the row and the unassigned entry take the engine's id,** `stackedHookResume` (HK1). The engine's message names what `uor` is and what it lacks (*stacked range hook -r … needs same-role words on both sides*). Not chosen: the engine raising the page's `hookDiscourseStack`, which changes a rejection id, an engine output this plan leaves alone.

## Background

### Problem

The pilot put four page families into rows (168 rows in 8 files) that the parser, the scope stage, the reader and the solver read. It answered its questions: composition holds, most rules fit a row, and the rows can state rules inside a word. One answer was *partly*: only two of eight rulings landed as a table diff alone.

- **No field says where a slot rule runs.** The left edge, after a join, after a linker and the end of a clause are each written as engine code, and nothing reads across a clause. So the same rule is enforced at one position and missed at the next: a `-r` hook with a noun is rejected at the front and accepted after a join.
- **The prose check cannot gate.** Of 42 absolutes on four pages, 25 were noise and 8 were real (2 disagreements, 6 missing rows).
- **Generated unassigned entries lose the advice** the hand entries gave (*Resume the person instead*).
- **The cost of a family is unknown.** The pilot's pages were chosen to stress the fields, not to be typical, so the rest of the migration cannot be sized.

### Goals

- A closed list of positions, taken from the code, and a field that says where a slot rule runs and whether it reads across a clause.
- The pilot rows refit to that field, with the engine lines they replace deleted, and a count of how many of the six rulings that needed engine code are now rows alone.
- The hooks and the joins in rows, in family files: every construction id, rejection id, classification row and pair row anchored on their 20 pages named by a row (248 ids, 194 with no row on 2026-12-03), their unassigned entries as reservation rows, and the four engines reading them.
- A prose check that can gate: each absolute on a migrated page judged once, and the build failing on an absolute with no verdict.
- Three numbers for the sitting that ends the plan: the share of the eight rulings that are now a table diff, the rows and agent time per family, and the differences per teaching H3.

### Non-goals

- Any change to what a sentence parses as or answers. Those are `pilot-ruling-leftovers.md` and `numeric-prefix-bodies.md`. A difference between a page and an engine is logged for the sitting and never acted on, the two position bugs included ([positions](#positions-and-scope)).
- The other families (`grammar-tables-later-batches.md`), the realizer reading the rows (`grammar-tables-realizer.md`) and the word grammar (`word-grammar-from-rows.md`).
- Moving the classification table and the translation table out of `interpreter.md` and `solver.md`. That waits for the later batches.
- Editing teaching prose. A page sentence the engine disagrees with gets a *pending* verdict, not a rewrite.
