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
          { name: "turnWords", slot: { letters: ["y"] }, min: 1 },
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
          { name: "turnWords", slot: { letters: ["y"] }, min: 1 },
          { name: "body", rest: true, min: 1 },
        ],
      },
      reads: { class: "structure", classKey: "body:sentence" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#who-acts-and-the-action", quote: "A period ends the statement, so these two words are already a whole sentence." },
        { anchor: "speech-moves.md#turn-y", quote: "A `/y/` word starts a new turn, so the `/y/` words go at the start of the turn, before its **body** (the subject, object, verb, and the rest of the clause)." },
      ],
      noTeaching: {
        "clause.md#who-acts-and-the-action": "clause.md cites only that a period ends a statement; a statement there carries no turn word, and a body after a turn word is taught at speech-moves.md#speech-act-statement-question-command.",
        "speech-moves.md#turn-y": "speech-moves.md#turn-y states that /y/ words open a turn before any /y/ word is taught; the turn words and the act words this row orders are taught later on the page (#vocative, #speech-act-statement-question-command).",
      },
      accept: ["yol vowurol.", "yel zodozel vowurol."],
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
      slots: [{ letters: ["y"] }],
      status: "allowed",
      message: "a /y/ word starts a turn, before its body; end the sentence before it with a period",
      cite: [
        { anchor: "speech-moves.md#turn-y", quote: "A `/y/` word starts a new turn, so the `/y/` words go at the start of the turn, before its **body** (the subject, object, verb, and the rest of the clause)." },
        { anchor: "speech-moves.md#turn-y", quote: "One after `vowurol` would come after a finished body, so it would never belong to that body: it would start the next turn." },
      ],
      noTeaching: {
        "speech-moves.md#turn-y": "The row only forbids a /y/ word after a turn's body; speech-moves.md#turn-y states it before any /y/ word is taught, and the turn words' own rows show the order it keeps.",
      },
      accept: ["yel zodozel vowurol.", "zodozel vowurol. yel zogozel veruvol."],
      reject: ["zodozel yel vowurol.", "zodozel vowurol yel."],
    },

    // ---- calls (turn-word-rules.ts `turnWord`; scope.ts `edgeFrames`) ----
    // The grammar's `turnWord` rule is a call or a reaction; the trace names a reaction's node `reaction`
    // (construction-trace.ts `nodeRule`), so these ids are a call's alone and the reaction's are below.
    {
      id: "sentence.leftEdge.turnWord",
      shape: "placement",
      summary: "call or greeting at the left edge",
      at: ["turn"],
      placement: { scope: "sentence", positions: [{ name: "turnWord", slot: { letters: ["y"] }, min: 1, max: 1 }] },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "To call someone, put `/y/` before their name, which ends in `-n`." },
        { anchor: "speech-moves.md#vocative", quote: "The call can be the whole turn or come before a clause." },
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
      placement: { scope: "sentence", positions: [{ name: "call", slot: { letters: ["y"], endings: ["n"] }, min: 1, max: 1 }] },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "To call someone, put `/y/` before their name, which ends in `-n`." },
        { anchor: "speech-moves.md#vocative", quote: "A `/y/` word that ends in `-n` is always a call." },
        { anchor: "speech-moves.md#vocative", quote: "To call someone by what they are (*Waiter!*, *Doctor!*), use the kind as a title: it still ends in `-n`, so `yagayun` calls the guard." },
      ],
      accept: [{ text: "yalazun.", teach: true }, { text: "yalon golowon.", teach: true }, { text: "yagayun.", teach: true }],
      reject: [],
      differ: [["yagayun.", "yagayul."]],
    },
    {
      id: "token.yVocative",
      shape: "word",
      summary: "/y/ name (-n), named span, or resume (-r): a vocative",
      slots: [{ letters: ["y"], endings: ["n"] }],
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "To call someone, put `/y/` before their name, which ends in `-n`." },
        { anchor: "speech-moves.md#vocative", quote: "Change the first letter and it's no longer a call." },
      ],
      accept: [{ text: "yalazun.", teach: true }],
      reject: [],
      differ: [["yalazun yol vowurol.", "yol zalazun vowurol."]],
    },
    // A `/ɡ/` package after a call; a reaction's is `sentence.reaction.gPackage`.
    {
      id: "sentence.turnWord.gPackage",
      shape: "placement",
      summary: "/ɡ/ after a call describes the person called (family name)",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "turnWord", slot: { letters: ["y"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { letters: ["g"] }, min: 1 },
        ],
      },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "A `/ɡ/` word right after the call describes the person you call, as it would after any noun." },
        { anchor: "speech-moves.md#vocative", quote: "That's how you call someone by their full name: the family name follows the call as a `/ɡ/` word." },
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
      slots: [{ letters: ["y"], endings: ["n"], set: "parser.JOIN_SERIES" }],
      slotsList: "rejected",
      status: "closed",
      decision: "design-decisions.md#closed-root-endings",
      advice: "On `/y/`, `-n` calls someone: give the act word `-l`, `-m` or `-r`.",
      message: "an act or polar series word takes -l / -m / -r, never the call ending -n (`yan`, `yaen`)",
      cite: { anchor: "speech-moves.md#vocative", quote: "A `/y/` word that ends in `-n` is always a call." },
      accept: [{ text: "yalazun.", teach: true }, "yel zodozel vowurol."],
      reject: ["yan.", "yen.", "yon.", "yun.", "yaon."],
    },
    // Singular *you* links to the speaker's last call (`buildHeadTerm`, read-terms.ts; the call is a discourse slot,
    // discourse-slots.ts). No field names *singular `awa` on `-n` in any role* (run-state R1, Fields).
    {
      id: "link.listener",
      shape: "predicate",
      slots: [{ set: "closed.pronoun", root: "awan" }],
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
      ],
      accept: [{ text: "yalazun. zawan vowurol.", teach: true }],
      reject: [],
    },

    // ---- reactions (turn-word-rules.ts `turnWord`; scope.ts `edgeFrames`) ----
    // A reaction's turn word and what describes it read the reaction's own key, `edge:interjection`, the key of the
    // frame the reader gives it, never the call's.
    {
      id: "sentence.leftEdge.reaction",
      shape: "placement",
      summary: "reaction at the left edge",
      at: ["turn"],
      placement: { scope: "sentence", positions: [{ name: "reaction", slot: { letters: ["y"] }, min: 1, max: 1 }] },
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "An **interjection** is a short reaction or exclamation that stands on its own." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "To react and then say that something is big, end the reaction with a period and start a new sentence." },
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
      placement: { scope: "sentence", positions: [{ name: "reaction", slot: { letters: ["y"], endings: ["l", "m"] }, min: 1, max: 1 }] },
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "An **interjection** is a short reaction or exclamation that stands on its own." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "Write the reaction as a `/y/` word with an ordinary ending: `-l` for the everyday sense, `-m` for the abstract sense, as on any [first mention](word-endings.md)." },
      ],
      accept: [{ text: "yemel.", teach: true }, { text: "yemem.", teach: true }, { text: "yagayul.", teach: true }],
      reject: [],
      differ: [["yemel.", "yemem."]],
    },
    {
      id: "sentence.reaction.gPackage",
      shape: "placement",
      summary: "/ɡ/ after a reaction describes it (*big surprise*)",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "reaction", slot: { letters: ["y"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { letters: ["g"] }, min: 1 },
        ],
      },
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "A `/ɡ/` word right after a reaction describes it, as one after a call describes the person called." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "That's still one reaction, and it doesn't say that anything is big." },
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
      slots: [{ letters: ["y"], endings: ["l", "m"] }],
      reads: { class: "frame:attitude", classKey: "edge:interjection" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#interjections-reactions", quote: "With `-n` you call someone (`yalazun`, `yagayun`), and with `-l` or `-m` you give the reaction itself." },
        { anchor: "speech-moves.md#interjections-reactions", quote: "So `yagayul` is *Guard!* shouted as an alarm, and `yagayun` calls the guard over." },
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
          { name: "calls", slot: { letters: ["y"], endings: ["n"] }, min: 0 },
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
      ],
      accept: [{ text: "yol vowurol.", teach: true }, { text: "yalazun yol vowurol.", teach: true }, { text: "yam zazozon vowurol.", teach: true }, "yur vowurol."],
      reject: [],
      prefer: { preferSlot: "actWords", realize: "actOrder" },
    },
    // A statement, command or prohibition word as a whole turn, with no body and no polar word after it (`enforceResult`,
    // enforce.ts). Only a question word stands alone (`reading.bareQuestion`: `yel.`, `yem.`); a check-back has its polar
    // word (`yal yaol.`), and a one-citation turn its citation (`yul azozon.`). A pair of act words with no body is not
    // rejected: the pages name each pair by itself (`yal yel`, more-turn-words.md#stacked-acts), and the docs lint parses
    // such a mention as a sentence.
    {
      id: "actNoBody",
      shape: "predicate",
      rejection: "actNoBody",
      predicate: "enforceResult",
      status: "open",
      site: "speech-moves.md#speech-act-statement-question-command",
      note: "No page says what a statement, command or prohibition word does with no body: nothing is stated, ordered or forbidden. Only the question word alone has a reading (`yel.`, *Huh?*).",
      advice: "Give the act its body (`yol vowurol.`, `yul vowurol.`), or answer with a polar word (`yaol.`, `yuol.`).",
      message: "a statement, command or prohibition word needs a body after it (`yol vowurol.`); alone it states, orders or forbids nothing, and only a question word stands alone (`yel.`, *Huh?*)",
      accept: ["yol vowurol.", "yel.", "zazozon vowurol. yal yaol.", "yul azozon."],
      reject: ["yal.", "yol.", "yul.", "yam.", "yel zazozon vowurol. yal.", "yom vowurol zayan. yal.", "yalazun yol."],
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
      accept: [{ text: "yol vowurol.", teach: true }],
      reject: [],
    },
    // One row per act vowel; the soft ending's `force.soft` is questions.md's. A set row over
    // `parser.FORCE_CONSTRUCTIONS` would write `force.soft` too, so the four are written out (run-state R1).
    {
      id: "force.a",
      shape: "word",
      summary: "yal statement",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "a" }],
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
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "The statement word is `yal`, but a period already marks a statement, so you usually leave `yal` out." },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      ],
      accept: [{ text: "yal zodozel vowurol.", teach: true }, { text: "yam zazozon vowurol.", teach: true }, { text: "yar zazozon vowurol.", teach: true }],
      reject: [],
      // The implied act word's preferred form holds no act word, so it stands here, not as an accept witness.
      same: [["yal zodozel vowurol.", "zodozel vowurol."]],
      prefer: { implied: "statementAct" },
    },
    {
      id: "force.e",
      shape: "word",
      summary: "yel question",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "e" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "With `yel` you ask." },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      ],
      accept: [{ text: "yel zodozel vowurol.", teach: true }, "yem zodozel vowurol.", "yer zodozel vowurol.", { text: "yer zazozon vowurol.", teach: true }, { text: "yem zalazun vowurol.", teach: true }],
      reject: [],
      differ: [["yel zodozel vowurol.", "zodozel vowurol."]],
    },
    {
      id: "force.o",
      shape: "word",
      summary: "yol command",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "o" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Change the `o` to `u`, and you forbid the same action:" },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      ],
      accept: [{ text: "yol vowurol.", teach: true }, { text: "yom vowurol.", teach: true }, { text: "yor vowurol.", teach: true }],
      reject: [],
      differ: [["yol vowurol.", "yul vowurol."]],
    },
    {
      id: "force.u",
      shape: "word",
      summary: "yul prohibition",
      slots: [{ set: "parser.FORCE_CONSTRUCTIONS", root: "u" }],
      reads: { class: "frame:force", classKey: "edge:force" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#speech-act-statement-question-command", quote: "Change the `o` to `u`, and you forbid the same action:" },
        { anchor: "firm-soft.md#firm-or-soft-act", quote: "Every turn states, asks, commands, or forbids, and its [act word](speech-moves.md#speech-act-beginner) says which: `y`, a vowel for the act, and `-l`." },
        { anchor: "firm-soft.md#act-for-now", quote: "`-r` goes on all four act vowels:" },
      ],
      accept: [{ text: "yul vowurol.", teach: true }, { text: "yum vowurol.", teach: true }, { text: "yur vowurol.", teach: true }],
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
      ],
      accept: [{ text: "zazozon zalazun zal vowurol.", teach: true }, { text: "yol vowurol.", teach: true }],
      reject: [],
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
        classNote: "Points back to the one sentence before the period. A sentence-initial `xan` or `xun` sits here too and reads as `xevewom`, clearing the topic; `xun` also wraps its clause's verb in the denial `vul` gives, as in a clause join (`read-clauses.ts`, `sentence-linkers.md#continue-x`). On any other `/x/` word, a topic word or agenda number (`topic.md#topic`): links nothing to the claim",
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
      ],
      accept: [{ text: "zodozel vowurol. xahom zogozel veruvol.", teach: true }, "zazozon vowurol. xun zahelan vowurol.", { text: "xazozon. xezem zalazun veruvol.", teach: true }],
      // A sentence takes one `/x/` word (`max: 1`), so a topic word after a linker does not read, and the realizer has no place for one.
      reject: ["zazozon vowurol. xavedam xodozel zalen vowurol."],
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
      // The realizer writes a topic word where it writes a sentence linker, the sentence's one `/x/` word (`words.linkers`,
      // `LINKER_LINKS`, src/realize/link-linker.ts), by its root or its `-r` resume (`topicLeaf`).
      prefer: { preferSlot: "linker", realize: "topicLeaf" },
      status: "allowed",
      cite: [
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." },
        { anchor: "speech-moves.md#continue-x", quote: "A **linker** is an `/x/` word that connects one sentence to the next, like English *therefore* or *however*." },
      ],
      accept: [{ text: "zodozel vowurol. xahom zogozel veruvol.", teach: true }, "xazozon zalen vowurol. xazozor zalen vehohel.", { text: "zazozon dedavol vayebel. xezem zazozon vehohel.", teach: true }],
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
} satisfies GrammarFile;
