# Handoff: rulings-compounds-pronouns

**Status:** IN PROGRESS, 2026-12-17, after phase 2 (C1, the share of decision 10, done; C2 to C4, item 1 and C6 left).

Story `rulings-compounds-pronouns.md`, epic `grammar-rulings.md#compounds-pronouns`, decision 10 of `grammar-rulings.md#open-decisions`. Each phase's start baseline runs with `--harness`, so the `engine-diff` start record is of the branch's fork from `main`.

## Work map

Items are the epic section's numbers; `D` ids follow the story's Definition of Done bullets.

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | every repro ran first; items already settled recorded | preflight | holds (see *Facts*, the repro output) |
| D2 | item 1 (Text): `word.family.x` homed on `compounds.md#two-roots-one-word` | C5 | open: see decision 6 |
| D3 | item 2 (rule 4): `conversation-length.md#conversation-length` a further cite of the `abilitySlot` row | C5 | holds |
| D4 | item 3 (Page): `compounds.bidInClause` cited and no longer `open` | C5 | holds |
| D5 | item 4 (Text): the row's reject witness is `zalazun dazozoxon vayebel.` | C5 | holds |
| D6 | item 7 (rule 1): `zazozorl`, `zazozorm` reject witnesses | C4 | open |
| D7 | item 8 (rule 2): `zodozel zwan vowurol.` an accept witness, the page says what it means | C4 | open |
| D8 | item 9 (rule 6): `word.plural.x`, `word.plural.th` rows with keys | C2 | open |
| D9 | item 10 (rule 6): `zogozelx` reads as the indefinite group | C3 | open |
| D10 | item 11 (Text): `shared:collective` anchored on `collectives.md#adjectives-g` first | C2 | open |
| D11 | item 12 (rule 6): a collective act's unnamed co-agents in its reading | C3 | open |
| D12 | item 13 (rule 6): `yawanx. zawanx vehohel.` reads as the page teaches | C3 | open |
| D13 | item 14 (Page): the table of `#where-x-sits` lists the holder and the topic word | C2 | open |
| D14 | decision 10: a share binds the part, never the person | C1 | holds |
| D15 | `grammar-rows --check` on the three row paths, `unassigned-rows --write` no diff | each cluster, C6 | open |
| D16 | each changed section's stamp confirmed | each cluster, C6 | open (`pronouns.md#share` and `can-and-cant.md#can-xa` confirmed) |
| D17 | `find.mjs --from REV` lists no broken doc example | C4, C6 | open |
| D18 | `engine-diff --diff` shows only the items' changes | each cluster, C6 | open (after C1: the five share sentences, see *Facts*) |
| D19 | the phase report names each item's rule; item 5 confirmed unchanged | C6 | open (item 5 confirmed at preflight) |
| D20 | `npm run verify -- --changed` passes | C6 | open |
| D21 | `npm run build` is clean | C6 | open |

## Done items that hold

- D1: phase 1 preflight ran every repro in one `parse.mjs`, one `reading.mjs` and one `rejection-of` call; every item still shows its difference, and none was found already settled. Item 5 matches `interpreter.md` and changes nothing.
- D3, D4, D5: phase 1, commit *C5: the bid in a clause body settled on its rows*; `grammar-rows --check` on `src/grammar/compounds.ts` and `src/grammar/intention/ability.ts` gave 0 findings.
- D14: phase 2, commit *C1: decide the share's part term (agent, high)*; `src/interpret/read.test.ts`, `src/interpret/match.test.ts` and `src/interpret/translate.test.ts` each hold a `pronouns.md#share` test, `grammar-rows --check src/grammar/pronouns/pointers.ts` gave 0 findings, and `engine-diff --diff` showed the five share sentences only.

## Closed files

- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/conversation-length.md`
- `src/grammar/pronouns/pointers.ts`
- `docs/grammar/beginner/pronouns.md`
- `src/interpret/cli.ts`
- `src/interpret/equal.ts`
- `src/interpret/match.ts`
- `src/interpret/match.test.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-helpers.ts`
- `src/realize/meaning.ts`
- `src/realize/terms-pronoun.ts`
- `src/round-trip/fields.ts`

## Clusters left

In order. Sizes are `outline --cluster` (× 2.5); C1 was sized 20k and took a whole phase, most of it reading the reader, matcher and solver to design the term, so take C3 as a phase of its own.

1. **C2, the plurality rows and pages (items 9, 11, 14), ~20k.** `src/grammar/plurality.ts` (two new rows, the cite order of `shared.collective`, its comments), `src/parse/construction-sets.ts:25-26` and `src/grammar/sets.generated.ts` (through `npm run grammar-sets`), `src/parse/construction-sets.test.ts`, `docs/grammar/intermediate/collectives.md:419-450` (the table) and its generated blocks, `docs/grammar/beginner/plurality.md:31-75` (blocks), `docs/meta/interpreter.md` (the `shared:collective` anchor, if the table names it). Settles D8, D10, D13.
2. **C4, the pronoun forms (items 7, 8), ~22k.** `src/grammar/pronouns/resume.ts` (a row citing the sentence with the two reject witnesses; the `pending` entry goes), the parser site (`src/parse/enforce-binding.ts` or `src/parse/enforce-word.ts`; `resumeSense` is set in `src/parse/word.ts:33-39`), `src/parse/invalid-forms.test.ts`, `src/grammar/ids.generated.ts` (through `npm run grammar-sets`), `src/grammar/pronouns/tags.ts:47-80,300` (accept witness, the `pending` entry goes), `docs/grammar/intermediate/resume-sense.md:141-157`, `docs/grammar/intermediate/tag-pronouns.md:36,193-209`. Measure first: the doc examples with a name on `-rl` / `-rm` (`find.mjs`), then `--from REV` after the parser change. Settles D6, D7, D17. It shares no file with C2 or C3 and may come before or after them.
3. **C3, the plurality readings (items 10, 12, 13), ~30k.** `src/grammar/plurality.ts` (the two `prose.pending` entries become rows' `reads`, `link.addressees` and `word.plural.y` witnesses), `src/interpret/read-context.ts:190-200,555-570` (term values), `src/interpret/read-terms.ts` (`thing` terms; the lines moved down about 40 since phase 1's anchors `150-170`), `src/interpret/read.ts:1045-1150` (calls and addressees), `src/interpret/log.ts:375-420`, `src/interpret/steps.ts:50-60` (`collective`), their tests, `docs/grammar/intermediate/collectives.md:105-210,316-418`, `docs/grammar/beginner/plurality.md:31-170`, `docs/meta/interpreter.md`. Settles D9, D11, D12. After C2, which adds the rows it fills.
4. **C5, the rest: item 1, ~5k.** `src/grammar/compounds.ts` (`taughtAt` of `word.family.x`), and whatever decision 6 below names. Settle decision 6 first: it may be the user's. Settles D2.
5. **C6, the close.** `npm run grammar-rows -- --check` on `src/grammar/compounds.ts`, `src/grammar/pronouns/`, `src/grammar/plurality.ts`; `npm run unassigned-rows -- --write`; `--confirm` for each section whose stamp fails; `node scripts/find.mjs --from REV`; `npm run engine-diff -- --diff`; `npm run round-trip -- --lower`; the style tail over the grammar prose the story changed; `npm run build`; the full `verify`. Settles D15, D16, D17, D18, D19, D20, D21.

## Open files

- `src/grammar/compounds.ts`: item 1 only, the `taughtAt: "sakes.md#met"` line of `word.family.x` (line 36). Its other edits are done.
- `docs/meta/unassigned-reserved.md`: generated; a later cluster's reservation row rewrites it through `npm run unassigned-rows -- --write`.
- `docs/meta/interpreter.md`: C1's sentence on the share is in reader rule 6 (line 47) and is done; C2 and C3 edit their own sections.
- `src/interpret/read-terms.ts`, `src/interpret/read.ts`, `src/interpret/read-context.ts`, `src/interpret/types.ts`: C1's edits (the share) are done; C3 edits the plural values and the calls.
- `src/interpret/read.test.ts`, `src/interpret/translate.test.ts`, `src/interpret/solve-fns.test.ts`: C1's tests are done; C3 adds its own, and a new translation table row raises `TABLE_ROWS` in `src/interpret/solve-fns.test.ts`.
- `docs/backlog/agent-decisions.tsv`: a later review-later decision appends its line.

`src/grammar/plurality.ts` is edited by C2 and C3, each in its own rows; it is not edited yet.

## Facts

**Repro output, 2026-12-17, on the fork from `main`:**

- Item 1: `word.family.x` has `taughtAt: "sakes.md#met"` and its one cite on `compounds.md#two-roots-one-word`.
- Item 5: `yalazuxon.` reads `frame call edge:vocative "yalazuxon" party yalazuxon (named)`, and `alazuxen.` reads `frame force reading:greeting "alazuxen" hosted alazuxen (named)`. Unchanged; confirmed.
- Item 7: `zazozon vowurol. zazozorl vayebel.` and `… zazozorm …` are accepted, gloss `z-Azozon | v-walk . z-←Azozon | v-see`, with `resolve.content.unbound` in the trace.
- Item 8: `zodozel zwan vowurol.` is accepted, `[z-dog | z-tag.A.name] | v-walk`, and reads `link tag slot:tag "zwan"`.
- Item 9: the traces of `xazozonx zazozon vowurol.` and `zalazun theyomazozonx vudurul.` name `word.plural.x` and `word.plural.th`. `WORD_PLURAL_CONSTRUCTIONS` is `["z", "d", "b", "y", "v", "g"]`. `constructionKey` (`src/interpret/classes.ts:213`) reads every id's key from the rows now (`rowIdKeys()`), so a row with `reads.classKey` is all it needs.
- Item 10: `zogozelx vowurol.` reads `frame binder slot:newMember "zogozelx" hosted zogozelx`, `claim verb vowurol | z zogozelx`; a term's values hold `plural: "x"` and its `ending` (`read-context.ts:197,568`), and nothing names the indefinite group apart from an anchor's.
- Item 12: `collective(claim)` (`src/interpret/steps.ts:56`) reads the verb's `plural`; no field names the co-agents.
- Item 13: `yawanx. zawanx vehohel.` reads `frame call edge:vocative "yawanx" party yawanx (named)` at `t:0.0` and `link addressees slot:addressees "zawanx" -> t:0.0` at `t:1.0`. `docs/meta/interpreter.md` holds no sentence with `awanx` today; `src/interpret/read.ts:1092` (before C1's one added line above it) says a `yawanx` call adds no one.
- The solver reads no noun or verb `-x` today: after `zogozel vehohel.` it answers `? zogozelx vehohel.` *yes*, and after `zazozon vozuyel.` it answers `? zazozon vozuyelx.` *yes*.

**From phase 1's C5:**

- `compounds.bidInClause` is a `wordRules` row, whose type allows only `open`, `closed` or no status. It now has no status and cites the page's two sentences; `grammar-rows --statuses` counts `abilitySlot` as ruled. Its rejects are `zalazun dazozoxon vayebel.` and `dazozoxan`.
- `abilitySlot` (`intention/ability.ts`) cites `conversation-length.md#conversation-length` third, and has `zalazun dazozoxon vayebel.` as its last reject; the stamp of `can-and-cant.md#can-xa` is confirmed.
- A new cite on a page makes its read-by block stale: run `npm run page-readers -- --write` after `grammar-rows --render --write`.
- Item 1's finding: with `taughtAt` removed, `npm run verify -- --changed` printed about 125 new `lint ageben` learning-order hits, the first on `docs/grammar/beginner/ought-for-a-sake.md:58`: every sake word with a mid-word `th` traces `word.family.x`, and those pages come before `compounds.md` in the reading order. The line is back, and the tree is green.

**From phase 2's C1 (decision 10):**

- A pronoun term (`src/interpret/types.ts`) has `share?: { of: Term; event?: Reading }`. The reader sets it on a role pointer on `-m` (`bind.kind === "pointer"`, ending `m`) in place of `antecedent`: `of` is the term of the word the bind names, `event` the reading whose claim holds that word as its verb, in a role or as a detail. `shareEvents(shares, readings)` (`read-terms.ts`) fills `event` at the end of `readParse`, from `Ctx.shares`. `throughAntecedent` is unchanged and stops at a share.
- The print is `d pronoun dwuzem part of zazozon (named) in t:0.0`; a later `-r` pointer that reaches the share prints `-> pronoun dwuzem part of …`.
- The solver writes a share `part("t:0.0",z)` (`Translator.term`; `part` is in `RESERVED`), with no rule to the person. `pointer.share` carries translation table row 66, the last; the next free row is 67.
- The matcher's `structural` fits a share only to a share with the same `values.part` and `values.reach` whose event's claim fits (`claimMatch`).
- The meaning view's pronoun has `share?: { of }`; `equal.ts` compares a share as a `referent` with `event`, the sentence `of` was met in; `pronounLeaf` writes a share before its no-antecedent checks.
- The parser rejects a pointer that reaches nothing (`zahelan dwuzem vayebel.` alone), so a share always has a bind; only an aside's share of a word outside it lacks an event.
- After C1, `npm run engine-diff -- --diff` gives 5 differences, all `read: output changed`: `zazozon dalazun vabuvul. zahelan dwudem vayebel.`, `zazozon zwal dalazun vabuvul. zahelan vowurol. zalazun dwuzem vayebel.`, `zazozon veduyol. zahelan dwuzem vayebel.`, `zazozon dalazun vabuvul. zahelan dwuzem vayebel.`, `zazozon veduyol. zahelan dwozem vayebel.`. A later phase's diff shows them too.
- The solver now answers, after `zazozon dalazun vabuvul. zahelan dwuzem vayebel.`, `? zahelan dazozon vayebel.` *unknown* (it was *yes*), and after `zazozon dalazun vabuvul. zwuzem genemum.`, `? zazozon genemum.` *unknown* and `? zwuzer genemum.` *yes*.
- The ledger line is `rulings-compounds-pronouns-1`; the phase report that lands the story names it.
- The phase's full `verify` failed once on `src/interpret/solve-fns.test.ts` (`TABLE_ROWS` was 65); it is 66 now, and its rerun and `verify --changed` pass.

## Decisions settled

- **The status of `compounds.bidInClause` (item 3).** Autonomous, *Pages and tools in line*: no status and two cites, since the page states the rule and a word rule's type has no `allowed`.
- **The share's part term (decision 10's build).** Review later (a name added to `RESERVED`, `solver.md#adding-a-row`), high: the solver holds a part term, `part(E, P)` by the event reading's id and the part consonant, so nothing parks; the reader's term has `share` and no antecedent. The page stands unchanged, and `pronouns.md#share` is confirmed with its prose unchanged. Ledger line `rulings-compounds-pronouns-1`.

The decisions the story leaves open, each with its class; 2, 3 and 5 are the owner's:

2. **The rejection id of a pinned name (item 7).** A new id on a row citing the sentence, or an existing one. Autonomous, *Following the grammar*: the page already rules the form out.
3. **What a pseudonym on a thing means (item 8).** Saying why it is odd is autonomous, *Pages and tools in line*; giving `zwan` on a thing a reading no page states is review later, *Meanings*.
5. **The reader fields of items 10, 12 and 13.** Which value names the indefinite group, the co-agents and the `yawanx` call's party. Autonomous, *Following the grammar*.
6. **Where `word.family.x` is homed (item 1).** The home is what the learning-order lint reads as the section where a learner first meets the id, and a sake word's mid-word `th` traces `word.family.x` before `compounds.md`. Options seen: (a) home it on `compounds.md#two-roots-one-word` and have the lint order a word by its `word.xFamily.*` id where it has one; (b) keep `sakes.md#met`, with a comment on why, and the Done item as written does not hold; (c) stop the trace giving `word.family.x` to a value compound. Not yet classed: the next owner reads how the lint picks an id's home (`scripts/lint-ageben-docs.ts`, `src/lint/`) and which ids a sake word traces. A lint change is blocking by *Weaker checks* unless it only makes the lint more exact; (b) is blocking by *Scope*; (c) changes the trace of every sake word and shows in `engine-diff`. Park on it unless the recommendation is high.
