# The code of the grammar tables in a folder of its own

**Status:** IDEA, 2027-01-01.

**Related:** [`src/lint/grammar-literals.ts`](../../../../src/lint/grammar-literals.ts), [grammar-tables.md](../../../meta/grammar-tables.md), [code-layout.md#splitting-a-file](../../../meta/code-layout.md#splitting-a-file).

## Problem

`src/grammar/` holds rows, which are literals only, and the code that reads, checks and renders them, side by side. The grammar-literal lint holds every file directly in the folder to literals unless its `EXEMPT` list names it, so each new code file there needs an entry, a mention in the lint's header comment, and often a name in its test. An editor who forgets it learns so only from the lint.

More than 20 commits have changed the list, most of them to add a file. Some of them:

- `72de6abd4`, `stamp.ts`;
- `9cb8a992f`, `check-slots.ts`;
- `b9947c7ad`, `check-shape-rows.ts`;
- `9a857aa30`, the claim files;
- `4a9334659`, `cites.ts`;
- `hygiene-split-grammar-types`, `solver-types.ts` and `claim-types.ts`.

`git log -G'^const EXEMPT = new Set' -- src/lint/grammar-literals.ts` lists them all.

## Sketch

Where a file sits says what it may hold. The exempt files move to one folder, `src/grammar/engine/`, which the lint leaves out by its path, and every other file under `src/grammar/` holds literals. `EXEMPT`, its header comment and the list in the header of `types.ts` go, and a new code file needs no entry.

## Open questions

1. **Which side moves?**
   - (a) The code, to `src/grammar/engine/`.
   - (b) The row files that sit directly in `src/grammar/`, each to a family folder.

   **Recommendation (medium):** (a). The rows' paths stand in each `GrammarFile`'s `file` field and in what is generated from it, and the code's mostly in imports, which a move rewrites.
2. **Do the type files and `index.ts` move too?** Most files of the folder import them.

   **Recommendation (medium):** yes, so that no name is left for the lint to list.
3. **Which open stories would it trim?** None: no other open story names the lint or its list.
