# The realizer's rows: differences left for a ruling

**Status:** IDEA, 2026-12-07; written at the end of plan `realizer-reads-rows.md`, which stated the realizer's canonical choices on their rows' `prefer` and switched the realizer to read them, with no realized sentence changed ([canonical choices](../../meta/realizer.md#canonical-choices), [what a row holds](../../meta/grammar-tables.md#rows)). None of the differences below is settled.
**Related:** `grammar-tables-leftovers.md` (the choices that stay code and the rows with no choice), [canonical choices](../../meta/realizer.md#canonical-choices), [round trip](../../meta/realizer.md#round-trip)

## Problem

A batch changes no output, so where a grammar page and the realizer disagree on the canonical form, the row was written to state what the realizer does, and the disagreement was logged, not settled. Six were logged. Each leaves a page example that the realizer writes back in another form, or a canonical choice that no reading reaches. Until each is ruled on, a learner who copies the page's form and a learner who copies the realizer's output see two shapes, and the page does not say which one is the house form.

## Sketch

Each difference with its reproduction line, as found on the tree of 2026-12-07:

1. **A locative relation's place** (`locative-relations.md#locative-relations`; rows in `src/grammar/relations/of-and-locative.ts`). The page's `/h/` examples put the relation word after the verb; the realizer writes it before the verb, with the other hosted relations. `npm run -s round-trip -- --prefer relations/of-and-locative.ts`: `zalazun vehohel hedam bledavol blezahol bal.` → `zalazun hedam bledavol blezahol bal vehohel.` (all seven witnesses alike). The page states no preference.
2. **A loan adverb's place** (`spans.md#pos`). The page writes it before the verb (`zazozon h<allegro> vowurol.`); the realizer writes it after, in `restrictors`. `npm run -s realize -- view 'zazozon h<allegro> vowurol.'` → `zazozon vowurol h<allegro>.`
3. **A one-word `/h/` aside's place** (`spans.md#asides-th`). The page writes it after the verb (`zazozon vowurol h(hugowul).`); the realizer writes it before. `npm run -s realize -- view 'zazozon vowurol h(hugowul).'` → `zazozon h(hugowul) vowurol.`
4. **A fill-ask's `/b/` blank** (`questions.md#fill-ask`). The page puts the blank first; the realizer leaves a `/b/` blank after the verb (`claim.ts`, `bodyPieces`: `blankRole` skips role `b`). `npm run -s realize -- view 'yel bar zahelan vowurol. bazozon.'` → `yel zahelan vowurol bar.`
5. **A blank joined to a noun** (`questions.md#fill-ask`). It stays in its role's place, not first: the term is a `list`, not a `blank`, so `blankRole` misses it. `npm run -s realize -- view 'yel dodozel dar zazozon vayebel.'` → `yel zazozon vayebel dodozel dar.`
6. **A topic word after a sentence linker** (`topic.md#topic`; the canonical choice's example). `xavedam xodozel …` does not read: the sentence takes one `/x/` word. `npm run -s realize -- view 'zazozon vowurol. xavedam xodozel zalen vowurol.'` → `does not read: found \`xodozel\` after \`xavedam\` …` (also with `xahom`, `xevewom`). The realizer's `topic` position after `linker` (`OPENING_ORDER`) is reached by no reading.

A ruling for 1 to 5 is either a row edit (the row's `preferSlot` names the page's place, and the realizer follows with no code edit) or a page sentence that names the realizer's place as the house form. For 6 it is a reading for the form, or dropping the position and the choice's example.

## Open questions

1. **Which side wins for a place (1 to 5)?** Options: (a) the page: edit the row's `preferSlot`, which changes realized text and the round-trip ratchets; (b) the realizer: the page states the house place beside its example. **Recommendation:** none yet, **low**: each needs the page's teaching read against the clause's order rules; 4 and 5 should be ruled together.
2. **The topic after a linker (6).** Options: (a) give the sentence a reading for a linker followed by a topic word; (b) drop the `topic` position after `linker` and the choice's example from `realizer.md`. **Recommendation:** (b), **low**: no page teaches the form, and (a) is new learning.
