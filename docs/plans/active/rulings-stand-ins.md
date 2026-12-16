# rulings-stand-ins: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 1: parked at preflight on one decision that is the user's (item 10). No file but this one has changed; the map, the repro output and the facts below are what the next phase starts from.

Story `rulings-stand-ins.md`, items 8 and 10 to 16 of `grammar-rulings.md#speech-dependents`, worked as `grammar-rulings.md#how` says.

## Work map

| Item | Definition of Done | Cluster | State |
|------|--------------------|---------|-------|
| D1 | every repro line ran first, batched per tool | preflight | holds: all eight items reproduce, none already settled ([Facts](#facts)) |
| D2 | item 8 (rules 1 and 4): Fix it 1 fails with `standInHost`, Fix it 2 witnessed on its row | C1 | open |
| D3 | item 10 (rule 1): a dropped inner `/z/` | C2 | open, waits on decision 1 |
| D4 | item 11 (rule 6): `thohem blurl` negates the condition | C3 | open |
| D5 | item 12 (rule 3): `yarl yarth yarn xarth xarn xurth` | C2 | open |
| D6 | item 13 (rule 4): `darlx` on `joinPlural` | C2 | open |
| D7 | item 14 (rule 4): `gohevem` after `-rl` on `unpickedEnding` | C2 | open |
| D8 | item 15 (Text, Page): `standInRole` anchors `#stand-in-back`, `/v/` accounted for | C2 | open |
| D9 | item 16 (rule 6): `zazozon varn zalazun vehohel.` not `noRow` | C3 | open |
| D10 | `grammar-rows --check` for `src/grammar/dependents/`, `unassigned-rows --write` no diff | C4 | open |
| D11 | each changed section's stamp confirmed | C4 | open |
| D12 | `find.mjs --from REV` lists no broken doc example | C4 | open |
| D13 | `engine-diff --diff` shows only the settled changes | C4 | open |
| D14 | the phase report names each item's rule | C4 | open |
| D15 | `npm run verify -- --changed` passes | C4 | open |
| D16 | `npm run build` is clean | C4 | open |

Files of the map, by cluster (the story's footprint):

- **C1, item 8** (size ~20k by `outline --cluster`): `src/grammar/dependents/stand-ins.ts`, `src/parse/mark-context.ts`, `src/parse/enforce-structure.ts`, `src/grammar/fill-ask.ts`, `docs/grammar/beginner/dependents.md`, `src/parse/invalid-forms.test.ts`.
- **C2, items 10, 12, 13, 14, 15** (size ~38k, more when decision 1 is answered (a) or (c)): `src/grammar/dependents/stand-in-vowels.ts`, `docs/grammar/intermediate/stand-in-vowels.md`, `src/parse/enforce-word.ts`, `src/parse/enforce-structure.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/knowing/core.ts`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `src/parse/invalid-forms.test.ts`; under answer (a) or (c) of decision 1 also `docs/grammar/say-people-places.md`, `docs/grammar/beginner/no-subject.md`, `docs/meta/syntax-test-corpus.md`, `src/interpret/fixtures/actions-wizard.txt`, `src/interpret/evaluate.test.ts`, `src/interpret/solve-rounds.test.ts`, `src/parse/resolve.test.ts`, `src/parse/tokens.ts`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet-ok.txt`.
- **C3, items 11 and 16** (size ~27k): `src/interpret/translate-conditions.ts`, `src/interpret/translate.ts`, `src/interpret/solve-fns.ts`, `src/grammar/causation/core.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `docs/grammar/advanced/stand-in-roles.md`, `docs/meta/solver.md`, a new `src/interpret/translate-*.test.ts` or the fixtures under `src/interpret/fixtures/`.
- **C4, views and checks**: the generated blocks on the pages above, `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md`, `src/grammar/ids.generated.ts`, `src/grammar/sets.generated.ts`, `docs/backlog/agent-decisions.tsv`.

## Done items that hold

- D1: phase 1 ran every repro line, one `parse.mjs` call, one `rejection-of` call and one `reading.mjs probe` call; the output is under [Facts](#facts). No item is already settled.

## Closed files

None.

## Clusters left

In order. `src/grammar/dependents/stand-in-vowels.ts` is in C2 and C3: the cluster that runs first lists the other's edits under Open files.

1. **C1, item 8 (D2).** Rule 1: a stand-in right after a clause hinge is hosted whatever its letter, so a plain `/b/` one (`thezem barl`) raises `standInHost`; the reject witness `zalazun vebumol thezem barl zagayul.` goes on `standInHost`, with `dependents.md#beginner-fix-it` or `#hinges` a further cite. Rule 4: `zazozon balazun darl vezuyol zagayul veruvol.` becomes a reject witness of `shortReplyNoSentence` (`src/grammar/fill-ask.ts`), and the sentence of `dependents.md#dependent-clauses` that a stand-in ends its sentence a further cite of that row.
2. **C2, items 10, 12, 13, 14, 15 (D3, D5, D6, D7, D8).** Item 10 as decision 1 is answered. Item 12: see *Decisions settled*, the owner's to settle when the cluster runs. Item 13: `darlx` a reject witness of `joinPlural` (`src/grammar/joins/clauses.ts`), the stand-in section a further cite once it says a stand-in takes no `-x`, and the hand entry of `unassigned-reserved.md` goes. Item 14: the witness `zazozon vezuyol darl gohevem zalazun vehohel.` moves from `unpickedStandIn` to `unpickedEnding` (`src/grammar/knowing/core.ts`), with the section's sentence *Beside any other word, or beside a stand-in on `-rl`, `gohevem` has no reading.* a further cite there. Item 15: `standInRole`'s first cite becomes its `#stand-in-back` sentence, so its block moves to that section, and the section says where `/v/` stands.
3. **C3, items 11 and 16 (D4, D9).** The solver: `thohem blurl` writes the condition negated, and a `-rn` verb with its dependent gets a row.
4. **C4 (D10, D11, D12, D13, D14, D15, D16).** `npm run grammar-rows -- --check`, `--render --write`, `npm run unassigned-rows -- --write`, `npm run grammar-exceptions`, `npm run grammar-sets`, each stamp confirmed, `find.mjs --from REV`, `engine-diff --diff`, the full verify and `npm run build`.

## Open files

None: no file has been edited. Anchors for the first edits, all as of the fork commit:

- `src/grammar/dependents/stand-ins.ts`: `sentence.npPackage.Odo` lines 96-113, `standInHost` lines 141-154.
- `src/grammar/dependents/stand-in-vowels.ts`: the comment on the `/y/` and `/x/` hand entry lines 57-59, `standInRole` 61-76, `reserved.standInRole.hwth` 78-92, `standInClause` 95-110, `unpickedStandIn` 173-190 (the `unpickedEnding` witness on line 188), `word.reading.standInNamed` 261-276, `prose.pending` 306-312 (its first three entries are item 10's).
- `src/parse/mark-context.ts`: `hostedType`, the `lockable` line near 490.
- `src/parse/enforce-structure.ts`: `enforceHostedStandIn` 126-147, `enforceZone` 309-313, `enforceDependentContent` 379-392.
- `src/parse/enforce-word.ts`: `enforceStandInRole` 245-253, `enforceUnpicked` 271-291.
- `src/grammar/fill-ask.ts`: `shortReplyNoSentence` at line 112. `src/grammar/joins/clauses.ts`: `joinPlural` at 147. `src/grammar/knowing/core.ts`: `unpickedEnding` at 52. `src/grammar/causation/core.ts`: `overlay.ohem.th` 14-67.
- `docs/grammar/beginner/dependents.md`: `#dependent-clauses` 59-176 (line 147 says the inner sentence names its `/z/`), `#beginner-fix-it` 633-654.
- `docs/grammar/intermediate/stand-in-vowels.md`: `#stand-in` 27-259 (the three conditions 148-156), `#stand-in-back` 260-410.
- `docs/grammar/advanced/stand-in-roles.md`: `#speech-act-verbs` 31-160.
- `docs/meta/unassigned-reserved.md`: the two hand entries at lines 420-421 (`/y/` and `/x/` stand-ins; `-x` on a stand-in). `docs/meta/design-decisions.md`: D-32 line 34, D-82 line 79.
- `src/interpret/translate.ts`: `Translator.term`, the back stand-in near 253. `src/interpret/translate-conditions.ts`: the conditional term 172-240 and 331. `src/interpret/read.ts` 818-835 and `src/interpret/read-terms.ts` 174-181 write the `slot:dependent` and `lexReading:standInNamed` links.

## Facts

**Start records.** `npm run verify -- --baseline --reuse --snapshot --harness` ended with exit 0 in phase 1, so the `engine-diff` record of the fork exists. `solver.md#adding-a-row` checks a new row with `npm run sweep -- --diff`: run `npm run sweep -- --save` before the first engine edit. `REV` for `find.mjs --from` is the commit before C1's parser change.

**Repro, parse** (`node scripts/parse.mjs --check-lexicon …`, 2026-12-16):

- Item 8: `zalazun vebumol thezem barl zagayul.` → `z-Alazun | v-peek | th-although | b-that-clause | z-guard` (parses). `zazozon balazun darl vezuyol zagayul veruvol.` → the short-reply error, `fill-ask-jobs.md#short-replies`.
- Item 10: `zazozon vezuyol balazun darl vehohel.`, `zazozon valom dorl vehohel.` and `zazozon vowurol thahum blarl vehohel.` all parse.
- Item 12: `yarl`, `yarth`, `yarn` → `y-statement`; `xarth`, `xarn` → `x-none`; `xurth` → `x-no`. In a sentence: `yarl zazozon vowurol.` reads as `yal …`, and `zazozon vowurol. xarth zalazun vehohel.` as `x-and`. So do `yarm`, `yorl`, `yerth`, `yurn`, `xorth`, `xern`, `xorn`, `xurn`, `xerth`, `yaorl`: the parser drops the stand-in ending and reads the act word or the clause join.
- Item 13: `darlx` → the `joinPlural` message, `joins.md#unspecified-member-r-phrase`.
- Item 14: `zazozon vezuyol darl gohevem zalazun vehohel.` → the `unpickedEnding` message, `knowing.md#when-unsure`.
- Item 15: `varl` → `v-that-clause`, `varm` → `v-that-clause.open`, `varth` → `v-and`. In a sentence `zazozon varl zalazun vehohel.` (and `varm`, `vorl`, `vaorl`) fails with `joinlessRun`; `zalazun vehohel. zazozon varth.` parses as `v-none`, and the reader gives `verb list varth()`.

**Repro, `rejection-of`:** `accept` for items 8 (Fix it 1), 10, 12 and 15; `reject shortReplyNoSentence` for Fix it 2; `reject joinPlural` for `darlx`; `reject unpickedEnding` for item 14.

**Repro, `reading.mjs probe --program`:**

- Item 11: `zahelan vozuyel thohem blarl zazozon vowurol.` and `… thohem blurl …` give one program: `holds(if(c(Id),o(Id)))`, `fits(c(Id),owuro(z(azozo)))`, with no `neg` on the condition.
- Item 16: `zazozon varn zalazun vehohel.` → `left t:0.0 noRow slot:dependent`, and so `varn zalazun vehohel.` and `zazozon vorn zalazun vehohel.`.
- Beside them: `zazozon vezuyol darl zalazun vehohel.` → `holds(ezuyo(z(azozo),d(cl(ehohe(z(alazu))))))`; `zazozon vayebel darn zahelan vehohel.` → `holds(ayebe(z(azozo),d(cl(ehohe(z(ahela))))))`; `zalazun vehohel. zazozon vaorn darth.` → `holds(vaorn(z(azozo),d(cl(ehohe(z(alazu))))))`, so a named verb's atom is its spelling. `zazozon vezuyol balazun dorl vehohel.` and `… durl vehohel.` both → `holds(ezuyo(z(azozo),d(cl(ehohe)),b(alazu)))`. `thovam blarl` and `thovam blurl` are `noRow overlay:clause_hinge:th` (not this story's).

**Measured, `node scripts/find.mjs --batch … --count`, grammar pages:** a clause hinge or any `/h/` `/th/` word followed by a plain `/b/` stand-in: 0. A `/y/` or `/x/` word on `-rl` `-rm` `-rth` `-rn`: 1, the `xarl` that `stand-in-vowels.md` line 244 names as no word. A stand-in with `-x`: 0. `gohevem` after `-rl`: 0. `thohem` + `blurl`: 11. A `/v/` word on `-rn`: 63; on `-rl` `-rm` `-rth`: 0.

**Measured, item 10** (no `find.mjs` key holds *the dependent has no `/z/`*, so a text count over `git ls-files`): the grammar pages have 28 dependents with no `/z/` in the told-to shape, and one outside it, `zazozon vowurol thebem blarl dazozon vagobol thul.` (`say-people-places.md` line 631), besides the prose fragment `dorl vehohel` on `stand-in-vowels.md` line 148. Outside the pages, sentences outside the told-to shape: `src/interpret/fixtures/actions-wizard.txt` 4 (`zwal dwol vohel thebem blarl dwor vohexal.` and three like it), `src/interpret/evaluate.test.ts` 4 (`yol vowurol thohem blarl xen varal.`, `yol varal dual gubogal dwal thohem blarl dwar vehohel.`), `src/interpret/solve-rounds.test.ts` 1 (`yel zalazun valom durl vehohel.`), `src/parse/invalid-forms.test.ts` 1, `src/parse/resolve.test.ts` 1, `src/round-trip/round-trip-ratchet-ok.txt` 1, `src/round-trip/variant-ratchet-ok.txt` 13, `docs/meta/syntax-test-corpus.md` 3 (`zuwen thagom vohaham thohem blarl verulal.`, *if it rains*). Their glosses: `[th-only-if | bl-that-clause] | d-←tag.O | v-open-able`, `[th-if | bl-that-clause] | v-rain`, `[th-only-if | bl-that-clause] | d-Azozon | v-crutch | th-not`.

**Engine sites.** `hostedType` (`src/parse/mark-context.ts`) reads a stand-in after an `/h/` host as hosted only when it is `bl-` or not on `/b/` (`lockable`), which is why `thezem barl` escapes `enforceHostedStandIn`; that function's two `standInHost` tests pass a `/b/` stand-in on `a` without asking for `bl-`. `enforceStandInRole` runs the rows `standInRole`, `reserved.standInRole.hwth` and `standInClause` with `enforceWordRow`, so a wider `letters` or `endings` on a row may be all item 12 needs. `enforceUnpicked` throws `unpickedEnding` for a stand-in not on `-rm` (line 291).

**Rows.** `token.standIn` and `word.reading.standIn` take any letter on `-rl` `-rm`; `word.reading.standInNamed` and `word.ending.rn` take `/z/` `/d/` `/b/` `/v/` on `-rn`. `standInClause` is `closed` under D-82, whose entry names only the forward `/x/` stand-ins and whose reason (*a stand-in fills a role, and `/x/` marks no role*) holds for `/y/` and for `-rth` `-rn` too. The sentence of `#stand-in-back` that `standInRole` cites already says a stand-in *takes only the letters that hold a participant (`/z/`, `/d/`, `/b/`)*.

## Decisions settled

None yet. Open ones that are the owner's, each settled in the cluster named:

- **Item 12, `allowed` or `closed`** (C2; review later, since the class is not clear and rule 3's other branch is review later). Recommendation (high): `closed`, each spelling a reject witness under `standInRole`'s rejection, with D-82 widened to every stand-in ending on `/x/` and `/y/`. No spelling has a reading of its own: the parser reads each as the act word or the clause join with the ending dropped, and the cited sentence of `#stand-in-back` already rules them out. The hand entry of `unassigned-reserved.md` becomes generated.
- **Item 15, what the section says of `/v/`** (C2; autonomous, *Pages and tools in line*). The section states that on `/v/` a stand-in ending is only the named `-rn`; whether `varl`, `varm` and `varth` also become reject witnesses (rule 1) is settled with the probe above: in a sentence the first two already fail with `joinlessRun`, and `varth` parses as an empty verb list.
- **Item 16, the encoding** (C3; autonomous when it repeats `vaorn`'s pattern, `varn(z(…),d(cl(…)))`, and `sweep --diff` shows only its own `noRow` cleared; review later when it adds a predicate or an inference, `solver.md#adding-a-row`).
- **Item 11** is stated by the story: the condition is negated, a `neg` the row lacked. Not open.

## Decisions for the user

1. **A dependent clause with no `/z/` outside the told-to instruction.** Item 10 and the Definition of Done reject it everywhere but after `dorl` / `durl` in the outer `/d/` with one plain `/b/`. The repro confirms the parser accepts it, but the form is not only a slip: it is how the tree says *if it rains* (`thohem blarl verulal`), *only if it can be opened* (`thebem blarl dwor vohexal`, four action descriptions of the wizard fixtures) and *needs no one's support* (`say-people-places.md`), the reading `no-subject.md` teaches for any sentence. About 28 engine sentences and one page example use it ([Facts](#facts)).
   - (a) Reject it as the Definition of Done says. A dependent then always names its `/z/`; a passive or weather dependent needs a doer written in, the wizard's action descriptions change what they say (*only if someone can open it*), and the fixtures, the ratchet lines and the page example are rewritten.
   - (b) Rule 1's intuitive branch: the form stays, read as `no-subject.md` reads it (nothing said about who acts), and only the told-to shape reads the one told. `stand-in-vowels.md#stand-in` and `dependents.md#dependent-clauses` say so, with *write the name again* kept as advice for *wants to walk*; the rows gain the accept witnesses, the first and third `pending` entries of `stand-in-vowels.ts` go, and the Definition of Done's rejection for item 10 is dropped.
   - (c) Reject it only after `dorl` / `durl` outside the told-to shape (`zazozon valom dorl vehohel.`), where an instruction names neither a doer nor a person told, and keep it after `darl`, `derl` and a hinge.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). A learner who knows `no-subject.md` writes *if it rains* and *if it is opened* this way unprompted, the engine already reads it as that page says, and no page gives a cost for it; (a) takes the passive out of every dependent to catch one slip, and (c) keeps most of the gain of (a) but still rejects *wishes it to be opened*.
