# Solver rows for speech-act verbs

**Status:** IDEA (2026-12-16). Written by the follow-ups refill `follow-ups-refill-2026-12-16` from a follow-up of story `rulings-stand-ins` (phase 3): three rows, each adding a predicate or an inference, are more than a follow-up holds. Open questions researched 2026-12-16 (probes under [Research](#research)); the questions are still open.

**Related:** [stand-in roles](../../../grammar/advanced/stand-in-roles.md#speech-act-verbs), [no subject](../../../grammar/beginner/no-subject.md), [right-close fence](../../../grammar/beginner/joins.md#right-close), [solver](../../../meta/solver.md#adding-a-row) ([encoding](../../../meta/solver.md#encoding)), `src/interpret/translate.ts` (`term()`, case `clause`), `src/interpret/translate-say.ts`

## Problem

Translation row 64 writes a speech-act verb's sentence (`varn`, `vern`, `vorn`, `vurn`, `vaorn`, …) as its object and claims nothing more. Checked with `node scripts/reading.mjs probe` on 2026-12-16, three things that `stand-in-roles.md#speech-act-verbs` teaches never reach the solver:

- **A `-rn` noun loses its content kind.** Every `-rn` noun is written as the bare clause, the same term as `darl`: `darn` = `darl`, `zarn` = `zarl`, and `darn` = `dern` = `dorn`. Worst case: `daorn` (*a confirmation*) and `duorn` (*a denial*) give one term, so *Azozon sees the denial that Ahelan sits* follows from *Azozon sees the confirmation that Ahelan sits*.
- **The speaker's own act claims nothing.** The page says the verb lets you *make that speech act or report it*. Yet `zuwen varn zalazun vehohel.` (*I state that Alazun sits*) does not claim the sentence, and nothing clashes when it is followed by `zuwen vuorn zalazun vehohel.`
- **The parser accepts a second `/d/`.** `zazozon dodozel varn zalazun vehohel.` parses (and is left `noRow slot:dependent`), though the sentence after the verb already fills `/d/`.

## Sketch

1. **`-rn` nouns:** one wrapper term that carries the series vowel, `sa(V, cl(S))` (name to be chosen; `act` is taken in `RESERVED`). It is written in `term()`'s `clause` case when the stand-in link's key is `lexReading:standInNamed`. The link already carries `series` and `ending`, so no classification row changes. `zazozon vayebel daorn zahelan vehohel.` → `ayebe(z(azozo), d(sa(ao, cl(ehohe(z(ahela))))))`; `gagugom zarn zalazun vehohel.` → `isa(sa(a, cl(…)), agugo)`.
2. **The speaker's own act** (only if the ruling in question 2 goes that way): with `uwen` as `/z/`, `varn` and `vaorn` also claim the sentence, and `vuorn` claims its denial.
3. **A second `/d/`:** a parser rejection under the right-close rule, not a solver row.

## Open questions

1. **How is *the statement that S* encoded?** (a) a wrapper term in the object place; (b) a detail on the clause term; (c) a new predicate beside the claim. (b) changes `cl(S)` and moves every `darl` golden. (c) splits one object into two facts, and the verb's place would still hold the bare clause. (a) is a new term name inside `holds`, as `view`, `say` and `may` are. It leaves the [encoding](../../../meta/solver.md#encoding) rules unchanged. No fixture in the tree holds a `-rn` noun: `solve-links` lk50 and lk51 hold only verb terms. So no golden moves, and the row is **review later** (it adds a predicate), not blocking. The wrapper must carry the vowel, not only mark *statement*: there are nine `-rn` nouns, and `daorn` / `duorn` must differ. **Recommendation:** (a), `sa(V, cl(S))`. Confidence: medium.
2. **Does an `-rn` verb claim its sentence?**
   - **With no `/z/`:** no, and no row is needed. [No subject](../../../grammar/beginner/no-subject.md) says a missing `/z/` says nothing about who acted, so `varn zalazun vehohel.` is *It is stated that Alazun sits*. The current term `varn(d(cl(…)))` is exactly that reading, as `dazozon vayebel.` gives `ayebe(d(azozo))`. The earlier wording *you can make that speech act* read the page's phrase *so you can make that speech act or report it* as an ability reading; that phrase says what the verb is for. A reported act claims nothing, whoever acts (lk50; a speaking verb with `darl` doesn't either).
   - **With the speaker as `/z/`:** this is the real question. (a) `zuwen varn S` and `zuwen vaorn S` claim S, and `zuwen vuorn S` claims `neg(S)`. The other six verbs claim nothing about S as a fact: questions, commands, agreeing, declining and disputing assert no truth. (b) No claim: only the act words (`yal`, `yel`, …) make an act, and `zuwen varn` reports the speaker's act like anyone else's. Precedent for (a): a bare say word is already the speaker's performative ([D-46](../../../meta/design-decisions.md)). **Recommendation:** (a). A learner who says *I deny that S* and then *S* expects a clash. It is an inference the page does not state, so it needs a grammar ruling (one sentence on the page) before a review-later row. Confidence: medium.
3. **Which place does the sentence fill when the verb has a `/d/` of its own?** Neither: the form is not a sentence. The sentence after an `-rn` verb is that verb's `/d/`:
   - The solver writes it `d(cl(S))`.
   - `darth` takes its place as `/d/` (`zazozon vaorn darth.`).
   - `zazozon dodozel vaorn darth.` is rejected under [right-close](../../../grammar/beginner/joins.md#right-close), as is `zazozon dodozel vayebel dalazun.`

   So `zazozon dodozel varn zalazun vehohel.` holds two `/d/` in one clause, and the parser accepting it is a gap. The fix: a parser rejection naming right-close, a sentence on `stand-in-roles.md` (the sentence after the verb is its object), and the `unassigned-reserved.md` entry for a newly rejected spelling. The other option, a reading for the extra `/d/` (*about X*), is new design that nothing asks for. **Recommendation:** reject. Confidence: high.
4. **Where does a `/b/` go on an `-rn` verb?** (Found while probing.) [Speech moves](../../../grammar/beginner/speech-moves.md) keeps `/b/` right after the verb, but `zazozon varn balazun zalazun vehohel.` is rejected: the sentence starts right after the verb, so `balazun` ends up in the outer clause and `zalazun` is a second `/z/`. `zazozon balazun varn zalazun vehohel.` reads. Options: (a) the page states that `/b/` goes before an `-rn` verb, as a stated exception; (b) the parser lets one `/b/` sit between the verb and its sentence.
   - **The cost of (b) is an ambiguity.** After `darl`, the stand-in marks where the sentence starts (`vezuyol balazun darl …` and `vezuyol darl balazun …` differ). An `-rn` verb is both the verb and that mark, so a `/b/` right after it could belong to either clause. `zazozon varn balazun varal.` could be *Azozon states to Alazun that someone pays* or *Azozon states that Alazun is paid*. (b) needs a tie-break: a `/b/` right after an `-rn` verb is the verb's.
   - **That tie-break costs little.** It only takes away a sentence that opens with its own `/b/`, which never happens in default order (`varal balazun.`, *Alazun is paid*). The meaning keeps a default-order form, `zazozon varn varal balazun.` (a). Instead, it puts the cost on the common case: nine verbs would take their recipient before them, against the default order taught in Beginner.
   - **A second gap:** the parser starts the sentence after an `-rn` verb only when its first word is a `/z/`. `zazozon varn varal balazun.` is rejected, while `darl balazun varal` reads, so *Azozon states that Alazun is paid* has no form at all after an `-rn` verb. (b) needs that fixed in the same change.

   **Recommendation:** (b) with the tie-break, plus the parser fix for a sentence with no `/z/`. Confidence: medium; it is a grammar ruling.

**Not yet:** the `-rl` stand-ins also drop their vowel (`darl` = `derl` = `dorl`; only `derl` marks blanks used, in `reportedQuestion`). Changing `cl(S)` for them moves existing goldens, so it is blocking and a separate idea.

## Research

Probes of 2026-12-16 (`reading.mjs probe`, `--terms` on the verb):

| Input | Term or result |
|-------|----------------|
| `varn zalazun vehohel.` | `varn(d(cl(ehohe(z(alazu)))))`; `? zalazun vehohel.` unknown |
| `zazozon vaorn zalazun vehohel.` | `vaorn(z(azozo),d(cl(…)))`; content unknown |
| `zuwen varn …` then `zuwen vuorn …` | `varn(z(sp("speaker")),…)`, `vuorn(…)`; no clash |
| `zazozon vayebel` + `darl` / `derl` / `dorl` / `darn` / `dern` / `dorn` / `daorn` / `duorn` + `zahelan vehohel.` | all `ayebe(z(azozo),d(cl(ehohe(z(ahela)))))` |
| `gagugom zarl …` / `gagugom zarn …` | both `isa(cl(ehohe(z(alazu))),agugo)` |
| `zazozon dodozel varn zalazun vehohel.` | parses; `noRow slot:dependent` |
| `zazozon dodozel vaorn darth.` | rejected, `joins.md#right-close` |
| `zazozon varn balazun zalazun vehohel.` | rejected, `joins.md#right-close` |
| `zazozon balazun varn zalazun vehohel.` | parses, `b balazun` on the verb |
| `zazozon varn balazun varal.` / `zazozon varn varal balazun.` | both rejected, `joins.md#right-close` |
| `zazozon vayebel darl balazun varal.` | parses, `b balazun` in the dependent |

The stand-in link of a `-rn` noun carries `{series, ending: "rn", gloss}` (`daorn`: `series: "ao"`). No doc example has an `-rn` verb with no `/z/`, with its own `/d/`, or with a `/b/` (`node scripts/find.mjs --word 'role=v,ending=rn'`, 63 examples).
