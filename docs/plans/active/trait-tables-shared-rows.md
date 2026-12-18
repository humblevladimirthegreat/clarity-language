# trait-tables-shared-rows: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (one anaphor table keyed by kind, expanding into each family's own file): C1 (the table and its expansion), C2 (the rows folded), C3 (the checks), open.
- D2 (one offset-sign trait): C1, C2, C3, open.
- D3 (one shared-item-after-a-list-join rule keyed by series): C1, C2, C3, open.
- D4 (the hand-written `overlay.<sense>.<letter>` rows folded into set rows where every member's summary, reader, cite and witnesses move without loss): C1 (the `members` field, and the source writers that find a member), C2 (the rows folded), C3, open.
- D5 (`grammar-tables.md` *What a row holds* describes the shared tables): C4, open.
- D6 (`engine-diff -- --diff` shows no difference against the start record): the phase's end, open.
- D7 (`grammar-rows -- --check` passes): C3 and the phase's end, open.
- D8 (`unassigned-rows -- --check` passes): C2 and the phase's end, open.
- D9 (the `expandRows` snapshot test, `src/grammar/expand-rows.test.ts`, passes): C1, C2, open.
- D10 (`verify -- --changed` passes): each cluster, open.
- D11 (`npm run build` is clean): the phase's end, open.

- C1 (D1, D2, D3, D4, D9, D10): landable (the new fields unused until C2).
- C2 (D1, D2, D3, D4, D8, D9, D10): landable (each leaf's files fold to the same rows).
- C3 (D1, D2, D3, D4, D7, D10): landable.
- C4 (D5, D6, D11): landable.

Forecast: C1 about 35k, C3 about 20k, C4 about 10k in the owner's context; C2 as three leaves of about 80k, 96k and 80k (`outline --cluster` over the row ranges below), each in its own context; one working phase plus the close; the story's size 2 stands. No resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

- **C1** (D1, D2, D3, D4, D9, D10), the fields and their expansion: `src/grammar/types.ts` (`BIND_KINDS` 249-262, `PairPartner` / `except` / `amount` 370-390, `RegistryEntry` and `ConstructionRow` 620-740), `src/grammar/expand.ts` (`writeTraitRows` 61-125, `hasTrait`), a new `src/grammar/anaphors.ts` (the `ANAPHORS` table), `src/grammar/expand.test.ts`, `src/grammar/mark-teaching.ts`, `src/grammar/add-verdicts.ts` and their tests (a row literal found as a member entry of a `members` object, by the member row's id).
- **C3** (D1, D2, D3, D4, D7, D10), the checks, taken before C2 so the leaves' scoped checks run them: `src/grammar/check.ts` (`checkTraitRows` 302-331), `src/grammar/check.test.ts`.
- **C2** (D1, D2, D3, D4, D8, D9, D10), the rows folded, three leaves on disjoint files, after C1 and C3:
  - **L1** relations, topic, plurality, joins, comparatives: `src/grammar/relations/as-of.ts:71-313`, `src/grammar/relations/as-of.ts:375-427`, `src/grammar/relations/as-of.ts:472-513`, `src/grammar/relations/core.ts:10-57`, `src/grammar/relations/core.ts:165-296`, `src/grammar/relations/of-and-locative.ts:11-173`, `src/grammar/relations/same-role.ts:107-206`, `src/grammar/topic.ts:9-153`, `src/grammar/topic.ts:181-200`, `src/grammar/plurality.ts:70-87`, `src/grammar/plurality.ts:253-290`, `src/grammar/joins/structure.ts:230-347`, `src/grammar/joins/universals.ts:10-43`, `src/grammar/comparatives/arity.ts:47-77`.
  - **L2** hinges, causation, residue: `src/grammar/dependents/hinges.ts:15-372`, `src/grammar/causation/because.ts:14-41`, `src/grammar/causation/because.ts:86-264`, `src/grammar/causation/core.ts:13-267`, `src/grammar/residue/phase.ts:53-265`, `src/grammar/residue/core.ts:10-164`, `src/grammar/spans/words.ts:16-67`.
  - **L3** pronouns, knowing, intention, hooks, numbers, roles: `src/grammar/pronouns/resume.ts:35-232`, `src/grammar/pronouns/pointers.ts:38-55`, `src/grammar/pronouns/pointers.ts:303-344`, `src/grammar/pronouns/tags.ts:126-207`, `src/grammar/hooks/joined.ts:580-628`, `src/grammar/numbers/markers.ts:130-169`, `src/grammar/roles/core.ts:183-206`, `src/grammar/knowing/core.ts:111-202`, `src/grammar/intention/core.ts:198-259`, `src/grammar/intention/ability.ts:135-197`.
- **C4** (D5, D6, D11), docs and the close: `docs/meta/grammar-tables.md` (*What a row holds*, 7-56).

## Open files

none yet.

## Facts

**Recount** (2026-12-18, `expandRows` over `GRAMMAR_FILES`; the audit's counts have moved):

- *Anaphor rows* (17, not 21): bound `resolve.content.bound`, `resolve.number.bound`, `resolve.role.bound` (`pronouns/resume.ts`), `resolve.tag.bound` (`pronouns/tags.ts`), `resolve.topic.bound` (`topic.ts`), `resolve.landmark.bound` (`hooks/joined.ts`), `resolve.asOf.bound` (`relations/as-of.ts`), each shape `reach`, `dependsOn: "antecedent"`, `reads.class: "link"`, `reads.classKey: "anaphor:<kind>"`; `resolve.pointer.bound` (`pronouns/pointers.ts`) and `resolve.group.bound` (`plurality.ts`) are shape `word` with no `dependsOn`. Open unbound: `resolve.content.unbound` (`pronouns/resume.ts`), `resolve.role.unbound` (`roles/core.ts`), `dependsOn: "none"`, classKey `anaphor:<kind>`. Rejected unbound, `rejection` = id, `bind: { kind, state: "unbound" }`: `numberResumeUnbound` (`numbers/markers.ts`), `asOfResumeUnbound` (`relations/as-of.ts`), `topicUnbound` (`topic.ts`), all shape `predicate`, no `dependsOn`; `pointerUnbound` (`pronouns/pointers.ts`, `predicate`) and `tagUnbound` (`pronouns/tags.ts`, `reach`) also state `dependsOn: "antecedent"`. `hookedJoinUnbound` (`hooks/joined.ts`) is a rejection with no `bind`. `resolve.tag.each` (`dependsOn: "fence"`) and the `resolve.carry.*` / `resolve.supposition` rows are no anaphor kind's.
- *Offset sign*: `channelOffsetSign` (sign `+`), `channelOffsetSign.live` (`+`, `-`), `channelOffsetSign.plan` (`-`) (`knowing/core.ts`) and `asOfOffset` (`+`, `-`; `relations/as-of.ts`) each state `partner.slot` and `partner.amount` both `{ family: ["number"], body: { sign } }`; `intentionHost` (`intention/core.ts`) states two `except` entries whose `partner` and `amount` are both `{ family: ["number"] }`. `standInHostUndo` (`dependents/stand-in-vowels.ts`) has a `/b/` stand-in partner, no number and no amount: it does not fold (decision 2).
- *Shared item after a list join*: `shared.distribute` (series `parser.JOIN_SERIES`, root `a`), `shared.scale` (`parser.SCALE_SERIES`), `shared.equative` (`parser.JOIN_SERIES`, root `oe`), `shared.ordinary` (`parser.JOIN_SERIES`) (`joins/structure.ts`), `shared.kind` (`parser.KIND_SERIES`; `joins/universals.ts`), `shared.collective` (`parser.JOIN_SERIES`, root `a`; `plurality.ts`), `rankJoinNumberManner` (`parser.RANK_SERIES`; `comparatives/arity.ts`): each shape `partner`, `partner: { side: "before", need: "required", adjacent: true, slot: { set, root? } }`, `at: ["afterListJoin"]`; host `slots`, `predicate`, `rejection` and the rest stay on each row.
- *Overlay rows*: 122 hand-written `overlay.*` rows (not set rows) in 25 files, beside 22 `eachMember` set rows. Candidate groups (two or more rows of one file, one set, one letter, the same fields bar the per-member ones), from the preflight's grouping: `residue/phase.ts` `overlay.phasal` at `h` (avel aver awul awum awur uvul uvum uvur; avem has `solve`) and at `th` (elol elom elor); `dependents/hinges.ts` `overlay.clauseHinge` at `th` (ahum ezem), `h` (arum uvahum abam alam), `g` (erom arum uvahum abam; ezem ovam); `causation/because.ts` `overlay.clauseHinge` at `g` (ahum ewum ohel ebel oval) and `th` (ohel ebel oval ahul ahur); `causation/core.ts` at `th` (ebem ewum); `relations/as-of.ts` `overlay.clauseHinge` at `h` (enam unom; enar unor), `w` (enam enar unom unor), `th` (enam enar unom unor), `g` (enar unom unor); `relations/same-role.ts` the `.cite` rows over `overlay.clauseHinge` (abam abal alam alal erom erol, with `idKey`); `relations/of-and-locative.ts` `overlay.ofRelation` at `h` (adam ulom aham uvam); `relations/core.ts` `overlay.likeness` at `g` (ewem ewel). Each group is a candidate only: it folds where the values agree, and the golden says so.

**The fields** (decision 1), each written out by `writeTraitRows` (`expand.ts`), so `GRAMMAR_FILES` holds today's rows and `GRAMMAR_SOURCES` the rows as written; a row with the field states none of the fields it writes, and `writeTraitRows` throws when it does:

- `anaphor: { kind: AnaphorKind; side: "bound" | "unbound" }` on a construction row, with `ANAPHORS` (`src/grammar/anaphors.ts`, keyed by `AnaphorKind`) stating per kind what its rows share: the bound row's `dependsOn` and classKey, and its unbound behaviour (`open`: a `resolve.<kind>.unbound` row, `dependsOn: "none"`; `rejected`: the row's id is its `rejection`, `bind: { kind, state: "unbound" }`; or no unbound row). C1 fixes the entry's field names; a field the table cannot give for every row of its kind stays written on the row that has it (`pointerUnbound`'s and `tagUnbound`'s `dependsOn`).
- `offsetSign` on a `partner` (and on an `except` entry): writes `slot` (or the entry's `partner`) and `amount`, both `{ family: ["number"] }` plus `body: { sign }` when signs are named.
- `sharedAfter: { series: SetName; root?: string }` on a row: writes `partner` (`side: "before"`, `need: "required"`, `adjacent: true`, `slot: { set: series, root }`) and `at: ["afterListJoin"]`.
- `members: Record<string, MemberFields>` on a row with a `memberId` template and no `eachMember`: writes one row per key, in key order, in the row's place, the key filling the root of the row's first slot that names a set and no root (as `expandRows` takes it), `{member}` filled in `memberId`, `idKey` and the witnesses. A member's own fields are `summary`, `reader`, `taughtAt`, `cite`, `accept`, `reject`, `same`, `differ`, `noTeaching`: a list field is the row's (filled) then the member's, any other replaces the row's. Every other field is the row's. The members need not be the whole set.
- `mark-teaching.ts` and `add-verdicts.ts` find a member row's literal as the entry of its key in a `members` object whose row's `memberId` gives that id, so `--mark-teaching` and `--add-verdicts` still reach a folded row.

## Decisions settled

1. **How the shared tables are written** (review later, medium: the leaves and later stories build on it). Fields on the rows, kept in place in each family's file and written out by `writeTraitRows` into `GRAMMAR_FILES`, as the word-kind traits are: `anaphor` with one `ANAPHORS` table keyed by kind, `offsetSign` on a partner, `sharedAfter` keyed by series, and a `members` record for a folded overlay group, not an extended `memberEntries` on an `eachMember` row. Why: a row keeps its file and its place, so the golden, the page blocks, the coverage and enforcement order, and every reader of `GRAMMAR_FILES` that does not expand see today's rows; `memberEntries` is the registry's (its `summary` required), member rows of an `eachMember` row carry it, and an `eachMember` row writes every member of the set, while a folded group names only some, in its own order.
2. **What does not fold** (blocking, Scope, high, accepted and flagged). Rows and fields that do not expand back field for field stay as written and are listed in `grammar-tables.md`: `standInHostUndo` (no number partner, no amount: nothing the offset sign states), `hookedJoinUnbound` (a rejection with no `bind`), `resolve.tag.each` (a `fence` reach, no kind's), the `dependsOn` of `pointerUnbound` and `tagUnbound` where their kind's other rows state none, and every overlay row whose group is one row or whose other fields (`reads`, `solve`, `prefer`, `predicate`, `slots` bar the root) differ from its group's. Why: the epic's own rule (`trait-tables.md#shared-rows`: a row whose witnesses cannot move without loss stays by hand; `trait-tables.md#word-kind-traits`: a field goes in only where every row it replaces expands back field for field), the design authority (none: no row may change), and a one-member set row states nothing once.
