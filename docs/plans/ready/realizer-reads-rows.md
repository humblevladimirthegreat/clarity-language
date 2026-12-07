# The realizer reads the rows

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `after-the-tables.md`, part 3, the realizer reads the rows (`after-the-tables.md#realizer`), all of it: the 131 canonical choices stated on their rows, the realizer reading them at load, `preferSlot` naming the positions of `body-order.ts`, the realizer-gap field and the `(named)` mark, and a generated witness per field. Nothing is handed back.
**Related:** [realizer.md](../../meta/realizer.md) ([canonical choices](../../meta/realizer.md#canonical-choices), [code](../../meta/realizer.md#code), [round trip](../../meta/realizer.md#round-trip)), [grammar tables](../../meta/grammar-tables.md) ([batch template](../../meta/grammar-tables.md#batch-template), [functions that stay](../../meta/grammar-tables.md#functions-that-stay)), [`types.ts`](../../../src/grammar/types.ts), [`check.ts`](../../../src/grammar/check.ts), [`render.ts`](../../../src/grammar/render.ts), [`body-order.ts`](../../../src/realize/body-order.ts), [`claim.ts`](../../../src/realize/claim.ts), [`engine-diff.ts`](../../../scripts/engine-diff.ts), [`round-trip.ts`](../../../scripts/round-trip.ts)
**Depends on:** none; parts 1 and 2 of the epic have landed.
**Decisions:** *audited*

## Implementation plan

Run as a migration batch ([batch template](../../meta/grammar-tables.md#batch-template)): no realized sentence, parse, reading or solver program changes; every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged; no sentence on a grammar page is edited; every difference between a row, a page and the realizer is logged for the rulings idea and not settled. Design: `after-the-tables.md#realizer`; its decisions 1 to 3 are settled (`after-the-tables.md#realizer-decisions`): the `*.generated.ts` realizer tables stay, and the clause order stays in `body-order.ts`.

Four phases, in the batch's three steps: P1 lays the fields, the proof tool and the witness check; P2's row units state the choices on their rows; P3's site units switch the realizer's code to read them; P4 registers the named functions, writes the notes and ends the epic. Each forecast at 1 point of the 7-day window: `agent-summaries.md`'s phases cost +0 to +1 point and 12 to 17 minutes each.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases*.

Each unit writes what later phases need to `docs/plans/run-state/realizer-reads-rows/<unit-id>.md`: what it changed, and the lists its step names (**Choices**, **Differences**, **No row**, **Fields**, **Stays**). Later units are briefed from their item text, the run-state files and the conductor's notes (`npm run brief -- … --notes DIR`), never from another unit's report or diff. After each merge the conductor records under *Settled in P<n>* below what the next phase needs.

From the last runs: the conductor builds a phase's briefs after `npm run unit-worktree -- add`; one suite run per phase, the full verify's `test` job; a failure the phase's baseline already holds is not this run's; a worker that stops with several subjects left gets one continuation per subject, all in one message; no agent ends its turn while a call of its own runs in the background.

### Findings
<a id="findings"></a>

Measured 2026-12-07 on `4a468cd96`.

- **Nothing reads the rows' preferences.** `src/realize/` imports nothing from `src/grammar/`, nor the reverse. `Preference` (`src/grammar/types.ts` 559) has `preferSlot`, `implied`, `preferSpelling` and `realize`; three rows set it: `token.joinRelationH` (`joins/relations.ts` 77, `beforeVerb`), `word.xFamily.holder` (`knowing/holder.ts` 25, `afterRoles`, `implied: "carried"`), `sentence.leftEdge.Hook` (`hooks/discourse.ts` 84, `hook`). `check.ts` checks no `prefer` field; `render.ts` 250 (`preferString`) prints it into the page blocks, so a `prefer` edit moves generated blocks under `docs/grammar/`.
- **Positions.** `BODY_POSITIONS` (`body-order.ts` 18, an object `as const`, type `BodyPosition` 66) holds 23 positions; `STATEMENT_ORDER` (69) all 23, `VERB_FIRST_ORDER` (75) 22 (no `blankPredicate`); `OPENING_POSITIONS` (78, type `OpeningPosition` 94) 7. `body-order.ts` imports only types, so `check.ts` can import its lists with no cycle. Of `PREFER_SLOTS` (`types.ts` 555): `beforeVerb` is `detailsBefore`, `afterRoles` is `late`, `last` is `standInClause`, `hook` is the opening position `front`; `first` and `afterVerb` match only loosely (`early` / `lead`; `after` / `detailsAfter`); `beforeHost`, `afterHost`, `onSeam` and `afterFirstPhrase` are places beside a host word, no body position (Open decision 1).
- **The 131 choices** (`realizer.md` 48 to 178), by kind: 63 place a word (P), 38 write a part as a label (L), 12 rewrite (R), 10 have a condition (C), 8 leave a member out (O). The pilot's survey (`docs/plans/run-state/executable-grammar-tables/m4-matcher-realizer.md` 64 to 199) gives each line its kind and a field; its *Notes for later units* (200 to 213) name the condition functions (`prefersNumberShorthand`, `linkerDenial`, `actGloss`, `spellGloss`, `standInWords`, `isStatementAct`) and the rewrite (`pronounLeaf` / `referent`).
- **Anchors no row cites:** `comparative-arity.md#comparative-arity`, `evidentiality.md#source`, `evidentiality.md#deduced`, `extra-noun-hooks.md#extra-noun-hooks`, `fill-ask-jobs.md#when`, `fill-ask-roles.md#fill-ask-vowels-and-how-many-items-you-list`, `intention.md#plan-predict`, `joins.md#set-joins-and-rank-joins`, `number-markers.md#writing-style-numeric-vs-spelled`, `say-amounts.md#per-unit`, and the meta anchors `glosses.md#house-cast`, `glosses.md#round-trip`, `grammar-docs.md#marking-ageben`, `interpreter.md#pair-table` (Open decision 4).
- **The `(named)` mark** is the reader's `Term.named` (`src/interpret/types.ts` 145), printed by `formatTerm` (`src/interpret/cli.ts` 66). `thing()` (`src/interpret/read-context.ts` 510 to 519) sets it on `-n` / `-ln` unless the word's overlay kind is `join_relation` (518), a hand-written exception; `read.ts` 193 sets it on `n|ln|r` with no such check. The pilot's repros are fixed in code (`d9152ce7d`, `a7da7e757`); only the field is missing (`docs/plans/run-state/executable-grammar-tables/p3-rows.md` 18).
- **Realizer gaps** are thrown at run time (`Unrealized`, `src/realize/gaps.ts` 8; `GapKind`, `src/realize/realize.ts` 19), and listed only by reading key in the ratchets (`src/round-trip/round-trip-ratchet.json`, 18 keys above 0; `variant-ratchet.json`, 35). No row says its construction is a gap.
- **No tool shows that realized text is unchanged.** `engine-diff` records parses, substitutions, readings and solver programs, not the realizer; `round-trip -- --save` / `--diff` compare counts only. D1 adds the record.
- **No realizer function is registered.** `FnName` is a string (`types.ts` 20); `PREDICATE_FNS` (`src/interpret/predicate-fns.ts` 61) and `SOLVE_FNS` (`src/interpret/solve-fns.ts` 25), each with a test that holds rows and keys to each other, are the patterns for K1.
- **The table stays readable.** `scripts/page-readers.ts` 257 to 275 (`canonicalChoiceRows`) reads the Anchor column of the canonical choices table for the read-by blocks of 57 pages, so the table keeps its heading and three columns (Open decision 3).

**The choices by row unit**, each `realizer.md` line given to the unit that owns its first anchor's family:

| Unit | Families (row files) | `realizer.md` lines |
|------|------|------|
| R1 | clause, predication | 48, 49, 50, 66, 71, 77, 79, 85, 90, 91, 100, 126, 134, 147, 153, 156, 169, 173, 174 |
| R2 | hooks, relations | 59, 60, 61, 62, 64, 65, 84, 86, 98, 99, 102, 103, 105, 117, 123, 124, 125, 133 |
| R3 | joins, `plurality.ts` | 58, 80, 95, 107, 120, 145, 148, 149, 150, 161, 164, 170, 175, 176, 178 |
| R4 | speech, spans | 51, 52, 53, 54, 55, 89, 109, 110, 139, 140, 141, 142, 143, 165, 166, 167, 168, 177 |
| R5 | knowing, residue, intention, causation, restrictors, sakes | 67, 72, 73, 74, 75, 76, 78, 81, 82, 87, 88, 106, 116, 118, 130, 154, 158, 159 |
| R6 | numbers, comparatives, roles, `endings.ts` | 68, 101, 104, 108, 111, 112, 113, 128, 132, 135, 136, 137, 138, 160, 162, 171, 172 |
| R7 | dependents, questions, `fill-ask.ts` | 69, 70, 83, 92, 93, 94, 96, 97, 121, 122, 127, 129, 131, 146, 151, 155, 157 |
| R8 | pronouns, `topic.ts` | 56, 57, 63, 114, 115, 119, 144, 152, 163 |

### The three steps
<a id="steps"></a>

#### A row unit
<a id="row-step"></a>

A row unit states its choices on rows and touches no engine. For each `realizer.md` line its item names: (a) find the row that carries it, the row whose first cite is the choice's anchor and whose construction the choice writes (`npm run -s grammar-rows -- --page PAGE.md`; `npm run -s class-row -- KEY` for the choice's key). An anchor no row cites goes on the row of its key's class in your files; with none there, list the choice under **No row** (Open decision 4). A row in another unit's files: list it under **No row** with that row's id, and the conductor states it after the merge. (b) Read the code site the realizer uses today (start from the pilot's table line, `m4-matcher-realizer.md` 73 to 199, and grep the anchor in `src/realize/`), and probe one example with `npm run -s realize -- view '<text>'`, all of the unit's probes in one call. (c) State it in the fields F1 laid (its run-state file gives the values): a placement as `prefer.preferSlot`, the position where the realizer writes the word today; a member left out as `prefer.implied`; one spelling among those sharing a job as `prefer.preferSpelling`; a label, a condition or a rewrite as `prefer.realize`, the name of the function that makes the choice, spelled as in the code (Open decision 2); a part the realizer leaves as a gap as `prefer.gap`. Two choices of one kind on one row that need two values: list the second under **Fields**. (d) Witnesses: where none of the row's accept witnesses is in the preferred form, add one; add one in each other form the choice's anchor teaches for the same meaning, taken from that section's examples (`node scripts/find.mjs`). Never change or delete a witness. Check: `npm run -s round-trip -- --prefer FILE` (W1) at 0 failures for each file you edited, `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, then `npm run verify -- --changed`. A row whose witnesses trip to another form than the one you stated: the realizer's form is the preferred one (the row follows the engine); restate it, and log the page's form under **Differences** when the page prefers another. Your run-state file's **Choices** list, one line per choice: the `realizer.md` line, the row id and file, the field and its value, the code site (`file:function:line`) that makes the choice today, and the probe line with what it printed.

#### A site unit
<a id="site-step"></a>

A site unit switches realizer code to the rows and edits no row. Your notes carry the **Choices** lines of P2's run-state files whose code site is in your files. For each placement, omission or spelling among them, the code reads the field through `src/realize/rows.ts` (F2: `preferOf(id)`, built at first use) where it held the literal: the position a piece or a word takes, the member it leaves out, the spelling it writes. The literal goes, with what only it used. A label, condition or rewrite keeps its code: its row names the function, and K1 registers it in P4. Tripwire, for each site: `npm run engine-diff -- --diff` is not 0, or `npm run round-trip -- --check` or `--variants --check` fails; then that site is reverted and listed under **Fields** with what failed. Check: the tests of your files, then the engine checks of the digest. Under **Stays**, each choice in your files that still reads no row, and why.

### Phases

- **P1 The fields, the proof and the witness check.** Units: F1, F2, D1, W1. Before the units, the conductor runs `npm run verify -- --baseline`, `npm run sweep -- --save` and `npm run engine-diff -- --save` on HEAD. F1 edits the grammar's types, check and render and three row files; F2 a new realizer file; D1 the `engine-diff` scripts; W1 a new realizer file and `scripts/round-trip.ts`. No file is shared, and none needs another's output: F2 and W1 read only `row.prefer` as a whole and the accept witnesses, which F1 does not rename. *After the merge*, the conductor adds to `src/realize/prefer-witnesses.ts` the skip of a row with `prefer.gap` (F1's field) in one commit, runs `npm run engine-diff -- --save` on the merged HEAD so the record holds D1's `realize` kind, and records under *Settled in P1* the field names and values F1 chose (its run-state file). Cut: every row unit states its choices in F1's fields and checks them with W1's tool. F1 (here) and R3 (in P2) hold files under `src/grammar/joins/` but change no reading, only `prefer`, the `(named)` field and witnesses, so the `realize` warning `npm run brief` prints for them is expected.
- **P2 The choices on their rows.** Units: R1, R2, R3, R4, R5, R6, R7, R8. Each holds the row files of its families ([findings](#findings)) and no other unit's, so no file is shared, and each needs only P1's fields. *After the merge*: the rows listed under **No row** with another unit's row id, stated by the conductor in one commit; `npm run grammar-rows -- --render --write` alone in a commit (every `prefer` line moves a page block); *Settled in P2*: the **Choices** lines grouped by the site unit whose files hold their code site. Cut: the site units read the rows as stated and checked.
- **P3 The realizer reads the rows.** Units: E1, E2, E3, E4, E5, E6, N1. E1 to E6 split the realizer's files with none in two lists; N1 edits the reader and `src/realize/meaning.ts`, which no E unit lists. Each needs only P2's rows and F2's reader.
- **P4 The registry, the notes and the end.** Units: K1, N2. K1 edits a new realizer file and adds `export` where a function it registers lacks one; N2 the meta notes. No file is shared: N2 describes the registry from K1's item text, not its diff. *After the merge* the conductor does [the end](#the-end). This is the last phase.

### Units

**F1 Fields: positions, the realizer gap and the `(named)` mark.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [code](../../meta/realizer.md#code).
(1) `preferSlot` names a position of `body-order.ts` (`after-the-tables.md#realizer-decisions`, decision 3): its type is `BodyPosition | OpeningPosition` (an `import type` from `src/realize/body-order.ts`) or one of the places beside a host, which stay a closed list of their own, `HOST_SLOTS` (`beforeHost`, `afterHost`, `onSeam`, `afterFirstPhrase`; Open decision 1); `PREFER_SLOTS` and `PreferSlot` go. `checkFields` in `check.ts` fails a `preferSlot` that is no key of `BODY_POSITIONS` or `OPENING_POSITIONS` and no `HOST_SLOTS` value, with a case in `check.test.ts`. Reword the comment at `types.ts` 103. The three rows of [findings](#findings) take the position the realizer writes them in (`detailsBefore`, `late`, `front`), each checked with one `npm run -s realize -- view` probe of a witness, all in one call; a probe that shows another position gives the value.
(2) A realizer gap on a row (`after-the-tables.md#realizer`): `Preference.gap`, `{ kind, why }`, `kind` one of the realizer's `GapKind` values (`src/realize/realize.ts` 19, an `import type`), `why` one sentence. Then the `(named)` mark: a field on `Reads` that says a row's `-n` / `-ln` ending marks no name (Findings; the reader's exception at `read-context.ts` 518), set on the rows of `src/grammar/joins/relations.ts` whose word is a join relation. Each with its check and a case; `preferString` (`render.ts` 250) and the `reads` line print them, with `render.test.ts` cases.
Your run-state file gives the field names and every value a row unit may write for each field, for the row units' notes.
**May edit:** `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `src/grammar/joins/relations.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/hooks/discourse.ts`, `docs/plans/run-state/realizer-reads-rows/F1.md`.

**F2 The realizer's row reader.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) A new `src/realize/rows.ts`: the rows with a `prefer`, expanded (`expandFiles`, `src/grammar/expand.ts` 75), indexed by id the first time it is called and never while the module loads, as `src/parse/word-shape-rows.ts` 38 to 47 does, with a test override (`withPreferRows(rows, run)`). `preferOf(id)` returns the row's `Preference` and throws naming the id when the row has none; `preferRows()` lists them. It uses the `Preference` type as a whole and names none of its fields, so F1's field changes do not touch it. A test, `src/realize/rows.test.ts`, on the three rows of [findings](#findings) and on rows given whole. No realizer code calls it yet.
**May edit:** `src/realize/rows.ts`, `src/realize/rows.test.ts`, `docs/plans/run-state/realizer-reads-rows/F2.md`.

**D1 Proof: the realized text in `engine-diff`.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [tools](../../meta/grammar-tables.md#tools), [round trip](../../meta/realizer.md#round-trip).
(1) `npm run engine-diff` gains a kind, `realize`: for each text of the round-trip corpus (`src/round-trip/corpus.ts`) and of the variant corpus (`variantCorpus`, `src/round-trip/variants.ts`), the realized spelling and gloss, or the gap's kind and key, hashed when long as the other kinds are. It is saved, diffed, selected by `--only` and sharded as the other kinds are (`scripts/engine-diff.ts`, `scripts/lib/engine-diff-shard.ts`, `scripts/lib/engine-diff-record.ts`). Check: `--save` then `--diff` at 0 on an unchanged tree; then a one-line change to a realizer label in a scratch edit shows in `--diff` under `realize`, and is reverted. Give the save's time before and after in your run-state file.
**May edit:** `scripts/engine-diff.ts`, `scripts/lib/engine-diff-shard.ts`, `scripts/lib/engine-diff-record.ts`, `docs/plans/run-state/realizer-reads-rows/D1.md`.

**W1 The generated witnesses.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [round trip](../../meta/realizer.md#round-trip), [what a row holds](../../meta/grammar-tables.md#rows).
(1) A witness per field (`after-the-tables.md#realizer`), generated from each row with a `prefer`, in a new `src/realize/prefer-witnesses.ts`: of the row's accept witnesses (expanded rows, as `check.ts` reads them), the preferred form is the one the round trip writes back as itself; for each field the row states, a case that the preferred form trips to itself, and a case for each other accept witness that reads the same (`sameReadings`, `src/interpret/equal.ts`) that it trips to the preferred form. A row with no witness in the preferred form fails, naming the row. A test, `src/realize/prefer-witnesses.test.ts`, runs every case; `npm run round-trip -- --prefer [FILE…]` prints one line per row (its id, its fields, ok or what each failing witness wrote) and writes the full list to `tmp/logs/round-trip-prefer.txt` (via `tmpPath()`). Check it on the three rows of [findings](#findings) and give their lines in your run-state file; a row that fails is logged, not fixed.
**May edit:** `src/realize/prefer-witnesses.ts`, `src/realize/prefer-witnesses.test.ts`, `scripts/round-trip.ts`, `docs/plans/run-state/realizer-reads-rows/W1.md`.

**R1 Rows: clause and predication.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 48, 49, 50, 66, 71, 77, 79, 85, 90, 91, 100, 126, 134, 147, 153, 156, 169, 173, 174 ([findings](#findings)). The clause order itself stays in `body-order.ts` (`after-the-tables.md#realizer-decisions`): a role's row states the position its word takes, not the order.
**May edit:** `src/grammar/clause/`, `src/grammar/predication/`, `docs/plans/run-state/realizer-reads-rows/R1.md`.

**R2 Rows: hooks and relations.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 59, 60, 61, 62, 64, 65, 84, 86, 98, 99, 102, 103, 105, 117, 123, 124, 125, 133 ([findings](#findings)).
**May edit:** `src/grammar/hooks/`, `src/grammar/relations/`, `docs/plans/run-state/realizer-reads-rows/R2.md`.

**R3 Rows: joins.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 58, 80, 95, 107, 120, 145, 148, 149, 150, 161, 164, 170, 175, 176, 178 ([findings](#findings)).
**May edit:** `src/grammar/joins/`, `src/grammar/plurality.ts`, `docs/plans/run-state/realizer-reads-rows/R3.md`.

**R4 Rows: speech and spans.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 51, 52, 53, 54, 55, 89, 109, 110, 139, 140, 141, 142, 143, 165, 166, 167, 168, 177 ([findings](#findings)). Line 51 (the statement act left out) is the `implied` of the pilot's table, read today by `isStatementAct` (`src/realize/acts.ts` 139).
**May edit:** `src/grammar/speech/`, `src/grammar/spans/`, `docs/plans/run-state/realizer-reads-rows/R4.md`.

**R5 Rows: knowing, residue and the stance families.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 67, 72, 73, 74, 75, 76, 78, 81, 82, 87, 88, 106, 116, 118, 130, 154, 158, 159 ([findings](#findings)).
**May edit:** `src/grammar/knowing/`, `src/grammar/residue/`, `src/grammar/intention/`, `src/grammar/causation/`, `src/grammar/restrictors/`, `src/grammar/sakes/`, `src/grammar/feelings/`, `docs/plans/run-state/realizer-reads-rows/R5.md`.

**R6 Rows: numbers, comparatives, roles and endings.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 68, 101, 104, 108, 111, 112, 113, 128, 132, 135, 136, 137, 138, 160, 162, 171, 172 ([findings](#findings)). Line 68's condition is `prefersNumberShorthand` (`src/parse/morph-gloss-labels.ts` 643).
**May edit:** `src/grammar/numbers/`, `src/grammar/comparatives/`, `src/grammar/roles/`, `src/grammar/endings.ts`, `docs/plans/run-state/realizer-reads-rows/R6.md`.

**R7 Rows: dependents, questions and fill-ask.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 69, 70, 83, 92, 93, 94, 96, 97, 121, 122, 127, 129, 131, 146, 151, 155, 157 ([findings](#findings)).
**May edit:** `src/grammar/dependents/`, `src/grammar/questions/`, `src/grammar/fill-ask.ts`, `docs/plans/run-state/realizer-reads-rows/R7.md`.

**R8 Rows: pronouns and topic.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows), [canonical choices](../../meta/realizer.md#canonical-choices).
(1) [A row unit](#row-step) for `realizer.md` lines 56, 57, 63, 114, 115, 119, 144, 152, 163 ([findings](#findings)). The rewrite of lines 56 and 57 is `pronounLeaf` (`src/realize/terms-pronoun.ts`).
**May edit:** `src/grammar/pronouns/`, `src/grammar/topic.ts`, `docs/plans/run-state/realizer-reads-rows/R8.md`.

**E1 Sites: the body.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `claim.ts` (`bodyPieces`, `toneMarked`, `withRestMarks`, `itemOrder`), `body-front.ts`, `body-framed-early.ts` or `frames-order.ts`.
**May edit:** `src/realize/claim.ts`, `src/realize/claim.test.ts`, `src/realize/body-front.ts`, `src/realize/body-front.test.ts`, `src/realize/body-framed-early.ts`, `src/realize/body-framed-early.test.ts`, `src/realize/frames-order.ts`, `src/realize/body-pieces.test.ts`, `docs/plans/run-state/realizer-reads-rows/E1.md`.

**E2 Sites: stance and frame words.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `frames-stance.ts`, `frames-number.ts`, `frames-ability.ts`, `frames-sake.ts`, `frames-say.ts`, `frames-acts.ts`, `frames-zone.ts`, `link-carried.ts` or `grounds-offset.ts`.
**May edit:** `src/realize/frames-stance.ts`, `src/realize/frames-stance.test.ts`, `src/realize/frames-number.ts`, `src/realize/frames-number.test.ts`, `src/realize/frames-ability.ts`, `src/realize/frames-sake.ts`, `src/realize/frames-sake.test.ts`, `src/realize/frames-say.ts`, `src/realize/frames-say.test.ts`, `src/realize/frames-acts.ts`, `src/realize/frames-zone.ts`, `src/realize/link-carried.ts`, `src/realize/grounds-offset.ts`, `src/realize/grounds-offset.test.ts`, `docs/plans/run-state/realizer-reads-rows/E2.md`.

**E3 Sites: acts, replies and links.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `acts.ts` (the statement act left out, `isStatementAct` 139, used at 154), `replies.ts`, `realize.ts`, a `link-*.ts` file, `body-links.ts` or `body-grounds.ts`. `claim.ts` 267 also calls `isStatementAct`: it is E1's file, so keep the function's name and signature.
**May edit:** `src/realize/acts.ts`, `src/realize/act-and-denial.test.ts`, `src/realize/replies.ts`, `src/realize/replies.test.ts`, `src/realize/realize.ts`, `src/realize/link-polar.ts`, `src/realize/link-linker.ts`, `src/realize/link-linker.test.ts`, `src/realize/link-topic-marker.ts`, `src/realize/link-verb-shared.ts`, `src/realize/link-verb-shared.test.ts`, `src/realize/link-resume.ts`, `src/realize/link-answer.ts`, `src/realize/link-discourse.ts`, `src/realize/link-remade.ts`, `src/realize/link-stand-in.ts`, `src/realize/link-grounds.ts`, `src/realize/body-links.ts`, `src/realize/body-grounds.ts`, `docs/plans/run-state/realizer-reads-rows/E3.md`.

**E4 Sites: terms and words.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `terms.ts` or a `terms-*.ts` file, `numbers.ts`, `words.ts` or `built.ts`. `terms.ts` is at 609 lines: a unit that would take a file past 800 marks its sections with banners.
**May edit:** `src/realize/terms.ts`, `src/realize/terms-thing.ts`, `src/realize/terms-range.ts`, `src/realize/terms-list.ts`, `src/realize/terms-pronoun.ts`, `src/realize/terms-quote.ts`, `src/realize/terms-literal.ts`, `src/realize/terms-stand-in.ts`, `src/realize/terms-clause-verb.ts`, `src/realize/terms-blank.ts`, `src/realize/numbers.ts`, `src/realize/words.ts`, `src/realize/built.ts`, the tests `src/realize/terms-thing.test.ts`, `src/realize/terms-list.test.ts`, `src/realize/terms-pronoun.test.ts`, `src/realize/terms-quote.test.ts`, `src/realize/terms-literal.test.ts`, `src/realize/terms-stand-in.test.ts`, `src/realize/terms-blank.test.ts`, `src/realize/numbers-and-literals.test.ts`, `src/realize/numbers-plural.test.ts`, `docs/plans/run-state/realizer-reads-rows/E4.md`.

**E5 Sites: details.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `details.ts`, a `details-*.ts` file, `body-details.ts` or `body-frames.ts`. Where a piece's position is the choice (adverbs in `detailsBefore`, `DETAILS_BEFORE_PIECE` in `body-details.ts` 12), the detail's position comes from its row's `preferSlot`; the order of positions stays in `body-order.ts`.
**May edit:** `src/realize/details.ts`, `src/realize/details-adverb.ts`, `src/realize/details-place.ts`, `src/realize/details-range.ts`, `src/realize/details-relation.ts`, `src/realize/details-hinge.ts`, `src/realize/details-island.ts`, `src/realize/details-aside.ts`, `src/realize/details-g-span.ts`, `src/realize/details-likeness.ts`, `src/realize/body-details.ts`, `src/realize/body-frames.ts`, the tests `src/realize/details-adverb.test.ts`, `src/realize/details-place.test.ts`, `src/realize/details-range.test.ts`, `src/realize/details-relation.test.ts`, `src/realize/details-island.test.ts`, `src/realize/details-aside.test.ts`, `src/realize/details-g-span.test.ts`, `src/realize/details-likeness.test.ts`, `docs/plans/run-state/realizer-reads-rows/E5.md`.

**E6 Sites: lists, joins and hinges.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `lists.ts`, `clause-join.ts`, `frames-binder.ts`, `frames-hinge.ts`, `frames-occasion.ts`, `frames-span.ts` or `body-stand-in.ts`.
**May edit:** `src/realize/lists.ts`, `src/realize/clause-join.ts`, `src/realize/clause-join.test.ts`, `src/realize/frames-binder.ts`, `src/realize/frames-hinge.ts`, `src/realize/frames-hinge.test.ts`, `src/realize/frames-occasion.ts`, `src/realize/frames-span.ts`, `src/realize/frames-span.test.ts`, `src/realize/body-stand-in.ts`, `src/realize/body-stand-in.test.ts`, `docs/plans/run-state/realizer-reads-rows/E6.md`.

**N1 Site: the reader reads the `(named)` mark.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the classification table](../../meta/interpreter.md#classification-table), [round trip](../../meta/realizer.md#round-trip).
(1) `thing()` (`src/interpret/read-context.ts` 510 to 519) reads F1's `(named)` field from the word's row in place of its `join_relation` test at 518, through the reader's row index (`src/interpret/read-rows.ts`); the test goes. `read.ts` 193 sets `named` on `n|ln|r` with no such test: probe a join relation on that path (`npm run -s reading -- '<text>'`); where it prints `(named)`, log it under **Differences** with the probe, and do not change it. `src/realize/meaning.ts` carries `named` to the realizer and needs no change. Check: the engine checks of the digest, and `npm run round-trip -- --check`.
**May edit:** `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/read-rows.ts`, and their tests, `src/realize/meaning.ts`, `docs/plans/run-state/realizer-reads-rows/N1.md`.

**K1 The registry of realizer functions.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [functions that stay](../../meta/grammar-tables.md#functions-that-stay).
(1) `REALIZE_FNS` in a new `src/realize/realize-fns.ts`, in the shape of `PREDICATE_FNS` (`src/interpret/predicate-fns.ts` 54 to 61): each name a row's `prefer.realize` gives, tied to its function by import (a rename fails `tsc`), with a reason (`label`, `condition`, `rewrite`) and one line on why it stays code. Add `export` to a function that lacks one, and nothing else in its file. A test, `src/realize/realize-fns.test.ts`: every `prefer.realize` of the expanded rows is a key, every key is named by a row, every entry has a function and a `why`. A name no function has is reported with its row, not renamed.
**May edit:** `src/realize/realize-fns.ts`, `src/realize/realize-fns.test.ts`, and, for an `export` only, any file under `src/realize/` or `src/parse/morph-gloss-labels.ts`, `docs/plans/run-state/realizer-reads-rows/K1.md`.

**N2 The notes.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows).
(1) From the run-state files of P1 to P3 (your notes carry their headings and the **Stays** lists) and K1's item text: [realizer.md](../../meta/realizer.md): the intro of [canonical choices](../../meta/realizer.md#canonical-choices) says each choice is stated on its row's `prefer` and the realizer reads it, and names the choices that stay code; [code](../../meta/realizer.md#code) gains `rows.ts`, `REALIZE_FNS` and the witness check (`round-trip -- --prefer`). The table keeps its heading and three columns (Open decision 3). [Grammar tables](../../meta/grammar-tables.md): [what a row holds](../../meta/grammar-tables.md#rows) describes `prefer` (its four fields, `gap`) and the `(named)` field; [positions and scopes](../../meta/grammar-tables.md#positions) 159, `preferSlot` names the positions of `body-order.ts`; [functions that stay](../../meta/grammar-tables.md#functions-that-stay), `REALIZE_FNS`; [tools](../../meta/grammar-tables.md#tools), `engine-diff`'s `realize` kind; [what a batch changes](../../meta/grammar-tables.md#batch-scope) 260, the realizer's rows are no longer out of a batch.
**May edit:** `docs/meta/realizer.md`, `docs/meta/grammar-tables.md`, `docs/plans/run-state/realizer-reads-rows/N2.md`.

### Rule digest

> **The batch.** This plan moves the realizer's canonical choices onto the grammar rows and has the realizer read them, with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the realizer does today. Where a page and the realizer differ, the row follows the realizer, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line (`npm run -s realize -- view '<text>'`) and what printed. Nothing is settled here.
>
> - A row unit never edits an engine, and a site unit never edits a row (a comment line is not a row). A row that gives another result than the code stops that choice: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - No check is dropped, and no test is loosened to pass: a test that fails for a reason other than your change is reported.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Only F1 adds a field to `src/grammar/types.ts`. Never pick a status; statuses do not change in this plan.
> - A choice no field holds stays code. List it under **Fields**: the choice, its row, and the field it would need. Stating half a choice is not stating it.
> - The clause order stays in `src/realize/body-order.ts` (`STATEMENT_ORDER`, `VERB_FIRST_ORDER`, `OPENING_ORDER`); nobody edits it.
> - Build and check one choice before reading for the next. Your notes carry the run-state lines your item needs; do not survey code they already map. Batch your `realize -- view` probes, one call per set.
> - Row items: `npm run -s round-trip -- --prefer FILE` at 0 failures, `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, then `npm run verify -- --changed`. Stale `grammar-rows` blocks on the pages your rows cite are refreshed after the merge; look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine, field and script items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0, the `realize` kind among them once D1 has landed), `npm run sweep -- --diff` (unchanged), `npm run round-trip -- --check` and `npm run round-trip -- --variants --check`, each in the foreground. Never end your turn while a call of yours runs in the background; a call that passes its timeout is run again in the foreground or reported as not finished. A unit that edits notes only runs `verify -- --changed` alone.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write` or `realizer-tables -- --write`, and never lower a ratchet: the conductor regenerates after the merge.
> - Make a scripted edit from a script file under `tmp/scratch/`, never a heredoc. A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)).
> - Your run-state file is `docs/plans/run-state/realizer-reads-rows/<unit-id>.md`: what you changed, then the lists your step names, each with its count.
> - Report in at most 15 lines: done, files touched, `engine-diff`, `sweep` and round-trip results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for F1), `src/grammar/render-reserved.ts`, `src/grammar/registry.ts`, `src/grammar/agent-rulings.tsv`, every `*.generated.ts`, `src/realize/body-order.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchets under `src/round-trip/`, the golden programs under `src/interpret/fixtures/`, `AGENTS.md`, `.claude/`, `docs/meta/` (but for N2), every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its step and items name.
- **Phase**, after the merge, the conductor's edits and then the regenerations (`npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run page-readers -- --write`, `npm run realizer-tables -- --write`, each alone in a commit and only where it changes a file): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0; `npm run engine-diff -- --diff --save` at 0 (from P2 on, with the `realize` kind); `npm run sweep -- --diff` unchanged; `npm run round-trip -- --check` and `--variants --check`; from P2 on, `npm run -s round-trip -- --prefer` at 0 failures. Then one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one run of the suite. P4's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end
<a id="the-end"></a>

In P4, after K1 and N2 merge:

1. The census: `grep -rc 'prefer:' src/grammar` by file, `npm run -s round-trip -- --prefer` (rows and failures), the **Stays**, **Fields** and **No row** lists of every run-state file.
2. The rulings idea `realizer-reads-rows-rulings.md` under `docs/backlog/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, each with its reproduction line; none is settled. With none logged, the idea says so in one paragraph. Its **Related** line names `grammar-tables-leftovers.md`, and the choices that stay code and the rows with no choice go into that idea's lists.
3. `docs/meta/grammar-tables.md` *Sizing*: one sentence with this plan's costs per kind of unit (`npm run token-report -- --agent <ID>`).
4. The plan lands ([consolidate](../../meta/procedures/conducting.md#consolidate)): the epic's Status line gains *Part 3: plan `realizer-reads-rows.md` landed* with the date, and its unreviewed ledger lines; this is the epic's last part, so the epic is done once this story is ([definition of done](../../meta/procedures/planning.md#definition-of-done)). The plan and its run-state folder are deleted.

### Commits

- One commit for each unit after its scoped check: `realizer-reads-rows <unit-id>: <what>`.
- Before the units of any phase, in one commit: the conductor's notes and the run-state setup.
- After the P1 merge: the `prefer.gap` skip in `prefer-witnesses.ts` alone. After the P2 merge: the **No row** rows the conductor states, in one.
- Each of `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write` and `realizer-tables -- --write` alone, in any phase where it changes a file ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- In P4: steps 2 and 3 of the end in one; the landing in one: `realizer-reads-rows: end`.

## Open decisions

Of the conductor's classes; the epic is audited, so each is settled by its recommendation unless a phase finds against it, and logged per [open decisions](../../meta/procedures/conducting.md#open-decisions).

1. **The places beside a host.** `preferSlot` names a position of `body-order.ts` (decision 3), but four of today's `PREFER_SLOTS` (`beforeHost`, `afterHost`, `onSeam`, `afterFirstPhrase`) place a word beside another word, inside a unit, where no body position reaches. Options: (a) keep them as a closed list of their own, `HOST_SLOTS`, which `preferSlot` also takes; (b) a second field for a place beside a host; (c) leave such choices in code. **Recommendation:** (a), **medium** confidence: one field, the decided positions for the body, and a short list for the rest; F1 lays it.
2. **The label choices.** 38 choices write a part as a label, with no second form of the same meaning; the pilot's survey (`m4-matcher-realizer.md` 209) puts them with the inventories' gloss columns, not `prefer`. The epic states every choice on its row. Options: (a) `prefer.realize` names the function that writes the label, as for a condition or a rewrite; (b) leave them off the rows. **Recommendation:** (a), **medium** confidence: it states each choice on its row as the epic asks, with no new field; moving labels into the gloss columns stays with `grammar-tables-leftovers.md`.
3. **The canonical choices table.** Options: (a) it stays as it is, the index of choices with their keys and anchors, its intro saying the rows state them; (b) generate it from the rows. **Recommendation:** (a), **high** confidence: `page-readers.ts` reads its Anchor column for 57 pages' read-by blocks, and generating it is not in the epic.
4. **A choice whose anchor no row cites** (fourteen anchors, [findings](#findings)). Options: (a) the row of the choice's key's class in the same family carries it; with none, it is listed under **No row**, stays code and goes into the rulings idea; (b) add a row for it. **Recommendation:** (a), **high** confidence: a new row is a new construction id, which a batch does not add.
