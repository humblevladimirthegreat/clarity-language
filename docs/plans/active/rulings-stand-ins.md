# rulings-stand-ins: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 1 ended at the context threshold: C1 and C2 are committed but for item 12, which is a cluster of its own (C2b); C3 and C4 are left.

Story `rulings-stand-ins.md`, items 8 and 10 to 16 of `grammar-rulings.md#speech-dependents`, worked as `grammar-rulings.md#how` says.

## Work map

| Item | Definition of Done | Cluster | State |
|------|--------------------|---------|-------|
| D1 | every repro line ran first, batched per tool | preflight | holds |
| D2 | item 8 (rules 1 and 4): Fix it 1 fails with `standInHost`, Fix it 2 witnessed on its row | C1 | holds |
| D3 | item 10 (rule 1): a dropped inner `/z/` | C2 | holds as user decision 1 (b) settles it: the form stays, with accept witnesses, and nothing is rejected |
| D4 | item 11 (rule 6): `thohem blurl` negates the condition | C3 | open |
| D5 | item 12 (rule 3): `yarl yarth yarn xarth xarn xurth` | C2b | open |
| D6 | item 13 (rule 4): `darlx` on `joinPlural` | C2 | holds |
| D7 | item 14 (rule 4): `gohevem` after `-rl` on `unpickedEnding` | C2 | holds |
| D8 | item 15 (Text, Page): `standInRole` anchors `#stand-in-back`, `/v/` accounted for | C2 | holds |
| D9 | item 16 (rule 6): `zazozon varn zalazun vehohel.` not `noRow` | C3 | open |
| D10 | `grammar-rows --check` for `src/grammar/dependents/`, `unassigned-rows --write` no diff | C4 | open (held after C1, C2) |
| D11 | each changed section's stamp confirmed | C4 | open (held after C1, C2) |
| D12 | `find.mjs --from REV` lists no broken doc example | C4 | open (0 broken after C1, C2) |
| D13 | `engine-diff --diff` shows only the settled changes | C4 | open, not yet run |
| D14 | the phase report names each item's rule | C4 | open |
| D15 | `npm run verify -- --changed` passes | C4 | open |
| D16 | `npm run build` is clean | C4 | open |

Files of the map still to change, by cluster (with the closed files below, the story's footprint):

- **C2b, item 12** (about 6k): `src/grammar/dependents/stand-in-vowels.ts`, `src/parse/enforce-word.ts`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `src/parse/invalid-forms.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/backlog/agent-decisions.tsv`.
- **C3, items 11 and 16** (about 27k): `src/interpret/translate-conditions.ts`, `src/interpret/translate.ts`, `src/interpret/solve-fns.ts`, `src/grammar/causation/core.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `docs/grammar/advanced/stand-in-roles.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/meta/solver.md`, a new `src/interpret/translate-*.test.ts` or the fixtures under `src/interpret/fixtures/`.
- **C4, views and checks**: the generated blocks on the pages above, `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md`, `src/grammar/ids.generated.ts`, `src/grammar/sets.generated.ts`.

## Done items that hold

- D1: phase 1's preflight ran every repro line; no item was already settled.
- D2: `src/parse/invalid-forms.test.ts` (`zalazun vebumol thezem barl zagayul.` → `standInHost`); the row `standInHost` holds the reject witness, and `shortReplyNoSentence` holds Fix it 2 (`grammar-rows --check`, 0 findings).
- D3: the accept witnesses `zazozon vezuyol balazun darl vehohel.` (`sentence.npPackage.Odo`), `zazozon vowurol thahum blarl vehohel.` (`sentence.hUnitRule.Odo`) and `zazozon valom dorl vehohel.` (`standIn.o`, with a `differ` pair against the form that names its `/z/`).
- D6, D7: `darlx` on `joinPlural`, `zazozon vezuyol darl gohevem zalazun vehohel.` on `unpickedEnding`, each with its `stand-in-vowels.md#stand-in` cite.
- D8: `standInRole` and `reserved.standInRole.hwth` cite `#stand-in-back` first, and the new `reserved.standInRole.v` rejects `varl`, `varm`, `varth`.
- Phase 1's full `verify` passed on the C1, C2 commit, and `npm run grammar-check` passed after the `mark-context.ts` change.

## Closed files

`src/parse/mark-context.ts`, `src/parse/enforce-structure.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/fill-ask.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/knowing/core.ts`, `src/grammar/render-reserved.ts`, `docs/grammar/beginner/dependents.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/knowing.md`, `docs/grammar/cheat-sheets/linking-clauses.md`.

## Clusters left

1. **C2b, item 12 (D5).** A review-later decision, so its own commit, `rulings-stand-ins: decide the /y/ and /x/ stand-in spellings closed (agent, high)`, with a line of `docs/backlog/agent-decisions.tsv` ([Decisions settled](#decisions-settled) has the ruling). Its edits are under [Open files](#open-files). Then `npm run grammar-sets`, `npm run grammar-rows -- --render --write`, `--confirm stand-in-vowels.md#stand-in-back`, `npm run unassigned-rows -- --write`, `npm run page-readers -- --write`.
2. **C3, items 11 and 16 (D4, D9).** The solver: `thohem blurl` writes the condition negated, and a `-rn` verb with its dependent gets a row.
3. **C4 (D10, D11, D12, D13, D14, D15, D16).** `npm run grammar-rows -- --check`, `--render --write`, `npm run unassigned-rows -- --write`, `npm run grammar-exceptions`, `npm run grammar-sets`, each stamp confirmed, `find.mjs --from REV`, `engine-diff --diff`, `sweep --diff`, the full verify and `npm run build`.

## Open files

- `src/grammar/dependents/stand-in-vowels.ts`. C2b: a row `reserved.standInRole.yx` after `reserved.standInRole.v`, shaped as that row is (`shape: "word"`, `rejection: "standInRole"`, `slotsList: "rejected"`), with `slots: [{ letters: ["y"], set: "parser.JOIN_SERIES", endings: ["rl", "rm", "rth", "rn"] }, { letters: ["x"], set: "parser.JOIN_SERIES", endings: ["rth", "rn"] }]`, `status: "closed"`, `decision: "D-82"`, an `advice`, the reject witnesses `yarl yarth yarn xarth xarn xurth` and one in a sentence, and a cite of the sentence C2b adds to `#stand-in-back`; the comment above `standInRole` (*The hand entry's `/y/` and `/x/` spellings … stay a hand entry*) is reworded, and `standInRole`'s `message` may name `/x/` `/y/`. C3: `word.reading.standInNamed` or `word.ending.rn` gains item 16's `solve` entry, and the `thohem blurl` sentence its row.
- `src/parse/enforce-word.ts`, C2b: in `enforceStandIn`, `enforceWordRow("reserved.standInRole.yx", word, tables)` after the hooked-join guard, beside `standInClause`; the doc comment above names the row.
- `docs/grammar/intermediate/stand-in-vowels.md`. C2b: in `#stand-in-back`, after the sentence *A verb holds no participant, so `/v/` takes no `-rl`, `-rm` or `-rth`: …*, one sentence that a `/y/` or `/x/` word opens a sentence and fills no role in it, so `yarl`, `yarth` and `xarth` are not words, and the same in the section's agent summary. C3: the `thohem blurl` sentence of `#stand-in` only if item 11's row needs a cite it lacks.
- `docs/meta/design-decisions.md`, C2b: D-82 widened from *No forward stand-in on `/x/`* to every stand-in ending on `/x/` and `/y/`, naming `standInRole` for the new spellings.
- `docs/meta/unassigned-reserved.md`, C2b: the hand entry *forward, back and named stand-ins (`-rl` `-rm` `-rth` `-rn`) on `/y/` …* in § Stand-ins and dependents goes; the generated entry replaces it.
- `src/parse/invalid-forms.test.ts`, C2b: a case or two beside the `standInRole` cases added after `thahum darl` (`yarl zazozon vowurol.`, `zazozon vowurol. xarth zalazun vehohel.`), then `npm run test-doc-reads -- --write src/parse/invalid-forms.test.ts`.
- C3's first anchors, as of the fork commit: `src/grammar/causation/core.ts` `overlay.ohem.th` 14-67; `src/interpret/translate.ts` `Translator.term`, the back stand-in near 253; `src/interpret/translate-conditions.ts` the conditional term 172-240 and 331; `src/interpret/read.ts` 818-835 and `src/interpret/read-terms.ts` 174-181 write the `slot:dependent` and `lexReading:standInNamed` links; `docs/grammar/advanced/stand-in-roles.md` `#speech-act-verbs` 31-160.

## Facts

**Start records.** The `engine-diff` record of the fork exists (baseline with `--harness`, exit 0), and `npm run sweep -- --save` ran before the first engine edit (`tmp/state/sweep-accounting.json`). `REV` for `find.mjs --from` is the parent of the commit `rulings-stand-ins C1, C2: items 8, 10, 13, 14, 15 settled on their rows`; `node scripts/find.mjs --from HEAD` before that commit listed 0 broken examples.

**What C1 and C2 changed in the engine.** `hostedType` (`mark-context.ts`) reads any stand-in right after a clause hinge (`overlay.kind === "clause_hinge"`, so `herom` *while* too) as hosted, and `enforceHostedStandIn` asks the hinge's stand-in for `bl-` (`!bound.bl`), so `thezem barl`, `thahum barl.` and `thohem burl` raise `standInHost`; `thevemem barl …` (a stance word that is no hinge) still parses. `enforceStandIn` (`enforce-word.ts`) runs `standInRole`, `reserved.standInRole.hwth`, `reserved.standInRole.v`, then `standInClause` after the hooked-join guard. A reservation row first cited at `stand-in-vowels.md#stand-in-back` is placed by the `PLACEMENT` key `dependents|stand-in-vowels.md#stand-in-back` (`render-reserved.ts`), which exists now.

**The lexer** reads `yarl`, `xarth`, `varl` and the like as a `joinMarker` word with the series as `family.series` and the ending `rl` / `rm` / `rth` / `rn`, so a `word` row's slot with `set: "parser.JOIN_SERIES"` picks them out, two-vowel series included (`yaorl`). `xaorth` is already a word error.

**Pages.** `dependents.md#dependent-clauses` and `stand-in-vowels.md#stand-in` say an inner sentence with no `/z/` word says nothing about who does it, linking `no-subject.md#no-subject`; only the told-to shape reads the one told. `stand-in-vowels.ts` `prose.pending` keeps two entries of `#stand-in` (*A stand-in gives the person told an instruction only when all three of these hold:* and *When a stand-in gives the person told an instruction, you may leave out the inner `/z/` …*): the reader leaves the dependent's subject empty in every shape, which is not one of this story's items. The `standInRole` message reads *… there is no stand-in on /ɡ/ /h/ /w/ /th/, and none on /v/ but a named -rn verb …*.

**Repro for the items left** (phase 1 preflight, 2026-12-16):

- Item 11: `zahelan vozuyel thohem blarl zazozon vowurol.` and `… thohem blurl …` give one program, `holds(if(c(Id),o(Id)))`, `fits(c(Id),owuro(z(azozo)))`, with no `neg` on the condition. `thovam blarl` and `thovam blurl` are `noRow overlay:clause_hinge:th` (not this story's).
- Item 12: `yarl`, `yarth`, `yarn` → `y-statement`; `xarth`, `xarn` → `x-none`; `xurth` → `x-no`. `yarl zazozon vowurol.` reads as `yal …`, and `zazozon vowurol. xarth zalazun vehohel.` as `x-and`. No source, data or doc file uses any of these spellings as Ageben (one `grep -rnoE` over `src`, `scripts`, `data`, `docs`).
- Item 16: `zazozon varn zalazun vehohel.` → `left t:0.0 noRow slot:dependent`, and so `varn zalazun vehohel.` and `zazozon vorn zalazun vehohel.`. Beside it: `zazozon vezuyol darl zalazun vehohel.` → `holds(ezuyo(z(azozo),d(cl(ehohe(z(alazu))))))`; `zazozon vayebel darn zahelan vehohel.` → `holds(ayebe(z(azozo),d(cl(ehohe(z(ahela))))))`; `zalazun vehohel. zazozon vaorn darth.` → `holds(vaorn(z(azozo),d(cl(ehohe(z(alazu))))))`, so a named verb's atom is its spelling.

## Decisions settled

- **Decision 1, a dependent clause with no `/z/`** (the user's, 2026-12-16): (b). The form stays, read as `no-subject.md` reads any sentence; built in C2.
- **Item 15, `/v/`** (autonomous, *Following the grammar*): `#stand-in-back` already said a stand-in takes only `/z/` `/d/` `/b/`, so `varl`, `varm` and `varth` are rejected by rule 1 on the `open` row `reserved.standInRole.v`; the section's new sentence names them, and names no Advanced form.
- **Item 8, the cite** (autonomous, *Writing*): `standInHost` cites the `#hinges` sentence that a hinge's stand-in is `blarl` and the reworded Fix it 1 answer.

Open, the owner's to settle in the cluster named:

- **Item 12, `allowed` or `closed`** (C2b; review later, since rule 3's other branch is review later). Recommendation (high): `closed` under D-82 widened to every stand-in ending on `/x/` and `/y/`. No spelling has a reading of its own: the parser reads each as the act word or the clause join with the ending dropped, and `#stand-in-back` already rules them out.
- **Item 16, the encoding** (C3; autonomous when it repeats `vaorn`'s pattern, `varn(z(…),d(cl(…)))`, and `sweep --diff` shows only its own `noRow` cleared; review later when it adds a predicate or an inference, `solver.md#adding-a-row`).
- **Item 11** is stated by the story: the condition is negated, a `neg` the row lacked. Not open.

## Decisions for the user

None.
