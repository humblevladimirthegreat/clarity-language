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
          ],
          agentText: [
            { anchor: "because-and-iff.md#choosing-a-hinge", says: "All end `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the open ending (knowing#ending-traits): `/th/` after a verb, `/ɡ/` after a noun (`gohem`, `gahum`, `gebem`, `gebem gahum`, `gewum`; `zerulal gahum blugalal.`, `zerulal gewum blugalal.`).", name: "all-end-open" },
            { anchor: "because-and-iff.md#choosing-a-hinge", says: "`gebem gahum` is one hinge sharing the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after `gahum`: with no verb the pair is the predicate (`zerulal gebem gahum blugalal.` = there is rain only because there are clouds).", name: "is-one-hinge" },
          ],
          accept: [{ text: "zerulal gahum blugalal.", teach: true }, { text: "zerulal gebem gahum blugalal.", teach: true }],
          differ: [["zerulal gahum blugalal.", "zerulal gohem blugalal."]],
        },
        iff: {
          cite: [
            { anchor: "because-and-iff.md#choosing-a-hinge", quote: "After a noun, the form is `gewum`:" },
          ],
          agentText: [
            { anchor: "because-and-iff.md#choosing-a-hinge", saidBy: "overlay.because.adjective#all-end-open" },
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
      cite: [{ anchor: "because-and-iff.md#choosing-a-hinge", quote: "Ageben uses two hinges in a row for it, `thebem` and then `thahum` with the condition:" }, { anchor: "cause.md#mechanism", quote: "To say the condition is also the mechanism, add the stance word **`thewom`** (CAUSE, root **`ewo`**) right before the hinge." }],
      agentText: [
        { anchor: "because-and-iff.md#choosing-a-hinge", says: "`thebem thahum` *only because* = needed and claimed: two hinges, `thebem` first, the condition after `thahum` (`zazozon vowurol thebem thahum blerulal.`; without `thahum`, `zazozon vowurol thebem blerulal.` leaves the rain open)." },
        { anchor: "cause.md#mechanism", saidBy: "overlay.cause.stance#right-before-hinge (src/grammar/causation/core.ts)" },
      ],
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
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` says B is enough and no other route leads there:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` and `thebel` make the same claim as `thewum`, so you have three ways to say *if and only if*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "Closing *if* gives *if and only if*, because `thohel` still says B is enough." },
        { anchor: "because-and-iff.md#choosing-a-hinge", quote: "**Compare with:** *if and only if* has two more forms: close the *if* or the *only if* hinge with `-l`, as *Closed hinges* shows." },
      ],
      agentText: [
        { anchor: "because-and-iff.md#choosing-a-hinge", says: "*If and only if* also = the *if* or *only if* hinge closed with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (see Closed hinges); `thewum` says both ways in one word." },
        { anchor: "because-and-iff.md#closed-hinges", says: "a hinge takes a B (the `/b/` word after it) as a hook does, so the hook endings apply, by their traits (knowing#ending-traits): open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = room for more than B, pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = B is the whole of it.", name: "hinge-takes-b" },
        { anchor: "because-and-iff.md#closed-hinges", says: "A closed hinge keeps its own reading and adds *and B is the only one*; use `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} to rule the other conditions out in the same word; unsure whether B is the only one → keep `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (knowing.md#when-unsure).", name: "closed-hinge-keeps" },
        { anchor: "because-and-iff.md#closed-hinges", says: "`thohel` = B is enough and the only route = *if and only if* (`zazozon vowurol thohel blarl zalazun vezuvel.`; `thohem` leaves other routes open).", name: "b-is-enough" },
        { anchor: "because-and-iff.md#closed-hinges", says: "Closing *if* → *if and only if*; for *only if* keep `thebem`.", name: "closing-if-if" },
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
      choose: [
        { anchor: "because-and-iff.md#closed-hinges", picks: [{ form: "`thohel`", when: "you start from *B is enough*" }, { form: "`thebel`", when: "you start from *B is needed*" }, { form: "`thewum`", when: "neither comes first" }] },
      ],
    },
    {
      id: "overlay.iffEnough.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.clauseHinge", root: "iffEnough" }],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:adjective", reach: "noun" },
      status: "allowed",
      cite: [{ anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." }],
      agentText: [
        { anchor: "because-and-iff.md#closed-hinges", says: "`/ɡ/` forms `gerol`, `gohel`, `gebel`, `goval`: the same reading attached to a noun (`zalazun dowurol gerol blozulul vayebel.`) or as the predicate (`zerulal gohel blugalal.`, `zerulal gebel blugalal.`, `zalazun goval blugalal.`)." },
      ],
      accept: [{ text: "zerulal gohel blugalal.", teach: true }],
      reject: [],
      differ: [["zerulal gohel blugalal.", "zerulal gohem blugalal."]],
    },
    {
      id: "overlay.iffNeeded.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "iffNeeded" }],
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thebel` says B is the only requirement, which English puts as *all it takes*:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` and `thebel` make the same claim as `thewum`, so you have three ways to say *if and only if*." },
      ],
      agentText: [
        { anchor: "because-and-iff.md#closed-hinges", says: "`thebel` = B is needed and the only requirement = *all it takes is B*, so also *if and only if* (`thebem`: other things may be needed too)." },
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
      cite: [{ anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." }],
      agentText: [
        { anchor: "because-and-iff.md#closed-hinges", saidBy: "overlay.iffEnough.adjective" },
      ],
      accept: [{ text: "zerulal gebel blugalal.", teach: true }],
      reject: [],
      differ: [["zerulal gebel blugalal.", "zerulal gebem blugalal."]],
    },
    {
      // `thoval blurl` parses: `hingeSense("so-that.only")` is `so-that`, an undo host (enforce-structure.ts).
      id: "overlay.soThatOnly.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.clauseHinge", root: "soThatOnly" }],
      hosted: ["partner"],
      reads: { class: "frame:hinge", family: "hinge", classKey: "overlay:clause_hinge:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "`thovam` is *so that*, your aim for the event, and `thoval` says B is the whole aim:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
      ],
      agentText: [
        { anchor: "because-and-iff.md#closed-hinges", says: "`thoval` = B is the whole aim, *only so that* / *just so that* (`thovam` = *so that*)." },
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
      cite: [{ anchor: "because-and-iff.md#closed-hinges", quote: "Each closed hinge also has its `/ɡ/` form, which attaches the same reading to a noun or stands as the predicate, as `gewum` does." }],
      agentText: [
        { anchor: "because-and-iff.md#closed-hinges", saidBy: "overlay.iffEnough.adjective" },
      ],
      accept: [{ text: "zalazun goval blugalal.", teach: true }],
      reject: [],
      differ: [["zalazun goval blugalal.", "zalazun govam blugalal."]],
    },
    {
      id: "overlay.whileOnly.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.clauseHinge", root: "whileOnly" }],
      hosted: ["partner", "offset", "date"],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:while.only", classNote: "closed time hinge (*only while*), `/h/` or `/ɡ/`" },
      status: "allowed",
      cite: [
        { anchor: "because-and-iff.md#closed-hinges", quote: "With `herol`, the walk happens during the storm and at no other time:" },
        { anchor: "because-and-iff.md#closed-hinges", quote: "A hinge with `-l` keeps its own reading and adds *and B is the only one*." },
      ],
      agentText: [
        { anchor: "because-and-iff.md#closed-hinges", says: "`herol` = during B and at no other time, *only while* / *as long as* (`zazozon vowurol herol blozulul.` vs `zazozon vowurol herom blozulul.` = *while*, other times left open)." },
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
      ],
      agentText: [
        { anchor: "because-and-iff.md#closed-hinges", saidBy: "overlay.iffEnough.adjective" },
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
      hosted: ["partner"],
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
            { anchor: "because-and-iff.md#closed-hinges", quote: "The exception to closing with `-l` is `thahul`, since on the *because* hinge the endings grade how much you claim about the reason.", exceptionTo: "because-and-iff.md#closed-hinges" },
            { anchor: "because-and-iff.md#closed-hinges", quote: "You met it under [fault](/fault#fault) as *because* where the reason broke a rule, and it keeps that reading, so *only because* stays `thebem thahum`." },
            { anchor: "review.md#beginner-pick-one", quote: "**`-l`** says the speaking broke a rule Alazun could have kept; **`-m`** is a plain cause, with no fault claimed." },
            { anchor: "fault.md#fault", quote: "A name right after the hinge doesn't blame the person: `zazozon vudurul thahul blalazun.` reads Alazun as a named event or place, such as a storm called Alazun." },
            { anchor: "fault.md#fault", quote: "That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all." },
            { anchor: "fault.md#fault", quote: "Right before the hinge, MAY hedges only the link: the reason and any fault." },
          ],
          agentText: [
            { anchor: "fault.md#fault", says: "the ending on the *because* hinge says how much you claim about the reason.", name: "ending-on-because" },
            { anchor: "fault.md#fault", says: "`thahum` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}): plain cause, no fault claimed, the ordinary case.", name: "plain-cause-no" },
            { anchor: "fault.md#fault", says: "`thahul` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}): fault = the reason broke a rule and whoever acted could have done otherwise (both needed).", name: "fault-reason-broke" },
            { anchor: "fault.md#fault", says: "Contrast set: `zazozon vudurul thahul blarl zalazun vezuyol.`, `zazozon vudurul thahum blarl zalazun vezuyol.`, `zazozon vudurul thahur blarl zalazun vezuyol.` The endings keep their traits (knowing#ending-traits), graded on this hinge: pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the firmest claim (fault), open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} plain cause, displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} one share (an unnamed member among other reasons).", name: "contrast-set-endings" },
            { anchor: "fault.md#fault", says: "Thing or circumstance → a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun in place of `blarl` (`zazozon vudurul thahur blerulal.`), no person to blame; after `thahul` a thing noun is self-defeating (`zazozon vudurul thahul blerulal.` claims a broken rule nobody could have kept) → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}.", name: "thing-or-circumstance" },
            { anchor: "fault.md#fault", says: "Cause is something a person did → the act goes in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`blarl` + clause), not the person; a name right after the hinge reads as a named event or place, not the person (`zazozon vudurul thahul blalazun.` = a storm called Alazun, say); fault belongs to the act (*did a wrong thing* ≠ *is bad*).", name: "cause-is-something" },
            { anchor: "fault.md#fault", says: "Fault is a claim → hedge it with MAY: right before the hinge it hedges only the link, the reason and any fault, and both events stay claimed (`zazozon vudurul thomam thahul blarl zalazun vezuyol.` = Azozon left, maybe through Alazun's fault for speaking); earlier it covers the whole claim (clause#which-covers-which), both events included (`thomam zazozon vudurul thahul blarl zalazun vezuyol.`).", name: "fault-is-claim" },
            { anchor: "because-and-iff.md#closed-hinges", says: "Exception: on the *because* hinge the endings grade the claim about the reason, so `thahul` keeps its fault reading, so *only because* stays `thebem thahum`." },
          ],
          // A name or a thing noun after `thahul` parses: what the noun means is not the parser's to tell (a person, a storm).
          accept: [
            { text: "zazozon vudurul thahul blarl zalazun vezuyol.", teach: true },
            { text: "zazozon vudurul thomam thahul blarl zalazun vezuyol.", teach: true },
            { text: "thomam zazozon vudurul thahul blarl zalazun vezuyol.", teach: true },
            { text: "zazozon vudurul thahul blalazun.", teach: true },
            { text: "zazozon vudurul thahul blerulal.", teach: true },
          ],
          differ: [
            ["zazozon vudurul thahul blarl zalazun vezuyol.", "zazozon vudurul thahum blarl zalazun vezuyol."],
            ["zazozon vudurul thahul blarl zalazun vezuyol.", "zazozon vudurul thahur blarl zalazun vezuyol."],
            // MAY right before the hinge hedges only the link; MAY earlier covers the whole claim.
            ["zazozon vudurul thomam thahul blarl zalazun vezuyol.", "thomam zazozon vudurul thahul blarl zalazun vezuyol."],
          ],
        },
        becauseShare: {
          cite: [
            { anchor: "fault.md#fault", quote: "The rain can be a noun there because there's no person in it to blame." },
          ],
          agentText: [
            { anchor: "fault.md#fault", says: "`thahur` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): one share among others (*partly because*)." },
            { anchor: "fault.md#fault", saidBy: "overlay.becauseFault.stance#thing-or-circumstance" },
          ],
          accept: [
            { text: "zazozon vudurul thahur blarl zalazun vezuyol.", teach: true },
            { text: "zazozon vudurul thahur blerulal.", teach: true },
          ],
          differ: [["zazozon vudurul thahur blarl zalazun vezuyol.", "zazozon vudurul thahum blarl zalazun vezuyol."]],
        },
      },
      choose: [
        { anchor: "fault.md#fault", name: "could-not-have", picks: [{ form: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}", when: "the person could not have done otherwise (slipped, never told the rule)" }] },
        { anchor: "fault.md#fault", name: "unsure-whether-there", picks: [], unsure: "`thahum`" },
      ],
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
  claimedPages: ["fault.md"],
  claims: [
    { cite: { anchor: "fault.md#fault", quote: "That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all." }, works: "zazozon vudurul thahul ….", fill: [{ group: "noun", as: "hosted", only: [{ said: "a thing noun", endings: ["concrete", "abstract"] }] }] },
    { cite: { anchor: "fault.md#fault", quote: "That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all." }, given: "zazozon vudurul … blerulal.", follows: "zazozon vudurul thahum blerulal.", fill: [{ roles: ["stance"], root: "ahu", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "fault.md#fault", quote: "That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all." }, given: "zazozon vudurul thahum blerulal.", notFollows: "zazozon vudurul … blerulal.", answer: "unknown", yesFrom: "zazozon vudurul … blerulal.", fill: [{ roles: ["stance"], root: "ahu", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "fault.md#fault", quote: "That is also why `thahul` with a thing noun contradicts itself: `zazozon vudurul thahul blerulal.` claims that the rain broke a rule nobody could have kept, which is no fault at all." }, untestable: "That the sentence contradicts itself: the parser takes every noun there, and the solver has no fact that rain could keep no rule, so it finds no clash." },
    { cite: { anchor: "review.md#beginner-pick-one", quote: "**`-l`** says the speaking broke a rule Alazun could have kept; **`-m`** is a plain cause, with no fault claimed." }, works: "zazozon vudurul … blarl zalazun vezuyol.", fill: [{ roles: ["stance"], root: "ahu", endings: ["concrete"], plural: false }, { roles: ["stance"], root: "ahu", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "review.md#beginner-pick-one", quote: "**`-l`** says the speaking broke a rule Alazun could have kept; **`-m`** is a plain cause, with no fault claimed." }, given: "zazozon vudurul … blarl zalazun vezuyol.", follows: "zazozon vudurul thahum blarl zalazun vezuyol.", fill: [{ roles: ["stance"], root: "ahu", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "review.md#beginner-pick-one", quote: "**`-l`** says the speaking broke a rule Alazun could have kept; **`-m`** is a plain cause, with no fault claimed." }, given: "zazozon vudurul … blarl zalazun vezuyol.", notFollows: "zazozon vudurul thahul blarl zalazun vezuyol.", answer: "unknown", yesFrom: "zazozon vudurul thahul blarl zalazun vezuyol.", fill: [{ roles: ["stance"], root: "ahu", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "review.md#beginner-pick-one", quote: "**`-l`** says the speaking broke a rule Alazun could have kept; **`-m`** is a plain cause, with no fault claimed." }, untestable: "That the fault is a broken rule, and one Alazun could have kept: the solver keeps the fault as one mark on the reason, and no question asks what it is made of." },
  ],
  summaries: {
    texts: [
      { anchor: "fault.md#fault", says: "Hindsight makes an outcome look avoidable → ask whether it was before `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, for your own acts too.", name: "hindsight-makes-outcome", kind: "noise", about: "remark", why: "advice on judging fault before choosing `-l`; no form is ruled out" },
      { anchor: "because-and-iff.md#choosing-a-hinge", says: "Plain words keep ordinary endings (`zahul` a wall, `zewum` reciprocity).", name: "plain-words-keep", kind: "noise", about: "lexicon", why: "a lexicon gloss of the roots as plain words; no hinge form is ruled out" },
    ],
    order: [
      { anchor: "fault.md#fault", order: ["overlay.becauseFault.stance#ending-on-because", "overlay.becauseFault.stance#plain-cause-no", "overlay.becauseFault.stance#fault-reason-broke", "overlay.becauseShare.stance", "overlay.becauseFault.stance#contrast-set-endings", "overlay.becauseFault.stance#thing-or-circumstance", "overlay.becauseFault.stance#cause-is-something", "choose overlay.clauseHinge.stance.fault#could-not-have", "noise#hindsight-makes-outcome", "choose overlay.clauseHinge.stance.fault#unsure-whether-there", "overlay.becauseFault.stance#fault-is-claim"] },
      { anchor: "because-and-iff.md#choosing-a-hinge", order: ["choose overlay.if.stance#choose-condition-hinge (src/grammar/causation/core.ts)", "overlay.if.stance#if-enough-not (src/grammar/causation/core.ts)", "overlay.because.stance#because-enough-claimed (src/grammar/dependents/hinges.ts)", "overlay.onlyIf.stance (src/grammar/causation/core.ts)", "hingeStack", "overlay.iff.stance (src/grammar/causation/core.ts)", "overlay.because.adjective#all-end-open", "overlay.because.adjective#is-one-hinge", "overlay.because.stance#contrast-sleep-not (src/grammar/dependents/hinges.ts)", "overlay.if.stance#several-conditions-join (src/grammar/causation/core.ts)", "noise#plain-words-keep", "overlay.because.stance#noun-after-condition (src/grammar/dependents/hinges.ts)", "overlay.because.stance#stance-word-or (src/grammar/dependents/hinges.ts)", "overlay.because.stance#fact-as-reason (src/grammar/dependents/hinges.ts)", "overlay.iffEnough.stance", "hostedJob (src/grammar/knowing/core.ts)"] },
      { anchor: "because-and-iff.md#unless-and-even-if", order: ["overlay.if.stance (src/grammar/causation/core.ts)", "overlay.although.stance#even-if-although (src/grammar/dependents/hinges.ts)", "overlay.although.stance#alone-although-obstacle (src/grammar/dependents/hinges.ts)"] },
      { anchor: "because-and-iff.md#closed-hinges", order: ["overlay.iffEnough.stance#hinge-takes-b", "overlay.iffEnough.stance#closed-hinge-keeps", "overlay.iffEnough.stance#b-is-enough", "overlay.whileOnly.adverb", "overlay.iffNeeded.stance", "overlay.soThatOnly.stance", "overlay.iffEnough.adjective", "overlay.iffEnough.stance#closing-if-if", "choose overlay.iffEnough.stance", "overlay.becauseFault.stance", "standInHost (src/grammar/dependents/stand-ins.ts)"] },
    ],
  },
} satisfies GrammarFile;
