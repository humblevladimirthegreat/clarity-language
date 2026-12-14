# Time landmarks after the hooks readings: a free hook's `blarl`, and an as-of resume's snapshot

**Status:** IDEA, 2026-12-14. From two follow-ups of story `simplify-hooks-relations-readings`, moved here by the follow-ups refill of 2026-12-14 because each needs a decision first.

**Related:** [since, while, at the moment when](../../../grammar/beginner/hooks.md#since), [hooked-join point back](../../../grammar/advanced/hooked-joins.md#hooked-joins-point-back), [as-of](../../../grammar/advanced/as-of.md#as-of); code: `src/parse/resolve.ts` (`noteLandmark`, `bindLandmark`, `considerAsOf`), `src/realize/details-hinge.ts` (`hingeLabel`); idea `between-pair-a-rule.md` (the other open point-back question).

## Problem

1. **A free hook's `blarl` and the `/h/` point back.** A free hook with `blarl` now takes a time reading (`ul blarl` *since*, `al blarl` *while*: hooks.md#since). The `/h/` point back of a hooked join (`bindLandmark`) looks for the latest *time* landmark, and `noteLandmark` marks a landmark as a time only for a time hinge's `bl-` word (a `bound` slot under a time host), an `/h/` hooked join's landmark, or a `blarl` in either. A free hook's `blarl` is noted as no time landmark, so an `/h/` point back after `zazozon vowurol ul blarl zalazun vezuvel.` skips it and binds an older time, or none.
2. **An as-of resume's snapshot.** An as-of resume (`henar`) now binds its pair's snapshot in resolve (`kind: "asOf"`), but the reader does not host that snapshot on the resume's detail, and the realizer assumes a resume hosts nothing: `details-hinge.ts` writes a resume bare (header, and `hingeLabel`'s `!detail.hosted && ending === "r"` arrow label). The meaning view of a resume so does not say which time it resumes, though resolve knows it.

## Sketch

- For 1: in `noteLandmark`, mark a `blarl` that a free hook with a time reading takes as a time landmark, as the hinge's `bl-` word is. Probe the `/h/` point back after each of `ul blarl`, `el blarl`, `al blarl` before and after.
- For 2: the reader hosts the bound snapshot on the resume's detail (`hosted`), and the realizer writes a hosted resume as it writes a resume today (bare `henar`, with its arrow label), never the snapshot again: the snapshot is the meaning, not a word to spell.

## Open questions

1. Is a free hook's `blarl` a time landmark for the `/h/` point back? Options: (a) yes, every `blarl` a hook with a time reading takes; (b) no, only a hinge's or a hooked join's, as now, and hooked-joins.md#hooked-joins-point-back says so. **Recommendation:** (a), medium: *since that moment* is as much a time as *after the storm*, and a learner pointing back to it would expect it found.
2. Should an as-of resume host its snapshot in the reading at all? Options: (a) host it, and change the realizer to write a hosted resume bare; (b) keep it in resolve's binds only, where the solver can read it. **Recommendation:** (a), low: it makes the meaning view say what the resume points at, but nothing reads it there yet.
