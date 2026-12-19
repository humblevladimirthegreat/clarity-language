# follow-ups-refill-2026-12-17 W2b: the language engine (realizer, parser, forms, game)

## Groups

### parser sentence build

kind `other`, tier `review` (item 23 changes what parses and item 27 edits `docs/grammar/`, always-review), cloud yes, after none

- 2026-12-17 (`speech-act-verb-rows`, phase 3): a speech-act verb inside the sentence after an earlier stand-in is rejected (`zazozon vayebel darl zalazun varn zahelan vehohel.`: `joinlessRun zazozon … zalazun`, also on `main` before the story): `splitUnits` (`src/parse/sentence-build.ts`, about line 309) looks for a speech-act verb over the whole unit list before it looks for a noun stand-in, so it splits at `varn` and leaves `darl` with no sentence; split at whichever stand-in comes first (run the verb loop only up to the first unit `standInIn` or `namedStandInIn` finds), with a case in `src/parse/parse.test.ts` beside *the sentence after a speech-act verb starts right after the verb*.
- 2026-12-17 (`rulings-pages-and-data`, phase 2): `startsContent` in `src/parse/sentence-build.ts` (near line 100) lets a speech-act verb take a verb phrase as its content when `allowsImpliedSubject` holds, but a verb right after such a verb is a joinless run (`zazozon vurn vehohel.` fails with `joinlessRun`, now a reject witness), so that half of the test looks unreachable for a `/v/` host; prove it and drop it from `splitUnits`, keeping it for the noun letters (`dorn vehohel`). Also `stand-in-roles.md#speech-act-verbs` says the content *has its own subject when the chosen content type requires one* without saying which types do (`daern vehohel` parses, `daorn vehohel` does not): a sentence naming them would help.
- 2026-12-18 (`rulings-realizer-variants-claims-frames`, phase 1): `buildNpCoord` in `src/parse/sentence-build.ts` runs the row `hookResumeNoun` (`enforceUnitListHook`, `src/parse/enforce-rows.ts`) on a hook pair inside a join-list member while it builds the tree, not in the enforce layer; the `npPackage` case of `structureVisitor` in `src/parse/enforce-structure.ts` is where the other structure rows run, so a tree built another way would skip the check. Move the call there.

**State at the refill:**
- Item 23: holds. `node scripts/parse.mjs 'zazozon vayebel darl zalazun varn zahelan vehohel.'` is refused (`darl … varn: two nouns of one role, or two verbs, in one clause close with a join word`). `splitUnits` (`src/parse/sentence-build.ts:323`) runs its speech-act verb loop (lines 324-332, `verbalDependentIn` at line 89) over every unit before it looks for a stand-in (line 334, `standInIn` at line 60, `namedStandInIn` at line 114), so it splits at `varn` and `darl` is left with no sentence. The pages state both halves: the sentence after `darl` is its content, and the sentence after a speech-act verb starts right after the verb (`stand-in-roles.md#speech-act-verbs`, line 153: *as after `darl`*), so the nested reading is the stated one.
- Item 27, first half: void. `zazozon vurn vehohel.` parses (`z-Azozon | v-prohibit | v-sit`): the user decision of 2026-12-17 accepted it and withdrew the `joinlessRun` witness (commit `7a76ad72d`), so the verb-phrase half of `startsContent` (line 106) is reachable for a `/v/` host and stays.
- Item 27, second half: holds. `docs/grammar/advanced/stand-in-roles.md:151` says the content *has its own subject when the chosen content type requires one* and names no type. The rule is `IMPLIED_SUBJECT_SERIES` (`src/parse/classify.ts:206`, the series `o`, `u`, `ae`, `ue`, `ua`), read by `allowsImpliedSubject` (line 209). Probes: `zazozon vaern vehohel.` and `zazozon vaorn vehohel.` both parse on `/v/` (the build marks the verb a stand-in); on a noun, `zazozon daorn vehohel.` parses as a plain object (`d-confirmation`), and `zazozon daern vehohel.` is refused as a short reply, since `daern` takes `vehohel` as its content and leaves the main clause no verb.
- Item 136: holds. `buildNpCoord` (`src/parse/sentence-build.ts:573`) calls `enforceUnitListHook` at line 587 on a list item's hook pair, then pushes the pair onto the last package's `adjs` (line 588). The `npPackage` case of `structureVisitor` (`src/parse/enforce-structure.ts:584`, the case at line 664) checks `asOfPerHost` and the hinge stack only. A package's `adjs` hold only `/ɡ/` packages besides that pair (`buildNpPackage`, line 403, builds them from `G` tokens through `buildGPackage`, line 389), so an adj whose word is on `/h/` with a `hosted` is that pair.

**The change.**
1. Item 23. In `splitUnits` (`src/parse/sentence-build.ts:323`), find the first stand-in index (the `findIndex` of line 334) before the verb loop, and run the verb loop (line 324) only over `i` below that index (all units when there is none). Add a case to `src/parse/parse.test.ts` beside *the sentence after a speech-act verb starts right after the verb* (line 284): `zazozon vayebel darl zalazun varn zahelan vehohel.` parses, `darl`'s sentence holds `zalazun varn …`, and `varn`'s holds `zahelan vehohel`.
2. Item 27. Add one sentence to `docs/grammar/advanced/stand-in-roles.md` after line 151 naming the content types that need no subject of their own, by the content names of the series in `IMPLIED_SUBJECT_SERIES` (`src/parse/classify.ts:206`), each by the content name the page gives its vowel, and say that every other type needs one. Leave `startsContent` as it is.
3. Item 136. Delete the `enforceUnitListHook` call and its comment at `src/parse/sentence-build.ts:586-587` (and its import, line 14, if nothing else uses it). In the `npPackage` case (`src/parse/enforce-structure.ts:664`), for each `adj` of `node.pkg.adjs` whose `word.pos === "h"` and that has a `hosted`, call `enforceUnitListHook({ word: adj.word, job: itemHookJob(adj.word), next: { letter: adj.hosted.bound.pos, bl: Boolean(adj.hosted.bound.bl) } }, tables)` (`itemHookJob` is `src/parse/hook-jobs.ts:154`), with the comment moved there.

**Files:** `src/parse/sentence-build.ts`, `src/parse/enforce-structure.ts`, `src/parse/parse.test.ts`, `docs/grammar/advanced/stand-in-roles.md`.

**Proof:**
- `node scripts/parse.mjs 'zazozon vayebel darl zalazun varn zahelan vehohel.'` prints a gloss, no `ERROR`
- `npm test -- src/parse/parse.test.ts src/parse/discourse-hook-rulings.test.ts src/parse/invalid-forms.test.ts src/parse/enforce-rows.test.ts`
- `npm run engine-diff -- --diff` shows only the item 23 sentence's change

### parser restrictor occasions

kind `other`, tier `review` (it changes the reader's view and the round trip's output, always-review), cloud yes, after none

- `src/parse/scope.ts`: a restrictor right after the `/h/` word a list's join shares (`zazozon vowurol veruvol val herulal hal.`) gets no occasion list: `herulal` is the verb list's `shared` word and `hal` sits in its `sharedUnits`, and `restrictorOccasions` reads one unit list at a time, so the reader's frame holds no occasion though the words list one; `bareRestrictor` (`enforceListRestrictors`, `src/parse/enforce-structure.ts`) counts the shared word as the occasion meanwhile (found in `rulings-sakes-restrictors`).

**State at the refill:** holds. `npm run -s realize -- view 'zazozon vowurol veruvol val herulal hal.'` gives a view with no frames at all (`"frames":[]`), the realized text drops `hal` (`zazozon vowurol veruvol val herulal.`), and the trip is `skipped:unread shared:distribute`. `restrictorOccasions` (`src/parse/scope.ts:505`) walks one unit list back from each restrictor; `clauseFrames` (line 521) calls it on `clause.units` only (line 531), so a restrictor in a verb list part's `sharedUnits` (read at line 467) gets no frame, and the part's `shared` `/h/` word before it is never its occasion. The enforce layer already counts that word (`enforceListRestrictors`, `src/parse/enforce-structure.ts:475`, its `lead` argument; `enforceSharedRestrictors`, line 462), so the reading is the one `restrictors.md#only-when-never-hal` states.

**The change.**
1. Give `restrictorOccasions` (`src/parse/scope.ts:505`) an optional `lead: LexWord | undefined`, the `/h/` word a list's join shares right before the units, which starts the run of the first unit's restrictor as `enforceListRestrictors` does (`src/parse/enforce-structure.ts:475-483`).
2. In `clauseFrames` (`src/parse/scope.ts:521`), after line 531, also take the restrictor frames of each verb list part's `sharedUnits`, with the part's last `/h/` `shared` word (not a scale, `isScaleShared`) as `lead`, and build their occasion frames as the claim's are built from `occasions` below line 531.
3. Run `npm run -s realize -- view 'zazozon vowurol veruvol val herulal hal.'`: the view holds a `lexReading:restrictor` frame whose `occasions` hold `herulal`. If the realizer then still drops `hal`, add the restrictor to the shared adverbs it writes (`verbShared` links in `src/realize/claim.ts`, about line 255) only when the change is one line; otherwise note the realizer half as a new follow-up, since the reader's half alone fixes the reported gap.
4. Add a case to `src/parse/scope.test.ts`.

**Files:** `src/parse/scope.ts`, `src/parse/scope.test.ts`.

**Proof:**
- `npm run -s realize -- view 'zazozon vowurol veruvol val herulal hal.' | grep -c occasions` prints at least 1
- `npm test -- src/parse/scope.test.ts`
- `npm run engine-diff -- --diff`

### parser construction trace

kind `other`, tier `review` (it changes the construction ids `find.mjs` and the coverage checks report, always-review), cloud yes, after none

- 2026-12-18 (`prose-in-step-judge-advanced`, phase 1, leaf C4): `digitlessExpClass` in `src/parse/construction-trace.ts` (about lines 61-67) traces a bare negative exponent (`g#e-1`, `growubal`) as `number.exp.landmark` instead of `bareOom`.

**State at the refill:** holds. `digitlessExpClass` (`src/parse/construction-trace.ts:61`) tests `/^e\d/` at line 65, so `e-1` (`growubal`, *parent*, `say-people-places.md:350`) falls through to `landmark` (line 67). The row `number.exp.landmark` (`src/grammar/numbers/special-values.ts:12`) is the digitless exponent `e` / `e-`, with no digits; `number.exp.bareOom` (`src/grammar/numbers/exponents.ts:73`) is *exponent digits with no mantissa* and already accepts `growamol` (`e0`).

**The change.**
1. In `digitlessExpClass` (`src/parse/construction-trace.ts:65`), match a signed exponent too: `/^e-?\d/`.
2. Add `zeyel guvugel growubal blazozon` (or a sentence holding `growubal` from `say-people-places.md:350`) to the `accept` list of `number.exp.bareOom` (`src/grammar/numbers/exponents.ts:73`), beside `growamol`.

**Files:** `src/parse/construction-trace.ts`, `src/grammar/numbers/exponents.ts`.

**Proof:**
- `node scripts/find.mjs --construction number.exp.bareOom` lists a `growubal` example
- `node scripts/find.mjs --construction number.exp.landmark` lists none with `growubal`
- `npm test -- src/parse/construction-registry.test.ts`

### parser ALL(*) state numbers

kind `other`, tier `review` (a parse may change), cloud yes, after none

- 2026-12-18 (`round-trip-disk-caches`, phase 2): the vendored ALL(*) config key (`getATNConfigKey`, `src/parse/allstar/dfa.ts:75`) names ATN states by `stateNumber`, but `removeState` (`src/parse/allstar/atn.ts:641`) splices states out and later states reuse numbers (15892 states, 13389 numbers), so two configs on different states can share a key and a DFA state found by key may hold another state's configs; a prediction may then depend on which texts a process parsed first. Numbering states uniquely after the ATN is built would remove it; check `npm run engine-diff -- --diff` for any parse it changes.

**State at the refill:** holds. `newState` (`src/parse/allstar/atn.ts:612`) numbers a state `atn.states.length` (line 625); `removeState` (line 641) splices a state out (called at line 538), so a later state takes a number already given. `getATNConfigKey` (`src/parse/allstar/dfa.ts:75`) keys a config by `config.state.stateNumber`. `createATN` (`src/parse/allstar/atn.ts:189`) builds the whole ATN before it returns (line 207); `src/parse/allstar/fast-first.test.ts:72` already builds one from rules. The lookahead cache's key hashes each state's number (`docs/meta/parser-pipeline.md`, *The key*), so renumbering misses the cache once and rebuilds it.

**The change.**
1. In `createATN` (`src/parse/allstar/atn.ts:189`), before `return atn` (line 207), renumber every state by its place: `atn.states.forEach((state, i) => { state.stateNumber = i })`. Renumber rather than count up in `newState`, so the numbers stay dense and the cache key stays one hash of the list.
2. Add a test to `src/parse/allstar/fast-first.test.ts`: on the ATN it builds at line 72, the state numbers are unique (`new Set(numbers).size === atn.states.length`).

**Files:** `src/parse/allstar/atn.ts`, `src/parse/allstar/fast-first.test.ts`.

**Proof:**
- `npm test -- src/parse/allstar/fast-first.test.ts`
- `npm run engine-diff -- --diff` (any changed parse is reported in the handoff)

### forms respeller

kind `other`, tier `review` (item 134 changes what a retie writes, always-review), cloud yes, after `hygiene-dead-code-engine` (it edits `src/parse/tokenize.ts`, line 183)

- 2026-12-17 (`forms-drill`, phase 1): `src/forms/parts.ts` imports `posPrefix` and `writtenHookForm` from `src/find/rewrite.ts`, which pulls in `src/find/examples.ts` and the interpreter (an esbuild browser bundle of the two helpers is 2.6 MB); move the two helpers to a leaf module under `src/parse/` and import them from there in both files.
- 2026-12-17 (`forms-drill`, phase 1): `textWords` in `src/forms/respell.ts` repeats the scanning loop of `segmentUtterance` (`src/parse/tokenize.ts`, about line 47) to get each word's offset; let `segmentUtterance` return offsets and have `textWords` call it.
- 2026-12-18 (`forms-word-codes.md` phase 1): `src/forms/retie.ts:98` still respells word by word through `spellParts`, so a retie would not carry a resume or a holder compound with the member it is built on, as the drill's `respelledWords` (`src/forms/respell.ts`) now does.

**State at the refill:**
- Item 31: holds. `src/forms/parts.ts:6` imports `posPrefix` and `writtenHookForm` from `src/find/rewrite.ts` (lines 82 and 88), which imports `src/find/examples.ts` (line 11). The two helpers use only `MorphWord` (`src/parse/types.ts`). Their importers: `src/forms/parts.ts`, `src/forms/respell.ts`, `src/retie/rebuild.ts`, `src/find/edits.ts`, `src/tts/numbers.ts`.
- Item 32: holds. `textWords` (`src/forms/respell.ts:97`) repeats the scan of `segmentUtterance` (`src/parse/tokenize.ts:49`: whitespace, `{` / `}`, tone runs via `toneRunLength`). `segmentUtterance` trims the text first (line 50), so its offsets would be offsets into the trimmed text.
- Item 134: holds. `respellWords` (`src/forms/retie.ts:98`) spells each word through `spellParts` alone (line 106), while `respelledWords` (`src/forms/respell.ts:210`) then tries `spellHolder`, `spellAnchor` and the resume of the latest same-stem word (lines 220-226).

**The change.**
1. Item 31. Move `posPrefix` and `writtenHookForm` from `src/find/rewrite.ts` to a new leaf module `src/parse/written-forms.ts` with `npm run move-decl`, so each importer's import line changes and nothing else.
2. Item 32. Give each `word` segment of `segmentUtterance` (`src/parse/tokenize.ts:49`) its `start` offset in the untrimmed text (add the length of the leading whitespace that `text.trim()` drops at line 50), and rewrite `textWords` (`src/forms/respell.ts:97`) to map the word segments to `{ word, start }`. Check that `textWords`' callers (`respelledWords`, `respellWords`) see the same words and offsets: `npm test -- src/forms/respell.test.ts src/forms/retie.test.ts`.
3. Item 134. Split the per-word body of `respelledWords` (`src/forms/respell.ts:215-228`) into an exported `respellWord(parsed, to, latest)` that returns the new spelling and updates `latest`, and call it from both `respelledWords` and `respellWords` (`src/forms/retie.ts:98`), keeping retie's `UnspelledWord` catch and review line (lines 105-110) around the call. Add a retie case to `src/forms/retie.test.ts`: a text with a resume (`xezem … xezer`) whose stem the trade moves is respelled whole, as the drill's test in `src/forms/respell.test.ts` shows.

**Files:** `src/find/rewrite.ts`, `src/parse/written-forms.ts`, `src/forms/parts.ts`, `src/forms/respell.ts`, `src/forms/retie.ts`, `src/parse/tokenize.ts`, `src/retie/rebuild.ts`, `src/find/edits.ts`, `src/tts/numbers.ts`, `src/forms/respell.test.ts`, `src/forms/retie.test.ts`.

**Proof:**
- `npm run -s deps -- src/forms/parts.ts` shows no import of `src/find/`
- `npm test -- src/forms/respell.test.ts src/forms/retie.test.ts`
- `npm run engine-diff -- --diff` shows no change

### game error cards

kind `other`, tier `review` (it changes the game's error card, always-review), cloud yes, after none

- 2026-12-17 (`rulings-hooks-and-joins`, phase 10): in the game, a first turn that opens with a polar word, a discourse hook or a linker (`yaol.`) is refused by the session, not by `attempt` (`src/game/engine.ts`, which parses the line with `afterSentence`), so its error card has the kind `sentence` and no `anchor`, though the message names `sentence-linkers.md#past-a-period`; a card built from the session's rejection could carry the rejection id and anchor as `attempt`'s does.

**State at the refill:** holds. `attempt` (`src/game/engine.ts:71`) builds a card with the rejection as `kind` and its `anchor` (lines 81-86). A line the session refuses comes back from `run` (`src/interpret/run.ts:377`) as `{ outcome: "parse", error }` with the message only (lines 386 and 402; `TurnResult.error`, line 90), since the log keeps only `error.message` (`appendTurn`, `src/interpret/log.ts:169`, the catch at line 177; `Rejected`, line 78). `perform` (`src/game/engine.ts:276`) then writes `{ kind: "sentence", message }` at line 286. `src/game/engine.test.ts:64` and `:70` test the `confused` line.

**The change.**
1. Give `Rejected` (`src/interpret/log.ts:78`) optional `rejection` and `anchor`, set at line 177 when the error is a `ConstructionError` (its `rejection` and `anchor`, as `src/game/engine.ts:81-83` reads them).
2. Give `TurnResult` (`src/interpret/run.ts:86`) the same two optional fields, filled at line 386 from the caught error and at line 402 from the last `Rejected`.
3. In `perform` (`src/game/engine.ts:286`), build the card as `attempt` does: `kind` is the rejection when there is one, else `sentence`, with `anchor` when there is one.
4. Add a case to `src/game/engine.test.ts`: a first turn `yaol.` gives a `confused` card whose `kind` is the rejection id and whose `anchor` is `sentence-linkers.md#past-a-period`.

**Files:** `src/interpret/log.ts`, `src/interpret/run.ts`, `src/game/engine.ts`, `src/game/engine.test.ts`.

**Proof:**
- `npm test -- src/game/engine.test.ts src/interpret/run.test.ts`

### realizer fill-ask order

kind `other`, tier `review` (a change to realizer output, always-review), cloud yes, after none

- 2026-12-17 (`rulings-realizer-places`, phase 2): the realizer writes a fill-ask's `/v/` blank after the subject (`npm run -s realize -- view 'yel var zazozon.'` gives `yel zazozon var.`), where `questions.md#fill-ask` puts the blank first and shows `yel var zazozon. vowurol.` The row `ask.fillAsk` (`src/grammar/questions/core.ts`) now states the blank's place (`preferSlot: "lead"`) and `bodyPieces` (`src/realize/claim.ts`) reads it for a blank in the `z`, `d` or `b` role; a verb that is the blank is not a role and stays in the `verb` position. Write it first too, with `yel var zazozon.` as a teaching witness of the row and `yel zazozon var.` as a `same` pair, and lower the round-trip ratchets by what moves.

**State at the refill:** holds. `npm run -s realize -- view 'yel var zazozon.'` gives `yel zazozon var.` (trip `ok edge:force`). In `src/realize/claim.ts`, `asksRole` (line 386) and `blankRoles` (line 390) look at the roles only; `blankLead` (line 402) takes only role pieces, and `placeAt(core, BODY_POSITIONS, ["ask.fillAsk"], blankLead)` (line 426) places them where the row `ask.fillAsk` (`src/grammar/questions/core.ts:40`, `prefer: { preferSlot: "lead" }` at line 44) says. A blank verb (`claim.verb.kind === "blank"`) is written in the `verb` position. The row's cite (line 47) is *Put the blank first in the body, and the other words in their statement order after it.*

**The change.**
1. In `src/realize/claim.ts`, treat a blank verb as asked: when `blankFirst` holds and `claim.verb?.kind === "blank"`, take the verb's pieces out of the `verb` position and put them in `blankLead` (line 402) before the role blanks, so `placeAt` at line 426 writes them first; leave a blank verb of a command where it is (`actOrdered === "command"`, line 394).
2. In the row `ask.fillAsk` (`src/grammar/questions/core.ts:40`), add `{ text: "yel var zazozon.", teach: true }` to `accept` and `["yel var zazozon.", "yel zazozon var."]` to `same`.
3. Lower the ratchets by what moves: `npm run round-trip -- --lower` (`docs/meta/realizer.md`, *The ratchet*, step 4).

**Files:** `src/realize/claim.ts`, `src/grammar/questions/core.ts`, `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/realize/claim.test.ts`.

**Proof:**
- `npm run -s realize -- view 'yel var zazozon.' | grep -c 'yel var zazozon'` prints at least 1
- `npm test -- src/realize/claim.test.ts src/round-trip/round-trip-ratchet.test.ts`
- `npm run engine-diff -- --diff`

### realizer terms and binders

kind `other`, tier `review` (a change to realizer output, always-review), cloud yes, after `hygiene-dead-code-engine` (it edits `src/realize/numbers.ts`, line 140)

- 2026-12-17 (`rulings-realizer-gaps`, phase 4): the realizer cannot write a new one after a name (`zazozon vowurol. zwuzel veruvol.`: `npm run realize -- view` gives `gap:noRule slot:newMember: a new one after a name`, `pronounLeaf`, `src/realize/terms-pronoun.ts`), though pronouns.md#a-new-one reads it (*a new thing that name applies to*); writing the pointer with `.new`, as after a literal span, would spell it.
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): the `-n` branch of `lateralWord` (`src/realize/terms.ts`) falls back to a capitalized anchor (`?? …`) with no `// fallback:` marker.
- 2026-12-17 (`rulings-realizer-unread-forms`, phase 2): a tone mark on a two-vowel join (`?zual godozel vowurol.`) stops the realizer on *frame joinSeries:ua*: `binderListOf` (`src/realize/frames-binder.ts`) refuses a binder whose `inner` holds the join word's own tone frame, as `unspecifiedMemberOf` did before this story; a tone on its shared adjective (`zual ?godozel`) stops in `moodWord`.
- 2026-12-18 (`rulings-realizer-labels.md` phase 2): the realizer's fraction decision (`adjective` in `src/realize/terms.ts`, `endsBeforeFraction` in `src/realize/terms-thing.ts`, `isPlainCount` in `src/realize/numbers.ts`) is narrower than the glosser's `isFraction` / `isCountBefore` (`src/parse/morph-gloss.ts`): it takes no noun on **-ln**, no `ra` count, no range's far end count and no `/b/` noun of a hook as the word before a minus number. No doc example or variant has one today; one that does would be a `noSpell` gap on `g-minus-N`.
- 2026-12-18 (prose-in-step-judge-intermediate-2 phase 2): the comment at `src/realize/frames-sake.test.ts:31` cites `feelings.md#how-strong`; the anchor is `#feeling-strength`.

**State at the refill:**
- Item 59: holds. `zazozon vowurol. zwuzel veruvol.` gives `gap:noRule slot:newMember: a new one after a name` at `pronounLeaf` (`src/realize/terms-pronoun.ts:78`, the throw at line 127); the parsed gloss is `z-←episode-agent.same.new`. Line 126 already writes `${pointerLeaf(values, pos)}.new` for a pointer after a literal span or a part.
- Item 68: holds. `lateralWord` (`src/realize/terms.ts:287`), line 299: `leaf("z", anchor, "n", tables)?.slice(2) ?? \`${anchor…}n\`` has no `// fallback:` marker.
- Item 78: holds. `?zual godozel vowurol.` stops with `gap:noRule joinSeries:ua: frame joinSeries:ua` (at `writeFrame`, `src/realize/frames.ts:135`), since `binderListOf` (`src/realize/frames-binder.ts:71`) refuses any inner frame but the join's own denial (line 79); `unspecifiedMemberOf` (line 89) takes the list's own `edge:tone` frame (lines 94-98). `zual ?godozel vowurol.` stops in `moodWord` (`src/realize/terms.ts:340`) with *a edge:tone frame on an adjective*.
- Item 121: holds; no doc example has a failing case today. The realizer's test is `isPlainCount` (`src/realize/numbers.ts:254`: marker `+`, ending `-l`), used by `adjective` (`src/realize/terms.ts:414`, line 417) and `endsBeforeFraction` (`src/realize/terms-thing.ts:61`: a plain noun on `-l`, or a plain count). The glosser's `isFraction` (`src/parse/morph-gloss.ts:230`) also takes a noun on `-ln`, and `isCountBefore` (line 241) a `ra` count.
- Item 117: holds. `src/realize/frames-sake.test.ts:31` cites `feelings.md#how-strong`; the heading is `### How strong {#feeling-strength}` (`docs/grammar/intermediate/feelings.md:237`).

**The change.**
1. Item 59. In `pronounLeaf` (`src/realize/terms-pronoun.ts:126`), write `${pointerLeaf(values, pos)}.new` for a pointer whose antecedent is a named thing too (`copied.kind === "thing" && copied.named`), as for a literal span, since a name has no noun to copy either (`pronouns.md#a-new-one`); fix the comment at lines 123-125 to say so. Add a case to `src/realize/terms-pronoun.test.ts`.
2. Item 68. In `lateralWord` (`src/realize/terms.ts:299`), drop the `?? …` and use `leafOf("z", anchor, "n", tables).slice(2)`, which throws on a miss (fail loudly: a capitalized anchor is no case a `// fallback:` reason allows). If `npm run engine-diff -- --diff` then shows a changed text, the fallback is in use: put it back with a `// fallback:` reason naming that case, and record the case in the handoff.
3. Item 78. In `binderListOf` (`src/realize/frames-binder.ts:79`), let an inner `edge:tone` frame that is the list's own frame pass, with the same `own` test as `unspecifiedMemberOf` (lines 96-97; share it as one helper in the file), so the join word writes the tone. In `moodWord` (`src/realize/terms.ts:340`), write an `edge:tone` frame on a list's shared adjective as the tone mark before the adjective (`tone-marks.md#showing-your-tone`), as on a noun. Add both texts to `src/realize/frames-binder.test.ts`.
4. Item 121. Make the realizer's word-before test the glosser's: extend `isPlainCount` (`src/realize/numbers.ts:254`) to a `ra` count, and `endsBeforeFraction` (`src/realize/terms-thing.ts:61`) and `adjective` (`src/realize/terms.ts:417`) to a noun on `-ln`, a range's far-end count and a hook's `/b/` noun, each where `isFraction` / `isCountBefore` (`src/parse/morph-gloss.ts:230`, `:241`) take it. Write one text per case whose gloss holds `g-minus-N` (check them in one `node scripts/parse.mjs` call) and add them to `src/realize/terms-thing.test.ts`, each spelling back.
5. Item 117. At `src/realize/frames-sake.test.ts:31`, cite `feelings.md#feeling-strength`.

**Files:** `src/realize/terms-pronoun.ts`, `src/realize/terms.ts`, `src/realize/frames-binder.ts`, `src/realize/numbers.ts`, `src/realize/terms-thing.ts`, `src/realize/terms-pronoun.test.ts`, `src/realize/frames-binder.test.ts`, `src/realize/terms-thing.test.ts`, `src/realize/frames-sake.test.ts`, the round-trip ratchet files (`src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`).

**Proof:**
- `npm run -s realize -- view 'zazozon vowurol. zwuzel veruvol.' '?zual godozel vowurol.' 'zual ?godozel vowurol.' | grep -c 'gap:'` prints 0
- `npm test -- src/realize/terms-pronoun.test.ts src/realize/frames-binder.test.ts src/realize/terms-thing.test.ts src/realize/frames-sake.test.ts src/round-trip/round-trip-ratchet.test.ts`
- `npm run engine-diff -- --diff`

### realizer spans and cites

kind `other`, tier `review` (a change to realizer output, always-review), cloud yes, after none

- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): the scan *is the whole gloss one bracketed unit* is written three times in the realizer (`scoped` in `src/realize/terms-clause.ts`, `insideOf` in `src/realize/realize.ts`, `labeled` in `src/realize/details-aside.ts`); one shared helper could replace them.
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): `citeGloss` (`src/realize/terms-quote.ts`) may write a doubled bracket for a cite whose sentence is one bracketed unit, as `asideDetail` did (`h-ASIDE[[in | bl-bank]]`); not probed.
- 2026-12-17 (`rulings-realizer-doc-residue`, phase 1): a mention of several names probably does not spell, since `payloadGloss` (`src/realize/terms-literal.ts`) writes one name as a name and quotes the rest; `fragmentGloss` (`src/realize/terms-quote.ts`) could serve it. Seen in a probe of the spelling, the sentence not run.

**State at the refill:**
- Item 65: holds. The scan *is the whole gloss one bracketed unit* is `scoped` (`src/realize/terms-clause.ts:15`), `insideOf` (`src/realize/realize.ts:153`) and `labeled` (`src/realize/details-aside.ts:21`); `insideOf` returns the inside or `undefined`, the other two the inside or the gloss.
- Item 66: holds, probed. `zazozon d[al blabahal] vezuyol.` parses as `z-Azozon | d-CITE[in | bl-bank] | v-tell`, and the realizer writes `d-CITE[[in | bl-bank]]` (`gap:noSpell unit:writingSpan`): `citeGloss` (`src/realize/terms-quote.ts:30`) wraps the written sentence in a bracket at line 33 without unwrapping a sentence that is one unit.
- Item 67: holds, probed. `zazozon glegon d[onuren alazun] vegugum.` parses as `d-CITE[Onuren | Alazun]`, and the realizer writes `d-CITE["onuren alazun"]` (`gap:noSpell claim`); `zazozon glegon d[onuren] vegugum.` trips `ok`. `payloadGloss` (`src/realize/terms-literal.ts:41`) takes a plain cite as a name only for one word (`citedName`, line 50); `fragmentGloss` (`src/realize/terms-quote.ts:43`) already writes several names as `Onuren | Alazun`.

**The change.**
1. Item 65. Export one helper `bracketInside(gloss: string): string | undefined` from `src/realize/realize.ts` (today's `insideOf`, line 153, renamed), and make `scoped` (`src/realize/terms-clause.ts:15`) and `labeled` (`src/realize/details-aside.ts:21`) call it (`bracketInside(gloss) ?? gloss`). Move it to its own leaf module under `src/realize/` instead if `npm run -s deps -- --split` shows the new imports close a cycle.
2. Item 66. In `citeGloss` (`src/realize/terms-quote.ts:33`), write the sentence's inside when it is one bracketed unit (`bracketInside(written) ?? written`), as `labeled` does for an aside.
3. Item 67. In `payloadGloss` (`src/realize/terms-literal.ts:50`), take a plain cite as names when every word is a lowercase name that `spellsAs` its capital (`spellsAs`, line 56), and write them joined by ` | `, as `fragmentGloss` does (`src/realize/terms-quote.ts:44-46`).
4. Add the two probe texts to `src/realize/terms-quote.test.ts` and `src/realize/terms-literal.test.ts`, each tripping `ok`.

**Files:** `src/realize/realize.ts`, `src/realize/terms-clause.ts`, `src/realize/details-aside.ts`, `src/realize/terms-quote.ts`, `src/realize/terms-literal.ts`, `src/realize/terms-quote.test.ts`, `src/realize/terms-literal.test.ts`, the round-trip ratchet files (`src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`).

**Proof:**
- `npm run -s realize -- view 'zazozon d[al blabahal] vezuyol.' 'zazozon glegon d[onuren alazun] vegugum.' | grep -c 'trip: ok'` prints 2
- `npm test -- src/realize/terms-quote.test.ts src/realize/terms-literal.test.ts src/realize/details-aside.test.ts src/round-trip/round-trip-ratchet.test.ts`
- `npm run engine-diff -- --diff`

## Urgent

None of these groups holds an urgent item; no item of this part is tagged. One untagged item meets the test: item 56 (a date after `uom` + channel) makes a check pass when it should fail, since the round trip is `ok` while the realizer drops the date. It needs a ruling first, so it went to the idea `engine-readings-awaiting-rulings.md` (question 4); the owner may want the urgent refill or the user to see it.

## Dropped

- 2026-12-17 (`forms-inventories`, phase 3): `RESTRICTOR_CORE` in `src/parse/classify.ts` spells the `/h/` / `/w/` restrictor cores (`ual`, `oem`, `uol`, …) as literals, though most are `parser.TIME_JOINS` or `parser.HOOK_EXTRA_NOUN` spellings, which now have form tables under `src/grammar/forms/`. It is no `parser.*` set, so the story left it; make it a form table whose members name those tables (`same`), or read them, so each spelling is written once.

Fixed by story `forms-literal-lint` (done; commit `74d23478d`, *the restrictor cores by job*): `RESTRICTOR_CORE` is gone from `src/parse/classify.ts`, and `isRestrictor` (line 149) reads the series and ending from `parser.JOIN_SERIES` and `parser.WORD_ENDING_CONSTRUCTIONS` through `jobOfFormIn`.

- 2026-12-17 (`rulings-realizer-unread-forms`, phase 2): `yal gar zodozel.` (a predicate join on `-r`, *the dog is something*) realizes as `zodozel var.`, verdict `different` at `claim.predicate.0`: the predicate writer puts the join on `/v/`, not `/ɡ/`.

Fixed: `npm run -s realize -- view 'yal gar zodozel.'` now realizes `zodozel gar.`, the join on `/ɡ/`, and the trip is `ok edge:force`.

## Ideas

### `engine-readings-awaiting-rulings.md` (new, `docs/backlog/ideas/agent-created/`)

- 2026-12-17 (`rulings-pages-and-data`, phase 4): a reply with another hook after a *whose?* question (`yel zodozel om blar vowurol. el blohahal.`) is tied to the blank as its answer (`fillAnswers` in `src/parse/resolve.ts` compares only the letter, `b`), and the reader adds `el` of the house and leaves `om` of the blank open; `fill-ask-jobs.md#whose` says to answer with the hook and the user. Either the answer link needs the blank's own hook, or the reply is `replyLetterMismatch`'s.
- 2026-12-17 (`rulings-realizer-gaps`, phase 1): the hostless ability word on `-n` (`zazozon hodaxan.`) parses and glosses as `hodaxal` does (`h-ABIL-able`), so it would not round-trip, and no page says what `-n` means there; `-m` and now `-r` are marked in the gloss.
- 2026-12-17 (`rulings-realizer-gaps`, phase 2): a date with an exponent of digits (`zazozon g_#5e3 vayebel.`, `zazozon vayebel h_#22,7e3.`, `g_#0e3`) parses and glosses (`g-_#5e3`), but the realizer cannot spell the gloss (`npm run realize -- view`: `gap:noSpell`, *no Ageben form glosses as g-_#5e3*), and no page says what an exponent scales in a date's fields; the story reserved only the digitless exponent on a date (`number.reserved.dateSpecial`).
- 2026-12-17 (`rulings-realizer-gaps`, phase 3): a date on a channel or PLAN after `uom` (`zazozon vowurol uom thevum bl_#22,7.`, `zazozon vowurol uom thagom bl_#22,7.`) is dropped by the realizer (`npm run realize -- view`: realized as `zazozon vowurol uom thevum.`) and the trip is still `ok`, so equal readings does not see the label there either; the reader's view holds only the `hookJob:zone` frame.
- 2026-12-17 (`prose-in-step-judge-beginner`, phase 2): `yel zazozon vowurol` with no final period parses at the end of a text; check whether a question needs its period there.
- 2026-12-17 (`prose-in-step-judge-beginner`, phase 3, leaf C9b): `zazozon vowurol werulal hal.` parses with `werulal` left unread; check whether a `/w/` restrictor before `hal` with nothing after it should be rejected or read.

### `realizer-new-member-landmark-lookup.md` (existing, `docs/backlog/ideas/root-cause/`)

- 2026-12-17 (prose-in-step-judge-beginner phase 5): a new member on a noun's hook landmark does not realize: `zodozel om blodozel vowurol.` gives `slot:newMember: frame slot:newMember`; `hostedNewMember` in `src/realize/frames-binder.ts` looks only at clause details (leaf C15b).

The item is one more case of that idea's cause: `hostedNewMember` (`src/realize/frames-binder.ts:31`) searches one more subset of the places a detail can sit, and the idea's one walk over every detail covers a noun's hook landmark (its Problem names *a relation's hosted phrase* among the places still missing). Probe today: `zodozel om blodozel vowurol.` stops on `gap:noRule slot:newMember: frame slot:newMember`. The owner may add it to that idea's evidence; this refill edits no existing idea.

## Clusters

- `src/parse/sentence-build.ts` (items 23, 27, 136): no shared cause, only a busy file. Item 23 is the order of `splitUnits`' two searches, item 27's live half is a page sentence (its code half is void, the user having accepted `zazozon vurn vehohel.`), and item 136 is where one structure check runs. They share the group *parser sentence build* because they share the file.
- `src/realize/claim.ts` (items 33, 34, 137): no shared cause. Item 33 is a blank verb that `blankLead` does not take (`claim.ts:402`), placed by a row's `preferSlot`; item 137 (the interpreter checker's) is a hook's landmark that `ranks` (`claim.ts:44`) does not order over the subject, placed by the reader's scope order; item 34 (the tooling checker's) is `scripts/lib/changed-scope.ts` leaving out a test, with no realizer cause. Items 33 and 137 both edit `src/realize/claim.ts`, so the synthesizer must put group *realizer fill-ask order* in the same story as the group that takes item 137.
