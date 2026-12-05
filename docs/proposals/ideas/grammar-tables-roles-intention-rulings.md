# Rulings for the roles and intention

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-roles-intention.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-comparatives-relations-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-roles-intention/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-roles-intention`; the **Differences** of `S1.md` to `S4.md`, which `R1.md` to `R4.md` carry), `grammar-tables-later-batches.md` (*Left by the roles and intention batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/roles/`, `src/grammar/intention/`, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design decisions](../../meta/design-decisions.md).

## Problem

The batch moved the roles and intention families onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes. viewpoint, intention and try gave none.

Repro lines run `npx --no-install tsx tmp/scratch/rej.ts SENTENCE…`, the rejection probe (`parseWithTables` on `loadDefaultTables()`; it prints the `ConstructionError`'s rejection id, `no id` with the message for another error, or `accepted`; its source is in the plan's P1 notes), `node scripts/reading.mjs`, or `node scripts/parse.mjs`.

## Sketch

By page and H3.

### roles.md

1. **Role compounds: the doer** (`#role-compounds`), *It is never one piece of another compound.* (:61, `prose.pending`). `rej.ts 'zodozwuzeduyol vezuvel.'` → `accepted` (the inner `wuz` read as part of the stem). The hand entry (§ *Role compounds*, a role compound as a piece of a compound) is open and names no spelling.
2. **Role compounds**, `design-decisions.md#hooked-parts-and-the-result` retires `doxezuvel` and others; `parse.mjs 'doxezuvel vezuvel.'` → `d-for-x-sleep | v-sleep` (a hook-prefix word). The decision retires a reading, not the spelling; the hand entry (a role word for a hooked part) stays by hand.
3. **Saying someone does it** (`#saying-someone-does-it`), *Under `/y/` with `-n` or `-r` it calls someone (`ywozebebun` calls the doctor).* (:301). `parse.mjs 'ywozebebun.'` → `y-role-agent-Ebebun` (the stem read as a name). The word is accepted, as the row states; the gloss differs.

### role-parts.md

4. **Content of the event** (`#content-of-the-event`), a `y` pointer after a statement. The page lists a remark among turns and says *`dwuyer` is the latest turn*. `rej.ts 'zazozon vowurol. zahelan dwuyer vayebel.' 'yal zazozon vowurol. zahelan dwuyer vayebel.' 'zazozon vowurol. zahelan dwuyur vayebel.'` → `pointerUnbound` three times; `yel zazozon vowurol. zahelan dwuyer vayebel.` → `accepted`. A turn is recorded only when its utterance has a head (`resolve.ts`, act word, interjection, vocative or polar).
5. **Content of the event**, `reserved.roleNonPart` (`zweyual`, `hweral`) is open, as its hand entry was, while `design-decisions.md` § *Kind indefinites* names both spellings as retired.

### want-and-decide.md and stance-bars.md

6. **Who sets the bar** (`stance-bars.md#who-sets-the-bar`), *WANT takes no `/b/`.* `rej.ts 'zanal thalom blugorum gragel zuol garolem.'` → `accepted` (a time offset on the WANT bar); a person `/b/` there, `zanal thalom blalazun zuol garolem.`, → `intentionHost`. The `intentionHost` row follows the engine: the number-offset exception stays in `enforceIntentionHost`.

### can-and-cant.md

7. **Ability and incapability** (`#can-be-role-ability`): the reader gives no ability frame on a role compound with ability, though the page teaches *can be the author*. `reading.mjs 'zalazun gwuzaruyoxam.'` → `claim verb - | z zalazun (named) | pred gwuzaruyoxam {adjective slot:adj gwuzaruyoxam}` (compare `'zazozon vozuyexol.'`: `(ability xFamily:ability "vozuyexol")`). The trace has `role.ability`.
8. **When there is no single verb** (`#ability-fallback`) and `#can-xa`: the page teaches `oda` on `/h/` or `/w/`, and no ability on a noun, a name or an `/h/` word apart from the special word; the engine accepts the hostless root on every letter, and on `/th/` reads it as a frame. `rej.ts 'zodaxol vowurol.' 'zazozon dodaxol vayebel.' 'zazozon vodaxol.' 'zazozon thodaxol vowurol.'` → `accepted` four times; `reading.mjs 'zazozon thodaxol vowurol.'` → `frame ability xFamily:ability "thodaxol"`. Beside it, an engine note: no word reaches the frame keys `overlay:ability:h` and `:w` (`hodaxol` gets `lexReading:ability`, `wodaxam` `xFamily:ability`).

### Closed hand entries that name no decision

These stay by hand in `unassigned-reserved.md`, with no row and no status, until a ruling names the decision that closes them or opens them:

9. § *Role pointers*: `dwugar` / `dwuwar` (`pointerOtherState`, `pointerOtherExtent`, raised by `enforcePointer`). `role-parts.md` :246 states *`dwugar` and `dwuwar` are not words: no clause names a resulting state or an amount for *the other* to differ from.* (pending). Options: a predicate row cited `allowed` on that sentence, or `closed` with a new `design-decisions.md` section; the drafted rows are in `S2.md`. A row keyed `roles|role-parts.md#content-of-the-event` collides with `reserved.roleNonPart`'s placement key and needs a `site`.
10. § *Role compounds*: **`v`** in a role compound (`zwavowurel`, no word: `Expected [rlm] but "w" found.`).
