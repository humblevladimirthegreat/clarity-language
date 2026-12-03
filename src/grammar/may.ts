// The rows of MAY (the stance member `stance.may`): what the engines do today (filled in P5a of the extended pilot).
// MAY is a member of `stance`, and a family row takes a family, so MAY has no family row here: its wraps (`mayChoice`
// over a claim, `mayGate` over a list or hinge, `mayTerm` inside a view) are per member, and the `stance` row is not
// MAY's alone. Its pairs with the holder are in holder.ts; a say word or a hinge over MAY is in say.ts and hinge.ts.
import type { GrammarFile } from "./types.js";

export const grammar = {
  page: "knowing.md",
  file: "src/grammar/may.ts",
  pairExceptions: [
    {
      // R4b-5: MAY right before *because* hedges only the link and its marker; the outcome and the condition stay claimed.
      over: "stance.may",
      under: "hinge.because",
      rules: [
        { head: "holds(Out)", body: ["on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["on(Id)"], kind: "holds" },
        { head: "{ maybe(Id) }", body: ["on(Id)"], kind: "gate" },
        { head: "holds(cause(Cond, Out))", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
        { head: "holds(may(cause(Cond, Out)))", body: ["on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#because-fault-and-contrary-to", quote: "`holds(Out)` and `holds(Cond)` stay claimed" },
    },
  ],
} satisfies GrammarFile;
