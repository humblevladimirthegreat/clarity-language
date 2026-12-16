# Solver rows for speech-act verbs

**Status:** IDEA (2026-12-16). Written by the follow-ups refill `follow-ups-refill-2026-12-16` from a follow-up of story `rulings-stand-ins` (phase 3): three rows, each adding a predicate or an inference, are more than a follow-up holds.

**Related:** [stand-in roles](../../../grammar/advanced/stand-in-roles.md#speech-act-verbs), [solver](../../../meta/solver.md#adding-a-row) ([encoding](../../../meta/solver.md#encoding)), `src/interpret/translate-say.ts`

## Problem

Translation row 64 writes a speech-act verb's sentence (`varn`, `vern`, `vorn`, `vurn`) as its object and claims nothing more, so three readings `stand-in-roles.md#speech-act-verbs` teaches never reach the solver (checked with `node scripts/reading.mjs probe` on 2026-12-16):

- `varn zalazun vehohel.` with no `/z/` (*you can make that speech act*): the program holds only `holds(varn(d(cl(ehohe(z(alazu))))))`; the content is not claimed, and nothing says who may make the act.
- `zazozon vayebel darn zahelan vehohel.` gives the same term as `darl` (`holds(ayebe(z(azozo),d(cl(ehohe(z(ahela))))))`): *the statement that*, which the `n` of `darn` adds, is lost.
- A verb with a `/d/` of its own beside its sentence (`zazozon dodozel varn zalazun vehohel.`) is left `noRow slot:dependent`.

## Sketch

One row per reading, by `solver.md#adding-a-row`, each in its own commit with a line of the agent rulings ledger (review later), or one story with three parts:

1. A speech-act verb with no `/z/`: the act is open to the listener; whether the content is claimed depends on the act word.
2. `darn`: a term for *the statement that S*, distinct from the plain clause `S`, so the solver can tell a statement about a statement from one about the event.
3. A verb with its own `/d/` beside its sentence: the `/d/` and the sentence fill two places of one act.

## Open questions

1. **How is *the statement that S* encoded?** (a) a wrapper term, `stmt(cl(S))`, in the object place; (b) a detail on the clause term; (c) a new predicate beside the claim. (a) changes the encoding, which `solver.md#adding-a-row` calls blocking. **Recommendation:** (a), since a wrapper keeps the clause term intact for every row that reads it. Confidence: low.
2. **Does `varn S.` with no `/z/` claim S?** A statement act would; an ability reading (*you can state that*) would not. **Recommendation:** none; the page's own sentence decides it, so it goes to a grammar ruling first.
3. **Which place does the sentence fill when the verb has a `/d/` of its own?** **Recommendation:** none until the page says it.
