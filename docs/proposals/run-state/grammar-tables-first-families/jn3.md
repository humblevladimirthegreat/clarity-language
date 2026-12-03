# JN3: list-structure.md, rank-joins.md, set-joins.md

Rows in `src/grammar/joins/structure.ts`. Every difference below is logged, not acted on. Reproduce readings with `node scripts/reading.mjs`, forms with `node scripts/parse.mjs --check-lexicon`.

## Differences

### Respectively (`wubam`) (list-structure.md#respectively)

1. Page: "`wubam` can go on either list. Here it is before the join word of the first list, and the pairs are the same". Repro: a `same` pair `zazozon zalazun zal dogozel dodozel wubam dal vayebel.` / `zazozon zalazun wubam zal dogozel dodozel dal vayebel.` in `grammar-rows --check`. Printed: *read differently*. The row keeps no `same` pair.
2. Page: "`wubam` on both lists means the same". Repro: the pair `zazozon zalazun zal dogozel dodozel wubam dal vayebel.` / `zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.`. Printed: *read differently*.
3. Code comment: `src/parse/enforce.ts:270` says *Respectively (`wazem`)*; the word is `wubam`. `enforce-structure.ts` comments cite `joins.md § Respectively`; the anchor is `list-structure.md#respectively` (M7b saw it too).

### Rank joins (rank-joins.md#rank-joins)

4. Page: "In a tie, the order of the names doesn't matter. Swap them and you've made the same claim". Repro: the pair `zazozon zalazun zoel gamahum.` / `zalazun zazozon zoel gamahum.`. Printed: *read differently*.
5. The class key `joinSeries:oe` is anchored at `set-joins.md#set-joins-with-one-item-or-none` (`src/interpret/classes.ts`), a section that never names `oe`; the row cites `rank-joins.md#rank-joins`, where the tie is taught.

### *Everything but*, *last first*, *anything but these* (rank-joins.md#invert-u-stacks)

6. The frame key `joinSeries:ue` is anchored at `set-joins.md#and-or-and-denying-a-whole-list` (`src/parse/scope.ts` `FRAME_KEYS`), a section that never names `ue`; the row cites `rank-joins.md#invert-u-stacks`.
7. Unassigned-reserved § Joins, *a rank or route join (`e` / `ue` / `ae`) with a number as a threshold*: no id rejects it. Repro: `node scripts/parse.mjs --check-lexicon 'zodozel zogozel zel gragel vowurol.' 'zodozel zogozel zuel gragel vowurol.' 'zodozel zogozel zael gragel vowurol.'`. Printed: all three parse (the number a shared `/ɡ/`). No reservation row: its reject witnesses would parse, and a new rejection id is a decision.

## Fields

### A word for the whole list (list-structure.md#a-word-for-the-whole-list)

- **Partner two units on** (`listHookNotLast`): the units before the hook and two after it (past its `/b/`) are noun phrases in one role; `adjacent` covers one step only. The rule stays in code; its status row is `reserved.listHookNotLast` (hooks/in-clause.ts); the item hook rows carry the reject witness.
- **Shared-role table** (`classifySharedRole`, resolve.ts): no field maps a join series to a SHARED role, and none says *any series not in these sets* (ordinary) or *a plural `/ɡ/` package* (collective). The four `shared.*` rows name the predicate.
- The class key `unit:hook` (rows `fromRows`) is anchored on `hooks.md#including-am-al`, so the two item hook rows carry no `reads`: a second anchor fails at load.

### Respectively (`wubam`) (list-structure.md#respectively)

- **List part item count** (`joinDetail`: two or more items) and **equal-length partner** (`respectivePartner`: another `a` list with the same item count): `count` counts words in a scope against a number, not two lists against each other. The rows name `enforceRespectively`.
- **A slot that is none of these sets** (`joinDetail`: a `/w/` before a join that is not `wubam` nor an unpicked host's `wohevem`): no negative `set` field.
- **Unpicked join host** (`unpickedJoin`): a hooked join on `-m` or `oe` on `-m`; a partner slot holds one of the two. The row names `isUnpickedJoinHost`.
- `joinDetail` has three sites (token walk, slot walk, part walk); `at: ["listLast"]` names one, and none is sited yet, so no JN3 row is live.

### Rank and set joins (rank-joins.md, set-joins.md)

- The `join.<series>` class keys: `memberRow` (expand.ts) fills `{member}` in witnesses only, not in `reads.classKey`, so the set row of lists.ts cannot give `joinSeries:<member>`; JN3 writes one row per series (`joinSeries.ao`, `.uo`, `.ue`, `.ae`, `.oe`) with its key, family and reach.
