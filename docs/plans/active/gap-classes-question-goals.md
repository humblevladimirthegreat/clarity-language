# gap-classes-question-goals: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the work map, no edit yet).

Story `gap-classes-question-goals.md`; design `engine-gap-classes.md#question-goals`.

## Work map

- `D1` (C1, C2): `follows` and `couldBe` answer from the goal the `Translator` writes; `prepare`'s `wrapping` and `conditional` list is gone. Open.
- `D2` (C1): after `zalazun veruvol xal zahelan vezuvel.`, its own question answers *yes*. Open (*unknown* at the start, probed).
- `D3` (C2): a whole-list denial answers *no* to the list it denies, both sentences. Open (*unknown* at the start, probed).
- `D4` (C3): `yel zazozon vowurol uom hwuvul.` is asked, not *beyond*. Open (*beyond*, `noRow hookJob:zone`, at the start).
- `D5` (C1, C2): the special cases of `hits` are gone or are cases of the goal; the tests of rows 4, 9, 21, 50 and R4e-4 pass. Open.
- `D6` (C4): `docs/meta/solver.md` says how a question is answered. Open.
- `D7` (C4): `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising. Open; the start counts are saved (`tmp/state/sweep-accounting.json`, saved before any edit).
- `D8` (C4): `npm run engine-diff -- --diff` shows only answers changing, each a question the items or the self-answer counts name. Open; the start record came with the baseline (`--harness`).
- `D9` (C4): `npm run verify -- --changed` passes. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. Each keeps the solver tests green on its own.

1. **C1, the goal on the yes side** (`D1`, `D2`, `D5`). The question's reading is translated as a statement and its own lines are read as the goal; `hits` answers from the goal's atoms; `prepare`'s frame list goes.
   - `src/interpret/solve-questions.ts:73-291` (`Prepared`, `prepare`, `positive`, `hits`, `claimHits`, `questionWrap`, `sequenceOf`, `sequenceHits`), `:293-343` (`deniedList`, `listHits`, `covering`)
   - `src/interpret/translate-types.ts:7-20` (`TranslateOptions`), `:122-153` (`Translation`)
   - `src/interpret/translate.ts:444-478` (`rule`, `witness`), `:1374-1398` (`translate`)
   - `src/interpret/solve.ts:299-422` (`fill`, `whyFillers`: they read `p.claim` and `p.negated`), `src/interpret/solve-say.ts:90-105` (`sayStands` reads `p.claim`)
   - tests: `src/interpret/solve.test.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/translate-acts.test.ts`, `src/interpret/translate-clauses.test.ts`, `src/interpret/solve-existence.test.ts`, and each `src/interpret/translate-*.test.ts` whose question was *beyond* by the frame list
2. **C2, *no* by a clash with the goal** (`D3`, `D5`). A second run with the goal's lines on; the existence branch (`p.self`, `none(Id)`) and the *no* side of `listHits` become that run.
   - `src/interpret/solve-questions.ts` (`follows`, `couldBe`, `answer`), `src/interpret/solve.ts:98-181` (`explain`, `clashPremises`)
   - tests: `src/interpret/solve.test.ts`, `src/interpret/solve-existence.test.ts`
3. **C3, the `uom` pair in a question** (`D4`). The translator leaves a question's `uom` pair with the asker (a note), whatever stance follows it.
   - `src/interpret/translate-body.ts:185-231` (`headAgainst`, `bodyZone`), `src/interpret/translate-holder.ts`, `src/grammar/residue/contrary.ts` (the row's `program` text, if it names a question)
   - test: `src/interpret/translate-holder.test.ts` or `src/interpret/solve-rounds.test.ts`
4. **C4, the page and the harness diffs** (`D6`, `D7`, `D8`, `D9`).
   - `docs/meta/solver.md:84-123` (worlds, jobs, self-answer counts)
   - `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the phase's full `verify`

## Open files

None.

## Facts

- **Start state, probed** (`node scripts/reading.mjs probe`): the set-join question answers *unknown*; both whole-list-denial questions *unknown*; the `uom` question *beyond* (`left q:1.0 noRow hookJob:zone`); a universal question (`zodozel zual vowurol.`) *beyond* (`noRow joinSeries:ua`), and so is its statement (the universal there has no row).
- **How a question runs today.** `prepare` adds the question as one more reading (`id` `?<id>`, act word and its own MAY stripped by `framesBesideAsk`), translates the whole log, and drops every program line holding `on(<qid>)` except `on(<qid>).` itself and the reading's witness lines (`Translation.witnesses`). So the translator already writes the question's lines; they are thrown away, and `hits` matches `p.claim` against the held atoms' source claims (`Translation.terms`) with `fitsQuestion`.
- **`pool`** (`src/interpret/translate-conditions.ts:486`) is not the list of asserted heads: it pools every claim term a `fits` fact may need (a hinge's condition too), and the first writer of a text keeps its source, so a question's term with a statement's text keeps the statement's reading.
- **`Translator.rule`** (`src/interpret/translate.ts:448`) writes each rule and its `fired` and `used` twins; a fact is `holds(T) :- on(Id).`. `witness` calls it and records the lines. A whole-list denial writes `clash(notall(Id)) :- fits(i(Id,1),P1), holds(P1), …, on(Id).`; a *no K* fence `clash(none(Id)) :- holds(isa(X,K)), on(Id).`.
- **Who else reads `Prepared`:** `fill` and `whyFillers` (`p.claim`, `p.negated`), `sayStands` (`p.claim`, `p.qid`), `whyNot` (`prepare(…, true)` keeps the claim on), `clashes`, `giveUp`, `stands` (`prepare(log, undefined, …)`).
- **Tests pass a statement as the question** (`q("zalazun vehohel.")`, no act word): `TranslateOptions.question` is set only for a reading with an act word, so the goal needs its own way to name the asked reading.
- **Self-answer counts at the start** (`npm run sweep`, `self`): `asserted:beyond` holds 116 `overlay:evidential:th`, 88 `lexReading:restrictor`, 83 `overlay:clause_hinge:th`, 49 `lexReading:sake`, 44 `slot:newMember`, 43 `overlay:plan:th`, 37 `slot:th`, 29 `joinSeries:ua`, 27 `plain`, 26 `overlay:want:th`, 19 `overlay:decision:th`, 14 `hookJob:zone`; `asserted:unknown joinSeries:a` 18 (the set join of `D2`). A frame that leaves the fixed list moves its misses from `<check>:beyond KEY` to another verdict under the same key.
- **A decision that may arise at C4, none open at preflight.** A frame that leaves the fixed list is asked, so its self-answer misses leave `<check>:beyond KEY`. Where the goal still cannot answer one (a denial that clashes with nothing, a person constant of an unknown turn), the miss lands on `<check>:unknown KEY`: that key rises, though the misses under the check and frame key do not. If the sweep diff shows such a key and the frame cannot be made to answer, reading `D7` as the misses of each check and frame key summed over verdicts is a blocking decision (Weaker checks), the user's unless the pages point one way; write it up then, with the keys.

## Decisions settled

- **The goal is the question's own program lines** (autonomous, code shape; `engine-gap-classes.md#question-goals` states the design). An *atom* is a fact `holds(T) :- on(<qid>).` the statement would assert, unwrapped by the question's wrap, signed by `neg(..)`, with its claim from `Translation.terms`; a witness line is not one, unless it is the reading's claim (an existence question). Any other head line of the question (a rule with a body, a `clash` rule) is a *rule* of the goal. *Yes*: every atom has a hit, as `claimHits` finds one, and every rule is covered (the same line, with the reading id set aside, from a reading that is on; `notall` by `covering` or an item's denial; a conditional by `conditionalFits`; a `then` step by its two members). *No*: an atom's denial holds, or the goal's lines switched on leave no clash-free world where the log alone has one. Reason: each statement row then answers its own question with no list of frames, and each clash rule a row writes answers *no* with no question-side copy.
