// The rows of mood-on-one-adjective.md and usually-vs-must.md: what the engines do today (filled in P3 of grammar-tables-knowing-frames).
// A mood word on `/w/` grades only the next word (clause.md#adjective-detail-w, a `/w/` word before a noun or a verb is
// that page's rule), so every row here reads `reach: "adjective"`. The class keys are in the `stance`, `residue` and
// `notional` family rows' `forms` (knowing/core.ts, residue/core.ts). usually-vs-must.md has only pair ids, named by
// the scope stage's pair rows; it is judged here.
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/knowing/moods.ts",
  constructions: [
    // ---- the channels on `/w/` (mood-on-one-adjective.md#mood-on-one-adjective) ----
    // One set row over `overlay.evidential`: `overlay.memory.nextDescriber` … `overlay.intuitionWeak.nextDescriber`, 21 member rows.
    {
      id: "overlay.evidential.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.evidential" }],
      eachMember: true,
      memberId: "overlay.{member}.nextDescriber",
      reads: { class: "frame:stance", family: "stance", classKey: "overlay:evidential:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [
        {
          anchor: "mood-on-one-adjective.md#mood-on-one-adjective",
          quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective.",
        },
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "The first five rows are the other channels: PATTERN, CLUES, DEDUCED, REPORTED and INTUITION." },
        { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." },
      ],
      agentText: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", says: "mood words (how you know something or how it stands: the `/th/` words MAY and the channels, NOTIONAL, the `/h/` words RESIDUE and FORMER) cover the whole sentence; when one applies to a single `/ɡ/` adjective only, the same word goes on `/w/` right before that adjective and covers that adjective, not the rest of the sentence (the rule of already-still-yet#stage-of-change; reach clause → operand, word-reach#reach-sizes); this page holds the full member list.", name: "mood-words-how" },
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", says: "`zazozon thevum dahobal gerulol vayebel.` = I remember Azozon seeing a red hat vs `zazozon dahobal wevum gerulol vayebel.` = sees a hat that I remember as red; `zazozon dahobal wugem gerulol vayebel.` = that I can see is red; `zazozon waram gadamul vowurol.` = walks, still tired.", name: "i-remember-azozon" },
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", says: "Likewise `wubom`, `weyom`, `wanam`, `webam`, `wabem`, FORMER `welam`, MAY `womam` / `womal` / `womar`, NOTIONAL `weyum` / `weyur` / `weyul`.", name: "likewise-former-may" },
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", says: "A plan, decision, try or want stays on its own letter (`/th/`, or `/h/` for a try): on `/w/` the same spelling is the ordinary word of its root (`wagom` *as planned*, `wogem` *decidedly*, `wowam` *tentatively*, `walom` *wishfully*).", name: "plan-decision-try" },
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", says: "MIRATIVE stays on `/th/` too, for the same reason: on `/w/`, `wemem` is the ordinary word *surprisingly*, a degree word: `zazozon wemem gadamul vowurol.` = walks, tired to an unexpected degree.", name: "mirative-stays-on" },
      ],
      accept: ["zazozon dahobal w{member} gerulol vayebel.", { text: "zazozon wevum guzemel vezuvel.", teach: true }, { text: "zazozon dahobal wevum gerulol vayebel.", teach: true }],
      reject: [],
      // each member against every other, against the same word on `/th/`, and against the plain claim
      differ: [
        ["zazozon dahobal w{member} gerulol vayebel.", "zazozon dahobal w{other} gerulol vayebel."],
        ["zazozon dahobal w{member} gerulol vayebel.", "zazozon th{member} dahobal gerulol vayebel."],
        ["zazozon dahobal w{member} gerulol vayebel.", "zazozon dahobal gerulol vayebel."],
      ],
      reader: { says: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", says: "Only words about how you know or how things stand move to `/w/`: those, CAUSE, the *already* / *still* words, *can* with `oda`.", name: "only-words-about" },
      ] },
      choose: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", name: "fact-reading-tired", picks: [{ form: "`themem` on the clause, or a sentence of its own", when: "the fact reading (*tired, which I didn't expect*), which has no one-adjective form" }] },
      ],
    },
    // ---- RESIDUE and FORMER on `/w/` ----
    {
      id: "overlay.residue.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.residue", root: "residue" }],
      reads: { class: "frame:residue", family: "residue", classKey: "overlay:residue:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [{ anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "RESIDUE on a sentence says the outcome of an event is still in effect now. On `/w/` it covers one adjective, here *tired*:" }],
      agentText: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", saidBy: "overlay.evidential.nextDescriber#i-remember-azozon" },
      ],
      accept: [{ text: "zazozon waram gadamul vowurol.", teach: true }, "zazozon dahobal waram gerulol vayebel."],
      reject: [],
      differ: [
        ["zazozon waram gadamul vowurol.", "zazozon gadamul haram vowurol."],
        ["zazozon waram gadamul vowurol.", "zazozon gadamul vowurol."],
      ],
    },
    {
      id: "overlay.former.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.formerClimate", root: "former" }],
      reads: { class: "frame:residue", family: "residue", classKey: "overlay:former_climate:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [{ anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "Then comes FORMER, then MAY on its three endings, then NOTIONAL on its three endings." }],
      agentText: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", saidBy: "overlay.evidential.nextDescriber#likewise-former-may" },
      ],
      accept: [{ text: "zazozon dahobal welam gerulol vayebel.", teach: true }, "zazozon welam gadamul vowurol."],
      reject: [],
      differ: [
        ["zazozon dahobal welam gerulol vayebel.", "zazozon dahobal waram gerulol vayebel."],
        ["zazozon dahobal welam gerulol vayebel.", "zazozon dahobal gerulol vayebel."],
      ],
    },
    // ---- MAY on `/w/` ----
    // One set row over `overlay.may`: `overlay.may.nextDescriber`, `overlay.mayFindOut.nextDescriber`, `overlay.mayWhoKnows.nextDescriber`.
    {
      id: "overlay.may.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.may" }],
      eachMember: true,
      memberId: "overlay.{member}.nextDescriber",
      reads: { class: "frame:stance", family: "stance", classKey: "overlay:may:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "As on `/th/`, MAY's ending on `/w/` says your follow-up on the guess, and `womam` is the one to say when you're [not sure](/knowing#when-unsure)." },
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "To leave even that follow-up unsaid, put the unpicked marker `wohevem` right before `womam`:" },
      ],
      agentText: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", saidBy: "overlay.evidential.nextDescriber#likewise-former-may" },
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", says: "MAY's ending on `/w/` = the follow-up on the guess, `womam` when unsure; follow-up unsaid → `wohevem` right before `womam` (`zazozon dahobal wohevem womam gerulol vayebel.`)." },
      ],
      accept: ["zazozon dahobal w{member} gerulol vayebel.", { text: "zazozon dahobal wohevem womam gerulol vayebel.", teach: true }],
      // only `womam` takes the unpicked marker (`unpickedEnding`, knowing/core.ts)
      reject: [{ text: "zazozon dahobal wohevem womal gerulol vayebel.", rejection: "unpickedEnding" }],
      differ: [
        ["zazozon dahobal w{member} gerulol vayebel.", "zazozon dahobal w{other} gerulol vayebel."],
        ["zazozon dahobal w{member} gerulol vayebel.", "zazozon dahobal gerulol vayebel."],
      ],
    },
    // ---- NOTIONAL on `/w/` ----
    // One set row over `overlay.notional`: `overlay.notional.nextDescriber`, `overlay.notionalSuppose.nextDescriber`, `overlay.notionalRehearse.nextDescriber`.
    {
      id: "overlay.notional.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.notional" }],
      eachMember: true,
      memberId: "overlay.{member}.nextDescriber",
      reads: { class: "frame:notional", family: "notional", classKey: "overlay:notional:nextDescriber", reach: "adjective" },
      status: "allowed",
      cite: [{ anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "Then comes FORMER, then MAY on its three endings, then NOTIONAL on its three endings." }],
      agentText: [
        { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", saidBy: "overlay.evidential.nextDescriber#likewise-former-may" },
      ],
      accept: ["zazozon dahobal w{member} gerulol vayebel.", { text: "zazozon dahobal weyum gerulol vayebel.", teach: true }],
      reject: [],
      differ: [
        ["zazozon dahobal w{member} gerulol vayebel.", "zazozon dahobal w{other} gerulol vayebel."],
        ["zazozon dahobal w{member} gerulol vayebel.", "zazozon th{member} dahobal gerulol vayebel."],
      ],
    },
  ],
  prose: {
    judged: ["mood-on-one-adjective.md", "usually-vs-must.md"],
    noise: [
      {
        anchor: "mood-on-one-adjective.md#mood-on-one-adjective",
        quote: "Only words about how you know or how things stand move to `/w/` this way: the ones above, [CAUSE](/cause#mechanism), the [*already* / *still* words](/already-still-yet#stage-of-change), and [*can* with `oda`](/can-and-cant#ability-fallback).",
        why: "a reading claim: on `/w/` a plan, decision, try or want spelling reads as its root's ordinary word (`zazozon dahobal wagom gerulol vayebel.` → `[w-plan | g-red]`); no form is ruled out",
      },
      { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "In `zazozon dahobal wagom gerulol vayebel.` the hat is *red as planned*: `wagom` is that ordinary word, and the sentence has no PLAN in it.", why: "a reading claim; no form is ruled out" },
      {
        anchor: "mood-on-one-adjective.md#mood-on-one-adjective",
        quote: "When the surprise is that Azozon is tired at all (*tired, which I didn't expect*), no form on one adjective says it: put `themem` on the clause, or say it in a sentence of its own.",
        why: "a reading claim: MIRATIVE has no `/w/` form (D-35), and `wemem` before an adjective reads as a degree word (`zazozon wemem gadamul vowurol.` → `[w-amazement | g-tired]`), as mirative.md#mirative's `wemem` paragraph says; no form is ruled out",
      },
      { anchor: "mood-on-one-adjective.md#advanced-pick-one", quote: "**`wugem`** colors only the adjective; a clause **`thugem`** would frame the whole seeing.", why: "a practice answer, a reading claim; no form is ruled out" },
      { anchor: "mood-on-one-adjective.md#advanced-what-changes", quote: "Both channels sit on the adjective only: the red is remembered in the first, seen live in the second.", why: "a practice answer, a reading claim; no form is ruled out" },
      {
        anchor: "usually-vs-must.md#usually-vs-must",
        quote: "For a general claim such as *usually* or *always*, a universal fence or restrictor says how far the claim reaches, and a channel before or after that word says how you know the whole claim or each case.",
        why: "the page's introduction, a reading claim; no form is ruled out",
      },
      { anchor: "usually-vs-must.md#usually-vs-must", quote: "A cause or condition on the claim says how things work, and `thewum` on a closed fence makes a definition, which needs no channel.", why: "the page's introduction, a reading claim; leaving a channel out rules no form out" },
      { anchor: "usually-vs-must.md#advanced-english-to-ageben", quote: "*Going by the few cases I have seen, Azozon always sits.*", why: "a practice prompt in English; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-english-to-ageben", quote: "th-PATTERN.weak | z-Azozon | h-always | v-sit", why: "a gloss (*always* is a restrictor's label); no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-english-to-ageben", quote: "z-Alazun | h-always.open | v-walk", why: "a gloss; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-ageben-to-english", quote: "z-Azozon | h-always.open | v-sit", why: "a gloss; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-ageben-to-english", quote: "*Every cat sleeps when it is sleepy; that is how it works.*", why: "a practice answer in English; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-pick-one", quote: "*Azozon always sits.* (no exceptions) `zazozon hual vehohel.` or `zazozon huam vehohel.`", why: "a practice prompt in English; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-pick-one", quote: "z-Azozon | h-always | v-sit", why: "a gloss; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-what-changes", quote: "z-Alazun | h-always.open | v-walk", why: "a gloss; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-what-changes", quote: "z-Alazun | h-always | v-walk", why: "a gloss; no form is ruled out" },
      { anchor: "usually-vs-must.md#advanced-what-changes", quote: "**`hual`** claims no exceptions.", why: "a practice answer, a reading claim; no form is ruled out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "English *always*, *usually*, *every*, and *never* make a general claim.", why: "a note on English; no form is ruled out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "A [universal fence](/universals-domains#universals-domains-generics), `zual` or `zuam` before a kind word, says *who* the claim covers, and a [restrictor](/restrictors), `hual` or `huam` for *always* and `hal` for *never*, says *when* it holds.", why: "a reading claim about the fence and the restrictor words; no form is ruled out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "No other word is needed for the claim itself.", why: "leaving a word out rules no form out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "When you aren't sure the claim has no exceptions, use `-m`, the same choice as on a list you aren't sure is complete.", why: "advice on choosing an ending; no form is ruled out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "`zual gogozel` is *every cat*, with no exceptions, and with `zuam` you make the everyday general claim about a kind:", why: "a reading claim; no form is ruled out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "Its [ending](/evidentiality#evidence-strength) says how strong that evidence is: with `-l` you could show it, with `-m` you could describe it, and with `-r` you could only gesture at it.", why: "a reading claim about the channel's ending (evidentiality.md's grade); no form is ruled out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "*Always, as far as I have checked* is closed `hual` with a weak channel, because you claim no exceptions on thin evidence.", why: "advice on choosing a restrictor and a channel; no form is ruled out" },
      { anchor: "usually-vs-must.md#general-claims", quote: "A deduction whose every step you could show takes `thanal`, and a claim that rests on a set of rules takes REPORTED, here `thebal`, with the rules as its `bl-` source:", why: "advice on choosing a channel; no form is ruled out" },
      {
        anchor: "usually-vs-must.md#general-claims",
        quote: "Put the channel after the fence when you checked every member one by one, and the claim is then only as wide as your checking.",
        why: "a reading claim, the text order of the stance family row's `textCites` with `binder` (knowing/core.ts); no form is ruled out",
      },
      {
        anchor: "usually-vs-must.md#general-claims",
        quote: "Put it first when you generalize from a pattern, a rule, or a deduction, which reaches cases you have never seen.",
        why: "a reading claim, the text order of the stance family row's `textCites` with `binder` (knowing/core.ts); no form is ruled out",
      },
      { anchor: "usually-vs-must.md#general-claims", quote: "In `zawan vebal hal thevumayan.` the holder is you and the listener together, and the *never* is one you both remember: *from what I remember of what we both saw, you've never listened*.", why: "a reading claim about the holder; no form is ruled out" },
      {
        anchor: "usually-vs-must.md#general-claims",
        quote: "The *by definition* row takes no channel, and the next section teaches it.",
        why: "a note on the table's row; a channel on a definition is accepted (`thevum zual geyel gwozeduyol thewum blarl zeyer veduyol.`) and the page rules it out nowhere",
      },
      { anchor: "usually-vs-must.md#how-things-work", quote: "Without `thewom`, `zual gogozel vezuvel thohem blarl zogozer guzemel.` is *every cat sleeps when it is sleepy*.", why: "a reading claim; no form is ruled out" },
      { anchor: "usually-vs-must.md#how-things-work", quote: "A **definition** works both ways: whatever has the property is that kind, and every member of the kind has it.", why: "a reading claim (`thewum` reads both ways); no form is ruled out" },
      {
        anchor: "usually-vs-must.md#how-things-work",
        quote: "Write it on a closed fence with `thewum`, the hinge for *if and only if* ([choosing the hinge](/because-and-iff#choosing-a-hinge)).",
        why: "advice on writing a definition; `thewum` on an open fence is accepted (`zuam geyel gwozeduyol thewum blarl zeyer veduyol.`) and the page does not rule it out",
      },
      { anchor: "usually-vs-must.md#how-things-work", quote: "A definition needs no channel, because it is a decision about a word, not a report about the world.", why: "a channel is optional; leaving one out rules no form out" },
      { anchor: "usually-vs-must.md#how-things-work", quote: "Swap in `thohem` and the claim runs one way only.", why: "a reading claim; no form is ruled out" },
      {
        anchor: "usually-vs-must.md#how-things-work",
        quote: "For the whole generalization, put it first, before the fence and the hinge, as with the [evidence clause](/evidentiality#evidence-clause): `thubol zual gogozel vezuvel thohem blarl zogozer guzemel.` is *going by a well-established pattern, every cat sleeps when it is sleepy*.",
        why: "a reading claim, the channel-over-hinge case of the stance family row (knowing/core.ts); no form is ruled out",
      },
      { anchor: "usually-vs-must.md#how-things-work", quote: "**Compare with:** a general claim you are *not* giving as today's report is [FORMER](/residue-and-former#former-climate) (`helam`): `zazozon hual vowurol helam.` is *Azozon always used to walk*, with no claim about now.", why: "a reading claim about FORMER; no form is ruled out" },
      { anchor: "usually-vs-must.md#how-things-work", quote: "*Every cat must sleep* as a rule someone sets is a [requirement](/permission-consent#say-words) (`hwuvom`): `zual gogozel vezuvel hwuvom.` states the demand and leaves open whether the cats sleep, so it doesn't say how things work.", why: "a pointer to another page; no form is ruled out" },
      { anchor: "usually-vs-must.md#how-things-work", quote: "*Maybe every cat sleeps* is [MAY](/knowing#may) on the same clause, `thomam zual gogozel vezuvel.`", why: "a pointer to another page; no form is ruled out" },
    ],
    pending: [],
  },
  claimedPages: ["mood-on-one-adjective.md", "usually-vs-must.md"],
  claims: [
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "Don't move one of them the same way, because on `/w/` the same spelling is the ordinary word of its root: `wagom` *as planned*, `wogem` *decidedly*, `wowam` *tentatively*, `walom` *wishfully*." }, works: "zazozon dahobal … gerulol vayebel.", fill: [{ group: "wWord", only: [{ roots: ["ago", "oge", "owa", "alo"], endings: ["abstract"], plural: false, reading: ["ordinary"] }] }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "Don't move one of them the same way, because on `/w/` the same spelling is the ordinary word of its root: `wagom` *as planned*, `wogem` *decidedly*, `wowam` *tentatively*, `walom` *wishfully*." }, given: "zazozon … gerulol.", follows: "zazozon gerulol.", fill: [{ group: "wWord", only: [{ roots: ["ago", "oge", "owa", "alo"], endings: ["abstract"], plural: false, reading: ["ordinary"] }] }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, works: "zazozon dahobal … vayebel.", fill: [[{ group: "moodWord", as: "nextDescriber" }, { group: "adjective", as: "adjective" }]] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, works: "zazozon … gadamul vowurol.", fill: [{ group: "moodWord", as: "nextDescriber" }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, refused: "zazozon dahobal gerulol … vayebel.", by: "wNoHost", fill: [{ group: "moodWord", as: "nextDescriber" }, { group: "stageWord", as: "nextDescriber" }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, refused: "zazozon … dahobal gerulol vayebel.", by: "wNoHost", fill: [{ group: "moodWord", as: "nextDescriber" }, { group: "stageWord", as: "nextDescriber" }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, refused: "zazozon dahobal gerulol vayebel ….", by: "wNoHost", fill: [{ group: "moodWord", as: "nextDescriber" }, { group: "stageWord", as: "nextDescriber" }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, works: "zazozon dahobal … gerulol vayebel.", fill: [{ group: "stageWord", as: "nextDescriber" }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, works: "zazozon … dahobal gerulol vayebel.", fill: [{ group: "moodWord", as: "stance" }, { group: "moodWord", as: "adverb" }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, given: "zazozon … dahobal gerulol vayebel.", notFollows: "zazozon dahobal vayebel.", answer: "unknown", yesFrom: "zazozon dahobal vayebel.", fill: [{ set: "overlay.may", root: "may", roles: ["stance"] }, { set: "overlay.may", root: "mayFindOut", roles: ["stance"] }, { set: "overlay.may", root: "mayWhoKnows", roles: ["stance"] }, { set: "overlay.formerClimate", roles: ["adverb"] }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, given: "zazozon … dahobal gerulol vayebel.", follows: "zazozon … dahobal vayebel.", fill: [{ group: "channel" }, { set: "overlay.notional", root: "notional", roles: ["stance"] }, { set: "overlay.notional", root: "notionalSuppose", roles: ["stance"] }, { set: "overlay.notional", root: "notionalRehearse", roles: ["stance"] }, { set: "overlay.residue", roles: ["adverb"] }, { set: "overlay.formerClimate", roles: ["adverb"] }] },
    { cite: { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", quote: "When one applies only to a single `/ɡ/` adjective, put it on `/w/` right before that adjective, as you do with the [*already* / *still* words](/already-still-yet#stage-of-change): its [reach](/word-reach#reach-sizes) shrinks from the clause to that one adjective." }, untestable: "That on `/w/` the word covers that one adjective and leaves the rest of the sentence said outright: the solver doesn't yet read a mood word or an *already* / *still* word on `/w/`, so after `zazozon dahobal womam gerulol vayebel.` it can't say that Azozon sees a hat. The claims try where the word goes, and that on its own letter it covers the seeing too." },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon … vowurol.", notFollows: "zazozon vowurol vul.", answer: "no", yesFrom: "zazozon vowurol vul.", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["adverb"], endings: ["concrete"] }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon … vowurol.", notFollows: "zazozon vowurol vul.", answer: "unknown", yesFrom: "zazozon vowurol vul.", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["adverb"], endings: ["abstract"] }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon … vowurol.", notFollows: "zazozon vowurol.", answer: "no", yesFrom: "zazozon vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["adverb"], endings: ["concrete"] }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "… gogozel guzemel. zalazun gogozel.", follows: "zalazun guzemel.", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["subject"], endings: ["concrete"] }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "… gogozel guzemel. zalazun gogozel.", notFollows: "zalazun guzemel.", answer: "unknown", yesFrom: "zalazun guzemel.", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["subject"], endings: ["abstract"] }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "… gogozel vowurol thahum blarl zazozon vozuyel. zalazun gogozel.", notFollows: "zalazun vowurol.", answer: "unknown", yesFrom: "zalazun vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["subject"], endings: ["abstract"] }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon zalazun … vowurol.", notFollows: "zahelan vowurol.", answer: "no", yesFrom: "zahelan vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["subject"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["subject"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["subject"], endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon zalazun … vowurol.", notFollows: "zahelan vowurol.", answer: "unknown", yesFrom: "zahelan vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["subject"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["subject"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["subject"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zuwen dalazun dazozon … vayebel.", notFollows: "zuwen dahelan vayebel.", answer: "no", yesFrom: "zuwen dahelan vayebel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["object"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["object"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["object"], endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zuwen dalazun dazozon … vayebel.", notFollows: "zuwen dahelan vayebel.", answer: "unknown", yesFrom: "zuwen dahelan vayebel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["object"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["object"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["object"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zuwen dezahol balazun bazozon … vezuyol.", notFollows: "zuwen dezahol bahelan vezuyol.", answer: "no", yesFrom: "zuwen dezahol bahelan vezuyol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["extraNoun"], notBl: true, endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zuwen dezahol balazun bazozon … vezuyol.", notFollows: "zuwen dezahol bahelan vezuyol.", answer: "unknown", yesFrom: "zuwen dezahol bahelan vezuyol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["extraNoun"], notBl: true, endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["extraNoun"], notBl: true, endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["extraNoun"], notBl: true, endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon vowurol veruvol ….", notFollows: "zazozon vozuyel.", answer: "no", yesFrom: "zazozon vozuyel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["verb"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["verb"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["verb"], endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon vowurol veruvol ….", notFollows: "zazozon vozuyel.", answer: "unknown", yesFrom: "zazozon vozuyel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["verb"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["verb"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["verb"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon gelazem guzemel ….", follows: "zazozon gelazem guzemel gael.", fill: [{ set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["adjective"], notGl: true, endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon gelazem guzemel ….", notFollows: "zazozon gelazem guzemel gael.", answer: "unknown", yesFrom: "zazozon gelazem guzemel gael.", fill: [{ set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["adjective"], notGl: true, endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon gelazem guzemel ….", notFollows: "zazozon godozel.", answer: "unknown", yesFrom: "zazozon godozel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["adjective"], notGl: true, endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["adjective"], notGl: true, endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["adjective"], notGl: true, endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, untestable: "That some kinds of closed list leave no one else. Under `/b/`, an and-or list and a list of which exactly one holds: after `zuwen dezahol balazun bazozon bael vezuyol.`, or with `bel`, the solver doesn't yet answer *no* to `zuwen dezahol bahelan vezuyol.`, though it does under `/z/` and `/d/`. Under `/ɡ/` and `bl-`: nor does it answer *no* to `zazozon godozel.` after `zazozon gelazem guzemel gal.`, or to `zazozon el blodozel.` after `zazozon el blohahal blezahol blal.`, and it leaves out what `blael`, `blel`, `blaem` and `blem` say there. A rank list, under any letter: the solver leaves out what `zol` says in `zazozon zalazun zol vowurol.`" },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, untestable: "That an open `blaem` or `blem` leaves another place open: the solver leaves both out. That `ham` leaves open a time when Azozon does not walk: the parser takes `zazozon ham vowurol.`, and the solver has no row for `ham`." },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon el blohahal blezahol ….", notFollows: "zazozon el blodozel.", answer: "unknown", yesFrom: "zazozon el blodozel.", fill: [{ roles: ["extraNoun"], bl: true, set: "parser.JOIN_SERIES", root: "and", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, works: "zazozon … vowurol.", fill: [{ roles: ["adverb"], set: "parser.JOIN_SERIES", root: "and", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon … guzemel.", notFollows: "zazozon guzemel gul.", answer: "no", yesFrom: "zazozon guzemel gul.", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["nextDescriber"], endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon … guzemel.", notFollows: "zazozon guzemel gul.", answer: "unknown", yesFrom: "zazozon guzemel gul.", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["nextDescriber"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon … guzemel.", notFollows: "zazozon guzemel.", answer: "no", yesFrom: "zazozon guzemel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["nextDescriber"], endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, works: "zazozon … guzemel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["nextDescriber"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, works: "zazozon werulal wanurul … guzemel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["nextDescriber"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["nextDescriber"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["nextDescriber"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "and", roles: ["nextDescriber"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["nextDescriber"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["nextDescriber"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, works: "zazozon vowurol thahum blerulal thohem blalazun ….", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["stance"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["stance"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["stance"], endings: ["concrete"], plural: false }, { set: "parser.JOIN_SERIES", root: "and", roles: ["stance"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["stance"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["stance"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon vowurol … zalazun veruvol.", notFollows: "zahelan vezuvel.", answer: "unknown", yesFrom: "zahelan vezuvel.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["joiner"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "andOr", roles: ["joiner"], endings: ["abstract"], plural: false }, { set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["joiner"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon vowurol … zalazun veruvol.", follows: "zazozon vowurol xael zalazun veruvol.", fill: [{ set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["joiner"], endings: ["concrete"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, given: "zazozon vowurol … zalazun veruvol.", notFollows: "zazozon vowurol xael zalazun veruvol.", answer: "unknown", yesFrom: "zazozon vowurol xael zalazun veruvol.", fill: [{ set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["joiner"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} allows none, and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves them open, as on any list." }, untestable: "That a closed list of clauses leaves no other act: after `zazozon vowurol xal zalazun veruvol.`, or with `xael` or `xel`, the solver doesn't yet answer *no* to `zahelan vezuvel.` What the ending of a list under `/th/` or `/w/` closes or leaves open: the parser takes `zazozon vowurol thahum blerulal thohem blalazun thal.` and `zazozon werulal wanurul wel guzemel.`, and the solver has no row for the join in either. That `wam` leaves open a time when Azozon is sleepy: the solver has no row for `wam`." },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "mood-on-one-adjective.md#mood-on-one-adjective", order: ["overlay.evidential.nextDescriber#mood-words-how", "overlay.evidential.nextDescriber#i-remember-azozon", "overlay.evidential.nextDescriber#likewise-former-may", "overlay.may.nextDescriber", "reader overlay.evidential.nextDescriber#only-words-about", "overlay.evidential.nextDescriber#plan-decision-try", "overlay.evidential.nextDescriber#mirative-stays-on", "choose overlay.evidential.nextDescriber#fact-reading-tired"] },
      { anchor: "usually-vs-must.md#general-claims", order: ["joinSeries.everythingBut#general-claim-always (src/grammar/joins/clauses.ts)", "joinSeries.everythingBut#ending-exceptions-allowed (src/grammar/joins/clauses.ts)", "reader overlay.evidential.stance#how-you-know (src/grammar/knowing/channels.ts)", "joinSeries.everythingBut#channel-first-before (src/grammar/joins/clauses.ts)", "joinSeries.everythingBut#channel-naming-holder (src/grammar/joins/clauses.ts)"] },
      { anchor: "usually-vs-must.md#how-things-work", order: ["overlay.if.stance#cause-or-condition (src/grammar/causation/core.ts)", "overlay.if.stance#shape-general-claim (src/grammar/causation/core.ts)", "overlay.cause.stance (src/grammar/causation/core.ts)", "overlay.iff.stance (src/grammar/causation/core.ts)", "overlay.if.stance#there-one-way (src/grammar/causation/core.ts)", "overlay.if.stance#channel-stays-on (src/grammar/causation/core.ts)", "overlay.cause.stance#near-miss (src/grammar/causation/core.ts)"] },
    ],
  },
};
