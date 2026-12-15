# rulings-clause: handoff

**Status:** IN PROGRESS, 2026-12-15, phase 1 (preflight). *Decided by agent:* none yet.

Story `rulings-clause.md`; epic `grammar-rulings.md#clause`, worked as `grammar-rulings.md#how` says, decisions 1 and 13 of `grammar-rulings.md#decisions` built as settled. The `engine-diff` start record and the verify baseline were saved at `8d49ee975` (`verify --baseline --reuse --snapshot --harness`). `REV` for `find.mjs --from` is this handoff's commit, the commit before the first parser change.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every item's repro ran first, batched; settled items recorded | preflight | holds (Facts: repro) |
| D2 | item 2: `ovemem` a reject witness of the `word-endings.md#abstract-m` row, under the lexicon check | C1 | open |
| D3 | item 3: `proper-names.md#name-instance--ln` states no role-pronoun root and no `gl-` word; `nameInstanceSlot` cites it | C1 | open |
| D4 | item 4: `same` pair of two new members on the direct-object row reads alike | C2 | open |
| D5 | item 5: `zazozon vezuyol balazun bahelan.` a reject witness of `joinlessRun`; `clause.md#extra-nouns` a further cite | C2 | open |
| D6 | item 6: `sentence.gPackage.G` reads `slot:adj`, never fires on a `gl-` word | C3 | open |
| D7 | item 7: `welazem zodozel vowurol.` fails with `wNoHost`, its reject witness | C3 | open |
| D8 | item 8: `word.gl` `same` pair `glonumul zodozel vowurol.` / `zodozel gonumul vowurol.` | C3 | open |
| D9 | item 9: `glonumul welazem zodozel` fails with `wNoHost` (or the true row's id) | C3 | open |
| D10a | item 11: `nameInstanceSlot` cited by a stating sentence | C1 | open |
| D10b | item 11: `reserved.blNoHost`, `blListItem`, `reserved.leanL` | C2 | open |
| D10c | item 11: `predicateBeforeNoun`, `glNoNoun`, `wNoHost` | C3 | open |
| D11 | decision 1: a period-less citation at the end of the text gets no greeting frame | C1 | open |
| D12 | decision 13: `glonumul glelazem zodozel vowurol.` parses, each `gl-` word its adjective | C3 | open |
| D13 | `grammar-rows --check` for `endings.ts` and `clause/`; `unassigned-rows --write` leaves no diff | each cluster, final | open |
| D14 | stamps confirmed for each section whose rows changed | each cluster | open |
| D15 | `find.mjs --from REV` lists no broken doc example | after C3 | open |
| D16 | `engine-diff --diff` against the start record shows only the items' changes | phase end | open |
| D17 | the phase report names each item's rule, or settled already, or its decision | final report | open |
| D18 | `verify --changed` passes | each cluster | open |
| D19 | `npm run build` clean | phase end | open |

## Done items that hold

- D1: the repro below, run at preflight (phase 1).

## Closed files

None yet.

## Clusters left

1. **C1 endings** (D2, D3, D10a, D11), a leaf: `src/grammar/endings.ts`, `docs/grammar/beginner/word-endings.md` (`#abstract-m`, `#greeting`), `docs/grammar/intermediate/proper-names.md` (`#name-instance--ln`), `src/parse/scope.ts` (`greetingHead`, 745-760), `src/parse/resolve.ts` (`greetingName`, 377-385, only if the boundary must agree), `src/grammar/speech/frames.ts` (the `reading:greeting` note, line 40), their tests.
2. **C2 clause core** (D4, D5, D10b): `src/grammar/clause/core.ts` (96-316), `src/grammar/joins/lists.ts` (`joinlessRun`, 615-660), `src/interpret/equal.ts` (`Canon.reading`, 246-299: the binder order), `docs/grammar/beginner/clause.md` (104-145, 413-553).
3. **C3 adjectives** (D6, D7, D8, D9, D10c, D12): `src/grammar/clause/modifiers.ts`, `docs/grammar/beginner/clause.md` (146-250), `docs/grammar/beginner/left-bound-adjectives.md`, the parser (`src/parse/grammar/clause-rules.ts`, `np-rules.ts`, `package-rules.ts`, `modifier-rules.ts`, `src/parse/sentence-build.ts` 380-410, `src/parse/enforce.ts` 280-380), the reader (`src/interpret/classes.ts` 100-214, `src/interpret/read-context.ts` 60-100, `src/interpret/read.test.ts` 681), the realizer (`src/realize/terms-thing.ts`, `src/realize/acts.ts` 80-110).
4. **Close** (D13, D14, D15, D16, D17, D18, D19; D13, D14 and D18 also checked in each cluster): `npm run unassigned-rows -- --write`, `grammar-rows --render --write` and `--confirm`, `find.mjs --from REV`, `engine-diff --diff`, the full verify, `npm run build`.

C2 and C3 share `clause.md` and run in one owner's context, C2 first.

## Open files

None yet.

## Facts

**Repro (preflight, 2026-12-15).** `parse.mjs --check-lexicon --constructions --rejections`, `reading.mjs` and `rejection-of`, one call each:

- Item 2: `ovemem` → `not in the lexicon: ovemem`, with the shape hit `reserved.hookCompound.threeLetterRoot (closed): design-decisions.md#D-50`; `rejection-of` → `accept gloss error UnknownWordError reserved.hookCompound.threeLetterRoot`. Not settled: the abstract-m row has no witness.
- Item 3: `zuweln zawaln zayaln zeyeln zaleln glazozoln` → each `ERROR [nameInstanceSlot] …, never on /ɡ/ /v/ /h/ /w/ /th/, and never on a pronoun root — proper-names.md#name-instance--ln`. The message already names the pronoun root, not the `gl-` word; the section teaches neither. Not settled.
- Item 4: `zodozel dogozel vayebel.` and `dogozel zodozel vayebel.` read the same claim; the binder frames follow the text, so `sameReadings` gives `different` on the `order` field only. Not settled.
- Item 5: `zazozon vezuyol balazun bahelan.` → `ERROR [joinlessRun] balazun bahelan: … joins.md#right-close` (the joins row is `joinlessRun`, `src/grammar/joins/lists.ts:622`). The sentence to cite is `clause.md:510`, *A verb has at most one receiver, and it usually comes right after the verb (Subject – Direct Object – Verb – Extra noun).* Not settled: no witness, no cite.
- Item 6: `glonumul yodozel.` lists `sentence.gPackage.G`, `sentence.turnWord.glAdj` and `word.gl`; `glonumul zodozel vowurol.` lists `sentence.gPackage.G` and `word.gl`. Not settled.
- Item 7: `welazem zodozel vowurol.` → `ERROR found \`zodozel\` after \`welazem\` in document; expected EOF` (no id); `zodozel welazem dogozel vayebel.` → `[wNoHost]`. Not settled.
- Item 8: the reader keys the `gl-` word `slot:gl` and the `/ɡ/` word `slot:adj` (`read-context.ts:85`); `sameReadings` gives `different` on the binder's hosted detail key and the claim. Not settled.
- Item 9: `glonumul welazem zodozel` → `ERROR found \`glonumul\` in unitNoGlue; expected one of: …` (no id). Not settled.
- Item 11: `reserved.blNoHost` cites *A `bl-` word needs its host right before it.*, `glNoNoun` *A noun must come after a `gl-` word.*, `wNoHost` *… a verb takes no `/w/` word …* and *A noun takes none either …*: each states its rejection already. `blListItem`, `reserved.leanL`, `predicateBeforeNoun` and `reserved.nameInstanceSlot` are to check in their clusters.
- Decision 1: `azozon` alone (no period) → `left t:0.0 noRow reading:greeting`. Not settled.
- Decision 13: `glonumul glelazem zodozel vowurol.` → `ERROR found \`glonumul\` in sentence; expected one of: …`. Not settled.

**Code sites.** The greeting frame of a bare citation comes from `greetingHead` (`src/parse/scope.ts:749`); `reading:greeting` is a frame key of `src/grammar/speech/frames.ts:40`. `wNoHost` is raised by `raiseFailure(["wNoHost", …])` in `src/parse/enforce.ts:329`. The `slot:gl` key is read at `src/realize/terms-thing.ts:35-36` and `src/realize/acts.ts:96`, and asserted at `src/interpret/read.test.ts:681`. `sentence.gPackage.G` maps to `slot:hosted` by the pattern `/^(hUnitRule|gPackage)\.[BG]$/` of `src/interpret/classes.ts`.

## Decisions settled

None yet. Open, each with its class:

1. **How the `gl-` word and the `/ɡ/` adjective read alike** (D6, D8, D12): the reader keys both `slot:adj`, `slot:gl` leaves the classification table, and the realizer picks the side from `word.gl`'s `prefer`; or the canonical comparison maps one key to the other. Autonomous (following the grammar: the page calls them the same). Leaning to the reader.
2. **Where two new members' order stops mattering** (D4): the canonical comparison (`equal.ts`) or the reader's scope order. Autonomous (following the grammar: `clause.md#direct-object-d` says moving the roles keeps the meaning).
3. **The id for `/w/` after a `gl-` word** (D9): `wNoHost`, unless the parse shows another row's rejection is true. Autonomous.
4. **Each open reservation of item 11**: a sentence stating its rejection on its page, or `open` with a note saying why none can. Autonomous (pages and tools in line).
5. **What a period-less citation reads as** (D11): no frame, the bare citation term, as the user's decision 1 states. Autonomous (following the grammar).
