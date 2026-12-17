# speech-act-verb-rows: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (preflight and C1); phase 2 starts at C2.

Story: `speech-act-verb-rows.md`. Its four decisions carry a **User decision**, so nothing is the user's.

## Work map

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | the nine `-rn` nouns written with the wrapper `sa(V, cl(S))`, the name in `RESERVED`, a test | C1 | holds |
| D2 | the speaker's own act: a translation row, fixture, test, a commit of its own with its ledger line | C2 | open |
| D3 | `stand-in-roles.md#speech-act-verbs` states decision 2's reading with an example; agent summary and stamp | C3 | open |
| D4 | a second `/d/` beside an `-rn` verb's sentence is rejected under right-close, on the row with a reject example; the page states the sentence is the verb's object | C3 | open |
| D5 | the `/b/` before an `-rn` verb on the page, the row's exception, `grammar-exceptions` regenerated, the rejection of the `/b/`-after form names the `/b/`-before form | C3 | open |
| D6 | the sentence after an `-rn` verb opens as one after `darl` may (`zazozon varn varal balazun.` reads), on the row with an accept example | C3 | open |
| D7 | classification keys on the rows of what the parser gains; `unassigned-reserved.md` and `design-decisions.md` for each newly rejected spelling | C3 | open |
| D8 | `npm run sweep -- --diff` shows only this story's changes | C5 | open |
| D9 | `npm run build` passes, `npm run verify -- --since origin/main` reports nothing new | C5 | open |

The sweep counts (`npm run sweep -- --save`) and the engine-diff record (`npm run engine-diff -- --save --reuse`, on `5c9dba05`) were saved before the first edit. After C1 both diffs are empty: `sweep --diff` says *no change since the save*, `engine-diff --diff` 0 differences.

## Done items that hold

- D1: phase 1, C1. `src/interpret/translate-clauses.test.ts` (*an `-rn` noun keeps its kind of content*) shows the nine nouns in `/z/`, `/d/` and `/b/`, and that `daorn` / `duorn`, `darn` / `darl` and `zarn` / `zarl` give different terms; the story's reproduction now answers `unknown`.

## Closed files

- `src/interpret/translate-helpers.ts`
- `src/interpret/match.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/types.ts`
- `src/interpret/translate-clauses.test.ts`

## Clusters left

1. **C2, the speaker's own act (D2), a commit of its own.** `src/interpret/translate.ts` (dispatch in `Translator.reading()`, line 572 on), a new `src/interpret/translate-speech-acts.ts` and `src/interpret/translate-speech-acts.test.ts`, `src/interpret/solve-fns.ts` and `src/interpret/solve-fns.test.ts`, `src/interpret/fixtures/solve-links.txt` and `src/interpret/fixtures/solve-links.lp` (or a new fixture pair), `src/grammar/dependents/stand-in-vowels.ts` (row `word.ending.rn`), `docs/backlog/agent-decisions.tsv`, `scripts/lib/test-doc-reads.json`, and the row block of `docs/grammar/advanced/stand-in-roles.md` that `npm run grammar-rows -- --render --write` rewrites. About 6k by `outline --cluster`.
2. **C3, the parser and the page (D3, D4, D5, D6, D7).** `src/parse/sentence-build.ts`, `src/parse/mark-context.ts`, `src/parse/enforce.ts`, `src/parse/classify.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/joins/lists.ts`, `src/grammar/ids.generated.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/parse.test.ts`, `src/interpret/read-clauses.test.ts`, `docs/grammar/advanced/stand-in-roles.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `docs/meta/grammar-exceptions.md`, `docs/grammar/cheat-sheets/linking-clauses.md` (only if a generated block moves). About 14k.
3. **C4, the style pass** on `docs/grammar/advanced/stand-in-roles.md#speech-act-verbs`, by `style-editor`, then the stamp confirmed again.
4. **C5, the closing checks (D8, D9):** `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run build`, the full verify.

## Open files

- `src/interpret/translate.ts`: C1's edit to `term()`'s `clause` case (line 273) is done. C2 adds the one dispatch call for the own-act row in `Translator.reading()` (line 572 on).
- `src/grammar/dependents/stand-in-vowels.ts`: row `word.reading.standInNamed` (line 306) has its `solve` with table row 73, done. C2 adds table row 74 on `word.ending.rn` (line 335; `solve` may be a list, `SolverField | SolverField[]`). C3 adds the reject witness of the second `/d/`, the accept witness `zazozon varn varal balazun.`, the `/b/` exception and the new cites.
- `src/interpret/solve-fns.test.ts`: `TABLE_ROWS` (line 10) and the test title (line 50) say 73; C2 raises both to 74.
- `docs/grammar/advanced/stand-in-roles.md`: only its generated row block and stamp moved (C1). C3 writes the prose in one pass: decision 2's reading with an example after the `varn` / `vorn` pair (line 55 says *make that speech act or report it*); the sentence after the verb is its object, so no other `/d/` (near line 118, the `darth` paragraph); the `/b/` before the verb, with a link to `/dependents#dependent-clauses`; the sentence after the verb with no `/z/` (line 114 holds *has its own subject when the chosen content type requires one*, which stays); then the agent summary (line 32), `npm run grammar-rows -- --render --write` and `--confirm stand-in-roles.md#speech-act-verbs`.

## Facts

- **C1 as built.** The clause term carries the `-rn` noun's vowels: `{ kind: "clause"; reading: Reading; named?: string }` (`src/interpret/types.ts`), set in `read-terms.ts`'s `standInNamed` case from `word.family.series`, absent after `darl` and after an `-rn` verb. `term()` writes `sa(${t.named},cl(…))`; `match()` fits a clause only to one with the same `named`; `sa` is in `RESERVED`. The meaning view (`equal.ts`) is unchanged: it tells the words apart by their links.
- **Translation table.** Row 64 (`Translator.claim`) is on `word.ending.rn`; row 73 (`Translator.term`) on `word.reading.standInNamed`; the next free number is 74. `npm run solve-rows -- 73` prints a row whole. `src/interpret/solve-fns.test.ts` pins the row count, which the full verify catches and `verify --changed` does not.
- **The verbs today** (probed after C1): after `zazozon varn zalazun vehohel.`, `? zazozon varn zalazun vehohel.` is `yes` and `? zazozon vaorn zalazun vehohel.` is `unknown`; the verb's `/d/` stays the bare `cl(T)`.
- **C2's scope** is the story's decision 2: a plain statement whose `/z/` is the speaker (`uwen`); `varn` and `vaorn` add `holds(S)`, `vuorn` adds `holds(neg(S))`, beside row 64's verb term; the other six verbs, a sentence with no `/z/`, and a question, hinge, MAY or holder stay as row 64 writes them. The ledger is `docs/backlog/agent-decisions.tsv`, its cells `DECISION_COLUMNS` in `scripts/lib/agent-decisions.ts`. A golden is rewritten with `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`.
- **The parser today.** It reads the whole run of words as flat units and splits afterwards (`splitUnits`, `src/parse/sentence-build.ts:305`): `verbalDependentIn` finds an `-rn` verb that is the last item of its verb phrase, and `startsContent` splits only when the next unit is a `/z/` phrase; the verb is then replaced by a copy with `reading: "standIn"`. A `/d/` or `/b/` phrase is a unit of its own at clause level, so a `/b/` after the verb stops the split and `enforceOnePerRole` (`src/parse/enforce.ts:265`) throws `joinlessRun` on the two `/z/`.
- `zazozon vorn vehohel.` and `zazozon varn varal balazun.` fail in the grammar, not in the split: `verbTypeAt` (`src/parse/mark-context.ts:523`) marks the `-rn` verb `VPlainMore` because a verb follows past item material, so the grammar wants a verb list; `diagnoseParseError` then names `joinlessRun`.
- The `joinlessRun` rejection row is in `src/grammar/joins/lists.ts:622`; `src/grammar/dependents/stand-ins.ts:113` holds `darl`'s second-`/d/` reject witness (`zazozon vayebel dodozel darl zodozel veruvol.`).
- A sentence after `darl` opens on `/z/`, `/d/`, `/b/`, `/h/`, `/th/` and `/v/` words; `darl yel …` is refused (`turnMidSentence`).
- Probes before C3: `zazozon dodozel varn zalazun vehohel.` parses; `zazozon varn balazun zalazun vehohel.`, `zazozon varn varal balazun.`, `zazozon varn hual zalazun vehohel.`, `zazozon varn dodozel zalazun vayebel.`, `zazozon vaorn darth zalazun vehohel.` and `zazozon vowurol val varn zalazun vehohel.` are all `joinlessRun`; `zazozon vaorn darth.` and `zazozon balazun varn zalazun vehohel.` read.
- After prose on the page: `npm run -s grammar-rows -- --prose docs/grammar/advanced/stand-in-roles.md`, `npm run -s lint:ageben -- <page>`, `npm run -s lint:agent-summaries`, `npm run -s lint:forward-links`, then `npm run verify -- --changed`. Print `--confirm`'s output through `tail -1`: it echoes the whole agent summary.

## Decisions settled

1. **The wrapper's name** (autonomous, Code shape): `sa`, as the story offers; no root and no encoding name held it.
2. **What counts as the sentence after an `-rn` verb** (autonomous, Following the grammar; medium), for C3. The story says the sentence *opens on any word a sentence after `darl` may open on*, keeps `zazozon varn balazun zalazun vehohel.` rejected, and the page keeps `zazozon vaorn darth.` Settled: a sentence follows an `-rn` verb when the words after the verb hold a `/z/` phrase or a verb, and it then starts right after the verb, on any word a sentence after `darl` opens on. A plain `/b/` right after the verb is refused there, with the `/b/`-before form named (decision 4), since everywhere else a `/b/` right after a verb is that verb's. With no `/z/` phrase and no verb after it (`zazozon vaorn darth.`), the words after the verb stay the verb's own, as they parse today. Reason: [dependent clauses](../../grammar/beginner/dependents.md#dependent-clauses) says a stand-in ends its sentence and the next full sentence is its content; this changes no form that parses today except the second `/d/` of decision 3. The `-rn` nouns keep their own rule (`namedStandInTypeAt`), which the story does not touch.
3. **The second `/d/`'s rejection** (autonomous, Following the grammar), for C3: `joinlessRun`, its detail the `/d/` word and the verb, on the witness `zazozon dodozel varn zalazun vehohel.`
4. **Where the wrapper's vowels come from** (autonomous, Code shape): a `named` field on the clause term, not the link read in `term()` as the story sketches, because `match()` sees claims and no links, and without the field a question about a denial was answered from a confirmation.
5. **A table row for the wrapper** (autonomous, Following the grammar): row 73 on `word.reading.standInNamed`, as `solver.md#adding-a-row` asks of a row that adds a name to `RESERVED`; the decision it carries out is the user's (decision 1), so it has no ledger line.

## Decisions for the user

None.
