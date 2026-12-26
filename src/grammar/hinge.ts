// The family row of the condition hinge (*if*, *because*; the `hinge` frame family): what the engines do today (filled in P5a of the extended pilot).
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/hinge.ts",
  families: [
    {
      family: "hinge",
      anchor: "causation.md#if",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      underForce: { anchor: "causation.md#if" },
      textCites: [{ cites: [{ anchor: "dependents.md#hinges" }] }, { cites: [{ anchor: "stand-in-vowels.md#stand-in-back" }], except: ["binder"] }],
      // The members a pair exception tells apart: *if* (`thohem`, rows 5 to 7), *only if* (`thebem`, row 6), *iff*
      // (rows 5 and 6), *because* (`thahum`, row 10) and *although* (`thezem`, row 59, and *even if* over *if*). A hinge's member is the one its gloss names (`iff.enough` is
      // *iff*, `because.fault` is *because*).
      members: [
        { id: "if", anchor: "causation.md#if" },
        { id: "only-if", anchor: "causation.md#only-if" },
        { id: "iff", anchor: "causation.md#only-if" },
        { id: "because", anchor: "because-and-iff.md#choosing-a-hinge" },
        { id: "although", anchor: "dependents.md#hinges" },
      ],
      forms: [
        { key: "overlay:clause_hinge:stance", reach: "clause", anchor: "causation.md#if", note: "Stacked hinge: a `/th/` hinge-family word (`clause_hinge:stance`, `cause:stance`) with no `/b/`, right before a `/th/` hinge that has one, shares that `/b/`: the same `hosted` term, and its own `grounds` link when the `/b/` is the next sentence. The pages state *only because* `thebem thahum` (`because-and-iff.md#choosing-a-hinge`), *even if* `thezem thohem` (`because-and-iff.md#unless-and-even-if`), and CAUSE `thewom` before a hinge (`cause.md#mechanism`)" },
        { key: "overlay:clause_hinge:adjective", reach: "noun", anchor: "causation.md#if", note: "on a noun; frame by default. Stacks the same way among one noun's details, *depends on* `gebem gahum` (`because-and-iff.md#choosing-a-hinge`): a hinge detail with no `/b/`, right before one that has one, shares its `hosted` term (`/ɡ/` takes no `blarl`)" },
        { key: "overlay:clause_hinge:adverb", reach: "clause", anchor: "dependents.md#hinges", note: "whereas, so … that; frame by default" },
        { key: "overlay:cause:stance", reach: "clause", anchor: "cause.md#mechanism", note: "Right before a hinge with a `/b/`, shares it (the stacked hinge, the `clause_hinge:stance` row)" },
        { key: "overlay:cause:nextDescriber", reach: "adjective", anchor: "cause.md#mechanism", note: "adjective reach; frame by default" },
      ],
      boundaryColumn: "outerFrames",
      // Its layer gives the other value; a `/th/` word drops (read-reply.ts `carries`).
      shortReply: { value: "dropped", cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "The speaker's own words are the act word (the word that names a statement, question, or command) and the `/th/` words, which say how the speaker stands to the claim, as `thomam` *maybe* does." } },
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
      // R4a-9: no conditional term; the say term is the outcome, the condition stays your own claim. The three say
      // pairs spell the say term's fields by name (`Who`, `Part`, `Reach`, `Answer`, `Ending`), so `P` is the program's
      // variable, as in rows 5 to 7. The solver writes these rules (`sayOutcomeRules`, translate-pairs.ts): the say term
      // is on the outcome's slot, its denial outside it.
      over: "hinge.if",
      under: "say",
      in: "outcome",
      rules: [
        { head: "holds(say(Who, Part, Reach, Answer, Ending, Out))", body: ["fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
        { head: "holds(neg(Cond))", body: ["fits(P, o(Id))", "holds(neg(say(Who, Part, Reach, Answer, Ending, P)))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#holders-and-say-words", quote: "**A hinge over a say word:** rows 5 to 7 with the say term as the outcome and no conditional term." },
    },
    {
      // *because* over a say word has no row (`hinge`, translate-conditions.ts: `sayOut && because`).
      over: "hinge.because",
      under: "say",
      in: "outcome",
      rules: "noRow",
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      // MAY 17: the outcome possible, a choice held plainly, with no backward rule.
      over: "hinge.if",
      under: "stance.may",
      in: "outcome",
      rules: [
        { head: "holds(if(c(Id), may(o(Id))))", body: ["on(Id)"], kind: "holds" },
        { head: "{ holds(Out) }", body: ["holds(if(c(Id), may(o(Id))))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds", quote: "**A hinge over MAY:** the term `if(c(Id), may(o(Id)))`, held plainly, then row 5's forward rule as a choice, and no backward rule; `c(Id)` is the hinge's condition and `o(Id)` its outcome." },
    },
    {
      // R4a-9 for *only-if*: no conditional term; the say term is the outcome, the condition stays your own claim.
      over: "hinge.only-if",
      under: "say",
      in: "outcome",
      rules: [
        { head: "holds(neg(say(Who, Part, Reach, Answer, Ending, Out)))", body: ["fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["fits(o(Id), P)", "holds(say(Who, Part, Reach, Answer, Ending, P))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#holders-and-say-words", quote: "**A hinge over a say word:** rows 5 to 7 with the say term as the outcome and no conditional term." },
    },
    {
      // R4a-9 for *iff*: no conditional term; the say term is the outcome, the condition stays your own claim.
      over: "hinge.iff",
      under: "say",
      in: "outcome",
      rules: [
        { head: "holds(say(Who, Part, Reach, Answer, Ending, Out))", body: ["fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
        { head: "holds(neg(Cond))", body: ["fits(P, o(Id))", "holds(neg(say(Who, Part, Reach, Answer, Ending, P)))", "on(Id)"], kind: "holds" },
        { head: "holds(neg(say(Who, Part, Reach, Answer, Ending, Out)))", body: ["fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["fits(o(Id), P)", "holds(say(Who, Part, Reach, Answer, Ending, P))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#holders-and-say-words", quote: "**A hinge over a say word:** rows 5 to 7 with the say term as the outcome and no conditional term." },
    },
    {
      // MAY 17 for *only-if* (R4b-26, D19): the outcome possible when the condition holds, and row 6's forward rule plain.
      over: "hinge.only-if",
      under: "stance.may",
      in: "outcome",
      rules: [
        { head: "holds(onlyif(c(Id), may(o(Id))))", body: ["on(Id)"], kind: "holds" },
        { head: "{ holds(Out) }", body: ["holds(onlyif(c(Id), may(o(Id))))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
        { head: "holds(neg(Out))", body: ["holds(onlyif(c(Id), may(o(Id))))", "fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds", quote: "**_Only if_ over MAY:** `onlyif(c(Id), may(o(Id)))` and row 6's forward rule, plain, since without the condition the outcome is not even possible, and no backward rule." },
    },
    {
      // MAY 17 for *iff* (R4b-26, D19): the outcome possible when the condition holds, and row 6's forward rule plain.
      over: "hinge.iff",
      under: "stance.may",
      in: "outcome",
      rules: [
        { head: "holds(iff(c(Id), may(o(Id))))", body: ["on(Id)"], kind: "holds" },
        { head: "{ holds(Out) }", body: ["holds(iff(c(Id), may(o(Id))))", "fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
        { head: "holds(neg(Out))", body: ["holds(iff(c(Id), may(o(Id))))", "fits(P, c(Id))", "holds(neg(P))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds", quote: "**_Only if_ over MAY:** `onlyif(c(Id), may(o(Id)))` and row 6's forward rule, plain, since without the condition the outcome is not even possible, and no backward rule." },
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
    {
      // Row 59, *even if*: `thezem` over `thohem`, two hinges on one condition (translate-although.ts `evenIf`): the
      // outcome holds either way and the condition is not claimed; row 59's marker stays, with no rule derived from it.
      over: "hinge.although",
      under: "hinge.if",
      rules: [
        { head: "holds(Out)", body: ["on(Id)"], kind: "holds" },
        { head: "holds(although(Cond, Out))", body: ["on(Id)"], kind: "holds" },
      ],
      cite: [{ anchor: "because-and-iff.md#unless-and-even-if", quote: "With `thohem` after it, you don't claim that Alazun sleeps, and the walk holds either way:" }],
      agentText: [
        { anchor: "because-and-iff.md#unless-and-even-if", saidBy: "overlay.although.stance#even-if-although (src/grammar/dependents/hinges.ts)" },
      ],
    },
    {
      // R3-5: MAY inside the condition makes the condition a chance: the term takes `may(c(Id))`, the body reads `may(P)`,
      // and *if*'s forward rule fires on `may(P)`, with no backward rule.
      over: "hinge.if",
      under: "stance.may",
      in: "condition",
      rules: [
        { head: "holds(if(may(c(Id)), o(Id)))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(P))", body: ["fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
        { head: "holds(Out)", body: ["holds(if(may(c(Id)), o(Id)))", "fits(c(Id), P)", "holds(may(P))", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "causation.md#if" },
    },
    {
      // R4b-25 (D5): MAY inside an *only if* condition: row 6 on `may(P)`, and its back rule gives the condition as MAY on
      // a claim (row 15).
      over: "hinge.only-if",
      under: "stance.may",
      in: "condition",
      rules: [
        { head: "holds(onlyif(may(c(Id)), o(Id)))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(P))", body: ["fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
        { head: "holds(neg(Out))", body: ["holds(onlyif(may(c(Id)), o(Id)))", "fits(P, c(Id))", "holds(neg(may(P)))", "on(Id)"], kind: "holds" },
        { head: "{ holds(Cond) }", body: ["holds(onlyif(may(c(Id)), o(Id)))", "fits(o(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
        { head: "holds(may(Cond))", body: ["holds(onlyif(may(c(Id)), o(Id)))", "fits(o(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds" },
    },
    {
      // R3-5 and R4b-25 (D5): MAY inside an *iff* condition, the forward rule on `may(P)` and row 6 on it.
      over: "hinge.iff",
      under: "stance.may",
      in: "condition",
      rules: [
        { head: "holds(iff(may(c(Id)), o(Id)))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(P))", body: ["fits(c(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
        { head: "holds(Out)", body: ["holds(iff(may(c(Id)), o(Id)))", "fits(c(Id), P)", "holds(may(P))", "on(Id)"], kind: "holds" },
        { head: "holds(neg(Out))", body: ["holds(iff(may(c(Id)), o(Id)))", "fits(P, c(Id))", "holds(neg(may(P)))", "on(Id)"], kind: "holds" },
        { head: "{ holds(Cond) }", body: ["holds(iff(may(c(Id)), o(Id)))", "fits(o(Id), P)", "holds(P)", "on(Id)"], kind: "choice" },
        { head: "holds(may(Cond))", body: ["holds(iff(may(c(Id)), o(Id)))", "fits(o(Id), P)", "holds(P)", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#may-and-or-worlds" },
    },
    {
      // R4b-4 (D2): MAY inside a *because* condition makes it that clause's own term: the condition a choice, `may(Cond)`
      // the cause.
      over: "hinge.because",
      under: "stance.may",
      in: "condition",
      rules: [
        { head: "{ holds(Cond) }", body: ["on(Id)"], kind: "choice" },
        { head: "holds(Out)", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(Cond))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(cause(may(Cond), Out))", body: ["on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#because-fault-and-contrary-to" },
    },
  ],
} satisfies GrammarFile;
