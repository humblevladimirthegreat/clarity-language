---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user five rulings on the terms the solver writes for a self-asked question's persons, for a denied or joined sentence that a row points at, and for a special number's shortfall, then makes each ruling a row change with its page.

All three ideas change terms the translator writes in `src/interpret/translate.ts`, the file every new solver row's dispatch also goes through ([adding a row](../../meta/solver.md#adding-a-row)). So this is the refill's one solver story that adds rows there; the solver ideas left for the next refill (`solver-readings-to-rule.md`, `unsaid-part-terms.md`) need the same file.

**Ideas:**

- `self-answer-as-the-speaker.md`, *The self-answer check asks as the statement's speaker*:

  > The sweep's self-answer check (`ask`, `src/interpret/self-answer.ts:95`) asks each statement's own question in a fresh log, as no one the log names. The translator gives a question no turn (`Translator.persons`, `src/interpret/translate.ts:186`, *the constants when the turn is not known*), so every statement with a turn person in its goal misses as `asserted:unknown`: *I*, *you* or *we* in a role (about 30 under `plain`), a sake's stake (`sake(T, speaker, …)` against `sake(T, sp("speaker"), …)`, 36 under `lexReading:sake`), a say word's *who* over a rule (`zual gogozel vezuvel hwuvom.`), a view of `we` (`zawan vebal hal thevumayan.`). `readQuestion` (`src/interpret/log.ts:284`) takes a `speaker`, but nothing reaches the translator.

- `sentence-terms-for-denied-and-joined-clauses.md`, *One term for a denied or joined sentence wherever it is named*:

  > The sentence after a speech-act verb is its own term (`sentenceTerm`, `src/interpret/translate-speech-acts.ts:64`): `neg(T)` for a denial, `grp(Id, K)` for a join. Two other places that name a sentence still write the older shapes:
  >
  > - **A `xan` step to a top-level denied clause** writes a `then` to a list constant, `then(E1, act(ls(Id, v), …))` (`src/interpret/fixtures/solve-links.lp`, reading `t:26.8`), though row 50 writes no `then` for `xun`, the same sentence by clause-sequence.md. `ends` (`src/interpret/translate-links.ts:609`) skips a denied clause only when it is an item (`node.denial`, line 486).
  > - **A stand-in pointing back at a sentence** is written from its claim alone, `cl(be)` for a joined sentence (R4d-8, the `pronoun` case of `Translator.term`, `src/interpret/translate.ts:293`), and as a list constant for a sentence with `vul` on its verb.

- `special-number-shortfall-in-solver.md`, *The shortfall of a special number in the solver*:

  > `zazozon vowurol wruwul hual.` (*Azozon almost always walks*) entails `zazozon vowurol hual.` (*always walks*) in the solver, and `wruwul hadurom` entails `hadurom` the same way: `node scripts/reading.mjs probe` answers both questions *yes* (checked 2026-12-21). The special number's shortfall (*almost*, *barely*) is a degree detail that the translation drops, so a learner who asks whether *almost always* means *always* is told it does.

**State at the refill (2026-12-22):**

- *The self-answer check* is partly fixed. `89e2198a6` and `5a0206b5d` give a question its asker's *I*: `ask` (`src/interpret/self-answer.ts:127-140`) passes `asker: speaker`, and `Translator.persons` (`src/interpret/translate.ts:200-207`) sets the asked reading's `speaker` from it, only when a caller names an asker (the idea's open question 1, settled in code as its (b)). The listener and `we` are still the constants (`turnPersons`, `src/interpret/log.ts:397`): `zawan vowurol.` then `? zawan vowurol.` answers *unknown*, where `zuwen vowurol.` then `? zuwen vowurol.` answers *yes* (`node scripts/reading.mjs probe`). `readQuestion` is now `src/interpret/log.ts:299`. The check's counts are described in `docs/meta/solver-jobs.md`.
- *The sentence terms* still hold. `ends` (`src/interpret/translate-links.ts:618`) returns `[]` only for `gone` or `node.denial`, the fixture `src/interpret/fixtures/solve-links.lp:470` still has `then(ewobo(…),act(ls("t:26.8/m1",v),…))`, and the `pronoun` case of `Translator.term` (`translate.ts:312`, at `:326`) still writes `cl(…)`. `sentenceTerm` is now `src/interpret/translate-speech-acts.ts:66`, and the `clause` case (`translate.ts:344`) uses it. Row 50 is on `src/grammar/joins/clauses.ts:278`, R4d-8 on `src/grammar/dependents/stand-in-vowels.ts:309`.
- *The shortfall* still holds, and for every *almost* and *barely*: after `zazozon vowurol wruwul hual.`, `? zazozon vowurol hual.` answers *yes*; so do `zazozon h-e- vehohel.` and `zazozon h+e- vehohel.` asked `? zazozon vehohel.`, and `zodozel wruwul gonumul vowurol.` asked `? zodozel gonumul vowurol.`. `docs/grammar/advanced/special-values.md` reads `gruwul` as "a hair under, the smallest shortfall. Against a target it reads *almost*" (line 204), `h+e-` *barely* as "the action clears one full time by a tiny amount" and `h-e-` *almost* as "the action falls a tiny amount short of one full time" (lines 282-283), and `wruwul hual` as *almost always*, `wrawul har` as *hardly ever* (line 334). No sentence says what *almost X* or *barely X* entails about X.

## Open decisions

1. **The persons of a self-asked question.** The check asks each statement back as its speaker, but the question's *you* and *we* are still the constants, so a statement with *you* or *we* in its goal misses (about 30 under `plain`, and a view of `we`, `zawan vebal hal thevumayan.`). No page says whose *you* a self-asked question names; `pronouns.md` makes *you* the listener of the turn.
   - (a) The question takes the statement's whole turn: its speaker asks, its listener is *you*, and *we* is theirs, so the question is the statement asked back unchanged.
   - (b) Only the speaker is the statement's; *you* and *we* stay the constants, as today.
   - (c) The question is the speaker's own new turn after the log, addressed to whoever that turn would address.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). The check asks whether a statement answers itself, and that question is the statement in its own turn, with *you* the turn's listener as `pronouns.md` says. Only the check moves, since a caller that names no asker keeps the constants.

   **User decision (2026-12-22):** (a). The check asks whether a statement answers itself, and that question is the statement in its own turn, with *you* the turn's listener as `pronouns.md` says. Only the check moves, since a caller that names no asker keeps the constants.

2. **One term for a denied or joined sentence.** A `xan` step to a top-level denied clause writes `then` to a list constant, and a stand-in pointing back at a sentence writes its claim alone, while after a speech-act verb the same sentence is `sentenceTerm`'s `neg(T)` or `grp(Id, K)`. The change moves what rows 50 and R4d-8 derive for a fixture in the tree (`solve-links.lp`), which `solver.md#adding-a-row` makes blocking for a row, so it is asked here.
   - (a) Name the sentence by `sentenceTerm` at both sites: `ends` skips a denied top-level clause as it skips a denied item, and a stand-in's term is the `sentenceTerm` of the reading it points back at.
   - (b) Only `ends`; the stand-in keeps the claim term `cl(…)`.
   - (c) Neither; both keep today's shapes.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). Both sites then apply the term the speech-act rows already settled, and `xan` after a denied clause writes no `then`, as row 50 already does for `xun`, the same sentence by `clause-sequence.md`.

   **User decision (2026-12-22):** (a). Both sites then apply the term the speech-act rows already settled, and `xan` after a denied clause writes no `then`, as row 50 already does for `xun`, the same sentence by `clause-sequence.md`.

3. **A stand-in for a denied sentence, asked back.** Under decision 2 (a), does a question that asks back a stand-in for a denied sentence answer by the denial? Today the list constant answers nothing.
   - (a) Yes, as `neg(T)` answers after a speech-act verb.
   - (b) No: the stand-in answers only its claim's own question.

   **Class:** review later, Meanings.
   **Recommendation (low):** (a), as `neg(T)` answers after a speech-act verb; the pages say what a stand-in points at, not how a question on it is answered.
   **Settled by:** a sentence on `stand-in-vowels.md` or `pronouns.md` that says what a pointer to a denied sentence claims, or the user's ruling.

   **User decision (2026-12-22):** (a), as `neg(T)` answers after a speech-act verb; the pages say what a stand-in points at, not how a question on it is answered.

4. **What *almost X* entails.** The translation drops the shortfall, so *almost X* entails X: a learner who asks whether *almost always* means *always* is told it does.
   - (a) Nothing about X: the question answers *unknown*.
   - (b) Not X: *almost always* is *not always*, and *almost sits* is *does not sit*.
   - (c) Not X, and the next weaker value as well: *almost always* entails *often*.

   **Class:** review later, Meanings.
   **Recommendation (high):** (b). The page reads every *almost* as a shortfall: `h-e-` "falls a tiny amount short of one full time", and `gruwul` is "a hair under". So X is not reached, and (a) would leave unanswered a question the page answers. (c) can be added later as a row of its own.

   **User decision (2026-12-22):** (b). The page reads every *almost* as a shortfall: `h-e-` "falls a tiny amount short of one full time", and `gruwul` is "a hair under". So X is not reached, and (a) would leave unanswered a question the page answers. (c) can be added later as a row of its own.

5. **What *barely X* entails.** The same drop makes *barely X* entail X today, by accident.
   - (a) X, just: *barely sits* entails *sits*, since `h+e-` "clears one full time by a tiny amount"; and `wrawul har` *hardly ever*, a hair over never, entails *not never*.
   - (b) Nothing about X.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a), from the page's readings. The case of `har` shows that *barely* reads as a hair over the value: that reaches X when X is a count, and leaves *never* behind when X is *never*.

   **User decision (2026-12-22):** (a), from the page's readings. The case of `har` shows that *barely* reads as a hair over the value: that reaches X when X is a count, and leaves *never* behind when X is *never*.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The asker's turn** (decision 1). Give `TranslateOptions.asker` (and `SolveOptions.asker`, `src/interpret/solve.ts`) the statement's turn, not only its speaker, so that `Translator.persons` (`src/interpret/translate.ts:200-207`) takes the asked reading's listener and `we` from that turn through `turnPersons` (`src/interpret/log.ts:397`); `ask` (`src/interpret/self-answer.ts:127-140`) passes the statement's turn. A caller that names no asker keeps the constants. Run `npm run sweep -- --diff`: the misses with *you* or *we* in their goal clear, and no other count moves. Say in `docs/meta/solver-jobs.md`, where the self-answer counts are described, that the check asks in the statement's turn. Under (b), leave this step out; under (c), the asker's turn is the one after the log.
3. **The sentence term** (decisions 2 and 3). `ends` (`src/interpret/translate-links.ts:609-618`) skips a denied top-level clause as it skips a denied item (`node.denial`); the `pronoun` case of `Translator.term` (`src/interpret/translate.ts:312-326`) writes the `sentenceTerm` (`src/interpret/translate-speech-acts.ts:66`) of the reading the stand-in points back at, for a joined sentence and for one with `vul` on its verb. Update the golden fixture `src/interpret/fixtures/solve-links.lp` (reading `t:26.8`) as its test says, and bring the `solve` and `table` text of row 50 (`src/grammar/joins/clauses.ts:278`) and R4d-8 (`src/grammar/dependents/stand-in-vowels.ts:309`) in line. Add a test that a question asking back a stand-in for a denied sentence answers by the denial (decision 3). State each reading where no sentence states it: `docs/grammar/beginner/clause-sequence.md` (`xan` after a denied clause) and `docs/grammar/intermediate/stand-in-vowels.md` (a stand-in pointing back at a denied or joined sentence). Under (b), only the `ends` half.
4. **The shortfall** (decisions 4 and 5). Keep the special number's margin in the translation of `h-e-`, `h+e-`, `wruwul` and `wrawul` (`Translator.detail`, `src/interpret/translate.ts:414`; before a restrictor, `restrictorBody` in `src/interpret/translate-body.ts`), so that *almost X* derives *not X*, *barely X* derives X, and `wrawul har` derives *not never*. A new predicate joins `RESERVED` in `src/interpret/translate-helpers.ts`; the encoding is the owner's, within `solver.md#encoding`. The row's `solve` and its `table` line, with the next free number, go on the special-number row of `src/grammar/numbers/special-values.ts`. Witnesses: after `zazozon vowurol wruwul hual.`, `? zazozon vowurol hual.` answers *no*, and a question with the same shortfall answers *yes*; after `zazozon h+e- vehohel.`, `? zazozon vehohel.` answers *yes*. Add the entailments to `docs/grammar/advanced/special-values.md` beside lines 282-283 and 334. Under 4 (a), the question answers *unknown* instead of *no*.
5. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/interpret/translate.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/self-answer.ts`, `src/interpret/solve.ts`, `src/interpret/log.ts`, `src/interpret/fixtures/solve-links.lp`, `src/grammar/joins/clauses.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/numbers/special-values.ts`, `docs/grammar/beginner/clause-sequence.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/advanced/special-values.md`, `docs/meta/solver-jobs.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
