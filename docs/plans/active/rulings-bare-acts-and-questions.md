**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight; parked on decision 1 below before any edit).
**Landable cut:** none (no cluster built yet).

## Work map

- D1 (`npm run engine-diff -- --diff`): C2, open.
- D2 (`npm run round-trip -- --check`): C2, open.
- D3 (`npm test`): C1, C2, open.
- D4 (`npm run build`): C1, C2, open.
- D5 (`npm run verify -- --changed`): C1, C2, open.
- C1 (the lint's reading of a period-less span, story decision 3): landable (a lint change alone, no parser change).
- C2 (`yer.`, the bodiless pair, the final period; story decisions 1, 2 and 4, with their pages): landable (each parser change lands with its page and its `unassigned-reserved.md` entry in the cluster).

Forecast: C1 ~19k and C2 ~37k by `outline --cluster` fit one context; with the map phase (the work list came from a scan's count) and the close (the story changes grammar rows) that is 3 phases, the story's `size`. No resize.

## Done items that hold

None yet.

## Closed files

None.

## Clusters left

1. **C1, the lint** (D3, D4, D5). Waits on decision 1 below. Files: `src/lint/ageben-docs.ts:26-245` (the class comment at 26-47, `classifyAgebenSpan` at 110-126, `lintSpanText` at 169-218), `src/lint/ageben-docs.test.ts` (319 lines). Under decision 1 (b): a period-less span whose words are all act words (and polar words) with no body is a mention, checked as words only; every other span is classed as today. Under (a): the `phrase` class stops parsing, and `sentence.leftEdge.W` and `sentence.vpItemUnit.hCoord` need a sentence example (see Facts). `classifyAgebenSpan` is also read by `src/find/examples.ts`, `src/flashcards-examples.ts`, `src/retie/drift.ts`, `src/lint/word-order.ts`, `src/lint/terminology-docs.ts`, `src/lint/free-english.ts`, `src/lint/agent-summaries.ts`, `src/lint/table-sources.ts`: a change to its classes must be checked against each, or made in `lintSpanText` only.
2. **C2, the engine and its pages** (D1 to D5 by id: D1, D2, D3, D4, D5). After C1. Files and ranges:
   - `src/grammar/questions/core.ts:140-165`: `reading.bareQuestion` (story decisions 1 and 2): `endings: ["l", "m"]` at 149 to `["l", "m", "r"]`; a second position after `act` for the how-it-sounds word (`parser.FORCE_CONSTRUCTIONS`, any act, `min: 0, max: 1`); accept witnesses `yer.`, `yel yel.`, `yel yul.`, `yem yel.`; the comment at 140 and the summary at 144.
   - `src/parse/scope.ts:640-690`: `isAskingAct` (653) reads `closed.turn` job `question` or `closed.polar` job `wonder`; `yer` is `closed.stance` job `justChecking` (`src/grammar/data-forms.generated.ts:79`), so `yer.` is not a bare question today. Add that job. `isAskingAct` is also read by `enforceSaySpeaker` (`src/parse/enforce-structure.ts:295`, a say under a question asks the listener), which then covers `yer` too: right for a question word.
   - `src/parse/construction-trace.ts:548-556` (comment only) and `src/realize/acts.ts:185-195` (comment names `yel` or `yem`).
   - `src/grammar/speech/turns.ts:345-366`: `actNoBody` widened to a run of act words with no body whose first word states, commands or forbids; drop the lint caveat at 351-353; reject witnesses `yal yal.`, `yal yel.`, `yol yel.`. Plus the new final-period row beside it (story decision 4): reject `zazozon vowurol. yel zazozon vowurol` and `zazozon vowurol. zalazun vowurol`, accept `yel zazozon vowurol` and `zazozon vowurol`.
   - `src/parse/enforce.ts:248-257`: the `actNoBody` test drops `!left.leadForce` and tests the first act word (`actWord(left)`, the lead) for series `e`; update the comment at 250-252.
   - The final period: the sentences are the CST's `sentence` nodes (`buildUtterances`, `src/parse/sentence-build.ts:1050-1085`; a body takes the `Period` token right after its sentence); `parseSentenceTokens` (`src/parse/sentence-parser.ts:42-66`) holds the CST and the tokens. Refuse two or more sentences whose last is not followed by a `Period` token, as a `ConstructionError` named for the new row.
   - Tests: `src/parse/scope.test.ts:50-70`, `src/parse/construction-registry.test.ts:60-80`.
   - `docs/grammar/beginner/questions.md:43-126` (`#question`; line 109 the period sentence, line 111 the bare question; its rows block at 55-70); `docs/grammar/beginner/speech-moves.md:42-65` (`#turn-y`, the period); `docs/grammar/beginner/firm-soft.md:136-202` (`#act-for-now`, only if `lint:forward-links` refuses `yer.` on `questions.md`); `docs/grammar/intermediate/more-turn-words.md:61-338` (doubled 61-123, stacked 124-338).
   - `docs/meta/unassigned-reserved.md:430-450` (the `actNoBody` entry at 440: add the pair spellings; a new entry for the final-period row).
   - Then `npm run grammar-rows -- --render --write` and each `--write` the scoped check's `fix:` line names, each committed alone.

## Open files

None.

## Facts

- Probes of 2026-12-20 (`node scripts/parse.mjs --rejections --constructions`): `yal yal.`, `yal yel.`, `yol yel.` parse with no error; `yer.` parses as `y-working-question` with no `reading.bareQuestion`; `yel yel.`, `yel yul.`, `yem yel.`, `yel yol.`, `yel yal.` already trace `reading.bareQuestion` (the frame code tests the lead act word with `isAskingAct`), so only the row's placement lags; `yel zazozon vowurol`, `zazozon vowurol. yel zazozon vowurol` and `zazozon vowurol. zalazun vowurol` parse; `azozon` alone is a citation and `azozon.` traces `reading.greeting`.
- The counts of story step 2, over `docs/grammar/` with the lint's own walk (`walkAgebenSpans`, `classifyAgebenSpan`; script `tmp/scratch/count-mentions.ts`, not committed): 1,685 period-less spans of the `phrase` class parse today (one more, `val vul` at `set-joins.md:8`, fails in the probe outside the lint): 1,100 phrases with no verb, 468 with a verb or an act word, 117 act-word runs with no body. Of the 117, 64 start with a statement, command or prohibition word and would fail under the widened `actNoBody` (`more-turn-words.md` 43, `cheat-sheets/talking.md` 17, `say-questions.md` 3, `evidentiality.md` 1). No period-less span holds two or more sentences, so decision 4 refuses no page example; row witnesses and test strings are checked by `npm test`.
- The 106 period-less spans that are whole sentences (a verb with a subject or object, or an act word with a body), which story decision 3 (a) leaves unchecked: beginner/fill-ask-jobs.md 187, 188, 189; beginner/hooks.md 500, 545; beginner/intention.md 88; beginner/relations.md 367; cheat-sheets/comparing.md 159, 160 (2); cheat-sheets/joins-hooks.md 105, 144, 145, 146, 233, 234, 242 (2); cheat-sheets/people-pointing.md 136-139; cheat-sheets/talking.md 150, 151, 152, 230; english.md 354, 382-385, 387, 388, 442, 473, 650, 651; intermediate/collectives.md 175-178; intermediate/comparative-arity.md 183 (2); intermediate/discourse-hooks.md 196, 224, 232 (4), 244 (3); intermediate/evidentiality.md 673; intermediate/for-a-sake.md 248 (2); intermediate/in-clause-hooks.md 83, 219 (2); intermediate/join-relations.md 119 (2), 121, 125, 132, 202; intermediate/list-verbs.md 77, 79, 107-116; intermediate/locative-relations.md 182, 271; intermediate/more-turn-words.md 356, 358; intermediate/of-relations.md 133-138; intermediate/permission-consent.md 168; intermediate/polar-inventory.md 146, 267 (3); intermediate/ranges.md 221; intermediate/residue-and-former.md 179 (2); intermediate/verb-and-stance-joins.md 135, 249; say-amounts.md 89, 119 (2), 520, 606, 616; say-people-places.md 164; say-tense.md 290, 484, 618.
- Two constructions have period-less phrases as their only page examples, and lose them under decision 3 (a): `sentence.leftEdge.W` (`wemem al` at `cheat-sheets/joins-hooks.md:169`, `in-clause-hooks.md:203`, `mirative.md:127`; `welazem al zazozon vowurol` at `in-clause-hooks.md:219`) and `sentence.vpItemUnit.hCoord` (`vowurol hadurom veruvol val` at `verb-and-stance-joins.md:187`).
- `sentence.document.EOF` (`src/grammar/endings.ts:205-216`) already accepts `zazozon vowurol` with no period; the new row narrows it to a text of one sentence.
- The start baseline ran with `--harness`, so `engine-diff -- --diff` has its start record.

## Decisions settled

None.

## Decisions for the user

1. **How the docs lint reads a period-less span, now that it is measured.** Story decision 3 took (a), *a backticked form with no final period is a mention, checked as words only*, on the condition that a count show it leaves no sentence-shaped example unchecked. The count (Facts) shows it stops the parse check on all 1,685 period-less spans the lint parses today: 106 whole sentences, 362 other spans with a verb or act word, 1,100 phrases, and the only examples of two constructions. The pair refusal of decision 2 breaks only 64 of them.
   - (a) As decided: every period-less span is checked as words only; the two constructions get sentence examples, and the 106 sentences go unchecked.
   - (b) Narrower: a period-less span made only of act words and polar words, with no body, is a mention and is checked as words only; every other period-less span parses as today.
   - (c) As (a), and each of the 106 whole sentences gets its final period, so it stays checked; the 1,462 other spans go unchecked.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (b). It frees exactly the act-word mentions that the pair refusal would break, and keeps every other example's parse check, so no broken example reaches a learner unseen. (a) and (c) give the learner nothing in return for the checks they drop.
