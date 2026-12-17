# speech-act-verb-rows: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2 done (C2); phase 3 starts at C3.

Story: `speech-act-verb-rows.md`. Its four decisions carry a **User decision**, so nothing is the user's.

## Work map

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | the nine `-rn` nouns written with the wrapper `sa(V, cl(S))`, the name in `RESERVED`, a test | C1 | holds |
| D2 | the speaker's own act: a translation row, fixture, test, a commit of its own with its ledger line | C2 | holds |
| D3 | `stand-in-roles.md#speech-act-verbs` states decision 2's reading with an example; agent summary and stamp | C3 | open |
| D4 | a second `/d/` beside an `-rn` verb's sentence is rejected under right-close, on the row with a reject example; the page states the sentence is the verb's object | C3 | open |
| D5 | the `/b/` before an `-rn` verb on the page, the row's exception, `grammar-exceptions` regenerated, the rejection of the `/b/`-after form names the `/b/`-before form | C3 | open |
| D6 | the sentence after an `-rn` verb opens as one after `darl` may (`zazozon varn varal balazun.` reads), on the row with an accept example | C3 | open |
| D7 | classification keys on the rows of what the parser gains; `unassigned-reserved.md` and `design-decisions.md` for each newly rejected spelling | C3 | open |
| D8 | `npm run sweep -- --diff` shows only this story's changes | C5 | open |
| D9 | `npm run build` passes, `npm run verify -- --since origin/main` reports nothing new | C5 | open |

The sweep counts (`npm run sweep -- --save`) and the engine-diff record (`npm run engine-diff -- --save --reuse`, on `5c9dba05`) were saved before the first edit. After C2, `sweep --diff` says *no change since the save*, and the phase's full `verify` passed.

## Done items that hold

- D1: phase 1, C1. `src/interpret/translate-clauses.test.ts` (*an `-rn` noun keeps its kind of content*) shows the nine nouns in `/z/`, `/d/` and `/b/`, and that `daorn` / `duorn`, `darn` / `darl` and `zarn` / `zarl` give different terms; the story's reproduction now answers `unknown`.
- D2: phase 2, C2, the commit *speech-act-verb-rows C2: decide the speaker's own speech act claims its sentence (agent, medium)*, with ledger line `speech-act-verb-rows-1`. `src/interpret/translate-speech-acts.test.ts` shows the claim, the denial and the clash, and that a reported act, the other six verbs and a question claim nothing; the story's reproduction now prints `clash t:0.0 t:0.1 atom ehohe(z(alazu))`.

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

## Clusters left

1. **C3, the parser and the page (D3, D4, D5, D6, D7).** `src/parse/sentence-build.ts`, `src/parse/mark-context.ts`, `src/parse/enforce.ts`, `src/parse/classify.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/joins/lists.ts`, `src/grammar/ids.generated.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/parse.test.ts`, `src/interpret/read-clauses.test.ts`, `src/interpret/translate.test.ts`, `docs/grammar/advanced/stand-in-roles.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `docs/meta/grammar-exceptions.md`, `scripts/lib/test-doc-reads.json`, `docs/grammar/cheat-sheets/linking-clauses.md` (only if a generated block moves). About 14k by `outline --cluster`; C2, sized 6k, took about 100k of context, so C3 is a phase of its own.
2. **C4, the style pass** on `docs/grammar/advanced/stand-in-roles.md#speech-act-verbs`, by `style-editor`, then the stamp confirmed again.
3. **C5, the closing checks (D8, D9):** `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run build`, the full verify.

## Open files

- `src/grammar/dependents/stand-in-vowels.ts`: row `word.reading.standInNamed` (line 306) has table row 73, done. Row `word.ending.rn` (line 333) has its `solve` as a list, table rows 64 and 74, done. C3 adds to that row the reject witness of the second `/d/`, the accept witness `zazozon varn varal balazun.`, the `/b/` exception and the new cites, and rewords the last sentence of row 64's `program` (line 342 on: *A clause that also names a `/d/` of its own has no row*), which the parser's rejection makes untrue.
- `src/interpret/translate.test.ts`: line 179 asserts `noRow slot:dependent` for `zazozon dodozel varn zalazun vehohel.`; C3's rejection of the second `/d/` replaces that assertion (the sentence no longer parses).
- `docs/grammar/advanced/stand-in-roles.md`: only its generated row block and stamp moved (C1, C2). C3 writes the prose in one pass: decision 2's reading with an example after the `varn` / `vorn` pair (line 57 says *make that speech act or report it*); the sentence after the verb is its object, so no other `/d/` (near line 120, the `darth` paragraph); the `/b/` before the verb, with a link to `/dependents#dependent-clauses`; the sentence after the verb with no `/z/` (line 116 holds *has its own subject when the chosen content type requires one*, which stays); then the agent summary (line 32), `npm run grammar-rows -- --render --write docs/grammar/advanced/stand-in-roles.md` and `--confirm stand-in-roles.md#speech-act-verbs`.
- `scripts/lib/test-doc-reads.json`: C3 records each test it adds or edits with `npm run test-doc-reads -- --write FILE…`.

## Facts

- **C1 as built.** The clause term carries the `-rn` noun's vowels: `{ kind: "clause"; reading: Reading; named?: string }` (`src/interpret/types.ts`), set in `read-terms.ts`'s `standInNamed` case from `word.family.series`, absent after `darl` and after an `-rn` verb. `term()` writes `sa(${t.named},cl(…))`; `match()` fits a clause only to one with the same `named`; `sa` is in `RESERVED`. The meaning view (`equal.ts`) is unchanged: it tells the words apart by their links.
- **C2 as built.** `ownActOf(tr, reading, plain)` and `ownActRow(tr, act, ctx)` (`src/interpret/translate-speech-acts.ts`), called from `Translator.claimReading`. The row reads a plain statement (no frame, wrap, channel, motive, grounds, MAY choice or stance list, and not the question) whose `/z/` is the one speaker (`kind: "speaker"`, no plural), whose verb holds its sentence (`verbContent`, `src/interpret/match.ts`) and whose `standIn` link has `values.ending` `rn` and `values.series` `a`, `ao` or `uo`. It writes row 74's rule, `holds(T)` (`when: "claim"`) or `holds(neg(T))` (`when: "deny"`), `T` the content's claim written unasserted, and pools it. A sentence after the verb with a frame, a denial or a list of its own claims nothing and stays row 64's.
- **What the page may say of decision 2** (probed after C2): after `zuwen varn zalazun vehohel.` or `zuwen vaorn zalazun vehohel.`, `? zalazun vehohel.` is `yes`; after `zuwen vuorn zalazun vehohel.` it is `no`; after `varn zalazun vehohel.`, `zazozon vaorn zalazun vehohel.` or `zuwen vorn zalazun vehohel.` it is `unknown`; `zuwen balazun varn zalazun vehohel.` claims the sentence too.
- **Translation table.** Rows 64 (`Translator.claim`) and 74 (`ownActOf`) are on `word.ending.rn`, row 73 (`Translator.term`) on `word.reading.standInNamed`; the next free number is 75. `npm run solve-rows -- 74` prints a row whole. `src/interpret/solve-fns.test.ts` pins the row count at 74.
- **The verbs.** The nine are `varn`, `vern`, `vorn`, `vurn`, `vaorn`, `vuorn`, `vaern`, `vuern`, `vuarn`. After `zazozon varn zalazun vehohel.`, `? zazozon varn zalazun vehohel.` is `yes` and `? zazozon vaorn zalazun vehohel.` is `unknown`; the verb's `/d/` stays the bare `cl(T)`.
- **A golden** is rewritten with `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`; a fixture is any `src/interpret/fixtures/solve-*.txt`, read as one log, its `.lp` beside it. A test's reading ids are `t:0.0`, `t:0.1`, … for the sentences of one speaker.
- **The parser today.** It reads the whole run of words as flat units and splits afterwards (`splitUnits`, `src/parse/sentence-build.ts:305`): `verbalDependentIn` finds an `-rn` verb that is the last item of its verb phrase, and `startsContent` splits only when the next unit is a `/z/` phrase; the verb is then replaced by a copy with `reading: "standIn"`. A `/d/` or `/b/` phrase is a unit of its own at clause level, so a `/b/` after the verb stops the split and `enforceOnePerRole` (`src/parse/enforce.ts:265`) throws `joinlessRun` on the two `/z/`.
- `zazozon vorn vehohel.` and `zazozon varn varal balazun.` fail in the grammar, not in the split: `verbTypeAt` (`src/parse/mark-context.ts:523`) marks the `-rn` verb `VPlainMore` because a verb follows past item material, so the grammar wants a verb list; `diagnoseParseError` then names `joinlessRun`.
- The `joinlessRun` rejection row is in `src/grammar/joins/lists.ts:622`; `src/grammar/dependents/stand-ins.ts:113` holds `darl`'s second-`/d/` reject witness (`zazozon vayebel dodozel darl zodozel veruvol.`).
- A sentence after `darl` opens on `/z/`, `/d/`, `/b/`, `/h/`, `/th/` and `/v/` words; `darl yel …` is refused (`turnMidSentence`).
- Probes before C3: `zazozon dodozel varn zalazun vehohel.` parses; `zazozon varn balazun zalazun vehohel.`, `zazozon varn varal balazun.`, `zazozon varn hual zalazun vehohel.`, `zazozon varn dodozel zalazun vayebel.`, `zazozon vaorn darth zalazun vehohel.` and `zazozon vowurol val varn zalazun vehohel.` are all `joinlessRun`; `zazozon vaorn darth.` and `zazozon balazun varn zalazun vehohel.` read.
- After prose on the page: `npm run -s grammar-rows -- --prose docs/grammar/advanced/stand-in-roles.md`, `npm run -s lint:ageben -- <page>`, `npm run -s lint:agent-summaries`, `npm run -s lint:forward-links`, then `npm run verify -- --changed`. A changed `solve` or witness on the row unsets the section's stamp, and `verify --changed` fails on *Section stamps the rows no longer match* until `--confirm`. Print `--confirm`'s output through `tail -1`: it echoes the whole agent summary.

## Decisions settled

1. **The wrapper's name** (autonomous, Code shape): `sa`, as the story offers; no root and no encoding name held it.
2. **What counts as the sentence after an `-rn` verb** (autonomous, Following the grammar; medium), for C3. The story says the sentence *opens on any word a sentence after `darl` may open on*, keeps `zazozon varn balazun zalazun vehohel.` rejected, and the page keeps `zazozon vaorn darth.` Settled: a sentence follows an `-rn` verb when the words after the verb hold a `/z/` phrase or a verb, and it then starts right after the verb, on any word a sentence after `darl` opens on. A plain `/b/` right after the verb is refused there, with the `/b/`-before form named (decision 4), since everywhere else a `/b/` right after a verb is that verb's. With no `/z/` phrase and no verb after it (`zazozon vaorn darth.`), the words after the verb stay the verb's own, as they parse today. Reason: [dependent clauses](../../grammar/beginner/dependents.md#dependent-clauses) says a stand-in ends its sentence and the next full sentence is its content; this changes no form that parses today except the second `/d/` of decision 3. The `-rn` nouns keep their own rule (`namedStandInTypeAt`), which the story does not touch.
3. **The second `/d/`'s rejection** (autonomous, Following the grammar), for C3: `joinlessRun`, its detail the `/d/` word and the verb, on the witness `zazozon dodozel varn zalazun vehohel.`
4. **Where the wrapper's vowels come from** (autonomous, Code shape): a `named` field on the clause term, not the link read in `term()` as the story sketches, because `match()` sees claims and no links, and without the field a question about a denial was answered from a confirmation.
5. **A table row for the wrapper** (autonomous, Following the grammar): row 73 on `word.reading.standInNamed`, as `solver.md#adding-a-row` asks of a row that adds a name to `RESERVED`; the decision it carries out is the user's (decision 1), so it has no ledger line.
6. **The own-act row's reach** (review later, Meanings; medium), C2, ledger line `speech-act-verb-rows-1`: the row claims only a sentence after the verb that is a plain clause, and only for the one speaker in a plain statement; every other shape stays as row 64 writes it, as the story leaves the question, hinge, MAY and holder cases. Reason: the content is claimed as a channel's grounds are (`groundsOf`), which reads a plain clause, and a wider reach would need rows the story does not ask for.
7. **Where the own-act row is called** (autonomous, Code shape): in `Translator.claimReading`, beside the grounds and motive rows, not in `Translator.reading()` as the phase 1 handoff sketched, since the row writes beside a claim the body has already written and needs the reading's checked frames.
8. **A fixture pair of its own** (autonomous, Code shape): `solve-speech-acts.txt` and `.lp`, so that `solve-links.lp` does not move.

## Decisions for the user

None.
