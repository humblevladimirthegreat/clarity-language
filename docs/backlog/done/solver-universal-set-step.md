---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "solver-question-goals-by-parts"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Gives a closed `zual` one step that says which set it ranges over, so the next set with its own premise is one case in one place rather than a flag through four files.

**Ideas:**

- `universal-premise-by-step.md`, *A closed universal's premise from its step*:

  > A closed `zual` whose set is not a plain kind writes `holds(T[X]) :- holds(P[X]), on(Id).` with a premise `P[X]` that one step finds, and each such set was added as its own branch, threaded by a flag through the same four places: a step in `steps.ts`, a branch of `universalBody`'s `ranged` and its premise in `translate-body.ts`, a field on `Every` and `HeadShape` in `translate.ts`, and a branch of `headRule` in `translate-steps.ts` naming the row:
  >
  > - *everything*, *everything but X*: `universalRange`, `anyKind`, row 88 (`agent-permissions-sets`, the commit *decide what a closed zual with no kind ranges over*);
  > - *everyone we know*: `universalDomain`, `domain`, row 89 (`agent-permissions-sets`, the commit *decide how a set bounded by a role compound reads*);
  > - *everyone at the house*, *everyone there*: `universalBound`, `bound`, row 92 (`solver-taught-rows`, the commit *decide the point-back join's set*).
  >
  > The next set with a premise of its own (an open hooked join, a SHARED kind after a hooked join's landmark, items before one) takes a fifth copy of each piece.

**State at the refill (2026-12-22):** holds; no part has landed. Each set still has its own copy of each piece:

| Piece | Today |
|-------|-------|
| the step, `src/interpret/steps.ts` | `universalRange` (160), `universalDomain` (178), `universalBound` (206) |
| `universalBody`, `src/interpret/translate-body.ts:79` | `range`, `domain` and `bounded` (86-90), joined as `ranged` (91) for the guard and the leftovers only; the guard (92), `anyKind` (95), the premise (114), the whole term under a say word (127), the returned flags (139) |
| what writes the premise | `domainClaim` (162), `boundClaim` (147); row 88 writes `isa(X,K)` inline |
| the flags, `src/interpret/translate.ts` | `Every` (134), `HeadShape` (138), threaded at 939 and 981 |
| `headRule`, `src/interpret/translate-steps.ts:148` | row 89 (150), row 92 (151), rows 88 and 8 (152) |

**Cases so far**, each through the same four source files:

- `8a63955ca` (`agent-permissions-sets`): *everything*, *everything but X*, row 88; 13 files, +399 −34, half of it fixtures
- `36e4b7a1b` (`agent-permissions-sets`): *everyone we know*, row 89; 12 files, +219 −31
- `fba083d64` (`solver-taught-rows`): *everyone at the house*, row 92; 9 files, +122 −14

**Cases still open:** the comment on `universalBound` names three sets with *no row yet*: items before a hooked join, a SHARED kind after its landmark, and a split list. No story asks for one of them today.

**Open stories it would trim:** none names these functions. `simplify-joins-front-joins` may change the form of *everything but X*, which the step reads and the premise does not.

## Open decisions

1. **The general change, or a copy each time.** A set is added by copying the same pieces through four files.
   - (a) One step returns the set's row, its leftovers and what its premise is made of, and one path writes it. One phase; no answer changes.
   - (b) Carry on: the next set takes a fifth copy, about a cluster of the story that adds it.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a), though nothing waits on it. The solver then answers the next set (*every student at the house*) once its page rule is read, with no flag to forget in `headRule`. (b) is defensible while no story adds a set.

   **User decision (2026-12-23):** (a), though nothing waits on it. The solver then answers the next set (*every student at the house*) once its page rule is read, with no flag to forget in `headRule`. (b) is defensible while no story adds a set.

## The change

Written for the recommended pick.

1. Run `npm run engine-diff -- --save --reuse` first.
2. In `src/interpret/steps.ts`, `universalSet(list)` returns one of the three sets as data: its row number, its leftovers, and what its premise is made of (the kind or none, the role compound, the hook and its landmark). The idea has the step return a function that writes the premise; `steps.ts` holds no translator, so the writer stays in `src/interpret/translate-body.ts`.
3. In `src/interpret/translate-body.ts`, one function writes the premise (`isa(X, K)`, `C[X]` or `B[X]`) and one the whole term under a say word (`every(..)`), each from that data. `universalBody` keeps one `ranged` path. Two guards differ by set and stay: row 89's party must be a name or a person, and row 92 takes no wrap (both line 92).
4. `Every` and `HeadShape` carry the row number in place of `anyKind`, `domain` and `bound`, and `headRule` reads it.
5. `universalInstance` (row 8, a plain kind) stays apart: it sets `ctx.every`, which a hinge reads and the ranged sets do not.
6. A test in `src/interpret/steps.test.ts` for each set's data, and one for a list with none.

**Files:** `src/interpret/steps.ts`, `src/interpret/steps.test.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-steps.ts`, `src/interpret/translate.ts`.

## Definition of Done

- `npm test -- src/interpret/steps.test.ts src/interpret/translate-universals.test.ts src/interpret/translate-hooked-join.test.ts`, the last two unchanged
- `npm run engine-diff -- --diff` gives zero differences
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
