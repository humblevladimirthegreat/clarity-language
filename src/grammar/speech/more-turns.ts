// The rows of more-turn-words.md and speech-manner.md (the speech family): what the engines do today (filled in P2 of
// grammar-tables-speech-dependents).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/speech/more-turns.ts",
  constructions: [
    // ---- two act words (more-turn-words.md): `edge:force` twice, with an `order` between the two frames ----
    // The four split on the two act words, as `stackKind` (src/parse/enforce-act.ts) does: `emphatic` for the same word
    // twice, `rhetorical` for outer `a` and inner `e`, `quiz` for outer `e` and inner `a`, each a `whenAct`, and
    // `stack` for the rest, which no field states (run-state R13, Fields). A slot of `kind: "act"` has no site that
    // reads it, so each act word is a `/y/`.
    {
      id: "sentence.leftEdge.ForceEcho",
      shape: "placement",
      summary: "the same act word twice: emphasis (yul yul)",
      reader: "The same `y-` act twice is one act said more insistently: `y-prohibition | y-prohibition` = *Don't. I mean it.*; `y-question | y-question` = *I really need to know: …?*",
      placement: {
        scope: "sentence",
        positions: [
          { name: "act", slot: { letters: ["y"] }, min: 1, max: 1 },
          { name: "echo", slot: { letters: ["y"] }, min: 1, max: 1 },
        ],
      },
      whenAct: { agree: "word" },
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#doubled-act", quote: "In Ageben you say the act word twice among the opening `/y/` words." },
        { anchor: "more-turn-words.md#doubled-act", quote: "The repeat never cancels it, so two prohibition words still forbid." },
      ],
      accept: ["yul yul vozuyul.", "yul yul zazozon vowurol.", "yol yol vabuvul dubogal.", "yel yel zazozon vowurol.", "yal yal zazozon vowurol.", "yom yom vabuvul dubogal."],
      reject: [],
    },
    {
      id: "sentence.leftEdge.ForceStack",
      shape: "placement",
      summary: "two different act words: the outer is the real act, the inner how it sounds",
      reader: "Two different `y-` acts in a row: the first is what the turn really does, the second only how it sounds. `y-command | y-question` = a request phrased as a question (*Could you…?*); `y-prohibition | y-command` = a sarcastic dare (*Go ahead, try it*, meaning don't); `y-command | y-soft-question` = an order dressed as a gentle ask.",
      placement: {
        scope: "sentence",
        positions: [
          { name: "act", slot: { letters: ["y"] }, min: 1, max: 1 },
          { name: "sound", slot: { letters: ["y"] }, min: 1, max: 1 },
        ],
      },
      predicate: "stackKind",
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#stacked-acts", quote: "Two different act words say both: the *first* is what you really do, and the *second* is how it sounds." },
        { anchor: "more-turn-words.md#stacked-acts", quote: "The listener always knows the real act from the first word, and answers that act." },
        { anchor: "more-turn-words.md#stacked-acts", quote: "The second word only says how the turn sounds and never moves the verb." },
        { anchor: "more-turn-words.md#stacked-questions", quote: "It forbids and only sounds like a question (*Must you?*), so no answer is owed." },
      ],
      accept: [
        "yol yel vabuvul dubogal zawan.",
        "yol yul vabuvul dubogal.",
        "yul yol dubogal vabuvul.",
        "yul yal zayan dubogal vabuvul.",
        "yom yel vabuvul dubogal zawan.",
        "yel yol ? zawan vudurul.",
        "yul yel ? zawan vudurul.",
      ],
      reject: [],
    },
    {
      id: "sentence.leftEdge.ForceAnswer",
      shape: "placement",
      summary: "yal yel rhetorical question",
      reader: "`y-statement | y-question` before a body is a rhetorical question: the speaker asserts the obvious answer and asks for no reply (`y-statement | y-question | z-wh | v-care` = *Who cares?*, nobody does).",
      placement: {
        scope: "sentence",
        positions: [
          { name: "statement", slot: { letters: ["y"] }, min: 1, max: 1 },
          { name: "question", slot: { letters: ["y"] }, min: 1, max: 1 },
        ],
      },
      whenAct: { act: { roots: ["a"] }, inner: { roots: ["e"] } },
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#rhetorical", quote: "The statement word goes first, because a claim is what you really make, and the question word follows." },
        { anchor: "more-turn-words.md#rhetorical", quote: "The body is an ordinary yes/no question or fill-ask, in a statement's default order." },
        { anchor: "more-turn-words.md#rhetorical", quote: "A yes/no question becomes rhetorical the same way" },
      ],
      accept: ["yal yel ?zar vegemal.", "yal yel ? zazozon vowurol.", "yam yel ?zar vegemal.", "yal yel zar vegemal."],
      reject: [],
    },
    {
      id: "sentence.leftEdge.ForceQuiz",
      shape: "placement",
      summary: "yel yal quiz",
      reader: "`y-question | y-statement` is a quiz: the asker already knows the answer and wants the listener to say it (*So who punched the box? You tell me.*).",
      placement: {
        scope: "sentence",
        positions: [
          { name: "question", slot: { letters: ["y"] }, min: 1, max: 1 },
          { name: "statement", slot: { letters: ["y"] }, min: 1, max: 1 },
        ],
      },
      whenAct: { act: { roots: ["e"] }, inner: { roots: ["a"] } },
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#quiz", quote: "Put the question word first, because a question is what you really ask, then the statement word: you already hold the answer." },
        { anchor: "more-turn-words.md#quiz", quote: "The body is an ordinary yes/no question or fill-ask, in a question's default order." },
      ],
      accept: ["yel yal ?zar dubogal vabuvul.", "yel yal ? zazozon vowurol."],
      reject: [],
      differ: [["yel yal ? zazozon vowurol.", "yal yel ? zazozon vowurol."]],
    },
    // The rhetorical question is a value on the act's `edge:force` frame, not a frame of its own: the resolver sets
    // the ask kind `rhetorical` on a turn with a question tone whose act word is not a question word (the utterance
    // exit in src/parse/resolve.ts, `isQuestionForce`), and the reader writes it as `values.ask` (src/interpret/read.ts).
    {
      id: "force.ask.rhetorical",
      shape: "predicate",
      slots: [{ letters: ["y"] }],
      predicate: "isQuestionForce",
      reads: { class: "frame:force", family: "force", classKey: "ask:rhetorical", values: { ask: "rhetorical" } },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#rhetorical", quote: "A **rhetorical question** sounds like a question, but you are not waiting for a reply: you think the answer is obvious." },
        { anchor: "more-turn-words.md#rhetorical", quote: "It [stacks two act words](#stacked-acts), the first for what you really do and the second for how it sounds." },
      ],
      accept: ["yal yel ?zar vegemal.", "yal yel ? zazozon vowurol."],
      reject: [],
      differ: [["yel zar vegemal.", "yal yel ?zar vegemal."]],
    },

    // ---- a call or reaction described (more-turn-words.md#describe-turn-word) ----
    // `/w/` right before a reaction: a `/y/` word that is not a call, an act word or a polar word, which no slot names
    // (the parser's `turnWord` rule picks it out).
    {
      id: "sentence.turnWord.W",
      shape: "partner",
      summary: "/w/ degree right before a reaction",
      slots: [{ letters: ["y"] }],
      partner: { side: "before", need: "optional", adjacent: true, slot: { letters: ["w"] } },
      predicate: "turnWord",
      reads: { class: "structure", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#describe-turn-word", quote: "A reaction can also take a [degree word](/very-and-slightly#grading-a-quality) right before it, to say how strongly it holds." },
        { anchor: "more-turn-words.md#describe-turn-word", quote: "A degree word grades the word right after it, so here it grades the reaction." },
      ],
      accept: ["welazem yemem.", "yemem.", "welazem glugomam yuburol."],
      reject: [],
      // A house-cast root on `-r` is written by the name (`thingLeaf`, src/realize/terms.ts).
      prefer: { preferSlot: "beforeHost", realize: "thingLeaf" },
      differ: [["yemem.", "welazem yemem."]],
    },
    // `turnWordModifier`'s call half: `enforceTurnWordMods` (src/parse/enforce-structure.ts) runs it by `enforceAfterRow`
    // on the last `/w/` before each call of the parsed left edge.
    {
      id: "turnWordModifier",
      shape: "partner",
      rejection: "turnWordModifier",
      slots: [{ letters: ["w"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { letters: ["y"], endings: ["n"] } },
      status: "open",
      note: "The person called is not more or less called.",
      advice: "Grade a reaction with `/w/`; a call takes no degree word (`yalazun.`, or an adjective with `gl-`: `glolamam yalazun.`).",
      message: "/w/ goes before a reaction, not a call; a number cheer or a span under /y/ takes no gl-, /ɡ/, or /w/",
      cite: [
        { anchor: "more-turn-words.md#describe-turn-word", quote: "A call takes none: the person you call is not more or less called." },
      ],
      accept: ["welazem glolamam yalazun.", "welazem yemem."],
      reject: ["welazem yalazun."],
    },
    // The number-cheer and span half: no slot names a number word or a writing span.
    {
      id: "reserved.turnWordModifier.numberOrSpan",
      shape: "word",
      rejection: "turnWordModifier",
      slots: [{ letters: ["y"] }],
      predicate: "enforceTurnWordMods",
      status: "open",
      note: "A number cheer already carries its own size, and a span's inside is not graded.",
      advice: "Leave a number cheer or a `/y/` span bare.",
      cite: { anchor: "more-turn-words.md#describe-turn-word", quote: "A reaction can also take a [degree word](/very-and-slightly#grading-a-quality) right before it, to say how strongly it holds." },
      accept: [],
      reject: ["yrawagel gelazem.", "glolamam yrawagel.", "welazem yrawagel.", "welazem y<abc>.", "y<abc> gelazem."],
    },
    // `/w/` on an act word or a polar word: the parse stops at the act word (`diagnoseParseError`, src/parse/enforce.ts,
    // which still runs its code). The pattern is a part of `turnMidSentence`'s, so the failure keeps that id.
    {
      id: "reserved.wOnActOrPolar",
      shape: "predicate",
      rejection: "turnMidSentence",
      slots: [{ letters: ["w"] }, { letters: ["y"] }],
      onFailure: { at: ["Force", "Polar"], before: [{ tokens: ["W"] }] },
      status: "open",
      note: "Firm and soft already grade the act, and the polar word has its own strengths.",
      advice: "Grade the act with its ending (`yom`, `yor`), not with `/w/`.",
      cite: { anchor: "more-turn-words.md#describe-turn-word", quote: "A reaction can also take a [degree word](/very-and-slightly#grading-a-quality) right before it, to say how strongly it holds." },
      accept: [],
      reject: ["welazem yel zazozon vowurol.", "welazem yaol."],
    },
    // Anything between two stacked act words (D-59): the parse stops at the second act word. D-59's third opening act
    // word (`yul yul yul`) fails in the sentence grammar with no rejection id and stays a hand entry.
    {
      id: "reserved.betweenStackedActs",
      shape: "predicate",
      rejection: "turnMidSentence",
      slots: [{ letters: ["y"] }, { letters: ["y"] }],
      predicate: "diagnoseParseError",
      status: "closed",
      decision: "D-59",
      advice: "Put nothing between the two act words; a call, a reaction or a hook goes before the first.",
      cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A stack has two act words at most, with nothing between them." },
      accept: [],
      reject: ["yel al yol zazozon vowurol."],
    },
  ],
  prose: {
    judged: ["more-turn-words.md", "speech-manner.md"],
    noise: [
      { anchor: "more-turn-words.md#doubled-act", quote: "`yal` is usually left out, but `yal yal` is always written, because the emphasis is in the repeat", why: "a style note: a bare body is a plain statement, so leaving out the doubled `yal` gives another sentence, not an error" },
      { anchor: "more-turn-words.md#stacked-acts", quote: "Only its late verb, which is not a command's default order, shows that a word was lost.", why: "how a listener notices a lost word; no form is ruled out" },
      { anchor: "more-turn-words.md#stacked-acts", quote: "`yul yur` is a firm prohibition: it sounds like the *hold off* of `yur` and means *no*.", why: "*no* is the meaning the pair gives, not an absolute" },
      { anchor: "more-turn-words.md#stacked-acts", quote: "The first word is always written, even `yal`.", why: "without it the turn is the plain act of the second word, as the next sentence says; another sentence, not an error" },
      { anchor: "more-turn-words.md#stacked-questions", quote: "The mark goes where it goes in a plain question: right after both act words when the body is a yes/no question, and on the front of the fill-ask word when the body is a fill-ask", why: "the question tone's place is questions.md's rule; *no* is part of *yes/no*" },
      { anchor: "more-turn-words.md#command-property", quote: "(*be* plus the adjective), as a [verbless statement](/predication#classification-property) does: there, a noun and a `/ɡ/` word with no verb say that someone *is* the quality.", why: "says what the verbless statement means (predication.md's construction); no form is ruled out" },
      { anchor: "more-turn-words.md#intermediate-pick-one", quote: "Two different act words stack as one sarcastic turn; repeating **`yol`** only insists on the command.", why: "a practice answer restating the doubled and stacked act words" },
      { anchor: "more-turn-words.md#intermediate-pick-one", quote: "(nobody does; no reply is owed)", why: "a practice answer's gloss" },
      { anchor: "speech-manner.md#speech-manner", quote: "A tone mark cannot do that, because it changes only your voice.", why: "contrasts what a tone mark means with a speech-manner stance; no form is ruled out" },
    ],
    pending: [
      { anchor: "more-turn-words.md#doubled-act", quote: "In Ageben, repeat only the opening act word.", why: "an act word after the body raises `turnMidSentence` (`yul vozuyul yul.`), whose row (speech-moves.md#turn-y, R1 of grammar-tables-speech-dependents) is written in parallel; a third opening act word fails with no rejection id (a hand entry)" },
      { anchor: "more-turn-words.md#rhetorical", quote: "The listener may still reply to the second one, but no reply is owed.", why: "no solver field says a reply is owed; the reading gives `values.ask` `rhetorical` and the solver reads it only in `answerable`" },
      { anchor: "more-turn-words.md#stacked-questions", quote: "As there, you never need it: `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` are the same request, and the second shows the raised voice.", why: "the reader marks every claim term of the second with `edge:tone … mark ?`, so the two do not read the same" },
      { anchor: "more-turn-words.md#command-property", quote: "Put the [command word](/speech-moves#speech-act-beginner) `yol` before a `/ɡ/` word with no verb.", why: "the verbless command (`yol guyulom.`) is accepted and has no construction id of its own for a row to name" },
    ],
  },
} satisfies GrammarFile;
