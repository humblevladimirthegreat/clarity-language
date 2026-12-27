---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "rulings-lists-before-instead"
  ],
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
Rules on four sentences where a page leaves open what is claimed or asked (*hopefully*, *no, luckily*, *everyone* asked of a kind, and a question with a *should*), and makes the solver and the reader answer by the ruling. Three of the four get an answer today that the ruling changes.

**Why `xhigh`:** a stance that wrongly claims its sentence, or a question answered on the wrong part, passes every check that quotes no page for it.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `what-hopefully-and-no-luckily-claim.md`, *What hopefully and no, luckily claim*:

  > **Problem.**
  >
  > - **Hopefully.** The section says an attitude "does not change what is claimed", so `zazozon theguyom vowurol.` claims that Azozon walks, and `theguyom.` after *Is Azozon walking?* answers *yes*. Its table says of the same word "you want it, and it is still open", which claims nothing yet. *Luckily* and *worryingly* have no such line.
  > - **No, luckily.** A short reply says the question's sentence again and puts its own words in. After `yel zazozon vowurol.`, `yuol tholezem.` would then say *no* and *luckily he walks*. No page says that the `/th/` word is about the *no*. The solver takes it so, and the reader still gives the reply the sentence without the denial.
  >
  > **Sketch.**
  >
  > - Say on `feelings.md` whether *hopefully* claims its sentence. If not, its row gets a term of its own (`hope(T)`), which answers no question about T.
  > - Say on `fill-ask-jobs.md`, with one example, that a `/th/` word after *no* is about the *no*, and have `replyReader` give the denied sentence, so that every tool sees what the solver does.

- `what-a-closed-list-and-instead-reach.md`, *What a closed list and instead reach in a clause with another list, and two more open points*, its two points on *everyone* and on *should* (the other four are in `rulings-lists-before-instead`):

  > **Problem.**
  >
  > - **Whether *everyone* says that there is someone of a kind.** (Found in `solver-truth-rest.md`.) After `zual vowurol.` (*everyone walks*) or `zual gebayol vowurol.` (*every police officer walks*), the solver answers *does a police officer walk?* (`zebayol vowurol.`) with yes: the one the question speaks of is taken to be there, and everyone walks. If nobody is a police officer, the right answer is that we can't tell. The check counts such worlds, so 22 answers are marked in `src/truth-check/known.ts`.
  > - **What a question with a *should* asks.** (Found in `solver-truth-rest.md`.) `for-a-sake.md#whose-stake` says that a question "asks only about the act", so after `zazozon vowurol.` a question with a motive (`thawethom`) is now *yes*. With a prescription (`zazozon vowurol thawethem.`, *should Azozon walk, for a good reason?*) the solver says it can't tell, since a *should* does not claim the act.
  >
  > **Sketch.**
  >
  > - One sentence on the owning page for each point, a `truth` rule that quotes it, and the settled reading alone in `src/truth-check/pairs.ts`. Where the answer is not what the solver says today, its rule changes with the page.

**Probes at the refill (2026-12-26),** with `node scripts/reading.mjs probe`:

| Said | Asked | Answer today | Under the picks |
|------|-------|--------------|-----------------|
| `zazozon theguyom vowurol.` *Hopefully Azozon is walking.* | `zazozon vowurol.` | *yes* | *unknown* (1) |
| `zazozon thevemem vowurol.` *I doubt Azozon is walking.* | `zazozon vowurol.` | *yes* | *unknown* (1) |
| `yel zazozon vowurol.` then `theguyom.` | `zazozon vowurol.` | *yes* | *unknown* (1) |
| `zazozon theguyom vowurol.` then `zazozon vowurol vul.` | clash? | clash | none (1) |
| `zazozon tholezem vowurol.` *Luckily Azozon is walking.* | `zazozon vowurol.` | *yes* | *yes* (1) |
| `yel zazozon vowurol.` then `yuol tholezem.` | `zazozon vowurol.` | *no* | *no* (2) |
| `zual vowurol.` | `zebayol vowurol.` | *yes* | *yes* (3) |
| `zual vowurol.` then `zul gebayol vuzuvem.` *there is no police officer* | `zebayol vowurol.` | *yes* and *no* both | *no* (3) |
| `zazozon vowurol.` | `zazozon vowurol thawethem.` | *unknown* | *unknown* (4) |
| `zazozon vowurol thawethem.` | `zazozon vowurol thawethem.` | *yes* | *yes* (4) |
| `zazozon vowurol thobathel.` | `zazozon vowurol thobathem.` | *unknown* | *yes* (4) |

In the sixth case the reader still gives the reply as the plain claim *Azozon walks*, with an attitude and a link to the *no*; only the solver denies it.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **Whether *Hopefully Azozon is walking* claims that he is.**
   - (a) No. *Hopefully* and *I doubt* are about something still open, so they claim nothing about it: *is he walking?* is *unknown*. *Luckily*, *worryingly* and *infuriatingly* are about something so, and claim it.
   - (b) Yes, as every attitude does today.
   - (c) No attitude claims its sentence.

   **Class:** review later, Meanings. **Confidence:** high.
   **Pick:** (a). The section's own table says of `theguyom` "you want it, and it is still open", and `clause.md#which-covers-which` speaks of the walking you doubt as "the walking, if it happens". `purpose.md` names it as a trap that "a wish gets treated as settled fact": under (b), Ageben's own tools fall into it. (c) loses *luckily*, which an English speaker says only of what is so. The sentence "it does not change what is claimed" then speaks of the attitudes toward something that is so.
2. **What *No, luckily* means:** `yuol tholezem.` after *Is Azozon walking?*
   - (a) He isn't, and that's lucky: a `/th/` word in a reply right after *no* is about the *no*.
   - (b) *No* answers, and the reply then says the question's sentence again: *luckily, he is walking*.
   - (c) An error: say the whole sentence.

   **Class:** review later, Meanings. **Confidence:** high.
   **Pick:** (a). It is what the English says, and (b) makes the two words contradict each other. It holds for `/th/` words alone. An `/h/` word or a noun after *no* corrects the question's sentence, as in `yuol hanurul.` (*No, at night*), which stays as it is.
3. **Whether a question about *a police officer* takes for granted that there is one,** after *everyone walks*.
   - (a) Yes: *does a police officer walk?* is *yes*. When the talk says that there is none, it is *no*.
   - (b) No: *unknown*, until the talk says that there is one.
   - (c) *Every police officer walks* says that there is one, and *everyone walks* doesn't.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). Whoever asks speaks of a police officer as being there, and *everyone walks* then answers. (b) is right by logic alone, and a learner would take *I can't tell* after *everyone walks* for a mistake. Whether there is one stays a question of its own, with `vuzuvem`, and its answer stays *unknown*.
4. **What a question with a *should* asks:** `yel zazozon vowurol thawethem.`
   - (a) The *should*: *Should Azozon walk, for a good reason?*
   - (b) The act alone, as `for-a-sake.md#whose-stake` says of every sake word: *Is Azozon walking? He should.*

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). *Should I?* is an everyday question, and no page gives it a form. Under (b) a learner who builds it from the *should* they know asks something else. A prescription doesn't claim its act (`ought-for-a-sake.md`: with `e` "you have only the advice" and "not the act yet"), so the *should* is the only thing in the sentence there is to ask about. A met or unmet sake and a motive do claim the act and stay your own remark. The ending says why the advice is welcome, so it stays a remark too: a *should* said with `-l` answers one asked with `-m`. Whoever asks invites the advice, so the page's example takes `-l`: `yel zuwen vowurol thobathel.`, *Should I walk, for my health?*

**The change.**

- **1:** `feelings.md#speaker-attitude` says which attitudes leave the claim open, and why, in a sentence a learner can apply to any feeling root. The row of the attitude gives those a term of their own in the solver, which answers no question about the claim and makes no clash with its denial. The owner lists the roots that name something open (hope and doubt at least) and puts each on the row. An attitude beside an evidence channel (`zazozon theguyom thebam vowurol.`) is left out of the solver today and stays so.
- **2:** `fill-ask-jobs.md#short-replies` says it with one example, and `replyReader` gives the denied sentence, so that every tool sees what the solver does.
- **3:** `universals-domains.md#universals-domains-generics` says it in a sentence. The truth check's worlds hold someone of each kind the question names, unless the talk says that there is none, and the three marks in `src/truth-check/known.ts` go. The solver stops answering *yes* and *no* at once when the talk says there is none.
- **4:** `ought-for-a-sake.md` teaches the question, `for-a-sake.md#whose-stake` speaks of met and unmet sakes and motives alone, and the recipe on `say-tense.md#must-should` gets a *should I?*. The prescription leaves the remarks for what is claimed, so its trait on the row changes, and with it the badge and the lists of remarks on `clause.md` and `word-reach.md`. A command keeps it as a remark.

**What it does not wait on.** The four `claims-*` stories edit some of the same pages, and each waits, itself or through another, on a story with no priority.

**Files:** `docs/grammar/intermediate/feelings.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/intermediate/universals-domains.md`, `docs/grammar/beginner/ought-for-a-sake.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/say-tense.md`, `docs/grammar/beginner/clause.md`, `docs/grammar/intermediate/word-reach.md`, `src/grammar/feelings/more.ts`, `src/grammar/fill-ask.ts`, `src/grammar/joins/universals.ts`, `src/grammar/sakes/core.ts`, `src/grammar/sakes/stances.ts`, `src/interpret/translate-answers.ts`, `src/interpret/reply-clause.ts`, `src/truth-check/known.ts`, `src/truth-check/world.ts`, `docs/meta/solver.md`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- Each of the four decisions is stated on its page, and that page's grammar row holds the reading
- Each row of the probe table is a test with the answer of its last column
- `node scripts/reading.mjs` gives the reply `yuol tholezem.` the denied sentence
- `npm run truth-check` passes with no mark left in `src/truth-check/known.ts` for *everyone*
- Each review-later decision has its own commit and its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only sentences with an attitude about something open, a `/th/` word after a polar *no*, an *everyone* asked of a kind, or a question with a prescription
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: decision 1 is settled as review later, but it touches a psychological theme of `purpose.md` (`#trap-certainty`, *a wish gets treated as settled fact*, which its own reason quotes), so it is of the blocking class (`decisions.md#decision-classes`), the user's at any confidence in this epic; decision 4, on what a *should* asks, touches `purpose.md#sakes-gratitude-and-oughts` in the same way. Its probes reproduce, and its effort fits.

## Open decisions

1. **Whether *Hopefully Azozon is walking* claims that he is.** (The story's decision 1.) `zazozon theguyom vowurol.` answers *is he walking?* with *yes* today, and so does *I doubt he's walking* (`thevemem`). `feelings.md#speaker-attitude` says that an attitude "does not change what is claimed", while its table says of *hopefully* "you want it, and it is still open".
   - (a) No, for feelings about something still open, such as *hopefully* and *I doubt*: *is he walking?* is then *unknown*. *Luckily*, *worryingly* and *infuriatingly* still claim it. It follows that *No, hopefully* (`yuol theguyom.`) says you hope he isn't walking and leaves open whether he is, a case the story doesn't name.
   - (b) Yes, as every attitude does today. The table's *still open* goes.
   - (c) No attitude claims its sentence, *luckily* included.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). `purpose.md#trap-certainty` names a wish "treated as settled fact" as a trap, and under (b) Ageben's own tools fall into it. (c) loses *luckily*, which people say only of what is so.

   **User decision (2026-12-27):** (a). `purpose.md#trap-certainty` names a wish "treated as settled fact" as a trap, and under (b) Ageben's own tools fall into it. (c) loses *luckily*, which people say only of what is so.

2. **What a question with a *should* asks.** (The story's decision 4.) `for-a-sake.md#whose-stake` says that every sake word on a clause is your own remark, so a question "asks only about the act". No page gives a form for *Should I?*, and the solver already takes `yel zazozon vowurol thawethem.` as asking about the *should*.
   - (a) The *should*: *Should Azozon walk, for a good reason?* A learner builds *Should I walk, for my health?* (`yel zuwen vowurol thobathel.`) from the *should* they know. The *should* becomes the one sake word that is not a remark in a question.
   - (b) The act alone: *Is Azozon walking? He should.* All sake words keep one rule, the solver changes to match, and *Should I?* still has no form.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). *Should I?* is an everyday question, and a *should* does not claim its act, so it is what the sentence has to ask about. (b) is defensible: it keeps the rule the page states today.

   **User decision (2026-12-27):** (a). *Should I?* is an everyday question, and a *should* does not claim its act, so it is what the sentence has to ask about. (b) is defensible: it keeps the rule the page states today.
