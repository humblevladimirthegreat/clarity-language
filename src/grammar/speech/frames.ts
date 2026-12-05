// The `force` and `call` family rows (the speech family) and their pairs: the scope profiles as they stand (filled
// in P2 of grammar-tables-speech-dependents).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/speech/frames.ts",
  families: [
    {
      // The act words on the turn's edge. Its pairs with the body families are the seat rule's (scope-profiles.ts
      // `derive`, rule `edge`), which no field names; `force×force` is the `stacked-acts` exception, whose first case
      // the `repeat` member states (its second, text order citing `stacked-acts` alone, is no `textCites`: a text case
      // always cites `clause.md#which-covers-which` first).
      family: "force",
      anchor: "speech-moves.md#speech-act-statement-question-command",
      seat: "edge",
      order: "text",
      self: true,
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
        { key: "edge:force", reach: "clause", anchor: "speech-moves.md#speech-act-statement-question-command" },
        { key: "ask:yesNo", reach: "clause", anchor: "questions.md#question" },
        { key: "ask:fillAsk", reach: "clause", anchor: "questions.md#fill-ask" },
        { key: "ask:rhetorical", reach: "clause", anchor: "more-turn-words.md#rhetorical" },
        { key: "reading:bareQuestion", reach: "clause", anchor: "questions.md#question" },
        { key: "reading:greeting", reach: "clause", anchor: "word-endings.md#greeting" },
        { key: "lexReading:greeting", reach: "clause", anchor: "word-endings.md#greeting" },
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
      orderCite: { anchor: "speech-moves.md#vocative", quote: "A call only says who you're talking to, and it doesn't change what the sentence claims." },
      self: true,
      forms: [{ key: "edge:vocative", reach: "clause", anchor: "speech-moves.md#vocative" }],
      boundaryColumn: "outerFrames",
      // An `edge:` frame is not carried into a short reply (read-reply.ts `carries`).
      inShortReply: "dropped",
    },
  ],
} satisfies GrammarFile;
