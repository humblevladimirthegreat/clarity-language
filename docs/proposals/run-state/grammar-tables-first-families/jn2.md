# JN2: joins.md (*Everything* to *Clause joins*) and clause-sequence.md

Rows in `src/grammar/joins/clauses.ts`. None is live (`clauseSingleItem` names `at: afterListJoin`, not a sited position, so its `scope: "clause"` partner is not read); `engine-diff --diff` printed 0 differences. Forms checked 2026-12-03 with `node scripts/parse.mjs --check-lexicon`.

## Differences (none acted on)

### Unspecified member (`-r`)

2. *"`-x` goes after `-r` only."* The parser takes `-x` after any ending on a `/v/` join (`enforceJoinPlural`, enforce-word.ts: `word.reading === "join" && word.pos === "v"` returns before the ending is read).
   Repro: `node scripts/parse.mjs 'zazozon vezuvel vowurol valx.'` → `z-Azozon | [v-sleep | v-walk | v-and-x]`. The `joinPlural` row keeps it as an accept witness; the sentence is `pending`.
3. *"`-r` goes only on a join with one vowel (`a` / `o` / `e` / `u`), so a two-vowel join such as `ua` can't take it."* The engine agrees (`zuar vowurol.` → `ERROR …: stacked join vowels take no -r …`), but the id `stackedJoinResume` is anchored on `verb-and-stance-joins.md#vp-clause-forms` (`src/parse/constructions.ts:887`) while this H3 teaches it (M7a difference 2). Anchor only; no behavior differs. The sentence is `pending` until JN5's row (or a re-anchor) backs it.

### Clause joins (`/x/`)

1. *"A clause join never sits on one clause alone."* `zazozon vowurol xul.` is rejected (`clauseSingleItem`), but a join before one clause parses as a `crossJoin` linking a sentence before it, with none there.
   Repro: `node scripts/parse.mjs 'xul zazozon vowurol.'` → `x-not | z-Azozon | v-walk`. The rows keep it (accept witness of `clauseSingleItem` and `sentence.bodyClause.crossJoin`).

### Sequence (`-n`, clause only)

None. *"An act word … goes before the first clause only"*: `yol vehohel xan yol vowurol.` → `ERROR xan yol: a /y/ word starts a turn, before its body …` (speech-moves.md#turn-y), so the engine agrees; no row of this family states it (`pending`).

## Fields

### Everything (`ua`)

- **The `binder` family row is not written.** It would hold the `ua` frame (`joinSeries:ua`, `slot:newMember`, `joinSeries:uo`, all family `binder`, reach `clause`, scope.ts:108-111) as `forms`, with `self: true` and `textCites` with `binder`, and the binder boundary cells (boundaries.ts, column `binder`). Missing to write it: `inShortReply` for a binder frame (not checked), and one family row spans `ua` (JN2) and `uo` (JN3, `rank-joins.md#invert-u-stacks`), so its owner is the orchestrator's choice.
- **The pair `binder×binder` cannot be named.** `namedIds` (check.ts) names a pair from `composesWith`, a member case or a pair exception; the binder pair is a text-order pair with itself (`self: true`, `textCites … with: ["binder"]`, scope-profiles.ts), which none of those states. `composesWith: ["binder"]` would claim the solver composes the pair by its wrap, which nobody has checked. A check change (count `textCites.with` and `self` as naming a pair) or a pair field is needed.
- **New-member phrase**: which phrases bring in a member (`newMemberHead`, scope.ts) has no field; `slot.newMember` names the predicate.

### Unspecified member (`-r`)

- **Plural `-x` on a slot**: no `Slot` field says the word carries `-x`; `join.plural` states `-r` on `/z/ /d/ /b/` only, and `joinPlural` names `enforceJoinPlural`.
- **An either-or by letter on a word rule** (`-r` on `z d b`, or any ending on `v`): no field; the predicate holds it.
- **A closed root on a slot** (`retiredSomeone`: the neutral root + `-n`): no field; the predicate `retiredSomeone` (enforce-retired.ts) holds it.
- **Readings by arity and ending** (the single-item and standalone table): no field (M7a).

### Clause joins (`/x/`)

- **Between two clauses**: no position names it (`afterJoin` / `beforeJoin` are relative to the join), so `sentence.clause.midJoin` has no `at`.
- **Fence grouping** (a repeated join word keeps one flat list, a new one closes everything before it on the left, `joinClauseItems`): no field.
- **A partner that is a clause**: `clauseSingleItem`'s partner slot is `{}` (a word); no `Slot` picks out a clause.
- **Where a stand-in's dependent ends** (*"Every clause joined in the same sentence belongs to the dependent clause"*): no field (`pending`).

### Sequence (`-n`, clause only)

- **Not in a set**: no `Slot` field says *not a member of `parser.SEQUENCE_SERIES`*; `sequenceSeries` lists the five other series of `parser.JOIN_SERIES` as five slots.
