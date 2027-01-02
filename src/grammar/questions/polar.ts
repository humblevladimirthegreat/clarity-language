// The rows of questions.md's Polar particle H3 and of polar-inventory.md (the questions family): the polar words, their
// order and the check-backs; what the engines do today (filled in P3 of grammar-tables-predication-questions).
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/questions/polar.ts",
  constructions: [
    // ---- the polar word on the left edge (clause-rules.ts `leftEdgeRule`, its `Polar` alternative; classes.ts reads it
    // `edge:polar`). A check-back (`yel yaol.`) is the second rule, `leftEdgeTag`, traced `reading.checkBack` below. ----
    {
      id: "sentence.leftEdge.Polar",
      shape: "placement",
      summary: "polar particle turn",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "calls", slot: { roles: ["act"], endings: ["named"] }, min: 0 },
          { name: "polar", slot: { set: "parser.POLAR_CONSTRUCTIONS" }, min: 1, max: 2 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      reads: { class: "link", classKey: "edge:polar", classNote: "Replies to the yes / no question before it; a body after it is the answer" },
      // The realizer writes the polar word after the act words and before the body (link-polar.ts `POLAR_LINKS`).
      prefer: { preferSlot: "polar" },
      status: "allowed",
      cite: [
        { anchor: "questions.md#polar-particle", quote: "That answer is a **polar particle**." },
        { anchor: "questions.md#polar-particle", quote: "It can stand alone as a whole turn, or it can sit at the start of a turn before a sentence body." },
        { anchor: "questions.md#polar-particle", quote: "When a sentence body follows *yes*, write `yaol` then the body." },
        { anchor: "questions.md#polar-particle", quote: "A turn can have two polar words, side by side, and no more." },
        { anchor: "polar-inventory.md#polar-pairs", quote: "Two polar words can stand side by side, with nothing between them, as [two act words](more-turn-words.md#stacked-acts) can." },
        { anchor: "polar-inventory.md#the-six-polar-words", quote: "A polar word can stand alone (`yaol`), sit before a body (`yaol zazozon vowurol`), or come as a confirming check-back in the next turn after `.`." },
        { anchor: "polar-inventory.md#confirming-a-negative", quote: "Restate the body after the polar word to make the answer unmistakable:" },
      ],
      agentText: [
        { anchor: "questions.md#polar-particle", says: "Stands alone as a whole turn, or opens a turn before a sentence body (then no `yal` as well: `yaol zazozon vowurol`)." },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Placement: alone (`yaol`), before a body (`yaol zazozon vowurol`), or as a check-back in the next turn; after polar word + body continue with `/x/`; another polar word after the body only in a new turn." },
        { anchor: "polar-inventory.md#confirming-a-negative", says: "Contrast: `yel zazozon veruvol vul. yaol.` vs `yel zazozon veruvol vul. yuol.` Restate the body after the polar word to make the answer unmistakable (`yel zazozon veruvol vul. yaol veruvol vul.`)." },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "*not* inside the clause = `zul` / `vul`.", name: "not-inside-clause" },
      ],
      accept: [{ text: "zazozon vowurol. yaol.", teach: true }, { text: "yel zazozon vowurol. yaol zazozon vowurol.", teach: true }, { text: "yel zazozon vowurol. yaol zazozon vowurol.", teach: true }, "zahelan veruvol. yalazun yaol zazozon vowurol.", { text: "yel zazozon vowurol. yaol yuol.", teach: true }, "zazozon vowurol. yel yaol yuol.", { text: "yom vowurol zawan. yuel yuel.", teach: true }, { text: "yel zazozon veruvol vul. yaol veruvol vul.", teach: true }],
      reject: [],
      reader: { says: [
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Thinking aloud: `yuol` a correction, `yael` the next step, `yaol` a point you settle.", name: "thinking-aloud-correction" },
      ] },
    },
    // ---- the check-back: an act word and a polar word with no body (`addReadingConstructions`, construction-trace.ts).
    // Any act word opens one, and it reads as that act applied to the polar answer: the act word is an `edge:force`
    // frame (never `reading:bareQuestion`, which has no polar word) and the polar word an `edge:polar` link to the
    // sentence before. The solver takes each as its own row does: `yal yaol.` is a statement whose verdict is row 34's,
    // and `yel`, `yem`, `yol` and `yul` stay left, as row 52 says of every question and command. ----
    {
      id: "reading.checkBack",
      shape: "placement",
      summary: "check-back: an act word and a polar word as a turn of their own; yel / yem ask for that answer, yal states it, yol orders it, yul forbids it",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "calls", slot: { roles: ["act"], endings: ["named"] }, min: 0 },
          { name: "act", slot: { kind: "act" }, min: 1, max: 2 },
          { name: "polar", slot: { set: "parser.POLAR_CONSTRUCTIONS" }, min: 1, max: 2 },
          { name: "body", rest: true, min: 0, max: 0 },
        ],
      },
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        // Beginner teaches the check-back with `yel` and `yem`, so the construction is homed there.
        { anchor: "questions.md#polar-particle", quote: "To ask the listener to confirm instead (*…, right?*), put the question word `yel` before it: `yel yaol`." },
        { anchor: "questions.md#polar-particle", quote: "A short question like this after a statement is a **check-back**." },
        { anchor: "polar-inventory.md#check-backs", quote: "Every polar word works as a check-back the same way: finish your sentence with its period, then write `yel` and the polar word as a turn of their own." },
        { anchor: "polar-inventory.md#check-backs", quote: "Any [act word](speech-moves.md#speech-act-beginner) can open a check-back, and it does its usual act to the answer the polar word names." },
        { anchor: "polar-inventory.md#check-backs", quote: "With `yel` or `yem` you ask the listener for that answer, with `yal` you state it yourself, with `yol` you order the listener to give it, and with `yul` you forbid them to give it." },
        { anchor: "polar-inventory.md#check-backs", quote: "It is stronger than `yaol` alone, which backs the statement up." },
      ],
      agentText: [
        { anchor: "questions.md#polar-particle", says: "Check-back: `yel yaol` after a statement = *…, right?*; soft `yem yaol` = *…, isn't it?* `yul` forbids (*don't*); *not X* inside the clause is the join `zul` / `vul`; neither is a polar word." },
        { anchor: "polar-inventory.md#check-backs", says: "check-back = an act word (most often `yel`) + a polar word as a turn of its own, after your sentence and its period; with `yel` it asks the listener for that answer, so name the answer you want to make easy to give.", name: "check-back-act" },
        { anchor: "polar-inventory.md#check-backs", says: "After a claim: `yel yaol` *…, right?* (leans toward agreement), `yel yuol` *…, or am I wrong?* (invites a correction), `yel yaor` *…, can we go with that for now?* After a request or a suggestion: `yel yael` *…, okay?* / *…, deal?*, `yel yuel` *…, or would you rather not?* After a question: `yel yoem` *…, or would you rather not say?* Soft `yem` asks more gently (`yom vowurol zayan. yem yael.` *…, if that's okay?*); the other polar words and endings make check-backs the same way.", name: "after-claim-right" },
        { anchor: "polar-inventory.md#check-backs", says: "After two stacked act words the check-back asks about the first, the real act: `yol yem vowurol zawan. yel yael.` is an order; `yom vowurol zawan. yel yael.` is a real request the listener may turn down.", name: "after-two-stacked" },
        { anchor: "polar-inventory.md#check-backs", says: "Polar word alone (`yael`) = the answer itself; `yel` first = asks for that answer.", name: "polar-word-alone" },
        { anchor: "polar-inventory.md#check-backs", says: "Any act word opens a check-back and does its usual act to the answer the polar word names: `yel` / `yem` ask for it; `yal` states it yourself (`zazozon vowurol. yal yaol.` *surely that's true*, stronger than `yaol` alone, which backs your statement up); `yol` orders the listener to give it (`yom vowurol zayan. yol yael.` *say yes!*); `yul` forbids them to give it (`yom vowurol zayan. yul yuel.` *don't say no*).", name: "any-act-word" },
      ],
      accept: [{ text: "zazozon vowurol. yel yaol.", teach: true }, "zazozon vowurol. yem yaol.", { text: "zazozon vowurol. yal yaol.", teach: true }, { text: "yom vowurol zayan. yol yael.", teach: true }, { text: "yom vowurol zayan. yul yuel.", teach: true }, { text: "zazozon vowurol. yel yaol yuol.", teach: true }, { text: "zazozon vowurol. yel yuol.", teach: true }, { text: "zazozon vowurol. yel yaor.", teach: true }, { text: "yom vowurol zayan. yel yael.", teach: true }, { text: "yom vowurol zawan. yel yuel.", teach: true }, { text: "yel zalazun vezuvel. yel yoem.", teach: true }, { text: "yom vowurol zayan. yem yael.", teach: true }, { text: "yol yem vowurol zawan. yel yael.", teach: true }],
      reject: [],
      // `yal yaol.` and a bare `yaol.` are no `same` pair (the page calls the first stronger), and no `differ` pair
      // either: equal readings leave out a written `yal` (interpreter.md, equal readings).
      differ: [
        ["zazozon vowurol. yal yaol.", "zazozon vowurol. yel yaol."],
        ["yom vowurol zayan. yol yael.", "yom vowurol zayan. yel yael."],
        ["yom vowurol zayan. yul yuel.", "yom vowurol zayan. yol yuel."],
      ],
    },
    // ---- two polar words (D-31 as amended): the same word twice insists; in two different ones the first is the answer
    // and the second qualifies it, as stacked act words read. Each is a `token.polar` link; `talkOf` (translate-links.ts)
    // takes the verdict from the first only, and the turn's implied act follows the first word's ending. ----
    {
      id: "polar.doubled",
      idKey: "edge:polar",
      shape: "word",
      summary: "the same polar word twice, insisting",
      slots: [{ set: "parser.POLAR_CONSTRUCTIONS" }],
      status: "allowed",
      cite: [
        { anchor: "questions.md#polar-particle", quote: "Say the same word twice to insist, as English says *no, no*:" },
        { anchor: "polar-inventory.md#polar-pairs", quote: "The same word twice insists, as a [doubled act word](more-turn-words.md#doubled-act) does:" },
      ],
      agentText: [
        { anchor: "questions.md#polar-particle", says: "At most two polar words, side by side, none before an act word: the same word twice insists (`yuol yuol` *No, no!*); in two different words the first is the answer and the second qualifies it (`yaol yuol` *Yes, but partly no*)." },
      ],
      accept: [{ text: "yel zazozon vowurol. yuol yuol.", teach: true }, "zahelan veruvol. yaol yaol zazozon vowurol.", { text: "yom vowurol zawan. yuel yuel.", teach: true }],
      reject: [],
    },
    {
      id: "polar.pair",
      idKey: "edge:polar",
      shape: "word",
      summary: "two different polar words: the answer, then a qualifier",
      slots: [{ set: "parser.POLAR_CONSTRUCTIONS" }],
      status: "allowed",
      cite: [
        { anchor: "questions.md#polar-particle", quote: "The first word is your answer, and the second qualifies it:" },
        { anchor: "polar-inventory.md#polar-pairs", quote: "The first is your answer: it is the word a check-back asks about, and the one a later turn holds you to." },
        { anchor: "polar-inventory.md#polar-pairs", quote: "Each word takes its own ending, so the answer in `yel zazozon vowurol. yaol yuom.` is a firm *yes* with a soft *but maybe partly not*." },
        { anchor: "polar-inventory.md#check-backs", quote: "A check-back can hold [two polar words](#polar-pairs) as well, and it asks about the first one, as an answer's first word is the answer:" },
      ],
      agentText: [
        { anchor: "questions.md#polar-particle", saidBy: "polar.doubled" },
        { anchor: "polar-inventory.md#check-backs", says: "Two polar words in a check-back (`yel yaol yuol`): it asks about the first." },
      ],
      accept: [{ text: "yel zazozon vowurol. yaol yuol.", teach: true }, { text: "yel zawan venumul huvum. yuol yual.", teach: true }, { text: "yel zazozon vowurol. yaol yuom.", teach: true }, { text: "zazozon vowurol. yel yaol yuol.", teach: true }],
      reject: [],
    },
    {
      id: "token.polar",
      shape: "word",
      summary: "polar particle",
      slots: [{ set: "parser.POLAR_CONSTRUCTIONS" }],
      reads: { class: "link", classKey: "edge:polar" },
      solve: [
        {
          fn: "talkRules",
          rules: [
            { head: "holds(T)", body: ["on(Id)"], kind: "holds", when: "positive" },
            { head: "holds(neg(T))", body: ["on(Id)"], kind: "holds", when: "negative" },
            { head: "holds(corrected(T))", body: ["on(Id)"], kind: "holds", when: "corrected" },
            { head: "holds(corrected(T))", body: ["on(Id)"], kind: "holds", when: "correctedStatement" },
            { head: "clash(T)", body: ["on(To)", "on(Id)"], kind: "clash", when: "correctedStatement" },
          ],
          table: {
            row: 34,
            title: "A yes / no verdict takes the claim it answers (R4d-2, R4d decision O-4)",
            keys: "`edge:polar` (link) on `ao` / `uo` (its `series`), any ending",
            anchors: "`questions.md#polar-particle`, `polar-inventory.md#polar-endings`, `polar-inventory.md#check-backs`",
            program: "With R the `to` reading (a statement or a yes / no question with no frame but its act word and first mentions, and no list but a negative body, blank, clause or quote; a question's remarks, an attitude, MIRATIVE, *contrary to* and a met or unmet sake, are left out of it) and T its claim, written at R's sites: `ao` gives `holds(T) :- on(Id).`, `uo` row 2's `holds(neg(T)) :- on(Id).` Of two polar words only the first is a verdict; the second takes row 35. A negative body (R's claim has one list, a plain `u` denial of one item, `yel zazozon veruvol vul.`) flips the verdict, with T the claim with that item: `ao` (*true, they didn't*) gives `holds(neg(T))`, `uo` (*they did*) `holds(T)`. A first mention in T takes the answer's constants and witness lines under `ao`, its kind under `uo` (the verdict's sign, after a negative body's flip). `-r` (*for now*) claims as `-l` and `-m` do, in the shared pool; the word goes to the notes. A body after the particle takes row 1 too. A verdict on a check-back (`zalazun vowurol. yel yaol.`) takes as R the reading the check-back's own polar word points at. When the speaker of `uo` says T with a word more, after the particle or in the short reply after a bare one (`yuol hanurul.`, `yuol wamezem.`), that claim is what holds instead: the verdict gives `holds(corrected(T)) :- on(Id).`, which rules out T as it was asked and no narrower claim, with `clash(T) :- on(To), on(Id).` where R, `To`, states T. A short reply that adds only `/th/` words (`yuol tholezem.`, `yuol thahum blerulal.`) is about the verdict: the reader gives its claim as the verdict leaves T (`underNo`, `src/interpret/read-reply.ts`). A `yel` question that asks about MAY, a channel, a holder or a prescription (row 77) is said again by a lone `ao`, by the rows its sentence takes under the answer's `on(Id)`; a lone `uo` gives `neg` of the `sake(…)` term, and any `uo` to MAY or a channel `holds(neg(T))`. A statement with MAY, a holder or a prescription is answered the same way (`zazozon vowurol thobathel. yuol.`), for the sake of whoever said it, and its `neg` of the `sake(…)` term clashes with it; a `ao` to a statement with a channel stays `unused`. A short reply that puts MAY or a likelihood on the verdict (`yaol thomam.`) is the whole answer, with no rule of this row. With an attitude about something still open (`yaol theguyom.`, `yuol theguyom.`), verdict and claim both go under the attitude. On a fill question, or an R of another shape, the reading stays `unused`. Where the `to` reading carries a holder or an imagined scene from an earlier sentence, the verdict is written inside it, `holds(view(H, T))` or `holds(view(H, neg(T)))`; a *no* that says what holds instead is left out there",
          },
        },
        {
          takes: ["edge:polar"],
          rules: [],
          noRule: true,
          table: {
            row: 35,
            title: "A polar word with no verdict (R4d-3, R4d decision O-5)",
            keys: "`edge:polar` (link) on `ua`, `oe`, `ae`, `ue`; any polar word on a command (`yol`, `yul`, `yom`) or with no reading before it; the second of two polar words",
            anchors: "`polar-inventory.md#polar-endings`, `polar-inventory.md#answer-command`, `polar-inventory.md#polar-pairs`",
            program: "No rule: the word goes to the notes and T stays open. Taking up or rejecting an offer (`yael`, `yuel`) is a turn act, not a claim",
          },
        },
      ],
      truth: [
        { says: "{A} {P}. yaol.", line: 34, truth: { does: "P", who: "A" }, cite: { anchor: "questions.md#polar-particle", quote: "To back up the statement with *yes*, give `yaol` a turn of its own: finish the statement with a period, then write `yaol` with a period of its own." } },
        { says: "{A} {P} vul. yaol.", line: 34, truth: { not: { does: "P", who: "A" } }, cite: { anchor: "polar-inventory.md#confirming-a-negative", quote: "`yaol` confirms the denial (*true: they didn’t*)." } },
      ],
      noTruth: [
        { why: "These words give no yes or no. They take up or turn down an offer, turn the question itself down, or decline to answer, so they claim nothing of what was said.", line: 35 },
      ],
      status: "allowed",
      cite: [
        { anchor: "questions.md#polar-particle", quote: "That answer is a **polar particle**." },
        { anchor: "questions.md#polar-particle", quote: "Write `y`, then two vowels, then `-l` (firm) or `-m` (softer)." },
        { anchor: "polar-inventory.md#the-six-polar-words", quote: "To learn the six, read the two vowels one at a time. The first vowel names the family: `u` not, `a` add, `o` pass." },
        { anchor: "polar-inventory.md#confirming-a-negative", quote: "When the question already contains *not* (*Didn’t Azozon run?*), *yes* and *no* still say whether *that claim* matches. `yaol` confirms the denial (*true: they didn’t*). `yuol` says the denial is false (*they did*)." },
      ],
      agentText: [
        { anchor: "questions.md#polar-particle", says: "polar particle = `y`{data-form=form.roleLetter.act} + two vowels + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (firm) or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (softer).", name: "polar-particle-two" },
        { anchor: "questions.md#polar-particle", says: "`yaol` as its own turn after your own statement backs it up (`zazozon vowurol. yaol.`).", name: "as-its-own" },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "six polar words = `/y/` + two vowels + ending.", name: "six-polar-words" },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "First vowel = family: `u`{data-form=parser.JOIN_SERIES.not} not, `a`{data-form=parser.JOIN_SERIES.and} add, `o`{data-form=parser.JOIN_SERIES.rankMore} pass; second = what you answer: `o`{data-form=parser.JOIN_SERIES.rankMore} the claim or the order, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} this option, `a`{data-form=parser.JOIN_SERIES.and} the question's own premise (a claim takes `o`{data-form=parser.JOIN_SERIES.rankMore} because there is no `aa`{data-form=none} stack: only `ua`{data-form=parser.JOIN_SERIES.everythingBut} `uo`{data-form=parser.JOIN_SERIES.rankLess} `ue`{data-form=parser.JOIN_SERIES.anythingBut} `ao`{data-form=parser.JOIN_SERIES.inOrder} `ae`{data-form=parser.JOIN_SERIES.andOr} `oe`{data-form=parser.JOIN_SERIES.equalRank}); the three `u`{data-form=parser.JOIN_SERIES.not} words fall, the others rise.", name: "first-vowel-family" },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Endings on the settled-to-passing scale: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} firm, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} soft, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for now (provisional, you expect to revisit it): `yuol` / `yuom` / `yuor`; `yaor` accepts a claim for now without committing (≠ agreement); `yuor` holds off on the claim, `yuar` on what the question took for granted; `yoem` *I'd rather not say*, `yoer` *pass, for now*.", name: "endings-on-settled" },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Endings: a closed vowel word, so the ending grades how you hold it, as on an act word.", name: "endings-closed-vowel" },
        { anchor: "polar-inventory.md#confirming-a-negative", says: "question that already contains *not* → `yaol` / `yuol` still say whether that negative claim matches: `yaol` confirms the denial (*true: they didn't*), `yuol` says the denial is false (*they did*).", name: "question-that-already" },
        { anchor: "polar-inventory.md#confirming-a-negative", says: "Offer words `yael` / `yuel` still answer *take this?*, not true/false.", name: "offer-words-still" },
      ],
      accept: [{ text: "zazozon vowurol. yaol.", teach: true }, { text: "zazozon vowurol. yaom.", teach: true }, { text: "yel zazozon vowurol. yuom.", teach: true }, { text: "yel zalazun vezuvel. yuol.", teach: true }, { text: "yel zalazun vezuvel. yuor.", teach: true }, { text: "yel zazozon veruvol vul. yaol.", teach: true }, { text: "yel zazozon veruvol vul. yuol.", teach: true }],
      reject: ["yel zazozon vowurol. yaal."],
    },

    // ---- the two polar series (`POLAR_CONSTRUCTIONS`, construction-trace.ts). Written out, one per member, since their
    // cites differ. Neither states `reads`: the word-family function (classes.ts, `case "polar"`) gives the key, and
    // `polar.fuller`'s first cite is not the key's hand anchor (run-state R5). ----
    {
      // `starter`: the series `ae`, `ao`, `uo`.
      id: "polar.starter",
      idKey: "edge:polar",
      shape: "word",
      summary: "yaol yes / yuol no / yael sure",
      slots: [{ set: "parser.POLAR_CONSTRUCTIONS", root: "starter" }],
      status: "allowed",
      cite: [
        { anchor: "questions.md#polar-particle", quote: "`yaol` and `yuol` are a pair: both say whether the claim matches, and the first vowel says which way." },
        { anchor: "questions.md#polar-particle", quote: "`yael` does a different job, taking up an option someone offered, as English *sure* does." },
        { anchor: "polar-inventory.md#the-six-polar-words", quote: "Beginner already used *yes* / *true* (`yaol`), *no* / *false* (`yuol`), and *sure* (`yael`)." },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "The other person takes up a request or an offer with the polar word `yael` (*sure*), which so far you have seen after a question:" },
      ],
      agentText: [
        { anchor: "firm-soft.md#firm-or-soft-act", says: "`yael` takes up a request or offer, after `yom` or `yem` (`yom vowurol zayan. yael.`)." },
        { anchor: "questions.md#polar-particle", says: "`yaol` / `yaom` = the claim matches, or *got it*; `yuol` / `yuom` = the claim does not match; `yael` / `yaem` = take up an offered option, *sure*." },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Command (`yol`) or request (`yom`) → the same words say whether you will do it: after a flat command `yaol` *will do* / `yuol` *I won't*; after a request the `e`{data-form=parser.JOIN_SERIES.orExactlyOne} words fit better (`yael`, `yaer`, `yuel`, `yuer`); `yual` *that can't be done*; `yoel` *I won't say*." },
      ],
      accept: [{ text: "zazozon vowurol. yaol.", teach: true }, { text: "yol vowurol zawan. yuol.", teach: true }, { text: "yom vowurol zayan. yael.", teach: true }, { text: "yem zayan vowurol. yaem.", teach: true }],
      reject: [],
      differ: [["yel zazozon vowurol. yaol.", "yel zazozon vowurol. yuol."]],
    },
    {
      // `fuller`: the series `ue`, `ua`, `oe`.
      id: "polar.fuller",
      idKey: "edge:polar",
      shape: "word",
      summary: "yuel / yual / yoel",
      slots: [{ set: "parser.POLAR_CONSTRUCTIONS", root: "fuller" }],
      status: "allowed",
      cite: [
        { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." },
      ],
      agentText: [
        { anchor: "polar-inventory.md#the-six-polar-words", says: "New here: `yuel` reject this option (*not that*), partner of `yael`; `yual` reject the question's premise (*the question doesn't apply*; with it you judge the question, you don't refuse to answer; `yuol` says only that the claim is false); `yoel` decline to answer (no denial, no judgment of the question)." },
      ],
      accept: [{ text: "yom vowurol zayan. yuel.", teach: true }, { text: "yol vowurol zawan. yual.", teach: true }, { text: "yel zalazun vezuvel. yoel.", teach: true }, { text: "yel zazozon vowurol ul blohahal. yuar.", teach: true }, { text: "yoem", teach: true }, "yel zalazun vezuvel. yoem."],
      reject: [],
    },

    // ---- reservations (§ Turn words) ----
    // A polar word before an act word, a third one, or a word between two (`enforceForcePair`, enforce-structure.ts, from
    // `enforceResult`): a count and an order on the left edge, which no field the parser reads states (run-state R5, Fields).
    {
      id: "polarOrder",
      shape: "predicate",
      rejection: "polarOrder",
      predicate: "enforceForcePair",
      slots: [{ set: "parser.POLAR_CONSTRUCTIONS" }],
      status: "closed",
      decision: "D-31",
      advice: "An answer and a question are two turns: end the answer with a period (`yaol. yel zazozon vowurol.`).",
      message: "at most two polar words, side by side, and none before an act word (an answer and then a question are two turns)",
      cite: [
        { anchor: "questions.md#polar-particle", quote: "A turn can have two polar words, side by side, and no more." },
        { anchor: "questions.md#polar-particle", quote: "Nothing goes between the two words." },
        { anchor: "questions.md#polar-particle", quote: "Don't put a polar word before an act word either: an answer followed by a question is two turns." },
        { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." },
        { anchor: "polar-inventory.md#answer-command", quote: "No act word follows it, because an answer and then a question are two turns." },
        { anchor: "polar-inventory.md#polar-pairs", quote: "A third would start a new turn." },
        { anchor: "polar-inventory.md#the-six-polar-words", quote: "No act word follows it, because an answer and then a question are two turns." },
        { anchor: "polar-inventory.md#the-six-polar-words", quote: "Two polar words can stand side by side, with nothing between them, as [two act words](more-turn-words.md#stacked-acts) can. A third would start a new turn." },
      ],
      agentText: [
        { anchor: "questions.md#polar-particle", saidBy: "sentence.leftEdge.Polar" },
        { anchor: "questions.md#polar-particle", saidBy: "polar.doubled" },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Turn-edge slot (speech-moves#turn-edge): a polar word comes last, right before the body (in an answer where the act word would go; after `yel` in a check-back); no act word follows it (an answer and then a question are two turns).", name: "turn-edge-slot" },
        { anchor: "polar-inventory.md#the-six-polar-words", says: "Two polar words (#polar-pairs), side by side, at most two: the same word twice insists (`yom vowurol zawan. yuel yuel.` *No, no thanks!*), like a doubled act word; two different words read as stacked act words: the first is the answer (the one a check-back asks about and a later turn holds you to), the second qualifies it, pulling the other way on the same point (`yaol yuol` *yes, but partly no*; `yuol yaol` *no, but partly yes*) or answering another point (`yaol yuel` *true, but no thanks*; `yuol yual` *no, and the question doesn't apply anyway*); each ending grades its own word.", name: "two-polar-words" },
      ],
      accept: ["zahelan veruvol. yaol. yel zazozon vowurol.", "yel zazozon vowurol. yaol zazozon vowurol. yuol.", { text: "yel zazozon vowurol. yaol yuol.", teach: true }, "zahelan veruvol. yalazun yaol yuol."],
      reject: ["yael yal.", "yaol yel zazozon vowurol.", "yaol yuol yaol.", "yael yuel yaol.", "yaol yalazun yuol.", "yaol yal zazozon vowurol."],
    },
    {
      // D-31's topic-only question: a question act word (`yel`, `yem`, `yer`; the outer of two stacked) whose body is a
      // lone topic word (`isLoneTopic`, verbless.ts), raised by `enforceVerbless` (enforce-structure.ts). A statement
      // or command word before a lone topic, and a lone topic after a question's period, are left as they were.
      id: "reserved.topicOnlyQuestion",
      shape: "predicate",
      rejection: "topicOnlyQuestion",
      predicate: "enforceVerbless",
      status: "closed",
      decision: "D-31",
      advice: "For a throwaway *And you?* after a sentence, ask `yel zazozon zam.`, which leaves the topic where it was.",
      message: "a lone topic word announces a topic and asks nothing, so no question word goes before it: give the question a body (`yel xazozon zalen vowurol.`), or ask *and X?* after a sentence with `yel zazozon zam.`, which leaves the topic where it was",
      cite: [
        { anchor: "topic.md#topic", quote: "A lone topic word announces and does not ask, so don't put a question word (`yel`, `yem`) before it." },
        { anchor: "topic.md#topic", quote: "To ask *And Azozon?* after a sentence, name Azozon with the join `zam` in a question of its own, as in [`zalazun vowurol. yel zazozon zam.`](polar-inventory.md#yes-no-with-single-item-standalone), which leaves the topic where it was." },
      ],
      agentText: [
        { anchor: "topic.md#topic", says: "Introduce: `/x/` word on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance}, not one of the six sentence linkers (`xazozon`, `xodozel`, `xazozoln`): a first mention, the noun's ending picks its reading as on any content word; any compound (`xazozoxalazun`, `xuwedaxubudal`, `xwuzeduyol`), the same adjectives as any noun (`xodozel gadamul`), and a hook with its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun (`xodozel om blazozon`), never a hook that starts a clause: its time goes after the main clause (`xodozel zodozer vezuvel ul blarl zalazun vowurol.`); may stand alone (`xazozon.`), with no question word (`yel`, `yem`) before it: a lone topic word announces and does not ask (*And Azozon?* → `zalazun vowurol. yel zazozon zam.`, topic unchanged)." },
      ],
      accept: [{ text: "xazozon.", teach: true }, "yel xazozon zalen vowurol.", "zahelan vowurol. yel zazozon zam.", "yel zazozon vowurol. xalazun."],
      reject: ["yel xazozon.", "yem xazozon.", "zahelan vowurol. yel xazozon.", "yel xazozor."],
    },
    // A check-back with a body after it. Raised only after the parse fails (`diagnoseParseError`, enforce.ts: a run of
    // polar words after an act word, right before the token where the parse stopped), which still runs its code;
    // `onFailure` states it on the failed stream.
    {
      id: "checkBackBody",
      shape: "predicate",
      rejection: "checkBackBody",
      onFailure: { before: [{ tokens: ["Force"] }, { tokens: ["Polar"], many: true }] },
      slots: [{ set: "parser.POLAR_CONSTRUCTIONS" }],
      status: "open",
      note: "The check-back asks about the sentence before it and is a turn of its own; a body after it would be a second move in the same turn, and no question has asked for one.",
      advice: "End the check-back with a period (`zazozon vowurol. yel yaol.`).",
      message: "a check-back (an act word and a polar word) is a turn of its own: end it with a period (`zazozon vowurol. yel yaol.`)",
      cite: [
        { anchor: "polar-inventory.md#check-backs", quote: "Every polar word works as a check-back the same way: finish your sentence with its period, then write `yel` and the polar word as a turn of their own." },
        { anchor: "polar-inventory.md#yes-no-and-not-that", quote: "Every polar word also works as a check-back, a short turn after your sentence that asks the listener for that answer." },
        { anchor: "questions.md#polar-particle", quote: "To ask the listener to confirm instead (*…, right?*), put the question word `yel` before it: `yel yaol`." },
      ],
      accept: [{ text: "zazozon vowurol. yel yaol.", teach: true }, "zazozon vowurol. yem yaol.", "zazozon vowurol. yol yael."],
      reject: ["yol yael zazozon vowurol.", "yel yaol zazozon vowurol.", "zazozon vowurol. yel yael zazozon vowurol.", "yal yaol zazozon vowurol."],
    },
  ],
  prose: {
    judged: ["polar-inventory.md"],
    noise: [
      // questions.md, Polar particle
      { anchor: "questions.md#polar-particle", quote: "After a *yes* / *no* question, you often answer with a short word that means *yes*, *no*, or *I’ll take that*.", why: "*no* names an answer; an introduction" },
      { anchor: "questions.md#polar-particle", quote: "**Compare with:** English *no* and *not* cover three jobs, and only one of them is a polar word.", why: "a contrast with English; *no* names the word and no form is ruled out" },
      // polar-inventory.md
      { anchor: "polar-inventory.md#yes-no-and-not-that", quote: "A yes/no question can also check one named item with a join.", why: "*no* names an answer; an overview of the page" },
      { anchor: "polar-inventory.md#the-six-polar-words", quote: "English answers a yes/no question with more than *yes* and *no*: *not that one*, *the question doesn't apply*, *I'd rather not say*.", why: "*no* names an answer; English usage" },
      { anchor: "polar-inventory.md#the-six-polar-words", quote: "*Have you stopped saying untrue things?* has no honest *yes* or *no* if you never did.", why: "an English example of a loaded question; no form is ruled out" },
      { anchor: "polar-inventory.md#the-six-polar-words", quote: "`yuol` after the same question says only that the claim is false:", why: "*only* is about the meaning (`yuol` against `yual`); no form is ruled out" },
      { anchor: "polar-inventory.md#polar-endings", quote: "`-r` marks a stance you hold only *for now*: it's provisional, and you expect to revisit it.", why: "the reading of the `-r` ending; no form is ruled out" },
      { anchor: "polar-inventory.md#polar-endings", quote: "Here's *no* with each ending, as an answer to the same question:", why: "*no* names the word" },
      { anchor: "polar-inventory.md#polar-endings", quote: "`yoel`, `yoem` and `yoer` decline to answer without saying *no* and without judging the question.", why: "the reading of the `oe` words; *no* names an answer" },
      { anchor: "polar-inventory.md#answer-command", quote: "The second word only says how the turn sounds.", why: "*only* = merely: the reading of two stacked act words; no form is ruled out" },
      { anchor: "polar-inventory.md#answer-command", quote: "`!!yael` is *Absolutely!* / *Yes, please!*, and `!!yuel` is *Hell no!*", why: "an English gloss" },
      { anchor: "polar-inventory.md#answer-command", quote: "After `yuol`, as after `yaol`, the body is your own claim: restate the denial (`yuol zalazun vezuvel vul` *No, Alazun isn't asleep*), or say what holds instead (`yuol zalazun vehohel` *No, Alazun is sitting*).", why: "the reading of the body after `yuol`; *no* is in a gloss" },
      { anchor: "polar-inventory.md#answer-command", quote: "Polar `yuol` / `yuel` answer a *yes* / *no* or an offer.", why: "*no* names an answer; a contrast with `zul` / `vul`" },
      { anchor: "polar-inventory.md#polar-pairs", quote: "It can pull the other way on the same point: `yaol yuol` is *yes, but partly no*, and `yuol yaol` is *no, but partly yes*.", why: "English glosses of two pairs; *no* names an answer" },
      { anchor: "polar-inventory.md#polar-pairs", quote: "Or the second word can answer another point: `yaol yuel` is *true, but no thanks*, and `yuol yual` says the claim is false and the question doesn't fit anyway.", why: "English glosses of two pairs; *no* names an answer" },
      { anchor: "polar-inventory.md#confirming-a-negative", quote: "When the question already contains *not* (*Didn’t Azozon run?*), *yes* and *no* still say whether *that claim* matches.", why: "the reading of an answer to a negative question; *no* names an answer" },
      { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", quote: "A *yes/no* question can also check a *named* item: put a single-item join after `yel` instead of a fill-ask blank.", why: "*no* names an answer; the single-item join's rows are joins'" },
      { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", quote: "A single-item join is a join after one item (`zazozon zal` *just Azozon*), and a standalone join has no items before it (`dal` *nothing*).", why: "defines two join kinds (joins' rows); no form is ruled out" },
      { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", quote: "There the join is a blank for the listener to fill, and here it names the item and asks only for *yes* or *no*.", why: "a contrast of readings; *no* names an answer" },
      { anchor: "polar-inventory.md#intermediate-english-to-ageben", quote: "*Doesn’t Alazun tell?* *No, sometimes Alazun does.*", why: "a practice gloss" },
      { anchor: "polar-inventory.md#intermediate-english-to-ageben", quote: "y-question | z-Alazun | [v-tell | v-not] . y-no . z-Alazun | v-tell | h-sometimes", why: "a practice gloss" },
      { anchor: "polar-inventory.md#intermediate-ageben-to-english", quote: "z-Azozon | v-misstate . y-question | y-no", why: "a practice gloss" },
      { anchor: "polar-inventory.md#intermediate-ageben-to-english", quote: "*Please attest.* *Hell no!*", why: "a practice gloss" },
      { anchor: "polar-inventory.md#intermediate-pick-one", quote: "y-question | z-Alazun | [v-misstate | v-not] . y-no", why: "a practice gloss" },
      { anchor: "polar-inventory.md#intermediate-pick-one", quote: "*Did you stop saying untrue things?* (you never did) `yel zawan venumul huvum. yual.` or `yel zawan venumul huvum. yuol.`", why: "a practice answer" },
      { anchor: "polar-inventory.md#intermediate-pick-one", quote: "y-question | z-listener | v-misstate | h-no-longer . y-reject-frame", why: "a practice gloss" },
    ],
    pending: [
      { anchor: "polar-inventory.md#answer-command", quote: "A request that sounds like a question (`yol yel …`) takes `yael` / `yuel`, not a *yes* or *no* about whether you could.", why: "which polar series fits the act before it is the solver's (`talkOf`, translate-links.ts), and no row field holds a series value (run-state R5, Fields)" },
    ],
  },
  claimedPages: ["polar-inventory.md"],
  claims: [
    { cite: { anchor: "polar-inventory.md#polar-endings", quote: "The `ua`{data-form=parser.JOIN_SERIES.everythingBut} words reject what the question assumes, and they take the same three endings." }, works: "yel zazozon vowurol ul blohahal. ….", fill: [{ group: "polarWord", only: [{ said: "The `ua` words", set: "closed.polar", roots: ["notApplicable", "complicated", "notApplicableForNow"] }] }] },
    { cite: { anchor: "polar-inventory.md#polar-endings", quote: "The `ua`{data-form=parser.JOIN_SERIES.everythingBut} words reject what the question assumes, and they take the same three endings." }, untestable: "What a question assumes, and that the word rejects it: no question of the solver asks it." },
    { cite: { anchor: "polar-inventory.md#check-backs", quote: "Every polar word works as a check-back the same way: finish your sentence with its period, then write `yel` and the polar word as a turn of their own." }, works: "zazozon vowurol. yel ….", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#check-backs", quote: "Soft `yem` asks more gently (`yom vowurol zayan. yem yael.` *Let's walk, if that's okay?*), and the other polar words and endings make check-backs the same way." }, works: "yom vowurol zayan. yem ….", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Beginner already used *yes* / *true* (`yaol`), *no* / *false* (`yuol`), and *sure* (`yael`)." }, given: "yel zazozon vowurol. ….", follows: "zazozon vowurol.", fill: [{ set: "closed.polar", root: "yes" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Beginner already used *yes* / *true* (`yaol`), *no* / *false* (`yuol`), and *sure* (`yael`)." }, given: "yel zazozon vowurol. ….", notFollows: "zazozon vowurol.", answer: "no", yesFrom: "zazozon vowurol.", fill: [{ set: "closed.polar", root: "no" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Beginner already used *yes* / *true* (`yaol`), *no* / *false* (`yuol`), and *sure* (`yael`)." }, works: "yom vowurol zayan. ….", fill: [{ set: "closed.polar", root: "accept" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Beginner already used *yes* / *true* (`yaol`), *no* / *false* (`yuol`), and *sure* (`yael`)." }, untestable: "That `yael` means *sure*, so it takes up what someone offers or asks for: the solver can't yet say what such an answer settles." },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Beginner already used *yes* / *true* (`yaol`), *no* / *false* (`yuol`), and *sure* (`yael`)." }, untestable: "That the Beginner pages have used these three words already, which is about the course and not about a sentence." },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, works: "yom vowurol zayan. ….", fill: [{ set: "closed.polar", root: "rejectOption" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, works: "yel zazozon vowurol ul blohahal. ….", fill: [{ set: "closed.polar", root: "notApplicable" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, works: "yel zalazun vezuvel. ….", fill: [{ set: "closed.polar", root: "refuse" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, given: "zazozon vowurol. yel zazozon vowurol. ….", follows: "zazozon vowurol.", fill: [{ set: "closed.polar", root: "notApplicable" }, { set: "closed.polar", root: "refuse" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, given: "zazozon vowurol. yel zazozon vowurol ul blohahal. ….", follows: "zazozon vowurol.", fill: [{ set: "closed.polar", root: "rejectOption" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, given: "yel zazozon vowurol. ….", notFollows: "zazozon vowurol.", answer: "unknown", yesFrom: "zazozon vowurol.", fill: [{ set: "closed.polar", root: "notApplicable" }, { set: "closed.polar", root: "refuse" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, given: "yom vowurol zayan. ….", notFollows: "zayan vowurol.", answer: "unknown", yesFrom: "zayan vowurol.", fill: [{ set: "closed.polar", root: "rejectOption" }] },
    { cite: { anchor: "polar-inventory.md#the-six-polar-words", quote: "Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*." }, untestable: "Which of the three was turned down, the option, the question itself, or answering at all: none of the three words says *yes* or *no*, and no question of the solver asks what else an answer did." },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, works: "yel zazozon vowurol. … zazozon vowurol. xahom zalazun veruvol.", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, works: "yel zazozon vowurol. … zazozon vowurol xam zalazun veruvol.", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, works: "yel zazozon vowurol. yaol zazozon vowurol. … zalazun veruvol.", fill: [{ group: "linker" }, { group: "contentWord", as: "joiner" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, works: "yel zazozon vowurol. yaol zazozon vowurol … zalazun veruvol.", fill: [{ group: "joinWord", as: "joiner" }], leftOut: ["clauseJoinSeries"] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, refused: "yel zazozon vowurol. yaol zazozon vowurol ….", by: "turnMidSentence", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, refused: "yel zazozon vowurol. … zazozon vowurol yuol.", by: "turnMidSentence", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, refused: "yel zazozon vowurol. yaol zazozon vowurol xam … zalazun veruvol.", by: "turnMidSentence", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, refused: "yel zazozon vowurol. yaol zazozon vowurol. xahom … zalazun veruvol.", by: "turnMidSentence", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, works: "yel zazozon vowurol. yaol zazozon vowurol. ….", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#answer-command", quote: "After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn." }, works: "yel zazozon vowurol. … zazozon vowurol. yuol.", fill: [{ group: "polarWord" }] },
    { cite: { anchor: "polar-inventory.md#polar-pairs", quote: "Each word takes its own ending, so the answer in `yel zazozon vowurol. yaol yuom.` is a firm *yes* with a soft *but maybe partly not*." }, works: "yel zazozon vowurol. ….", fill: [[{ group: "polarWord" }, { group: "polarWord" }]] },
    { cite: { anchor: "polar-inventory.md#polar-pairs", quote: "Each word takes its own ending, so the answer in `yel zazozon vowurol. yaol yuom.` is a firm *yes* with a soft *but maybe partly not*." }, given: "yel zazozon vowurol. yaol ….", follows: "zazozon vowurol.", fill: [{ set: "closed.polar", root: "no" }, { set: "closed.polar", root: "thinkNot" }, { set: "closed.polar", root: "noForNow" }] },
    { cite: { anchor: "polar-inventory.md#polar-pairs", quote: "Each word takes its own ending, so the answer in `yel zazozon vowurol. yaol yuom.` is a firm *yes* with a soft *but maybe partly not*." }, given: "yel zazozon vowurol. … yuom.", follows: "zazozon vowurol.", fill: [{ set: "closed.polar", root: "yes" }, { set: "closed.polar", root: "thinkSo" }, { set: "closed.polar", root: "yesForNow" }] },
    { cite: { anchor: "polar-inventory.md#polar-pairs", quote: "Each word takes its own ending, so the answer in `yel zazozon vowurol. yaol yuom.` is a firm *yes* with a soft *but maybe partly not*." }, untestable: "How firm the *yes* is, how soft the *no* beside it is, and that the *no* is about a part: the solver takes the first word as the whole answer." },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "polar-inventory.md#the-six-polar-words", order: ["token.polar#six-polar-words", "token.polar#first-vowel-family", "polar.fuller", "token.polar#endings-on-settled", "polar.starter", "tone.scope.word (src/grammar/questions/core.ts)", "sentence.leftEdge.Polar", "reader sentence.leftEdge.Polar#thinking-aloud-correction", "sentence.leftEdge.Polar#not-inside-clause", "polarOrder#turn-edge-slot", "token.polar#endings-closed-vowel", "polarOrder#two-polar-words"] },
      { anchor: "polar-inventory.md#check-backs", order: ["reading.checkBack#check-back-act", "reading.checkBack#after-claim-right", "reading.checkBack#after-two-stacked", "polar.pair", "reading.checkBack#polar-word-alone", "reading.checkBack#any-act-word"] },
      { anchor: "polar-inventory.md#confirming-a-negative", order: ["token.polar#question-that-already", "sentence.leftEdge.Polar", "token.polar#offer-words-still"] },
      { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", order: ["reading.shortReply#yes-no-question (src/grammar/fill-ask.ts)", "reading.shortReply#single-item-confirm (src/grammar/fill-ask.ts)", "ask.fillAsk (src/grammar/questions/core.ts)"] },
    ],
  },
};
