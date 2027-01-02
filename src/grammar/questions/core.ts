// The rows of questions.md but its Polar particle H3 (the questions family): asking, fill-ask blanks and question tone; what the engines do today (filled in P2 of
// grammar-tables-predication-questions).
//
// The question type (`AskRecord.kind`, resolve.ts `resolveVisitor`) and the answer link (`fillAnswers`, resolve.ts) are
// read off the whole utterance and the one before it, which no position states (`turn` is not sited, and *right after
// the question* is a site between two sentences): their rows name the function. The three citation rejections run only
// after the grammar has failed (`enforceCitationSentences`, `enforceResult`, enforce.ts), so they stay predicates
// (run-state R3, Fields).
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/questions/core.ts",
  constructions: [
    // ---- Ask (`yel` / `yem`) ----
    // Every utterance gets a question type; one with no question act word gets `none` (`resolveVisitor`, resolve.ts),
    // which the reader skips (read.ts `readParse`).
    {
      id: "ask.none",
      shape: "predicate",
      predicate: "resolveVisitor",
      reads: { class: "structure", classKey: "ask:none", classNote: "Not a question" },
      status: "allowed",
      cite: [
        { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." },
        { anchor: "questions.md#embedded-whether", quote: "The whole sentence is still a statement, so don't write `yel` at its start." },
      ],
      agentText: [
        { anchor: "questions.md#question", says: "`yel` at the start of the turn + body = question; soft `yem` = the same question asked gently (wondering, not pressing)." },
        { anchor: "questions.md#question", saidBy: "sentence.leftEdge.Force (src/grammar/speech/turns.ts)" },
        { anchor: "questions.md#embedded-whether", says: "The whole sentence is a statement: no `yel` at its start.", name: "whole-sentence-is" },
        { anchor: "questions.md#embedded-whether", says: "The direct question puts `yel` at the start of the turn (`yel zalazun vowurol.`).", name: "direct-question-puts" },
      ],
      accept: [{ text: "zazozon vowurol.", teach: true }, "yal zazozon vowurol.", "yol vowurol.", { text: "zazozon vayebel derl zalazun vowurol.", teach: true }],
      reject: [],
      // A question under `derl` leaves the whole sentence a statement; `yel` at its start makes it a question.
      differ: [["zazozon vowurol.", "yel zazozon vowurol."], ["zazozon vayebel derl zalazun vowurol.", "yel zazozon vayebel derl zalazun vowurol."], ["zalazun vowurol.", "yel zalazun vowurol."]],
    },
    // A fill-ask (`AskRecord.kind` `fillAsk`, `resolveVisitor`): the blank may stand in any place its role has in a
    // statement, and first in the body is the place the page teaches, so the realizer writes it there, whichever role
    // it asks for and with a noun it is joined to (`bodyPieces`, src/realize/claim.ts). The key is a form of the force
    // family (speech/frames.ts).
    {
      id: "ask.fillAsk",
      idKey: "ask:fillAsk",
      shape: "predicate",
      predicate: "resolveVisitor",
      prefer: { preferSlot: "lead" },
      status: "allowed",
      cite: [
        { anchor: "questions.md#fill-ask", quote: "Put the blank first in the body, and the other words in their statement order after it." },
        { anchor: "questions.md#fill-all", quote: "The blanks usually come first, as one blank does." },
        { anchor: "questions.md#fill-all", quote: "A blank can also stay where its word sits in a statement, after a known word: `yel zazozon dar vayebel.` asks *What does Azozon see?*, as `yel dar zazozon vayebel.` does." },
        { anchor: "fill-ask-roles.md#fill-ask-arity", quote: "One item names the kind you ask within, and several items are the ones you ask among." },
        { anchor: "questions.md#question", quote: "When the body names every person and action, the reply you're asking for is *yes* or *no*." },
        { anchor: "questions.md#question", quote: "A question whose subject is `zal` *nobody*, or whose whole clause is `xal` *nothing happened*, still asks for *yes* or *no*. It doesn't ask *who*." },
        { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", quote: "**Compare with:** *who* / *which* still uses join `-r` ([fill-ask](/questions#fill-ask-r)). There the join is a blank for the listener to fill, and here it names the item and asks only for *yes* or *no*." },
      ],
      agentText: [
        { anchor: "questions.md#question", says: "Every person and action named → the reply expected is yes/no; a `zal` subject or a `xal` clause still asks yes/no, not *who*." },
        { anchor: "questions.md#fill-ask", says: "fill-ask = `yel` / `yem` + a join word in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in the role to fill (`zar`, `dar`, `bar`, `var`, `xar`); that word is the blank, glossed *wh*; the reply names what fills it.", name: "fill-ask-join" },
        { anchor: "questions.md#fill-ask", says: "Blank first in the body, together with a word it completes (`hewem blar`).", name: "blank-first-in" },
        { anchor: "questions.md#fill-ask", says: "Join vowel `a`{data-form=parser.JOIN_SERIES.and} = who/what, `u`{data-form=parser.JOIN_SERIES.not} = who/what else (`zur`, `vur`, `xur`).", name: "join-vowel-who" },
        { anchor: "questions.md#fill-ask", says: "Resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and role pointers point back; they are not blanks.", name: "resume-and-role" },
        { anchor: "questions.md#fill-all", saidBy: "reading.blankAnswer" },
        { anchor: "questions.md#fill-all", says: "Several members of one role (*who all?*) = `-x`{data-form=form.pluralMark.plural} after the blank (`yel zarx vowurol.`); the answer lists them with a join.", name: "several-members-of" },
        { anchor: "questions.md#fill-all", says: "A kind before the blank asks within that kind (`yel zeyel zarx vowurol.` = *Which people walk?*).", name: "kind-before-blank" },
        { anchor: "questions.md#fill-all", says: "Only one role unknown → `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only there, and the known thing is an ordinary `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word.", name: "only-one-role" },
        { anchor: "questions.md#fill-all", says: "A blank may also stay in its statement place, after a known word (`yel zazozon dar vayebel.` = `yel dar zazozon vayebel.`).", name: "blank-may-also" },
        { anchor: "fill-ask-roles.md#fill-ask-arity", says: "fill-ask blank = a join in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; its vowel says what you ask, and the number of items listed before it (0, 1, 2+) is the same count as on single-item / standalone joins.", name: "fill-ask-blank" },
        { anchor: "fill-ask-roles.md#fill-ask-arity", says: "`…ar`: 0 *who/what?*, 1 *what/which (unknown) X?*, 2+ *which of these?* `…er`: *anything?*, *any X?*, *any of these?* `…or`: *what's the priority?*, *which X is first?*, *which ranks highest?* `…ur`: *what else?*, *what else (besides X)?*, *what else?* / *other than these?* One item names the kind you ask within; several items are the ones you ask among.", name: "who-what-what" },
        { anchor: "fill-ask-roles.md#fill-ask-arity", says: "Contrast: `zazozon dodozel vayebel. yel dodozel dar.` (*Which dog?*), and the same with `der` (*Any dog?*), `dor` (*Which dog is first?*), `dur` (*What else besides the dog?*).", name: "contrast-which-dog" },
        { anchor: "fill-ask-roles.md#fill-ask-arity", says: "Nothing listed: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in the asked-about role = open *who* / *what*; bare `var` / `xar` = *what did they do?* / *what happened?*; bare `har` = *when?*", name: "nothing-listed-in" },
        { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", says: "*who* / *which* still uses join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (fill-ask): a blank to fill, not a yes/no check." },
      ],
      noTeaching: {
        "questions.md#question": "questions.md#question comes before the blank: it contrasts a question with no join `-r`, which asks yes or no, and the blank is taught in the next section.",
      },
      accept: [
        { text: "yel dar zazozon vayebel.", teach: true },
        { text: "yel bar zazozon vezuyol.", teach: true },
        { text: "yel zazozon dar vayebel.", teach: true },
        { text: "yel dodozel dar zazozon vayebel.", teach: true },
        "yel zazozon vezuyol bar.",
        "yel zazozon vayebel dodozel dar.",
        { text: "yel zar vowurol.", teach: true },
        "yem zar vowurol.",
        { text: "yel var zazozon.", teach: true },
        "yel xar.",
        { text: "yel hewem blar zazozon vowurol.", teach: true },
        "yel zazozon vowurol hewem blar.",
        { text: "yel zur vezuvel.", teach: true },
        "yel vur zazozon.",
        { text: "yel zarx vowurol.", teach: true },
        { text: "yel zeyel zarx vowurol.", teach: true },
        { text: "yel zar dodozel vayebel.", teach: true },
        { text: "yel dodozel dogozel dar zazozon vayebel.", teach: true },
        { text: "yel der zazozon vayebel.", teach: true },
        { text: "zazozon dodozel vayebel. yel dodozel dar.", teach: true },
        { text: "zazozon dodozel vayebel. yel dodozel der.", teach: true },
        { text: "zazozon dodozel vayebel. yel dodozel dor.", teach: true },
        { text: "zazozon dodozel vayebel. yel dodozel dur.", teach: true },
        { text: "zazozon dodozel dogozel dal vayebel. yel dodozel dogozel dor.", teach: true },
        { text: "yel har zazozon vowurol.", teach: true },
      ],
      reject: [],
      same: [["yel dar zazozon vayebel.", "yel zazozon dar vayebel."], ["yel bar zazozon vezuyol.", "yel zazozon vezuyol bar."], ["yel dodozel dar zazozon vayebel.", "yel zazozon vayebel dodozel dar."], ["yel hewem blar zazozon vowurol.", "yel zazozon vowurol hewem blar."], ["yel var zazozon.", "yel zazozon var."]],
      // A `zal` subject or an `xal` clause ends in `-l`, so it is no blank: the question still asks yes or no. The `u`
      // blank asks who or what else. A resume `-r` and a role pointer point back, so they are no blank either.
      differ: [
        ["yel dar zazozon vayebel.", "yel zazozon vayebel."],
        ["yel zal vowurol.", "yel zar vowurol."],
        ["yel zar vezuvel.", "yel zur vezuvel."],
        ["zazozon vowurol. yel zar veruvol.", "zazozon vowurol. yel zazozor veruvol."],
        ["zazozon dalazun vayebel. yel zar veruvol.", "zazozon dalazun vayebel. yel zwuzer veruvol."],
      ],
    },
    // The soft ending on any act word (`construction-trace.ts`: `-m` adds `force.soft` beside `force.<series>`). The four
    // `force.<series>` rows are speech/turns.ts's.
    {
      id: "force.soft",
      shape: "word",
      summary: "soft speech act (-m)",
      slots: [{ roles: ["act"], kind: "act", endings: ["abstract"] }],
      reads: { class: "frame:force", classKey: "edge:force" },
      solve: {
        fn: "hits",
        table: {
          row: 19,
          title: "A question over a hinge asks whether the conditional holds",
          keys: "`force` × `hinge` pair row",
          anchors: "`questions.md#question`, `causation.md#if`",
          program: "The question's reading gives its term `if(c(Q), o(Q))` with its claim switched off. *Yes* from a held `TA` with `fits(TQ, TA)`, *no* from a held `neg(TA)` with `fits(TA, TQ)`, read in TypeScript. A conditional reached only by chaining two stated ones answers *unknown*",
        },
      },
      noTruth: [
        { why: "A question over a link such as *if* asks whether the link holds. It claims neither the link nor the sentences it ties together.", line: 19 },
      ],
      status: "allowed",
      cite: [
        { anchor: "questions.md#question", quote: "Soft **`yem`** asks the same question more gently: wondering rather than pressing for an answer." },
      ],
      agentText: [
        { anchor: "questions.md#question", saidBy: "ask.none" },
      ],
      accept: ["yem zazozon vowurol.", "yam zazozon vowurol.", { text: "yem zalazun vezuvel.", teach: true }],
      reject: [],
      differ: [["yem zazozon vowurol.", "yel zazozon vowurol."]],
    },
    // A question word with no body (`addReadingConstructions`, construction-trace.ts, by `isAskingAct`, scope.ts), with any
    // ending, and optionally a second act word for how it sounds (more-turn-words.md#doubled-act, #stacked-acts).
    {
      id: "reading.bareQuestion",
      shape: "placement",
      summary: "yel. / yem. / yer. with no body: Huh? / Hm? / Just checking?",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "act", slot: { set: "parser.FORCE_CONSTRUCTIONS", root: "orExactlyOne", endings: ["concrete", "abstract", "resume"] }, min: 1, max: 1 },
          { name: "sound", slot: { set: "parser.FORCE_CONSTRUCTIONS" }, min: 0, max: 1 },
          { name: "body", rest: true, min: 0, max: 0 },
        ],
      },
      reads: { class: "frame:force", classKey: "reading:bareQuestion" },
      status: "allowed",
      cite: [
        { anchor: "questions.md#question", quote: "With no body at all, the question is about what was just said." },
        { anchor: "questions.md#question", quote: "`yel.` is *Huh?* or *What?*, and soft `yem.` is the gentler *Hm?*" },
        { anchor: "firm-soft.md#act-for-now", quote: "With no body, `yer.` asks about what was just said, as `yel.` does: *Just checking?* or *Wait, really?*" },
        { anchor: "more-turn-words.md#doubled-act", quote: "With no body, a doubled question word presses about what was just said, as a single one asks: `yel yel.` is *What?!*" },
        { anchor: "more-turn-words.md#stacked-acts", quote: "When its first word asks, a pair with no body asks about what was just said, and the second word still says how it sounds: `yel yul.` hopes for *no* (*Not really?*)." },
      ],
      agentText: [
        { anchor: "questions.md#question", says: "No body: `yel.` = *Huh?* about what was just said, `yem.` = *Hm?*" },
        { anchor: "more-turn-words.md#doubled-act", says: "No body: `yel yel.` = *What?!*, pressing about what was just said; a doubled statement, command or prohibition word needs its body." },
        { anchor: "more-turn-words.md#stacked-acts", says: "No body: a pair whose first word asks asks about what was just said (`yel yul.` = *Not really?*); a pair whose first word states, commands or forbids needs a body." },
      ],
      accept: [
        { text: "yel.", teach: true },
        { text: "yem.", teach: true },
        { text: "yer.", teach: true },
        { text: "yel yel.", teach: true },
        { text: "yel yul.", teach: true },
        "yem yel.",
      ],
      reject: [],
      differ: [["yel.", "yel zazozon vowurol."]],
    },

    // ---- Fill-ask: the reply ----
    // The reply right after a fill-ask question fills its blank (`fillAnswers`, resolve.ts): a one-noun citation after a
    // blank that asks for a noun (`zar`, `dar`, `bar`), or a sentence whose lettered words match the blanks. A reply opening with an act word other than a statement word, a
    // linker, or one after a goodbye fills nothing.
    {
      id: "link.answer",
      shape: "predicate",
      predicate: "fillAnswers",
      reads: { class: "link", classKey: "answer:answer", classNote: "A reply filling a blank" },
      solve: {
        fn: "filledAnswer",
        table: {
          row: 108,
          title: "The answer to a fill question claims the question's sentence with its blank filled",
          keys: "`answer:answer` (link) on a reply the reader gives as the question's sentence, or on a full sentence with no verb",
          anchors: "`questions.md#fill-ask`, `questions.md#fill-all`, `fill-ask-jobs.md#short-replies`",
          program: "No lines of its own: the answer's reading holds the whole claim, and the rows of a statement write it in the answerer's turn, with what its list, its *never* or its MAY says (`yel zar vowurol. zazozon.`: `owuro(z(azozo))`). It says nothing of anyone else. A number that answers *how many?* stands in the blank's place (`yel zodozelx grar vowurol. yal ragel.`: three dogs walk). An answer to *which ranks highest?* (`zor`) has no row, so its link is reported",
        },
      },
      truth: [
        { says: "yel zar {P}. {A:z}.", truth: { does: "P", who: "A" }, cite: { anchor: "questions.md#fill-ask", quote: "It answers the question right before it, and each word fills the blank that has its letter." } },
        { says: "yel zar {P}. {A:z} {B:z} zam.", truth: { all: [{ does: "P", who: "A" }, { does: "P", who: "B" }] }, cite: { anchor: "questions.md#fill-ask", quote: "It answers the question right before it, and each word fills the blank that has its letter." } },
        { says: "yel {K:z}x grar {P}. yal radol.", truth: { count: "X", of: "K", is: { exactly: 2 }, holds: { does: "P", who: "X" } }, cite: { anchor: "digitless-exponents.md#how-many", quote: "Answer with the number as a [citation](/word-endings#citation-forms) (`yal ragel.` *Three.*), with the counted noun (`yal ogozelx gragel.` *Three cats.*), or with a full sentence." } },
        { says: "yel {K:z}x grar {P}. yal {K:}x gradol.", truth: { count: "X", of: "K", is: { exactly: 2 }, holds: { does: "P", who: "X" } }, cite: { anchor: "digitless-exponents.md#how-many", quote: "Answer with the number as a [citation](/word-endings#citation-forms) (`yal ragel.` *Three.*), with the counted noun (`yal ogozelx gragel.` *Three cats.*), or with a full sentence." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "questions.md#fill-ask", quote: "Only the one right after the question fills the blank, whoever says it." },
        { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." },
        { anchor: "questions.md#fill-ask", quote: "The blank already gives the role, so the noun needs no letter." },
        { anchor: "questions.md#fill-ask", quote: "It asks for a noun too, so one noun can be a citation again: `yel bar zazozon vezuyol. alazun.`" },
        { anchor: "fill-ask-jobs.md#what-kind", quote: "It keeps its `g`: a [citation](questions.md#fill-ask) with no letter is a noun, so it answers only a blank that asks for a noun." },
        { anchor: "questions.md#fill-ask", quote: "That's a wish about what happens and makes no claim, so it fills nothing, and the blank is still open." },
        { anchor: "questions.md#fill-ask", quote: "A [goodbye](word-endings.md#greeting) ends the conversation, so no sentence after a goodbye fills a blank." },
        { anchor: "digitless-exponents.md#how-many", quote: "Answer with the number as a [citation](/word-endings#citation-forms) (`yal ragel.` *Three.*), with the counted noun (`yal ogozelx gragel.` *Three cats.*), or with a full sentence." },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#what-kind", says: "Reply = the adjective alone, keeping its letter; only a one-noun answer to a blank that asks for a noun may drop its letter." },
        { anchor: "questions.md#fill-ask", says: "One-noun reply to a blank that asks for a noun (`zar`, `dar`, `bar`) = citation: no role letter.", name: "one-noun-reply" },
        { anchor: "questions.md#fill-ask", says: "Only the sentence right after the question fills the blank, whoever says it; not a sentence after a goodbye, a reply opening with a sentence linker, or a name inside a quote.", name: "only-sentence-right" },
        { anchor: "questions.md#fill-ask", says: "A reply of more than one noun is a short reply and keeps the blank's letter; a `var` blank takes the verb alone.", name: "reply-of-more" },
        { anchor: "digitless-exponents.md#how-many", says: "`yel dogozelx grar zazozon vayebel.`; `yel el blror zalazun vehohel.`; `yel drer zazozon vayebel.` Answer: the number as a citation (`yal ragel.`), with the counted noun (`yal ogozelx gragel.`), or a full sentence." },
      ],
      noTeaching: {
        "digitless-exponents.md#how-many": "The section shows its answers only inline (`yal ragel.`), with no question before them in one example; a question and its reply stand together at questions.md#fill-ask.",
      },
      accept: ["yel zar vowurol. azozon.", { text: "yel zar vowurol. yal azozon.", teach: true }, "yel zar dar vayebel. zazozon dodozel.", { text: "yel zar vowurol. yul azozon.", teach: true }, { text: "yel bar zazozon vezuyol. alazun.", teach: true }, { text: "yel gar zodozel. gelazem.", teach: true }, { text: "yel var zazozon. vowurol.", teach: true }, "yel dogozelx grar zazozon vayebel. yal ogozelx gragel.", "yel dogozelx grar zazozon vayebel. yal ragel."],
      reject: [],
      // A citation answer reads as the lettered one (fill-ask-jobs.md#short-replies).
      same: [
        ["yel zar vowurol. azozon.", "yel zar vowurol. zazozon."],
        ["yel bar zazozon vezuyol. alazun.", "yel bar zazozon vezuyol. balazun."],
      ],
      // After an adjective blank a citation fills nothing.
      differ: [["yel gar zodozel. azozon.", "yel zar vowurol. azozon."]],
    },
    // A verbless reply that fills the question's blanks (`addReadingConstructions`, construction-trace.ts: a short reply
    // with a `sameRole` answer, or a one-noun citation that `link.answer` ties to a noun blank). *Right after the
    // question* has no position (run-state R3, Fields).
    {
      id: "reading.blankAnswer",
      shape: "placement",
      summary: "a verbless reply that fills the blank of the question before",
      reader: "A sentence with no `v-` verb right after a question with a blank (`z-wh`, `h-when`, …) answers it: its words fill the blank, and the rest of the question's clause carries over. `y-question | z-wh | v-walk . z-X` = *Who walks? X.* A lone noun with no role letter after a `z-wh`, `d-wh` or `b-wh` blank fills it the same way. Translate it as a short answer, without repeating the question's verb.",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "statement", slot: { set: "parser.FORCE_CONSTRUCTIONS", root: "and" }, min: 0, max: 1 },
          { name: "fillers", rest: true, min: 1 },
        ],
      },
      reads: { class: "structure", classKey: "reading:blankAnswer", classNote: "A verbless reply that fills the blank of the question before" },
      // The realizer writes a blank answer as the parts it said, the question's carried parts left out (replies.ts `saidPart`).
      prefer: { implied: "carried" },
      solve: {
        fn: "fill",
        table: {
          row: 46,
          title: "The fill job: each blank a variable, bound by `match()` against the solved atoms; `gar` from `isa`, *why* from `cause` (R4c-9 to R4c-13, D10)",
          keys: "`ask:fillAsk` (frame:force); a *because* hinge hosting `blar` (`overlay:clause_hinge:stance`)",
          anchors: "`questions.md#fill-ask`, `questions.md#fill-all`, `fill-ask-roles.md#fill-ask-arity`, `fill-ask-jobs.md#what-kind`, `fill-ask-jobs.md#why`",
          program: "No lines of its own: the question's claim stays off and only `fill` marks its blanks used (`TranslateOptions.blanks`). See [Jobs](#jobs)",
        },
      },
      noTruth: [
        { why: "A fill question asks the listener to name who or what fills its blank. It claims nothing, not even that something does.", line: 46 },
      ],
      status: "allowed",
      cite: [
        { anchor: "questions.md#fill-ask", quote: "A reply of more than one noun keeps its letters." },
        { anchor: "questions.md#fill-ask", quote: "It's a short reply: a sentence that only fills the blank." },
        { anchor: "questions.md#fill-all", quote: "It's a short reply, a sentence that only fills blanks, so each filler keeps its blank's letter, as [a reply of more than one noun](#fill-ask) does." },
        { anchor: "questions.md#fill-all", quote: "To ask *who sees what?*, put join `-r` in every role you want filled." },
        { anchor: "questions.md#fill-ask", quote: "A join `-r` in a reply is not a blank." },
        { anchor: "questions.md#fill-ask", quote: "As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*" },
        { anchor: "questions.md#fill-all", quote: "A blank can also stay where its word sits in a statement, after a known word: `yel zazozon dar vayebel.` asks *What does Azozon see?*, as `yel dar zazozon vayebel.` does." },
        { anchor: "questions.md#fill-all", quote: "To ask for several members of one role (*who all?*), put [`-x`](joins.md#unspecified-member-r-phrase) after the blank, and the answer lists them with a join." },
      ],
      agentText: [
        { anchor: "questions.md#fill-ask", says: "A join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in a reply is not a blank but *someone* / *something*, as in any statement (`yel zar vowurol. zar.` = *Who walks?* *Someone.*)." },
        { anchor: "questions.md#fill-all", says: "several roles asked at once = join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every role to fill, the blanks usually first (`yel zar dar vayebel.`); the answer is a short reply that fills all of them in the question's order, each filler keeping its blank's letter." },
        { anchor: "questions.md#fill-all", saidBy: "ask.fillAsk#several-members-of" },
      ],
      accept: [
        { text: "yel zar dar vayebel. zazozon dodozel.", teach: true },
        { text: "yel zar vowurol. zazozon zahelan zal.", teach: true },
        { text: "yel bar zazozon vezuyol. balazun bahelan bal.", teach: true },
        "yel zar vowurol. azozon.",
        { text: "yel bar zazozon vezuyol. alazun.", teach: true },
        { text: "yel zar vowurol. zar.", teach: true },
        "yel zazozon dar vayebel. dodozel.",
        { text: "yel zarx vowurol. zazozon zalazun zam.", teach: true },
      ],
      reject: [],
      same: [["yel zazozon dar vayebel.", "yel dar zazozon vayebel."]],
      // A join `-r` in the reply names no one; it is not the question again.
      differ: [["yel zar vowurol. zar.", "yel zar vowurol. yel zar vowurol."]],
    },

    // ---- Question tone (`?`) ----
    {
      id: "tone.mark.unsure",
      shape: "word",
      summary: "? unsure",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "questions.md#question-tone", quote: "The tone mark `?` shows the raised voice of a question in writing." },
        { anchor: "questions.md#question-tone", quote: "You never need it, because the act word `yel` or `yem` already makes the sentence a question." },
      ],
      agentText: [
        { anchor: "questions.md#question-tone", says: "tone mark `?` = the raised voice of a question, in writing.", name: "tone-mark-raised" },
        { anchor: "questions.md#question-tone", says: "Never required (`yel` / `yem` already makes the sentence a question); optional, and leaving it out gives the same question.", name: "never-required-already" },
      ],
      accept: [{ text: "yel ? zazozon vowurol.", teach: true }, { text: "yel ?zar vowurol.", teach: true }],
      reject: [],
    },
    // A mark attached to a word colors that word (`enforceTones`, enforce-word.ts). On a word whose reading is a link (a
    // polar word, a linker, an opening hook) the reader puts it on that link (`placeTones`, src/interpret/tones.ts). It
    // replaces a free-standing mark on that word (`enforceTones`).
    {
      id: "tone.scope.word",
      shape: "word",
      summary: "mark attached to a word",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "questions.md#question-tone", quote: "Here it comes before the words it applies to, and the sentence still ends in a period." },
        { anchor: "polar-inventory.md#answer-command", quote: "For a stronger stance, keep the word and put the [tone mark](tone-marks.md#showing-your-tone) `!!` in front of it." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "When a word inside a marked sentence or span has a mark attached to it, the attached mark overrides the outer one for that word." },
        { anchor: "polar-inventory.md#the-six-polar-words", quote: "For a stronger stance, keep the word and put the [tone mark](tone-marks.md#showing-your-tone) `!!` in front of it." },
        { anchor: "word-reach.md#reach-sizes", quote: "A tone mark reaches the one word it's written onto, so `?` on `dodozel` says you're unsure about just the dog." },
      ],
      agentText: [
        { anchor: "questions.md#question-tone", says: "Fill-ask: `?` on the front of each fill-ask word (`yel ?zar vowurol.`)." },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Two stacked act words → answer the first, the real act: `yol yel vowurol zawan. yael.` Stronger stance = tone mark `!!` on the same word (`!!yael`, `!!yuel`), or the same word twice." },
        { anchor: "tone-marks.md#showing-your-tone", says: "An attached mark overrides the sentence's or span's mark for that word (`! zazozon ?vowurol.`); to mix tones on one word, stack them there." },
        { anchor: "word-reach.md#reach-sizes", says: "**word**: the one word it is written on: a tone mark written onto a word (`zazozon ?dodozel vayebel.` = unsure about just the dog).", name: "word-one-word" },
        { anchor: "word-reach.md#reach-sizes", says: "Shared: a newer *onward* or *talk* word of the same kind ends the old one; two words of one kind on the same word → the one with the smaller reach applies to it (`! zazozon ?vowurol.` = only the walking sounds unsure).", name: "shared-newer-onward" },
      ],
      accept: [{ text: "yel ?zar vowurol.", teach: true }, "yel ?zazozon vowurol.", { text: "yom vowurol zawan. !!yael.", teach: true }, { text: "yom vowurol zawan. !!yuel.", teach: true }, "zazozon vowurol. yel ?!yaol.", { text: "! zazozon ?vowurol.", teach: true }],
      reject: [],
      // The attached mark replaces the outer one on its word, so the start `!` colors `zazozon` alone.
      same: [["! zazozon ?vowurol.", "!zazozon ?vowurol."]],
      differ: [["! zazozon ?vowurol.", "! zazozon ?!vowurol."]],
      reader: { says: [
        { anchor: "tone-marks.md#speech-manner", says: "A tone mark changes only your voice." },
      ] },
    },
    // A free-standing mark colors the words after it, up to the period or the next free-standing mark (`enforceTones`,
    // enforce-word.ts); a start mark that reaches the whole sentence is a whole-clause frame (scope.ts).
    {
      id: "tone.scope.rest",
      shape: "word",
      summary: "free-standing mark: rest of the sentence",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "questions.md#question-tone", quote: "Here it comes before the words it applies to, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "A free-standing mark at the start applies to the whole sentence, because every word comes after it:" },
      ],
      agentText: [
        { anchor: "questions.md#question-tone", says: "Yes/no question: free-standing `?` right after the `/y/` words, applying to the whole rest of the sentence (`yel ? zazozon vowurol.`)." },
        { anchor: "tone-marks.md#showing-your-tone", says: "Attached to a word → that word, any word, act words too (`?zazozon vowurol.`); attached to a span → the whole span, by the same reach as a word: the span is one box, so a mark before its bracket covers the box (before the bracket = your tone; inside = the quoted speaker's: `zazozon d[?azozon] vezuyol.`); free-standing + space → the words after it, up to the period or the next free-standing mark (`? zazozon vowurol.`)." },
      ],
      accept: [{ text: "yel ? zazozon vowurol.", teach: true }, "yem ? zazozon vowurol.", { text: "! zazozon % dodozel vayebel.", teach: true }],
      reject: [],
      // A later free-standing mark cuts the start mark short, so the start `!` colors `zazozon` alone.
      same: [["! zazozon % dodozel vayebel.", "!zazozon % dodozel vayebel."]],
    },

    // ---- reservations: citations (`enforceCitationSentences` and `enforceResult`, enforce.ts) ----
    {
      id: "citationInClause",
      shape: "predicate",
      rejection: "citationInClause",
      predicate: "enforceCitationSentences",
      status: "closed",
      decision: "D-65",
      advice: "A word with no role letter stands only as a sentence of its own: give it its role letter in a clause (`zazozon vowurol zazozol.`) or write it alone (`azozon.`).",
      message: "a word with no role letter fills no slot, so it is never part of a clause; it stands only as a sentence of its own (`azozon.`)",
      cite: [
        { anchor: "questions.md#fill-ask", quote: "A full-sentence answer uses ordinary role letters." },
        { anchor: "word-endings.md#citation-forms", quote: "A citation has no first letter, and in a sentence you add one for the word’s role." },
      ],
      agentText: [
        { anchor: "word-endings.md#citation-forms", says: "In a sentence, a first letter for the word's role is added." },
      ],
      accept: [{ text: "azozon.", teach: true }, "alon golowon.", { text: "yal azozon.", teach: true }, { text: "yel azozon.", teach: true }, { text: "yul azozon.", teach: true }, { text: "yalazun azozon.", teach: true }],
      reject: ["zazozon vowurol azozol."],
    },
    {
      id: "citationFragmentOnePhrase",
      shape: "predicate",
      rejection: "citationFragmentOnePhrase",
      predicate: "enforceCitationSentences",
      status: "closed",
      decision: "D-65",
      advice: "A bare answer is one noun phrase; for more, keep the letters (`zazozon zahelan zal.`).",
      message: "a bare answer or fragment is one noun phrase (`azozon.`, `alon golowon.`); for more, keep the letters (`zazozon zahelan zal.`)",
      cite: [
        { anchor: "questions.md#fill-ask", quote: "A reply of more than one noun keeps its letters." },
        { anchor: "questions.md#fill-ask", quote: "Without the letters, two bare words could be a list, a name, or two separate answers." },
      ],
      agentText: [
        { anchor: "questions.md#fill-ask", saidBy: "link.answer#reply-of-more" },
      ],
      accept: [{ text: "azozon.", teach: true }, "alon golowon.", { text: "yel zar vowurol. zazozon zahelan zal.", teach: true }],
      reject: ["azozon ewem ahelan.", "azozon ahelan al.", "azozon odozel."],
    },
    // A turn of one citation opens with `yal`, `yel`, `yul` (and their soft and for-now forms) or a call; not `yol`.
    {
      id: "citationTurn",
      shape: "predicate",
      rejection: "citationTurn",
      predicate: "enforceResult",
      status: "open",
      note: "A request needs one action, and a bare noun does not name it.",
      advice: "Give a command a verb (`yol vowurol.`), or answer with `yal azozon.`.",
      message: "a turn of one citation opens with a statement word (`yal azozon.`), a question word (`yel azozon.`, *Azozon?*) or a prohibition word (`yul azozon.`, *not Azozon!*); a command word needs a verb, since a bare noun does not name the action (`yol vowurol.`)",
      cite: [
        { anchor: "questions.md#fill-ask", quote: "The command word `yol` doesn't open a turn of one citation." },
        { anchor: "questions.md#fill-ask", quote: "A call can open the turn too, with no act word after it: `yalazun azozon.` is a reply addressed to Alazun, read like `yalazun yal azozon.`" },
      ],
      agentText: [
        { anchor: "questions.md#fill-ask", says: "As its own turn after the question it opens with `yal` (answer), `yam` / `yar` (hedged answer), `yel` / `yem` (a guess to confirm, blank stays open; after any other sentence it checks a word heard), `yul` (one reading, *don't let it be this one* for whatever is at hand: after a fill-ask it rules that one out and fills nothing; anywhere else it bans the thing), or a call with no act word (`yalazun azozon.` reads like `yalazun yal azozon.`).", name: "as-its-own" },
        { anchor: "questions.md#fill-ask", says: "`yol` + one citation is not a turn.", name: "one-citation-is" },
      ],
      accept: [{ text: "yal azozon.", teach: true }, { text: "yel azozon.", teach: true }, { text: "yul azozon.", teach: true }, { text: "yalazun azozon.", teach: true }, "yol vowurol.", { text: "yel zar vowurol. yam azozon.", teach: true }, "yar azozon.", "yem azozon."],
      reject: ["yol azozon."],
    },
  ],
  prose: {
    judged: ["questions.md"],
    noise: [
      { anchor: "questions.md#questions", quote: "You can ask for *yes* or *no*, or you can leave a blank for *who* / *what* (a fill-ask).", why: "*no* names an answer; an overview of the page" },
      { anchor: "questions.md#questions", quote: "After a *yes* / *no* question, you can answer with a short *yes* / *no* / *sure* word (a polar particle).", why: "*no* names an answer; an overview of the page" },
      { anchor: "questions.md#question", quote: "When the body names every person and action, the reply you're asking for is *yes* or *no*.", why: "what reply a question expects; *no* names an answer and no form is ruled out" },
      { anchor: "questions.md#question", quote: "A question whose subject is `zal` *nobody*, or whose whole clause is `xal` *nothing happened*, still asks for *yes* or *no*.", why: "`zal` and `xal` end in `-l`, so they are no blank (the blank is join `-r`, `ask:fillAsk`); `yel zal vowurol.` parses as `z-none`; no form is ruled out" },
      { anchor: "questions.md#fill-ask", quote: "Sometimes you don't want *yes* or *no*: you want the other person to name someone or something (*who?*, *what?*, *do what?*, *what happened?*).", why: "*no* names an answer; an introduction" },
      { anchor: "questions.md#fill-ask", quote: "Compare `yel zazozon vowurol.` in the section above, which names the walker and asks for *yes* or *no*.", why: "*no* names an answer; a contrast of readings" },
      { anchor: "questions.md#fill-ask", quote: "Every blank so far has the join vowel `a` and asks *who* or *what*.", why: "a summary of the examples above; no form is ruled out" },
      { anchor: "questions.md#fill-ask", quote: "**Compare with:** a blank isn't the only word that ends in `-r`.", why: "a contrast of resume `-r` with the blank; no form is ruled out" },
      { anchor: "questions.md#fill-ask", quote: "Pointing back at someone already named uses resume `-r` on a whole stem or a role pointer ([pronouns](pronouns.md)), and a fill-ask uses only the join `-r`.", why: "tells the blank from a resume or a pointer by spelling; their rows are pronouns.md's and no form is ruled out here" },
      { anchor: "questions.md#fill-ask", quote: "A join word has no stem, only its role letter, its join vowel or vowels, and its ending: `zar` is `z`, `a`, `r`.", why: "how a join word is spelled (joins.md's rows); no form is ruled out here" },
      { anchor: "questions.md#fill-all", quote: "To ask only about people, put the kind before the blank: `yel zeyel zarx vowurol.` is *Which people walk?*", why: "*only* is about the meaning (people, not things); no form is ruled out" },
      { anchor: "questions.md#fill-all", quote: "If only one role is unknown, put join `-r` only there.", why: "one blank asks about one role; the known word is an ordinary `-l` / `-m` word and no form is ruled out" },
      { anchor: "questions.md#embedded-whether", quote: "English *whether* reports a yes/no question inside a statement (*Azozon sees whether Alazun walks*).", why: "*no* names an answer; English grammar" },
      { anchor: "questions.md#embedded-whether", quote: "After `derl`, the same two words follow with no `yel`.", why: "a reported question with no act word inside the clause; the rule is `turnMidSentence` (speech's) and no form is ruled out here" },
      { anchor: "questions.md#beginner-english-to-ageben", quote: "The call opens the reply turn; no act word follows it.", why: "the reading of a practice answer (`citationTurn` accepts `yalazun azozon.`); no form is ruled out" },
      { anchor: "questions.md#beginner-pick-one", quote: "*Does Alazun misstate things? No.* `yel zalazun venumul. yuol.` or `yel zalazun venumul. yaol.`", why: "a practice gloss" },
      { anchor: "questions.md#beginner-pick-one", quote: "y-question | z-Alazun | v-misstate . y-no", why: "a practice gloss" },
    ],
    pending: [],
  },
  claimedPages: ["questions.md"],
  claims: [
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, works: "… zazozon vowurol.", fill: [{ set: "closed.turn", root: "question", roles: ["act"], endings: ["concrete"] }] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, refused: "zazozon … vowurol.", by: "turnMidSentence", fill: [{ set: "closed.turn", root: "question", roles: ["act"], endings: ["concrete"] }] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, refused: "zazozon vowurol ….", by: "turnMidSentence", fill: [{ set: "closed.turn", root: "question", roles: ["act"], endings: ["concrete"] }] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "… vowurol.", soWorksIn: "yel … vowurol.", fill: [{ group: "word", as: "subject" }], firstLeavesOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon ….", soWorksIn: "yel zazozon ….", fill: [{ group: "word", as: "verb" }, { group: "word", as: "adjective" }], firstLeavesOut: ["numberResumeUnbound", "resumeSenseName", "asOfIntroduceBound", "asOfResumeUnbound", "unpickedStandIn", "missingLandmark"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon vowurol ….", soWorksIn: "yel zazozon vowurol ….", fill: [{ group: "word", as: "object" }, { group: "word", as: "extraNoun" }, { group: "word", as: "adverb" }, { group: "word", as: "stance" }], firstLeavesOut: ["numberResumeUnbound", "tagUnbound", "bareRestrictor", "resumeSenseName", "stackedJoinResume", "topicUnbound", "asOfIntroduceBound", "asOfResumeUnbound", "missingLandmark"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon … gelazem.", soWorksIn: "yel zazozon … gelazem.", fill: [{ group: "word", as: "nextDescriber" }], firstLeavesOut: ["degreeNumber", "bareRestrictor", "wJoinRelation", "degreePlaceShape", "asOfIntroduceBound", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "likenessIntroduceModel", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon vowurol … zalazun veruvol.", soWorksIn: "yel zazozon vowurol … zalazun veruvol.", fill: [{ group: "joinWord", as: "joiner" }], firstLeavesOut: ["clauseJoinSeries"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon vowurol. … zalazun veruvol.", soWorksIn: "zazozon vowurol. yel … zalazun veruvol.", fill: [{ group: "word", as: "joiner" }], firstLeavesOut: ["numberResumeUnbound", "clauseJoinSeries", "choiceJoinOpens", "resumeSenseName"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon el … vowurol.", soWorksIn: "yel zazozon el … vowurol.", fill: [{ group: "word", as: "hosted" }], firstLeavesOut: ["numberResumeUnbound", "tagUnbound", "hookStandIn", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon … dodozel vayebel.", soWorksIn: "yel zazozon … dodozel vayebel.", fill: [{ group: "word", as: "beforeNoun" }], firstLeavesOut: ["missingLandmark", "asOfIntroduceBound", "asOfResumeUnbound", "unpickedStandIn", "resumeSenseName"] },
    { cite: { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." }, worksIn: "zazozon … blohahal vowurol.", soWorksIn: "yel zazozon … blohahal vowurol.", fill: [{ group: "hook" }], firstLeavesOut: ["hookResumeNoun"] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, works: "yel zar vowurol. ….", fill: [{ group: "citation" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, works: "yel dar zazozon vayebel. ….", fill: [{ group: "citation" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, works: "yel bar zazozon vezuyol. ….", fill: [{ group: "citation" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, works: "yel zar vowurol. azozon ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, works: "yel zar vowurol. azozon … gelazem.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, given: "yel zar …. azozon.", follows: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, given: "yel dar … vayebel. alazun.", follows: "… dalazun vayebel.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, given: "yel zar vowurol. odozel ….", follows: "zodozel … vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "If the blank asks for a noun, as `zar` and `dar` do, and the reply is one noun, not a full sentence, write it as a [citation](word-endings.md#citation-forms): the root and its ending with no role letter, along with any adjectives that describe it." }, given: "yel zar vowurol. ….", follows: "z… vowurol.", fill: [{ group: "citation" }], leftOut: ["topicOfTopic", "genericPlural", "topicUnbound"], unanswered: [{ endings: ["resume", "standInLocked", "standInOpen"], why: "a resume picks out one that an earlier sentence named, and none has" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, works: "zazozon …. yel alazun.", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, works: "zazozon …. yem alazun.", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, works: "zazozon vowurol. yel ….", fill: [{ group: "citation" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, works: "zazozon vowurol. yem ….", fill: [{ group: "citation" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, works: "zodozel gelazem. yel ….", fill: [{ group: "citation" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, works: "yol vowurol. yel ….", fill: [{ group: "citation" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, works: "yel zazozon vowurol. yel ….", fill: [{ group: "citation" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "questions.md#fill-ask", quote: "After any other sentence, it repeats a word you heard to check it: *did you say Alazun?* Soft `yem` asks it more gently." }, untestable: "That it checks the word you heard: a question states nothing the solver could answer from." },
    { cite: { anchor: "questions.md#fill-ask", quote: "A call can open the turn too, with no act word after it: `yalazun azozon.` is a reply addressed to Alazun, read like `yalazun yal azozon.`" }, worksIn: "yel zar vowurol. … yal azozon.", soWorksIn: "yel zar vowurol. … azozon.", fill: [{ group: "contentWord", as: "act" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "A call can open the turn too, with no act word after it: `yalazun azozon.` is a reply addressed to Alazun, read like `yalazun yal azozon.`" }, worksIn: "yalazun yal ….", soWorksIn: "yalazun ….", fill: [{ group: "citation" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "A call can open the turn too, with no act word after it: `yalazun azozon.` is a reply addressed to Alazun, read like `yalazun yal azozon.`" }, untestable: "That the reply is addressed to Alazun: who a sentence is said to, no tool checks." },
    { cite: { anchor: "questions.md#fill-ask", quote: "A `/b/` blank takes a reply on `/b/` the same way." }, works: "yel bar zazozon vezuyol. ….", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "A `/b/` blank takes a reply on `/b/` the same way." }, works: "yel bar zazozon vezuyol. … bal.", fill: [[{ group: "noun", as: "extraNoun" }, { group: "noun", as: "extraNoun" }]] },
    { cite: { anchor: "questions.md#fill-ask", quote: "As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*" }, works: "yel zar vowurol. ….", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["subject"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*" }, given: "yel zazozon vowurol. ….", follows: "zar vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["subject"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*" }, given: "… vowurol.", follows: "zar vowurol.", fill: [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*" }, given: "… vowurol.", notFollows: "zazozon vowurol.", answer: "unknown", yesFrom: "zazozon vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["subject"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*" }, given: "yel zar …. zar.", follows: "zar ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#fill-ask", quote: "As in any statement, it stands for one you aren't naming, so in `yel zar vowurol. zar.` the reply is *Someone.*" }, given: "yel zar …. zar.", notFollows: "zazozon ….", answer: "unknown", yesFrom: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#question-tone", quote: "You never need it, because the act word `yel` or `yem` already makes the sentence a question." }, worksIn: "yel ? zazozon ….", soWorksIn: "yel zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#question-tone", quote: "You never need it, because the act word `yel` or `yem` already makes the sentence a question." }, worksIn: "yem ? zazozon ….", soWorksIn: "yem zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#question-tone", quote: "You never need it, because the act word `yel` or `yem` already makes the sentence a question." }, worksIn: "yel ?zar ….", soWorksIn: "yel zar ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#question-tone", quote: "You never need it, because the act word `yel` or `yem` already makes the sentence a question." }, worksIn: "yem ?zar ….", soWorksIn: "yem zar ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "questions.md#question-tone", quote: "You never need it, because the act word `yel` or `yem` already makes the sentence a question." }, untestable: "That the sentence is a question with no `?`: a question states nothing the solver could answer from." },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask *who sees what?*, put join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every role you want filled." }, works: "yel … vayebel.", fill: [[{ group: "joinWord", as: "subject", only: [{ said: "join `-r`", endings: ["resume"] }] }, { group: "joinWord", as: "object", only: [{ said: "join `-r`", endings: ["resume"] }] }], [{ group: "joinWord", as: "subject", only: [{ said: "join `-r`", endings: ["resume"] }] }, { group: "joinWord", as: "extraNoun", only: [{ said: "join `-r`", endings: ["resume"] }] }]] },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask *who sees what?*, put join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every role you want filled." }, works: "yel … zazozon dodozel.", fill: [{ group: "joinWord", as: "verb", only: [{ said: "join `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask *who sees what?*, put join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every role you want filled." }, works: "yel zar dar … vayebel.", fill: [{ group: "joinWord", as: "extraNoun", only: [{ said: "join `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask *who sees what?*, put join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every role you want filled." }, untestable: "That each `-r` word asks who or what fills its role: a question states nothing the solver could answer from." },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask for several members of one role (*who all?*), put [`-x`{data-form=form.pluralMark.plural}](joins.md#unspecified-member-r-phrase) after the blank, and the answer lists them with a join." }, works: "yel …x vowurol.", fill: [{ group: "joinWord", as: "subject", only: [{ said: "the blank", endings: ["resume"] }] }] },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask for several members of one role (*who all?*), put [`-x`{data-form=form.pluralMark.plural}](joins.md#unspecified-member-r-phrase) after the blank, and the answer lists them with a join." }, works: "yel …x zazozon vayebel.", fill: [{ group: "joinWord", as: "object", only: [{ said: "the blank", endings: ["resume"] }] }, { group: "joinWord", as: "extraNoun", only: [{ said: "the blank", endings: ["resume"] }] }] },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask for several members of one role (*who all?*), put [`-x`{data-form=form.pluralMark.plural}](joins.md#unspecified-member-r-phrase) after the blank, and the answer lists them with a join." }, works: "yel zarx vowurol. zazozon zalazun ….", fill: [{ group: "joinWord", as: "subject" }] },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask for several members of one role (*who all?*), put [`-x`{data-form=form.pluralMark.plural}](joins.md#unspecified-member-r-phrase) after the blank, and the answer lists them with a join." }, refused: "yel zarx vowurol. zazozon ….", by: "joinlessRun", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "questions.md#fill-all", quote: "To ask for several members of one role (*who all?*), put [`-x`{data-form=form.pluralMark.plural}](joins.md#unspecified-member-r-phrase) after the blank, and the answer lists them with a join." }, untestable: "That `-x` asks for several: a question states nothing the solver could answer from." },
  ],
  summaries: {
    texts: [],
    order: [
      { anchor: "questions.md#question", order: ["ask.none", "sentence.leftEdge.Force (src/grammar/speech/turns.ts)", "ask.fillAsk", "finalPeriod (src/grammar/speech/turns.ts)", "reading.bareQuestion"] },
      { anchor: "questions.md#fill-ask", order: ["ask.fillAsk#fill-ask-join", "ask.fillAsk#blank-first-in", "link.answer#one-noun-reply", "reading.blankAnswer", "citationTurn#as-its-own", "citationTurn#one-citation-is", "link.answer#only-sentence-right", "link.answer#reply-of-more", "ask.fillAsk#join-vowel-who", "ask.fillAsk#resume-and-role"] },
      { anchor: "questions.md#question-tone", order: ["tone.mark.unsure#tone-mark-raised", "tone.mark.unsure#never-required-already", "tone.scope.rest", "tone.scope.word", "sentenceEndMark (src/grammar/speech/tone.ts)"] },
      { anchor: "questions.md#fill-all", order: ["reading.blankAnswer", "ask.fillAsk#several-members-of", "ask.fillAsk#kind-before-blank", "ask.fillAsk#only-one-role", "ask.fillAsk#blank-may-also"] },
      { anchor: "questions.md#polar-particle", order: ["token.polar#polar-particle-two (src/grammar/questions/polar.ts)", "sentence.leftEdge.Polar (src/grammar/questions/polar.ts)", "polar.starter (src/grammar/questions/polar.ts)", "polar.doubled (src/grammar/questions/polar.ts)", "token.polar#as-its-own (src/grammar/questions/polar.ts)", "reading.checkBack (src/grammar/questions/polar.ts)"] },
      { anchor: "questions.md#embedded-whether", order: ["standIn.whether.blank (src/grammar/fill-ask.ts)", "ask.none#whole-sentence-is", "ask.none#direct-question-puts"] },
    ],
  },
};
