# Rulings for the close, part one

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-close.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-feelings-topic-rulings.md` does for the batch before it. None is settled.
**Related:** the plan's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-close/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-close`; the **Differences** of `R1.md`, from `S1.md`), `grammar-tables-later-batches.md` (*Left by the close, part one*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/word-reach.ts`, `src/grammar/reviews.ts`, [design decisions](../../meta/design-decisions.md).

## Problem

The plan judged `word-reach.md` and the three level reviews, generated the four bound-tag hand entries from their rows, and folded `src/parse/constructions.ts` and `data/word-slots.csv` into the rows, with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The one difference below waits for a ruling before a row, a page or an engine changes. The level reviews, the registry move and the slot table gave none.

The repro line runs `node scripts/reading.mjs SENTENCE`.

## Sketch

By page and H3.

### word-reach.md

1. **From one word to past the period** (`#reach-sizes`, :36), the stance word. The page calls `thevemem` a stance word that stays in its clause; the reader frames it as an attitude, not a stance. Both reach one clause, so the page's reach claim holds; the name differs. `node scripts/reading.mjs 'thevemem zazozon vowurol xam zalazun veruvol.'` → `t:0.0/m0: frame attitude slot:th "thevemem"`, and no frame on `t:0.0/m1`. Options: the page names it an attitude word, as the reader does; or the reader's frame for `th-` stance words is renamed. The sentence is `prose.pending` in `word-reach.ts`, waiting also on a list `cite` for a boundary cell.
