// The family row of the say words (the `say` frame family): what the engines do today (filled in P5a of the extended pilot).
import type { GrammarFile } from "./types.js";

export const grammar = {
  page: "permission-consent.md",
  file: "src/grammar/say.ts",
  families: [
    {
      family: "say",
      anchor: "permission-consent.md#say-words",
      seat: "body",
      order: "text",
      orderCite: { anchor: "permission-consent.md#say-words", quote: "the earlier of the two words covers the later" },
      forms: [{ key: "wordFamily:say", reach: "clause", anchor: "permission-consent.md#say-words" }],
      boundaryColumn: "outerFrames",
      // A say word is an `/h/` word, so a short reply keeps it (read-reply.ts `carries`).
      inShortReply: "carried",
      // The head only: the say term wraps the head, and the premises (the kind, a hinge's condition) stay bare.
      wrap: [{ kind: "say", premises: "bare" }],
      // The holder's view over a say word gives `view(H, say(.., T))` (the holder's row lists the pair too). MAY over a
      // say word is row 15 on the say term (MAY 17, R4b-20); a say word over MAY is data (below).
      composesWith: ["holder", "stance.may"],
    },
  ],
  pairExceptions: [
    {
      // R4a-12: a say word over a hinge, *because* or MAY is data, `holds(say(W, P, R, A, E, D)) :- on(Id).`, no rules.
      over: "say",
      under: "hinge",
      rules: "data",
      cite: { anchor: "solver.md#holders-and-say-words", quote: "No part holds, no MAY choice, no hinge rule." },
    },
    {
      over: "say",
      under: "stance.may",
      rules: "data",
      cite: { anchor: "solver.md#holders-and-say-words", quote: "No part holds, no MAY choice, no hinge rule." },
    },
  ],
} satisfies GrammarFile;
