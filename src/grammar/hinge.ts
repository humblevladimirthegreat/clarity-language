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
      // The members a pair exception tells apart: *if* (`thohem`, rows 5 to 7), *only if* (`thebem`, row 6), *iff*
      // (rows 5 and 6) and *because* (`thahum`, row 10). A hinge's member is the one its gloss names (`iff.enough` is
      // *iff*, `because.fault` is *because*).
      members: [
        { id: "if", anchor: "causation.md#if" },
        { id: "only-if", anchor: "causation.md#only-if" },
        { id: "iff", anchor: "causation.md#only-if" },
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
      // MAY over a hinge is row 15 on the conditional term (MAY 17); *because* over MAY is row 10 with the outcome a
      // choice, `cause(Cond, may(Out))` (R4b-6). A hinge over MAY and MAY over *because* are the exceptions below and in
      // may.ts.
      composesWith: ["holder", "stance.may"],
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
    {
      // R4a-9 for *only-if*: no conditional term; the say term is the outcome, the condition stays your own claim.
      over: "hinge.only-if",
      under: "say",
      rules: [
        { head: "holds(neg(say(W, P, R, A, E, Out)))", body: ["fits(C, c(Id))", "holds(neg(C))", "on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["fits(o(Id), S)", "holds(say(W, P, R, A, E, S))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#holders-and-say-words", quote: "rows 5 to 7 with the say term as the outcome and no conditional term" },
    },
    {
      // R4a-9 for *iff*: no conditional term; the say term is the outcome, the condition stays your own claim.
      over: "hinge.iff",
      under: "say",
      rules: [
        { head: "holds(say(W, P, R, A, E, Out))", body: ["fits(c(Id), C)", "holds(C)", "on(Id)"], kind: "holds" },
        { head: "holds(neg(Cond))", body: ["fits(S, o(Id))", "holds(neg(say(W, P, R, A, E, S)))", "on(Id)"], kind: "holds" },
        { head: "holds(neg(say(W, P, R, A, E, Out)))", body: ["fits(C, c(Id))", "holds(neg(C))", "on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["fits(o(Id), S)", "holds(say(W, P, R, A, E, S))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#holders-and-say-words", quote: "rows 5 to 7 with the say term as the outcome and no conditional term" },
    },
    {
      // MAY 17 for *only-if* (R4b-26, D19): the outcome possible when the condition holds, and row 6's forward rule plain.
      over: "hinge.only-if",
      under: "stance.may",
      rules: [
        { head: "holds(onlyif(c(Id), may(o(Id))))", body: ["on(Id)"], kind: "holds" },
        { head: "{ holds(Out) }", body: ["holds(onlyif(c(Id), may(o(Id))))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
        { head: "holds(neg(Out))", body: ["holds(onlyif(c(Id), may(o(Id))))", "fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds", quote: "*Only if* over MAY" },
    },
    {
      // MAY 17 for *iff* (R4b-26, D19): the outcome possible when the condition holds, and row 6's forward rule plain.
      over: "hinge.iff",
      under: "stance.may",
      rules: [
        { head: "holds(iff(c(Id), may(o(Id))))", body: ["on(Id)"], kind: "holds" },
        { head: "{ holds(Out) }", body: ["holds(iff(c(Id), may(o(Id))))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
        { head: "holds(neg(Out))", body: ["holds(iff(c(Id), may(o(Id))))", "fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds", quote: "*Only if* over MAY" },
    },
    {
      // Because 13, *only because*: `thebem` over `thahum`, two hinges on one condition, row 10 and then row 6.
      over: "hinge.only-if",
      under: "hinge.because",
      rules: [
        { head: "holds(Out)", body: ["on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["on(Id)"], kind: "holds" },
        { head: "holds(cause(Cond, Out))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(onlyif(c(Id), o(Id)))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(neg(Out))", body: ["holds(onlyif(c(Id), o(Id)))", "fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["holds(onlyif(c(Id), o(Id)))", "fits(o(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#because-fault-and-contrary-to" },
    },
  ],
} satisfies GrammarFile;
