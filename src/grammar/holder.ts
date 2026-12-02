// The rows of holder.md: what the engines do today (filled in P3 of the pilot).
import type { GrammarFile } from "./types.js";

export const grammar = {
  page: "holder.md",
  file: "src/grammar/holder.ts",
  constructions: [
    {
      // The seam word: a host (an evidential, MAY or NOTIONAL `/th/` overlay), its own `-l` / `-m` / `-r` as the seam,
      // then whose view the clause gives. `predicate` is the one rule here that stays code: the holder over the host
      // its seam sits on, fixed by word shape (`orderPair`, src/parse/scope.ts).
      id: "word.xFamily.holder",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"], seam: "x" }],
      predicate: "orderPair",
      reads: { class: "frame:holder", family: "holder", classKey: "xFamily:holder", reach: "clause" },
      // The matcher fits a holder filter to a path frame by its party, as any term: through the antecedent, by the
      // host's referent when both sides resolve, else by root. The frame's ending is the party's and is left out
      // (`filterValues`, src/interpret/ask.ts); the host stance's other values still count.
      compare: "byRoot",
      // The realizer writes the seam word after the roles and before the verb, the words in the order they cover each
      // other, and does not write a carried holder again (`carry:holder`, with its host's `carry:channel`).
      prefer: { preferSlot: "afterRoles", implied: "carried" },
      solve: {
        takes: ["xFamily:holder", "carry:holder"],
        rules: [{ head: "holds(view(H, T))", body: ["on(Id)"], kind: "holds" }],
      },
      status: "allowed",
      cite: {
        anchor: "holder.md#naming-a-holder",
        quote: "Keep the channel's own last letter (`-l`, `-m`, or `-r`) and write the name straight after it: `theyom` plus `azozon` is `theyomazozon`.",
      },
      accept: [
        "zalazun theyomazozon vudurul.",
        "zalazun thebamazozon vudurul.",
        "zalazun thomamazozon vudurul.",
        "zalazun theyolazozon vudurul.",
        "zalazun thebarazozon vudurul.",
        "zalazun thomarazozon vudurul.",
        "zalazun theyumazozon vudurul.",
        "zalazun vudurul theyomazozon.",
        "zazozon vowurol. zalazun theyomazozor vudurul.",
        "zalazun theyomazozonx vudurul.",
        "zalazun theyomeyelx vudurul.",
        "zalazun theyomeyel vudurul.",
        "zalazun theyomawan vudurul.",
        "xazozon theyomalen zalazun vudurul.",
        "theyomeyen zalazun vudurul.",
        "zalazun theyomazozon vudurul. zalazun vezuvel.",
        "zalazun theyomazozon thebamalazun vudurul.",
      ],
      reject: [
        "theyomeyenx zalazun vudurul.",
        { text: "zalazun theyomwar vudurul.", rejection: "holderSeamW" },
        { text: "zalazun theyomuwen vudurul.", rejection: "holderSeamSpeaker" },
      ],
      same: [
        ["zalazun theyomazozon vudurul.", "zalazun vudurul theyomazozon."],
        ["zazozon vezuyol thawethom theyomazozon.", "zazozon vezuyol theyomazozon thawethom."],
        ["xazozon theyomalen zalazun vudurul.", "xazozon zalazun theyomalen vudurul."],
        ["zalazun thomam theyomazozon vudurul.", "zalazun theyomazozon thomam vudurul."],
      ],
      differ: [
        ["zalazun theyomazozon vudurul.", "zalazun theyom vudurul."],
        ["zalazun thebamazozon vudurul.", "zalazun thebam blazozon vudurul."],
        ["zalazun thomamazozon vudurul.", "zalazun theyomazozon thomam vudurul."],
        ["zalazun theyomazozon vudurul.", "zalazun theyolazozon vudurul."],
      ],
    },
    {
      id: "holderSeamW",
      shape: "word",
      rejection: "holderSeamW",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"] }],
      predicate: "isHolderSeamW",
      status: "allowed",
      cite: {
        anchor: "holder.md#naming-a-holder",
        quote: "never goes in the seam, since the seam letter before its `w` would end a syllable mid-word.",
      },
      accept: ["zalazun theyomeyel vudurul."],
      reject: ["zalazun theyomwar vudurul."],
    },
    {
      id: "holderSeamSpeaker",
      shape: "word",
      rejection: "holderSeamSpeaker",
      slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"], seam: "x" }],
      status: "allowed",
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "You are never the holder, because your own view needs no seam." },
      accept: ["zalazun theyomazozonx vudurul.", "zalazun theyomawan vudurul."],
      reject: ["zalazun theyomuwen vudurul."],
    },
  ],
  families: [
    {
      family: "holder",
      anchor: "holder.md#naming-a-holder",
      seat: "body",
      order: "covers",
      orderCite: {
        anchor: "holder.md#what-the-holder-covers",
        quote: "Each clause has one holder, which covers the clause and any dependent sentence inside it.",
      },
      underForce: { anchor: "holder.md#what-the-holder-covers", quote: "the sentence is still your turn" },
      forms: [{ key: "xFamily:holder", reach: "clause", anchor: "holder.md#naming-a-holder" }],
      boundaryColumn: "holder",
      carries: {
        slot: "carriedFrame",
        cite: {
          anchor: "holder.md#naming-a-holder",
          quote: "After a holder, your bare claims go on giving that person's view, until a new frame",
        },
      },
      inShortReply: "dropped",
      asks: true,
      wrap: [{ kind: "view", premises: "wrapped" }],
      composesWith: ["force", "polarity", "hinge", "binder", "occasion", "say"],
    },
  ],
  pairExceptions: [
    {
      // MAY as the seam word: your guess at the holder's view, a choice outside the view.
      over: "stance.may",
      under: "holder",
      rules: [
        { head: "{ holds(view(H, T)) }", body: ["on(Id)"], kind: "choice" },
        { head: "holds(may(view(H, T)))", body: ["on(Id)"], kind: "holds" },
      ],
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "Joined to the name it is your guess about Azozon's view" },
    },
    {
      // MAY as its own word under a holder: the holder's guess, a term inside the view, with no choice.
      over: "holder",
      under: "stance.may",
      rules: [{ head: "holds(view(H, may(T)))", body: ["on(Id)"], kind: "holds" }],
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "As a word of its own under a holder, it is Azozon's guess" },
    },
    {
      // A channel as the seam word: data beside the view (`via`), outside the term.
      over: "stance.channel",
      under: "holder",
      rules: "data",
      cite: { anchor: "holder.md#naming-a-holder", quote: "CLUES says how you know that Azozon thinks so" },
    },
    {
      over: "holder",
      under: "stance.channel",
      rules: "noRow",
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "The seam word is how you know, and the other channel is how Azozon knows" },
    },
    {
      over: "holder",
      under: "intention",
      rules: "noRow",
      cite: { anchor: "holder.md#holder-plans-and-motives", quote: "With a seam word in the clause, the plan is the holder's" },
    },
    {
      over: "holder",
      under: "sake",
      rules: "noRow",
      cite: {
        anchor: "holder.md#what-the-holder-covers",
        quote: "A sake word or a feeling word under a holder gives the holder's stake and the holder's feeling",
      },
    },
    {
      over: "attitude",
      under: "holder",
      rules: "noRow",
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "`theguyom` hopefully is still your hope" },
    },
    { over: "holder", under: "mirative", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "contrary", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "ability", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "phase", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "residue", rules: "noRow", cite: { anchor: "holder.md#what-the-holder-covers" } },
    { over: "holder", under: "notional", rules: "noRow", cite: { anchor: "notional.md#follow-up-endings-notional" } },
    {
      // Two seam words in one clause parse and nest in text order; the solver has no row for the pair.
      over: "holder",
      under: "holder",
      rules: "noRow",
      cite: { anchor: "holder.md#what-the-holder-covers", quote: "Each clause has one holder" },
    },
  ],
} satisfies GrammarFile;
