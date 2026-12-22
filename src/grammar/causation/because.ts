// The rows of because-and-iff.md and fault.md (the causation family): because, unless, even if, the closed hinges
// and fault; what the engines do today (filled in P3 of grammar-tables-spans-causation).
//
// The hinge family row, with its forms `overlay:clause_hinge:stance` and `:adjective`, is in hinge.ts. Here: one word row per
// hinge overlay these pages anchor, reading the family row's form keys, and the `hingeStack` rejection. The closed
// time hinge `erol` makes no hinge frame (`hingeSense("while.only")` is `while`, a time hinge, scope.ts), so its rows
// read the class key `overlay:clause_hinge:*:while.only` with no family.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/causation/because.ts",
  constructions: [
    // ---- choosing the hinge (because-and-iff.md#choosing-a-hinge) ----
    {
      id: "overlay.clauseHinge.adjective.because",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge" }],
      memberId: "overlay.{member}.adjective",
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adjective", reach: "noun" },
      status: "allowed",
      accept: [],
      reject: [],
      members: {
        because: {
          cite: [
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "After a noun, the hinge takes `/ɡ/`." },
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "This sentence has no verb, so `gahum` and its condition are the claim about the rain:" },
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "So with no verb, the pair is what the sentence says about the noun, as a single hinge is:" },
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "All end `-m`, the open ending (knowing#ending-traits): `/th/` after a verb, `/ɡ/` after a noun (`gohem`, `gahum`, `gebem`, `gebem gahum`, `gewum`; `zerulal gahum blugalal.`, `zerulal gewum blugalal.`)." },
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "`gebem gahum` is one hinge sharing the `bl-` word after `gahum`: with no verb the pair is the predicate (`zerulal gebem gahum blugalal.` = there is rain only because there are clouds)." },
          ],
          accept: [{ text: "zerulal gahum blugalal.", teach: true }, { text: "zerulal gebem gahum blugalal.", teach: true }],
          differ: [["zerulal gahum blugalal.", "zerulal gohem blugalal."]],
        },
        iff: {
          cite: [
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "After a noun, the form is `gewum`:" },
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "All end `-m`, the open ending (knowing#ending-traits): `/th/` after a verb, `/ɡ/` after a noun (`gohem`, `gahum`, `gebem`, `gebem gahum`, `gewum`; `zerulal gahum blugalal.`, `zerulal gewum blugalal.`)." },
          ],
          accept: [{ text: "zerulal gewum blugalal.", teach: true }],
          differ: [["zerulal gewum blugalal.", "zerulal gohem blugalal."]],
        },
      },
    },
    {
      // A hinge with no `/b/` right before another hinge, whatever the second one hosts (a noun, a stand-in, nothing),
      // on `/th/`, `/h/` or `/ɡ/`, except the gloss pairs only-if + because.* and although + if (enforceHingeStack,
      // enforce-structure.ts). `except` lists roots, not glosses, so the rule stays the named predicate. A hinge before
      // a grounds channel that hosts a stand-in raises the same id from enforceHostedStandIn. An as-of word is no hinge
      // here, before or after one: its own rows count it (as-of.md#as-of). A clause hinge right before CAUSE `thewom` is
      // a stack too, since CAUSE goes right before the hinge (cause.md#mechanism).
      id: "hingeStack",
      shape: "predicate",
      rejection: "hingeStack",
      predicate: "enforceHingeStack",
      status: "open",
      note: "Two hinges in a row, other than `thebem thahum` (*only because*) and `thezem thohem` (*even if*), whatever follows the second, and a hinge right before CAUSE: no page says what such a stack means yet.",
      advice: "Stack only `thebem thahum` (*only because*) or `thezem thohem` (*even if*), and put CAUSE before the hinge, `thewom` + hinge (`thewom thahum`).",
      message: "hinge stacks are `thebem thahum` (only because) and `thezem thohem` (even if); CAUSE goes before the hinge, `thewom` + hinge",
      cite: [{ anchor: "because-and-iff.md#choosing-a-hinge", quote: "Ageben uses two hinges in a row for it, `thebem` and then `thahum` with the condition:" }, { anchor: "because-and-iff.md#choosing-a-hinge", quote: "`thebem thahum` *only because* = needed and claimed: two hinges, `thebem` first, the condition after `thahum`" }, { anchor: "cause.md#mechanism", quote: "`thewom` right before a hinge" }],
      accept: [
        "zazozon vowurol thebem thahum blarl zalazun vezuvel.",
        "zazozon vowurol thebem thahul blarl zalazun vezuvel.",
        "zazozon vowurol thebem thahur blarl zalazun vezuvel.",
        "zazozon vowurol thezem thohem blarl zalazun vezuvel.",
        "zazozon vowurol thewom thahum blarl zalazun vezuvel.",
        { text: "zazozon vowurol thebem thahum blerulal.", teach: true },
        "zazozon vowurol thezem thohem blerulal.",
        { text: "zerulal gebem gahum blugalal.", teach: true },
        "zalazun henam bl_#22,7 vudurul. xazozon henar thahum blerulal vowurol.",
        "zalazun thohem henam bl_#22,7 haram vudurul.",
      ],
      reject: [
        "zazozon vowurol thahum thebem blarl zalazun vezuvel.",
        "zazozon vowurol thohem thahum blarl zalazun vezuvel.",
        "zazozon vowurol thebem thohem blarl zalazun vezuvel.",
        "zazozon vowurol thohel thahum blarl zalazun vezuvel.",
        "zazozon vowurol herol thahum blarl zalazun vezuvel.",
        "zazozon vowurol thahum theyom blarl zalazun vezuvel.",
        "zazozon vowurol thahum thebem blerulal.",
        "zazozon vowurol thohem thebem blerulal.",
        "zazozon vowurol herol thahum blerulal.",
        "zazozon vowurol thahum thebem.",
        "zerulal gahum gebem blugalal.",
        "zalazun vobuvul thahum thewom blavulul.",
      ],
    },
    // ---- closed hinges (because-and-iff.md#closed-hinges) ----
    {
      id: "overlay.iffEnough.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "iffEnough" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` says B is enough and no other route leads there:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` and `thebel` make the same claim as `thewum`, so you have three ways to say *if and only if*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "Closing *if* gives *if and only if*, because `thohel` still says B is enough." },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "*If and only if* also = the *if* or *only if* hinge closed with `-l` (see Closed hinges); `thewum` says both ways in one word." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "a hinge takes a B (the `/b/` word after it) as a hook does, so the hook endings apply, by their traits (knowing#ending-traits): open `-m` = room for more than B, pinned `-l` = B is the whole of it." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A closed hinge keeps its own reading and adds *and B is the only one*" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` = B is enough and the only route = *if and only if* (`zazozon vowurol thohel blarl zalazun vezuvel.`; `thohem` leaves other routes open)." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "Closing *if* → *if and only if*; for *only if* keep `thebem`." },
      ],
      noTeaching: {
        "because-and-iff.md#choosing-a-hinge": "the section names the closed *if* hinge only to point ahead to #closed-hinges, which shows `thohel`",
      },
      accept: [{ text: "zazozon vowurol thohel blarl zalazun vezuvel.", teach: true }],
      reject: [],
      same: [
        ["zazozon vowurol thohel blarl zalazun vezuvel.", "zazozon vowurol thewum blarl zalazun vezuvel."],
        ["zazozon vudurul thohel blerulal.", "zazozon vudurul thewum blerulal."],
      ],
      differ: [["zazozon vowurol thohel blarl zalazun vezuvel.", "zazozon vowurol thohem blarl zalazun vezuvel."]],
    },
    {
      id: "overlay.iffEnough.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "iffEnough" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adjective", reach: "noun" },
      status: "allowed",
      cite: [{ anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." }, { anchor: "because-and-iff.md#closed-hinges", quote: "`/ɡ/` forms `gerol`, `gohel`, `gebel`, `goval`: the same reading attached to a noun (`zalazun dowurol gerol blozulul vayebel.`) or as the predicate (`zerulal gohel blugalal.`, `zerulal gebel blugalal.`, `zalazun goval blugalal.`)." }],
      accept: [{ text: "zerulal gohel blugalal.", teach: true }],
      reject: [],
      differ: [["zerulal gohel blugalal.", "zerulal gohem blugalal."]],
    },
    {
      id: "overlay.iffNeeded.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "iffNeeded" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thebel` says B is the only requirement, which English puts as *all it takes*:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` and `thebel` make the same claim as `thewum`, so you have three ways to say *if and only if*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thebel` = B is needed and the only requirement = *all it takes is B*, so also *if and only if* (`thebem`: other things may be needed too)." },
      ],
      accept: [{ text: "zazozon vowurol thebel blarl zalazun vezuvel.", teach: true }],
      reject: [],
      same: [
        ["zazozon vowurol thebel blarl zalazun vezuvel.", "zazozon vowurol thewum blarl zalazun vezuvel."],
        ["zazozon vowurol thebel blarl zalazun vezuvel.", "zazozon vowurol thohel blarl zalazun vezuvel."],
      ],
      differ: [["zazozon vowurol thebel blarl zalazun vezuvel.", "zazozon vowurol thebem blarl zalazun vezuvel."]],
    },
    {
      id: "overlay.iffNeeded.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "iffNeeded" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adjective", reach: "noun" },
      status: "allowed",
      cite: [{ anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." }, { anchor: "because-and-iff.md#closed-hinges", quote: "`/ɡ/` forms `gerol`, `gohel`, `gebel`, `goval`: the same reading attached to a noun (`zalazun dowurol gerol blozulul vayebel.`) or as the predicate (`zerulal gohel blugalal.`, `zerulal gebel blugalal.`, `zalazun goval blugalal.`)." }],
      accept: [{ text: "zerulal gebel blugalal.", teach: true }],
      reject: [],
      differ: [["zerulal gebel blugalal.", "zerulal gebem blugalal."]],
    },
    {
      // `thoval blurl` parses: `hingeSense("so-that.only")` is `so-that`, an undo host (enforce-structure.ts).
      id: "overlay.soThatOnly.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "soThatOnly" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thovam` is *so that*, your aim for the event, and `thoval` says B is the whole aim:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thoval` = B is the whole aim, *only so that* / *just so that* (`thovam` = *so that*)." },
      ],
      accept: [{ text: "zazozon vowurol thoval blarl zalazun vezuvel.", teach: true }, "zazozon vowurol thoval blurl zalazun vezuvel."],
      reject: [],
      differ: [["zazozon vowurol thoval blarl zalazun vezuvel.", "zazozon vowurol thovam blarl zalazun vezuvel."]],
    },
    {
      id: "overlay.soThatOnly.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "soThatOnly" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adjective", reach: "noun" },
      status: "allowed",
      cite: [{ anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." }, { anchor: "because-and-iff.md#closed-hinges", quote: "`/ɡ/` forms `gerol`, `gohel`, `gebel`, `goval`: the same reading attached to a noun (`zalazun dowurol gerol blozulul vayebel.`) or as the predicate (`zerulal gohel blugalal.`, `zerulal gebel blugalal.`, `zalazun goval blugalal.`)." }],
      accept: [{ text: "zalazun goval blugalal.", teach: true }],
      reject: [],
      differ: [["zalazun goval blugalal.", "zalazun govam blugalal."]],
    },
    {
      id: "overlay.whileOnly.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "whileOnly" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:while.only", classNote: "closed time hinge (*only while*), `/h/` or `/ɡ/`" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "With `herol`, the walk happens during the storm and at no other time:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`herol` = during B and at no other time, *only while* / *as long as* (`zazozon vowurol herol blozulul.` vs `zazozon vowurol herom blozulul.` = *while*, other times left open)." },
      ],
      accept: [{ text: "zazozon vowurol herol blozulul.", teach: true }, { text: "zazozon vowurol herol blarl zalazun vezuvel.", teach: true }],
      reject: [],
      differ: [["zazozon vowurol herol blozulul.", "zazozon vowurol herom blozulul."]],
    },
    {
      id: "overlay.whileOnly.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "whileOnly" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:while.only" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "With `herol`, the walk happens during the storm and at no other time:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`/ɡ/` forms `gerol`, `gohel`, `gebel`, `goval`: the same reading attached to a noun (`zalazun dowurol gerol blozulul vayebel.`) or as the predicate (`zerulal gohel blugalal.`, `zerulal gebel blugalal.`, `zalazun goval blugalal.`)." },
      ],
      accept: [{ text: "zalazun dowurol gerol blozulul vayebel.", teach: true }],
      reject: [],
      differ: [["zalazun dowurol gerol blozulul vayebel.", "zalazun dowurol gerom blozulul vayebel."]],
    },
    // ---- fault (fault.md#fault) ----
    {
      id: "overlay.clauseHinge.stance.fault",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge" }],
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "fault.md#fault", quote: "With `-l` you say the reason broke a rule that whoever acted could have kept (someone did wrong), and with `-r` you say it was one cause among others." },
        { anchor: "fault.md#fault", quote: "In Ageben you say both with the *because* [hinge](dependents.md#hinges), the word that links a reason to the main sentence, and you change only its ending." },
      ],
      accept: [],
      reject: [],
      members: {
        becauseFault: {
          cite: [
            { anchor: "because-and-iff.md#closed-hinges", quote: "You met it under [fault](/fault#fault) as *because* where the reason broke a rule, and it keeps that reading, so *only because* stays `thebem thahum`." },
            { anchor: "review.md#beginner-pick-one", quote: "**`-l`** says the speaking broke a rule Alazun could have kept; **`-m`** is a plain cause, with no fault claimed." },
            { anchor: "fault.md#fault", quote: "A name right after the hinge doesn't blame the person: `zazozon vudurul thahul blalazun.` reads Alazun as a named event or place, such as a storm called Alazun." },
            { anchor: "fault.md#fault", quote: "That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all." },
            { anchor: "fault.md#fault", quote: "the ending on the *because* hinge says how much you claim about the reason." },
            { anchor: "fault.md#fault", quote: "`thahum` (`-m`): plain cause, no fault claimed, the ordinary case." },
            { anchor: "fault.md#fault", quote: "`thahul` (`-l`): fault = the reason broke a rule and whoever acted could have done otherwise (both needed)." },
            { anchor: "fault.md#fault", quote: "Contrast set: `zazozon vudurul thahul blarl zalazun vezuyol.`, `zazozon vudurul thahum blarl zalazun vezuyol.`, `zazozon vudurul thahur blarl zalazun vezuyol.`" },
            { anchor: "fault.md#fault", quote: "after `thahul` a thing noun is self-defeating (`zazozon vudurul thahul blerulal.` claims a broken rule nobody could have kept) → `-m` or `-r`." },
            { anchor: "fault.md#fault", quote: "Cause is something a person did → the act goes in the `bl-` word (`blarl` + clause), not the person; a name right after the hinge reads as a named event or place, not the person (`zazozon vudurul thahul blalazun.` = a storm called Alazun, say); fault belongs to the act (*did a wrong thing* ≠ *is bad*)." },
            { anchor: "because-and-iff.md#closed-hinges", quote: "Exception: on the *because* hinge the endings grade the claim about the reason, so `thahul` keeps its fault reading, so *only because* stays `thebem thahum`." },
          ],
          // A name or a thing noun after `thahul` parses: what the noun means is not the parser's to tell (a person, a storm).
          accept: [
            { text: "zazozon vudurul thahul blarl zalazun vezuyol.", teach: true },
            { text: "zazozon vudurul thomam thahul blarl zalazun vezuyol.", teach: true },
            { text: "zazozon vudurul thahul blalazun.", teach: true },
            { text: "zazozon vudurul thahul blerulal.", teach: true },
          ],
          differ: [
            ["zazozon vudurul thahul blarl zalazun vezuyol.", "zazozon vudurul thahum blarl zalazun vezuyol."],
            ["zazozon vudurul thahul blarl zalazun vezuyol.", "zazozon vudurul thahur blarl zalazun vezuyol."],
          ],
        },
        becauseShare: {
          cite: [
            { anchor: "fault.md#fault", quote: "The rain can be a noun there because there's no person in it to blame." },
            { anchor: "fault.md#fault", quote: "`thahur` (`-r`): one share among others (*partly because*)." },
            { anchor: "fault.md#fault", quote: "Thing or circumstance → a `bl-` noun in place of `blarl` (`zazozon vudurul thahur blerulal.`), no person to blame" },
          ],
          accept: [
            { text: "zazozon vudurul thahur blarl zalazun vezuyol.", teach: true },
            { text: "zazozon vudurul thahur blerulal.", teach: true },
          ],
          differ: [["zazozon vudurul thahur blarl zalazun vezuyol.", "zazozon vudurul thahum blarl zalazun vezuyol."]],
        },
      },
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
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "**Compare with:** *if and only if* has two more forms: close the *if* or the *only if* hinge with `-l`, as *Closed hinges* shows.", why: "points to #closed-hinges, whose rows (`overlay.iffEnough.stance`, `overlay.iffNeeded.stance`) state the forms" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "Otherwise keep `-m`, the ending to use [when you're not sure](/knowing#when-unsure): it leaves open whether B is the only one.", why: "advice on choosing the ending; both endings parse" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "*Only if* doesn't say that, so for *only if* keep `thebem`.", why: "advice to keep `thebem`; `overlay.onlyIf.stance` (causation/core.ts) states it" },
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
      { anchor: "because-and-iff.md#intermediate-pick-one", quote: "`gebem` only says rain is needed.", why: "a practice answer; `overlay.iffNeeded.adjective` states the closed form" },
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
    ],
  },
  summaries: {
    judged: ["fault.md", "because-and-iff.md"],
    noise: [
      { anchor: "fault.md#fault", quote: "Could not have done otherwise (slipped, never told the rule) → `-m` or `-r`.", why: "advice on choosing the ending from what happened, which the `-l` sentence's reading (`overlay.becauseFault.stance`) implies; every ending parses" },
      { anchor: "fault.md#fault", quote: "Hindsight makes an outcome look avoidable → ask whether it was before `-l`, for your own acts too.", why: "advice on judging fault before choosing `-l`; no form is ruled out" },
      { anchor: "fault.md#fault", quote: "Unsure whether there was fault → `thahum` (#when-unsure).", why: "advice on which ending to choose when unsure, a pointer to knowing.md#when-unsure; every ending parses" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "choose a condition hinge by two questions: which way the link runs (condition is enough / outcome needs it / both) and whether the condition is claimed as a fact.", why: "advice on choosing among the hinges, whose readings the next sentences and their rows state; no form is ruled out" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "Plain words keep ordinary endings (`zahul` a wall, `zewum` reciprocity).", why: "a lexicon gloss of the roots as plain words; no hinge form is ruled out" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "Pick `thohel` starting from *B is enough*, `thebel` from *B is needed*, `thewum` when neither comes first.", why: "advice on choosing among three forms that read alike (the `same` pairs of `overlay.iffEnough.stance` and `overlay.iffNeeded.stance` with `thewum`); each parses" },
    ],
    pending: [
      { anchor: "fault.md#fault", quote: "Fault is a claim → hedge with MAY right before the hinge, covering the whole claim (clause#which-covers-which) (`zazozon vudurul thomam thahul blarl zalazun vezuyol.`).", why: "the solver keeps the outcome and the condition claimed under MAY right before *because* (ruling R4b-5, the `stance.may` over `hinge.because` pair in knowing/may.ts): after `zazozon vudurul thomam thahul blarl zalazun vezuyol.`, `yel zazozon vudurul.` and `yel zalazun vezuyol.` answer yes; only the cause link and its fault marker are hedged" },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "Fact as the reason, outcome only possible → a *because* clause stays last and MAY before it would cover the reason too (clause#which-covers-which), so hinge first with `blarth`, then MAY (`zalazun vezuvel. thahum blarth thomam zazozon vowurol.`).", why: "the solver keeps the reason claimed under a MAY that covers the *because* hinge (ruling R4b-5, the `stance.may` over `hinge.because` pair in knowing/may.ts): after `thomam zazozon vowurol thahum blarl zalazun vezuvel.`, `yel zalazun vezuvel.` answers yes, so MAY there does not cover the reason; the `blarth` form reads as the sentence says (the reason yes, the walk unknown)" },
      { anchor: "because-and-iff.md#closed-hinges", quote: "No closed form: *until*, *by*, *before*, *after*, *so* as a result, *although*, *whereas*, the *as of* hinges.", why: "no field states that a spelling has no closed reading while it parses: the engine reads `thezel`, `hezel` and `harul` before a `bl-` noun as plain words (`th-zebra`, `h-zebra`, `h-timer`) and rejects them before `blarl` under `standInHost`, never as closed hinges; the open hand bullet on clause-hinge `-l` in § Closed-root endings (unassigned-reserved.md) keeps them, with no row" },
    ],
  },
} satisfies GrammarFile;
