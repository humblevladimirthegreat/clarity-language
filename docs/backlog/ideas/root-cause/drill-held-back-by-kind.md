# The drill's held-back members from one rule of like members

**Status:** IDEA, 2026-12-19.

**Related:** [`src/forms/drill-sets.ts`](../../../../src/forms/drill-sets.ts), [grammar-tables.md#forms-drill](../../../meta/grammar-tables.md#forms-drill), `forms-from-rows.md#drill`.

## Problem

The forms drill trades each set's members in one cycle, and `heldBackMembers` in `src/forms/drill-sets.ts` takes out each member a cycle through it would make no trade an inventory can make. Each set that showed a new such member got one more kind of hold-back, one function each:

- the resume hooks, whose row gives them a second slot to point at (`reads.toByMember`, from the drill's first story);
- the joiner letter, which a form table cuts off the start of the linkers (`cutStartMembers`, `forms-word-drill` C1, *a role-letter trade moves the closed words on its letters*);
- the composed endings, `ln` is **-l** and more (`composedMembers`, `forms-word-drill` C2, *the ending constructions trade their one-letter members*);
- the written number markers, symbols beside the spoken ones (`writtenMembers`, `forms-word-drill` C3, *the number markers trade their spoken members*).

The last two say the same thing in two shapes: the cycle joined members of two kinds (one-letter and composed endings; written and spoken markers), and `forms-from-rows.md#drill` already says the drill trades only among members that differ in the one job. The next set with two kinds of member will need a fifth function.

## Sketch

The drill sorts a set's members into kinds before it cycles them, and cycles each kind alone: members written with no letter, members spelled as another member and more, and members whose spelling comes from another table (`same`) apart from those the set spells itself. A kind of one member is held back, named with its row as now. `heldBackMembers` then keeps only the hold-backs a row states (`reads.toByMember`, `dropStart`), and `composedMembers` and `writtenMembers` become the kinds. `npm run forms -- --drill --compare` should show no change.
