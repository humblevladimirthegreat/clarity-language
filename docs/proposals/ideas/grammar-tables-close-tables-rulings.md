# Rulings for the close, the tables

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-close-tables.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-close-rulings.md` does for the part before it. None is settled.
**Related:** the plan's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-close-tables/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-close-tables`; the **Differences** of `D1.md`, `F3.md` and `R5.md`), `grammar-tables-later-batches.md` (*Left by the close, part two*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), [interpreter](../../meta/interpreter.md), `src/grammar/numbers/roles.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/numeric-prefixes.ts`.

## Problem

The plan moved the classification, *Construction ids* and translation tables onto the rows and restated four rule shapes as row fields, with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page, a row's text and an engine differed, the row followed the engine. The seven differences below wait for a ruling before a row, a page or an engine changes. The translation rows, the class keys, and shapes A, C and E gave none.

The repro line runs `node scripts/parse.mjs SENTENCE`, which prints `ERROR` with the message for a rejected sentence and the tree for an accepted one, or `npm run -s class-row`.

## Sketch

By page and H3.

### interpreter.md

1. **The gloss-override key** (`#classification-table`). The page's key-types paragraph spelled the key as `overlay:<kind>:<pos>:<gloss>`; `overlayClassKey` (`src/interpret/classes.ts`) builds `overlay:<kind>:*:<gloss>`, and the deleted table's keys were spelled that way. The plan corrected the paragraph to `*`, following the engine. `npm run -s class-row -- overlay:clause_hinge` lists the `:*:` keys. To confirm: whether a gloss override should ever be per letter.
2. **The keys with no construction id** (`#construction-ids`). The deleted closing list of keys with no id left out `slot:newMember` and `slot:th`. `npm run -s class-row -- --ids slot unit | grep -B1 '(none)'`. Options: give each an id on a row, or state that frame keys reached only through the solver have none.

### numeric-prefixes and number bodies

3. **`has` or `allowed` on a number body** (`grammar-tables.md#number-body`). `NumberBody`'s `groups`, `decimal`, `percent` and `percentPoints` are read by the parser as *the number has one*; the numeric-prefix templates (`numeric.body.*` rows of `src/grammar/numeric-prefixes.ts`) write them meaning *allowed*. No row the parser reads uses them that way today, so nothing changes; a row that means *allowed* must leave the field out. Options: two fields per property, or a template rewrite that states only what is required.

### number-roles.md

4. **`rua` and `rue` on `/w/`** (`#number-as-degree`). The code rejects `wrual` and `wruel` (`degreeNumber`) and accepts `wruer`; the page names `ra`, `ru` and `re` for the degree count. `node scripts/parse.mjs 'zazozon zol wrual gelazem.'` → `ERROR wrual: a number on /w/ is the how-much blank, …`. The row `number.reserved.degreeCount` stays a `predicate` row, so its slots were not changed.
5. **A special value on `rua` / `rue`** (`#number-as-degree`). `wruawal`, `wruawul`, `wruewal`, `wruewul`, `wruewar`, `wruawar` and `wruawamor` raise `degreeNumber`, and no slot of the restated text picks them. `node scripts/parse.mjs 'zazozon zol wruawal gelazem.'` → `ERROR wruawal: …`. A slot `{ letters: ["w"], body: { markers: ["re", "rua", "rue"], special: true } }` would hold it, if the rejection stands.
6. **A label with a code group and the blank's `-r`** (`#number-as-degree`). `wrewar` (`w_w` with `-r`) and `wrewamor` raise `degreeNumber`, while the blank `wrer` is accepted; both are `re` with no digits, `-r`, and not special, so no field tells them apart. `node scripts/parse.mjs 'zazozon zol wrewar gelazem.'` → `ERROR wrewar: …`; `node scripts/parse.mjs 'zazozon zol wrer gelazem.'` parses. Options: rule that a labelled blank is allowed, or add a code-group field (`NumberBody.code`).

### evidentiality.md

7. **`th#` with digits that are no plain count** (`#hand-depth`). `th#2,3`, `th#2.5`, `th#2e3`, `th#50%`, `th#3e` and `th#2%` raise `handDepth`, whose message speaks of a count of hands from 2 (`th#2`); the row gained a second slot, `{ letters: ["th"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } }`, so that it keeps the code's rejection. `node scripts/parse.mjs 'zazozon th#2,3 vowurol.'` → `ERROR th#2,3: th#N counts the hands …`. Options: keep them under `handDepth` (closed, D-38), or give them a rejection of their own as *open*.

Items 4 and 7 were added to the restated rows' text in P1 so the rows would not accept what the code rejects; item 6 is why `degreeCount` stays code.
