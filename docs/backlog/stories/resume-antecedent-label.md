---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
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
Makes the realizer gloss a word on **-r** with the label of the word it resumes, by one rule for every kind of word, so that *memory* stops coming back as *fishing*.

**Ideas:**

- `resume-carries-antecedent-label.md`, *A resume carries its antecedent's meaning in one place*:

  > A content word on **-r** means the word it resumes (pronouns.md#resume-r). The reader records that word's root on the resume, and the realizer writes `←` and the root's label. For each kind of antecedent whose meaning is not its root's, one more case was added, on both sides:
  >
  > - a resumed linker carries the linker's gloss (`619291e04`, `reading-realizer` C15b, `linkerLink` in `read.ts`);
  > - a topic word on **-r** carries the label of the word it resumes (`4a6da2c46`, `reading-realizer` C19c, also `linkerLink`);
  > - a plain word on **-r** that resumes a relation word carries its gloss in `values.gloss` (`76f255cdd`, `reading-realizer` C22, `resumedRelation` in `read-context.ts`, read by `plainWord` and `thingLeaf`);
  > - a resume of a degree word carries the degree word's job in `values.degree` (`forms-degree-words` C1b: `resumedDegree` in `read-context.ts`, called from `resumedRelation`, `pronoun` in `read-terms.ts` and `callTerm`; read by four realizer branches: `plainWord`, `predicateWord`, `thingLeaf`, `pronounLeaf`).
  >
  > Each case walks the same resume-of-a-resume chain to the first word, and the realizer gives each resume route (detail, predicate, thing, pronoun, call, linker) a branch of its own.

**State at the refill (2026-12-23):** holds, and it is wider than the idea says. The parser glosses each resume right, by `senseLabel` of the word it resumes (`antecedentResumePieces`, `src/parse/morph-gloss.ts:496`). The realizer asks for the root's own label on `-l` instead, under the resume's letter, unless a case says otherwise. What comes out wrong today:

| The word resumed | Resumes with a wrong label | Parser → realizer |
|------------------|----------------------------|-------------------|
| degree word, `welazem` | v, th | `very` → `elephant` |
| relation word, `hewem` | z, d, bl, v, th, y | `like` → `mirror` |
| linker, `xahom` | z, d, bl, v, g, h, th, y | `therefore` → `east` |
| a plain word whose own label is not its root's on `-l`, `vevum` | z, d, v, h, y | `memory` → `fishing` |

The last row is a kind the idea does not name, and its *else its root* would keep it wrong. On the grammar pages, 9 of the 217 resume labels in 2,474 examples are wrong: six of that last kind, three after a relation word. One of the six, `zwubawer` (`roles.md:280`), is a role compound's resume, which has a leaf of its own.

No check sees any of this. The wrong label still spells the same word, and the round trip compares readings, not glosses.

**Cases so far**, each a branch in the reader and one in the realizer: `619291e04` (linker; 3 files, +31 −13), `4a6da2c46` (topic; 3 files, +25 −1), `76f255cdd` (relation word; 5 files, +38 −3) and `3e997c463` (degree word; 12 files, +191 −34). None since the idea.

**Cases still open:** the 21 pairs of a word and a letter in the table, and `zwubawer`.

**Open stories it would trim:** none names these functions.

## Open decisions

1. **One label for every resume, or a case for each kind.** Each kind of word a resume can reach got its own branch, on the routes someone tried.
   - (a) One label, worked out as the parser does it, and one leaf that writes it. One phase.
   - (b) Carry on: a branch for each wrong label in the table, on each of the routes (detail, predicate, thing, pronoun, linker, stance). About a phase too, and the next kind of word starts again.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The realizer's gloss is what `npm run realize` prints and what the permissions check returns with a question it writes (`src/agent/permissions/question.ts`), and there *that memory* reads as *that fishing*. No grammar page shows it, and the Ageben beside it is right. (b) costs as much and leaves the plain words, two thirds of the wrong labels in the page examples, to be found one at a time.

   **User decision (2026-12-23):** (a). The realizer's gloss is what `npm run realize` prints and what the permissions check returns with a question it writes (`src/agent/permissions/question.ts`), and there *that memory* reads as *that fishing*. No grammar page shows it, and the Ageben beside it is right. (b) costs as much and leaves the plain words, two thirds of the wrong labels in the page examples, to be found one at a time.

## The change

Written for the recommended pick. Under (b), a branch for each row of the table.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **One walk.** The walk from a resume to the first word it reaches is written three times: `firstResumed` in `src/interpret/read-context.ts:576`, its copy in `src/interpret/read-resumed-frame.ts:12` (used there at 49 and in `src/interpret/read-recast.ts:25`), and the loop in `linkerLink` (`src/interpret/read.ts:761-766`). Keep the first and export it.
3. **One record.** The reader's `ctx.anaphors` already maps each resume to the word it resumes, and the readings do not carry it for a verb or a quality. In `read-context.ts`, keep it past the read: a `WeakMap` from a resume to its first word, filled once where `src/interpret/read.ts:1113` makes its passes over the finished readings, with a function that reads it. Key it by the word, not by the term: `normalize` copies the terms of a reading and keeps its words (`isWord`, `src/interpret/normalize.ts`). No reading gains a value, so `equal.ts`, the solver and every saved reading stay as they are.
4. **One label.** `Projector` (`src/realize/meaning.ts:240`) gives the view of a term, a detail or a frame whose word is such a resume a field of its own, `resumes`: `senseLabel({ ...first, plural: false }, tables)` (`src/parse/morph-gloss-labels.ts:26`), the function the parser uses. `equal.ts` lists the fields it compares by name, so it does not see this one.
5. **One leaf.** A function writes `←` and that label, with the pin mark where the resume pins a sense. Call it first in `thingLeaf` (`src/realize/terms.ts:130`), `plainWord` (212), `predicateWord` (707), `pronounLeaf` (`src/realize/terms-pronoun.ts:82`), `roleResumeLeaf` (62, for the stem after the reach and part), `bareStanceWordGloss` (`src/realize/frames-stance.ts:162`) and `topicLeaf` (`src/realize/link-linker.ts:28`). A resume that reaches nothing keeps its root's label. Delete the branches it replaces.
6. **Leave** `values.gloss` and `values.degree` on a resume: the reader's other users compare them, and a respelling of the degree words must not change a reading. Leave role pointers too, whose label is a part and not a word.
7. **Tests.** In `src/realize/residue-resume-gloss.test.ts`, one text for each row of the table and each letter, comparing the realizer's gloss with `morphGlossLine` of the text it spells, and the nine page examples: `roles.md:280`, `say-people-places.md:124`, 183, 726, 995, 1151, 1157 and 1181, `say-reasons.md:917`.

**Files:** `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/read-resumed-frame.ts`, `src/interpret/read-recast.ts`, `src/realize/meaning.ts`, `src/realize/terms.ts`, `src/realize/terms-pronoun.ts`, `src/realize/frames-stance.ts`, `src/realize/link-linker.ts`, `src/realize/residue-resume-gloss.test.ts`.

## Definition of Done

- `npm test -- src/realize/residue-resume-gloss.test.ts src/realize/link-linker.test.ts src/realize/terms-pronoun.test.ts src/interpret/read-values.test.ts`, the first holding every pair of the table and the nine page examples
- `git grep -n "function firstResumed" -- src/interpret` finds one line
- `npm run engine-diff -- --diff` changes no reading, no solver answer and no spelling, only glosses of words on **-r**
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
