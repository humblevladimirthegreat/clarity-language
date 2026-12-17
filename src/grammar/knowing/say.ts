// The family row of the say words (the `say` frame family): what the engines do today (filled in P5a of the extended pilot).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/knowing/say.ts",
  constructions: [
    // ---- the say word ----
    {
      // The trace id from `WORD_FAMILY_CONSTRUCTIONS.say`; the word grammar is `sayWord` (word.peggy). The slot states
      // the letter, the family and the ending; the reach vowel, the part letter (`z d b v`) and the answer vowel
      // (`a e o u`) stay the word grammar's (no slot field states them).
      id: "word.family.say",
      shape: "word",
      summary: "say word (h + w + reach + whose say + answer + ending): permission, a ban, a requirement, consent",
      slots: [{ letters: ["h"], set: "parser.WORD_FAMILY_CONSTRUCTIONS", root: "say", endings: ["l", "m", "r"] }],
      reads: { class: "frame:say", family: "say", classKey: "wordFamily:say", reach: "clause" },
      // The realizer writes the say words after the outcome, in the order they cover each other (`placeSays`,
      // frames-say.ts), and leaves out the speaker a bare `v` on `-m` stands for (`hwuvam`).
      prefer: { preferSlot: "says", implied: "speaker" },
      status: "allowed",
      cite: [
        { anchor: "permission-consent.md#say-words", quote: "A say word is built in a fixed order." },
        {
          anchor: "permission-consent.md#say-words",
          quote: "A say word needs no channel (no word for how you know it), because a grant, a ban, a demand, or a yes is said openly.",
        },
        { anchor: "permission-consent.md#consent", quote: "Put `v` in the second sentence, and the yes is no longer Alazun's." },
        { anchor: "permission-consent.md#consent", quote: "None of these sentences says that the act takes place, because a say word states the say only." },
        { anchor: "permission-consent.md#consent", quote: "*No answer yet* needs no vowel: ask it (`yem zazozon vayebel dalazun hwudam.`)." },
        {
          anchor: "permission-consent.md#consent",
          quote: "The role letter names whoever holds that role in this clause, and the say never passes to anyone else.",
        },
        {
          anchor: "permission-consent.md#consent",
          quote: "The book is the one it's done to, and you appear only inside its phrase (`om blawan`), so `hwudam` there would say the book agreed.",
        },
        { anchor: "permission-consent.md#consent", quote: "By the same rule, a parent's yes is never the child's." },
        // Two say words in one clause: each its own say on the act, so they clash, and rank, as across two turns.
        {
          anchor: "permission-consent.md#say-reach",
          quote: "Two say words about the same act contradict each other only when one allows or requires it and the other forbids it, and they share everything else: the same source (the same \`bl-\` word, or none), whose say, reach, and ending.",
        },
        {
          anchor: "permission-consent.md#say-reach",
          quote: "A different person, part, ending, or reach never clashes, so you can give a standing permission (\`hwovam\`) and a ban on this one walk (\`hwuvum\`) together, as in \`zazozon vowurol hwovam hwuvum.\`",
        },
      ],
      accept: [
        { text: "zazozon vowurol hwuvam.", teach: true },
        { text: "zalazun vezuvel hwuzam.", teach: true },
        { text: "zazozon dalazun vayebel hwudam.", teach: true },
        { text: "yem zazozon vayebel dalazun hwudam.", teach: true },
        { text: "zazozon vowurol hwovam hwuvum.", teach: true },
        { text: "zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.", teach: true },
      ],
      reject: [],
      // Two say words in either order: each is a say on the one act (permission-consent.md#say-reach).
      same: [["zazozon vowurol hwovam hwuvum.", "zazozon vowurol hwuvum hwovam."]],
      differ: [
        ["zalazun vezuvel hwuzam.", "zalazun vezuvel hwuvam."],
        ["zuwen dodozel om blalazun vowurol hwudam.", "zuwen dodozel om blalazun vowurol hwuvam blalazun."],
      ],
    },
    // ---- reservations: the say-word spellings with no reading ----
    {
      // `/th/` on the green, no-entry or memo root (`CLOSED.green`, `CLOSED.noEntry`, `CLOSED.memo`), any ending but
      // `-n`. The parser runs this row in `enforceWord` (enforce-word.ts), after `retiredIntentionRoot`.
      id: "retiredDeonticRoot",
      shape: "word",
      rejection: "retiredDeonticRoot",
      slots: [{ letters: ["th"], roots: ["olo", "egu", "ona"], notEndings: ["n"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-46",
      advice: "Permission, a ban and a requirement are say words on `/h/` (`hwuvam`, `hwuvul`, `hwuvom`).",
      message: "/th/ on the green, no-entry, or memo root is no stance: permission, a ban, and a requirement are say words on /h/ (`hwuvam`, `hwuvul`, `hwuvom`)",
      site: "permission-consent.md#say-words",
      accept: ["zazozon vowurol hwuvam.", "zazozon vowurol hwuvum.", "zazozon tholon vowurol."],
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
      message: "a bare v say word on -m is the speaker saying so, so in a statement where the speaker is a participant name whose say it is: the rules (hwuvol), a person (hwuvom bl-), custom (hwuvor), or the speaker's own part (hwuzom)",
      cite: {
        anchor: "permission-consent.md#permission",
        quote: "When the speaker is in the clause, the speaker's own say is written with the letter for their part in the act, not with `v`, so a bare `v` on `-m` has no reading there.",
      },
      accept: [{ text: "zazozon vowurol hwuvam.", teach: true }, { text: "zuwen vowurol hwuzom.", teach: true }, { text: "zuwen vowurol hwuvol.", teach: true }, { text: "yem zuwen vehohel hwuvam.", teach: true }],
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
      message: "a bl- word after a say word names someone over the act (v), or the one party under pair reach e; a participant's say needs no bl- word",
      messageAt: "permission-consent.md#permission",
      cite: [
        { anchor: "permission-consent.md#consent", quote: "They are already in the clause, so the say word needs no `bl-` word." },
        { anchor: "permission-consent.md#say-reach", quote: "Only `v` and pair reach `e` take a `bl-` word." },
        {
          anchor: "permission-consent.md#consent",
          quote: "Write `v`, give it pair reach `e` (their say covers only their own part; more in the next section), and name them in a `bl-` word.",
        },
        {
          anchor: "permission-consent.md#consent",
          quote: "Because the letter never passes on, the yes of the one it's done to and the yes of the one it belongs to stay apart, and you can say both:",
        },
        {
          anchor: "permission-consent.md#say-reach",
          quote: "On `d` or `b`, it is a yes given to that party alone, and it covers no one else who acts: `zahelan dalazun vayebel hwedam blazozon.` is *the yes to Ahelan looking at Alazun is one Alazun gave Azozon*, not one Alazun gave Ahelan.",
        },
      ],
      accept: [
        "zazozon vowurol hwevam blalazun.",
        { text: "zazozon vowurol hwuvam blalazun.", teach: true },
        { text: "zahelan dalazun vayebel hwedam blazozon.", teach: true },
        { text: "zazozon dalazun vayebel hwudam.", teach: true },
        { text: "zuwen danal om blawan vanalayebel hwevar blawan.", teach: true },
        { text: "zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.", teach: true },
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
      // The say word's order (`sayWord`, word.peggy): `h`, `w`, reach, whose say, answer, then `-n`.
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["h"] }, min: 1, max: 1 },
          { name: "say", spell: ["w"], min: 1, max: 1 },
          { name: "reach", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "part", spell: ["z", "d", "b", "v"], min: 1, max: 1 },
          { name: "answer", spell: ["a", "e", "o", "u"], min: 1, max: 1 },
          { name: "ending", spell: ["n"], min: 1, max: 1 },
        ],
      },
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
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      orderCite: { anchor: "permission-consent.md#say-words", quote: "the earlier of the two words covers the later" },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["attitude", "sake", "intention", "ability", "occasion"] }],
      forms: [{ key: "wordFamily:say", reach: "clause", anchor: "permission-consent.md#say-words", note: "Covers the whole clause. Fixed by word shape: reach, whose say (`party`), answer, ending are `values` (`permission-consent.md#say-reach`)" }],
      boundaryColumn: "outerFrames",
      // A say word is an `/h/` word, so a short reply keeps it (read-reply.ts `carries`).
      inShortReply: "carried",
      // The head only: the say term wraps the head, and the premises (the kind, a hinge's condition) stay bare.
      wrap: [{ kind: "say", premises: "bare" }],
      // The holder's view over a say word gives `view(H, say(.., T))` (the holder's row lists the pair too). MAY over a
      // say word is row 15 on the say term (MAY 17, R4b-20); a say word over MAY is data (below).
      composesWith: ["holder", "stance.may"],
      // Two say words in one clause are each a say on the one act, so neither covers the other: the solver writes each
      // with its own `say` term, as across two turns (rules 6 and 7 of grammar-tables.md#settling).
      self: { commutes: { anchor: "permission-consent.md#say-reach", quote: "A different person, part, ending, or reach never clashes, so you can give a standing permission (\`hwovam\`) and a ban on this one walk (\`hwuvum\`) together, as in \`zazozon vowurol hwovam hwuvum.\`" } },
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
  prose: {
    judged: ["permission-consent.md"],
    noise: [
      { anchor: "permission-consent.md#say-words", quote: "You can then say who allows or demands an act, not only that it is allowed.", why: "the page's motivation; it states no rule" },
      {
        anchor: "permission-consent.md#say-words",
        quote: "Here the answer is `u` where the first example had `a`, the same two vowels as in `yaol` (*yes*) and `yuol` (*no*):",
        why: "*no* is the word `yuol`, not an absolute",
      },
      { anchor: "permission-consent.md#permission", quote: "`hwuvur`, for example, is a *no* that nobody said aloud: *people won't like it*.", why: "*no* is a gloss of the answer vowel" },
      {
        anchor: "permission-consent.md#permission",
        quote: "**Compare with:** [prescription](/ought-for-a-sake#sake-force) `the` says the act *ought* to serve a named sake, which is a reason you can check, and a say word says only who allows or demands it.",
        why: "a contrast with another page's form, not a rule",
      },
      { anchor: "permission-consent.md#say-reach", quote: "`hwodam` can still be taken back, and only `-l` binds.", why: "glosses the ending's meaning, a value the reader passes on" },
      { anchor: "permission-consent.md#say-reach", quote: "The same say word said again after `huvum` (*no longer*) takes the earlier one back too.", why: "*no longer* is the gloss of `huvum`, not an absolute" },
      { anchor: "permission-consent.md#intermediate-english-to-ageben", quote: "*No one's stopping Azozon from hugging.*", why: "an English exercise prompt" },
      {
        anchor: "permission-consent.md#intermediate-fix-it",
        quote: "When the speaker is in the clause, a bare **`v`** on **-m** has no reading; **`hwuzom`** is a demand you put on yourself.",
        why: "a Practice answer restating #permission (row saySpeaker)",
      },
    ],
    pending: [
      {
        anchor: "permission-consent.md#say-reach",
        quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:",
        why: "the solver runs it (`members`, translate.ts), but no field states the spread over a list's members",
      },
      {
        anchor: "permission-consent.md#say-reach",
        quote: "A say nobody said (`-r`) counts only when no say word with `-l` or `-m` fits the act, so a person's `hwuvam` holds over a tacit `hwuvur`.",
        why: "the solver runs it (`say.cand.tacit`, src/grammar/every-program.ts), a row with no example to back it",
      },
    ],
  },
} satisfies GrammarFile;
