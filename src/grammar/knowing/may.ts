// The rows of MAY (the stance member `stance.may`): what the engines do today (filled in P5a of the extended pilot).
// MAY is a member of `stance`, and a family row takes a family, so MAY has no family row here: its wraps (`mayChoice`
// over a claim, `mayGate` over a list or hinge, `mayTerm` inside a view) are per member, and the `stance` row is not
// MAY's alone. Its pairs with the holder are in holder.ts; a say word or a hinge over MAY is in say.ts and hinge.ts.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/knowing/may.ts",
  claims: [
    { cite: { anchor: "knowing.md#may", quote: "Take `thomam` out, and the same words make a report:" }, worksIn: "zalazun thomam dahelan ….", soWorksIn: "zalazun dahelan ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "knowing.md#may", quote: "Take `thomam` out, and the same words make a report:" }, given: "zalazun thomam dahelan ….", notFollows: "zalazun dahelan ….", answer: "unknown", yesFrom: "zalazun dahelan ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "knowing.md#may", quote: "A noun or a name, such as *five dogs* or *Alazun*, has no job in `/b/` right after MAY, so it isn't a sentence there." }, refused: "zazozon … vowurol.", by: "hostedJob", fill: [[{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }, { group: "noun", as: "hosted" }]] },
    { cite: { anchor: "knowing.md#may", quote: "A noun or a name, such as *five dogs* or *Alazun*, has no job in `/b/` right after MAY, so it isn't a sentence there." }, refused: "zazozon … blugorum grugel vowurol.", by: "hostedJob", fill: [{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }] },
    { cite: { anchor: "knowing.md#follow-up-endings-may", quote: "MAY goes on a yes/no question too, a sentence that starts with `yel`." }, works: "yel zazozon ….", fill: [[{ group: "fixedStance", only: [{ said: "MAY", overlayKind: ["may"] }] }, { group: "verb" }]] },
  ],
  constructions: [
    // ---- MAY (knowing.md#may, #follow-up-endings-may) ----
    {
      // `thomam` is written out below, for its cite on #may; `thomal` and `thomar` come from this row.
      id: "overlay.may.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.may" }],
      hosted: ["anyDate"],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:stance", family: "stance", classKey: "overlay:may:stance", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "knowing.md#follow-up-endings-may", quote: "There are three follow-ups, on `-l`, `-m` and `-r`." },
        { anchor: "knowing.md#follow-up-endings-may", quote: "MAY goes on a yes/no question too, a sentence that starts with `yel`." },
        { anchor: "evidentiality.md#evidence-clause", quote: "That's why it is never under your feeling, your surprise, a sake or a cause: with an [attitude](feelings.md#speaker-attitude), a word of surprise, a [sake](for-a-sake.md#whose-stake) on the clause (a sake word, or a feeling word for someone's sake), or a cause or condition anywhere in the sentence, the channel still says how you know the whole claim. [MAY](/knowing#may) is different. It is part of the claim, so it keeps [text order](/clause#which-covers-which), where the earlier word covers the later." },
      ],
      agentText: [
        { anchor: "knowing.md#follow-up-endings-may", says: "ending on MAY = follow-up on the guess.", name: "ending-on-may" },
        { anchor: "knowing.md#follow-up-endings-may", says: "`thomal` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}): you will find out; `thomam` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the middle and most common): *we'll see*, you'll take the answer if it comes but won't go looking for it; the one to say when unsure (#when-unsure); `thomar` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): passing thought, not pursuing it.", name: "you-will-find" },
        { anchor: "knowing.md#follow-up-endings-may", says: "Contrast set: `zahelan thomal vagamul.`, `zahelan thomam vagamul.`, `zahelan thomar vagamul.` `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name.", name: "contrast-set-ordinary" },
        { anchor: "knowing.md#follow-up-endings-may", says: "Yes/no question + MAY asks whether it could be so: `yel zazozon vabuvul thomal dalazun.` (might Azozon be punching Alazun? let's find out) vs `yel zazozon vabuvul dalazun.` (is Azozon punching Alazun?); `thomal` on a question = asking in order to find out.", name: "yes-no-question" },
        { anchor: "evidentiality.md#evidence-clause", says: "MAY is part of the claim and keeps text order." },
      ],
      noTeaching: {
        "evidentiality.md#evidence-clause": "The section names MAY only to set it apart from a channel, with no example of MAY; MAY's examples stand at knowing.md#may.",
      },
      accept: ["zahelan th{member} vagamul.", "yel zazozon vabuvul th{member} dalazun.", { text: "zahelan thomal vagamul.", teach: true }],
      reject: [],
      // each member against every other
      differ: [
        ["zahelan th{member} vagamul.", "zahelan th{other} vagamul."],
        ["yel zazozon vabuvul th{member} dalazun.", "yel zazozon vabuvul dalazun."],
        // MAY keeps text order with a sake on the clause, where a channel commutes (evidentiality.md#evidence-clause)
        ["zalazun vezuyol th{member} thawetham.", "zalazun vezuyol thawetham th{member}."],
      ],
      reader: { says: [
        { anchor: "knowing.md#follow-up-endings-may", says: "The order is the settled-to-passing scale (taught here first): `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled (the question will be settled, not a firmer guess), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the middle and most common reading, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing; later stance endings reuse it, each with its own gloss.", name: "order-is-settled" },
        { anchor: "how-you-feel.md#predicted-feeling", says: "MAY keeps its follow-up endings: `thomal thobathumum.` = … and I will find out whether it is real.", name: "may-keeps-its" },
      ] },
      choose: [
        { anchor: "knowing.md#may", name: "i-think-as", picks: [{ form: "MAY", when: "*I think* as a guess (*could be* fits in its place)" }, { form: "the verb `vevemel` (`zazozon vevemel.`)", when: "*I think* as the act of thinking" }] },
      ],
    },
    {
      id: "overlay.may.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.may", root: "may" }],
      hosted: ["anyDate"],
      reads: { class: "frame:stance", family: "stance", classKey: "overlay:may:stance", reach: "clause" },
      status: "allowed",
      cite: [{ anchor: "knowing.md#may", quote: "It says the leaving is possible, and it gives no reason for thinking so." }],
      agentText: [
        { anchor: "knowing.md#may", says: "MAY = `oma` + ending as a `/th/` stance word: \"could be so\"; claims neither that it happens nor why you think so.", name: "may-ending-as" },
        { anchor: "knowing.md#may", says: "Contrast: `zalazun thomam dahelan vudurul.` (may be leaving) vs `zalazun dahelan vudurul.` (reported as happening).", name: "contrast-may-be" },
      ],
      accept: ["zahelan thomam vagamul.", { text: "zalazun thomam dahelan vudurul.", teach: true }, "yel zazozon vabuvul thomam dalazun."],
      reject: [],
      // `thomal` against `thomam` is on the set row's `thomal` row.
      differ: [
        ["zahelan thomam vagamul.", "zahelan thomar vagamul."],
        ["zalazun thomam dahelan vudurul.", "zalazun dahelan vudurul."],
      ],
    },
    {
      // MAY on the clause of a directive act (`parser.DIRECTIVE_ACTS`, `yur` included). A holder's MAY is exempt
      // (`thomamazozon`): no slot field says *not a holder's host* (F2), so the rule stays code, shared with
      // `directiveMirative` and `directiveChannel` (enforceDirectiveRemarks, src/parse/enforce-structure.ts).
      id: "directiveMay",
      shape: "predicate",
      rejection: "directiveMay",
      slots: [{ roles: ["stance"], set: "overlay.may" }],
      predicate: "enforceDirectiveRemarks",
      status: "closed",
      decision: "D-77",
      advice: "Leave MAY off a command and give the command as it is (`yol vowurol.`).",
      message: "a command, request or prohibition is not a claim, so MAY has no reading on it",
      cite: [
        { anchor: "knowing.md#may", quote: "MAY goes only on a claim, a sentence that says how things are or could be." },
        { anchor: "knowing.md#may", quote: "A [command, request, or prohibition](/speech-moves#speech-act-beginner) tells someone what to do or not to do, so it isn't a claim, and MAY has no meaning there." },
      ],
      agentText: [
        { anchor: "knowing.md#may", says: "Claims only: no reading on a command, request or prohibition, so leave it off them (it does not soften `yol vowurol.`)." },
      ],
      accept: [{ text: "yol vowurol.", teach: true }, "zazozon thomam vowurol.", "yol thomamazozon vowurol."],
      reject: ["yol thomam vowurol.", "yol thomal vowurol.", "yol thomar vowurol.", "yom thomam vowurol.", "yur thomam vowurol."],
    },
  ],
  pairExceptions: [
    {
      // R4b-5: MAY right before *because* (marked `values.reach: "link"` when the reading copies its scope) hedges only the
      // link and its marker; the outcome and the condition stay claimed.
      over: "stance.may",
      under: "hinge.because",
      rightBefore: true,
      decision: "#may-right-before-a-hinge",
      rules: [
        { head: "holds(Out)", body: ["on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["on(Id)"], kind: "holds" },
        { head: "{ maybe(Id) }", body: ["on(Id)"], kind: "gate" },
        { head: "holds(cause(Cond, Out))", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
        { head: "holds(may(cause(Cond, Out)))", body: ["on(Id)"], kind: "holds" },
      ],
      cite: [
        { anchor: "fault.md#fault", quote: "Right before the hinge, MAY hedges only the link: the reason and any fault." },
        { anchor: "solver.md#because-fault-and-contrary-to", quote: "With MAY right before a *because* hinge, `holds(Out)` and `holds(Cond)` stay claimed; a gate `{ maybe(Id) } :- on(Id).` takes the link and its `fault` / `share` marker." },
      ],
    },
    {
      // MAY earlier in the clause than a *because* hinge covers it by text order: one gate takes the outcome, the
      // condition, the link and its marker together.
      over: "stance.may",
      under: "hinge.because",
      rules: [
        { head: "holds(may(Out))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(Cond))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(cause(Cond, Out)))", body: ["on(Id)"], kind: "holds" },
        { head: "{ maybe(Id) }", body: ["on(Id)"], kind: "gate" },
        { head: "holds(Out)", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
        { head: "holds(cause(Cond, Out))", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "solver.md#because-fault-and-contrary-to", quote: "MAY earlier in the clause covers the whole: the same gate takes the outcome, the condition, the link and the marker, and each but the marker is also claimed as `may(..)`." },
    },
    {
      // Row 59: MAY right before `thezem` (marked `values.reach: "expectation"` when the reading copies its scope) hedges
      // only the hinge's expectation, as MAY right before *because* hedges only the link; the event and the obstacle stay
      // claimed.
      over: "stance.may",
      under: "hinge.although",
      rightBefore: true,
      decision: "#may-right-before-a-hinge",
      rules: [
        { head: "holds(Out)", body: ["on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["on(Id)"], kind: "holds" },
        { head: "{ maybe(Id) }", body: ["on(Id)"], kind: "gate" },
        { head: "holds(although(Cond, Out))", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
        { head: "holds(may(although(Cond, Out)))", body: ["on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation." },
    },
    {
      // MAY earlier in the clause than `thezem` covers it by text order: one gate takes the event, the obstacle and the
      // expectation together, as MAY earlier than *because* does.
      over: "stance.may",
      under: "hinge.although",
      rules: [
        { head: "holds(may(Out))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(Cond))", body: ["on(Id)"], kind: "holds" },
        { head: "holds(may(although(Cond, Out)))", body: ["on(Id)"], kind: "holds" },
        { head: "{ maybe(Id) }", body: ["on(Id)"], kind: "gate" },
        { head: "holds(Out)", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
        { head: "holds(Cond)", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
        { head: "holds(although(Cond, Out))", body: ["maybe(Id)", "on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "contrary-to.md#contrary-to-holder", quote: "Earlier in the sentence, MAY hedges everything together: the walk, the rain, and the expectation." },
    },
  ],
} satisfies GrammarFile;
