---
{
  "epic": "simplify-feelings-sakes.md",
  "after": [
    "simplify-feelings-sakes-bars-once"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
Carry out the user's rulings on the epic's decisions: `simplify-feelings-sakes.md#decided-changes`. Decision 2 (b): a speaker attitude keeps its escape from the holder; `feelings.md#speaker-attitude` states the reason once and cites the holder + WANT form for someone else's hope, with no change to `src/grammar/feelings/more.ts`. Decision 4 (c), the one reading change: a say word over a list or an *every* applies to each member, a ban included, on `permission-consent.md#say-reach`, with *not both* taught by an existing joint form (stop and log it if none reads so), and the solver's say-over-list row and fixtures changed to match. Decision 1 (b): `fault.md#fault` teaches the *because* endings as the grade principle and drops "the hinge's own set"; `hingeStack` stays. Decisions 3 (a) and 5 (a) keep their readings and add their reasons. Every decision, adopted or rejected with a reason, gets its `docs/meta/design-decisions.md` entry, batched at the story's end with any `docs/meta/unassigned-reserved.md` line a newly rejected spelling needs.

Pages: `intermediate/feelings.md`, `beginner/fault.md`, `intermediate/permission-consent.md`, `beginner/sakes.md` (decision 3's reason, if it goes on the page). Outside this cluster: `docs/grammar/intermediate/holder.md` (`#what-the-holder-covers`, the attitude sentence, if its wording cites the new reason), `src/interpret/` (the say-over-list row, decision D1 of the former proposal `solver-coverage.md`, and its fixtures), `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`.

## Definition of Done

- Decision 2 (b): `feelings.md#speaker-attitude` states once why a speaker attitude keeps its escape from the holder and cites the holder + WANT form for someone else's hope; `src/grammar/feelings/more.ts` is unchanged.
- Decision 4 (c): `permission-consent.md#say-reach` teaches that a say word over a list or an *every* applies to each member, a ban included, with *not both* taught by an existing joint form, or the lack of one logged and the work stopped.
- The solver's say-over-list row and its fixtures match decision 4 (c).
- Decision 1 (b): `fault.md#fault` teaches the *because* endings as the grade principle and drops "the hinge's own set"; `hingeStack` stays.
- Decisions 3 (a) and 5 (a) keep their readings, with their reasons added.
- Every decision, adopted or rejected with a reason, has its `docs/meta/design-decisions.md` entry, with any `unassigned-reserved.md` line a newly rejected spelling needs.
- `npm run engine-diff -- --diff` shows only the changes the rulings name.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
