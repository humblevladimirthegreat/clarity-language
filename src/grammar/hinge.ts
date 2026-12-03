// The family row of the condition hinge (*if*, *because*; the `hinge` frame family): what the engines do today (filled in P5a of the extended pilot).
import type { GrammarFile } from "./types.js";

export const grammar = {
  page: "causation.md",
  file: "src/grammar/hinge.ts",
  families: [
    {
      family: "hinge",
      anchor: "causation.md#if",
      seat: "body",
      order: "text",
      underForce: { anchor: "causation.md#if" },
      textCites: [{ cites: [{ anchor: "dependents.md#hinges" }] }, { cites: [{ anchor: "stand-in-vowels.md#stand-in-back" }], except: ["binder"] }],
      // The members a pair exception tells apart: *if* (`thohem`, rows 5 to 7) and *because* (`thahum`, row 10).
      members: [
        { id: "if", anchor: "causation.md#if" },
        { id: "because", anchor: "because-and-iff.md#choosing-a-hinge" },
      ],
      forms: [
        { key: "overlay:clause_hinge:th", reach: "clause", anchor: "causation.md#if" },
        { key: "overlay:clause_hinge:g", reach: "noun", anchor: "causation.md#if" },
        { key: "overlay:clause_hinge:h", reach: "clause", anchor: "dependents.md#hinges" },
        { key: "overlay:cause:th", reach: "clause", anchor: "cause.md#mechanism" },
        { key: "overlay:cause:w", reach: "adjective", anchor: "cause.md#mechanism" },
      ],
      boundaryColumn: "outerFrames",
      // The `/th/` hinges drop from a short reply (read-reply.ts `carries`); the `/h/` and `/ɡ/` forms would carry.
      inShortReply: "dropped",
      // No wrap: a hinge writes a term, `if(c(Id), o(Id))`, and rules; a wrap over it acts on that term.
      // The holder's view over a hinge wraps the term, the heads and the premises (the holder's row lists the pair too).
      composesWith: ["holder"],
    },
  ],
  pairExceptions: [
    {
      // R4a-9: no conditional term; the say term is the outcome, the condition stays your own claim.
      over: "hinge.if",
      under: "say",
      rules: [
        { head: "holds(say(W, P, R, A, E, Out))", body: ["fits(c(Id), C)", "holds(C)", "on(Id)"], kind: "holds" },
        { head: "holds(neg(Cond))", body: ["fits(S, o(Id))", "holds(neg(say(W, P, R, A, E, S)))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#holders-and-say-words", quote: "rows 5 to 7 with the say term as the outcome and no conditional term" },
    },
    {
      // *because* over a say word has no row (`hinge`, translate-conditions.ts: `sayOut && because`).
      over: "hinge.because",
      under: "say",
      rules: "noRow",
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      // MAY 17: the outcome possible, a choice held plainly, with no backward rule.
      over: "hinge.if",
      under: "stance.may",
      rules: [
        { head: "holds(if(c(Id), may(o(Id))))", body: ["on(Id)"], kind: "holds" },
        { head: "{ holds(Out) }", body: ["holds(if(c(Id), may(o(Id))))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds", quote: "then row 5's forward rule as a choice" },
    },
  ],
} satisfies GrammarFile;
