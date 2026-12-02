# Core needs (`reading-realizer.md`)

Open core needs and unblocked keys between phases, appended after each merge from the units' registry files. A core unit removes the needs it closes; a residue unit removes the *Unblocked* keys it realizes.

## Core needs

### From U14c (phase 12)

- **Realizer rule (note for the residue unit):** a frame covered by a framed noun that also covers a later frame (`joinSeries:ua`, `zual godozel hwuvam vowurol thomam`, no doc example): a slot right after the framed nouns. (The call with a stance vowel and the likeness overlay are `ok` since phase 17.)
- **U21g's steps for it (phase 22, not started):** `earlyPieces` in `src/realize/frames-order.ts` throws the `noRule` gap; split the early frames into those a framed noun covers and the rest, add a body position right after `before` (the framed nouns) for the first group (body-position unit only) with a `pieceEntry` in a new `body-*.ts` file, and check `zual godozel hwuvam vowurol thomam.` (`zual godozel thomam vowurol.` is already `ok`).

## Unblocked

### From C15 (phase 15)

- `modifier` / `slot:w` (resume-sense.md:48, `zazozon welazem gugowul. zalazun welazer gerulol.`): a plain `/w/` resume the resolver binds now hosts its pronoun term (`bind: content`, antecedent `elephant`), with an `anaphor:content` link, as the `/h/` resume does. The trip is still `ok` (the realizer writes `w-←elephant` from `values.root`); nothing to realize unless the residue unit wants the pronoun path.

### From C15e (phase 15)

- Number details `+-`, `#-`, `h+e-`: every number word (detail, term, frame, blank) carries `values.marker` apart from `values.number` (`+-` vs `+` with exponent `-`). No trip reaches these today.

### From C22 (phase 22)

The view now carries `values.gloss` = the resumed relation's gloss (`like`) on a plain content word on -r that resumes an overlay (relation) word: on the `slot:adj` detail, on a `/ɡ/` predicate thing term, on a `slot:w` degree detail, and on a `unit:h` adverb detail. The realizer still writes `POS-←` plus the root's leaf on -l (`←exactly-like`); the residue unit should write `POS-←${values.gloss}` when `values.ending === "r"` and `values.gloss` is set, before the root-on-l fallback:

- `slot:newMember` (2 trips: `zalazun hewem blazozon vemowul. zuzewel gewer.`, `… zarowel wewer gelazem.`, say-people-places.md:1033, 1039): the `/ɡ/` predicate in `thingLeaf` (`src/realize/terms.ts`, the `own === "r" && !ending` branch) and the `slot:w` degree in `plainWord` (`src/realize/terms.ts`, the `root && ending === "r" && bare` line; `bare` excludes `built` only, so a gloss check goes before it).
- `unit:h` (1 trip: `zalazun hewem blazozon vemowul. zahelan hewer varowem.`, say-people-places.md:1045, today `h-←exactly-like`): the same `plainWord` line.
