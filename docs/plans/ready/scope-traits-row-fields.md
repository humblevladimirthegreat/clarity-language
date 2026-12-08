# Scope traits: traits on the rows, the row check, the badge trial

**Status:** READY, 2026-12-08, planned by the run queue. Phase 1 done 2026-12-08 (T1, M1): `src/grammar/traits.ts` (`TRAIT_REACHES` … `TRAIT_DOUBLINGS`, the `TraitReach` … `TraitDoubling` unions, `Traits`, `effectiveTraits`), the optional `traits` field on `FamilyRow` and `MemberRow`, the agreement test `src/grammar/traits.test.ts`, the notes in `docs/meta/grammar-tables.md` (*What a row holds*, *Changing a family with rows*) and `docs/meta/interpreter.md#trait-agreement`; engine-diff 0. Next: phase 2. Settled 2026-12-08 (autonomous): a member row states only the keys where it differs, and the test checks each member's effective traits; `traits.ts` joins the code files `src/lint/grammar-literals.ts` exempts (`EXEMPT`), since the plan puts a function there.

**Epic:** `scope-traits.md` (the row-fields part, story `scope-traits-row-fields.md`: `traits` on `FamilyRow` and `MemberRow`, filled on every family row with the member overrides, the agreement test, the row check, the plain-words badge renderer trialed on three headings, and the field documented in `docs/meta/grammar-tables.md` and `docs/meta/interpreter.md`). The badge rollout is the epic's story `scope-traits-badges`; deriving the box and carry tables from the traits is `trait-tables.md`.

**Related:** [grammar-tables.md](../../meta/grammar-tables.md), [interpreter.md § family profiles](../../meta/interpreter.md#family-profiles), [clause § which covers which](../../grammar/beginner/clause.md#which-covers-which), [word-reach](../../grammar/intermediate/word-reach.md), `src/grammar/types.ts`, `src/grammar/render.ts`, `src/grammar/check.ts`, `src/parse/scope-rows.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Three phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 adds the trait vocabulary, the optional `traits` field and the agreement test, and documents the field. Phase 2 states the traits on all 21 family rows and the member overrides. Phase 3 adds the row check that refuses a family row with no traits, and the badge renderer with its trial on three headings. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The order is forced: the row files cannot name `traits` before the type has it (`tsc` refuses an unknown property on a `FamilyRow` literal), and the check cannot refuse a row with no traits before every row has them.

### Fixed for every unit

- **The field** (`scope-traits.md#row-fields`). `FamilyRow.traits?: Traits` and `MemberRow.traits?: Partial<Traits>`, where `Traits` is `{ reach, order, layer, owner, carry?, doubling? }`. A member's traits override its family's, key by key: the **effective traits** of a member are `{ ...family.traits, ...member.traits }`. The field stays optional in the type; phase 3's row check makes it required on a family row. A member row states only the keys where it differs from its family.
- **The values** are the epic's (`scope-traits.md#the-traits`), as TypeScript string unions in `src/grammar/traits.ts`: reach `word`, `operand`, `span`, `clause`, `onward`, `sentence`, `talk`; order `text`, `covers`, `free`, `none`; layer `act`, `remark`, `ground`, `claim`; owner `speaker`, `view`; carry `frame`, `thread`, `pointer`, `address`; doubling `intensify`, `nest`, `free`. Box is not a row field. No existing type (`Seat`, `FamilyOrder`, `FrameReach`, `Reach`, `SCOPES`) is renamed or removed; unifying them is `trait-tables.md`'s work.
- **Stated, not used.** Nothing in the engine reads `traits` in this plan. `npm run engine-diff -- --diff` must show no difference after every phase. The machine `family …` lines of the generated `grammar-rows` blocks (`familyLines`, `src/grammar/render.ts` 397–412) stay as they are, so no page's row block changes.

### Agreement rules

The epic's checks (`scope-traits.md#row-fields`), made exact. The test in `src/grammar/traits.test.ts` holds every family row and every member row that has traits to them (a member by its effective traits):

1. reach `sentence` ⇔ the family's `seat` is `edge`.
2. order `none` ⇔ the family has `operand`, or none of its `forms` has `reach: "clause"`. Otherwise the family's `order` maps: `text` → `text`, `covers` → `covers`, `commutes` → `free`.
3. owner `speaker` ⇔ `seat: edge` or the family sets `escapes.holder`. A member whose `escapes` list is not empty has owner `speaker`.
4. layer `remark` ⇔ the family sets `remark`.
5. layer `ground` ⇔ the row is carried: the family has `carries` with no `members` list, or the member is named in its family's `carries.members`. The same rows, and only they, have carry `frame`.
6. `asks: true` ⇒ layer `ground`.

### Values table

From the audit `traits-scope.md` §2a (an idea file under `docs/backlog/ideas/grammar-simplification/`), checked against the rows on 2026-12-08. A row's file and line are where its `family:` key sits today.

| Family (file:line) | reach | order | layer | owner | carry | doubling | Member overrides |
|---|---|---|---|---|---|---|---|
| force (`speech/frames.ts`:12) | sentence | text | act | speaker | thread | intensify | none |
| call (`speech/frames.ts`:51) | sentence | free | act | speaker | address | free | — |
| stance (`knowing/core.ts`:214) | clause | text | claim | view | — | nest | channel: layer ground, carry frame |
| holder (`knowing/holder.ts`:249) | clause | covers | ground | view | frame | — | — |
| say (`knowing/say.ts`:165) | clause | text | claim | view | — | — | — |
| binder (`joins/universals.ts`:241) | onward | text | claim | view | — | nest | — |
| polarity (`joins/verbs.ts`:452) | clause | text | claim | view | — | — | — |
| residue (`residue/core.ts`:102) | clause | text | claim | view | — | — | none |
| notional (`residue/core.ts`:142) | clause | text | ground | view | frame | — | — |
| contrary (`residue/contrary.ts`:137) | operand | none | remark | view | — | — | — |
| mirative (`residue/contrary.ts`:163) | clause | text | remark | view | — | free | — |
| phase (`residue/phase.ts`:8) | clause | text | claim | view | — | — | none |
| hinge (`hinge.ts`:8) | clause | text | claim | view | — | — | none |
| intention (`intention/core.ts`:9) | clause | text | claim | view | — | nest | none |
| ability (`intention/ability.ts`:9) | clause | text | claim | view | — | — | — |
| attitude (`feelings/more.ts`:9) | clause | text | remark | speaker | — | free | none |
| sake (`sakes/core.ts`:9) | clause | text | remark | view | — | free | feeling: owner speaker |
| bar (`sakes/bars.ts`:201) | operand | none | claim | view | — | — | — |
| occasion (`restrictors/core.ts`:11) | clause | text | claim | view | — | — | — |
| quote (`spans/core.ts`:277) | span | none | claim | view | — | — | — |
| unknown (`spans/core.ts`:290) | span | none | claim | view | — | — | — |

Files are under `src/grammar/`. *none* means the family has member rows and none overrides; *—* means no member rows (or, in the carry and doubling columns, the key is left out). The quote and unknown values are [Open decisions](#open-decisions) 1. Where a row's data contradicts this table under the agreement rules, today's row fields win, and the unit reports the cell. T1's probe (the table applied to the rows in memory) found every cell, both member overrides included, agreeing with rules 1–6. The test reads rule 3 for a member as: owner `speaker` exactly when the family's seat is `edge`, the family sets `escapes.holder`, or the member's `escapes` list is not empty; and rule 5 counts a row with no `carry` as not carry `frame`.

### Phases

- **Phase 2, the traits on every family row.** Units: F1, F2, F3. Then the steps in [after each merge](#after-each-merge).
  - Ownership: each unit holds the row files of its families in the [values table](#values-table); no file is on two lists.
  - Each fills its own rows from the table and runs T1's test, which checks only rows that state traits, so none needs another's output.
  - The phase ends here because the row check refuses a family row with no traits, and the badge renders from the filled rows.
- **Phase 3, the row check and the badge trial.** Units: C1, B1. Tail: S1.
  - Ownership: C1 holds `src/grammar/check.ts`, `src/grammar/check.test.ts` and `docs/meta/interpreter.md`; B1 holds the badge code, `docs/meta/grammar-tables.md` and the three trial pages. They share no file.
  - C1's check and B1's renderer both read the filled rows of phase 2 and nothing of each other's.
  - S1 is the style tail: a review of the three trial badges' wording, which B1 renders from a label table.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs (paused). No unit edits `src/realize/`, `src/interpret/read*.ts`, `translate*.ts` or `src/grammar/joins/` beyond the two row files F1 fills (a new field the realizer is never handed), and no unit adds a doc example, so no round-trip check is needed.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts`, and every generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`), except the badge regions B1 adds.

**F1 Traits on the knowing and joins families** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/grammar-tables.md` (*Changing a family with rows*).
(1) State `traits` on the families stance, holder, say, binder and polarity, and the channel member's override, from the [values table](#values-table), right after each row's `order` key (the member's after its `member` key). Run `npm test -- src/grammar/traits.test.ts`; a cell that fails a rule is set to what today's fields give, and reported with the rule. The `realize` warning `npm run brief` gives this unit does not apply: `traits` reaches no reader or realizer, so no round-trip check is needed.
Then `npm run grammar-rows -- --check` and `npm run verify -- --changed`.
**May edit:** `src/grammar/knowing/core.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/knowing/say.ts`, `src/grammar/joins/universals.ts`, `src/grammar/joins/verbs.ts`.

**F2 Traits on the residue, hinge and intention families** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/grammar-tables.md` (*Changing a family with rows*).
(1) State `traits` on the families residue, notional, contrary, mirative, phase, hinge, intention and ability from the [values table](#values-table), right after each row's `order` key. Their members (former, the two phase members, the five hinge members, aim) take no override. Run `npm test -- src/grammar/traits.test.ts`; a cell that fails a rule is set to what today's fields give, and reported with the rule.
Then `npm run grammar-rows -- --check` and `npm run verify -- --changed`.
**May edit:** `src/grammar/residue/core.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/residue/phase.ts`, `src/grammar/hinge.ts`, `src/grammar/intention/core.ts`, `src/grammar/intention/ability.ts`.

**F3 Traits on the speech, spans, feelings, sakes and restrictor families** (phase 2).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/grammar-tables.md` (*Changing a family with rows*).
(1) State `traits` on the families force, call, quote, unknown, attitude, sake, bar and occasion, and the sake feeling member's override, from the [values table](#values-table), right after each row's `order` key (the member's after its `id`). The force members (repeat, greeting) and the attitude member (speaker-attitude) take no override. Run `npm test -- src/grammar/traits.test.ts`; a cell that fails a rule is set to what today's fields give, and reported with the rule. For quote and unknown, apply [Open decisions](#open-decisions) 1.
Then `npm run grammar-rows -- --check` and `npm run verify -- --changed`.
**May edit:** `src/grammar/speech/frames.ts`, `src/grammar/spans/core.ts`, `src/grammar/feelings/more.ts`, `src/grammar/sakes/core.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/restrictors/core.ts`.

**C1 The row check: a family row states its traits** (phase 3).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/grammar-tables.md` (*Tools*, *Changing a family with rows*).
(1) In `src/grammar/check.ts`, add `checkFamilyTraits(f, add)` beside `checkBoundaryCells` (567) and call it from the family loop at line 139: a family row with no `traits`, or with one of `reach`, `order`, `layer`, `owner` missing, is a finding of kind `"field"` on row `family ${f.family}`, whose message names the glossary (`clause.md#which-covers-which`) and `src/grammar/traits.ts`. In `src/grammar/check.test.ts`, add a test in *grammar row fields* (461) modeled on 358–369: a real family row with its `traits` removed gives that one finding, and the real files give none. Do not make the type's field required.
(2) In `docs/meta/interpreter.md` § *Family profiles*, add one sentence after the agreement paragraph M1 wrote: `grammar-rows -- --check` refuses a family row with no traits.
Run `npm run grammar-rows -- --check`, `npm test -- src/grammar/check.test.ts` and `npm run verify -- --changed`.
**May edit:** `src/grammar/check.ts`, `src/grammar/check.test.ts`, `docs/meta/interpreter.md`.

**B1 The plain-words badge, trialed on three headings** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/grammar-tables.md` (*Tools*); `docs/meta/grammar-docs.md` (*Marking Ageben*, *Read-by blocks*); `docs/meta/code-layout.md` (*Limits*).
(1) The design is `scope-traits.md#badges`. Write the renderer in a new `src/grammar/trait-badge.ts` (`render.ts` is at 508 lines): from a row's effective traits, one visible Markdown line of plain words, for example under *Contrary to a stance*: *Reach: the word after it · Order: none · Yours, outside a question*. A label table gives each value its plain words and its definition: `clause.md#which-covers-which` for every value but carry *frame* and doubling *intensify*, which only `word-reach.md` defines (`#past-the-period`, `#doubling`). A value links to its definition only when the definition's page is not later than the badge's page in the reading order (`lessonPages()` from `docs/grammar/.vitepress/lib/reading-order.ts`, the order `scripts/lint-forward-links.ts` 13–38 uses); otherwise it is plain words with no link. Links are bare page names (`clause.md#…`), never band paths. Never put a value in a code span: the build parses code spans as Ageben. Place the badge as a generated region of its own: a start comment, the badge line, an end comment, after the heading's agent summary and its `grammar-rows` block (`placeBlocks`, `src/grammar/render.ts` 483–508, skips only anchor and summary lines, so the region goes after the block). Extend `npm run grammar-rows -- --render` (`scripts/grammar-rows.ts`, `runRender` 284–322) to strip, place, write and check the regions as it does the row blocks, so a stale badge fails the build's `--render --check` (`scripts/build.mjs`:151). Which headings get a badge is a trial list of three anchors in `trait-badge.ts`, each with the row it renders: the contrary family at `contrary-to.md#contrary-to-stance`, the stance family's channel member at `evidentiality.md#evidence-clause`, the binder family at `joins.md#everything-ua` (a Beginner page). The rollout story widens the list. Add tests in a new `src/grammar/trait-badge.test.ts`: the three badges' text, and that a value defined later than its page gets no link.
(2) Run `npm run grammar-rows -- --render --write docs/grammar/intermediate/contrary-to.md docs/grammar/intermediate/evidentiality.md docs/grammar/beginner/joins.md`; nothing but the three badge regions may change on the pages (`git diff --stat`). Then `npm run -s lint:forward-links` (with `--from PAGE#ID --to PAGE#ID` for one link), `npm run -s lint:prose`, and `npm run page-readers -- --write` if it reports the new file. The scripts change does not need `scripts/lint-forward-links.ts`, which already checks links outside code spans and comments; edit it only if a badge link is not checked. Add a paragraph on the badge to `docs/meta/grammar-tables.md` § *Tools*: what renders it, where the region sits, the stage rule for links, and that only the trial list's headings carry one.
`trait-badge.ts` holds code directly under `src/grammar/`, so add it to `EXEMPT` and the header comment in `src/lint/grammar-literals.ts`, and to the exempt-file list in `src/grammar/types.ts`'s header comment (no other edit to `types.ts`), as phase 1 did for `traits.ts`.
Run `npm test -- src/grammar/trait-badge.test.ts src/grammar/render.test.ts` and `npm run verify -- --changed`.
**May edit:** `src/grammar/trait-badge.ts`, `src/grammar/trait-badge.test.ts`, `src/lint/grammar-literals.ts`, `src/grammar/types.ts`, `src/grammar/render.ts`, `src/grammar/render.test.ts`, `scripts/grammar-rows.ts`, `scripts/lint-forward-links.ts`, `scripts/page-readers.ts`, `src/lint/section-rules.ts`, `docs/meta/grammar-tables.md`, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/beginner/joins.md`.

**S1 Style review of the trial badges** (phase 3, tail).
Agent `style-editor`, `model: fable`, effort `high`. Procedure: `docs/meta/doc-style.md` (*Tone*, *What the build checks*).
(1) Review the three badge lines B1 rendered, on `contrary-to.md#contrary-to-stance`, `evidentiality.md#evidence-clause` and `joins.md#everything-ua`, as a learner reads them under their headings: plain words, no jargon the page has not taught, the same wording for the same value on each page. Fix wording only in the label strings of `src/grammar/trait-badge.ts` and the expected text in `src/grammar/trait-badge.test.ts`, never in the pages by hand, then rerun the render write of B1's item (2) on the three pages and `npm test -- src/grammar/trait-badge.test.ts`.
**May edit:** `src/grammar/trait-badge.ts`, `src/grammar/trait-badge.test.ts`, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/beginner/joins.md`.

### After each merge

Each item is a fenced commit of its own ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).

1. `npm run grammar-rows -- --render --write` on the pages it reports stale, expected to change nothing (no row block shows `traits`), and in phase 3 nothing but the three badge regions.
2. `npm run test-doc-reads -- --write` for each new or edited test file that reads a doc.
3. `npm run engine-diff -- --diff` against the record saved at the plan's start. It must show no difference; any difference is a stop.
4. `npm run grammar-rows -- --check`.
5. The full verify.

### Rule digest (pasted into every brief)

> - The design is the epic's: the field (`scope-traits.md#row-fields`), the traits and values (`scope-traits.md#the-traits`), the badge (`scope-traits.md#badges`). The field, its values, the agreement rules and the values table are fixed in the plan's opening list; never rename or remove `Seat`, `FamilyOrder`, `FrameReach`, `Reach` or `SCOPES`.
> - Nothing reads `traits` in this plan: no engine change, no change to the machine `family …` lines of the row blocks. A unit that changes `src/` beyond its **May edit** files stops and reports.
> - Where a row's data contradicts the values table under the agreement rules, today's row field wins; report the cell and the rule.
> - Never edit inside a generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`) by hand. The badge regions come only from `npm run grammar-rows -- --render --write`.
> - Show only the current language. Stage pages never link forward (`npm run -s lint:forward-links`, `--from PAGE#ID --to PAGE#ID` for one link). Never put a trait value in a code span: the build parses code spans as Ageben.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline.
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for a test you wrote or changed; never the full verify, `npm run build` or `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A stale generated block on a page you did not edit is expected; report it.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **table cells changed** (fill units: each with its rule), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts` and every generated block but the badge regions B1 adds.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline`; then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, before its commit, and the tests its items name. Fill units, C1 and B1 also run `npm run grammar-rows -- --check`.
- **After each phase's merge:** the steps in [after each merge](#after-each-merge).
- **The story's Definition of Done:**
  - Every family row states its traits and `src/grammar/traits.test.ts` passes (phase 2).
  - `npm run grammar-rows -- --check` passes, with C1's check refusing a family row with no traits (phase 3).
  - `npm run engine-diff -- --diff` shows no difference (each phase).
  - The three trial badges render in the build: phase 3's full verify runs it.
  - Every unit's `npm run verify -- --changed` passes.
  - Phase 3's full verify passes against an empty baseline. That is the final check and stands for a clean `npm run build`, which does not run again after it.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit or tail that changes nothing makes no commit. B1's code and its page rewrite are two commits (the rewrite fenced), as are S1's label change and its rewrite.

- **Phase 2:** about four: F1, F2, F3, the consolidation.
- **Phase 3:** about seven: C1, B1's code, B1's page rewrite, S1's labels, S1's rewrite, the consolidation, and the epic's Status line (*plan `scope-traits-row-fields.md` landed <date>*).

Messages start `scope-traits-row-fields T1:` and so on (`scope-traits-row-fields phase 1:` for a consolidation), then the co-author line.

## Open decisions

1. **Traits for quote and unknown.**
   - The audit gives quote reach *span*, order *none*, and no layer or owner (*its speaker*), and gives unknown no values, but the epic makes layer and owner required.
   - **Recommendation:** both get reach *span* (their forms are `nested`, which the audit maps to *span*), order *none* (no `clause` form), layer *claim* (a quote is what the clause says was said), owner *view* (the words belong to whoever the clause reports, not always to you).
   - Class: autonomous.
