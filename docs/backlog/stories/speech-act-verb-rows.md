---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
**Effort:** `xhigh`, for D4 to D6, grammar row changes with their parser, page and `unassigned-reserved.md` edits, and D1, a new solver term in which a mistake would pass every check unseen.

**Design authority:** the grammar pages: [stand-in roles](../../grammar/advanced/stand-in-roles.md#speech-act-verbs) for the speech-act verbs and the `-rn` nouns, [dependent clauses](../../grammar/beginner/dependents.md#dependent-clauses) for a stand-in ending its sentence and the person told before it, [no subject](../../grammar/beginner/no-subject.md) and the [right-close fence](../../grammar/beginner/joins.md#right-close); how a row holds a rule is [grammar-tables.md](../../meta/grammar-tables.md#changing)'s, and how a solver row is added is [solver.md](../../meta/solver.md#adding-a-row)'s.

## Problem

Translation row 64 (`Translator.claim`, on row `word.ending.rn` in `src/grammar/dependents/stand-in-vowels.ts`) writes a speech-act verb's sentence as its object and claims nothing more. The parser also holds three gaps around the `-rn` verbs. Each was checked on 2026-12-16 with `node scripts/reading.mjs` and `reading.mjs probe`:

- **An `-rn` noun loses its content kind.** Every `-rn` noun is written as the bare clause term `cl(S)`, as `darl` is. So `darn` = `darl`, `zarn` = `zarl`, and `darn` = `dern` = `dorn`; `daorn` (*a confirmation*) and `duorn` (*a denial*) give one term, and *Azozon sees the denial that Ahelan sits* follows from *Azozon sees the confirmation that Ahelan sits*.
- **The speaker's own act claims nothing.** The page says the verb lets you *make that speech act or report it*, yet `zuwen varn zalazun vehohel.` does not claim the sentence, and nothing clashes when `zuwen vuorn zalazun vehohel.` follows.
- **A second `/d/` parses.** `zazozon dodozel varn zalazun vehohel.` parses and is left `noRow slot:dependent`, though the sentence after the verb is already its `/d/` (`zazozon dodozel vaorn darth.` is rejected under right-close).
- **A recipient has no stated place.** `zazozon balazun varn zalazun vehohel.` reads, `zazozon varn balazun zalazun vehohel.` is rejected, and no page says where the `/b/` goes.
- **A sentence with no `/z/` cannot follow an `-rn` verb.** `zazozon varn varal balazun.` is rejected under right-close, while the same sentence after `darl` reads (`zazozon vayebel darl varal balazun.`).

## Goals

The solver tells each kind of speech-act content apart, the speaker's own statement, confirmation or denial is a claim, and the parser takes exactly the `-rn` verb forms the pages teach: the person told before the verb, and any sentence after it.

## Design

- **The `-rn` nouns** (decision 1). One wrapper term carries the stand-in's series vowel around the clause: `sa(V, cl(S))`, where the name `sa` is the owner's to choose (it joins `RESERVED`; `act` is taken). It is written in `term()`'s `clause` case (`src/interpret/translate.ts`) when the stand-in link's key is `lexReading:standInNamed`, whose `values` already carry `series` and `ending`, so no classification row changes. All nine nouns, in every role:
  - `zazozon vayebel daorn zahelan vehohel.` → `ayebe(z(azozo),d(sa(ao,cl(ehohe(z(ahela))))))`
  - `gagugom zarn zalazun vehohel.` → `isa(sa(a,cl(ehohe(z(alazu)))),agugo)`
- **The speaker's own act** (decision 2). In a plain statement whose `/z/` is the speaker (`uwen`), `varn` and `vaorn` also claim their sentence, and `vuorn` claims its denial (`holds(neg(S))`), beside the verb term row 64 writes. The other six verbs claim nothing about their sentence, whoever the subject is, as no reported act does. With no `/z/` the verb says nothing about who acted ([no subject](../../grammar/beginner/no-subject.md)): `varn zalazun vehohel.` is *It is stated that Alazun sits*, the reading row 64 already writes, and nothing is claimed. The page states this in a sentence or two, with an example.
- **A second `/d/`** (decision 3). The sentence after an `-rn` verb is that verb's `/d/`, so another `/d/` in its clause is two `/d/` without a join, rejected under right-close like `zazozon dodozel vaorn darth.`
- **The recipient** (decision 4). An `-rn` verb is a stand-in, which ends its sentence, so the person told goes before it as before any stand-in: `zazozon balazun varn zalazun vehohel.` *Azozon states to Alazun that Alazun sits.* The page states it as the `-rn` verb's exception to *`/b/` stays right after the verb* ([speech moves](../../grammar/beginner/speech-moves.md)), with a link to the stand-in rule. `zazozon varn balazun zalazun vehohel.` stays rejected, and its rejection names the `/b/`-before form.
- **A sentence with no `/z/`.** The sentence after an `-rn` verb opens on any word a sentence after `darl` may open on, so `zazozon varn varal balazun.` is *Azozon states that Alazun is paid*. Where the page says *the following sentence has its own subject when the content type requires one*, that rule is unchanged.

## Not in scope

- The `-rl` stand-ins, which drop their vowel too (`darl` = `derl` = `dorl`). Changing `cl(S)` for them moves existing goldens.
- An inference from one speaker's act to another's view (*Azozon confirms S* giving `view(azozo, S)`).
- The speaker's own act in a question, under a hinge, MAY or a holder: left as row 64 writes it now.

## Measured breakage

No doc example changes. `node scripts/find.mjs --word 'role=v,ending=rn' --count` gives 63 examples in 3 files (`stand-in-roles.md` 46, `cheat-sheets/linking-clauses.md` 11, `review-advanced.md` 6), and none has a `/b/`, a second `/d/` or a sentence with no `/z/` after the verb; `node scripts/find.mjs --word 'role=z|d|b,ending=rn' --count` gives 18, all as the solver change leaves them. In the solver fixtures, `src/interpret/fixtures/solve-links.txt` lk50 and lk51 hold only verb terms, so no golden moves.

## Open decisions

1. **How the `-rn` nouns are encoded.** *The statement that S* (and the other eight kinds) needs a term apart from the plain clause.
   - (a) A wrapper term in the object place carrying the series vowel, `sa(V, cl(S))`.
   - (b) A detail on the clause term, which changes `cl(S)` and moves every `darl` golden.
   - (c) A new predicate beside the claim, which splits one object into two facts and leaves the bare clause in the verb's place.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). It keeps the clause term intact for every row that reads it, moves no golden, and the vowel keeps `daorn` and `duorn` apart.

   **User decision (2026-12-17):** (a). It keeps the clause term intact for every row that reads it, moves no golden, and the vowel keeps `daorn` and `duorn` apart.

2. **The speaker's own act.** Whether `zuwen varn S`, `zuwen vaorn S` and `zuwen vuorn S` claim their sentence.
   - (a) `varn` and `vaorn` claim S and `vuorn` claims `neg(S)` when the `/z/` is the speaker; the other six verbs claim nothing about S.
   - (b) No claim: only the act words make an act, and `zuwen varn` reports the speaker's act like anyone else's.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). The page says the verb lets you make the act, a bare say word is already the speaker's performative (D-46), and a learner who says *I deny that S* and then *S* expects a clash.

   **User decision (2026-12-17):** (a). The page says the verb lets you make the act, a bare say word is already the speaker's performative (D-46), and a learner who says *I deny that S* and then *S* expects a clash.

3. **A second `/d/` beside the sentence.**
   - (a) Reject it under right-close: the sentence is the verb's `/d/`.
   - (b) Give the extra `/d/` a reading (*about X*), a new design nothing asks for.

   **Class:** autonomous, Following the grammar.
   **Recommendation (high):** (a). `darth` already fills the same `/d/` and is rejected beside another one, so the page's own rule decides it.

   **User decision (2026-12-17):** (a). `darth` already fills the same `/d/` and is rejected beside another one, so the page's own rule decides it.

4. **Where the recipient goes.**
   - (a) Before the verb, as the person told goes before any stand-in: `zazozon balazun varn zalazun vehohel.`
   - (b) Right after the verb, with a tie-break that a `/b/` there is the verb's: the content could not open with its own `/b/`, and the `-rn` verb would be the one stand-in its sentence does not start right after.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). It follows the stand-in rule learners meet with `darl` in Beginner, already parses, and needs no tie-break; (b) makes `zazozon varn balazun varal.` ambiguous until the tie-break picks one reading.

   **User decision (2026-12-17):** (a). It follows the stand-in rule learners meet with `darl` in Beginner, already parses, and needs no tie-break; (b) makes `zazozon varn balazun varal.` ambiguous until the tie-break picks one reading.

## Definition of Done

- Decision 1 is built as its User decision says: each of the nine `-rn` nouns in `/z/`, `/d/` and `/b/` is written with the wrapper and its series vowel, the name joins `RESERVED`, and a test in `src/interpret/` shows `daorn` and `duorn` give different terms, as do `darn` and `darl`, and `zarn` and `zarl`. Reproduction: `zazozon vayebel daorn zahelan vehohel.` and `? zazozon vayebel duorn zahelan vehohel.` in a `reading.mjs probe` file → `yes`.
- Decision 2 is built as its User decision says: a translation row with its next free table number on the grammar row it reads, a fixture and a test, in a commit of its own with its ledger line. `zuwen varn zalazun vehohel.` then `zuwen vuorn zalazun vehohel.` clashes; `varn zalazun vehohel.` and `zazozon vaorn zalazun vehohel.` still claim nothing. Reproduction: those two turns in a `reading.mjs probe` file → `no clash`.
- `stand-in-roles.md#speech-act-verbs` states decision 2's reading with an example, and its agent summary and grammar-row stamp follow.
- Decision 3 is built: the parser rejects a second `/d/` in the clause of an `-rn` verb under right-close, on the grammar row with a reject example, and the page states that the sentence after the verb is its object. Reproduction: `node scripts/reading.mjs 'zazozon dodozel varn zalazun vehohel.'` → reads, `noRow slot:dependent` in a probe.
- Decision 4 is built: the page teaches the `/b/` before an `-rn` verb with an example and a link to the stand-in rule, the grammar row states it as an exception to the `/b/`-after-the-verb rule (`npm run grammar-exceptions` regenerated), and the rejection of `zazozon varn balazun zalazun vehohel.` names the form `zazozon balazun varn zalazun vehohel.`
- The sentence after an `-rn` verb may open as one after `darl` may: `zazozon varn varal balazun.` reads with `varal balazun` as the content, on the grammar row with an accept example. Reproduction: `node scripts/reading.mjs 'zazozon varn varal balazun.'` → `ERROR … joins.md#right-close`.
- Each construction the parser gains states its classification key on its grammar row ([classification table](../../meta/interpreter.md#classification-table)), and `unassigned-reserved.md` and `design-decisions.md` take what [a family with rows](../../meta/grammar-tables.md#changing) asks for each newly rejected spelling.
- `npm run sweep -- --diff` shows only this story's changes: the `noRow slot:dependent` of the second `/d/` gone, and no other fixture's golden `.lp` moved.
- `npm run build` passes, and `npm run verify -- --since origin/main` reports nothing new.
