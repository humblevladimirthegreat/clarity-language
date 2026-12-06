# Rulings for the close and the refactor

**Status:** IDEA, 2026-12-06. The differences that `grammar-tables-close-refactor.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-close-tables-rulings.md` does for the batch before it. None is settled.
**Related:** the plan's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-close-refactor/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-close-refactor`; the **Differences** of `S3.md`, `S5.md`, `S6.md`, `R14.md`, `R15.md`), `grammar-tables-leftovers.md` (what the migration left by hand, the rows these differences touch among them).

## Problem

The plan moved the last rule shapes and the solver's head and rule texts onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. No unit logged a difference between a grammar page and an engine. The differences below sit between a row, its run-state text or a type's comment and the engine; each waits for a ruling before a row, a page or an engine changes.

Repro lines run `npm run -s rejection-of -- SENTENCE…` (`scripts/rejection-of.ts`: `reject <id>`, an error class, or `accept #hash`, a tab, the sentence).

## Sketch

### The hinges and the stand-ins

1. **`standInHostUndo` on any `u` stand-in** (`dependents.md#hinges`). The code raises it on any `u` stand-in after a hinge, whatever its letter, where the message names `burl` only: `'zazozon vowurol thovam durl zalazun vezuvel.'` → `reject standInHostUndo`. The row's host slot also says `letters: ["th"]`, where the code reads no letter.
2. **A zone refuses every hosted stand-in.** A grounds channel's `blarl` too: `'zazozon vowurol uom theyom blarl zalazun vezuvel.'` → `reject standInHost`; in the unit list `theyom blarl` passes.
3. **`retiredDespiteHinge`'s `grounds: false`** has no witness: a `blarl` after an offset on `hezem` is refused first (`'zazozon vowurol hezem blrul blarl zalazun vezuvel.'` → `reject blNoHost`), so the clause states the code but no sentence reaches it. The row's host now names `endings: ["m"]`, since `root: "eze"` alone also took `hezel` and `hezer`, which the code lets pass (`'zazozon vowurol hezel blalazun.'` → `accept`).

### The relations and the offsets

4. **`asOfOffset`'s slot** names all of `overlay.clauseHinge`; the code reads only the `as-of.*` glosses.
5. **`NumberBody.sign` on a numeric prefix** (`dated-channel.md#counting-from-now`). `NumberBody.sign` and `body: {}` pick out a numeric-prefix word (`bodyStem`), where `offsetSign` and `enforceIntentionHost` read `family.kind === "number"`. No site hands one over: a numeric-prefix `/b/` is not hosted (`zazozon thalom bragexezuyol vowurol.` has no `hosted`), so the rows and the code agree on every hosted `/b/` today.

### The numbers

6. **`Slot.body`'s comment** (`src/grammar/types.ts`) says *a numeric prefix's body before its `x`*; `bodyMatches` (`src/parse/number-body.ts`) read only number words until F6's `bodyStem`, and `numeric.reserved.rankFromEndSpecial` states a prefix body that its site does not read: `'zruowaxobewom vayebel.'` → `reject specialValueMarker` (from `enforcePrefixSpecialValueMarker`, not the row).
7. **`number.reserved.degreeCount`** (`number-roles.md#number-as-degree`). The row follows the code, not the field unit's first text: the code's blank takes any marker (`'zazozon zol w#_r gelazem.'` → `accept`), and the hairs slot needs `digits: { min: 0, max: 0 }` (`'zazozon zol w+3e-l gelazem.'` → `reject degreeNumber`). Whether a blank degree should take every marker is the question.

### The solver

8. **The say pair exceptions** (`hinge.if`, `hinge.only-if`, `hinge.iff` over `say`, `src/grammar/hinge.ts`) name the variables `C` and `S` where the program writes `P`: the row `holds(say(W, P, R, A, E, Out)) :- fits(c(Id), C), holds(C), on(Id).` against `src/interpret/fixtures/solve-say.lp`'s `holds(say(rules,v,u,a,l,owuro(z(azozo)))) :- fits(c("t:0.10"),P), holds(P), on("t:0.10").` Reading those pair texts would change the golden; the say-wrapped hinge takes rows 5 to 7's texts with the say wrap instead, and the pair texts are read only as a guard.
