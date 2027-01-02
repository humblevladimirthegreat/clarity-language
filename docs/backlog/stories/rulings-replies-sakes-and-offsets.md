---
{
  "epic": "agent-ideas.md",
  "after": [
    "rulings-graded-hooks-and-small-words"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Settles what a short reply keeps of the sentence before, whether one word may hold two sakes, and where an offset from now may stand. Earlier stories sent three of these on as the user's.

**Why `xhigh`:** decisions 1 to 3 change what every short reply carries over, and decisions 4 and 5 refuse forms, with their rows, pages and `unassigned-reserved.md`.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `stated-should-in-a-short-reply.md`, *A stated should in a short reply*:

  > **Problem.**
  >
  > `zazozon vowurol thobathel.` means *Azozon should walk, for my health.* A second person adds `hanurul.` (*At night.*). The reply drops the *should* with the other `/th/` words, so it says that he does walk at night, a claim nobody made. The same happens when the second person asks `yel hanurul.` (*At night?*): the question is then whether he walks at night, and `yaol.` says that he does.
  >
  > After a question, the page has the *should* carry. So a learner who adds *At night* to a *should* is heard as an adviser after `yel` and as a witness without it.

  > **Sketch.**
  >
  > - **(a)** A stated *should* carries too: `hanurul.` is *he should walk at night*. Whose sake it then serves must be said. After a question it is the asker's, so here it would be the first speaker's.
  > - **(b)** As today: only an asked *should* carries, and the replier says the *should* again (`hanurul thawethel`), which keeps each person's oughts their own.
- `short-answers-keep-the-plan.md`, *Short answers that keep the asked plan or wish*:

  > **Problem.**
  >
  > A short reply says the sentence before again without its `/th/` words, except a *should*. So after `yel zar vowurol thagom.` (*Who plans to walk?*) the answer `zazozon.` claims that Azozon walks, and not that Azozon plans to. After `yel zar vowurol thelom.` (*Who isn't walking yet?*) the same answer claims that Azozon walks, which is the opposite of what an English speaker would mean.
  >
  > The page gives the reason for a *should*: it is what the question asks about. In these questions a plan, a wish, a decision, an imagined scene and *not yet* are what is asked about too, and the listener can't be meant to answer without them. An attitude of the asker's (*I doubt*, *luckily*) is not.

  > **Sketch.**
  >
  > - The reply keeps each `/th/` word that the question asks about: PLAN, WANT, DECISION, NOTIONAL and *not yet*, beside the *should*. It drops the asker's attitudes and channels, as now.
  > - The change is one sentence on the page, `inShortReply` on five rows, and the reader's `replyReader`. The truth check's `inAnswer` follows.
- `sake-word-of-two-sakes.md`, *A sake word of two sakes*:

  > **Problem.**
  >
  > `zewal guwaxawethal.` parses, glossed `g-competence-x-relatedness-met-lasting`: two sakes joined with `x` in one word, with one stance vowel and one ending for both. No page teaches it. A learner who builds it can't look it up, and a listener can't tell whether both sakes are met or only the last.
  >
  > The sake page already describes the word without it: "Every sake word has the same four parts: a sake root, mid-word `th`, a stance vowel, and an ending." For several sakes, `for-a-sake.md#attachment-sites` has the learner write several words, "one sake each" (`guwathal gawethal`).

  > **Sketch.**
  >
  > - **(a)** The parser refuses the word, as open. Its error says to write two sake words or a join, and `unassigned-reserved.md` gets the spelling. Two sakes then always take two stances, which is what telling sakes apart is for.
  > - **(b)** The word stays, and `compounds.md` says which sake the stance is about: both, or the last one.
- `offset-after-a-relation-word.md`, *Later after a relation word*:

  > **Problem.**
  >
  > The page says that a hook and a relation root take their landmark the same way, in a `bl-` word right after them. With an offset from now they differ: `zalazun al blral vowurol.` is a sentence and `zalazun hegalom blral vowurol.` is refused (`hostedJob`). A learner who has read the page has to know which of two like words takes *later*.
  >
  > D-10 gives the reason for the refusal: a bare *later* would date an event without saying how you know it, so an offset in the `/b/` of any `/th/` or `/h/` word outside a short list is not a sentence. A hook is on neither letter, so D-10 does not speak of `al blral`.

  > **Sketch.**
  >
  > - **(a)** The parser takes an offset after a relation root, as after a hook, and D-10 gets relation words as one more exception. No page says what `hegalom blral` (*past* and *later*) then means.
  > - **(b)** The page says the one difference: an offset from now goes after a hook, never after a relation root. The claim is cut to every other landmark.
  > - **(c)** The parser refuses the offset after a hook too, so both words are alike and D-10 has one rule.

**Probes at the refill (2027-01-02),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said, then the reply | What the reply claims today | Under the recommendations |
|------|-------|-------|
| `zazozon vowurol thobathel.` `hanurul.` | he walks at night | he should, for the first speaker's health |
| `zazozon vowurol thagom.` `hanurul.` | he walks at night | he plans to |
| `yel zar vowurol thagom.` `zazozon.` | he walks; the plan is *unknown* | he plans to |
| `yel zazozon vowurol thagom.` `yaol.` | he plans to; the walk is *unknown* | the same |
| `yel zar vowurol thelom.` `zazozon.` | he walks, and *not yet* is denied | he isn't walking yet |
| `yel zar vowurol theyum.` `zazozon.` | he really walks | he walks in the imagined scene |
| `yel zazozon thomam vowurol.` `hanurul.` | he walks at night | he might |
| `yel zar vowurol thevum.` `zazozon.` | he walks | the same |

| Form | Today | Under the recommendations |
|------|-------|-------|
| `zewal guwaxawethal.` | parses, and gives neither `guwathal` nor `gawethal` | refused |
| `zalazun al blral vowurol.`, `el`, `em` and `ul` too | parses | refused |
| `zalazun hegalom blral vowurol.` | refused (`hostedJob`) | refused |
| `zalazun gegalom blral vowurol.` | parses | refused |
| `zalazun el bl_#22,7 vowurol.` | parses; `as-of.md` has one like it | the same |

**The change.** Under the recommendations `fill-ask-jobs.md#short-replies` gets one rule in place of its exception for the *should*, the rows say what carries, and the reader's reply follows. Decisions 4 and 5 each get an error that says what to write, and a line in `unassigned-reserved.md`; D-10 and D-103 say what (c) of decision 5 adds. The row of *not yet* is in a file that `rulings-graded-hooks-and-small-words` edits, so this story waits on that one.

**Files:** `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/intermediate/locative-relations.md`, `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/parse/enforce-word.ts`, `src/grammar/sakes/core.ts`, `src/grammar/intention/core.ts`, `src/grammar/knowing/core.ts`, `src/grammar/relations/of-and-locative.ts`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, and the tests beside them

## Open decisions

1. **Whether a stated *should* carries into a short reply.** After `zazozon vowurol thobathel.` (*Azozon should walk, for my health*), a second person's `hanurul.` says that he does walk at night, a claim nobody made. On 2027-01-01 you decided that an asked *should* carries. It touches *sakes, gratitude and oughts* (`purpose.md#sakes-gratitude-and-oughts`).
   - (a) It carries too: *he should walk at night*, for the sake of whoever said the *should* first, as after a question.
   - (b) As today: only an asked *should* carries, and the replier says it again (`hanurul thawethel`). Each person's oughts stay their own.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). Whoever adds *at night* to *he should walk* adds to the advice, and (b) turns advice into a report. Against it: the replier then states an ought for the other person's sake without having said one.
2. **Which other `/th/` words a short reply keeps.** A plan, a want, a decision and *not yet* are lost in a reply today, though each of their sections says *Part of the claim*, as that of the *should* does. A word that backs the claim (a channel, a holder) or comments on it (*luckily*) is the speaker's own. It touches *wanting, planning, and deciding*, one of the themes of `purpose.md`.
   - (a) The reply keeps every `/th/` word whose section says *Part of the claim*, asked or stated as decision 1 has it for the *should*, and an imagined scene with them.
   - (b) It keeps them only when a question asks about them.
   - (c) As today: it drops them, and a learner says the full sentence where the plan matters.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). It is one rule, by a line that each page already has. `yaol` after the same question keeps the plan today, so the short answer then says what the *yes* says.
3. **Whether MAY goes with them.** Its section says *Part of the claim* too. `rulings-replies-and-stand-ins` left it out, when the *should* was the one exception to a general rule. It touches *how you know, and could be*, another of those themes.
   - (a) Yes: after *Might Azozon be walking?*, `hanurul.` is *he might, at night*.
   - (b) No, as now: it is *he walks at night*.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a), if decision 2 is (a). The rule then has no exception, and a reply to a *maybe* claims no more than was asked. If decision 2 is (b) or (c), (b) here.
4. **A sake word of two sakes** (`zewal guwaxawethal.`). It has one stance and one ending for both sakes, and no page teaches it. It touches the theme of decision 1.
   - (a) The parser refuses it as open, and its error says to write two sake words or a join.
   - (b) It stays, and `compounds.md` says which sake the stance is about: both, or the last one.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). `sakes.md#word-shape` gives a sake word one sake root, and `for-a-sake.md#attachment-sites` has "one sake each". Telling two sakes apart is what the words are for.
5. **An offset from now after a hook or a relation word.** `al blral` (*in later*) parses and `hegalom blral` (*past later*) doesn't, though the page says that the two take a landmark in the same way. No page has an offset after either. (a) goes against an entry of the design decisions, so the question is yours, as it was for side words.
   - (a) The parser takes it after an `/h/` relation word too, and D-10 of `design-decisions.md` gets one more exception.
   - (b) The page says the one difference: an offset goes after a hook, never after a relation word.
   - (c) The parser refuses it after a hook and after a `/ɡ/` relation word too. A date and a clock time stay as they are.

   **Class:** blocking, Contradiction.
   **Recommendation (medium):** (c). D-10 keeps an offset on a word that says how you know, and a hook says nothing of that. It is also what you chose for side words on 2027-01-02: one rule, and a sentence that means nothing is refused with a message. The idea has (b), unless the form turns out to mean nothing.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- Decisions 1 to 5 of this story's **Open decisions** are built as their User decisions say.
- Each line of the two probe tables is a test, and reads as the decisions have it.
- `fill-ask-jobs.md#short-replies` says what a reply keeps, and the truth check's `inAnswer` holds the solver to it.
- Each form that a decision refuses has an error that says what to write, and its line in `unassigned-reserved.md`.
- `npm run claims` passes.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` changes only what a decision names.
- `npm run round-trip -- --check`, `npm run build` and `npm test` pass.
- `npm run verify -- --changed` passes.
