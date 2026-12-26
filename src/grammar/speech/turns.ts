// The rows of speech-moves.md and firm-soft.md (the speech family): turn words, calls, reactions and acts; what the
// engines do today (filled in P2 of grammar-tables-speech-dependents).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/speech/turns.ts",
  constructions: [
    // ---- the turn: its left edge, then its body (sentence-rules.ts `leftEdge`, `edgeBody`) ----
    // `classKeyOf` reads both sentence shapes as `body:sentence` (classes.ts SENTENCE).
    {
      id: "sentence.sentence.leftEdge",
      shape: "placement",
      summary: "turn cluster before the body",
      taughtAt: "speech-moves.md#vocative",
      at: ["sentenceStart"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "turnWords", slot: { roles: ["act"] }, min: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      reads: { class: "structure", classKey: "body:sentence" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#who-acts-and-the-action", quote: "A period ends the statement, so these two words are already a whole sentence." },
        { anchor: "speech-moves.md#vocative", quote: "The call can be the whole turn or come before a clause." },
      ],
      noTeaching: {
        "clause.md#who-acts-and-the-action": "clause.md cites only that a period ends a statement; a statement there carries no turn word, and the turn cluster is taught at speech-moves.md#vocative.",
      },
      accept: [{ text: "yalazun.", teach: true }, { text: "yalazun. zawan vowurol.", teach: true }, "yemel."],
      reject: [],
    },
    {
      id: "sentence.sentence.edgeBody",
      shape: "placement",
      summary: "body after a turn cluster",
      taughtAt: "speech-moves.md#speech-act-statement-question-command",
      at: ["sentenceStart"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "turnWords", slot: { roles: ["act"] }, min: 1 },
          { name: "body", rest: true, min: 1 },
        ],
      },
      reads: { class: "structure", classKey: "body:sentence" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#who-acts-and-the-action", quote: "A period ends the statement, so these two words are already a whole sentence." },
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Every act word is `y`, a vowel, and `-l`, and you put it immediately before the body:" },
      ],
      noTeaching: {
        "clause.md#who-acts-and-the-action": "clause.md cites only that a period ends a statement; a statement there carries no turn word, and a body after a turn word is taught at speech-moves.md#speech-act-statement-question-command.",
      },
      accept: [{ text: "yol vowurol.", teach: true }, "yel zodozel vowurol."],
      reject: [],
    },
    // A turn word after a body word. Raised only after the parse fails, at the token where it stopped
    // (`diagnoseParseError`, enforce.ts: a `Force`, `Polar`, `Vocative` or `Interjection` token after a token that is none
    // of those), which still runs its code; `onFailure` states it on the failed stream.
    {
      id: "turnMidSentence",
      shape: "predicate",
      rejection: "turnMidSentence",
      onFailure: { at: ["Force", "Polar", "Vocative", "Interjection"], before: [{ tokens: ["Force", "Polar", "Vocative", "Interjection"], not: true }] },
      slots: [{ roles: ["act"] }],
      status: "allowed",
      message: "a /y/ word starts a turn, before its body; end the sentence before it with a period",
      cite: [
        { anchor: "speech-moves.md#turn-y", quote: "A `/y/` word starts a new turn, so the `/y/` words go at the start of the turn, before its **body** (the subject, object, verb, and the rest of the clause)." },
        { anchor: "speech-moves.md#turn-y", quote: "One after `vowurol` would come after a finished body, so it would never belong to that body: it would start the next turn." },
        { anchor: "speech-moves.md#turn-y", quote: "A period closes the body." },
        { anchor: "clause-sequence.md#clause-sequence", quote: "An act word, the `/y/` word that names the act (a command, a question), goes before the first clause only, and the later clauses leave it out:" },
        { anchor: "speech-moves.md#vocative", quote: "Like every `/y/` word, the call goes before the clause, so it comes before the stance word too." },
        { anchor: "more-turn-words.md#doubled-act", quote: "In Ageben, repeat only the opening act word." },
        { anchor: "dependents.md#dependent-clauses", quote: "Don't open it with `/y/`, because it isn't a new turn, and the stand-in's vowel already says what kind of content it is (`a` for *that …*)." },
        { anchor: "speech-moves.md#turn-edge", quote: "A `/y/` word after the body isn't part of this opening: it [starts the next turn](#turn-y)." },
        { anchor: "speech-moves.md#continue-x", quote: "Compare a [`/y/`](#turn-y) word in the same place. It starts a new speech move, and that move has its own act:" },
      ],
      agentText: [
        { anchor: "clause-sequence.md#clause-sequence", says: "All the clauses share one speech act: an act word on `/y/` goes before the first clause only (`yol vehohel xan vowurol.`)." },
        { anchor: "dependents.md#dependent-clauses", says: "Inner sentence: no `/y/`; where English drops who does its verb (*wants to walk*), write the name again as its `/z/`; with no `/z/` word it says nothing about who does it, like any sentence (no-subject.md#no-subject)." },
        { anchor: "speech-moves.md#turn-y", says: "A `/y/` word starts a new turn → `/y/` words sit at the turn's start, before the body (subject, object, verb, rest of the clause).", name: "word-starts-new" },
        { anchor: "speech-moves.md#turn-y", says: "A `/y/` word after a finished body never belongs to that body: it starts the next turn.", name: "word-after-finished" },
        { anchor: "speech-moves.md#turn-y", says: "A period closes the body; spoken, a period = a rest, one silent beat.", name: "period-closes-body" },
        { anchor: "speech-moves.md#vocative", says: "Like every `/y/` word, the call goes before the clause, so before a stance word too." },
        { anchor: "speech-moves.md#turn-edge", says: "A `/y/` word after the body starts the next turn (#turn-y)." },
        { anchor: "speech-moves.md#continue-x", says: "an `/x/` word continues the speech move already started instead of starting a new one → the new sentence keeps that move's speech act and takes no act word, not even `yal`.", name: "word-continues-speech" },
        { anchor: "speech-moves.md#continue-x", says: "Contrast `/y/`: starts a new speech move with its own act: `zodozel vowurol. yel zogozel veruvol.` = A dog walks.", name: "contrast-starts-new" },
        { anchor: "more-turn-words.md#doubled-act", says: "Repeat only the opening act word: an act word after the body starts a new turn." },
      ],
      noTeaching: {
        "speech-moves.md#vocative": "The row only forbids a /y/ word after a turn's body; speech-moves.md#vocative applies it to a call and a stance word in prose, with no example of the pair.",
        "speech-moves.md#turn-y": "The row only forbids a /y/ word after a turn's body; speech-moves.md#turn-y states it before any /y/ word is taught, and the turn words' own rows show the order it keeps.",
        "speech-moves.md#turn-edge": "The row only forbids a /y/ word after a turn's body; speech-moves.md#turn-edge points back to it, and its one example shows the opening, which sentence.leftEdge.Force's witness teaches.",
        "dependents.md#dependent-clauses": "The row only forbids a /y/ word opening a dependent clause; dependents.md#dependent-clauses states it in prose and shows no /y/ word.",
        "more-turn-words.md#doubled-act": "The row only forbids a /y/ word after a turn's body; more-turn-words.md#doubled-act states it in prose for a repeated act word, with no example of a /y/ word after the body.",
      },
      accept: ["yel zodozel vowurol.", { text: "zodozel vowurol. yel zogozel veruvol.", teach: true }, { text: "yol vehohel xan vowurol.", teach: true }, "yalazun thomam zawan vowurol."],
      reject: ["zodozel yel vowurol.", "zodozel vowurol yel.", "zodozel vowurol. xahom yal zogozel veruvol.", { text: "yol vehohel xan yol vowurol.", rejection: "turnMidSentence" }, "zazozon vezuyol balazun darl yel zodozel veruvol.", { text: "thomam yalazun zawan vowurol.", rejection: "turnMidSentence" }],
    },

    // ---- calls (turn-word-rules.ts `turnWord`; scope.ts `edgeFrames`) ----
    // The grammar's `turnWord` rule is a call or a reaction; the trace names a reaction's node `reaction`
    // (construction-trace.ts `nodeRule`), so these ids are a call's alone and the reaction's are below.
    {
      id: "sentence.leftEdge.turnWord",
      shape: "placement",
      summary: "call or greeting at the left edge",
      at: ["turn"],
      placement: { scope: "sentence", positions: [{ name: "turnWord", slot: { roles: ["act"] }, min: 1, max: 1 }] },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "To call someone, put `/y/` before their name, which ends in `-n`." },
        { anchor: "speech-moves.md#vocative", quote: "The call can be the whole turn or come before a clause." },
      ],
      agentText: [
        { anchor: "speech-moves.md#vocative", says: "call = `/y/` + a name in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; the whole turn, or before a clause." },
      ],
      accept: [{ text: "yalazun.", teach: true }, "yalazun yol vowurol."],
      reject: [],
      prefer: { preferSlot: "opening" },
    },
    {
      id: "sentence.turnWord.Vocative",
      shape: "placement",
      summary: "the call or greeting name",
      at: ["turn"],
      placement: { scope: "sentence", positions: [{ name: "call", slot: { roles: ["act"], endings: ["named"] }, min: 1, max: 1 }] },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "To call someone, put `/y/` before their name, which ends in `-n`." },
        { anchor: "speech-moves.md#vocative", quote: "A `/y/` word that ends in `-n` is always a call." },
        { anchor: "speech-moves.md#vocative", quote: "To call someone by what they are (*Waiter!*, *Doctor!*), use the kind as a title: it still ends in `-n`, so `yagayun` calls the guard." },
      ],
      agentText: [
        { anchor: "speech-moves.md#vocative", says: "A `/y/` word in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is always a call: `yalazun.` = Alazun!", name: "word-in-is" },
        { anchor: "speech-moves.md#vocative", says: "Call by kind (Waiter!, Doctor!): the kind as a title, still `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `yagayun`.", name: "call-by-kind" },
        { anchor: "speech-moves.md#vocative", says: "Greeting = the speaker's own name as a citation, no role letter (`SELFn.`).", name: "near-miss" },
      ],
      accept: [{ text: "yalazun.", teach: true }, { text: "yalon golowon.", teach: true }, { text: "yagayun.", teach: true }],
      reject: [],
      differ: [["yagayun.", "yagayul."]],
    },
    {
      id: "token.yVocative",
      shape: "word",
      summary: "/y/ name (-n), named span, or resume (-r): a vocative",
      slots: [{ roles: ["act"], endings: ["named"] }],
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "To call someone, put `/y/` before their name, which ends in `-n`." },
        { anchor: "speech-moves.md#vocative", quote: "Change the first letter and it's no longer a call." },
        { anchor: "proper-names.md#proper-name--n", quote: "`/y/` is the exception, where `-n` makes a [call](/speech-moves#vocative).", exceptionTo: "word.ending.named" },
      ],
      agentText: [
        { anchor: "speech-moves.md#vocative", says: "Same name under `/z/` = subject, no call: `zalazun vowurol.` = Alazun walks." },
      ],
      accept: [{ text: "yalazun.", teach: true }],
      reject: [],
      differ: [["yalazun yol vowurol.", "yol zalazun vowurol."]],
    },
    // A `/ɡ/` package after a call; a reaction's is `sentence.reaction.adjectivePackage`.
    {
      id: "sentence.turnWord.adjectivePackage",
      shape: "placement",
      summary: "/ɡ/ after a call describes the person called (family name)",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "turnWord", slot: { roles: ["act"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
        ],
      },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "A `/ɡ/` word right after the call describes the person you call, as it would after any noun." },
        { anchor: "speech-moves.md#vocative", quote: "That's how you call someone by their full name: the family name follows the call as a `/ɡ/` word." },
      ],
      agentText: [
        { anchor: "speech-moves.md#vocative", says: "A `/ɡ/` word right after the call describes the person called: full name `yalon golowon.`, `yalazun guzemel.` = sleepy Alazun!" },
      ],
      accept: [{ text: "yalon golowon.", teach: true }, { text: "yalazun guzemel.", teach: true }],
      reject: [],
      prefer: { preferSlot: "afterHost" },
    },
    // `-n` on an act or polar series word, read on each call of the left edge (`enforceForcePair`,
    // enforce-structure.ts): a `/y/` join word, whose series `parser.JOIN_SERIES` reads, on `-n`.
    {
      id: "turnSeriesCall",
      shape: "word",
      rejection: "turnSeriesCall",
      slots: [{ roles: ["act"], endings: ["named"], set: "parser.JOIN_SERIES" }],
      slotsList: "rejected",
      status: "closed",
      decision: "design-decisions.md#closed-root-endings",
      advice: "On `/y/`, `-n` calls someone: give the act word `-l`, `-m` or `-r`.",
      message: "an act or polar series word takes -l / -m / -r, never the call ending -n (`yan`, `yaen`)",
      cite: [{ anchor: "speech-moves.md#vocative", quote: "A `/y/` word that ends in `-n` is always a call." }, { anchor: "firm-soft.md#firm-or-soft-act", quote: "A reaction is built on a root instead, so it keeps its root's own endings, and `-n` on a `/y/` root makes a call." }],
      agentText: [
        { anchor: "firm-soft.md#firm-or-soft-act", says: "Endings split: act and polar words are closed vowel words, their ending grades how you hold the word (ending traits: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} pinned, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open); a reaction is a root word and keeps its root's endings, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a `/y/` root makes a call (the `/y/` exceptions)." },
        { anchor: "speech-moves.md#vocative", saidBy: "sentence.turnWord.Vocative#word-in-is" },
      ],
      accept: [{ text: "yalazun.", teach: true }, "yel zodozel vowurol."],
      reject: ["yan.", "yen.", "yon.", "yun.", "yaon."],
    },
    // Singular *you* links to the speaker's last call (`buildHeadTerm`, read-terms.ts; the call is a discourse slot,
    // discourse-slots.ts). No field names *singular `awa` on `-n` in any role* (run-state R1, Fields).
    {
      id: "link.listener",
      shape: "predicate",
      slots: [{ set: "closed.pronoun", root: "listener" }],
      predicate: "buildHeadTerm",
      reads: {
        class: "link",
        classKey: "slot:listener",
        classNote: "Singular *you* (`zawan`, `awa` on `-n` in any role) to the call that settles who it is (see [links](#links))",
      },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "After a call, `zawan` (*you*) is the one you called, until you call someone else or someone says goodbye." },
        { anchor: "speech-moves.md#vocative", quote: "The second sentence has no call of its own, and its `zawan` is still Alazun: in a turn with no call, *you* is whoever you last called." },
        { anchor: "word-reach.md#past-the-period", quote: "A call closed by a period reaches only its own turn, but it still settles who *you* is." },
        { anchor: "word-reach.md#past-the-period", quote: "In `yalazun. zawan vowurol.` *Alazun! You walk.*, the second sentence has no call of its own, and its `zawan` is Alazun." },
        { anchor: "sentence-linkers.md#past-a-period", quote: "The call still settles who *you* is: `zawan` in the next sentence is Alazun, until you call someone else or someone says goodbye ([a call](/speech-moves#vocative))." },
      ],
      agentText: [
        { anchor: "speech-moves.md#vocative", says: "*you*: `zawan` = the one called, until the next call or a goodbye (`yalazun. zawan vowurol.`); turn with no call → whoever was last called; no call at all and two people talking → the other one.", pending: "the log gives the other speaker as the addressee (the `call` family form's note, decision D16 of `solver-coverage.md`), but no field states a default addressee" },
        { anchor: "sentence-linkers.md#past-a-period", says: "Call, yes / no, interjection closed by a period = a whole move, reaches only its own turn: in `yalazun. zazozon veruvol.` the statement is not said to Alazun because of the call (vs one turn: `yalazun zazozon veruvol.`); `zawan` in the next sentence = the one called, until the next call or a goodbye." },
        { anchor: "word-reach.md#past-the-period", says: "**address**: set by calls: who *you* is (`zawan` in a turn with no call; ends with the next call: `yalazun. zawan vowurol.` = *you* is Alazun), who *you all* is (`zawanx`; a later call adds to it, so it lasts until a goodbye)." },
      ],
      noTeaching: {
        "sentence-linkers.md#past-a-period": "sentence-linkers.md#past-a-period recalls in prose who `zawan` is after a closed call, with no example of it; speech-moves.md#vocative teaches it, where its teaching witness stands.",
      },
      accept: [{ text: "yalazun. zawan vowurol.", teach: true }],
      reject: [],
      reader: { says: [
        { anchor: "pronouns.md#generic-pronoun", says: "Claims nothing about a particular individual or about the listener: `zeyen vezuvel.` = one sleeps vs `zawan vezuvel.` = you, the person listening, sleep.", name: "claims-nothing-about" },
        { anchor: "pronouns.md#generic-pronoun", says: "Other endings keep their own senses: `eyel` a person (`zeyel vezuvel.` = a person sleeps), `eyem` humanity.", name: "other-endings-keep" },
      ] },
      choose: [
        { anchor: "pronouns.md#generic-pronoun", name: "speaker-chooses-between", picks: [{ form: "`zeyen`", when: "a general claim" }, { form: "*I*", when: "your own experience" }] },
      ],
    },

    // ---- reactions (turn-word-rules.ts `turnWord`; scope.ts `edgeFrames`) ----
    // A reaction's turn word and what describes it read the reaction's own key, `edge:interjection`, the key of the
    // frame the reader gives it, never the call's.
    {
      id: "sentence.leftEdge.reaction",
      shape: "placement",
      summary: "reaction at the left edge",
      at: ["turn"],
      placement: { scope: "sentence", positions: [{ name: "reaction", slot: { roles: ["act"] }, min: 1, max: 1 }] },
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "An **interjection** is a short reaction or exclamation that stands on its own." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "To react and then say that something is big, end the reaction with a period and start a new sentence." },
      ],
      agentText: [
        { anchor: "speech-moves.md#interjections-reactions", says: "To react and then say something is big: period after the reaction, then a new sentence." },
      ],
      accept: [{ text: "yemel.", teach: true }, { text: "yemel gelazem.", teach: true }, "yemel. zodozel gelazem."],
      reject: [],
      prefer: { preferSlot: "opening" },
    },
    {
      id: "sentence.reaction.Interjection",
      shape: "placement",
      summary: "interjection at the left edge",
      at: ["turn"],
      placement: { scope: "sentence", positions: [{ name: "reaction", slot: { roles: ["act"], endings: ["concrete", "abstract"] }, min: 1, max: 1 }] },
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "An **interjection** is a short reaction or exclamation that stands on its own." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "Write the reaction as a `/y/` word with an ordinary ending: `-l` for the everyday sense, `-m` for the abstract sense, as on any [first mention](word-endings.md)." },
      ],
      agentText: [
        { anchor: "speech-moves.md#interjections-reactions", says: "interjection = a short reaction or exclamation standing on its own: the reaction under `/y/` with an ordinary ending, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract sense: `yemel.` = What a surprise!, `yemem.` = Amazing!." },
      ],
      accept: [{ text: "yemel.", teach: true }, { text: "yemem.", teach: true }, { text: "yagayul.", teach: true }],
      reject: [],
      differ: [["yemel.", "yemem."]],
    },
    {
      id: "sentence.reaction.adjectivePackage",
      shape: "placement",
      summary: "/ɡ/ after a reaction describes it (*big surprise*)",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "reaction", slot: { roles: ["act"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
        ],
      },
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "A `/ɡ/` word right after a reaction describes it, as one after a call describes the person called." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "That's still one reaction, and it doesn't say that anything is big." },
      ],
      agentText: [
        { anchor: "speech-moves.md#interjections-reactions", says: "A `/ɡ/` word right after a reaction describes it: `yemel gelazem.` = What a big surprise!, still one reaction." },
      ],
      accept: [{ text: "yemel gelazem.", teach: true }],
      reject: [],
      differ: [["yemel gelazem.", "yemel. zodozel gelazem."]],
      prefer: { preferSlot: "afterHost" },
    },
    {
      id: "token.yInterjection",
      shape: "word",
      summary: "/y/ word in -l / -m, or an unnamed span: an interjection",
      slots: [{ roles: ["act"], endings: ["concrete", "abstract"] }],
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "With `-n` you call someone (`yalazun`, `yagayun`), and with `-l` or `-m` you give the reaction itself." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "So `yagayul` is *Guard!* shouted as an alarm, and `yagayun` calls the guard over." },
      ],
      agentText: [
        { anchor: "speech-moves.md#interjections-reactions", says: "The ending tells a reaction from a call: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} calls (`yalazun`, `yagayun`), `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} react: `yagayul` = Guard! shouted as an alarm, `yagayun` calls the guard over." },
      ],
      accept: [{ text: "yagayul.", teach: true }],
      reject: [],
      differ: [["yagayul.", "yagayun."]],
    },

    // ---- act words (turn-word-rules.ts `leftEdge`; scope.ts `edgeFrames`) ----
    {
      id: "sentence.leftEdge.Force",
      shape: "placement",
      summary: "speech-act word",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "calls", slot: { roles: ["act"], endings: ["named"] }, min: 0 },
          { name: "act", slot: { kind: "act" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Every act word is `y`, a vowel, and `-l`, and you put it immediately before the body:" },
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "A call can come first in the same turn, before the act word:" },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "English softens any of these with extra words (*please*, *perhaps*, *for what it's worth*), and Ageben does it by changing the act word's ending." },
        { anchor: "firm-soft.md#act-for-now", quote: "A for-now act word takes the default word order of its vowel's act, as a soft one does: `yar` and `yur` put the verb late, `yer` puts it second, and `yor` puts it first." },
        { anchor: "questions.md#question", quote: "Ageben puts the act word **`yel`** at the start of the turn, then the body (subject, verb, and so on), and every word keeps the form it would have in a statement." },
        { anchor: "speech-moves.md#act-word-order", quote: "The act word's vowel (`a`, `e`, `o`, `u`) sets the order." },
        { anchor: "speech-moves.md#turn-edge", quote: "Each `/y/` word you know so far has its own slot, a fixed place in that order, and the body comes last:" },
      ],
      agentText: [
        { anchor: "firm-soft.md#firm-or-soft-act", says: "Act word = `y`{data-form=form.roleLetter.act} + act vowel + ending; the ending says how firmly you hold the act.", name: "act-word-act" },
        { anchor: "firm-soft.md#firm-or-soft-act", says: "Each soft word takes its vowel's default word order (speech-moves.md#act-word-order): `yem zalazun vowurol.` verb second, `yom vowurol.` verb first.", name: "each-soft-word" },
        { anchor: "firm-soft.md#act-for-now", says: "Each `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} word takes its vowel's default word order: `yar` / `yur` verb late, `yer` verb second, `yor` verb first." },
        { anchor: "questions.md#question", says: "Body words keep their statement forms; the default order puts the verb second, right after the subject (`yel zazozon vayebel dogozel.`; statement `zazozon dogozel vayebel.`)." },
        { anchor: "speech-moves.md#speech-act-statement-question-command", says: "Act word = `y`{data-form=form.roleLetter.act} + a vowel + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, immediately before the body: `yal` statement, `yel` question (yes/no and fill-in ask), `yol` command / instruction, `yul` prohibition (don't…): `yol vowurol.` = Walk!, `yul vowurol.` = Don't walk, `yel zodozel vowurol.` = Does a dog walk?", name: "act-word-vowel" },
        { anchor: "speech-moves.md#speech-act-statement-question-command", says: "A call can come first in the same turn: `yalazun yol vowurol.` = Alazun, walk!", name: "call-can-come" },
        { anchor: "speech-moves.md#turn-edge", says: "one template for a turn's opening, slot by slot: calls and reactions (any number) → the act word (left out for a plain statement) → the body: `yalazun yemel yol vowurol.`." },
        { anchor: "speech-moves.md#act-word-order", says: "Statement: verb late (subject, object, verb) `zazozon dubogal vabuvul.`; question: verb second (one word, the verb, the rest) `yel zazozon vabuvul dubogal.`; command: verb first `yol vabuvul dubogal.`; prohibition: verb late, as in a statement `yul dubogal vabuvul.`.", name: "statement-verb-late" },
        { anchor: "speech-moves.md#act-word-order", says: "The act word's vowel sets the order, whatever its ending.", name: "act-word-s" },
        { anchor: "speech-moves.md#act-word-order", says: "Only a command starts with its verb; a question or prohibition whose act word gets lost sounds like a statement.", name: "only-command-starts" },
        { anchor: "speech-moves.md#act-word-order", says: "Question with no subject: another word goes before the verb, so it still does not start with the verb: `yel dubogal vabuvul.`.", name: "question-with-no" },
      ],
      accept: [
        { text: "yol vowurol.", teach: true },
        { text: "yalazun yol vowurol.", teach: true },
        { text: "yam zazozon vowurol.", teach: true },
        { text: "yur vowurol.", teach: true },
        { text: "yalazun yemel yol vowurol.", teach: true },
        { text: "yel zazozon vabuvul dubogal.", teach: true },
        { text: "yol vabuvul dubogal.", teach: true },
        { text: "yul dubogal vabuvul.", teach: true },
        { text: "yel dubogal vabuvul.", teach: true },
        { text: "yel zazozon vayebel dogozel.", teach: true },
      ],
      // An act word after a call or a reaction, never before one.
      reject: ["yol yalazun vowurol.", "yol yemel vowurol."],
      prefer: { preferSlot: "actWords", realize: "actOrder" },
      reader: { says: [
        { anchor: "sentence-linkers.md#past-a-period", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on an act word or yes / no = how firmly you stand behind it (closed / soft, open); firm implies `yal`, soft implies `yam`." },
      ] },
      choose: [
        { anchor: "firm-soft.md#firm-or-soft-act", picks: [], unsure: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}" },
        { anchor: "more-turn-words.md#command-property", picks: [{ form: "the verb root: `yol vuyulom` = take care", when: "the doing, not the state" }] },
      ],
    },
    // A turn of act words with no body and no polar word after them whose first word states, commands or forbids
    // (`enforceResult`, enforce.ts): the first word is the act, with nothing to act on. Only a question word stands alone
    // (`reading.bareQuestion`: `yel.`, `yem.`, `yer.`, `yel yel.`); a check-back has its polar word (`yal yaol.`), and a
    // one-citation turn its citation (`yul azozon.`). A page that names a pair by itself (`yal yel`) is a mention, which
    // the docs lint checks as words only (`isActWordMention`, src/lint/ageben-docs.ts).
    {
      id: "actNoBody",
      shape: "predicate",
      rejection: "actNoBody",
      predicate: "enforceResult",
      status: "open",
      site: "speech-moves.md#speech-act-statement-question-command",
      note: "No page says what a statement, command or prohibition word does with no body, alone or before a second act word: nothing is stated, ordered or forbidden. Only a question word with no body has a reading (`yel.`, *Huh?*; `yel yel.`, *What?!*).",
      advice: "Give the act its body (`yol vowurol.`, `yul vowurol.`), or answer with a polar word (`yaol.`, `yuol.`).",
      message: "a statement, command or prohibition word needs a body after it (`yol vowurol.`); alone, or before another act word, it states, orders or forbids nothing, and only a question word stands alone (`yel.`, *Huh?*)",
      accept: ["yol vowurol.", "yel.", "zazozon vowurol. yal yaol.", "yul azozon.", "yel yel.", "yal yel zazozon vowurol."],
      reject: ["yal.", "yol.", "yul.", "yam.", "yel zazozon vowurol. yal.", "yom vowurol zayan. yal.", "yalazun yol.", "yal yal.", "yal yel.", "yol yel.",
        // An aside's words are read as a text of their own (`enforceAsides`, enforce.ts; spans.md#asides-th).
        "zazozon vowurol th(yul)."],
    },
    // A text of two or more sentences ends its last with a period, whatever its act; only a text of one sentence may leave
    // it off (`enforceResult`, enforce.ts; speech-moves.md#turn-y). The parser lets only a text's last sentence go
    // without one (`sentence.document.EOF`, endings.ts).
    {
      id: "finalPeriod",
      shape: "predicate",
      rejection: "finalPeriod",
      predicate: "enforceResult",
      status: "allowed",
      message: "the last of two or more sentences needs its period (`zazozon vowurol. zalazun vowurol.`); only a text of one sentence may leave it off",
      cite: [
        { anchor: "speech-moves.md#turn-y", quote: "Every sentence ends with a period." },
        { anchor: "speech-moves.md#turn-y", quote: "Only a text of a single sentence may leave it off, so when two or more sentences follow each other, the last one takes its period too." },
        { anchor: "questions.md#question", quote: "Only a question that stands alone, with no other sentence in the text, may leave it off." },
      ],
      agentText: [
        { anchor: "questions.md#question", says: "A written question ends in a period, like any sentence; only one alone in its text may leave it off." },
        { anchor: "speech-moves.md#turn-y", says: "Every sentence ends with a period; only a text of one sentence may leave it off, so the last of two or more sentences takes its period too." },
      ],
      accept: [{ text: "zodozel vowurol.", teach: true }, { text: "yel zazozon vowurol.", teach: true }, "yel zazozon vowurol", "zazozon vowurol", "zazozon vowurol. zalazun vowurol.", "zazozon vowurol. yel zazozon vowurol."],
      reject: ["zazozon vowurol. yel zazozon vowurol", "zazozon vowurol. zalazun vowurol"],
    },
    {
      id: "token.force",
      shape: "word",
      summary: "speech-act word",
      slots: [{ kind: "act" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Each turn does one thing: it states, asks, commands, or forbids." },
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "An **act word** names it, so the listener hears which act you mean." },
      ],
      agentText: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", says: "speech act = the one thing a turn does: state, ask, command, forbid." },
      ],
      accept: [{ text: "yol vowurol.", teach: true }],
      reject: [],
    },
    // One row per act vowel; the soft ending's `force.soft` is questions.md's. A set row over
    // `parser.FORCE_CONSTRUCTIONS` would write `force.soft` too, so the four are written out (run-state R1).
    {
      id: "force.and",
      shape: "word",
      summary: "yal statement",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "and" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      solve: {
        takes: ["edge:force"],
        rules: [],
        noRule: true,
        table: {
          row: 52,
          title: "A written statement act word: `yal`, `yam`, `yar`",
          keys: "`edge:force` (series `a`, ending `l`, `m` or `r`)",
          anchors: "`speech-moves.md#speech-act-beginner`",
          program: "The row the body takes, with the same lines as with no act word (`yal zazozon vowurol.`: `holds(owuro(z(azozo))) :- on(\"t:0.0\").`); the act word goes to `Translation.notes`, as row 16 keeps `thul`. On a clause list (row 50) the word is the outer reading's alone (no member holds a copy), and it is used. `yel`, `yem`, `yol` and `yul` in a log stay left",
        },
      },
      truth: [
        { says: "yal {A} {P}.", truth: { does: "P", who: "A" }, cite: { anchor: "singability.md#audible-start", quote: "A period already marks a statement, so adding `yal` doesn't change the meaning:" } },
        { says: "yam {A} {P}.", truth: { does: "P", who: "A" }, cite: { anchor: "firm-soft.md#firm-or-soft-act", quote: "`yam zazozon vowurol.` is still a statement that Azozon walks." } },
        { says: "yar {A} {P}.", truth: { does: "P", who: "A" }, cite: { anchor: "firm-soft.md#act-for-now", quote: "You say that Azozon walks, and you hold that until something better comes:" } },
      ],
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "The statement word is `yal`, but a period already marks a statement, so you usually leave `yal` out." },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
        { anchor: "singability.md#voice-and-certainty", quote: "How firmly you stand behind a claim is the ending on the [act word](/firm-soft#firm-or-soft-act): with `-l` you stand behind it, and with `-m` you offer it." },
        { anchor: "singability.md#audible-start", quote: "A period already marks a statement, so adding `yal` doesn't change the meaning:" },
      ],
      agentText: [
        { anchor: "firm-soft.md#firm-or-soft-act", says: "Vowel picks the act as before (`a`{data-form=parser.JOIN_SERIES.and} statement, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} question, `o`{data-form=parser.JOIN_SERIES.rankMore} command, `u`{data-form=parser.JOIN_SERIES.not} prohibition) → four pairs: `yal` / `yam` (*for what it's worth*), `yel` / `yem` (wonder, gentle ask), `yol` / `yom` (request, *please*), `yul` / `yum` (*please don't*).", name: "vowel-picks-act" },
        { anchor: "firm-soft.md#firm-or-soft-act", says: "Write the act word whenever the turn is not a plain statement; a period still lets you omit `yal`, so `zazozon vowurol.` is the firm statement and `yam zazozon vowurol.` the soft one.", name: "write-act-word" },
        { anchor: "firm-soft.md#firm-or-soft-act", says: "`yam` ≠ MAY: `yam` still states the claim; `thomam` says only *could be* (`zazozon thomam vowurol.`); the two combine (`yam zazozon thomam vowurol.` = for what it's worth, Azozon may walk).", name: "may-still-states" },
        { anchor: "firm-soft.md#act-for-now", says: "Third act-word ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = you hold the act for now and expect to revisit it; goes on all four act vowels.", name: "third-act-word" },
        { anchor: "firm-soft.md#act-for-now", says: "`yar` provisional statement (*as things stand*): still a statement, held until something better comes.", name: "provisional-statement-as" },
        { anchor: "speech-moves.md#speech-act-statement-question-command", says: "A period already marks a statement → `yal` is usually left out: `yal zodozel vowurol.` = `zodozel vowurol.`." },
        { anchor: "singability.md#voice-and-certainty", says: "Asking = the act word `yel` (`yel zazozon vowurol.`); how firmly you stand behind a claim = the act word's ending, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} stand behind, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} offer (`yam zazozon vowurol.`), the pinned and open ending traits (knowing.md#ending-traits), unlike a `/y/` root word such as the reaction `yemel`, which keeps its root's endings; how sure you are = MAY (`zazozon thomam vowurol.`)." },
        { anchor: "singability.md#audible-start", says: "When that could happen, begin the next sentence with a word that can only start one: `yaol` *yes* / `yuol` *no*, the name of the person you address (`yalazun`), or the statement word `yal` (`zazozon vowurol. yal zalazun veruvol.` = the same two statements as `zazozon vowurol. zalazun veruvol.`)." },
      ],
      accept: [{ text: "yal zodozel vowurol.", teach: true }, { text: "yam zazozon vowurol.", teach: true }, { text: "yar zazozon vowurol.", teach: true }, { text: "yam zazozon thomam vowurol.", teach: true }, { text: "zazozon vowurol. yal zalazun veruvol.", teach: true }],
      reject: [],
      // The implied act word's preferred form holds no act word, so it stands here, not as an accept witness.
      same: [["yal zodozel vowurol.", "zodozel vowurol."]],
      differ: [["zazozon vowurol.", "yam zazozon vowurol."], ["yam zazozon vowurol.", "zazozon thomam vowurol."]],
      prefer: { implied: "statementAct" },
    },
    {
      id: "force.orExactlyOne",
      shape: "word",
      summary: "yel question",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "orExactlyOne" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "With `yel` you ask." },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      ],
      agentText: [
        { anchor: "firm-soft.md#firm-or-soft-act", saidBy: "force.and#vowel-picks-act" },
        { anchor: "firm-soft.md#act-for-now", saidBy: "force.and#third-act-word" },
        { anchor: "firm-soft.md#act-for-now", says: "`yer` working question (*just checking*): asked to proceed, expect to re-ask; with no body, `yer.` = *Just checking?* / *Wait, really?* about what was just said." },
      ],
      accept: [{ text: "yel zodozel vowurol.", teach: true }, "yem zodozel vowurol.", "yer zodozel vowurol.", { text: "yer zazozon vowurol.", teach: true }, { text: "yem zalazun vowurol.", teach: true }],
      reject: [],
      differ: [["yel zodozel vowurol.", "zodozel vowurol."]],
    },
    {
      id: "force.rankMore",
      shape: "word",
      summary: "yol command",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "rankMore" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Change the `o` to `u`, and you forbid the same action:" },
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "A command or a prohibition with no `/z/` word is for the person you're talking to." },
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "To give the job to someone else, name them on `/z/`, as in a statement: `yol vowurol zazozon.` is *Azozon is to walk*." },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      ],
      agentText: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", says: "A command or prohibition with no `/z/` word is for the listener to do; a `/z/` word names who is to do it (`yol vowurol zazozon.` = Azozon is to walk).", name: "who-is-to" },
        { anchor: "firm-soft.md#firm-or-soft-act", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} → you stand behind it; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} → you offer it, and the other person is free to take it up or not.", name: "you-stand-behind" },
        { anchor: "firm-soft.md#firm-or-soft-act", saidBy: "force.and#vowel-picks-act" },
        { anchor: "firm-soft.md#firm-or-soft-act", says: "*Let's* → `yom` with subject `zayan` (`yom vowurol zayan.`); *let's not* → `yum` (`yum zayan vezuvel.`).", name: "let-s-with" },
        { anchor: "firm-soft.md#act-for-now", saidBy: "force.and#third-act-word" },
        { anchor: "firm-soft.md#act-for-now", says: "`yor` command for now: do this until told otherwise.", name: "command-for-now" },
        { anchor: "firm-soft.md#act-for-now", says: "`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is not the soft ending: `yor vowurol.` is still a command; `yom vowurol.` leaves the other person free not to.", name: "is-not-soft" },
      ],
      accept: [{ text: "yol vowurol.", teach: true }, { text: "yom vowurol.", teach: true }, { text: "yor vowurol.", teach: true }, { text: "yom vowurol zayan.", teach: true }, { text: "yol vowurol zazozon.", teach: true }],
      reject: [],
      differ: [["yol vowurol.", "yul vowurol."], ["yol vowurol.", "yom vowurol."], ["yor vowurol.", "yom vowurol."]],
    },
    {
      id: "force.not",
      shape: "word",
      summary: "yul prohibition",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "not" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Change the `o` to `u`, and you forbid the same action:" },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      ],
      agentText: [
        { anchor: "firm-soft.md#firm-or-soft-act", saidBy: "force.and#vowel-picks-act" },
        { anchor: "firm-soft.md#firm-or-soft-act", saidBy: "force.rankMore#let-s-with" },
        { anchor: "firm-soft.md#act-for-now", saidBy: "force.and#third-act-word" },
        { anchor: "firm-soft.md#act-for-now", says: "`yur` hold off (*don't … yet*).", name: "hold-off-don" },
        { anchor: "firm-soft.md#act-for-now", says: "Contrast: `yul vowurol.` forbids outright; `yur vowurol.` forbids for now.", name: "contrast-forbids-outright" },
      ],
      accept: [{ text: "yul vowurol.", teach: true }, { text: "yum vowurol.", teach: true }, { text: "yur vowurol.", teach: true }, { text: "yum zayan vezuvel.", teach: true }],
      reject: [],
      differ: [["yul vowurol.", "yur vowurol."]],
    },
    // The family of a join marker (tokens.ts): a join word, and the reading the parser gives an act vowel on `-n`
    // before `turnSeriesCall` rejects it. Its key's hand anchor is joins.md's.
    {
      id: "word.family.joinMarker",
      shape: "word",
      summary: "vowel-series join / turn word",
      taughtAt: "speech-moves.md#speech-act-statement-question-command",
      slots: [{ set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "Whenever one role holds more than one word, the join is required." },
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Every act word is `y`, a vowel, and `-l`, and you put it immediately before the body:" },
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "A join has at most two vowels." },
      ],
      agentText: [
        { anchor: "join-limits.md#allowed-joins-by-pos", saidBy: "stanceJoinNamed#join-has-at (src/grammar/joins/universals.ts)" },
      ],
      accept: [{ text: "zazozon zalazun zal vowurol.", teach: true }, { text: "yol vowurol.", teach: true }, { text: "dogudal dedudal dal", teach: true }],
      reject: ["zazozon zalazun zuaol vowurol."],
    },
    // No word asks which act the turn is (closed-root endings): the act words' endings are taken, and the parser has no
    // fill-ask blank for an act to reject.
    {
      id: "actFillAsk",
      shape: "word",
      slots: [{ kind: "act" }],
      noWord: true,
      noSpelling: true,
      status: "closed",
      decision: "design-decisions.md#closed-root-endings",
      advice: "Ask with `yel` and give both bodies, or use a for-now act word (`yar`, `yer`, `yor`, `yur`).",
      cite: { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      accept: [],
      reject: [],
    },

    // ---- linkers: an `/x/` word continues the turn (sentence-rules.ts `bodyClause`) ----
    {
      id: "sentence.bodyClause.Linker",
      shape: "placement",
      summary: "sentence linker before a clause",
      taughtAt: "speech-moves.md#continue-x",
      at: ["sentenceStart"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "linker", slot: { kind: "linker" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 1 },
        ],
      },
      reads: {
        class: "link",
        classKey: "unit:linker",
        classNote: "Points back to the one sentence before the period. A sentence-initial `xan` or `xun` sits here too, linking and clearing the topic as `xevewom` does; `xun` also wraps its clause's verb in the denial `vul` gives, or with no verb its `/ɡ/` word in `gul`'s, as in a clause join (`read-clauses.ts`). `xul` and `xum` deny their own clause the same way, and leave the sentence before as it was said. A command that starts with either is not done when the command before it was not done, where `xevewom` stops nothing: the link's `gloss` tells them apart, the loop carries it out (`then-stops.ts`), and the solver adds nothing, since it never says that a command was done. On any other `/x/` word, a topic word or agenda number (`topic.md#topic`): links nothing to the claim",
      },
      // The realizer writes the sentence linker in the opening (`words.linkers`, src/realize/link-linker.ts), `xun` for a
      // denied continuation (`linkerDenial`, src/realize/lists.ts).
      prefer: { preferSlot: "linker", realize: "linkerDenial" },
      status: "allowed",
      cite: [
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "A linker reaches back to one sentence: the one that ends at the period before it." },
        { anchor: "speech-moves.md#continue-x", quote: "A **linker** is an `/x/` word that connects one sentence to the next, like English *therefore* or *however*." },
        { anchor: "speech-moves.md#continue-x", quote: "An `/x/` word **continues** the speech move you already started instead of starting a new one, so the new sentence keeps that move's speech act and needs no act word of its own, not even `yal`." },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "A linker and a topic word don't share a sentence." },
        { anchor: "sentence-linkers.md#past-a-period", quote: "A sentence linker after a rest keeps the act of the sentence before." },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "The word then denies its own clause, and the sentence before stays as you said it:" },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "After a period, it reaches only the clause it starts." },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "In a command, both words keep the job they have [inside one sentence](/clause-sequence#clause-sequence): a command that starts with `xan` or `xun` isn't done when the command before it wasn't done." },
      ],
      agentText: [
        { anchor: "speech-moves.md#continue-x", saidBy: "turnMidSentence#word-continues-speech" },
        { anchor: "speech-moves.md#continue-x", says: "Linker = an `/x/` word that connects one sentence to the next (therefore, however): the first sentence may end with a period, and the linker starts the next written sentence under the same act: `zodozel vowurol. xahom zogozel veruvol.` = A dog walks." },
        { anchor: "sentence-linkers.md#past-a-period", says: "After a rest: new `/y/` turn word (yes / no, call, act word) → new act; bare body (or hook + body) → a statement whatever came before, implied `yal` (`yam` only if a written `yam` said so); sentence linker → keeps the prior act (`yel zodozel vowurol. zogozel veruvol.` = question, then statement; `yel zodozel vowurol. xezem zogozel veruvol.` = both asked)." },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "A sentence starting with `xan` links back and clears the topic as `xevewom` does; with `xun` too, and its clause is denied as `vul` denies it (`zazozon vehohel. xun zazozor vowurol.` = Azozon sits.", name: "sentence-starting-with" },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "A command starting with `xan` / `xun` is not done when the command before it was not done, down a chain of them and past a question between two, and a step already done stays done (`yol vehohel. xan vowurol.`: can't sit → don't walk either; sat, can't walk → still sat); `xevewom`, any other linker, or none stops nothing (`yol vehohel. xevewom vowurol.`: walk even so).", name: "command-starting-with" },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "A sentence starting with `xul` / `xum` = its own clause denied, the sentence before left as said (`zahelan vehohel vul. xul zazozon vowurol.` = nor does Azozon walk); inside one sentence `xul` denies every clause it joins.", name: "sentence-starting-with-not" },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "A linker reaches back to one sentence, the one ending at the period before it; several claims → clause-join them into that sentence (`zodozel vowurol xam zogozel veruvol. xahom zalazun vehohel.`).", name: "linker-reaches-back" },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "Linker and topic word never share a sentence: topic word as its own sentence, then the linker (`xazozon. xezem zalazun veruvol.`).", name: "linker-and-topic" },
        { anchor: "sentence-linkers.md#continue-x-overview", says: "Discourse hook: no first letter → not an `/x/` word, takes hook endings; hook `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} titles a proper-name phrase.", name: "discourse-hook-no" },
      ],
      accept: [
        { text: "zodozel vowurol. xahom zogozel veruvol.", teach: true },
        "zazozon vowurol. xun zahelan vowurol.",
        { text: "zahelan vehohel vul. xul zazozon vowurol.", teach: true },
        { text: "yol vehohel. xan vowurol.", teach: true },
        { text: "xazozon. xezem zalazun veruvol.", teach: true },
        { text: "yel zodozel vowurol. xezem zogozel veruvol.", teach: true },
        { text: "zodozel vowurol xam zogozel veruvol. xahom zalazun vehohel.", teach: true },
      ],
      // A sentence takes one `/x/` word (`max: 1`), so a topic word after a linker does not read, and the realizer has no place for one.
      reject: ["zazozon vowurol. xavedam xodozel zalen vowurol."],
      differ: [["yol vehohel. xan vowurol.", "yol vehohel. xevewom vowurol."], ["zazozon vowurol. xul zalazun vowurol.", "zazozon vowurol. xal zalazun vowurol."]],
    },
    {
      id: "token.linker",
      shape: "word",
      summary: "/x/ content word: a sentence linker, or a topic word",
      taughtAt: "speech-moves.md#continue-x",
      slots: [{ kind: "linker" }],
      reads: { class: "link", classKey: "unit:linker" },
      solve: {
        fn: "talkRules",
        rules: [{ head: "holds(cause(Prior, Next))", body: ["on(Id)"], kind: "holds" }],
        table: {
          row: 33,
          title: "`/x/` continue words: sentence linkers, topic words, agenda numbers (R4d-1, R4d decision O-1)",
          keys: "`unit:linker`, `body:topicMarker` (link)",
          anchors: "`sentence-linkers.md#sentence-linkers`, `topic.md#topic`, `evidentiality.md#deduction`",
          program: "The body takes its own rows; the link goes to `Translation.notes` (a linker's note is `linker(Word, To)`, its words and `to`). A topic word alone (`xazozon.`) writes only `on(Id)` and is not left. `xahom` (*therefore*, its link's `gloss`) between two plain claims (row 1, no frame, no list) adds row 10's `holds(cause(Prior, Next)) :- on(Id).` (`zazozon vowurol. xahom zalazun veruvol.`: `cause(owuro(z(azozo)), eruvo(z(alazu)))`), which row 11 can deny; every other linker is a note only. A topic pronoun's binding stays `anaphor:topic`, a carried frame the carry rows'",
        },
      },
      truth: [
        { says: "{A} {P}. xahom {B} {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "reason", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }] }, cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "With `xahom`, Alazun's fighting is why Azozon runs." } },
        { says: "{A} {P} vul. xugohul {A} {Q}.", truth: { all: [{ not: { does: "P", who: "A" } }, { does: "Q", who: "A" }] }, cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "After a denial, it blocks the claim that was denied, here *Alazun is sleeping*, and the next claim takes its place:" } },
        { says: "{A:x} {B} {P}.", truth: { all: [{ does: "P", who: "B" }, { open: { does: "P", who: "A" } }] }, cite: { anchor: "sentence-linkers.md#continue-x-overview", quote: "Any other content word under `/x/` is a topic word: it names what you're about to talk about." } },
      ],
      // The realizer writes a topic word where it writes a sentence linker, the sentence's one `/x/` word (`words.linkers`,
      // `LINKER_LINKS`, src/realize/link-linker.ts), by its root or its `-r` resume (`topicLeaf`).
      prefer: { preferSlot: "linker", realize: "topicLeaf" },
      status: "allowed",
      cite: [
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." },
        { anchor: "speech-moves.md#continue-x", quote: "A **linker** is an `/x/` word that connects one sentence to the next, like English *therefore* or *however*." },
        { anchor: "phonotactics.md#phonotactics", quote: "That word carries the [continue](/speech-moves#continue-x) prefix, which adds a sentence to the speech move you already started, as in `xahom` *therefore*." },
        { anchor: "sentence-linkers.md#continue-x-overview", quote: "Six roots make linkers, and the last section of this page teaches them." },
        { anchor: "sentence-linkers.md#continue-x-overview", quote: "Any other content word under `/x/` is a topic word: it names what you're about to talk about." },
      ],
      agentText: [
        { anchor: "phonotactics.md#phonotactics-word-shape", says: "`x`{data-form=form.roleLetter.joiner} at the start of a word = the continue prefix, not a compound seam." },
        { anchor: "sentence-linkers.md#continue-x-overview", says: "One of six linker roots + `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (three also firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) = sentence linker, glues a finished sentence to the next (`xahom` therefore).", name: "one-of-six" },
        { anchor: "sentence-linkers.md#continue-x-overview", says: "Any other content word under `/x/` = topic word: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} introduce a topic (`xodozel. zazozon vowurol.` = Now, about the dog. …), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} returns to one the talk moved away from (`xodozer. zazozon vowurol.` = Back to the dog. …).", name: "any-other-content" },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "six sentence linkers = `/x/` + the root's abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}; each connects a finished sentence to the one after it and says how the next claim relates to the last.", name: "six-sentence-linkers" },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "Firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} on three, when the link holds with no room for doubt (the pinned / open traits of knowing.md#ending-traits on the settled-to-passing scale, as on MAY: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle): `xahol` it follows that (deduction: next claim must hold if the last does), `xezel` nevertheless / even so (contrast stands whatever the last claim said), `xugohul` on the contrary (blocks outright the claim just made, or after a denial the claim denied; the next claim replaces it: `zalazun vezuvel vul. xugohul zalazun veruvol.`).", name: "firm-on-three" },
      ],
      noTeaching: {
        "phonotactics.md#phonotactics": "The section tells the continue prefix from a compound seam by position; its one form, `xahom`, stands alone in prose, and a linker alone is no sentence.",
      },
      accept: [
        { text: "zodozel vowurol. xahom zogozel veruvol.", teach: true },
        "xazozon zalen vowurol. xazozor zalen vehohel.",
        { text: "zazozon dedavol vayebel. xezem zazozon vehohel.", teach: true },
        { text: "xodozel. zazozon vowurol.", teach: true },
        { text: "zalazun vuvuvul. xahol zazozon veruvol.", teach: true },
      ],
      reject: [],
    },
  ],
  prose: {
    judged: ["speech-moves.md", "firm-soft.md"],
    noise: [
      { anchor: "speech-moves.md#turn-y", quote: "A **turn** is one speech move: a statement, question, command, or other act, including talking only to yourself.", why: "a definition of *turn*; no form is ruled out" },
      { anchor: "speech-moves.md#vocative", quote: "There you say your own name as a citation, with no role letter (`SELFn.`).", why: "a pointer to the greeting of word-endings.md, which its own rows state" },
      { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "This is a yes/no question:", why: "the word *no* in *yes/no*; no rule" },
      { anchor: "speech-moves.md#act-word-order", quote: "In the default orders, only a command starts with its verb.", why: "a recommended order; every order parses" },
      { anchor: "speech-moves.md#act-word-order", quote: "A question or prohibition whose act word gets lost sounds like a statement, never like an order to act.", why: "why the default orders help a listener; no form is ruled out" },
      { anchor: "speech-moves.md#act-word-order", quote: "When a question has no subject, put another word there, so that it still doesn't start with its verb:", why: "advice on the default order; every order parses" },
      { anchor: "speech-moves.md#beginner-english-to-ageben", quote: "A prohibition keeps its verb late, as in a statement; only a command starts with its verb.", why: "a practice answer restating the default orders; no form is ruled out" },
      { anchor: "firm-soft.md#firm-or-soft-act", quote: "When there's no act word because the body defaults to a statement, the hook goes before the body: `zalazun vowurol. al zazozon vowurol.` (*Alazun walks. Additionally, Azozon walks.*)", why: "the left-edge hook order, which the discourse hooks' left-edge row states (`hooks/discourse.ts`); no rule of this page" },
      { anchor: "firm-soft.md#beginner-pick-one", quote: "**-r** holds the *don't* only for now; **`yul`** forbids outright.", why: "a practice answer on the meaning of `yur` and `yul`; no form is ruled out" },
    ],
    pending: [
      { anchor: "speech-moves.md#vocative", quote: "A call only says who you're talking to, and it doesn't change what the sentence claims.", why: "the `call` family row's `orderCite` (`speech/frames.ts`) quotes it, but `--prose` counts no family row's cite as backing" },
      { anchor: "speech-moves.md#vocative", quote: "If you have called no one and only two people are talking, it's the other one.", why: "the log's addressee rule (decision D16 of `solver-coverage.md`): no field states a default addressee" },
    ],
  },
  claims: [
    { cite: { anchor: "firm-soft.md#firm-or-soft-act", quote: "In the same way, `yul vowurol.` (*Don't walk.*) forbids the walking, and `yum` says you'd prefer that the other person didn't:" }, works: "yul ….", fill: [{ group: "verb" }, { roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "firm-soft.md#firm-or-soft-act", quote: "In the same way, `yul vowurol.` (*Don't walk.*) forbids the walking, and `yum` says you'd prefer that the other person didn't:" }, works: "yum ….", fill: [{ group: "verb" }, { roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "speech-moves.md#vocative", quote: "In the same way, `yalazun guzemel.` is *sleepy Alazun!*." }, works: "yalazun ….", fill: [{ group: "adjective", as: "adjective" }, { roles: ["adjective"], root: "uzeme", endings: ["concrete"], plural: false, notGl: true }] },
    { cite: { anchor: "speech-moves.md#act-word-order", quote: "An act word with another ending, which you'll meet later, takes the same order as the `-l` word with its vowel." }, untestable: "A default order is advice: the parser takes the words of any act in every order." },
  ],
  summaries: {
    texts: [
      { anchor: "speech-moves.md#turn-y", says: "turn = one speech move (statement, question, command, other act; also talk only to yourself).", kind: "noise", about: "remark", why: "a definition of *turn*; no form is ruled out" },
      { anchor: "speech-moves.md#continue-x", says: "Therefore a cat runs.", name: "therefore-cat-runs", kind: "noise", about: "remark", why: "the second sentence of the example's English gloss; no rule" },
      { anchor: "speech-moves.md#continue-x", says: "Does a cat run?", name: "does-cat-run", kind: "noise", about: "remark", why: "the second sentence of the example's English gloss; no rule" },
      { anchor: "speech-moves.md#vocative", says: "A call only says who is addressed, never changes the claim → it changes nothing a stance word says.", kind: "pending", why: "only the `call` family's `order: commutes` (`speech/frames.ts`) says a call and a stance word cover each other either way, and `--prose` counts no family row's cite as backing" },
    ],
    order: [
      { anchor: "firm-soft.md#firm-or-soft-act", order: ["sentence.leftEdge.Force#act-word-act", "force.rankMore#you-stand-behind", "force.and#vowel-picks-act", "force.and#write-act-word", "sentence.leftEdge.Force#each-soft-word", "choose sentence.leftEdge.Force", "force.and#may-still-states", "force.rankMore#let-s-with", "polar.starter (src/grammar/questions/polar.ts)", "turnSeriesCall", "sentence.leftEdge.Hook (src/grammar/hooks/discourse.ts)"] },
      { anchor: "firm-soft.md#act-for-now", order: ["force.and#third-act-word", "force.and#provisional-statement-as", "force.orExactlyOne", "force.rankMore#command-for-now", "force.not#hold-off-don", "force.not#contrast-forbids-outright", "force.rankMore#is-not-soft", "sentence.leftEdge.Force"] },
      { anchor: "speech-moves.md#turn-y", order: ["noise", "turnMidSentence#word-starts-new", "turnMidSentence#word-after-finished", "turnMidSentence#period-closes-body", "finalPeriod"] },
      { anchor: "speech-moves.md#vocative", order: ["sentence.leftEdge.turnWord", "sentence.turnWord.Vocative#word-in-is", "token.yVocative", "sentence.turnWord.Vocative#near-miss", "sentence.turnWord.adjectivePackage", "sentence.turnWord.Vocative#call-by-kind", "pending", "turnMidSentence", "link.listener"] },
      { anchor: "speech-moves.md#interjections-reactions", order: ["sentence.reaction.Interjection", "token.yInterjection", "sentence.reaction.adjectivePackage", "sentence.leftEdge.reaction"] },
      { anchor: "speech-moves.md#speech-act-statement-question-command", order: ["token.force", "sentence.leftEdge.Force#act-word-vowel", "force.and", "force.rankMore#who-is-to", "sentence.leftEdge.Force#call-can-come"] },
      { anchor: "speech-moves.md#turn-edge", order: ["sentence.leftEdge.Force", "turnMidSentence"] },
      { anchor: "speech-moves.md#act-word-order", order: ["sentence.unit.objectCoord (src/grammar/clause/core.ts)", "sentence.leftEdge.Force#statement-verb-late", "sentence.leftEdge.Force#act-word-s", "sentence.leftEdge.Force#only-command-starts", "sentence.unit.extraNounCoord (src/grammar/clause/core.ts)", "sentence.leftEdge.Force#question-with-no"] },
      { anchor: "speech-moves.md#continue-x", order: ["turnMidSentence#word-continues-speech", "sentence.bodyClause.Linker", "noise#therefore-cat-runs", "turnMidSentence#contrast-starts-new", "noise#does-cat-run"] },
    ],
  },
} satisfies GrammarFile;
