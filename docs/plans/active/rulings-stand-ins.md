# rulings-stand-ins: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 2 ended at the context threshold: C2b (item 12) and item 11 of C3 are committed; item 16 (C3b) and C4 are left.

Story `rulings-stand-ins.md`, items 8 and 10 to 16 of `grammar-rulings.md#speech-dependents`, worked as `grammar-rulings.md#how` says.

## Work map

| Item | Definition of Done | Cluster | State |
|------|--------------------|---------|-------|
| D1 | every repro line ran first, batched per tool | preflight | holds |
| D2 | item 8 (rules 1 and 4): Fix it 1 fails with `standInHost`, Fix it 2 witnessed on its row | C1 | holds |
| D3 | item 10 (rule 1): a dropped inner `/z/` | C2 | holds as user decision 1 (b) settles it: the form stays, with accept witnesses, and nothing is rejected |
| D4 | item 11 (rule 6): `thohem blurl` negates the condition | C3 | holds |
| D5 | item 12 (rule 3): `yarl yarth yarn xarth xarn xurth` | C2b | holds: `closed` under D-82 and rejected |
| D6 | item 13 (rule 4): `darlx` on `joinPlural` | C2 | holds |
| D7 | item 14 (rule 4): `gohevem` after `-rl` on `unpickedEnding` | C2 | holds |
| D8 | item 15 (Text, Page): `standInRole` anchors `#stand-in-back`, `/v/` accounted for | C2 | holds |
| D9 | item 16 (rule 6): `zazozon varn zalazun vehohel.` not `noRow` | C3b | open |
| D10 | `grammar-rows --check` for `src/grammar/dependents/`, `unassigned-rows --write` no diff | C4 | open (held after C2b and item 11) |
| D11 | each changed section's stamp confirmed | C4 | open (held after C2b and item 11) |
| D12 | `find.mjs --from REV` lists no broken doc example | C4 | open (0 broken after C1, C2; not run again in phase 2) |
| D13 | `engine-diff --diff` shows only the settled changes | C4 | open, not yet run |
| D14 | the phase report names each item's rule | C4 | open |
| D15 | `npm run verify -- --changed` passes | C4 | open |
| D16 | `npm run build` is clean | C4 | open |

Files of the map still to change, by cluster (with the closed files below, the story's footprint):

- **C3b, item 16**: `src/interpret/translate.ts`, `src/interpret/solve-fns.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `docs/grammar/advanced/stand-in-roles.md`, `docs/grammar/intermediate/stand-in-vowels.md` (a stamp only), `docs/meta/solver.md`, `src/interpret/translate.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/backlog/agent-decisions.tsv` (only when the encoding is review later).
- **C4, views and checks**: the generated blocks on the pages above, `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md`, `src/grammar/ids.generated.ts`, `src/grammar/sets.generated.ts`.

## Done items that hold

- D1: phase 1's preflight ran every repro line; no item was already settled.
- D2: `src/parse/invalid-forms.test.ts` (`zalazun vebumol thezem barl zagayul.` → `standInHost`); the row `standInHost` holds the reject witness, and `shortReplyNoSentence` holds Fix it 2.
- D3: the accept witnesses `zazozon vezuyol balazun darl vehohel.` (`sentence.npPackage.Odo`), `zazozon vowurol thahum blarl vehohel.` (`sentence.hUnitRule.Odo`) and `zazozon valom dorl vehohel.` (`standIn.o`).
- D4: `src/interpret/translate.test.ts` (*row 5: unless (`thohem blurl`) writes the condition negated and swaps its truth pair*); the row `standInHostUndo` holds the `differ` pair against `thohem blarl`, and translation row 5 (`overlay.ohem.th`) states the encoding.
- D5: the row `reserved.standInRole.yx` (`closed`, D-82) with the six spellings as reject witnesses, and two cases of `src/parse/invalid-forms.test.ts` (`yarl zazozon vowurol.`, `zazozon vowurol. xarth zalazun vehohel.` → `standInRole`).
- D6, D7: `darlx` on `joinPlural`, `zazozon vezuyol darl gohevem zalazun vehohel.` on `unpickedEnding`, each with its `stand-in-vowels.md#stand-in` cite.
- D8: `standInRole` and `reserved.standInRole.hwth` cite `#stand-in-back` first, and `reserved.standInRole.v` rejects `varl`, `varm`, `varth`.
- Phase 2's full `verify` passed on the item 11 commit, with `grammar-rows --check` at 0 findings for `stand-in-vowels.ts` and `causation/core.ts`, and `unassigned-rows --write`, `page-readers --write` and `grammar-sets` run after C2b.

## Closed files

`src/parse/mark-context.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/invalid-forms.test.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/fill-ask.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/knowing/core.ts`, `src/grammar/causation/core.ts`, `src/grammar/render-reserved.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-types.ts`, `docs/grammar/beginner/dependents.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/knowing.md`, `docs/grammar/beginner/causation.md`, `docs/grammar/cheat-sheets/linking-clauses.md`, `docs/meta/design-decisions.md`.

## Clusters left

1. **C3b, item 16 (D9).** The solver: a `-rn` verb with its dependent (`zazozon varn zalazun vehohel.`) gets a row and is not left `noRow slot:dependent`. Its files are under the work map; its anchors and repro are under [Facts](#facts).
2. **C4 (D10, D11, D12, D13, D14, D15, D16).** `npm run grammar-rows -- --check`, `--render --write`, `npm run unassigned-rows -- --write`, `npm run grammar-exceptions`, `npm run grammar-sets`, each stamp confirmed, `find.mjs --from REV`, `engine-diff --diff`, `sweep --diff`, the full verify and `npm run build`. The phase report names each item's rule: 8 rules 1 and 4, 10 rule 1 (its intuitive branch, user decision 1), 11 rule 6, 12 rule 3, 13 and 14 rule 4, 15 Text and Page, 16 rule 6.

## Open files

- `src/grammar/dependents/stand-in-vowels.ts`, C3b: `word.reading.standInNamed` or `word.ending.rn` gains item 16's `solve` entry (each has the accept witness `zazozon varn zalazun vehohel.` already). Nothing else is left in it.
- `src/interpret/translate.ts`, C3b: `Translator.term`, the back stand-in near 253 and the `standIn` link's use near 269, is where a dependent's clause term is written. Phase 2 changed only `conditionalPairs` (near 1353).
- `src/interpret/translate.test.ts`, C3b: a case beside *row 5: unless* (near 153), with the `program(...)` helper, then `npm run test-doc-reads -- --write src/interpret/translate.test.ts`.
- `docs/grammar/advanced/stand-in-roles.md`, C3b: `#speech-act-verbs` 31-160, only if item 16's row needs a cite it lacks; its stamp is confirmed after the row change.
- `docs/grammar/intermediate/stand-in-vowels.md`: no prose is left to write; a row change that fails a stamp there is confirmed.
- `docs/meta/solver.md`, C3b: only if item 16 adds a translation row; its *Adding a row* section has the steps, and the page says nothing of item 11's encoding.

## Facts

**Start records.** The `engine-diff` record of the fork exists (phase 2's baseline ran with `--harness`, exit 0), and `npm run sweep -- --save` ran in phase 1 before the first engine edit (`tmp/state/sweep-accounting.json`). `REV` for `find.mjs --from` is the parent of the commit `rulings-stand-ins C1, C2: items 8, 10, 13, 14, 15 settled on their rows`; `node scripts/find.mjs --from HEAD` before that commit listed 0 broken examples.

**What the engine changes are, for `engine-diff --diff`.**

- C1, C2: `hostedType` (`mark-context.ts`) reads any stand-in right after a clause hinge as hosted, and `enforceHostedStandIn` asks the hinge's stand-in for `bl-`, so `thezem barl`, `thahum barl.` and `thohem burl` raise `standInHost`.
- C2b: `enforceStandIn` (`enforce-word.ts`) runs `standInRole`, `reserved.standInRole.hwth`, `reserved.standInRole.v`, then, after the hooked-join guard, `standInClause` and `reserved.standInRole.yx`. The new row rejects any `/y/` word of a `parser.JOIN_SERIES` series on `-rl` `-rm` `-rth` `-rn` (`yarl`, `yorl`, `yuorl`) and any `/x/` one on `-rth` `-rn` (`xarth`, `xaorn`) with `standInRole`, whose message now names `/x/` `/y/`. No source, data or doc file used any of these spellings as Ageben.
- Item 11: in `hinge` (`translate-conditions.ts`), `unless` is the hinge's forward `standIn` link to the condition with `values.series === "u"` (`blurl`, `blurm`). The term is `if(neg(c(Id)), o(Id))`, the outcome's rule reads `fits(P, c(Id)), holds(neg(P))`, and the back rule's head is `Cond`, not `neg(Cond)` (`fillRule`'s `deny: [c]` and `sign: -1`). `Conditional` has an optional `negCond: true`, and `conditionalPairs` (`translate.ts`) pairs an *unless* only with an *unless*, its conditions matched the other way round. MAY inside an *unless* condition returns `noRow`. So `engine-diff` and `sweep --diff` show a changed program for each `thohem blurl` sentence (four on the pages), and nothing else from this item.

**Probes of item 11** (`reading.mjs probe`, 2026-12-16): after `zazozon vowurol thohem blurl zalazun vezuvel.`, `zalazun vezuvel vul.` gives *yes* to `? zazozon vowurol.`, `zalazun vezuvel.` gives *unknown*, and `zazozon vowurol vul.` gives *yes* to `? zalazun vezuvel.`; the sentence asked after itself is *yes*, and after the `blarl` sentence *unknown*, each way.

**Pages.** `stand-in-vowels.md#stand-in-back` has the sentence *`/y/` and `/x/` words fill no role in a sentence, so they take no stand-in ending either: `yarl`, `yarth` and `xarth` are not words.*, which `reserved.standInRole.yx` cites; its agent summary may name only forms the section holds (`-rn` and `xarl` fail `lint:agent-summaries` there). D-82 now reads *No stand-in on `/x/` or `/y/`*. The rows of `standIn.o` and `standIn.u` are homed on `dependents.md#dependent-clauses`, a closed page: a witness or pair added to either fails that page's stamp, so item 11's pair went on `standInHostUndo`. A change to a `solve` table of `causation/core.ts` fails the stamp of `causation.md#if`, confirmed in phase 2. `stand-in-vowels.ts` `prose.pending` keeps two entries of `#stand-in` (the told-to shape), which are not this story's items.

**Repro for item 16** (phase 1 preflight, 2026-12-16): `zazozon varn zalazun vehohel.` → `left t:0.0 noRow slot:dependent`, and so `varn zalazun vehohel.` and `zazozon vorn zalazun vehohel.`. Beside it: `zazozon vezuyol darl zalazun vehohel.` → `holds(ezuyo(z(azozo),d(cl(ehohe(z(alazu))))))`; `zazozon vayebel darn zahelan vehohel.` → `holds(ayebe(z(azozo),d(cl(ehohe(z(ahela))))))`; `zalazun vehohel. zazozon vaorn darth.` → `holds(vaorn(z(azozo),d(cl(ehohe(z(alazu))))))`, so a named verb's atom is its spelling. `src/interpret/read.ts` 818-835 and `src/interpret/read-terms.ts` 174-181 write the `slot:dependent` and `lexReading:standInNamed` links (`link("standIn", "slot:dependent", [clause.dependent.orodo], { to: dependent.id })`).

## Decisions settled

- **Decision 1, a dependent clause with no `/z/`** (the user's, 2026-12-16): (b). The form stays, read as `no-subject.md` reads any sentence; built in C2.
- **Item 15, `/v/`** (autonomous, *Following the grammar*): `#stand-in-back` already said a stand-in takes only `/z/` `/d/` `/b/`, so `varl`, `varm` and `varth` are rejected by rule 1 on the `open` row `reserved.standInRole.v`.
- **Item 8, the cite** (autonomous, *Writing*): `standInHost` cites the `#hinges` sentence that a hinge's stand-in is `blarl` and the reworded Fix it 1 answer.
- **Item 12, `closed`** (review later, high; ledger line `rulings-stand-ins-1`): every stand-in ending on `/y/` and the back and named ones on `/x/` are closed under D-82, widened. No spelling had a reading of its own, and the section already gave a stand-in only `/z/` `/d/` `/b/`.
- **Item 11, the encoding** (autonomous, *Following the grammar*): `stand-in-vowels.md#stand-in` says *unless* is *if … not* and that the sentence after `blurl` is the condition that must not hold, so the term denies the condition slot as a denied outcome denies the outcome's, with no new predicate. MAY inside the condition is left `noRow`, since no page says what it means there.

Open, the owner's to settle in the cluster named:

- **Item 16, the encoding** (C3b; autonomous when it repeats `vaorn`'s pattern, `varn(z(…),d(cl(…)))`, and `sweep --diff` shows only its own `noRow` cleared; review later when it adds a predicate or an inference, `solver.md#adding-a-row`).

## Decisions for the user

None.
