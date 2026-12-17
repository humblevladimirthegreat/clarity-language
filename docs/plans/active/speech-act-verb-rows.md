# speech-act-verb-rows: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the work map, no edit yet).

Story: `speech-act-verb-rows.md`. Its four decisions carry a **User decision**, so nothing is the user's at preflight.

## Work map

| Item | What it asks | Cluster | State |
|------|--------------|---------|-------|
| D1 | the nine `-rn` nouns written with the wrapper `sa(V, cl(S))`, the name in `RESERVED`, a test | C1 | open |
| D2 | the speaker's own act: a translation row, fixture, test, a commit of its own with its ledger line | C2 | open |
| D3 | `stand-in-roles.md#speech-act-verbs` states decision 2's reading with an example; agent summary and stamp | C3 | open |
| D4 | a second `/d/` beside an `-rn` verb's sentence is rejected under right-close, on the row with a reject example; the page states the sentence is the verb's object | C3 | open |
| D5 | the `/b/` before an `-rn` verb on the page, the row's exception, `grammar-exceptions` regenerated, the rejection of the `/b/`-after form names the `/b/`-before form | C3 | open |
| D6 | the sentence after an `-rn` verb opens as one after `darl` may (`zazozon varn varal balazun.` reads), on the row with an accept example | C3 | open |
| D7 | classification keys on the rows of what the parser gains; `unassigned-reserved.md` and `design-decisions.md` for each newly rejected spelling | C3 | open |
| D8 | `npm run sweep -- --diff` shows only this story's changes | C5 | open |
| D9 | `npm run build` passes, `npm run verify -- --since origin/main` reports nothing new | C5 | open |

The sweep counts were saved before the first edit (`npm run sweep -- --save`, phase 1), and the engine-diff record with `npm run engine-diff -- --save --reuse`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the `-rn` nouns in the solver (D1).** `src/interpret/translate.ts` (`term()`'s `clause` case, about line 273), `src/interpret/translate-helpers.ts` (`RESERVED`, line 13), `src/interpret/translate-clauses.test.ts` (or a new `src/interpret/translate-speech-acts.test.ts`), `src/grammar/dependents/stand-in-vowels.ts` (row `word.reading.standInNamed`, only if its solve text must name the wrapper), `docs/meta/solver.md` (its encoding section, if it lists term shapes). About 5k by `outline --cluster`.
2. **C2, the speaker's own act (D2), a commit of its own.** `src/interpret/translate.ts` (dispatch in `Translator.reading()`), a new `src/interpret/translate-speech-acts.ts` and its test, `src/interpret/solve-fns.ts`, `src/interpret/fixtures/solve-links.txt` and `solve-links.lp` (or a new fixture pair), `src/grammar/dependents/stand-in-vowels.ts` (the new row's `solve` and `table`, next free number), `docs/backlog/agent-decisions.tsv`, and the generated views `npm run grammar-rows -- --render --write` rewrites (`docs/meta/solver.md`, `docs/grammar/advanced/stand-in-roles.md`'s row block). About 6k.
3. **C3, the parser and the page (D3, D4, D5, D6, D7).** `src/parse/sentence-build.ts` (lines 82-118 `verbalDependentIn`, `startsContent`; 305-327 `splitUnits`), `src/parse/mark-context.ts` (line 523 `verbTypeAt`, 356 `namedStandInTypeAt`), `src/parse/enforce.ts` (line 265 `enforceOnePerRole`, 314 `diagnoseParseError`), `src/parse/classify.ts` (line 222 `allowsImpliedSubject`), `src/grammar/dependents/stand-in-vowels.ts` (rows `word.reading.standInNamed`, `word.ending.rn`, new reject and accept witnesses, the exception), `src/grammar/dependents/stand-ins.ts` and `src/grammar/joins/lists.ts` (the `joinlessRun` rejection rows), `src/grammar/ids.generated.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/parse.test.ts`, `src/interpret/read-clauses.test.ts`, `docs/grammar/advanced/stand-in-roles.md` (lines 31-163), `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `docs/meta/grammar-exceptions.md`, `docs/grammar/cheat-sheets/linking-clauses.md` (only if a generated block moves). About 14k.
4. **C4, the style pass** on `docs/grammar/advanced/stand-in-roles.md#speech-act-verbs`, by `style-editor`, then the stamp confirmed again.
5. **C5, the closing checks (D8, D9):** `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run build`, the full verify.

## Open files

None yet.

## Facts

- Row 64 (`Translator.claim`) is the `solve` of row `word.ending.rn` in `src/grammar/dependents/stand-in-vowels.ts` (about line 323); row `word.reading.standInNamed` (line 306) holds the class key `lexReading:standInNamed`.
- The stand-in link is pushed in `src/interpret/read-terms.ts:217` (`link("standIn", "lexReading:standInNamed", [word], { to })`).
- The parser reads the whole run of words as flat units and splits it afterwards (`splitUnits`): a `/v/` word in `-rn` ends its clause only when the next unit is a `/z/` phrase (`startsContent`), so a `/b/`, a `/d/`, an `/h/` word or a verb right after it keeps the run one clause, which `enforceOnePerRole` or the grammar then refuses as `joinlessRun`.
- `zazozon vorn vehohel.` is rejected today (`joinlessRun` on `vorn vehohel`): `verbTypeAt` marks the `-rn` verb as one with a verb after it, so the grammar wants a verb list.
- A sentence after `darl` opens on `/z/`, `/d/`, `/b/`, `/h/`, `/th/` and `/v/` words (probed 2026-12-17); `darl yel …` is refused (`turnMidSentence`).
- Probes today: `zazozon dodozel varn zalazun vehohel.` parses; `zazozon varn balazun zalazun vehohel.`, `zazozon varn varal balazun.`, `zazozon varn hual zalazun vehohel.`, `zazozon varn dodozel zalazun vayebel.`, `zazozon vaorn darth zalazun vehohel.` are all `joinlessRun`.

## Decisions settled

1. **The wrapper's name** (autonomous, Code shape): `sa`, as the story offers, unless `RESERVED` or a root's atom already holds it; C1 checks.
2. **What counts as the sentence after an `-rn` verb** (autonomous, Following the grammar; medium). The story says the sentence *opens on any word a sentence after `darl` may open on*, keeps `zazozon varn balazun zalazun vehohel.` rejected, and the page keeps `zazozon vaorn darth.` Settled: a sentence follows an `-rn` verb when the words after the verb hold a `/z/` phrase or a verb, and it then starts right after the verb, on any word a sentence after `darl` opens on. A plain `/b/` right after the verb is refused there, with the `/b/`-before form named (decision 4), since everywhere else a `/b/` right after a verb is that verb's. With no `/z/` phrase and no verb after it (`zazozon vaorn darth.`), the words after the verb stay the verb's own, as they parse today. Reason: [dependent clauses](../../grammar/beginner/dependents.md#dependent-clauses) says a stand-in ends its sentence and the next full sentence is its content; this changes no form that parses today except the second `/d/` of decision 3.
3. **The second `/d/`'s rejection** (autonomous, Following the grammar): `joinlessRun`, its detail the `/d/` word and the verb, on the witness `zazozon dodozel varn zalazun vehohel.`

## Decisions for the user

None.
