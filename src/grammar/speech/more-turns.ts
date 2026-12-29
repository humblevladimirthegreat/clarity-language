// The rows of more-turn-words.md (the speech family): what the engines do today (filled in P2 of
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
      reader: {
        prompt: "The same `y-` act twice is one act said more insistently: `y-prohibition | y-prohibition` = *Don't. I mean it.*; `y-question | y-question` = *I really need to know: …?*",
        says: [
          { anchor: "more-turn-words.md#doubled-act", says: "A doubled act word = a more insistent act, also in a calm voice.", name: "doubled-act-word" },
        ],
      },
      placement: {
        scope: "sentence",
        positions: [
          { name: "act", slot: { roles: ["act"] }, min: 1, max: 1 },
          { name: "echo", slot: { roles: ["act"] }, min: 1, max: 1 },
        ],
      },
      whenAct: { agree: "word" },
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#doubled-act", quote: "In Ageben you say the act word twice among the opening `/y/` words." },
        { anchor: "more-turn-words.md#doubled-act", quote: "The repeat never cancels it, so two prohibition words still forbid." },
        { anchor: "more-turn-words.md#insisting", quote: "act word | say it twice ([doubling an act word](#doubled-act)) | `yul yul vozuyul.`" },
      ],
      agentText: [
        { anchor: "more-turn-words.md#doubled-act", says: "the act word said twice among the opening `/y/` words = the same act, more insistent; the repeat never cancels it (two `yul` still forbid).", name: "act-word-said" },
        { anchor: "more-turn-words.md#doubled-act", says: "`yal yal` insisted statement, `yel yel` pressing question, `yol yol` urgent command, `yul yul` emphatic prohibition.", name: "insisted-statement-pressing" },
        { anchor: "more-turn-words.md#doubled-act", says: "Both words take the same ending: `yom yom` insistent plea, `yur yur` really, hold off for now.", name: "both-words-take" },
        { anchor: "more-turn-words.md#doubled-act", says: "Contrast: `yul vozuyul.` = Don't sneak; `yul yul vozuyul.` = Don't sneak, I mean it.", name: "contrast-don-t" },
        { anchor: "more-turn-words.md#insisting", says: "how each kind of `/y/` word insists, beyond a tone mark (voice only, on any turn word): act word said twice (#doubled-act, `yul yul vozuyul.`); polar word a tone mark in front or the same word twice (`yel zazozon vowurol. yuol yuol.`, questions#polar-particle); reaction a degree word before it, as a content word (`welazem yemem.`); call nothing more, the person called is not more or less called." },
      ],
      accept: [{ text: "yul yul vozuyul.", teach: true }, "yul yul zazozon vowurol.", { text: "yol yol vabuvul dubogal.", teach: true }, { text: "yel yel zazozon vowurol.", teach: true }, { text: "yal yal zazozon vowurol.", teach: true }, "yom yom vabuvul dubogal.", "yur yur dubogal vabuvul."],
      reject: [],
      choose: [
        { anchor: "more-turn-words.md#doubled-act", name: "use-it-most", picks: [{ form: "the doubled act word, there most of all", when: "a missed *don't* would be dangerous" }] },
        { anchor: "more-turn-words.md#doubled-act", name: "alone-is-usually", picks: [{ form: "usually left out", when: "a single `yal`" }, { form: "always written", when: "`yal yal`" }] },
      ],
    },
    {
      id: "sentence.leftEdge.ForceStack",
      shape: "placement",
      summary: "two different act words: the outer is the real act, the inner how it sounds",
      reader: "Two different `y-` acts in a row: the first is what the turn really does, the second only how it sounds. `y-command | y-question` = a request phrased as a question (*Could you…?*); `y-prohibition | y-command` = a sarcastic dare (*Go ahead, try it*, meaning don't); `y-command | y-soft-question` = an order dressed as a gentle ask.",
      placement: {
        scope: "sentence",
        positions: [
          { name: "act", slot: { roles: ["act"] }, min: 1, max: 1 },
          { name: "sound", slot: { roles: ["act"] }, min: 1, max: 1 },
        ],
      },
      predicate: "stackKind",
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#stacked-acts", quote: "Two different act words say both: the *first* is what you really do, and the *second* is how it sounds." },
        { anchor: "more-turn-words.md#stacked-acts", quote: "The listener always knows the real act from the first word, and answers that act." },
        { anchor: "more-turn-words.md#stacked-acts", quote: "The second word only says how the turn sounds and never moves the verb." },
        { anchor: "more-turn-words.md#stacked-acts", quote: "`yul yel` puts the prohibition first, so it forbids and only sounds like a question:" },
        { anchor: "word-reach.md#earlier-covers-later", quote: "Of two different act words, the first is the act you really do and covers the second: `yol yel vabuvul dubogal zawan.` is a request, *Could you punch the box?* ([stacking two act words](more-turn-words.md#stacked-acts))." },
        { anchor: "word-reach.md#doubling", quote: "Two different act words aren't a doubling: they follow *text* order, and the first is the act you really do." },
      ],
      agentText: [
        { anchor: "more-turn-words.md#stacked-acts", says: "two different act words in a row, one rule for every pair: the first = what you really do (the listener answers that act, and the body takes its default order); the second = how it sounds and never moves the verb; each word's ending grades its own word (first = how firmly you really mean the act, second = how it sounds); the first is always written, even `yal` (without it the second word is the act).", name: "two-different-act" },
        { anchor: "more-turn-words.md#stacked-acts", says: "`yol yul vabuvul dubogal.` (verb first) vs `yul yol dubogal vabuvul.` (verb late); `yul yol` with `yul` missed = still a command (`yol dubogal vabuvul.`); only the late verb shows the loss. 4×4 table by first word: what the listener owes = nothing after `yal`, an answer after `yel`, the act after `yol`, not doing it after `yul`; diagonal = doubled act word (#doubled-act).", name: "verb-first-vs" },
        { anchor: "more-turn-words.md#stacked-acts", says: "Named cells: `yal yel` rhetorical question (`yal yel ?zar vegemal.` = Who cares?, nobody does; no reply owed), `yal yol` *Note that…*, `yal yul` said anyway, `yel yal` quiz (`yel yal ?zar dubogal vabuvul.`, you know the answer), `yel yol` question demanded as an order, `yel yul` question that hopes for *no*, `yol yal` order stated as fact, `yol yel` request (*Could you…?*), `yol yul` teasing (do), `yul yal` house rule, `yul yel` *Must you?* (forbids; no answer owed), `yul yol` sarcastic (don't).", name: "named-cells-rhetorical" },
        { anchor: "more-turn-words.md#stacked-acts", says: "Ending pairs: `yom yel` soft request that sounds like a question; `yol yem` firm command that sounds like a gentle ask; `yol yom` a *please* that is not optional; `yom yol` soft offer; `yor yal` rule for now; `yum yal` soft norm; `yul yur` firm *no* that sounds like *not yet*; `yam yel` musing; `yar yel` rhetorical for now; `yal yem` sounds like idle wondering; `yal yer` sounds like a check; `yem yal` gentle quiz. ≠ check-back (`yel yaol` after a claim), which asks the listener to confirm.", name: "ending-pairs-soft" },
        { anchor: "word-reach.md#earlier-covers-later", saidBy: "slot.newMember (src/grammar/joins/clauses.ts)" },
        { anchor: "word-reach.md#doubling", says: "Two different act words are not doubling: text order, the first is the act really done." },
      ],
      accept: [
        { text: "yol yel vabuvul dubogal zawan.", teach: true },
        { text: "yol yul vabuvul dubogal.", teach: true },
        { text: "yul yol dubogal vabuvul.", teach: true },
        { text: "yul yal zayan dubogal vabuvul.", teach: true },
        { text: "yom yel vabuvul dubogal zawan.", teach: true },
        { text: "yel yol ? zawan vudurul.", teach: true },
        { text: "yul yel ? zawan vudurul.", teach: true },
      ],
      reject: [],
      noTeaching: { "word-reach.md#doubling": "The section states that two different act words are no doubling but shows no stacked pair; its example, yol yel vabuvul dubogal zawan., stands in word-reach.md#earlier-covers-later." },
    },
    {
      id: "sentence.leftEdge.ForceAnswer",
      shape: "placement",
      summary: "yal yel rhetorical question",
      reader: "`y-statement | y-question` before a body is a rhetorical question: the speaker asserts the obvious answer and asks for no reply (`y-statement | y-question | z-wh | v-care` = *Who cares?*, nobody does).",
      placement: {
        scope: "sentence",
        positions: [
          { name: "statement", slot: { roles: ["act"] }, min: 1, max: 1 },
          { name: "question", slot: { roles: ["act"] }, min: 1, max: 1 },
        ],
      },
      whenAct: { act: { roots: ["and"] }, inner: { roots: ["orExactlyOne"] } },
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#stacked-acts", quote: "The body is an ordinary yes/no question or fill-ask, in a statement's default order:" },
        { anchor: "more-turn-words.md#stacked-acts", quote: "`yal yel ? zazozon vowurol.` is *Doesn't Azozon walk?* (of course Azozon does)." },
        { anchor: "more-turn-words.md#stacked-acts", quote: "**`yal`** (nothing) | **`yal yal`** insisted: *I'm telling you…* | **`yal yel`** rhetorical question: *Who cares?* | **`yal yol`** *Note that…* | **`yal yul`** said anyway: *I won't even mention that he lied.*" },
      ],
      agentText: [
        { anchor: "more-turn-words.md#stacked-acts", saidBy: "sentence.leftEdge.ForceStack#named-cells-rhetorical" },
        { anchor: "more-turn-words.md#stacked-acts", saidBy: "sentence.leftEdge.ForceStack#ending-pairs-soft" },
      ],
      accept: [{ text: "yal yel ?zar vegemal.", teach: true }, { text: "yal yel ? zazozon vowurol.", teach: true }, { text: "yam yel ?zar vegemal.", teach: true }, "yal yel zar vegemal."],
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
          { name: "question", slot: { roles: ["act"] }, min: 1, max: 1 },
          { name: "statement", slot: { roles: ["act"] }, min: 1, max: 1 },
        ],
      },
      whenAct: { act: { roots: ["orExactlyOne"] }, inner: { roots: ["and"] } },
      reads: { class: "frame:force", family: "force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#stacked-acts", quote: "In `yel yal`, the **quiz**, you already hold the answer and want the other person to say it, and the body takes a question's default order:" },
        { anchor: "more-turn-words.md#stacked-acts", quote: "Order picks the act: `yel yal ? zazozon vowurol.` asks *Does Azozon walk?* (you say it), and `yal yel ? zazozon vowurol.` is the rhetorical *Doesn't Azozon walk?*" },
      ],
      agentText: [
        { anchor: "more-turn-words.md#stacked-acts", saidBy: "sentence.leftEdge.ForceStack#named-cells-rhetorical" },
      ],
      accept: [{ text: "yel yal ?zar dubogal vabuvul.", teach: true }, { text: "yel yal ? zazozon vowurol.", teach: true }],
      reject: [],
      differ: [["yel yal ? zazozon vowurol.", "yal yel ? zazozon vowurol."]],
    },
    // The rhetorical question is a value on the act's `edge:force` frame, not a frame of its own: the resolver sets
    // the ask kind `rhetorical` on a turn with a question tone whose act word is not a question word (the utterance
    // exit in src/parse/resolve.ts, `isQuestionForce`), and the reader writes it as `values.ask` (src/interpret/read.ts).
    {
      id: "force.ask.rhetorical",
      shape: "predicate",
      slots: [{ roles: ["act"] }],
      predicate: "isQuestionForce",
      reads: { class: "frame:force", family: "force", classKey: "ask:rhetorical", values: { ask: "rhetorical" } },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#stacked-acts", quote: "In `yal yel`, the **rhetorical question**, you think the answer is obvious." },
      ],
      accept: [{ text: "yal yel ?zar vegemal.", teach: true }, { text: "yal yel ? zazozon vowurol.", teach: true }],
      reject: [],
      differ: [["yel zar vegemal.", "yal yel ?zar vegemal."]],
    },

    // ---- a call or reaction described (more-turn-words.md#describe-turn-word) ----
    // `/w/` right before a reaction: a `/y/` word that is not a call, an act word or a polar word, which no slot names
    // (the parser's `turnWord` rule picks it out; the trace names a reaction's node `reaction`).
    {
      id: "sentence.reaction.W",
      shape: "partner",
      summary: "/w/ degree right before a reaction",
      slots: [{ roles: ["act"] }],
      partner: { side: "before", need: "optional", adjacent: true, slot: { roles: ["nextDescriber"] } },
      predicate: "turnWord",
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#describe-turn-word", quote: "A reaction can also take a [degree word](/very-and-slightly#grading-a-quality) right before it, to say how strongly it holds." },
        { anchor: "more-turn-words.md#describe-turn-word", quote: "A degree word grades the word right after it, so here it grades the reaction." },
        { anchor: "more-turn-words.md#insisting", quote: "reaction | a [degree word](/very-and-slightly#grading-a-quality) before it, as on any content word | `welazem yemem.`" },
      ],
      agentText: [
        { anchor: "more-turn-words.md#describe-turn-word", says: "A reaction also takes a degree word right before it = how strongly the reaction holds: `yemem.` = Amazing! vs `welazem yemem.` = Truly amazing!", name: "reaction-also-takes" },
        { anchor: "more-turn-words.md#describe-turn-word", says: "Degree word = the reaction itself; tone mark = how you sound saying it; the two can go together.", name: "degree-word-reaction" },
        { anchor: "more-turn-words.md#insisting", saidBy: "sentence.leftEdge.ForceEcho" },
      ],
      accept: [{ text: "welazem yemem.", teach: true }, { text: "yemem.", teach: true }, { text: "welazem glugomam yuburol.", teach: true }, "welazem !yemem."],
      reject: [],
      // A house-cast root on `-r` is written by the name (`thingLeaf`, src/realize/terms.ts).
      prefer: { preferSlot: "beforeHost", realize: "thingLeaf" },
      differ: [["yemem.", "welazem yemem."]],
    },
    // A `gl-` adjective before a reaction; a call's is `sentence.turnWord.glAdj` (src/grammar/clause/modifiers.ts).
    {
      id: "sentence.reaction.glAdj",
      shape: "placement",
      summary: "gl- adjective before a reaction",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
          { name: "reaction", slot: { roles: ["act"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "more-turn-words.md#describe-turn-word", quote: "In Ageben, a call or a reaction takes an adjective *before* it, with [`gl-`](/left-bound-adjectives#left-bound-adjectives), the way a noun does." },
        { anchor: "more-turn-words.md#describe-turn-word", quote: "A `gl-` adjective describes the noun that follows it, and here the call or the reaction stands where that noun would." },
      ],
      agentText: [
        { anchor: "more-turn-words.md#describe-turn-word", says: "a call or a reaction takes an adjective before it with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}, the way a noun does (`glolamam yalazun.` = Dear Alazun!, `glugomam yuburol.` = Happy birthday!); the adjective's `/w/` and `/b/` come along as usual (`welazem glugomam yuburol.`: the degree word grades the adjective)." },
      ],
      accept: [{ text: "glugomam yuburol.", teach: true }, { text: "welazem glugomam yuburol.", teach: true }, "glonumul yodozel."],
      reject: [],
    },
    // `turnWordModifier`'s call half: `enforceTurnWordMods` (src/parse/enforce-structure.ts) runs it by `enforceAfterRow`
    // on the last `/w/` before each call of the parsed left edge.
    {
      id: "turnWordModifier",
      shape: "partner",
      rejection: "turnWordModifier",
      slots: [{ roles: ["nextDescriber"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["act"], endings: ["named"] } },
      status: "open",
      note: "The person called is not more or less called.",
      advice: "Grade a reaction with `/w/`; a call takes no degree word (`yalazun.`, or an adjective with `gl-`: `glolamam yalazun.`).",
      message: "/w/ goes before a reaction, not a call",
      cite: [
        { anchor: "more-turn-words.md#describe-turn-word", quote: "A call takes none: the person you call is not more or less called." },
        { anchor: "more-turn-words.md#insisting", quote: "call | only a louder voice: the person you call is not more or less called | `yalazun.`" },
      ],
      agentText: [
        { anchor: "more-turn-words.md#insisting", saidBy: "sentence.leftEdge.ForceEcho" },
        { anchor: "more-turn-words.md#describe-turn-word", template: "partner", name: "partner" },
      ],
      accept: ["welazem glolamam yalazun.", { text: "welazem yemem.", teach: true }],
      reject: ["welazem yalazun."],
    },
    // A number cheer or a span under `/y/` takes no describing word at all, a rule of its own with an id of its own,
    // since a message about calls misleads there: no slot names a number word or a writing span, so
    // `enforceTurnWordMods` raises it.
    {
      id: "turnWordBare",
      shape: "word",
      rejection: "turnWordBare",
      slots: [{ roles: ["act"] }],
      predicate: "enforceTurnWordMods",
      status: "open",
      note: "A number cheer already carries its own size, and a span's inside is not graded.",
      advice: "Leave a number cheer or a `/y/` span bare.",
      message: "a number cheer or a span under /y/ takes no gl-, /ɡ/, or /w/",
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
      slots: [{ roles: ["nextDescriber"] }, { roles: ["act"] }],
      onFailure: { at: ["Force", "Polar"], before: [{ tokens: ["W"] }] },
      status: "open",
      note: "Firm and soft already grade the act, and the polar word has its own strengths.",
      advice: "Grade the act with its ending (`yom`, `yor`), not with `/w/`.",
      cite: { anchor: "more-turn-words.md#describe-turn-word", quote: "A reaction can also take a [degree word](/very-and-slightly#grading-a-quality) right before it, to say how strongly it holds." },
      accept: [],
      reject: ["welazem yel zazozon vowurol.", "welazem yaol."],
    },
    // Anything between two stacked act words (D-59): the parse stops at the second act word.
    {
      id: "reserved.betweenStackedActs",
      shape: "predicate",
      rejection: "turnMidSentence",
      slots: [{ roles: ["act"] }, { roles: ["act"] }],
      predicate: "diagnoseParseError",
      status: "closed",
      decision: "D-59",
      advice: "Put nothing between the two act words; a call, a reaction or a hook goes before the first.",
      cite: [{ anchor: "more-turn-words.md#stacked-acts", quote: "A stack has two act words at most, with nothing between them." }],
      agentText: [
        { anchor: "more-turn-words.md#stacked-acts", says: "Two act words at most, nothing between them (D-59); a call, a reaction or a hook goes before the first (`yalazun yol yel vabuvul dubogal.`)." },
      ],
      accept: [],
      reject: ["yel al yol zazozon vowurol."],
    },
    // A third opening act word (D-59): the parse stops at it, right after the two of the stack (`diagnoseParseError`,
    // src/parse/enforce.ts). `turnMidSentence`'s message would mislead here, since no body stands before the word.
    {
      id: "actStackThird",
      shape: "predicate",
      rejection: "actStackThird",
      slots: [{ roles: ["act"] }, { roles: ["act"] }, { roles: ["act"] }],
      onFailure: { at: ["Force"], before: [{ tokens: ["Force"] }, { tokens: ["Force"] }] },
      status: "closed",
      decision: "D-59",
      advice: "Keep two act words: the real act, then how it sounds (`yul yul vowurol.`).",
      message: "a stack has two act words at most: the first is the real act and the second how it sounds, so a third has nothing left to say",
      cite: [{ anchor: "more-turn-words.md#stacked-acts", quote: "A stack has two act words at most, with nothing between them." }],
      agentText: [
        { anchor: "more-turn-words.md#stacked-acts", saidBy: "reserved.betweenStackedActs" },
      ],
      accept: ["yul yul vowurol.", { text: "yol yel vabuvul dubogal zawan.", teach: true }],
      reject: ["yul yul yul vowurol.", "yel yol yal zazozon vowurol."],
    },
    // A `/b/` right after a call or a reaction (D-43) is not hosted by it: it starts the body as the one who receives,
    // and a body of that one noun, with no sentence before it, is a short reply with nothing to answer
    // (`enforceVerbless`, the row `shortReplyNoSentence` of src/grammar/fill-ask.ts).
    {
      id: "reserved.bOnTurnWord",
      shape: "predicate",
      rejection: "shortReplyNoSentence",
      slots: [{ roles: ["act"] }, { roles: ["extraNoun"] }],
      predicate: "enforceVerbless",
      status: "closed",
      decision: "D-43",
      advice: "Say who or what you react to with a hook and `/b/` (`yohumal ol blazozon.`); a `/b/` right after a call or a reaction starts the body as the one who receives (`yalazun bazozon vezuyol.`).",
      cite: [{ anchor: "more-turn-words.md#describe-turn-word", quote: "A bare `/b/` there would start the body as the person who receives." }],
      agentText: [
        { anchor: "more-turn-words.md#describe-turn-word", says: "Who or what you react to = a hook and `/b/` after the reaction: `yohumal ol blazozon.` = Hooray for Azozon; a bare `/b/` there would start the body as the person who receives." },
      ],
      accept: [],
      reject: ["yohumal bazozon.", "yalazun bazozon."],
    },
  ],
  prose: {
    judged: ["more-turn-words.md"],
    noise: [
      { anchor: "more-turn-words.md#doubled-act", quote: "`yal` is usually left out, but `yal yal` is always written, because the emphasis is in the repeat: `yal yal zazozon vowurol.` (*I'm telling you, Azozon walks.*)", why: "a style note: a bare body is a plain statement, so leaving out the doubled `yal` gives another sentence, not an error" },
      { anchor: "more-turn-words.md#stacked-acts", quote: "Only its late verb, which is not a command's default order, shows that a word was lost.", why: "how a listener notices a lost word; no form is ruled out" },
      { anchor: "more-turn-words.md#stacked-acts", quote: "`yul yur` is a firm prohibition: it sounds like the *hold off* of `yur` and means *no*.", why: "*no* is the meaning the pair gives, not an absolute" },
      { anchor: "more-turn-words.md#stacked-acts", quote: "The first word is always written, even `yal`.", why: "without it the turn is the plain act of the second word, as the next sentence says; another sentence, not an error" },
      { anchor: "more-turn-words.md#command-property", quote: "The listener is the unstated subject, and the pair reads *be ADJ!* (*be* plus the adjective), as a [verbless statement](/predication#classification-property) does: there, a noun and a `/ɡ/` word with no verb say that someone *is* the quality.", why: "says what the verbless statement means (predication.md's construction); no form is ruled out" },
      { anchor: "more-turn-words.md#turn-words-further", quote: "Two different act words in a row say what you really do and how it sounds, and one rule reads every pair, the rhetorical question and the quiz among them.", why: "the page's lead; the rule is #stacked-acts" },
      { anchor: "more-turn-words.md#insisting", quote: "A tone mark, like the [question tone](/questions#question-tone) `?`, changes only your voice, and any turn word can take one.", why: "restates tone-marks.md's rule that a mark is voice only, as the frame for the table" },
      { anchor: "more-turn-words.md#stacked-acts", quote: "One rule reads every pair:", why: "introduces the list whose items the rows cite" },
      { anchor: "more-turn-words.md#stacked-endings", quote: "`yal yem` and `yal yer` keep the firm claim and only sound like wondering or checking, so in both you already hold the answer.", why: "reads two pairs by the ending rule; no form is ruled out" },
      { anchor: "more-turn-words.md#intermediate-pick-one", quote: "Two different act words stack as one sarcastic turn; repeating **`yol`** only insists on the command.", why: "a practice answer restating the doubled and stacked act words" },
      { anchor: "more-turn-words.md#intermediate-pick-one", quote: "*Who laughs?* (nobody does; no reply is owed) `yal yel ?zar valamal.` or `yel yal ?zar valamal.`", why: "a practice answer's gloss" },
    ],
    pending: [
      { anchor: "more-turn-words.md#stacked-acts", quote: "The listener may still reply to a rhetorical question, but no reply is owed.", why: "no solver field says a reply is owed; the reading gives `values.ask` `rhetorical` and the solver reads it only in `answerable`" },
      { anchor: "more-turn-words.md#command-property", quote: "Put the [command word](/speech-moves#speech-act-beginner) `yol` before a `/ɡ/` word with no verb.", why: "the verbless command (`yol guyulom.`) is accepted and has no construction id of its own for a row to name" },
    ],
  },
  claimedPages: ["more-turn-words.md"],
  claims: [
    { cite: { anchor: "more-turn-words.md#doubled-act", quote: "Both words take the same ending: **`yom yom`** is an insistent plea (*please, please…*), and **`yur yur`** is *really, hold off for now*." }, works: "yom … zawan vowurol.", fill: [{ set: "closed.stance", root: "please" }] },
    { cite: { anchor: "more-turn-words.md#doubled-act", quote: "Both words take the same ending: **`yom yom`** is an insistent plea (*please, please…*), and **`yur yur`** is *really, hold off for now*." }, works: "… vowurol zawan.", fill: [[{ set: "closed.stance", root: "please" }, { set: "closed.stance", root: "please" }], [{ set: "closed.stance", root: "holdOff" }, { set: "closed.stance", root: "holdOff" }]] },
    { cite: { anchor: "more-turn-words.md#doubled-act", quote: "Both words take the same ending: **`yom yom`** is an insistent plea (*please, please…*), and **`yur yur`** is *really, hold off for now*." }, untestable: "That two endings make a pair of acts and not one act doubled: the parser takes both, and a claim asks only whether it does." },
    { cite: { anchor: "more-turn-words.md#doubled-act", quote: "With no body, a doubled question word presses about what was just said, as a single one asks: `yel yel.` is *What?!*" }, works: "zazozon vowurol. ….", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }]] },
    { cite: { anchor: "more-turn-words.md#doubled-act", quote: "With no body, a doubled question word presses about what was just said, as a single one asks: `yel yel.` is *What?!*" }, works: "zazozon vowurol. ….", fill: [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }] },
    { cite: { anchor: "more-turn-words.md#doubled-act", quote: "With no body, a doubled question word presses about what was just said, as a single one asks: `yel yel.` is *What?!*" }, given: "yel zazozon vowurol. …. yuol.", follows: "zazozon vowurol vul.", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }]] },
    { cite: { anchor: "more-turn-words.md#doubled-act", quote: "With no body, a doubled question word presses about what was just said, as a single one asks: `yel yel.` is *What?!*" }, untestable: "That saying it twice presses: how strongly a question asks is nothing the solver could answer from." },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "When its first word asks, a pair with no body asks about what was just said, and the second word still says how it sounds: `yel yul.` hopes for *no* (*Not really?*)." }, works: "zazozon vowurol. ….", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { group: "actWord" }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }, { group: "actWord" }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }, { group: "actWord" }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "When its first word asks, a pair with no body asks about what was just said, and the second word still says how it sounds: `yel yul.` hopes for *no* (*Not really?*)." }, given: "… zazozon vowurol. yaol.", follows: "zazozon vowurol.", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { group: "actWord" }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }, { group: "actWord" }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }, { group: "actWord" }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "When its first word asks, a pair with no body asks about what was just said, and the second word still says how it sounds: `yel yul.` hopes for *no* (*Not really?*)." }, given: "… zazozon vowurol. yuol.", notFollows: "zazozon vowurol.", answer: "no", yesFrom: "zazozon vowurol.", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { group: "actWord" }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }, { group: "actWord" }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }, { group: "actWord" }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "When its first word asks, a pair with no body asks about what was just said, and the second word still says how it sounds: `yel yul.` hopes for *no* (*Not really?*)." }, untestable: "That a pair with no body asks about the sentence just before it: the solver does not yet read a question with no body, a pair or a lone `yel`, so a *yes* or a *no* after one tells it nothing about that sentence." },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "When its first word asks, a pair with no body asks about what was just said, and the second word still says how it sounds: `yel yul.` hopes for *no* (*Not really?*)." }, untestable: "That the second word says how the question sounds, so that `yel yul.` hopes for *no*: how a turn sounds and what its speaker hopes for are no question of any tool." },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A pair whose first word states, commands or forbids needs a body, since that first word is the act and has nothing to act on." }, refused: "zazozon vowurol. ….", by: "actNoBody", fill: [[{ group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }, { group: "actWord" }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A pair whose first word states, commands or forbids needs a body, since that first word is the act and has nothing to act on." }, works: "… zazozon vowurol.", fill: [[{ group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }, { group: "actWord" }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A pair whose first word states, commands or forbids needs a body, since that first word is the act and has nothing to act on." }, refused: "zazozon vowurol. ….", by: "actNoBody", fill: [[{ group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }], [{ group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }], [{ group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A pair whose first word states, commands or forbids needs a body, since that first word is the act and has nothing to act on." }, works: "zazozon vowurol. ….", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["abstract"] }, { group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }], [{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["resume"] }, { group: "actWord", only: [{ said: "whose first word states, commands or forbids", roots: ["and", "rankMore", "not"] }] }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A pair whose first word states, commands or forbids needs a body, since that first word is the act and has nothing to act on." }, given: "… zazozon vowurol.", follows: "zazozon vowurol.", fill: [[{ group: "actWord", only: [{ said: "whose first word states", roots: ["and"] }] }, { group: "actWord", only: [{ said: "whose first word states", roots: ["and"] }] }]] },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A pair whose first word states, commands or forbids needs a body, since that first word is the act and has nothing to act on." }, untestable: "That such a pair states, commands or forbids what its body says: the solver leaves out a command and a prohibition, and a statement whose second word is another act (`yal yel zazozon vowurol.`), so it draws something only from a pair of two stating words. The parser shows only that the first word decides: with the same two words the other way round, so that the first one asks, the pair stands with no body." },
    { cite: { anchor: "more-turn-words.md#stacked-acts", quote: "A pair whose first word states, commands or forbids needs a body, since that first word is the act and has nothing to act on." }, untestable: "That the act has nothing to act on without a body: it is the reason for the rule, and no question of the solver asks what an act is about." },
    { cite: { anchor: "more-turn-words.md#every-pair", quote: "`yul yel` puts the prohibition first, so it forbids and only sounds like a question:" }, works: "yul yel ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "more-turn-words.md#every-pair", quote: "`yul yel` puts the prohibition first, so it forbids and only sounds like a question:" }, refused: "zazozon vowurol. ….", by: "actNoBody", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "not", endings: ["concrete"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }]] },
    { cite: { anchor: "more-turn-words.md#every-pair", quote: "`yul yel` puts the prohibition first, so it forbids and only sounds like a question:" }, works: "zazozon vowurol. ….", fill: [[{ roles: ["act"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete"] }, { roles: ["act"], set: "parser.JOIN_SERIES", root: "not", endings: ["concrete"] }]] },
    { cite: { anchor: "more-turn-words.md#every-pair", quote: "`yul yel` puts the prohibition first, so it forbids and only sounds like a question:" }, untestable: "That `yul yel` forbids, and that the question is only how it sounds: a prohibition states nothing the solver could answer from. The parser shows only that the pair is no question, since a pair that asks can stand with no body and this one can't." },
  ],
  summaries: {
    texts: [
      { anchor: "more-turn-words.md#command-property", says: "`yol` + a `/ɡ/` word with no verb = *be ADJ!*; the listener is the unstated subject, read as a verbless statement is (`zawan guyulom.` = You are careful → `yol guyulom.` = Be careful!).", name: "word-with-no", kind: "pending", why: "the verbless command (`yol guyulom.`) is accepted and has no construction id of its own for a row to name" },
      { anchor: "more-turn-words.md#command-property", says: "The `/ɡ/` word takes the verb's place in the default order, so it comes first; name the listener after it to address one person (`yol guyulom zawan`).", name: "word-takes-verb", kind: "pending", why: "the engine accepts `yol guyulom zawan.`, but the verbless command has no construction id of its own for a row to name" },
      { anchor: "more-turn-words.md#command-property", says: "`yul` + the `/ɡ/` word = *don't be ADJ* (`yul gonumul.` = Don't be angry!).", name: "word-don-t", kind: "pending", why: "the verbless prohibition (`yul gonumul.`) is accepted and, like the verbless command, has no construction id of its own for a row to name" },
    ],
    order: [
      { anchor: "more-turn-words.md#doubled-act", order: ["sentence.leftEdge.ForceEcho#act-word-said", "sentence.leftEdge.ForceEcho#insisted-statement-pressing", "sentence.leftEdge.ForceEcho#both-words-take", "sentence.leftEdge.ForceEcho#contrast-don-t", "choose sentence.leftEdge.ForceEcho#use-it-most", "choose sentence.leftEdge.ForceEcho#alone-is-usually", "turnMidSentence (src/grammar/speech/turns.ts)", "reading.bareQuestion (src/grammar/questions/core.ts)", "reader sentence.leftEdge.ForceEcho#doubled-act-word"] },
      { anchor: "more-turn-words.md#stacked-acts", order: ["sentence.leftEdge.ForceStack#two-different-act", "reserved.betweenStackedActs", "reading.bareQuestion (src/grammar/questions/core.ts)", "sentence.leftEdge.ForceStack#verb-first-vs", "sentence.leftEdge.ForceStack#named-cells-rhetorical", "sentence.leftEdge.ForceStack#ending-pairs-soft"] },
      { anchor: "more-turn-words.md#command-property", order: ["pending#word-with-no", "pending#word-takes-verb", "choose sentence.leftEdge.Force (src/grammar/speech/turns.ts)", "pending#word-don-t"] },
      { anchor: "more-turn-words.md#describe-turn-word", order: ["sentence.reaction.glAdj", "sentence.reaction.W#reaction-also-takes", "turnWordModifier#partner", "sentence.reaction.W#degree-word-reaction", "reserved.bOnTurnWord"] },
      { anchor: "more-turn-words.md#insisting", order: ["sentence.leftEdge.ForceEcho"] },
    ],
  },
} satisfies GrammarFile;
