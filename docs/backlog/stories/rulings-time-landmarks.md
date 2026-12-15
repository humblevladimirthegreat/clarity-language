---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle two time-landmark questions left by the hooks readings: whether a free hook's `blarl` is a time landmark for the `/h/` point back, and whether an as-of resume hosts its snapshot. From the idea `time-landmarks-and-as-of-hosting.md` (2026-12-14), two follow-ups of story `simplify-hooks-relations-readings`.

**Design authority:** `hooks.md#since`, `hooked-joins.md#hooked-joins-point-back`, `as-of.md#as-of`; code `src/parse/resolve.ts` (`noteLandmark`, `bindLandmark`, `considerAsOf`), `src/realize/details-hinge.ts` (`hingeLabel`).

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Items

1. **A free hook's `blarl` and the `/h/` point back.** A free hook with `blarl` takes a time reading (`ul blarl` *since*, `al blarl` *while*: `hooks.md#since`). The `/h/` point back of a hooked join (`bindLandmark`) looks for the latest *time* landmark, and `noteLandmark` marks a landmark as a time only for a time hinge's `bl-` word (a `bound` slot under a time host), an `/h/` hooked join's landmark, or a `blarl` in either. A free hook's `blarl` is noted as no time landmark, so an `/h/` point back after `zazozon vowurol ul blarl zalazun vezuvel.` skips it and binds an older time, or none. Ruling: the idea's recommendation (a, medium), `rule-covers` (settling rule 6): every `blarl` that a hook with a time reading takes is a time landmark, as the hinge's `bl-` word is; *since that moment* is as much a time as *after the storm*. The owner probes the `/h/` point back after each of `ul blarl`, `el blarl`, `al blarl` before and after. The option not taken: only a hinge's or a hooked join's, as now, with `hooked-joins.md#hooked-joins-point-back` saying so.
2. **An as-of resume's snapshot.** An as-of resume (`henar`) binds its pair's snapshot in resolve (`kind: "asOf"`), but the reader does not host that snapshot on the resume's detail, and the realizer assumes a resume hosts nothing: `details-hinge.ts` writes a resume bare (header, and `hingeLabel`'s `!detail.hosted && ending === "r"` arrow label). The meaning view of a resume so does not say which time it resumes, though resolve knows it. Ruling: the idea's recommendation (a, low, so *flagged*): the reader hosts the bound snapshot on the resume's detail (`hosted`), and the realizer writes a hosted resume as it writes a resume today (bare `henar`, with its arrow label), never the snapshot again, since the snapshot is the meaning, not a word to spell. The option not taken: keep it in resolve's binds only, where the solver can read it.

## Definition of Done

- A free hook's time `blarl` is a time landmark: an `/h/` point back after `zazozon vowurol ul blarl zalazun vezuvel.` binds it, with a test, and `hooked-joins.md#hooked-joins-point-back` names it among the time landmarks; the ruling is a ledger line.
- The reader hosts an as-of resume's bound snapshot on its detail, with its `interpreter.md` sentence, and the realizer writes a hosted resume bare: `npm run round-trip -- --check` passes on the `as-of.md` examples; the ruling is a ledger line.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
