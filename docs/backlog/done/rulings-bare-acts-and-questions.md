---
{
  "epic": "agent-ideas.md",
  "after": [
    "forms-fragment-check"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "engine",
    "tooling"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user what an act word with no body means (`yer.` alone, a pair of act words alone), how the docs lint tells a named form from a sentence, and whether a written question needs its final period at the end of a text, then makes each ruling a row change with its page.

**Ideas:**

- `act-words-with-no-body.md`, *Act words with no body*:

  > A statement, command or prohibition word alone is now refused (`yal.`: *a statement, command or prohibition word needs a body after it*, row `actNoBody`), and a question word alone reads *Huh?* (`yel.`, `reading.bareQuestion`). Three shapes still parse with no reading any page teaches:
  >
  > | Sentence | Parse today |
  > |----------|-------------|
  > | `yal yal.` | `y-statement \| y-statement` |
  > | `yal yel.` | `y-statement \| y-question` |
  > | `yer.` | `y-working-question` |
  >
  > Two things stand in the way of a plain fix:
  >
  > - Rejecting a pair of act words breaks about 65 inline mentions that name a pair by itself (`more-turn-words.md`, `cheat-sheets/talking.md`). The docs lint parses each backticked mention as a sentence, so it has no way to read a mention as a form (a word or pair named, not said).
  > - `reading.bareQuestion` takes only `yel` and `yem` (`root: "e", endings: ["l", "m"]`), with no reason given for leaving out `yer`, though `questions.md#question` words its rule for any question with no body.

- `engine-readings-awaiting-rulings.md`, *Engine readings that wait on a ruling*, its item 5 (item 3 went to `rulings-time-on-stance-words.md`, item 4 to `rulings-zone-stance-words.md`, items 1, 2 and 6 to `rulings-replies-ability-restrictors.md`). The idea's opening:

  > Each sentence below parses, and the reader or the realizer then does something no page says it should. Probes of 2026-12-18 (`node scripts/parse.mjs`, `npm run -s realize -- view`):
  >
  > 5. **A question with no final period at the end of a text.** `yel zazozon vowurol` parses as a question.

**State at the refill (2026-12-19):** all hold. `yal yal.` → `y-statement | y-statement`, `yal yel.` → `y-statement | y-question`, `yer.` → `y-working-question`, each with an empty claim; `yal.` → `ERROR [actNoBody]`; `yel zazozon vowurol` → `y-question | z-Azozon | v-walk`. The comment above `actNoBody` still says a bodiless pair is left alone because of the lint (`src/grammar/speech/turns.ts:350-353`). The mention count was not measured again. Page text: `questions.md#question` (line 111): "With no body at all, the question is about what was just said. `yel.` is *Huh?* or *What?*, and soft `yem.` is the gentler *Hm?*"; `more-turn-words.md` gives a pair a meaning only over a body; and `questions.md#question` (line 109) states item 5: "End a written question with a period, like any sentence."

**Open decisions:**

1. **What `yer.` alone means.** (a) The bare question with the for-now ending, *Huh, for now?*, as `yel.` and `yem.` are, by widening `reading.bareQuestion`'s endings; (b) refused, as `yar.` is, under `actNoBody`'s rule. **Recommended:** (a), medium: the page words the bare-question rule for any question word, and `yer` is one.

   **User decision (2026-12-20):** (a), with its English reading taken from the for-now question's own wording (`firm-soft.md#act-for-now`: a working question, *just checking*, asked so the talk can go on), not *Huh, for now?*: `yer.` alone is *Just checking?* or *Wait, really?*, about what was just said.

2. **What a pair of act words with no body is.** (a) Refused, under `actNoBody` or a row of its own; (b) a reading (a turn of two acts, each empty). **Recommended:** (a), medium: no page gives two empty acts a meaning, and the one-word rule's reason (*alone it states, orders or forbids nothing*) holds for each word of the pair.

   **User decision (2026-12-20):** (a) for a run whose first act word states, commands or forbids (`yal yal.`, `yal yel.`, `yol yel.`): refused, under `actNoBody` widened to a run of act words with no body, since the first word is the act and has nothing to act on. A run whose first word is a question word is (b), a bare question about what was just said, as `yel.` is, read by the pair rule (`more-turn-words.md`: the first word is the act, the second how it sounds): a doubled question word is a pressing bare question (`yel yel.` *What?!*), `yel yul.` one that hopes for *no* (*Not really?*), `yel yol.` one demanded as an order (*What? Answer me.*), `yel yal.` a quiz, and so for every ending of the question word (`yem`, `yer`).

3. **How the docs lint reads a mention** (needed under 2(a)). (a) A backticked form with no final period is a mention, checked as words only; (b) the page marks mentions. **Recommended:** (a), low, if a count with `node scripts/find.mjs` shows it leaves no sentence-shaped example unchecked; measure first.

   **User decision (2026-12-20):** (a), as recommended, measured first. Under decision 4 a lone sentence with no period is a sentence, so this is the lint's reading of a backticked form, not the grammar's: the count must also name each period-less backticked example that is a whole sentence, which the rule would leave unchecked.

4. **A question with no final period at the end of a text.** (a) A question ends as a statement does there, whatever the pages say of a statement; (b) a question needs its period. **Recommended:** (b), high: `questions.md#question` already says "End a written question with a period, like any sentence.", so the parser is what differs from the page.

   **User decision (2026-12-20):** Neither as written: any sentence, question or not, may leave its final period off when it is the only sentence of the text; a text of two or more sentences ends its last with a period, whatever its act (`zazozon vowurol. yel zazozon vowurol` refused, and `zazozon vowurol. zalazun vowurol` too). `yel zazozon vowurol` alone stays a question. A name alone with no period stays a label, not a greeting (`word-endings.md#greeting`): the period is what makes it a greeting.

5. **How the docs lint reads a period-less span, now that it is measured.** Story decision 3 took (a), *a backticked form with no final period is a mention, checked as words only*, on the condition that a count show it leaves no sentence-shaped example unchecked. The count over `docs/grammar/` shows it stops the parse check on all 1,685 period-less spans the lint parses today: 106 whole sentences (listed in the handoff's Facts), 362 other spans with a verb or act word, 1,100 phrases, and the only page examples of `sentence.leftEdge.W` and `sentence.vpItemUnit.hCoord`. The pair refusal of decision 2 breaks only 64 of them (act-word runs led by a statement, command or prohibition word).
   - (a) As decided: every period-less span is checked as words only; the two constructions get sentence examples, and the 106 sentences go unchecked.
   - (b) Narrower: a period-less span made only of act words and polar words, with no body, is a mention and is checked as words only; every other period-less span parses as today.
   - (c) As (a), and each of the 106 whole sentences gets its final period, so it stays checked; the 1,462 other spans go unchecked.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (b). It frees exactly the act-word mentions that the pair refusal would break, and keeps every other example's parse check, so no broken example reaches a learner unseen. (a) and (c) give the learner nothing in return for the checks they drop.

   **User decision (2026-12-21):** (b). It frees exactly the act-word mentions that the pair refusal would break, and keeps every other example's parse check, so no broken example reaches a learner unseen. (a) and (c) give the learner nothing in return for the checks they drop.

**The change.** Written for the user's picks (2026-12-20).

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The counts** (decisions 3 and 4). With `node scripts/find.mjs` over `docs/grammar/`, count: the backticked act-word pairs with no body and no final period; each backticked example with no final period that is a whole sentence, which decision 3's lint rule would stop checking (name each in the phase report); and each example or row witness of two or more sentences whose last has no period, which decision 4 refuses (give each its period, or rule it a mention).
3. **The lint** (decision 3). In `src/lint/ageben-docs.ts` (`lintAgebenSpans`, line 306; called from `scripts/lint-ageben-docs.ts:484`, `lintPage` at 428), check a backticked form with no final period as words only. Tests beside the lint's.
4. **The pair** (decision 2). Widen `actNoBody` (`src/grammar/speech/turns.ts:350-361`) to refuse a run of act words with no body whose first word states, commands or forbids, drop the comment's lint caveat, and add reject witnesses `yal yal.`, `yal yel.` and `yol yel.`. Widen `reading.bareQuestion` (step 5) to a run of one or two act words whose first is a question word, the second read as how it sounds, as over a body: accept witnesses `yel yel.`, `yel yul.`, `yem yel.`. On `docs/grammar/intermediate/more-turn-words.md`, one clause each in the doubled and the stacked acts: a pair with no body is a bare question when its first word asks (`yel yel.` *What?!*, `yel yul.` *Not really?*), and is refused otherwise.
5. **`yer.`** (decision 1). Widen `reading.bareQuestion` (`src/grammar/questions/core.ts:142-153`, `endings: ["l", "m"]` at line 149) to `["l", "m", "r"]`, with an accept witness `yer.`, and update its code comment (line 142). Name `yer.` (*Just checking?*) in `docs/grammar/beginner/questions.md#question` (line 111) beside `yel.` and `yem.`; `yer` is taught at `firm-soft.md#act-for-now`, so check the link order with `npm run -s lint:forward-links` and leave `yer.` to a clause on `firm-soft.md#act-for-now` if `questions.md` comes first.
6. **The final period** (decision 4). A rejection row beside the turn rows in `src/grammar/speech/turns.ts` refusing a text of two or more sentences whose last sentence has no period, whatever its act, read where the parser lets a text's last sentence end without one (find it in `src/parse/`). Reject witnesses `zazozon vowurol. yel zazozon vowurol` and `zazozon vowurol. zalazun vowurol`; accept witnesses `yel zazozon vowurol` and `zazozon vowurol`. A lone name with no period stays a label (`greetingName`, `src/parse/resolve.ts:429`; `word-endings.md#greeting`), unchanged. Reword `questions.md#question` line 109 ("End a written question with a period, like any sentence.") to the rule for any sentence, and teach it where `docs/grammar/beginner/speech-moves.md#turn-y` first teaches the period: a sentence ends with a period, which a text of one sentence may leave off.
7. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/grammar/speech/turns.ts`, `src/grammar/questions/core.ts`, `src/parse/` (the text-end period), `src/lint/ageben-docs.ts`, `scripts/lint-ageben-docs.ts`, `docs/grammar/beginner/questions.md`, `docs/grammar/beginner/speech-moves.md`, `docs/grammar/beginner/firm-soft.md`, `docs/grammar/intermediate/more-turn-words.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
