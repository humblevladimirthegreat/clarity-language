// The family row of the say words (the `say` frame family): what the engines do today (filled in P5a of the extended pilot).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/knowing/say.ts",
  constructions: [
    // ---- reservations: the say-word spellings with no reading ----
    {
      // `/th/` on the green, no-entry or memo root (`CLOSED.green`, `CLOSED.noEntry`, `CLOSED.memo`), any ending but
      // `-n`. A slot names one root, so the rule stays the retired-shape code (`RETIRED.retiredDeonticRoot`,
      // enforce-retired.ts).
      id: "retiredDeonticRoot",
      shape: "predicate",
      rejection: "retiredDeonticRoot",
      slots: [{ letters: ["th"], notEndings: ["n"] }],
      predicate: "enforceRetiredWord",
      status: "closed",
      decision: "D-46",
      advice: "Permission, a ban and a requirement are say words on `/h/` (`hwuvam`, `hwuvul`, `hwuvom`).",
      site: "permission-consent.md#say-words",
      accept: ["zazozon vowurol hwuvam.", "zazozon vowurol hwuvum."],
      reject: ["zazozon tholom vowurol.", "zazozon thegul vowurol.", "zazozon thonam vowurol."],
    },
    {
      // A bare `v` say word on `-m` in a statement whose speaker is a participant. No slot field says *the say family's
      // `v` part*, and no scope or position says *a statement with the speaker in the clause*, so the rule stays code
      // (enforceSaySpeaker, src/parse/enforce-structure.ts). Under ask (`yem`) the say word asks the listener.
      id: "saySpeaker",
      shape: "predicate",
      rejection: "saySpeaker",
      slots: [{ letters: ["h"], endings: ["m"] }],
      predicate: "enforceSaySpeaker",
      status: "closed",
      decision: "D-46",
      advice:
        "The speaker's own say is their part (`hwuzom`); else name whose say it is: the rules (`hwuvol`), a person (`hwuvom` with a `bl-` word), or custom (`hwuvor`).",
      cite: {
        anchor: "permission-consent.md#permission",
        quote: "When the speaker is in the clause, the speaker's own say is written with the letter for their part in the act, not with `v`, so a bare `v` on `-m` has no reading there.",
      },
      accept: ["zazozon vowurol hwuvam.", "zuwen vowurol hwuzom.", "zuwen vowurol hwuvol.", "yem zuwen vehohel hwuvam."],
      reject: ["zuwen vowurol hwuvam."],
    },
    {
      // A `bl-` word after a participant's say (`z`, `d`, `b`) without pair reach `e`. No slot field says *the say
      // family's part* or *its reach*, so the rule stays code (enforceSayHost, src/parse/enforce-structure.ts).
      id: "sayHost",
      shape: "predicate",
      rejection: "sayHost",
      slots: [{ letters: ["h"] }],
      predicate: "enforceSayHost",
      status: "closed",
      decision: "D-78",
      advice: "The yes of someone who holds no role is `v` with a `bl-` word (`hwevam blalazun`).",
      cite: [
        { anchor: "permission-consent.md#consent", quote: "They are already in the clause, so the say word needs no `bl-` word." },
        { anchor: "permission-consent.md#say-reach", quote: "Only `v` and pair reach `e` take a `bl-` word." },
      ],
      accept: [
        "zazozon vowurol hwevam blalazun.",
        "zazozon vowurol hwuvam blalazun.",
        "zahelan dalazun vayebel hwedam blazozon.",
        "zazozon dalazun vayebel hwudam.",
      ],
      reject: ["zazozon vowurol hwudam blalazun."],
    },
    {
      // `-x` on a say word. The rejection is the one for every `-x` on `/h/` (`pluralOnPos`, enforce-word.ts); no slot
      // field says *the say family* or *a group ending*, so the slot names the letter only.
      id: "reserved.sayPlural",
      shape: "word",
      rejection: "pluralOnPos",
      slots: [{ letters: ["h"] }],
      slotsList: "rejected",
      status: "open",
      note: "A group's say comes from a group in the clause, and no other reading is guessable.",
      cite: { anchor: "permission-consent.md#consent", quote: "A say word takes no group ending `-x`: a group's say comes from a group in the clause." },
      accept: [],
      reject: ["zazozon vowurol hwuvamx.", "zazozon vowurol hwudamx."],
    },
    {
      // `-n` on a say word: the say word takes `-l`, `-m` or `-r` only, so the parser finds no word.
      id: "reserved.sayN",
      shape: "word",
      slots: [{ letters: ["h"], endings: ["n"] }],
      status: "open",
      note: "`-n` on a say word has no reading yet, as on other closed families.",
      site: "permission-consent.md#say-words",
      noWord: true,
      accept: [],
      reject: ["zazozon vowurol hwuvan."],
    },
  ],
  families: [
    {
      family: "say",
      anchor: "permission-consent.md#say-words",
      seat: "body",
      order: "text",
      orderCite: { anchor: "permission-consent.md#say-words", quote: "the earlier of the two words covers the later" },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["attitude", "sake", "intention", "ability", "occasion"] }],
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
    {
      // A say word over *contrary to* is data: today the order is set by position (`sayOver`, with `frames.zone`,
      // translate.ts), not by this row.
      over: "say",
      under: "contrary",
      rules: "data",
      cite: { anchor: "contrary-to.md#contrary-to-say" },
    },
  ],
} satisfies GrammarFile;
