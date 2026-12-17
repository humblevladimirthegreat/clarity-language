---
{
  "epic": "idea-rulings.md",
  "after": [
    "rulings-realizer-doc-residue"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Rules the three combinations the parser accepts and no page reads, each on its row, so the realizer has a reading to write or the parser rejects the form: the second cause of `idea-rulings.md#realizer-causes`, about 61 failed variant trips on 2026-12-17.

**Why `fable`:** each item is a ruling under the audited-runs rules, which the checks cannot judge.

**Design authority:** the three combinations below. Each gets a reading on its row and its page, or is rejected with a rejection id and a reservation row, plus a `design-decisions.md` entry when the reason goes beyond *no reading yet*.

## The items

The epic's rules hold (`idea-rulings.md#how-a-ruling-lands`): each ruling is a row change with its page and engine, the owner measures the doc examples a rejection breaks with `find.mjs --count` before the change, and a recommendation is adopted unless a tripwire fires or a probe shows its premise false.

1. **A fill-ask blank under an act that is not a question.** `yal zodozel om blar vowurol.`, `yol zodozel om blar vowurol.` and `yal ?zar vowurol.` parse, and the reader keeps the blank's frame. The realizer has no rule for it (`gap:noRule`, *frame slot:newMember*), and `yal gar zodozel. gelazem.` reads otherwise once realized. `questions.md#fill-ask` teaches the blank in a question. 22 variant trips. **Recommendation (medium):** `no-reading` for the statement act `yal`: a statement asserts its claim, and a blank leaves nothing to assert. For each other act, the owner reads `speech-moves.md` and `more-turn-words.md` (rhetorical questions, quizzes), gives the reading a page states, and rejects the rest by `no-reading`.
2. **A resume pronoun with nothing to resume.** `zaoxuvuvul vowurol. zuoxuvuvur vezuvel.` parses, and the reader leaves `zuoxuvuvur` with no antecedent (`gap:noRule`, *a pronoun with no antecedent*): the whole-stem resume names a stem no earlier word has. 28 variant trips. **Recommendation (medium):** `precedent`: reject it with an id, as `pointerUnbound` rejects a role pointer with no earlier predicate, its message naming the stem it found nothing for.
3. **An act word with no claim as a whole turn.** `yal.`, `yel zazozon vowurol. yal.` and `yom vowurol zayan. yal.` parse as an empty claim, which the realizer cannot write (`gap:noRule`, *an empty claim*). 11 variant trips. **Recommendation (low):** the owner reads `speech-moves.md`, `more-turn-words.md` (doubled and stacked acts) and `polar-inventory.md` for a reading of an act word alone (an answer, a confirmation, a repeat of the act). With one, the reader gives it that reading; without one, the form is rejected by `no-reading`. **Settled by:** whether a page reads a lone act word.

## Definition of Done

- Each of items 1 to 3 is ruled on its row by `idea-rulings.md#how-a-ruling-lands`, with the page and the engine changed to match, and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- Each rejected combination fails with its own rejection id (`node scripts/parse.mjs --rejections`) and has its reservation row (`npm run unassigned-rows -- --write`).
- Each combination given a reading has a teaching witness that `npm run realize -- view` writes back and trips `ok`.
- `npm run round-trip -- --variants --all-gaps` lists no `noRule` with the reasons *frame slot:newMember*, *a pronoun with no antecedent* or *an empty claim* (a rejected form leaves the variant corpus, which keeps only variants that parse).
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story names (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --lower` and `npm run round-trip -- --variants --lower` record the lower counts, and `npm run round-trip -- --check` and `npm run round-trip -- --variants --check` pass, each key that moved named in the handoff.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
