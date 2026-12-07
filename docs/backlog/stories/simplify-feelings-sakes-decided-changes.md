---
{
  "status": "todo",
  "epic": "simplify-feelings-sakes.md",
  "priority": null,
  "after": [
    "simplify-feelings-sakes-bars-once"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Carry out the user's rulings on the epic's open decisions: `simplify-feelings-sakes.md#decided-changes`. If decision 2 is (a), a speaker attitude goes through the holder seam like every `/th/` mind word: rewrite `feelings.md#speaker-attitude` (drop "never `theguyom`; make hope the verb"), drop `escapes: holder` from the attitude row in `src/grammar/feelings/more.ts`, and fix the parser and reader to match. If decision 1 is (a), `thahul` reads *only because* and fault moves to the form the user settles, on `fault.md#fault`, `because-and-iff.md#closed-hinges` and `hingeStack` in `src/grammar/causation/because.ts`. Decisions 4 (b) and 5 (b) change `permission-consent.md#say-reach` and `cause.md#make`. Every decision, adopted or rejected with a reason, gets its `docs/meta/design-decisions.md` entry, batched at the story's end with any `docs/meta/unassigned-reserved.md` line a newly rejected spelling needs.

Pages: `intermediate/feelings.md`, `beginner/fault.md`, `intermediate/because-and-iff.md`, `intermediate/permission-consent.md`, `intermediate/cause.md`, `beginner/sakes.md` (decision 3's reason, if it goes on the page). Outside this cluster: `docs/grammar/intermediate/holder.md` (`#what-the-holder-covers`, line 369 on attitudes), `src/parse/scope-profiles.ts` (epic `scope-traits.md`'s file, if the attitude's escape is listed there), `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, and `src/interpret/` if a reader row reads the attitude's owner.

**Definition of Done:** `npm run verify -- --changed` passes; `npm run engine-diff -- --diff` shows only the changes the rulings name; `npm run build` clean.
