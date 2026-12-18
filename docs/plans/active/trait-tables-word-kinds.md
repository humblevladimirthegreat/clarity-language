# trait-tables-word-kinds: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (the shapes recounted first, the recount naming the files whose rows fold): the preflight recount below (**Facts**, *Recount*), holds.
- D2 (`seats` with the complement implied, the other twins written once, `plural`, allowed endings, `hosts` / `hostedBy`; `expandRows` writes each back): C1 (the fields and their expansion), C2 (the rows folded), C3 (the checks), open.
- D3 (one retired-roots list, each root's rejection id and message): C1 (the list and its expansion), C2 (the six rows folded), open.
- D4 (`grammar-tables.md` *What a row holds* describes the traits and lists each row that does not fold): C4, open.
- D5 (`engine-diff --diff` shows no difference against the start record): the phase's end, open.
- D6 (`grammar-rows -- --check` passes): C3 and the phase's end, open.
- D7 (`unassigned-rows -- --check` passes): C2 and the phase's end, open.
- D8 (the `expandRows` snapshot test, `src/grammar/expand-rows.test.ts`, passes): C1, C2, open.
- D9 (`verify -- --changed` passes): each cluster, open.
- D10 (`npm run build` is clean): the phase's end, open.

- C1 (D2, D3, D8, D9): landable (the new fields unused until C2).
- C2 (D2, D3, D7, D8, D9): landable.
- C3 (D2, D6, D9): landable.
- C4 (D4, D5, D10): landable.

Forecast: C1 about 25k, C2 about 65k (a leaf), C3 about 30k, C4 about 10k; two phases at most, one if the context allows; the story's size 3 stands within the trigger. No resize.

## Done items that hold

- D1: the preflight recount (**Facts**, *Recount*).

## Closed files

none yet.

## Clusters left

- **C1** (D2, D3, D8, D9), the fields and their expansion: `src/grammar/types.ts` (`ConstructionRow` 631-738, `GrammarFile` 1030-1051), `src/grammar/expand.ts` (`expandRows` 53-70), `src/grammar/expand.test.ts`, `src/grammar/index.ts` (`GRAMMAR_FILES`), and a new `src/grammar/retired-roots.ts`.
- **C2** (D2, D3, D7, D8, D9), the rows folded (a leaf): `src/grammar/pronouns/pointers.ts:285-395`, `src/grammar/pronouns/tags.ts:205-285`, `src/grammar/predication/reach.ts:300-340`, `src/grammar/sakes/core.ts:40-100`, `src/grammar/sakes/core.ts:365-415`, `src/grammar/sakes/stances.ts:170-200`, `src/grammar/sakes/bars.ts:145-160`, `src/grammar/sakes/bars.ts:230-300`, `src/grammar/roles/core.ts:210-270`, `src/grammar/intention/ability.ts:100-120`, `src/grammar/intention/ability.ts:220-300`, `src/grammar/intention/core.ts:260-280`, `src/grammar/hooks/joined.ts:395-410`, `src/grammar/spans/core.ts:235-280`, `src/grammar/plurality.ts:385-440`, `src/grammar/knowing/holder.ts:170-190`, `src/grammar/knowing/holder.ts:290-310`, `src/grammar/knowing/say.ts:120-145`, `src/grammar/knowing/channels.ts:138-160`, `src/grammar/relations/core.ts:130-165`, `src/grammar/dependents/stand-in-vowels.ts:85-170`, `src/grammar/dependents/hinges.ts:375-395`, `src/grammar/residue/phase.ts:268-290`, `src/grammar/joins/clauses.ts:224-245`.
- **C3** (D2, D6, D9), the checks on the source rows: `src/grammar/check.ts`, `src/grammar/check.test.ts`.
- **C4** (D4, D5, D10), docs: `docs/meta/grammar-tables.md` (*What a row holds*, 7-46).

## Open files

none yet.

## Facts

**Recount** (2026-12-18, `expandRows` over `GRAMMAR_FILES`; the audit's counts have moved since the cluster epics):

- *Seat rows* (a `word` row, `slotsList: "allowed"`, one slot of letters only): `pointerSlot`, `tagSlot` (`pronouns/`), `labelReachSlot` (`predication/reach.ts`), `sakeSlot` (`sakes/core.ts`), `prescriptionSlot` (`sakes/stances.ts`), `abilitySlot`, `odaSlot` (`intention/ability.ts`), `hookPrefixSlot` (`hooks/joined.ts`, status `open`), `spanSlot.aside`, `spanSlot.cite` (`spans/core.ts`), `pluralOnPos` (`plurality.ts`). They fold to `seats`. Not folding: `roleCompoundSlot` (three slots, `y` with endings) and `hookedJoinSlot` (`notBl`), which keep their `slots`; `nameInstanceSlot` is a word rule.
- *Complements* (a reserved row with its twin's rejection id, in the twin's file), folding to `complementOf`: `reserved.pointerSlot` and `reserved.pointerSlot.turn` (explicit letters: `/h/` is in neither, the say-word shape), `reserved.tagSlot.yx` (explicit) and `reserved.tagSlot.other` (the rest), `reserved.labelReachSlot`, `reserved.sakeSlot`, `reserved.abilitySlot`, `reserved.odaSlot` (the rest), `reserved.prescriptionSlot` (explicit: `g`, `w` only), `reserved.roleCompoundSlot` (the rest of the twin's slot letters), `reserved.contentPartCompound` (predicate, explicit), `reserved.pluralOnPos`, `reserved.pluralStance` (explicit), `reserved.tagEnding`, `reserved.sakeEnding`, `reserved.sakeEndingAfterR` (explicit), `reserved.barKind`, `reserved.barCount` (predicate rows), `reserved.holderSeamSpeaker` (the twin's slots), `reserved.holderHostNotional`, `reserved.holderSeamPointer`, `reserved.holderSeamTag`, `reserved.likenessIntroduceModel`, `reserved.standInRole.hwth`, `.v`, `.yx` (twin `standInRole`, status `closed`), `reserved.discourseStackedR`, `reserved.discourseZoneHooks` (twin `hookDiscourseStack`, placement). A pair folds only where the golden shows its rows unchanged; C2 tries each and lists the rest.
- *Twins across files* (not folding; `expandRows` reads one file): `joinDetail` / `reserved.joinDetail` (`joins/structure.ts`, `restrictors/core.ts`), `stackedJoinResume` (`joins/verbs.ts`, `restrictors/occasions.ts`), `sameRoleSides` (`hooks/discourse.ts`, `relations/same-role.ts`), `reserved.sayPlural` (`knowing/say.ts`, rejection `pluralOnPos`), `reserved.spanSlot` and `reserved.spanSlotTopicAside` (twins of two rows, by bracket), `number.reserved.degreeCount` / `.degreeRank` (an allowed row among them).
- *Endings*: `tagEnding` (allowed `l r m n`) folds to `endings`; `sakeEnding` (a rejected list), `unpickedEnding` (partner), `reserved.identityEnding` (no spelling), `reserved.sameRoleEnding` (predicate) do not.
- *Plural*: the plural trait (yes, reserved, closed) is `pluralOnPos`'s `seats` with its complements `reserved.pluralOnPos` (open) and `reserved.pluralStance` (closed). `word.plural.{z,d,b,v,g,y,x,th}` (reading rows, each with its own reads and cites), `joinPlural`, `tagPlural`, `reserved.tagPairPlural`, `reserved.pointerSharePlural`, `genericPlural`, `numberPlural`, `pluralInterjection` do not fold.
- *Hosts*: `holderHost`, `sayHost`, `wNoHost`, `standInHost`, `slotlessHost`, `asOfPerHost`, `reserved.blNoHost`, `intentionHost` share no field: each has its own shape, predicate or failure pattern and slots. None folds (decision 2).
- *Retired roots* (six fold into the list): `retiredSomeone` (`joins/clauses.ts`), `retiredDeonticRoot` (`knowing/say.ts`), `retiredChannelRoot` (`knowing/channels.ts`), `retiredNotYet` (`residue/phase.ts`), `retiredPurposeHinge` (`dependents/hinges.ts`), `retiredIntentionRoot` (`intention/core.ts`). `retiredDespiteHinge` (`dependents/hinges.ts`, a partner row with exceptions) does not.

**The fields** (decision 1), each removed by the expansion:

- `seats: Letter[]` on a `word` row: writes `slots: [{ letters: seats }]` and `slotsList: "allowed"`; the row states neither.
- `endings: string[]` on a `word` row: writes `slots: [{ endings }]` and `slotsList: "allowed"`.
- `complementOf: "<id>"` on a reserved row, naming a row of the same file: writes the twin's `rejection` (the row states none). A row with no `slots` gets, from a twin with `seats` (or slots of letters only), `slots: [{ letters: the rest }]` and `slotsList: "rejected"`, the rest being the ten letters less the twin's and less those its sibling complements state; at most one complement of a twin leaves its letters out. From any other twin it takes the twin's `slots` and `slotsList` as they are. The row keeps its own `shape`.
- `retired: true` on a `closed` row: writes from its `RETIRED_ROOTS` entry (`src/grammar/retired-roots.ts`, keyed by id) `rejection` (the id), `slots` and `message`, and `slotsList: "rejected"` unless the row names a `predicate`.
- The expansion (`writeTraitRows` in `expand.ts`) runs first in `expandRows`, and `index.ts` applies it to each file of `GRAMMAR_FILES`, so a reader of `GRAMMAR_FILES` that does not expand (`render-reserved.ts` `reservedEntries`, `find/walk.ts`, and others) sees today's rows. A file imported on its own is expanded by its reader through `expandRows`, as for set rows. It throws on a twin it cannot find, a complement that states a `rejection`, two complements of one twin that both leave out their letters, and an empty rest.

## Decisions settled

1. **How the word-kind traits are written** (review later, medium: later stories of the epic build on it). Fields on the rows themselves, kept in place in each family's file, not a separate word-kind table: `seats`, `endings`, `complementOf` and `retired` with one `RETIRED_ROOTS` list, written out by `expandRows` and applied to `GRAMMAR_FILES` in `index.ts`. Why: each row keeps its file and its place, so the golden, the page blocks, the enforcement order and the tools that write witnesses back by id are unchanged; a table elsewhere would split each row's rule from its message and cites.
2. **No `plural` or `hosts` / `hostedBy` field of its own** (blocking, Scope, high, accepted and flagged). The plural trait is `pluralOnPos`'s `seats` with its open and closed complements; the other plural rows and every host row stay as written and are listed in `grammar-tables.md`. Why: the epic's rule (`trait-tables.md#word-kind-traits`) puts a field in only where each row it replaces expands back field for field, and the host rows share no field (each its own shape, predicate or failure pattern); a field the parser reads would change the engine, which the epic's design authority (none) rules out, and a field that restates every row's fields states nothing once.
