# rulings-clause: handoff

**Status:** IN PROGRESS, 2026-12-15, phase 1 done (C1 and C2). *Decided by agent:* none.

Story `rulings-clause.md`; epic `grammar-rulings.md#clause`, worked as `grammar-rulings.md#how` says, decisions 1 and 13 of `grammar-rulings.md#decisions` built as settled. `REV` for `find.mjs --from` is the preflight commit, *rulings-clause: preflight handoff, the work map and open decisions*, the commit before the first parser change.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every item's repro ran first, batched; settled items recorded | preflight | holds |
| D2 | item 2: `ovemem` a reject witness of the `word-endings.md#abstract-m` row | C1 | holds |
| D3 | item 3: `proper-names.md#name-instance--ln` states no role-pronoun root and no `gl-` word; `nameInstanceSlot` cites it | C1 | holds |
| D4 | item 4: `same` pair of two new members on the direct-object row | C4 | open |
| D5 | item 5: `zazozon vezuyol balazun bahelan.` a reject witness of `joinlessRun`; `clause.md#extra-nouns` a further cite | C2 | holds |
| D6 | item 6: `sentence.gPackage.G` reads `slot:adj`, never fires on a `gl-` word | C3 | open |
| D7 | item 7: `welazem zodozel vowurol.` fails with `wNoHost`, its reject witness | C3 | open |
| D8 | item 8: `word.gl` `same` pair `glonumul zodozel vowurol.` / `zodozel gonumul vowurol.` | C3 | open |
| D9 | item 9: `glonumul welazem zodozel` fails with `wNoHost` (or the true row's id) | C3 | open |
| D10 | item 11: the seven open reservations cited by a stating sentence, or `open` with a note | C1, C2, preflight | holds |
| D11 | decision 1: a period-less citation at the end of the text gets no greeting frame | C1, C1b | built; a quote's inside to restore (C1b) |
| D12 | decision 13: `glonumul glelazem zodozel vowurol.` parses, each `gl-` word its adjective | C3 | open |
| D13 | `grammar-rows --check` for `endings.ts` and `clause/`; `unassigned-rows --write` no diff | Close | holds for C1, C2; recheck after C3 |
| D14 | stamps confirmed for each section whose rows changed | Close | done for C1, C2 sections |
| D15 | `find.mjs --from REV` lists no broken doc example | Close | open |
| D16 | `engine-diff --diff` shows only the items' changes | Close | open |
| D17 | the phase report names each item's rule | Close | open |
| D18 | `verify --changed` passes | Close | passed for C2; the phase-1 full verify ran |
| D19 | `npm run build` clean | Close | open |

## Done items that hold

- D1: preflight repro (Facts).
- D2: `word.ending.m` (`src/grammar/endings.ts`) has the reject witness `ovemem`; rule 1; `grammar-rows --check` passes (phase 1, C1).
- D3: `proper-names.md#name-instance--ln` states *`-ln` never goes on a `gl-` word* and *never on a special pronoun* (`zuweln`); the `nameInstanceSlot` word rule cites both; Page (phase 1, C1).
- D5: `joinlessRun` (`src/grammar/joins/lists.ts`) has the witness and the `clause.md#extra-nouns` cite *A verb has at most one receiver …*; rule 4 (phase 1, C2).
- D10: `reserved.nameInstanceSlot` cites the new `proper-names.md` sentence (C1); `blListItem` cites `locative-relations.md#locative-relations` *each item takes `bl-`, the join word needs none*, and `reserved.leanL` a new `clause.md#role-letters` sentence (C2); `reserved.blNoHost`, `predicateBeforeNoun`, `glNoNoun` and `wNoHost` were already cited by sentences stating their rejections (preflight repro). All stay `open` with their notes.

## Closed files

- `src/grammar/endings.ts`
- `docs/grammar/beginner/word-endings.md`
- `docs/grammar/intermediate/proper-names.md`
- `src/grammar/speech/frames.ts`
- `src/parse/scope.test.ts`
- `src/parse/resolve.test.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/joins/lists.ts`
- `docs/grammar/beginner/joins.md`
- `docs/grammar/intermediate/locative-relations.md`
- `docs/grammar/beginner/clause.md`: its prose is done; C3 only regenerates its blocks (`grammar-rows --render --write`) and confirms `#adjectives-ɡ` and `#adjective-detail-w` when their rows change.

## Clusters left

1. **C1b, a quote's inside** (D11): `src/parse/resolve.ts`, `src/parse/scope.ts`, `src/parse/construction-trace.ts`, the reader's `cite` option where it enters the parse, and their tests. A citation inside a quote span greets again, as it did before phase 1; then settle open decisions 6 and 7 below.
2. **C3, adjectives** (D6, D7, D8, D9, D12): `src/grammar/clause/modifiers.ts`, `docs/grammar/beginner/left-bound-adjectives.md`, the parser (`src/parse/grammar/clause-rules.ts`, `np-rules.ts`, `package-rules.ts`, `modifier-rules.ts`, `src/parse/sentence-build.ts` 380-410, `src/parse/enforce.ts` 280-380), the reader (`src/interpret/classes.ts` 100-214, `src/interpret/read-context.ts` 60-100, `src/interpret/read.test.ts` 681), the realizer (`src/realize/terms-thing.ts`, `src/realize/acts.ts` 80-110); `clause.md` blocks and confirms only (Closed files). Estimated ~60k.
3. **C4, item 4** (D4): `src/interpret/equal.ts` (`Canon.reading`, ~255), `src/realize/frames-binder.ts` and the realizer's role order, `src/grammar/clause/core.ts` (`sentence.unit.dCoord` `same`, ~115; reopened), `docs/meta/interpreter.md#equal-readings`, `src/round-trip/prefer-witnesses.test.ts`. Phase 1 built the comparison rule (an `order` entry between two `binder` / `slot:newMember` frames left out) with the pair; it read alike, but `prefer-witnesses` then failed: `dogozel zodozel vayebel.` realizes in text order, not `preferSlot: before`'s `zodozel dogozel vayebel.`. The realizer must reorder two first mentions too. Reverted in *revert item 4's comparison rule and same pair*.
4. **Close** (D13, D14, D15, D16, D17, D18, D19): `npm run unassigned-rows -- --write`, `grammar-rows --render --write` and `--confirm`, `find.mjs --from REV --count`, `engine-diff --diff`, the full verify, `npm run build`.

## Open files

- `src/parse/scope.ts`: `greetingHead` (~749) now needs `body.punct`; C1b lets a quote's inside count as closed.
- `src/parse/resolve.ts`: `greetingName` (~378) needs `body.punct` likewise; C1b the same.
- `src/interpret/read.test.ts`: `placedAll(gloss, end = "")` (~735) takes an end mark, and the greeting test (~823) passes `"."`; C3 changes the `slot:gl` assertion (~681).

## Facts

**Repro (preflight, 2026-12-15),** one `parse.mjs --check-lexicon --constructions --rejections`, one `reading.mjs`, one `rejection-of` call:

- Item 2: `ovemem` → `not in the lexicon: ovemem`, shape hit `reserved.hookCompound.threeLetterRoot (closed)`.
- Item 3: `zuweln zawaln zayaln zeyeln zaleln glazozoln` → each `ERROR [nameInstanceSlot] …`.
- Item 4: the two orders read one claim; binder order followed the text (`order` differed).
- Item 5: `ERROR [joinlessRun] balazun bahelan: … joins.md#right-close`.
- Item 6: `glonumul yodozel.` lists `sentence.gPackage.G`, `sentence.turnWord.glAdj`, `word.gl`; `glonumul zodozel vowurol.` lists `sentence.gPackage.G` and `word.gl`.
- Item 7: `welazem zodozel vowurol.` → `ERROR found \`zodozel\` after \`welazem\` in document; expected EOF`; `zodozel welazem dogozel vayebel.` → `[wNoHost]`.
- Item 8: `slot:gl` for `glonumul`, `slot:adj` for `gonumul` (`read-context.ts:85`); `sameReadings` differs on the hosted detail key and the claim.
- Item 9: `glonumul welazem zodozel` → `ERROR found \`glonumul\` in unitNoGlue; expected one of: …`.
- Decision 1: `azozon` → `left t:0.0 noRow reading:greeting`.
- Decision 13: `glonumul glelazem zodozel vowurol.` → `ERROR found \`glonumul\` in sentence; expected one of: …`.

**C1 (built).** `greetingHead` (`src/parse/scope.ts`) and `greetingName` (`src/parse/resolve.ts`) need the sentence's `body.punct`. Only `.` ends a sentence, so a period-less citation is always the text's last; it keeps its parse and gets no frame. The `reading.greeting` row cites `word-endings.md#greeting`'s *Compare with* sentence. `reading.mjs probe` still shows `reading:greeting`, since `src/interpret/log.ts` `closed()` ends every turn with `.`; `node scripts/reading.mjs azozon` shows the change. The `nameInstanceSlot` word rule (`src/grammar/endings.ts`) has no status, note or advice now (a ruled word rule), and the accept witness `glolowon zaloln vowurol.`.

**What C1 changed that C1b undoes.** The quote's inside has no period, so these doc texts lost their greeting frame (leaf's `engine-diff`): `zazozon d[azozon] vezuyol.`, `zazozon ?d[azozon] vezuyol.`, `zazozon d[?azozon] vezuyol.`, `zalazun d[azozon] vezuyol. zahelan dwuder varuyol.`. Besides them, `engine-diff` showed only `azozon` and 52 sub additions (`X zaloln`) from the new accept witness.

**C2 (built).** Items 5 and 11 only; item 4 is C4.

**C3 sites.** `wNoHost` is raised by `raiseFailure(["wNoHost", …])` (`src/parse/enforce.ts:329`). `slot:gl` is read at `src/realize/terms-thing.ts:35-36` (`hostSide("word.gl") === "before"`) and `src/realize/acts.ts:96` (`sentence.turnWord.glAdj`), set at `src/interpret/read-context.ts:85`, a row of `classes.ts:141` and the `word.gl` row's `classKey` (`modifiers.ts:182`). `sentence.gPackage.G` maps to `slot:hosted` by `/^(hUnitRule|gPackage)\.[BG]$/` in `src/interpret/classes.ts` (also named in comments at `modifiers.ts:31` and `predication/core.ts:121`). The `gl-` word reaches the tree as `glAdj` (`clause-rules.ts:92` `glPackageTurn`, `sentence-build.ts:393-407`, `types.ts:335,343`).

**The engine-diff record.** The start record was saved at `8d49ee975` with the baseline. The leaf found it refused as stale in its worktree and re-saved one there, now gone. If phase 2's `--diff` refuses the record after the runner's rebase, save one at the rebased preflight commit (it changes no engine) in a scratch worktree, and diff against that.

## Decisions settled

1. **Where two new members' order stops mattering** (D4): in the canonical comparison, not the reader, since the binder family's text order is a pair rule (`joins.md#everything-ua`) that an *every* phrase needs. Autonomous, following `clause.md#direct-object-d`.
2. **`blListItem`'s sentence** (D10): `locative-relations.md`'s, where a hosted list is taught; `clause.md` teaches no list yet. Autonomous (pages and tools in line).
3. **`reserved.leanL`'s sentence** (D10): `clause.md#role-letters` names the six letters that never take the `l`, and leaves `/ɡ/` out, since `gl-` comes on a later page. Autonomous.
4. **A quote's inside** (D11): decision 1 names a citation at the end of the text, and a quote's inside is not one, so it greets as before (C1b). Autonomous, following the user's decision; medium.

Open, for phase 2, each autonomous:

5. **The id for `/w/` after a `gl-` word** (D9): `wNoHost`, unless the parse shows another row's rejection is true.
6. **The probe repro of decision 1**: the conversation log ends every turn with a period, so a spoken turn always ends; the leaf recommends keeping that and taking the direct read as the repro (medium).
7. **A bid with no period** (`alazuxen`): it still greets through the left edge (`scope.ts:557`, `resolve.ts:423`); whether decision 1 covers it (low; left alone in phase 1).
8. **How the `gl-` word and the `/ɡ/` adjective read alike** (D6, D8, D12): leaning to the reader keying both `slot:adj`, `slot:gl` leaving the classification table, and the realizer picking the side from `word.gl`'s `prefer`.
