// The `force` and `call` family rows (the speech family) and their pairs: the scope profiles as they stand (filled
// in P2 of grammar-tables-speech-dependents).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/speech/frames.ts",
  families: [
    {
      // The act words on the turn's edge. Its pairs with the body families are the seat rule's (scope-profiles.ts
      // `derive`, rule `edge`), which no field names. `force×force` is derived: a doubled act word commutes (the
      // `repeat` member's case), and two different act words take text order with the stacked-acts anchor (`textCites`).
      family: "force",
      anchor: "speech-moves.md#speech-act-statement-question-command",
      seat: "edge",
      order: "text",
      traits: { reach: "sentence", order: "text", layer: "act", owner: "speaker", carry: "thread", doubling: "intensify" },
      self: true,
      textCites: [
        {
          cites: [{ anchor: "more-turn-words.md#stacked-acts", quote: "Two different act words say both: the *first* is what you really do, and the *second* is how it sounds." }],
          with: ["force"],
        },
      ],
      members: [
        {
          id: "repeat",
          member: "repeat",
          anchor: "more-turn-words.md#doubled-act",
          cases: [{ with: "force", order: "commutes", cites: [{ anchor: "more-turn-words.md#doubled-act" }] }],
        },
        { id: "greeting", keys: ["reading:greeting"], claims: false, anchor: "evidentiality.md#carry-forward" },
      ],
      // Every `FRAME_KEYS` key of the family (scope.ts), each with its hand anchor.
      forms: [
        { key: "edge:force", reach: "clause", anchor: "speech-moves.md#speech-act-statement-question-command", note: "On the turn's left edge, outside the body; firm / soft / for-now ending is a `value` (`firm-soft.md#firm-or-soft-act`); a stack's first word is the act (`more-turn-words.md#stacked-acts`)" },
        { key: "ask:yesNo", reach: "clause", anchor: "questions.md#question", note: "`AskRecord`: the question type is a `value` of the force frame" },
        { key: "ask:fillAsk", reach: "clause", anchor: "questions.md#fill-ask", note: "The blank is a `blank` term, which carries its join word's `values`: the `series` that says what it asks for (`fill-ask-roles.md#fill-ask-arity`), its `ending`, a hooked join's `hook` and a plural `x`; a digitless number blank (`drar`) carries its `number` and `marker` instead of a `series`; the fill job binds each `blank` term; `follows` / `couldBe` answer `beyond`" },
        { key: "ask:rhetorical", reach: "clause", anchor: "more-turn-words.md#stacked-acts" },
        { key: "reading:bareQuestion", reach: "clause", anchor: "questions.md#question", note: "No body: asks about what was just said" },
        { key: "reading:greeting", reach: "clause", anchor: "word-endings.md#greeting", note: "The named citation alone, followed by a period, in a turn with nothing on its left edge; a citation with no period after it (`azozon` at the end of the text: a list, a heading) is a label and gets no frame (`word-endings.md#greeting`), and in a cite's words the cite's close ends the last turn (`d[azozon]` greets); a one-name reply after a statement word (`yal`, `yam`, `yar`), or one that answers a `zar` or `dar` blank or a range blank on `/z/` or `/d/` ends, is an answer (`questions.md#fill-ask`, `ranges.md#ranges`). The frame keeps the name and hosts the role's term. A bid on the citation (`alahexon.`, no `/y/`; `conversation-length.md#conversation-length`) sits on the left edge and is this frame too, in a turn its period ends, hosting the name it greets with (the microphone named as the speaker term, the headphones as the listener term), as a plain greeting hosts its role's term; under `/y/` it is a call. Never pairs: a greeting turn holds no other frame" },
        { key: "lexReading:greeting", reach: "clause", anchor: "word-endings.md#greeting", note: "A greeting turn" },
      ],
      // "the outer clause's whole-clause frames, the turn's edge frames among them" (boundaries.ts).
      boundaryColumn: "outerFrames",
      // An `edge:` frame is not carried into a short reply (read-reply.ts `carries`). The non-`edge:` keys carry no
      // form-level value: `carries` drops them only when their word is on the turn edge or `/th/`.
      inShortReply: "dropped",
    },
    {
      // A call: on the turn's edge, and it commutes with every family (scope-profiles.ts `derive`, rule `call`), which no
      // field names.
      family: "call",
      anchor: "speech-moves.md#vocative",
      seat: "edge",
      order: "commutes",
      traits: { reach: "sentence", order: "free", layer: "act", owner: "speaker", carry: "address", doubling: "free" },
      orderCite: { anchor: "speech-moves.md#vocative", quote: "A call only says who you're talking to, and it doesn't change what the sentence claims." },
      self: true,
      forms: [{ key: "edge:vocative", reach: "clause", anchor: "speech-moves.md#vocative", note: "Names the addressee (`party`); in the scope record, and commutes with every frame. The log gives each turn its `addressees` (`LogEntry`): its own calls, the frames on its utterance's first body; else its speaker's last call since anyone's goodbye; else, with two speakers, the other one (decision D16 of `solver-coverage.md`). A reading with only a call claims nothing" }],
      boundaryColumn: "outerFrames",
      // An `edge:` frame is not carried into a short reply (read-reply.ts `carries`).
      inShortReply: "dropped",
    },
  ],
} satisfies GrammarFile;
