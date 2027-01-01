---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-unread-sentences-2026-12-28"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 4,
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
Settles what a short reply, a call, a linker and a stand-in may stand beside and what they carry over, where a page and an engine differ.

**Why `xhigh`:** decisions 4 to 6 change what every short reply carries over and what the solver then concludes, and the refused forms change rows with their parser, pages and `unassigned-reserved.md`.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `rulings-pending-claims.md`, *Rulings for the claims that wait*, its lines on the pages below:

  > **Problem.**
  >
  > A claim is `pending` when a page's sentence and an engine differ, and the fix would change what the parser accepts or how a form reads. Until the user says which side changes, a learner who does what the page says gets a refusal, or no refusal where the page promises one, and the solver answers some questions against the page.
  >
  > **Sketch.**
  >
  > Each line is settled on its row, and the page, the parser or the solver changes with it. The build then asks for the mark to come off, since a `pending` claim that comes true fails. A number in brackets is how many claims the line holds.
  >
  > *The parser and a page differ*
  >
  > | Page | The page says | What the parser does | Looks wrong |
  > |---|---|---|---|
  > | [Dependent clauses](../../grammar/beginner/dependents.md#dependent-clauses) (1) | the words before `darl` go in any order | refuses an `/h/` or `/th/` word right before it: `zazozon vezuyol balazun hadurom darl zodozel veruvol.` | the parser |
  > | [Hinges](../../grammar/beginner/dependents.md#hinges) (1) | `hezem blarl` always has a sentence after it | takes a code or a rank with none: `zazozon vowurol hezem bl_7.` | the parser |
  > | [Short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) (1) | `welazem.` grades the one `/ɡ/`, `/h/` or `/th/` word before | finds none when that word is a compound or a restrictor: `yel zazozon vowurol hal. welazem.` | the parser |
  > | [Sentence linkers](../../grammar/intermediate/sentence-linkers.md#sentence-linkers) (4) | only turn words or a fronted hook come before a linker or a topic word | takes a greeting with a time offer (`zalazun veruvol. azozoxan xezem zazozon vowurol.`), and names no rule for a second `/x/` word (`xahom xezem`) | the parser, and its message |
  > | [Stand-in vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in) (4) | `gohevem` goes right after an `-rm` stand-in, or `glohevem` right before it | refuses both on `blarm`: `zazozon vowurol hewem blarm gohevem zalazun vehohel.` | the parser for `gohevem` (2); the page for `glohevem` (2), since no `bl-` noun takes a `gl-` word before it |
  > | [Verbs that name a speech act](../../grammar/advanced/stand-in-roles.md#speech-act-verbs) (1) | no plain `/b/` word stands right after the verb | takes a stand-in there: `zazozon varn barl zalazun vehohel.` | either: refuse it, or *a plain `/b/` word that is no stand-in* |
  > | [Verbs that name a speech act](../../grammar/advanced/stand-in-roles.md#speech-act-verbs) (2) | any other word that opens a sentence can follow the verb | refuses a `/ɡ/` word before a stand-in when the verb has a subject: `zodozel varn gamahum zarl zazozon vowurol.` | the parser: without `zodozel` it takes the same words |
  > | [The topic](../../grammar/intermediate/topic.md#topic) (1) | a topic word takes a noun's adjectives and hooks | refuses an adjective and a hook with a clause: `xodozel gadamul zalen vezuvel.` | ruled on 2026-12-25: the parser for the adjective, the page for the hook; two follow-ups hold the work |
  >
  > *The solver and a page differ.* The page says the sensible thing in each, so the solver looks wrong, except where the line says otherwise. If you agree, none of these needs a ruling one by one.
  >
  > | Page | After | the solver says |
  > |---|---|---|
  > | [Short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) (2) | `yel zazozon zul vowurol. yuol tholezem.` | that Azozon walks and doesn't; the same with `dul` |
  > | [A return](../../grammar/intermediate/topic.md#topic-return) (1) | `zazozon vowurol. xazozor zalen vehohel.` | *unknown* to `zazozon vehohel.` |
- `rulings-parser-silent-pages.md`, *Rulings for spellings no page speaks of*, its line 7:

  > **Problem.**
  >
  > Each form below has a reading or a refusal that a learner cannot look up. The parser keeps what it does until the user rules, and the page then says so.
  >
  > **Lines.**
  >
  > 7. **A greeting with a time offer that opens a sentence.** `azozoxan zazozon vowurol.` parses, and `conversation-length.md#conversation-length` gives the offer a period of its own, as a greeting has. Three other pages need it to open one: *in the goodbye sentence itself, `-rth` still points back, so you can take up a claim as you leave* (`stand-in-vowels.md#stand-in-back`), the same for a hook on `-r` (`in-clause-hooks.md#hook-resume`), and `word-reach.md#past-the-period`. Their rows accept `alazuxan zawan vebal darth.` and `alazuxan zalazun varuyol aor.`, and no other goodbye holds a `-rth` or a hook.
  >    - **Recommendation (high):** keep the parser, and give `conversation-length.md` one sentence and an example: an offer may open the sentence you say with it (`alazuxun zalazun vehohel er.`). Refusing it would leave the rule of those three pages with no sentence it applies to.
- `short-reply-to-a-should-question.md`, *What a short reply to a should question says*:

  > **Problem.**
  >
  > A short reply says the sentence before again without its `/th/` words, "which say how the speaker stands to the claim". A *should* is a `/th/` word, and now it is what the question asks. So the reply loses the very thing asked:
  >
  > | Asked | Reply | Says today | English |
  > |-------|-------|------------|---------|
  > | `yel zazozon vowurol thobathel.` *Should Azozon walk, for my health?* | `hanurul.` | he walks at night | *At night* (he should walk at night) |
  > | the same | `vul.` | he doesn't walk | *He shouldn't* |
  > | the same | `yuol tholezem.` | he isn't walking, luckily | *No, luckily* (he needn't) |
  >
  > Each is a claim that he does or doesn't walk, which nobody made.
  >
  > **Sketch.**
  >
  > - Let a *should* carry into a short reply to a question that asks about it, as the verb and the nouns do, and say so in one sentence of `fill-ask-jobs.md#short-replies`. The sake row then states it (`shortReply`, `src/grammar/sakes/core.ts`).

**Probes at the refill (2026-12-29),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said | Asked | Today | Under the picks |
|------|-------|-------|-----------------|
| `zazozon vezuyol balazun hadurom darl zodozel veruvol.` | does it parse? | refused (`standInHost`) | parses |
| `zazozon vowurol hezem bl_7.` | does it parse? | parses | refused |
| `yel zazozon vowurol hal. welazem.` | does it parse? | refused (`wReplyHostless`) | parses |
| `zalazun veruvol. azozoxan xezem zazozon vowurol.` | does it parse? | parses, by the idea | refused |
| `alazuxun zalazun vehohel er.` | does it parse? | parses | parses |
| `zazozon vowurol hewem blarm gohevem zalazun vehohel.` | does it parse? | refused | parses |
| `zazozon vowurol hewem glohevem blarm zalazun vehohel.` | does it parse? | refused | refused |
| `zazozon varn barl zalazun vehohel.` | does it parse? | parses | refused |
| `zodozel varn gamahum zarl zazozon vowurol.` | does it parse? | refused (`joinlessRun`) | parses |
| `yel zazozon zul vowurol. yuol tholezem.` | `zazozon vowurol.` | *both* | *yes* |
| `zazozon vowurol. xazozor zalen vehohel.` | `zazozon vehohel.` | *yes* | *yes* |
| `yel zazozon vowurol thobathel. hanurul.` | `zazozon vowurol hanurul.` | *yes* | *unknown* |
| the same | `zazozon vowurol hanurul thobathel.` | *unknown* | *yes* |
| `yel zazozon vowurol thobathel. vul.` | `zazozon vowurol.` | *no* | *unknown* |
| `yel zazozon thomam vowurol. hanurul.` | `zazozon vowurol hanurul.` | *yes* | *yes* |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The lines where a page already says it.** In each line of this table the options are the same: **(a)** the page stands and the engine follows it, or **(b)** the engine stands and the page says what it does. **Class:** autonomous, Stated by an owner, unless the line says otherwise.

   | Line | Pick | Why |
   |------|------|-----|
   | an `/h/` or `/th/` word right before `darl` | (a), high | "The words before `darl` can go in any order." Under (b) a learner who moves *quickly* gets an error about a hosted stand-in. |
   | `hezem` with a code or a rank | (a), medium | *Whereas* compares with a sentence. Under (b) a learner hears *whereas 7*. |
   | `welazem` in reply to a compound or a restrictor | (a), medium | *Very* grades the word before, whatever that word is made of. |
   | a call and a time offer before a linker or a topic word | (a), medium | A linker needs the sentence right before it, and the call stands between. The learner says the call first, with its own period. A second linker (`xahom xezem`) gets an error that names the rule. |
   | `gohevem` after `blarm` | (a), high | A `/ɡ/` word right after a stand-in describes it. |
   | `glohevem` before `blarm` | (b), high | No `bl-` noun takes a `gl-` word before it (`rulings-nouns-and-describing-words`, decision 3), so the page drops the second spelling. |
   | `gamahum` between `varn` and its stand-in subject, with a subject before | (a), medium | Without `zodozel` the parser takes the same words. |
   | *no, luckily* to a question with `zul` or `dul` | (a), high | Right after a *no*, such a reply is about the *no*: the sentence before denied, or without its denial when it was one. Here it was one, so he does walk, luckily. |
   | a return with `xazozor zalen` | (a), high | The topic pronoun stands for Azozon, so he sits. The probe answers *yes* already, against the idea. Phase 1 checks whether the claim still waits. |
2. **A stand-in right after a speech-act verb:** `zazozon varn barl zalazun vehohel.`
   - (a) Refuse it, as the page says of every plain `/b/` word there.
   - (b) The page says *a plain `/b/` word that is no stand-in*, and a learner may tell a claim to a claim.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). `varn` already takes the next sentence as what is stated, and `barl` would take the same one as the listener.
3. **A greeting with a time offer that opens a sentence:** `alazuxun zalazun vehohel er.`
   - (a) Allow it, with one sentence and this example on `conversation-length.md`.
   - (b) Refuse it: three pages then teach a goodbye with `-rth` or a hook that no sentence can show.

   **Class:** autonomous, Pages and tools in line. **Confidence:** high.
   **Pick:** (a). It does not reach a linker, which decision 1 settles.
4. **Whether a *should* carries into a short reply:** `yel zazozon vowurol thobathel.`, then `hanurul.`
   - (a) Yes, when the question asks about it: *he should walk at night*, and `vul.` is *he shouldn't*.
   - (b) No, as today: the reply says that he does walk at night, which nobody claimed.

   **Class:** review later, Meanings. **Confidence:** high.
   **Pick:** (a). The reply keeps the thing that was asked, as in English.
5. **Whether MAY carries too:** `yel zazozon thomam vowurol.`, then `hanurul.`
   - (a) Yes: *he might walk at night*.
   - (b) No, as today: *he walks at night*.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (b). Somebody who names the time knows of the walk, and a replier who is unsure can say `thomam` again. The general rule of the page then has one exception and not two.
6. **Whose sake a carried *should* serves.**
   - (a) The asker's, as in the question: *it would not help you*.
   - (b) The replier's, as a new `thobathel` with no `/b/` would have it.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). The reply takes up the words of the question, as *I* and *you* in it do.

**The change.** Each pick lands on its row, with the parser or the solver, and the claim's `pending` mark comes off. A form refused from now on gets its error and its line of `unassigned-reserved.md`, which every ruling story edits, a line each. A solver line that turns out to need more than its own row goes to `docs/backlog/follow-ups.md` and under `## Dropped`. The line on the topic is not work here: it was ruled on 2026-12-25, the adjective (`xodozel gadamul zalen vezuvel.`) parses today, and a follow-up holds the hook.

**Files:** `docs/grammar/beginner/dependents.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/ought-for-a-sake.md`, `docs/grammar/intermediate/sentence-linkers.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/intermediate/topic.md`, `docs/grammar/advanced/stand-in-roles.md`, `docs/grammar/intermediate/conversation-length.md`, `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/grammar/sakes/core.ts`, the rows that hold these claims, and the tests beside them

## Dropped

- *A return* (1), `xazozor zalen vehohel.`: already right. `zazozon vehohel.` gets *yes* after it, and no claim of `topic.md#topic-return` is `pending` (`src/grammar/topic.ts`), since `8eca4f5e3` (`solver-wrong-answers-follow-ups-2026-12-28`, C7).
- *The topic* (1), a topic word takes a noun's adjectives and hooks: not work here, as decision 1's last paragraph says. `xodozel gadamul zalen vezuvel.` parses. The claim that is still `pending` there is another one, a `gl-` adjective before a topic word, and `plain-b-stage-words-topic-gl-codes.md` holds it; the hook after a topic word is a follow-up of 2026-12-29.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason, line by line for a quoted table or list
- Each sentence of the probe table is a test with the answer of its last column
- No claim of the lines above is `pending`, and `npm run claims` and `npm run claims -- --solver` pass
- Each review-later or flagged decision has its own commit and its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only sentences of the kinds the decisions name
- `npm run sweep -- --diff` shows no right answer lost
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: decisions 4 and 6, on whether a *should* carries into a short reply and whose sake it then serves, touch a psychological theme (`purpose.md#sakes-gratitude-and-oughts`), so they are of the blocking class (`decisions.md#decision-classes`), the user's at any confidence in this epic; what a question with a *should* asks was put to the user for the same reason (`rulings-claims-hope-should.md`). Decision 1 also drops `glohevem` before `blarm`, though `D-89` of `design-decisions.md` gives `glohevem` right before a stand-in with no exception. Its probes reproduce.

## Open decisions

1. **Whether a *should* carries into a short reply.** After `yel zazozon vowurol thobathel.` (*Should Azozon walk, for my health?*), the reply `hanurul.` now says that he does walk at night, and `vul.` that he doesn't walk: claims nobody made. This is the story's decision 4. It touches *sakes, gratitude and oughts* (`purpose.md#sakes-gratitude-and-oughts`).
   - (a) Yes, when the question asks about it: `hanurul.` is *he should walk at night*, and `vul.` is *he shouldn't*.
   - (b) No, as today: the reply drops the *should* with the other `/th/` words, and says that he walks at night.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). The page says that the *should* is what such a question asks about, so a reply without it answers another question, and a learner who answers *At night* is heard to claim a walk.

   **User decision (2027-01-01):** (a). The page says that the *should* is what such a question asks about, so a reply without it answers another question, and a learner who answers *At night* is heard to claim a walk.

2. **Whose sake a carried *should* serves.** It matters only if the *should* carries. `thobathel` with no `/b/` beside it is for the health of whoever says it. This is the story's decision 6.
   - (a) The asker's, as in the question: `vul.` is *he shouldn't, for your health*.
   - (b) The replier's, as a new `thobathel` would have it: `vul.` is *he shouldn't, for my health*.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). The reply takes up the words of the question, and *I* and *you* in it already keep the people they pointed to (`fill-ask-jobs.md#short-replies`). That sentence speaks of person words and not of a sake with no holder said, so (b) is still defensible.

   **User decision (2027-01-01):** (a). The reply takes up the words of the question, and *I* and *you* in it already keep the people they pointed to (`fill-ask-jobs.md#short-replies`). That sentence speaks of person words and not of a sake with no holder said, so (b) is still defensible.

3. **Whether `glohevem` goes before a `bl-` stand-in.** The page and D-89 of `design-decisions.md` let `glohevem` stand right before any `-rm` stand-in, but the parser refuses `zazozon vowurol hewem glohevem blarm zalazun vehohel.`, since no `bl-` noun takes a `gl-` word before it. An agent settled that rule, so it is no answer of yours to D-89. This is a line of the story's decision 1.
   - (a) The page and D-89 except a `bl-` stand-in, and the learner says `hewem blarm gohevem`, which parses.
   - (b) The parser takes `hewem glohevem blarm` too, and the rule on `bl-` nouns gets this one exception.

   **Class:** blocking, Contradiction.
   **Recommendation (high):** (a). `clause.md#extra-nouns` has the `bl-` word come right after its host, and `blarm gohevem` already says the same, so a learner loses no meaning and keeps one rule for `bl-` words.

   **User decision (2027-01-01):** (a). `clause.md#extra-nouns` has the `bl-` word come right after its host, and `blarm gohevem` already says the same, so a learner loses no meaning and keeps one rule for `bl-` words.
