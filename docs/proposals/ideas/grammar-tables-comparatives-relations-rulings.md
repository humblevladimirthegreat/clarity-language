# Rulings for the comparatives and relations

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-comparatives-relations.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-numbers-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-comparatives-relations/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-comparatives-relations`; the **Differences** of `S2.md`, `S3.md` and `S4.md`, which `R3.md`, `R5.md` and `R6.md` carry), `grammar-tables-later-batches.md` (*Left by the comparatives and relations batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/comparatives/`, `src/grammar/relations/`, [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

The batch moved the comparatives and relations families onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes. The comparative pages (comparatives, comparative-arity, vague-amounts, stance-bars) and of-relations, exactly-like and locative-relations gave none.

Repro lines run `npx --no-install tsx tmp/scratch/rej.ts SENTENCE…`, the rejection probe (`parseWithTables` on `loadDefaultTables()`; it prints the `ConstructionError`'s rejection id, `no id` with the message for another error, or `accepted`; its source is in the plan's P1 notes), `node scripts/reading.mjs`, or `node scripts/parse.mjs --check-lexicon` for a gloss.

## Sketch

By page and H3.

### social-ties.md

1. **Whose** (`#genitive`), *`om` never takes a person on the left: a person is not something someone uses.* (also :141; `prose.pending`). `rej.ts 'zazozon om balazun vowurol.'` → `accepted`, read `[z-Azozon | [used-by | b-Alazun]] | v-walk`. A row would need a lexical class (person) on the host noun.
2. **Whose**, *`gegunum` never does either, because no one owns a person.* (`prose.pending`). `parse.mjs --check-lexicon 'zazozon gegunum blalazun vowurol.'` → `[z-Azozon | [g-ownership | bl-Alazun]] | v-walk`, accepted.

### relations.md

3. **Likeness** (`#likeness`), *When the subject is a joined list and no `bl-` word follows, the model is the other members … Every hosted relation follows this rule.* On `/ɡ/` the reader distributes (`zazozon zalazun zal gewem.` → `shared distribute likeness overlay:likeness:g gewem`); on `/h/` it gives a detail with no model and no distribute: `reading.mjs 'zazozon zalazun zal hewem vowurol.'` → `detail likeness overlay:likeness:h hewem` (the same for `heham`, `hanem`). The solver may supply the members (solver row 28); not checked.

### same-role-words.md

4. **Same-role words** (`#same-role-words`). The page says B *is a second member of A's role, in the same event*, and the class table gives same-role words `lexReading:sameRole` and `overlay:likeness:cite`. The reader prints a hook detail with `hookJob:clause` and no claim for B: `reading.mjs 'zazozon abam zahelan vowurol.' 'zazozon ewem zalazun vowurol.'` → `claim verb vowurol | z zazozon (named)` and `detail hook hookJob:clause abam of zahelan (named)`. The rows and the class table agree (both keys now come from rows); the gap is where the reader reaches for them.

### as-of.md

All under **As-of** (`#as-of`).

5. **A `/ɡ/` as-of pair takes an offset.** `rej.ts 'zalazun dohahal genam blrul vudurul.' 'zalazun dohahal genam blazurom grugel vudurul.'` → both `accepted` (`[d-house | [g-as-of.ledger | bl-earlier]]`). `enforceOffsets` checks `/h/` units and the `/w/` pair, not the `/ɡ/` word's hosted `/b/`. Page: *The snapshot is never an offset from speech-now …*, which names no letter.
6. **Two as-of pairs on one noun.** `rej.ts 'zalazun dohahal genam bl_#22,7 gunom bl_#23,7 vudurul.'` → `accepted`. `asOfPerHost` counts `/h/` and `/th/` units only. Page: *A clause (or a noun or adjective, below) takes at most one* as-of *pair.* Two before one adjective fail with no id, in the grammar.
7. **A bare person as the snapshot.** `rej.ts 'zazozon henam blalazun vehohel.' 'zazozon hunom blalazun vehohel.' 'zazozon thenam blalazun thomam vehohel.'` → all `accepted`. Page: *It is never a bare person either …* (`prose.pending`).
8. **A resume with nothing to resume, or of the other word.** `rej.ts 'zalazun henar vudurul.' 'zalazun thunor thomam vudurul.' 'zalazun wenar gamahum vudurul.' 'zalazun henam bl_#22,7 vudurul. xazozon hunor vowurol.'` → all `accepted`. Page: *Write `henar` only after a clause that set whose-now with `henam` and a `/b/` …* and *repeat the same word with `-r`* (`prose.pending`; a cross-sentence check).
9. **A separate `h_#…` beside the pair.** `rej.ts 'zazozon henam bl_#22,7 h_#22,7 vehohel.'` → `accepted`. Page: *The* as-of *word already carries the date, so don't also write a separate `h_#22,7` for the same snapshot.* No absolute word, so no verdict is owed; whether the two dates must match is a reading question.
10. **A restrictor after the pair** (a reading, not a rejection). `rej.ts 'zazozon henam bl_#22,7 hual vozuyel.'` → `accepted`; the page says the `/h/` word there is read as one of the restrictor's occasions and whose-now is lost. Listed so no one takes it for a gap.
11. **The as-of **-l** spellings are content words.** `parse.mjs --check-lexicon 'henal' 'hunol' 'thenal' 'thunol' 'genal' 'gunol'` → `h-ledger`, `h-bookmark`, `th-ledger`, `th-bookmark`, `g-ledger`, `g-bookmark`. The § *Closed-root endings* bullet of `unassigned-reserved.md` lists *the as-of hinges* as an open **-l**; the parser reads the published roots `enal` / `unol`. The bullet stays by hand; a ruling may drop *and the as-of hinges* from it.
