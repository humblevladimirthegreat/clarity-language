# Units

**Status:** READY, 2026-12-04. Phase 1 (units in the sidebar) landed 2026-11-11: the unit arrays in `reading-order.ts` hold 9 Beginner, 17 Intermediate, and 5 Advanced units, and the unit principles are in [learning-levels.md](../../meta/learning-levels.md#units). The user settled decisions 1 to 3 in [open decisions](#open-decisions): units cut by file size (2026-11-10); collapsible and not numbered (2026-11-10); one new item at an earlier checkpoint for a Review word that can't move (2026-11-11). The [later parts](#later-parts) are not planned; each needs its own go-ahead.

**Related:** [reading-order.ts](../../grammar/.vitepress/lib/reading-order.ts), [learning-levels.md](../../meta/learning-levels.md), [translation-exercises.md](../../meta/translation-exercises.md), [lexicon.md](../../meta/procedures/lexicon.md), [plan-units.ts](../../../scripts/plan-units.ts)

**Areas:** `language`, `learner`

**Design authority:** *none*. Units are an organizing layer; they add, remove, and change no form or reading.

## Problem

Units group each band's sittings in the sidebar, but a unit is only a title so far. A learner can't see what a unit lets them do or which units it assumes, nothing practises a unit as a whole, and vocabulary is not tied to a unit's theme.

## Goals

- Say what each unit is for, where the learner meets it.
- Practise each unit as a whole.
- Tie new vocabulary to the unit's theme.

## Non-goals

- Unit summary pages.
- Units for the Claritish track, the recipe track, or the cheat sheets.
- New sittings, splits, or band moves. A sitting that is too heavy (for example `evidentiality.md`, which leaves *How you know* at two sittings) is a separate restructure.

## Later parts
<a id="later-parts"></a>

Not planned; each needs its own go-ahead.

- **Unit intro block.** A short generated block at the top of a unit's first sitting, or a sidebar tooltip, giving the unit's title, what it lets the learner do, and which units it assumes.
- **Unit capstone practice.** One `### Practice` per unit, on its last sitting, that combines the unit's sittings. Policy goes in [translation-exercises.md](../../meta/translation-exercises.md).
- **Vocabulary slices.** Each unit introduces a themed slice of `core` vocabulary that its sittings and checkpoints use. Checkpoint word banks draw on the current unit and the units before it.

A reorder or a new unit table is checked with `npm run plan-units -- --units <table> --suggest`.

## Open decisions

1. **Units are cut by file size.**
   **User decision (2026-11-10):** Units are cut by file size, not taught-line counts.
2. **Units are collapsible and not numbered.**
   **User decision (2026-11-10):** Units are collapsible and not numbered.
3. **A Review word that can't move to its earliest reviewer.**
   **User decision (2026-11-11):** One new item at an earlier checkpoint introduces it (`erula` on `clause-sequence`).
