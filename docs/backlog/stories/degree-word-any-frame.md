---
{
  "epic": "agent-ideas.md",
  "after": [
    "hygiene-split-translate-read"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Lets a degree word stand before any stance word, hinge or restrictor without taking the sentence out of the solver, by one rule in the reader in place of a list that has grown one kind of word at a time.

**Why `xhigh`:** a hedge that is dropped like a plain degree word gives a wrong *yes* that no other check sees.

*Its idea is quoted as it was found: phase 1 [checks it](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `degree-word-before-any-frame.md`, *A degree word before any frame word is that frame's degree*:

  > **Problem.**
  >
  > A `/w/` word describes the word right after it. When that word is a frame (a stance word, a hinge, a restrictor), `frameDetails` in `src/interpret/read.ts` keeps the `/w/` word only for the frames it lists, and leaves it `unplaced` before any other. An `unplaced` word takes the whole sentence out of the solver. The list has grown one frame at a time:
  >
  > - a sake word (`reader-fixes` A1, 7bca79a56);
  > - a `w(…)` aside before any frame word (`realizer-follow-ups-2026-12-17` C2, 96027e1cc);
  > - a restrictor (`rulings-replies-ability-restrictors` C4, c4fa560a9);
  > - a hinge, `wuhuram thahum blerulal` (`parser-gloss-follow-ups-2026-12-24` C2, 82474c50a).
  >
  > Each fix also taught the realizer to write the word back for that frame alone (`sakeWordGloss`, `hingeWord`).
  >
  > Still open, each `unplaced slot:nextDescriber` today:
  >
  > - an evidence channel: `zazozon vowurol wuhuram thebam.`
  > - MAY: `zazozon vowurol welazem thebum.`
  > - a word that hedges a hinge: `zahelan vudurul waburom thahum blerulal.` (*sort of because of rain*)
  >
  > **The general change.**
  >
  > - **The reader keeps a plain degree word on whatever frame it stands before,** with one rule in place of the list. The solver already reports a degree it does not write as `dropped` and keeps the rest of the sentence (`src/interpret/translate-dropped.ts`).
  > - **A word that takes something back stays apart.** `hedgeOf` (`src/interpret/value.ts`) names those: *almost*, `waburom`, an error bound. On a frame, the solver may not claim the frame as if the word were not there, so it needs a row or a refusal of its own.
  > - **The realizer writes a frame's degree words in one place,** right before the frame's word, whichever file writes that word.
  >
  > Not known yet: whether a page gives a graded channel or a graded MAY a reading of its own (`very-and-slightly.md`, `evidentiality.md`), which would make it a row and not a dropped detail.

**Cases so far:** four, each in the reader and again in the realizer: a sake word (7bca79a56), a `w(…)` aside before any frame word (96027e1cc), a restrictor (c4fa560a9) and a hinge (82474c50a).

**Cases still open,** probed on 2026-12-26 with `node scripts/reading.mjs`. Each leaves the degree word `unplaced`, and `node scripts/reading.mjs probe` then answers *unknown* to everything:

| Said | Asked | Today | Without the degree word | Under the picks |
|------|-------|-------|-------------------------|-----------------|
| `zazozon vowurol wuhuram thebam.` | `zazozon vowurol.` | *unknown* | *yes* | *yes* |
| `zazozon vowurol welazem thomam.` | `zazozon vowurol.` | *unknown* | *unknown* | *unknown*, with nothing `unplaced` |
| `zazozon vowurol welazem theguyom.` | `zazozon vowurol.` | *unknown* | see decision 2 | as without it |
| `zazozon wadowem thelom vowurol.` | `zazozon vowurol.` | *unknown* | *no* | *no* |
| `zahelan vudurul waburom thahum blerulal.` | `zahelan vudurul.` | *unknown* | *yes* | *yes* |
| `zahelan vudurul waburom thahum blerulal.` | `zahelan vudurul thahum blerulal.` | *unknown* | *yes* | *unknown* |

The third and fourth are cases the idea doesn't list. Its MAY example is written with `thebum`, which is not a word today; `thomam` is MAY.

**Open stories it would trim:** none.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one frame at a time.**
   - (a) The general change: the reader keeps a plain degree word on whatever frame it stands before, and the realizer writes it back in one place. About two phases.
   - (b) Case by case: a channel, MAY, an attitude, *not yet* and a hedged hinge, each in the reader and the realizer. About half a phase each, and the next frame word starts a new case.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). Five cases are open, two more than the idea found, and each fix so far touched the same two places.
2. **What a plain degree word on a stance word does to the claim** (`wuhuram thebam`, `welazem thomam`).
   - (a) Nothing: the sentence answers as it does without the word, and the solver reports the degree as `dropped`, as it does before a hinge.
   - (b) A reading of its own for each, such as a stronger report.
   - (c) An error.

   **Class:** autonomous, Combining readings. **Confidence:** medium.
   **Pick:** (a). `very-and-slightly.md#grading-a-quality` says that a degree word keeps the claim that the quality holds. How strong the evidence is has its own place, the ending of the channel, so (b) would say one thing in two ways with no rule for which wins. (c) bans what a learner builds from the rule that `/w/` describes the next word. What *hopefully* itself claims is a ruling of `rulings-claims-hope-should`: the graded word answers as the plain one does, whichever story lands first.
3. **What *sort of because of rain* claims:** `zahelan vudurul waburom thahum blerulal.`
   - (a) Both facts stand, and the link is left open: Ahelan left, it rained, and whether the one is because of the other is *unknown*.
   - (b) The link stands too, as after a plain degree word.
   - (c) The sentence stays out of the solver, as today.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). MAY right before a *because* already works so (`fault.md#fault`): after `zahelan vudurul thomam thahum blerulal.` the leaving is *yes* and the reason *unknown*. (b) claims what the speaker held back, and (c) loses the leaving, which nobody doubts.
4. **A hedge before any other frame** (`waburom thebam`, *almost* or an error bound before a stance word).
   - (a) The solver refuses it, with a reason that names the word, and the reader keeps the hedge on its frame.
   - (b) It drops the hedge, as it does a plain degree.

   **Class:** autonomous, Following the grammar. **Confidence:** high.
   **Pick:** (a). (b) would claim the frame as if the hedge were not there. The pages the refill read don't say what is left of a report that is only *sort of* a report; an owner who finds one that does follows it.

**The change.** In the reader, one rule keeps a plain degree word on its frame, and the list in `frameDetails` goes; a word `hedgeOf` names is kept too, marked as a hedge. The solver gets a row for a hedge on a hinge, and a refusal for a hedge on any other frame. The realizer writes a frame's degree words right before the frame's word in one place, and `sakeWordGloss` and `hingeWord` stop doing it themselves. `longer-chains.md#complex-chaining` says in a sentence what a hedged relation word claims, with the example of decision 3.

**What it waits on.** `hygiene-split-translate-read` moves `frameDetails` out of `src/interpret/read.ts` into a new file, `src/interpret/read-units.ts`.

**Files:** `src/interpret/read.ts` (or `src/interpret/read-units.ts`), `src/interpret/value.ts`, `src/interpret/translate-dropped.ts`, `src/realize/frames.ts`, `src/realize/frames-hinge.ts`, `src/realize/frames-sake.ts`, `docs/grammar/intermediate/longer-chains.md`, `docs/meta/interpreter.md`, `src/grammar/dependents/hinges.ts`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- `frameDetails` names no frame family for a plain degree word
- Each row of the table of open cases is a test with the answer of its last column
- `npm run realize -- view` writes each of its sentences back with its degree word
- A hedge on a frame other than a hinge is refused with a reason that names the word, in a test
- Decision 3 is stated on `longer-chains.md#complex-chaining`, in its own commit and with its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only sentences with a `/w/` word before a frame word
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: its `areas` name only `engine` and leave out `language`, though decision 3 states a new reading on `longer-chains.md#complex-chaining` and the story edits its row in `src/grammar/dependents/hinges.ts`, a major change by `backlog.md#areas`. Its probes reproduce, and its effort fits.
