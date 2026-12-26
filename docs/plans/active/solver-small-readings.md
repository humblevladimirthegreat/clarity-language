# solver-small-readings: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1. Four of the five readings are fixed; the fifth waits for the user.
**Landable cut:** C1: D1, D2, D3 and D5 hold through it

## Work map

- D1 (a date and a time): C1, done
- D2 (*does the same with*): C1, done
- D3 (one of a title): C1, done
- D4 (*from X to Y* as one unit): C2, waits for the user (**Decisions for the user**)
- D5 (how long a sake lasts): C1, done
- D6 (the marks come off, and the laws pass): four of the five marks are off in C1; the mark `reading.fromTo` is C2's
- D7 (`verify --since origin/main`): C2, at the landing

Clusters:

- C1 (D1, D2, D3, D5): landable, done
- C2 (D4, D6, D7): landable

## Done items that hold

- D1, D2, D3, D5: `src/interpret/solve-small-readings.test.ts`, phase 1

## Closed files

- `src/interpret/match.ts`
- `src/interpret/sense.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-marks.ts`
- `src/interpret/value.ts`

## Clusters left

1. C2 (D4, D6, D7), after the user's answer.
   - On (a): in `src/solver-laws/lists.ts`, move the pair from `KNOWN_BREAKS` to `LAW_EXCEPTIONS` (law `differ`, row `reading.fromTo`, the quote a whole sentence of `digit-strings.md#time` that does not end in a colon); a test in `src/interpret/solve-small-readings.test.ts` that holds *yes* both ways; the exception's line in `docs/meta/solver.md` (*The laws*); the story's D4 reworded as the user's answer says; then `npm run -s page-readers -- --write`.
   - On (b): the reading of the split form on `docs/grammar/beginner/digit-strings.md` (`#time` and its practice answer 3), the row `reading.fromTo` (`src/grammar/numbers/core.ts:293-312`), and the solver: `src/interpret/read.ts:438` sets `values.fromTo` on the closing hook, which no detail term or match reads yet.
   - Either way: `KNOWN_BREAKS` empty, the epic's paragraph on these stories in `solver-testing.md#known` and its Status line, `npm run solver-laws -- --jobs 9`, the landing.

## Open files

None.

## Facts

- `isNameInstance(term)` (`src/interpret/value.ts`): a name on `-ln` or a span with `^@`.
- A date's value is `{ kind: "date", fields }`, its term `date("9")`; a label's or a clock time's stays `cd("9")`.
- A question's terms come right only from `readQuestion(log, …)`, never `readText`, when it resumes a word of the log.
- `zazozon ul bl_9 oel bl_17 vowurol.` and its split form are one term today: `w(dt("hookJob:extraNoun","ul",cd("9"),w),dt("hookJob:extraNoun","oel",cd("17"),w))`.

## Decisions settled

- One of a name (`-ln`) under a denial is `bearer(R)` and not the named one: autonomous, Following the grammar (`proper-names.md#name-instance--ln`), its own follow-up commit.
- C1 was built while D4 waits, since no part of it rests on the answer: autonomous.

## Decisions for the user

1. **Whether the split *from X to Y* follows from the one-unit form.** The story asks that `zazozon ul bl_9 oel bl_17 vowurol.` ? `zazozon ul bl_9 vowurol oel bl_17.` stop answering *yes*, and cites `digit-strings.md#time`. That section says the opposite: "With one verb, the two halves may also sit on either side of it, as two extra nouns", and it gives both sentences the English *Azozon walks from 9:00 to 17:00*, as its practice answer does again. The requirement came from sorting the breaks of the laws, where the row `reading.fromTo` has the two as a `differ` pair. With places the split form is *toward* (`zazozon ul blezahol vowurol oel bledavol.`, *from a station toward a train*, `locative-relations.md`), and going from X on to Y is still going toward Y, so the *yes* in this direction holds there too.
   - (a) Keep the *yes*. The pair becomes an exception of the law `differ` that quotes the page, a solver test holds the answer, and the story's item is reworded to say so.
   - (b) Make it *unknown*, as the story says, and change `digit-strings.md#time` and its practice answer so that the split form no longer has the same English.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The page teaches the two as two ways to say one thing, so a learner who asks one after the other should hear *yes*; (b) takes a natural word order away from times for no stated gain. It is medium, since the row and the story the user approved both have the two apart.
