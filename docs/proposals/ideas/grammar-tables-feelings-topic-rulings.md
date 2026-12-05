# Rulings for the feelings and topic

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-feelings-topic.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-roles-intention-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-feelings-topic/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-feelings-topic`; the **Differences** of `R3.md` and `R4.md`, from `S3.md` and `S4.md`), `grammar-tables-later-batches.md` (*Left by the feelings and topic batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/feelings/`, `src/grammar/topic.ts`, `src/grammar/knowing/say.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design decisions](../../meta/design-decisions.md).

## Problem

The batch moved the feelings and topic families onto rows, and judged permission-consent in the knowing family's `say.ts`, with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes. how-you-feel, thanks-and-sorry and feelings gave none.

Repro lines run `node scripts/reading.mjs probe` (one file, cases separated by `---`) or `npx --no-install tsx tmp/scratch/rej.ts SENTENCE…`, the rejection probe (`parseWithTables` on `loadDefaultTables()`; it prints the `ConstructionError`'s rejection id, `no id` with the message for another error, or `accepted`).

## Sketch

By page and H3.

### permission-consent.md

1. **Say reach** (`#say-reach`), two say words in one clause. The page's example `zazozon vowurol hwovam hwuvum.` is one clause; the parser accepts it and the solver leaves the reading out. `reading.mjs probe` on `zazozon vowurol hwovam hwuvum.`, `zuwen dodozel om balazun vowurol hwudar hwevam blalazun.` (`#consent` :292) and `zazozon vowurol hwuval hwuvul.` → `left t:0.0 noRow wordFamily:say; no clash` each. Across two turns, `zazozon vowurol hwuval.` / `zazozon vowurol hwuvul.` → `clash t:0.0 t:0.1 atom say(rules,v,u,u,l,owuro(z(azozo)))`. The say profile has no `self` (no say × say row).
2. **Say words** (`#say-words`), a stale anchor in code comments: `permission-consent.md#requirement` (`src/interpret/solve.ts` 210, `src/interpret/translate.ts` 70) names no section of the page. Comment only, no output.

### topic.md

3. **The topic pronoun** (`#topic-pronoun`), *For the topic's, the word after `om` is always `balen`, whatever role the owned thing has* (:121, `prose.pending`). `rej.ts 'xazozon zodozel om zalen vowurol.'` → `accepted`; `om balen` is accepted too.
