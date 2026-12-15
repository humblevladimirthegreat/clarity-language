# rulings-clause: handoff

**Status:** IN PROGRESS, 2026-12-15, phase 3 done (C3b). *Decided by agent:* none.

Story `rulings-clause.md`; epic `grammar-rulings.md#clause`, worked as `grammar-rulings.md#how` says, decisions 1 and 13 of `grammar-rulings.md#decisions` built as settled. `REV` for `find.mjs --from` is the preflight commit, *rulings-clause: preflight handoff, the work map and open decisions*, the commit before the first parser change.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every item's repro ran first, batched; settled items recorded | preflight | holds |
| D2 | item 2: `ovemem` a reject witness of the `word-endings.md#abstract-m` row | C1 | holds |
| D3 | item 3: `proper-names.md#name-instance--ln` states no role-pronoun root and no `gl-` word; `nameInstanceSlot` cites it | C1 | holds |
| D4 | item 4: `same` pair of two new members on the direct-object row | C4 | open |
| D5 | item 5: `zazozon vezuyol balazun bahelan.` a reject witness of `joinlessRun`; `clause.md#extra-nouns` a further cite | C2 | holds |
| D6 | item 6: `sentence.gPackage.G` reads `slot:adj`, never fires on a `gl-` word | C3b | holds |
| D7 | item 7: `welazem zodozel vowurol.` fails with `wNoHost`, its reject witness | C3a | holds |
| D8 | item 8: `word.gl` `same` pair `glonumul zodozel vowurol.` / `zodozel gonumul vowurol.` | C3b | holds |
| D9 | item 9: `glonumul welazem zodozel` fails with `wNoHost` (or the true row's id) | C3a | holds |
| D10 | item 11: the seven open reservations cited by a stating sentence, or `open` with a note | C1, C2, preflight | holds |
| D11 | decision 1: a period-less citation at the end of the text gets no greeting frame | C1, C1b | holds |
| D12 | decision 13: `glonumul glelazem zodozel vowurol.` parses, each `gl-` word its adjective | C3b | holds |
| D13 | `grammar-rows --check` for `endings.ts` and `clause/`; `unassigned-rows --write` no diff | Close | holds through C3b; recheck after C4 |
| D14 | stamps confirmed for each section whose rows changed | Close | done through C3b; C4's `clause.md#direct-object-d` left |
| D15 | `find.mjs --from REV` lists no broken doc example | Close | open |
| D16 | `engine-diff --diff` shows only the items' changes | Close | open |
| D17 | the phase report names each item's rule | Close | open |
| D18 | `verify --changed` passes | Close | the phase-3 full verify's 4 new errors (2 test files) fixed and rerun |
| D19 | `npm run build` clean | Close | open |

## Done items that hold

- D1: preflight repro (Facts).
- D2: `word.ending.m` (`src/grammar/endings.ts`) has the reject witness `ovemem`; rule 1 (phase 1, C1).
- D3: `proper-names.md#name-instance--ln` states both; the `nameInstanceSlot` word rule cites them; Page (phase 1, C1).
- D5: `joinlessRun` (`src/grammar/joins/lists.ts`) has the witness and the `clause.md#extra-nouns` cite; rule 4 (phase 1, C2).
- D7, D9: `wNoHost` (`src/grammar/clause/modifiers.ts`) has the reject witnesses `welazem zodozel vowurol.` and `glonumul welazem zodozel vowurol.`; the bare `glonumul welazem zodozel` fails with it too; rule 4 (phase 2, C3a).
- D10: `reserved.nameInstanceSlot`, `blListItem`, `reserved.leanL` cited by new sentences (phase 1); `reserved.blNoHost`, `predicateBeforeNoun`, `glNoNoun` and `wNoHost` already were (preflight). All stay `open` with their notes.
- D6, D8, D12: `word.gl` (`src/grammar/clause/modifiers.ts`) keys `slot:adj` with the `same` pairs and the accept witness `glonumul glelazem zodozel vowurol.`; `sentence.gPackage.G` reads `slot:adj`; rules 6 and 5, decision 13 by rule 1 (phase 3, C3b).
- D11: a period-less citation or bid at the end of the text gets no greeting frame; a cite's words greet as before (`scope.test.ts`, `resolve.test.ts`; phase 1 C1, phase 2 C1b); rule 2.

## Closed files

- `src/grammar/endings.ts`
- `docs/grammar/beginner/word-endings.md`
- `docs/grammar/intermediate/proper-names.md`
- `src/grammar/speech/frames.ts`
- `src/parse/scope.ts`
- `src/parse/scope.test.ts`
- `src/parse/resolve.ts`
- `src/parse/resolve.test.ts`
- `src/parse/construction-trace.ts` (C3b may need its `addCstConstructions`, ~300, to stop `sentence.gPackage.G` on a `gl-` word: that is a fix, name it under Incidents)
- `src/parse/parse-core.ts`
- `src/parse/enforce.ts`
- `src/grammar/clause/core.ts` (C4 reopens it for the `same` pair, as phase 1 planned)
- `src/grammar/joins/lists.ts`
- `docs/grammar/beginner/joins.md`
- `docs/grammar/intermediate/locative-relations.md`
- `docs/grammar/beginner/clause.md`: its prose is done; C3b only regenerates its blocks (`grammar-rows --render --write`) and confirms `#adjectives-ɡ` when its rows change.

- `src/grammar/clause/modifiers.ts` (C3b done)
- `docs/grammar/beginner/left-bound-adjectives.md`, `docs/grammar/beginner/speech-moves.md`
- `src/grammar/predication/core.ts`, `src/interpret/classes.ts`, `src/interpret/read-context.ts`, `src/interpret/read-terms.ts`, `src/interpret/read.ts`, `src/interpret/read.test.ts`
- `src/parse/ast-walk.ts`, `src/parse/construction-trace.ts`, `src/parse/enforce-structure.ts`, `src/parse/gloss-structure.ts`, `src/parse/grammar/clause-rules.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/mark-context.ts`, `src/parse/parse.test.ts`, `src/parse/sentence-build.ts`, `src/parse/types.ts`
- `src/realize/acts.ts`, `src/realize/claim.ts`, `src/realize/lists.ts`, `src/realize/realize-fns.ts`, `src/realize/terms-thing.ts`, `src/realize/terms-thing.test.ts`, `src/realize/residue.test.ts`, `src/round-trip/round-trip.test.ts`

## Clusters left

1. **C4, item 4** (D4): `src/interpret/equal.ts` (`Canon.reading`, ~255), `src/realize/frames-binder.ts` and the realizer's role order, `src/grammar/clause/core.ts` (`sentence.unit.dCoord` `same`, ~115; reopened), `docs/meta/interpreter.md#equal-readings`, `src/round-trip/prefer-witnesses.test.ts`. Phase 1 built the comparison rule (an `order` entry between two `binder` / `slot:newMember` frames left out) with the pair; it read alike, but `prefer-witnesses` then failed: `dogozel zodozel vayebel.` realizes in text order, not `preferSlot: before`'s `zodozel dogozel vayebel.`. The realizer must reorder two first mentions too. Reverted in *revert item 4's comparison rule and same pair*. `src/round-trip/prefer-witnesses.test.ts` must stay green.
2. **Close** (D13, D14, D15, D16, D17, D18, D19): `npm run unassigned-rows -- --write`, `grammar-rows --render --write` and `--confirm`, `find.mjs --from REV --count`, `engine-diff --diff`, the full verify, `npm run build`.

## Open files

None: C3b closed every file it opened.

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

**Decision 1, as built (C1, C1b).** `greetingHead(left, body, cite = false)` (`scope.ts`) and `greetingName(body, left, cite = false)` (`resolve.ts`) need `body.punct` or `cite`. `Utterance.punct?: PunctKind` (`types.ts`) is a bodiless turn's period, set in `buildUtterances` (`sentence-build.ts`); `turnEnded(utterance, cite = false)` (exported from `scope.ts`) is true for a turn its period ends, and a bid greets (`edgeFrames`, `enterLeft`) only then. The `cite` flag runs `ParseOptions.cite` → `resolve(…, aside, cite)` → `buildResolve` → `Ctx.cite`, `clauseScopes(…, tones, cite)`, `addReadingConstructions(result, out, cite)`. `reading.mjs probe` still shows `reading:greeting`, since `src/interpret/log.ts` `closed()` ends every turn with `.`; `node scripts/reading.mjs azozon` shows the change.

**C3a, as built.** `diagnoseParseError` (`enforce.ts`) calls `raiseFailure(["wNoHost"], tokens, i)` at each token between a `gl-` word and its noun, and at `at - 1` after the last `raiseFailure`; the row's pattern (`at: ["WBeforeOther"]`) picks out the `/w/`. A `/w/` before a noun is typed `WPlainOther` (`wTypeAt`, `mark-context.ts`). `welazem glonumul zodozel vowurol.` still parses (`WPlainGlZ`).

**C3b, as built.** The reader keys every ordinary `/ɡ/` word `slot:adj` (`read-context.ts`); `slot:gl` is gone from `CLASSES`. `word.gl` reads `{ class: "detail:adjective", classKey: "slot:adj", classAnchor: "clause.md#adjectives-ɡ" }` and has no `prefer`; `sentence.turnWord.glAdj` has no `prefer` and takes `min: 1` adjectives. `NpPackage.glAdjs: GPackage[]` and `TurnWordMods.glAdjs: GPackage[]` (`types.ts`) replace `glAdj`. The trace skips the `G` key of a `glPackage*` rule (`GL_PACKAGE`, `construction-trace.ts`), so a `gl-` word traces `word.gl` alone. The realizer writes a plain adjective after its noun (`sentence.npPackage.gPackage`, `prefer: { preferSlot: "afterHost", realize: "beforeNounAdjectives" }`), and as `gl-` only for a term that is a whole verbless body with nothing after its noun (`ListStyle.adjsBefore`, set in `claim.ts`), where a `/ɡ/` ending the body would be its predicate; a call's `gl-` word is written as `/ɡ/` after it (`yalazun golamam.`).

**The engine-diff record.** `tmp/state/engine-diff.json` in this worktree has `head` 8d49ee975, an ancestor of the preflight commit; `git diff --stat 8d49ee975 84d9f7b8f -- src data` is empty, so it stands for the story's start. If `--diff` refuses it after a rebase, save one at the rebased preflight commit in a scratch worktree and diff against that. Expected differences so far: phase 1's (`azozon`, 52 sub additions `X zaloln` from the `nameInstanceSlot` accept witness), any period-less bid example losing its greeting frame (C1b), none from C3a (both forms failed before, with no id), and from C3b: every `slot:gl` detail now `slot:adj`, `sentence.gPackage.G` gone from each `gl-` word's trace, two `gl-` words parsing, and the round trip writing a `gl-` word as `/ɡ/` after its noun.

## Decisions settled

1. **Where two new members' order stops mattering** (D4): in the canonical comparison, not the reader, since the binder family's text order is a pair rule (`joins.md#everything-ua`) that an *every* phrase needs. Autonomous, following `clause.md#direct-object-d`.
2. **`blListItem`'s sentence** (D10): `locative-relations.md`'s, where a hosted list is taught. Autonomous (pages and tools in line).
3. **`reserved.leanL`'s sentence** (D10): `clause.md#role-letters` names the six letters that never take the `l`. Autonomous.
4. **A quote's inside** (D11): decision 1 names a citation at the end of the text, and a quote's inside is not one, so it greets as before: the cite's close ends its words' last turn (C1b). Autonomous, medium.
5. **The id for `/w/` after a `gl-` word** (D9): `wNoHost`, since the `/w/` there is typed `WPlainOther` (it grades nothing) and the row's pattern names that type. Autonomous (following `clause.md#adjective-detail-w`), high.
6. **The probe repro of decision 1**: the conversation log keeps ending every turn with a period, since a spoken turn always ends; the direct read (`node scripts/reading.mjs azozon`) is the repro. Autonomous, medium.
7. **A bid with no period** (`alazuxen`): `conversation-length.md#conversation-length` puts a bid on a greeting, *your own name + period*, so decision 1 covers it: a bid greets only in a turn its period ends (C1b). Autonomous (stated by an owner), medium.

8. **How the `gl-` word and the `/ɡ/` adjective read alike** (D6, D8, D12): both key `slot:adj`, `slot:gl` leaves the table, and the realizer writes one form, the usual `/ɡ/` after the noun, as `realizer.md#canonical-choices` asks of two forms with one meaning (not the leaning's side kept from the source word, which the meaning view cannot carry without the comparison seeing it). Autonomous (following `left-bound-adjectives.md`: the plain form is the usual one), high.
9. **Two `gl-` words before a call** (D12): allowed as before a noun (`glonumul glelazem yalon.`), since the page teaches a call as a noun a `gl-` word leans on. Autonomous, medium.
