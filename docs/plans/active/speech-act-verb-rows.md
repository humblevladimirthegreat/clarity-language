# speech-act-verb-rows: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 3 done (C3); phase 4 starts at C4.

Story: `speech-act-verb-rows.md`. Its four decisions carry a **User decision**, so nothing is the user's.

## Work map

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | the nine `-rn` nouns written with the wrapper `sa(V, cl(S))`, the name in `RESERVED`, a test | C1 | holds |
| D2 | the speaker's own act: a translation row, fixture, test, a commit of its own with its ledger line | C2 | holds |
| D3 | `stand-in-roles.md#speech-act-verbs` states decision 2's reading with an example; agent summary and stamp | C3 | holds |
| D4 | a second `/d/` beside an `-rn` verb's sentence is rejected under right-close, on the row with a reject example; the page states the sentence is the verb's object | C3 | holds |
| D5 | the `/b/` before an `-rn` verb on the page, the row's exception, `grammar-exceptions` regenerated, the rejection of the `/b/`-after form names the `/b/`-before form | C3 | holds |
| D6 | the sentence after an `-rn` verb opens as one after `darl` may (`zazozon varn varal balazun.` reads), on the row with an accept example | C3 | holds |
| D7 | classification keys on the rows of what the parser gains; `unassigned-reserved.md` and `design-decisions.md` for each newly rejected spelling | C3 | holds |
| D8 | `npm run sweep -- --diff` shows only this story's changes | C5 | open |
| D9 | `npm run build` passes, `npm run verify -- --since origin/main` reports nothing new | C5 | open |

The sweep counts and the engine-diff record are of the branch's fork (`5c9dba05`). After C3, `sweep --diff` prints only `kept 5499 -> 5504  readings kept` (the new page examples; the second `/d/` form stood in no fixture or page, so no `noRow` count moves), `engine-diff --diff` prints 85 differences, every one *added* (the three new page examples and their substitutions; no existing example moved), and the phase's full `verify` passed.

## Done items that hold

- D1: phase 1, C1. `src/interpret/translate-clauses.test.ts` (*an `-rn` noun keeps its kind of content*) shows the nine nouns in `/z/`, `/d/` and `/b/`, and that `daorn` / `duorn`, `darn` / `darl` and `zarn` / `zarl` give different terms; the story's reproduction now answers `unknown`.
- D2: phase 2, C2, the commit *speech-act-verb-rows C2: decide the speaker's own speech act claims its sentence (agent, medium)*, with ledger line `speech-act-verb-rows-1`. `src/interpret/translate-speech-acts.test.ts` shows the claim, the denial and the clash, and that a reported act, the other six verbs and a question claim nothing; the story's reproduction now prints `clash t:0.0 t:0.1 atom ehohe(z(alazu))`.
- D3: phase 3, C3. The page's paragraph *With yourself as the subject…* and its example `zuwen vuorn zalazun vehohel.`; the agent summary holds the reading, and the stamp is confirmed (*prose changed*).
- D4: phase 3, C3. `src/parse/parse.test.ts` (*a speech-act verb's sentence is its `/d/`, and the person told goes before the verb*) and the reject witness on `word.ending.rn`; the page says *The sentence after the verb is the verb's object…*. The story's reproduction is now `ERROR [joinlessRun] dodozel … varn`.
- D5: phase 3, C3. The page's paragraph *The person told is a plain `/b/` word…* with its example and its link to `/dependents#dependent-clauses`; the row `standInVerbRecipient` and its line in `docs/meta/grammar-exceptions.md`; the same test shows the rejection's message holds `zazozon balazun varn zalazun vehohel.`
- D6: phase 3, C3. `src/parse/parse.test.ts` (*the sentence after a speech-act verb starts right after the verb, on any word*) and the teaching witness `zazozon varn varal balazun.` on `word.ending.rn` and `sentence.vpStandIn.V`; `src/interpret/translate.test.ts` (row 64) shows its term.
- D7: phase 3, C3. `sentence.vpStandIn.V` states `reads.classKey` `slot:dependent`; `standInVerbRecipient` is in `docs/meta/unassigned-reserved.md` (closed, D-100) and D-100 is in `docs/meta/design-decisions.md`. The second `/d/` is `joinlessRun`, a taught rule with no reservation row, as `darl`'s second `/d/` is.

## Closed files

- `src/interpret/translate-helpers.ts`
- `src/interpret/match.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/types.ts`
- `src/interpret/translate-clauses.test.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-speech-acts.ts`
- `src/interpret/translate-speech-acts.test.ts`
- `src/interpret/solve-fns.ts`
- `src/interpret/solve-fns.test.ts`
- `src/interpret/fixtures/solve-speech-acts.txt`
- `src/interpret/fixtures/solve-speech-acts.lp`
- `src/parse/tokens.ts`
- `src/parse/mark-context.ts`
- `src/parse/grammar/vp-rules.ts`
- `src/parse/grammar/unit-rules.ts`
- `src/parse/sentence-grammar.ts`
- `src/parse/sentence-build.ts`
- `src/parse/enforce.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/parse.test.ts`
- `src/parse/invalid-forms.test.ts`
- `src/interpret/predicate-fns.ts`
- `src/interpret/translate.test.ts`
- `src/realize/claim.ts`
- `src/grammar/ids.generated.ts`
- `src/grammar/render-reserved.ts`
- `src/round-trip/round-trip-ratchet-ok.txt`
- `docs/meta/design-decisions.md`
- `docs/meta/unassigned-reserved.md`
- `docs/meta/grammar-exceptions.md`
- `scripts/lib/test-doc-reads.json`

## Clusters left

1. **C4, the style pass** on `docs/grammar/advanced/stand-in-roles.md#speech-act-verbs`, by `style-editor`, wording only, then the checks of *Open files*.
2. **C5, the closing checks (D8, D9):** `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run build`, the full verify.

## Open files

- `docs/grammar/advanced/stand-in-roles.md`: C3 wrote the prose, the agent summary, the row block and the stamp of the section `#speech-act-verbs`. C4's style pass may reword four passages there: the paragraph and example after the `vaorn` / `vuorn` pair (*With yourself as the subject…*, about line 115), the paragraph and example after *as it does after `darl` / `derl`* (about line 143), and the two paragraphs and example after the `darth` example (about line 161). No example is respelled: four are teaching witnesses (`zuwen vuorn zalazun vehohel.`, `zazozon varn varal balazun.`, `zazozon balazun varn zalazun vehohel.`, `zazozon varn zalazun vehohel.`). Then `npm run -s grammar-rows -- --prose docs/grammar/advanced/stand-in-roles.md`, `npm run -s lint:ageben -- docs/grammar/advanced/stand-in-roles.md`, `npm run -s lint:agent-summaries`, `npm run -s grammar-rows -- --render --write docs/grammar/advanced/stand-in-roles.md`, the `--confirm` of the section (through `tail -1`), `npm run -s page-readers -- --write` and `npm run verify -- --changed`.
- `src/grammar/dependents/stand-in-vowels.ts`: its rows are done. Six sentences of the section are quoted by the cites of `word.ending.rn` (lines 368 to 370), `sentence.vpStandIn.V` and `standInVerbRecipient`; a sentence C4 rewords gets its new wording in the row's `quote`, in the same commit, and nothing else in the file changes.

## Facts

- **C1 as built.** The clause term carries the `-rn` noun's vowels: `{ kind: "clause"; reading: Reading; named?: string }` (`src/interpret/types.ts`), set in `read-terms.ts`'s `standInNamed` case from `word.family.series`, absent after `darl` and after an `-rn` verb. `term()` writes `sa(${t.named},cl(…))`; `match()` fits a clause only to one with the same `named`; `sa` is in `RESERVED`. The meaning view (`equal.ts`) is unchanged: it tells the words apart by their links.
- **C2 as built.** `ownActOf(tr, reading, plain)` and `ownActRow(tr, act, ctx)` (`src/interpret/translate-speech-acts.ts`), called from `Translator.claimReading`. The row reads a plain statement (no frame, wrap, channel, motive, grounds, MAY choice or stance list, and not the question) whose `/z/` is the one speaker (`kind: "speaker"`, no plural), whose verb holds its sentence (`verbContent`, `src/interpret/match.ts`) and whose `standIn` link has `values.ending` `rn` and `values.series` `a`, `ao` or `uo`. It writes row 74's rule, `holds(T)` (`when: "claim"`) or `holds(neg(T))` (`when: "deny"`), `T` the content's claim written unasserted, and pools it. A sentence after the verb with a frame, a denial or a list of its own claims nothing and stays row 64's.
- **What the page may say of decision 2** (probed after C2): after `zuwen varn zalazun vehohel.` or `zuwen vaorn zalazun vehohel.`, `? zalazun vehohel.` is `yes`; after `zuwen vuorn zalazun vehohel.` it is `no`; after `varn zalazun vehohel.`, `zazozon vaorn zalazun vehohel.` or `zuwen vorn zalazun vehohel.` it is `unknown`; `zuwen balazun varn zalazun vehohel.` claims the sentence too.
- **Translation table.** Rows 64 (`Translator.claim`) and 74 (`ownActOf`) are on `word.ending.rn`, row 73 (`Translator.term`) on `word.reading.standInNamed`; the next free number is 75. `npm run solve-rows -- 74` prints a row whole. `src/interpret/solve-fns.test.ts` pins the row count at 74.
- **The verbs.** The nine are `varn`, `vern`, `vorn`, `vurn`, `vaorn`, `vuorn`, `vaern`, `vuern`, `vuarn`. After `zazozon varn zalazun vehohel.`, `? zazozon varn zalazun vehohel.` is `yes` and `? zazozon vaorn zalazun vehohel.` is `unknown`; the verb's `/d/` stays the bare `cl(T)`.
- **A golden** is rewritten with `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`; a fixture is any `src/interpret/fixtures/solve-*.txt`, read as one log, its `.lp` beside it. A test's reading ids are `t:0.0`, `t:0.1`, … for the sentences of one speaker.
- **C3 as built, the parser.** `markContext`'s pass `verbStandIn` (`verbStandInTypeAt`, `src/parse/mark-context.ts`) retypes an `-rn` verb to `VStandIn` when a sentence follows: a subject comes right after the verb, or a verb comes later in the clause, before a period, an `/x/` join, an island edge, a turn word or another stand-in. A verb on a verb list stays a plain verb (a verb or `/v/` join before it, or a `/v/` join closing the verbs from it on). The rule `vpStandIn` takes the token and leaves the unit chain at its start, the build gives the verb `reading: "standIn"`, and `splitUnits` splits the clause after it.
- **C3 as built, the rejections.** `enforceOnePerRole(units, standIn?)` (`src/parse/enforce.ts`) throws `joinlessRun` with the detail `dodozel … varn` for a `/d/` phrase in a clause whose dependent hangs on a `/v/` word. `enforceVerbContent(clause)` (`src/parse/enforce-structure.ts`, a key of `PREDICATE_FNS`) throws the new rejection `standInVerbRecipient` when the dependent of a `/v/` word opens on a `/b/` phrase; its message holds the form `zazozon balazun varn zalazun vehohel.`
- **C3 as built, the rows** (`src/grammar/dependents/stand-in-vowels.ts`): `word.ending.rn` (new cites, accept and reject witnesses, row 64's `program`), the construction row `sentence.vpStandIn.V` (`reads.classKey` `slot:dependent`, `classAnchor` `dependents.md#dependent-clauses`) and the reservation row `standInVerbRecipient` (`closed`, `D-100`; its partner's `unlessEnding: ["rn"]` is the line `grammar-exceptions.md` lists). `unassigned-reserved.md` lists it under *Stand-ins and dependents*, by the placement key added to `src/grammar/render-reserved.ts`.
- **C3 as built, the realizer.** `bodyPieces` (`src/realize/claim.ts`) writes the `/b/` pieces with the roles before the verb when the verb holds its sentence (`holdsSentence`), so `zazozon balazun varn zalazun vehohel.` round-trips; the three new page examples are in `src/round-trip/round-trip-ratchet-ok.txt`.
- **Probes after C3:** `zazozon varn varal balazun.`, `zazozon vorn vehohel.`, `zazozon varn hual zalazun vehohel.`, `zazozon varn dodozel zalazun vayebel.`, `zazozon varn vaorn zalazun vehohel.` and `zazozon varn hual balazun varal.` read; `zazozon dodozel varn zalazun vehohel.` is `joinlessRun`; `zazozon varn balazun zalazun vehohel.` and `zazozon varn balazun varal.` are `standInVerbRecipient`; `zazozon vaorn darth.`, `zazozon varn balazun.`, `varn hual zalazun.`, `zazozon varn vowurol val.` and `zazozon varn darl zalazun vehohel.` read as before.
- After prose on the page, a changed witness or cite on a row unsets the section's stamp, and `verify --changed` fails on *Section stamps the rows no longer match* until `--confirm`; it also fails on a stale read-by block until `npm run -s page-readers -- --write`.

## Decisions settled

1. **The wrapper's name** (autonomous, Code shape): `sa`, as the story offers; no root and no encoding name held it.
2. **What counts as the sentence after an `-rn` verb** (autonomous, Following the grammar; medium), for C3. The story says the sentence *opens on any word a sentence after `darl` may open on*, keeps `zazozon varn balazun zalazun vehohel.` rejected, and the page keeps `zazozon vaorn darth.` Settled: a sentence follows an `-rn` verb when the words after the verb hold a `/z/` phrase or a verb, and it then starts right after the verb, on any word a sentence after `darl` opens on. A plain `/b/` right after the verb is refused there, with the `/b/`-before form named (decision 4), since everywhere else a `/b/` right after a verb is that verb's. With no `/z/` phrase and no verb after it (`zazozon vaorn darth.`), the words after the verb stay the verb's own, as they parse today. Reason: [dependent clauses](../../grammar/beginner/dependents.md#dependent-clauses) says a stand-in ends its sentence and the next full sentence is its content; this changes no form that parses today except the second `/d/` of decision 3. The `-rn` nouns keep their own rule (`namedStandInTypeAt`), which the story does not touch.
3. **The second `/d/`'s rejection** (autonomous, Following the grammar), for C3: `joinlessRun`, its detail the `/d/` word and the verb, on the witness `zazozon dodozel varn zalazun vehohel.`
4. **Where the wrapper's vowels come from** (autonomous, Code shape): a `named` field on the clause term, not the link read in `term()` as the story sketches, because `match()` sees claims and no links, and without the field a question about a denial was answered from a confirmation.
5. **A table row for the wrapper** (autonomous, Following the grammar): row 73 on `word.reading.standInNamed`, as `solver.md#adding-a-row` asks of a row that adds a name to `RESERVED`; the decision it carries out is the user's (decision 1), so it has no ledger line.
6. **The own-act row's reach** (review later, Meanings; medium), C2, ledger line `speech-act-verb-rows-1`: the row claims only a sentence after the verb that is a plain clause, and only for the one speaker in a plain statement; every other shape stays as row 64 writes it, as the story leaves the question, hinge, MAY and holder cases. Reason: the content is claimed as a channel's grounds are (`groundsOf`), which reads a plain clause, and a wider reach would need rows the story does not ask for.
7. **Where the own-act row is called** (autonomous, Code shape): in `Translator.claimReading`, beside the grounds and motive rows, not in `Translator.reading()` as the phase 1 handoff sketched, since the row writes beside a claim the body has already written and needs the reading's checked frames.
8. **A fixture pair of its own** (autonomous, Code shape): `solve-speech-acts.txt` and `.lp`, so that `solve-links.lp` does not move.

9. **When a sentence follows an `-rn` verb** (autonomous, Following the grammar; medium), C3, narrowing decision 2: a subject right after the verb, or a verb later in the clause, where decision 2 said *a `/z/` phrase or a verb*. Reason: a `/z/` phrase after other words with no verb is the main clause's own subject today (`varn hual zalazun.`, `vaorn darth zazozon.`), and decision 2's own reason is that no form that parses today changes. A verb past another stand-in is that stand-in's (`zazozon varn darl zalazun vehohel.`).
10. **The rejection of the `/b/` after the verb** (autonomous, Following the grammar), C3: a rejection id of its own, `standInVerbRecipient`, on a `closed` reservation row with `D-100`, since `joinlessRun`'s message cannot name the `/b/`-before form; its detail is the verb and the `/b/` word, and its message holds the form `zazozon balazun varn zalazun vehohel.`
11. **How the row states the exception** (autonomous, Code shape), C3: the row's partner is the rule *a verb may take a plain `/b/` right after it*, with `unlessEnding: ["rn"]`, since the check allows `except` only on a required or forbidden partner; the condition *the verb holds a sentence* stays the predicate `enforceVerbContent`.
12. **A construction of its own** (autonomous, Code shape), C3: the token `VStandIn` and the rule `vpStandIn`, so the grammar stays LR(1) with no gate (`npm run grammar-check` passes) and the unit chain starts again after the verb; its id `sentence.vpStandIn.V` has a row with the key `slot:dependent`.
13. **The realizer's place for the person told** (autonomous, Following the grammar), C3: before the verb when the verb holds its sentence, as the page now teaches; without it the new page example was a round-trip gap and the ratchet failed.

## Decisions for the user

None.
