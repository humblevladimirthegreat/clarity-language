---
{
  "epic": "engine-gap-classes.md",
  "after": [
    "gap-classes-member-claims"
  ],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Answers a yes/no question by turning it into a goal with the statement translator, as `engine-gap-classes.md#question-goals` designs it, so each statement row answers its own question and the fixed list of question frames goes.

**Why `fable`:** a wrong goal gives a confident wrong *yes* or *no*, and the change replaces the special cases every solver question test relies on.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`rulings-knowing-frames`, phase 6): `contraryToStance` is written twice, in `src/interpret/host.ts` and in `src/interpret/standing.ts` (exported there since phase 6, for `solve-questions.ts`); `host.ts` could import the one. A question with a say word, hope or a holder after `uom` (`yel zazozon vowurol uom hwuvul.`) is *beyond* in the solver, though the `contrary` family row says the pair stays the asker's in any question.
- 2026-12-17 (`rulings-hooks-and-joins`, phase 6): a question that is a set join between clauses is answered *unknown* even right after the same statement (`zalazun veruvol xal zahelan vezuvel.`, then `? zalazun veruvol xal zahelan vezuvel.`, in `node scripts/reading.mjs probe`), on `main` too, while a sequence question (`xan`) asks each member and each step (solver row 50); row 62 says nothing of a question.
- 2026-12-17 (`lone-vul-after-place-claim`, phase 1): a whole-list denial does not answer `no` to the list it denies: after `zazozon el blohahal blezahol blal blul.` the solver answers `unknown` to `zazozon el blohahal blezahol blal.`, as after `zazozon zalazun zal zul vowurol.` to `zazozon zalazun zal vowurol.` and after `… gal gul.`; row 4 writes the denial, but no question-side inference meets it (`src/interpret/solve-questions.ts`, `positive` and `deniedList`)

The first half of the `contraryToStance` item (its duplicate definition) is `gap-classes-small-merges`'s; this story takes the question half.

## Definition of Done

- `follows` and `couldBe` (`src/interpret/solve-questions.ts`) answer a yes/no question from the goal the `Translator` writes for its claim, as `engine-gap-classes.md#question-goals` says, and `prepare`'s fixed list of question frames (`wrapping`, `conditional`) is gone.
- After `zalazun veruvol xal zahelan vezuvel.`, its own question `? zalazun veruvol xal zahelan vezuvel.` answers *yes* (`node scripts/reading.mjs probe`; *unknown* today).
- After `zazozon el blohahal blezahol blal blul.` the solver answers `zazozon el blohahal blezahol blal.` *no*, and after `zazozon zalazun zal zul vowurol.` it answers `zazozon zalazun zal vowurol.` *no* (both *unknown* today).
- `yel zazozon vowurol uom hwuvul.` is no longer *beyond*: `uom` and its say word stay the asker's, as the `contrary` family row says, and the claim is asked.
- The special cases of `hits` (`positive`, `sequenceOf`, `deniedList`, the conditional and existence branches) are gone or are cases of the goal, and the tests of rows 4, 9, 21, 50 and R4e-4 pass.
- `docs/meta/solver.md` says how a question is answered.
- `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising.
- `npm run engine-diff -- --diff` shows only answers changing, each one a question these items or the self-answer counts name.
- `npm run verify -- --changed` passes.
