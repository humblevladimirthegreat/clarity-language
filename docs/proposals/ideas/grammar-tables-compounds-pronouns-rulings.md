# Rulings for the compounds, pronouns and plurality

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-compounds-pronouns.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-speech-dependents-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-compounds-pronouns/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-compounds-pronouns`; the **Differences** of `S1.md` to `S4.md`, `R1.md` to `R5.md` and `E1.md` to `E4.md`), `grammar-tables-later-batches.md` (*Left by the compounds, pronouns and plurality batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/compounds.ts`, `src/grammar/pronouns/`, `src/grammar/plurality.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

The batch moved the compounds, the pronouns and plurality onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes.

Repro lines run `node scripts/parse.mjs` (a form and its gloss or error) or `node scripts/reading.mjs`.

## Sketch

By page and H3.

### compounds.md

1. **Two roots, one word** (`#two-roots-one-word`). The class key `wordFamily:x` has its hand anchor here, but its construction `word.family.x` is homed on `sakes.md#met`, a section on mid-word `th` (`WORD_FAMILY_CONSTRUCTIONS.x`, `constructions.ts`). `node scripts/parse.mjs --constructions 'zazozon dodozexohahal vayebel.'` → `… word.family.x, … word.xFamily.compound`.

### conversation-length.md

2. **Saying how long you can talk** (`#conversation-length`), the bid in a clause body. The hand entry named no parser id; the parser raises `abilitySlot`, so the row `compounds.bidInClause` names it. `node scripts/parse.mjs 'zalazun zazozoxon veruvol.'` → `ERROR zazozoxon: ability (x + vowel) goes on /v/ or /ɡ/ only; name + x + vowel + -n is a conversation-length bid only as a citation or a /y/ call — can-and-cant.md#ability`.
3. **Saying how long you can talk**, the status. The page states the rule (*A bid goes only on a named citation or a `/y/` call, with `-n`.*; *In a clause body, a name with `x`, a vowel, and `-n` is not a word.*), while the hand entry, and so the row, is *open*.
4. **Saying how long you can talk**, the entry's spelling. `zalazun zazozoxon veruvol.` also has two `/z/` nouns: without the bid, `node scripts/parse.mjs --check-lexicon 'zalazun zazozon veruvol.'` → `ERROR zalazun zazozon: two nouns of one role, or two verbs, in one clause close with a join word …`. The row keeps it as a reject and adds `zalazun dazozoxon vayebel.`.
5. **Saying how long you can talk**, one token, two readings. `token.greeting` covers both forms, and the reader keys them apart: `node scripts/reading.mjs 'yalazuxon.'` → `frame call edge:vocative "yalazuxon" party yalazuxon (named)`; `'alazuxen.'` → `frame force reading:greeting "alazuxen" hosted alazuxen (named)`. This matches `interpreter.md` (*under `/y/` it is a call*); the row has no `reads`, since one row cannot name both keys.

### pronouns.md

6. **Share** (`#share`). The page says a share names the person's part, not the person; the reader binds it to the person. `node scripts/reading.mjs 'zazozon dalazun vabuvul. zahelan dwuzem vayebel.'` → `claim verb vayebel | z zahelan (named) | d pronoun dwuzem -> zazozon (named)`; the parse gloss is `d-←episode-agent.same.part`.

### resume-sense.md

7. **Referring back to one sense of a root** (`#resume-sense`). *Only a content word or a compound takes `-rl` / `-rm`; a name has no sense to pin.* The parser accepts a pinned name and reads it as a plain resume: `node scripts/parse.mjs --check-lexicon 'zazozon vowurol. zazozorl vayebel.'` → `z-Azozon | v-walk . z-←Azozon | v-see` (`zazozorm` the same). The sentence is `prose.pending`.

### tag-pronouns.md

8. **Naming with a tag** (`#naming-with-a-tag`). *A pseudonym names people only. For a company, a town, or a dog, use `zwal`.* The parser accepts `-n` on a dog phrase: `node scripts/parse.mjs --check-lexicon 'zodozel zwan vowurol.'` → `[z-dog | z-tag.A.name] | v-walk`; `'zodozel zogozel zam zwan vowurol.'` → `[[z-dog | z-cat | z-and.open] | z-tag.A.name] | v-walk`. The sentence is `prose.pending`.

### plurality.md

9. **Associative group** (`#associative`), the ids. The trace names `word.plural.x` and `word.plural.th`, which `WORD_PLURAL_CONSTRUCTIONS` lacks (`constructions.ts` leaves out `w h th x`); the pages teach `-x` on a topic word and a holder, and no row covers them, so `constructionKey`'s `word.plural.*` prefix map stays code. `node scripts/parse.mjs --constructions 'xazozonx zazozon vowurol.'` → `word.plural.x`; `'zalazun theyomazozonx vudurul.'` → `word.plural.th`.
10. **Associative group**, the indefinite group. *With `-x` added, they introduce an indefinite group …* is `prose.pending`: the reader gives `zogozelx` a plain term, with nothing apart from `-nx` / `-rx`.

### collectives.md

11. **Verbs (`/v/`): collective** (`#verbs-v`), the anchor. `shared:collective`'s hand anchor is `#verbs-v` (`classes.ts`, `interpreter.md`), while its rule is taught under `#adjectives-g` (solver row 29, `realizer.md`). The row cites the hand anchor first, then `#adjectives-g`.
12. **Verbs (`/v/`): collective**, the co-agents. *Azozon is the only one named here, and still this is no solo …* is `prose.pending`: no field or engine reads the unnamed co-agents of a collective act.
13. **Vocatives (`/y/`)** (`#vocatives-y`) and **Addressing several people** (`#addressing-several-people`). `yawanx. zawanx vehohel.` links `zawanx` to the `yawanx` call, and the call's party prints `yawanx (named)`, while `interpreter.md` says *a `yawanx` call names no one new*. `node scripts/reading.mjs 'yawanx. zawanx vehohel.'` → `link addressees slot:addressees "zawanx" -> t:0.0`.
14. **Every word that takes `-x`** (`#where-x-sits`). The table lists no holder and no topic word, which the parser lets take `-x` (`enforceWord`, `enforce-word.ts`); `#associate-set-resolution` names the topic word only. `node scripts/parse.mjs --check-lexicon 'zalazun theyomazozonx vudurul.' 'xazozonx zazozon vowurol.'` → both accepted.

### Seen, not this batch's

15. `node scripts/reading.mjs 'xodozexohahal zalazun veruvol.'` → `link linker unit:linker "xodozexohahal"`, while `dependents/linkers.ts` calls an `/x/` compound a topic word.

## Open questions

Each difference above is one: does the page or the engine change? None is ruled here.
