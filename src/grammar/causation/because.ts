// The rows of because-and-iff.md and fault.md (the causation family): because, unless, even if, the closed hinges
// and fault; what the engines do today (filled in P3 of grammar-tables-spans-causation).
//
// The hinge family row, with its forms `overlay:clause_hinge:th` and `:g`, is in hinge.ts. Here: one word row per
// hinge overlay these pages anchor, reading the family row's form keys, and the `hingeStack` rejection. The closed
// time hinge `erol` makes no hinge frame (`hingeSense("while.only")` is `while`, a time hinge, scope.ts), so its rows
// read the class key `overlay:clause_hinge:*:while.only` with no family.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/causation/because.ts",
  constructions: [
    // ---- choosing the hinge (because-and-iff.md#choosing-a-hinge) ----
    {
      id: "overlay.ahum.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "ahum" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:g", reach: "noun" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "After a noun, the hinge takes `/ɡ/`." },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "This sentence has no verb, so `gahum` and its condition are the claim about the rain:" },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "So with no verb, the pair is what the sentence says about the noun, as a single hinge is:" },
      ],
      accept: ["zerulal gahum blugalal.", "zerulal gebem gahum blugalal."],
      reject: [],
      differ: [["zerulal gahum blugalal.", "zerulal gohem blugalal."]],
    },
    {
      id: "overlay.ewum.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "ewum" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:g", reach: "noun" },
      status: "allowed",
      cite: { anchor: "because-and-iff.md#choosing-a-hinge", quote: "After a noun, the form is `gewum`:" },
      accept: ["zerulal gewum blugalal."],
      reject: [],
      differ: [["zerulal gewum blugalal.", "zerulal gohem blugalal."]],
    },
    {
      // A hinge with no `/b/` right before a hinge (or a grounds channel) that hosts a stand-in, except the gloss
      // pairs only-if + because.* and although + if (enforceHostedStandIn, enforce-structure.ts). No field says
      // *hosts a stand-in*, and `except` lists roots, not glosses, so the rule stays the named predicate. The same
      // stacks with a plain `bl-` noun parse (`thahum thebem blerulal`): see the run-state file's Differences.
      id: "hingeStack",
      shape: "predicate",
      rejection: "hingeStack",
      predicate: "enforceHostedStandIn",
      status: "open",
      note: "Two hinges in a row before a stand-in, other than `thebem thahum` (*only because*) and `thezem thohem` (*even if*): no page says what such a stack means yet.",
      advice: "Stack only `thebem thahum` (*only because*) or `thezem thohem` (*even if*).",
      message: "hinge stacks are `thebem thahum` (only because) and `thezem thohem` (even if)",
      cite: { anchor: "because-and-iff.md#choosing-a-hinge", quote: "Ageben uses two hinges in a row for it, `thebem` and then `thahum` with the condition:" },
      accept: [
        "zazozon vowurol thebem thahum blarl zalazun vezuvel.",
        "zazozon vowurol thebem thahul blarl zalazun vezuvel.",
        "zazozon vowurol thebem thahur blarl zalazun vezuvel.",
        "zazozon vowurol thezem thohem blarl zalazun vezuvel.",
        "zazozon vowurol thewom thahum blarl zalazun vezuvel.",
      ],
      reject: [
        "zazozon vowurol thahum thebem blarl zalazun vezuvel.",
        "zazozon vowurol thohem thahum blarl zalazun vezuvel.",
        "zazozon vowurol thebem thohem blarl zalazun vezuvel.",
        "zazozon vowurol thohel thahum blarl zalazun vezuvel.",
        "zazozon vowurol herol thahum blarl zalazun vezuvel.",
        "zazozon vowurol thahum theyom blarl zalazun vezuvel.",
      ],
    },
    // ---- closed hinges (because-and-iff.md#closed-hinges) ----
    {
      id: "overlay.ohel.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "ohel" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` says B is enough and no other route leads there:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
      ],
      accept: ["zazozon vowurol thohel blarl zalazun vezuvel."],
      reject: [],
      differ: [["zazozon vowurol thohel blarl zalazun vezuvel.", "zazozon vowurol thohem blarl zalazun vezuvel."]],
    },
    {
      id: "overlay.ohel.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "ohel" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:g", reach: "noun" },
      status: "allowed",
      cite: { anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." },
      accept: ["zerulal gohel blugalal."],
      reject: [],
      differ: [["zerulal gohel blugalal.", "zerulal gohem blugalal."]],
    },
    {
      id: "overlay.ebel.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "ebel" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thebel` says B is the only requirement, which English puts as *all it takes*:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
      ],
      accept: ["zazozon vowurol thebel blarl zalazun vezuvel."],
      reject: [],
      differ: [["zazozon vowurol thebel blarl zalazun vezuvel.", "zazozon vowurol thebem blarl zalazun vezuvel."]],
    },
    {
      id: "overlay.ebel.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "ebel" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:g", reach: "noun" },
      status: "allowed",
      cite: { anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." },
      accept: ["zerulal gebel blugalal."],
      reject: [],
      differ: [["zerulal gebel blugalal.", "zerulal gebem blugalal."]],
    },
    {
      // `thoval blurl` parses: `hingeSense("so-that.only")` is `so-that`, an undo host (enforce-structure.ts).
      id: "overlay.oval.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "oval" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thovam` is *so that*, your aim for the event, and `thoval` says B is the whole aim:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
      ],
      accept: ["zazozon vowurol thoval blarl zalazun vezuvel.", "zazozon vowurol thoval blurl zalazun vezuvel."],
      reject: [],
      differ: [["zazozon vowurol thoval blarl zalazun vezuvel.", "zazozon vowurol thovam blarl zalazun vezuvel."]],
    },
    {
      id: "overlay.oval.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "oval" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:g", reach: "noun" },
      status: "allowed",
      cite: { anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." },
      accept: ["zalazun goval blugalal."],
      reject: [],
      differ: [["zalazun goval blugalal.", "zalazun govam blugalal."]],
    },
    {
      id: "overlay.erol.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.clauseHinge", root: "erol" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:while.only", classNote: "closed time hinge (*only while*), `/h/` or `/ɡ/`" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "With `herol`, the walk happens during the storm and at no other time:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
      ],
      accept: ["zazozon vowurol herol blozulul.", "zazozon vowurol herol blarl zalazun vezuvel."],
      reject: [],
      differ: [["zazozon vowurol herol blozulul.", "zazozon vowurol herom blozulul."]],
    },
    {
      id: "overlay.erol.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "erol" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:while.only" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "With `herol`, the walk happens during the storm and at no other time:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." },
      ],
      accept: ["zalazun dowurol gerol blozulul vayebel."],
      reject: [],
      differ: [["zalazun dowurol gerol blozulul vayebel.", "zalazun dowurol gerom blozulul vayebel."]],
    },
    // ---- fault (fault.md#fault) ----
    {
      id: "overlay.ahul.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "ahul" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "fault.md#fault", quote: "With `-l` you say the reason broke a rule that whoever acted could have kept (someone did wrong), and with `-r` you say it was one cause among others." },
        { anchor: "fault.md#fault", quote: "In Ageben you say both with the *because* [hinge](dependents.md#hinges), the word that links a reason to the main sentence, and you change only its ending." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "You met it under [fault](/fault#fault) as *because* where the reason broke a rule, and it keeps that reading, so *only because* stays `thebem thahum`." },
        { anchor: "review.md#beginner-pick-one", quote: "**`-l`** says the speaking broke a rule Alazun could have kept; **`-m`** is a plain cause, with no fault claimed." },
      ],
      accept: ["zazozon vudurul thahul blarl zalazun vezuyol.", "zazozon vudurul thomam thahul blarl zalazun vezuyol."],
      reject: [],
      differ: [
        ["zazozon vudurul thahul blarl zalazun vezuyol.", "zazozon vudurul thahum blarl zalazun vezuyol."],
        ["zazozon vudurul thahul blarl zalazun vezuyol.", "zazozon vudurul thahur blarl zalazun vezuyol."],
      ],
    },
    {
      id: "overlay.ahur.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "ahur" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:th", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "fault.md#fault", quote: "With `-l` you say the reason broke a rule that whoever acted could have kept (someone did wrong), and with `-r` you say it was one cause among others." },
        { anchor: "fault.md#fault", quote: "In Ageben you say both with the *because* [hinge](dependents.md#hinges), the word that links a reason to the main sentence, and you change only its ending." },
        { anchor: "fault.md#fault", quote: "The rain can be a noun there because there's no person in it to blame." },
      ],
      accept: ["zazozon vudurul thahur blarl zalazun vezuyol.", "zazozon vudurul thahur blerulal."],
      reject: [],
      differ: [["zazozon vudurul thahur blarl zalazun vezuyol.", "zazozon vudurul thahum blarl zalazun vezuyol."]],
    },
  ],
  prose: {
    judged: ["because-and-iff.md", "fault.md"],
    noise: [
      // because-and-iff.md
      { anchor: "because-and-iff.md#because-and-iff", quote: "English *if*, *only if*, *if and only if*, and *because* each tie an outcome to a condition.", why: "names the English words the page covers; no form is ruled out" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "Beginner gave you a hinge for *if*, *only if*, *if and only if* and *because*.", why: "recalls the beginner pages; no form is ruled out" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "The table sets them side by side and adds *only because*.", why: "introduces the table; no form is ruled out" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "Sometimes the reason is a fact and the outcome is the part that's only possible.", why: "leads into `blarth` + MAY, which the next sentences show; no form is ruled out" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "**Compare with:** *if and only if* has two more forms: close the *if* or the *only if* hinge with `-l`, as *Closed hinges* shows.", why: "points to #closed-hinges, whose rows (`overlay.ohel.th`, `overlay.ebel.th`) state the forms" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "Use `-l` when you want to rule the other conditions out in the same word, and keep `-m` when you're not sure B is the only one", why: "advice on choosing the ending; both endings parse" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "*Only if* doesn't say that, so for *only if* keep `thebem`.", why: "advice to keep `thebem`; `overlay.ebem.th` (causation/core.ts) states it" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "have no closed form, since none of them has a closed reading that matches something English says.", why: "the hand bullets of § Closed-root endings in unassigned-reserved.md keep these; the engine reads the spellings as plain words or whole-stem resumes" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "*There is pressure if and only if there is rain: rain is enough, and no other route leads to it.*", why: "a practice prompt" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "Also correct: `zegewam gewum blerulal.` (*if and only if* in one word, without starting from *enough*)", why: "a practice answer" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "*Ahelan sits only because of the rain.*", why: "a practice prompt" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "z-Ahelan | v-sit | th-only-if | [th-because | bl-rain]", why: "a practice answer's gloss" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "*Azozon runs only while Alazun sits.*", why: "a practice prompt" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "z-Azozon | v-run | [h-while.only | bl-that-clause] | z-Alazun | v-sit", why: "a practice answer's gloss" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "*Azozon pours only so that Alazun sits.*", why: "a practice prompt" },
      { anchor: "because-and-iff.md#intermediate-english-to-ageben", quote: "z-Azozon | v-pour | [th-so-that.only | bl-that-clause] | z-Alazun | v-sit", why: "a practice answer's gloss" },
      { anchor: "because-and-iff.md#intermediate-ageben-to-english", quote: "*Azozon sits if and only if Alazun pours.*", why: "a practice answer's translation" },
      { anchor: "because-and-iff.md#intermediate-ageben-to-english", quote: "z-pressure | [g-only-if | [g-because | bl-rain]]", why: "a practice answer's gloss" },
      { anchor: "because-and-iff.md#intermediate-ageben-to-english", quote: "*There is pressure only because there is rain.*", why: "a practice answer's translation" },
      { anchor: "because-and-iff.md#intermediate-ageben-to-english", quote: "z-Ahelan | v-see | [b-bell | [g-so-that.only | bl-departure]]", why: "a practice answer's gloss" },
      { anchor: "because-and-iff.md#intermediate-ageben-to-english", quote: "*Ahelan sees the bell that is only for the departure.*", why: "a practice answer's translation" },
      { anchor: "because-and-iff.md#intermediate-pick-one", quote: "`gebem` only says rain is needed.", why: "a practice answer; `overlay.ebel.g` states the closed form" },
      // fault.md
      { anchor: "fault.md#beginner-english-to-ageben", quote: "(no one is to blame)", why: "a practice answer's translation note" },
      { anchor: "fault.md#beginner-ageben-to-english", quote: "(no one is to blame)", why: "a practice answer's translation note" },
      { anchor: "fault.md#beginner-pick-one", quote: "(no one is to blame)", why: "a practice prompt's translation note" },
    ],
    pending: [
      // because-and-iff.md
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "That rules out a walk while Alazun is awake, and it rules out Alazun asleep with no walk.", why: "a reading the solver gives (row 7); no word row states a reading" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "English *only because* says two things at once: the outcome needs the condition, and the condition is a fact.", why: "a reading the solver gives (row 6, and row 10 through the `hinge.only-if` over `hinge.because` pair in hinge.ts); no word row states a reading" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "Without `thahum`, `zazozon vowurol thebem blerulal.` is *Azozon walks only if it rains*, which leaves open whether it's raining.", why: "a reading the solver gives (row 6); no word row states a reading" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "A name right after the hinge is a named event or place (a storm, a city), so `thahum blalazun` never means the person Alazun.", why: "the engine reads `zazozon vudurul thahum blalazun.` as `[th-because | bl-Alazun]`; no field states what a name after a hinge reads as" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "Closing *if* gives *if and only if*, because `thohel` still says B is enough.", why: "the solver reads `iff.enough` as `iff` (translate-helpers.ts); no word row states a reading" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` and `thebel` make the same claim as `thewum`, so you have three ways to say *if and only if*.", why: "a `same` pair of `thohel blarl` or `thebel blarl` with `thewum blarl` reads differently in the reading check (glosses `iff.enough`, `iff.needed`, `iff`)" },
      // fault.md
      { anchor: "fault.md#fault", quote: "In Ageben you name what Alazun did: `thahul blarl zalazun vezuyol` *Alazun's speaking is to blame*, never `thahul blalazun`.", why: "the engine accepts `zazozon vudurul thahul blalazun.` (`[th-because.fault | bl-Alazun]`); no field rules out a person after the hinge" },
      { anchor: "fault.md#fault", quote: "That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all.", why: "a reading claim the solver's `because` marker (row 12) does not check; the engine accepts `zazozon vudurul thahul blerulal.`" },
    ],
  },
} satisfies GrammarFile;
