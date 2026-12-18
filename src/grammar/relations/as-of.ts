// The rows of as-of.md (the relations family): the as-of pair and the as-of hinges;
// what the engines do today (filled in P3 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/relations/as-of.ts",
  constructions: [
    // ---- the as-of pair (`asOfWPair`, `gPackage` in package-rules.ts): `/w/` as-of word + optional `/b/` snapshot,
    // before one `/ɡ/` adjective. All three ids read `slot:asOf` (classes.ts, the as-of-pair regex). Only `enam`, `enar`,
    // `unom`, `unor` of `overlay.clauseHinge` have a `/w/` row in lexicon-overlays.csv, so the `/w/` slot picks them out.
    // A second pair before the same adjective fails in the parser grammar with no rejection id (`gPackageRule`).
    {
      id: "sentence.asOfWPair.W",
      shape: "placement",
      summary: "as-of /w/",
      placement: {
        scope: "clause",
        positions: [
          { name: "asOf", slot: { letters: ["w"], set: "overlay.clauseHinge" }, min: 1, max: 1 },
          { name: "snapshot", slot: { letters: ["b"] }, min: 0, max: 1 },
        ],
      },
      reads: { class: "detail:time", classKey: "slot:asOf" },
      // The realizer writes the pair right before its adjective, the snapshot in `/b/`.
      prefer: { preferSlot: "beforeHost" },
      status: "allowed",
      cite: { anchor: "as-of.md#as-of", quote: "The role letter says what the snapshot applies to: `/h/` the whole clause, `/ɡ/` one noun (`genam`, *as of* said of the noun before it), and `/w/` the `/ɡ/` adjective immediately after the pair (`wenam b_#22,7 gamahum`)." },
      accept: ["zalazun wenam b_#22,7 gamahum vudurul.", { text: "zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.asOfWPair.B",
      shape: "placement",
      summary: "as-of /b/ bound",
      placement: {
        scope: "clause",
        positions: [{ name: "snapshot", slot: { letters: ["b"] }, min: 1, max: 1 }],
      },
      reads: { class: "detail:time", classKey: "slot:asOf" },
      status: "allowed",
      cite: { anchor: "as-of.md#as-of", quote: "To move it, write an *as-of* word and put the moment, called the **snapshot**, in `/b/` immediately after it." },
      accept: ["zalazun wenam b_#22,7 gamahum vudurul.", "zalazun wunom b_#22,7 gamahum vudurul.", { text: "zazozon zalazun zol wenam b_#22,7 gamahum.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.gPackage.asOfWPair",
      shape: "placement",
      summary: "as-of pair before an adjective",
      placement: {
        scope: "clause",
        positions: [
          { name: "pair", slot: { letters: ["w"], set: "overlay.clauseHinge" }, min: 1, max: 1 },
          { name: "snapshot", slot: { letters: ["b"] }, min: 0, max: 1 },
          { name: "adjective", slot: { letters: ["g"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:time", classKey: "slot:asOf" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "On an adjective, the pair comes first and the adjective follows it." },
        { anchor: "as-of.md#as-of", quote: "In the next two sentences the snapshot covers only *challenging*:" },
      ],
      accept: ["zalazun wenam b_#22,7 gamahum vudurul.", { text: "zazozon zalazun zol wenam b_#22,7 gamahum.", teach: true }],
      reject: [],
      differ: [["zalazun wenam b_#22,7 gamahum vudurul.", "zalazun gamahum vudurul."]],
    },

    // ---- the as-of hinges (`lexicon-overlays.csv`, kind `clause_hinge`, glosses `as-of.ledger` / `as-of.bookmark`) ----
    // `overlay.clauseHinge` holds the other hinges too, so plain rows, one per id. The key's `*` keeps the word's own
    // letter (read-context.ts): `/h/` the clause, `/ɡ/` one noun, `/th/` the stances.
    {
      id: "overlay.enam.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.clauseHinge", root: "enam" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger", classNote: "as-of, any PoS; on `/th/` it dates the stance" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`henam`** when you claim that moment as real, a dated entry in the record." },
        { anchor: "as-of.md#as-of", quote: "The pair covers only its own clause." },
        // A meaning rule the parser cannot see: a person as the snapshot parses, and the page says why it is odd.
        { anchor: "as-of.md#as-of", quote: "A bare person as the snapshot is odd, because a person is not a moment: `zazozon henam blalazun vehohel.` leaves open which moment of Alazun's is meant." },
        { anchor: "as-of.md#as-of", quote: "The *as-of* word already carries the date, so a separate `h_#22,7` beside the pair repeats it: `zazozon henam bl_#22,7 h_#22,7 vehohel.` says 22 July twice, once as whose-now and once as the day of the sitting." },
      ],
      accept: [{ text: "zazozon henam bl_#22,7 vehohel al blohahal.", teach: true }, { text: "zazozon henam blalazun vehohel.", teach: true }, { text: "zazozon henam bl_#22,7 h_#22,7 vehohel.", teach: true }],
      reject: [],
      differ: [["zazozon henam bl_#22,7 vehohel al blohahal.", "zazozon hunom bl_#22,7 vehohel al blohahal."]],
    },
    {
      id: "overlay.enam.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "enam" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger" },
      // The realizer writes a time hinge on a noun among its adjectives, after the noun.
      prefer: { preferSlot: "afterHost" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`henam`** when you claim that moment as real, a dated entry in the record." },
        { anchor: "as-of.md#as-of", quote: "The role letter says what the snapshot applies to: `/h/` the whole clause, `/ɡ/` one noun (`genam`, *as of* said of the noun before it), and `/w/` the `/ɡ/` adjective immediately after the pair (`wenam b_#22,7 gamahum`)." },
      ],
      accept: ["zalazun dohahal genam bl_#22,7 vudurul.", { text: "zazozon dohahal genam bl_#22,7 vayebel.", teach: true }],
      reject: [],
    },
    {
      // On `/w/` the word reads this key; inside an as-of pair the reader gives the pair's `slot:asOf` instead.
      id: "overlay.enam.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.clauseHinge", root: "enam" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`henam`** when you claim that moment as real, a dated entry in the record." },
        { anchor: "as-of.md#as-of", quote: "The role letter says what the snapshot applies to: `/h/` the whole clause, `/ɡ/` one noun (`genam`, *as of* said of the noun before it), and `/w/` the `/ɡ/` adjective immediately after the pair (`wenam b_#22,7 gamahum`)." },
      ],
      accept: ["zalazun wenam b_#22,7 gamahum vudurul.", { text: "zazozon zalazun zol wenam b_#22,7 gamahum.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.enam.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "enam" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`henam`** when you claim that moment as real, a dated entry in the record." },
        { anchor: "as-of.md#stance-as-of", quote: "To date it, put the same *as-of* pair on `/th/`: **`thenam`** for a real now, **`thunom`** for a now you are not claiming, then the snapshot in `/b/`." },
        { anchor: "as-of.md#stance-as-of", quote: "Every stance word in the clause, including MAY, WANT, CAUSE, sakes, and feelings, then counts from that now, so you can say what you thought then without a claim about what you think now." },
        { anchor: "as-of.md#stance-as-of", quote: "`/th/` *as-of* dates only the stances, and `/h/` *as-of* sets the now the event is measured from." },
        { anchor: "as-of.md#as-of", quote: "A bare person as the snapshot is odd, because a person is not a moment: `zazozon henam blalazun vehohel.` leaves open which moment of Alazun's is meant." },
      ],
      noTeaching: {
        "as-of.md#as-of": "as-of.md#as-of teaches the `/h/`, `/ɡ/` and `/w/` as-of words; the `/th/` pair comes in as-of.md#stance-as-of, which shows it",
      },
      accept: [{ text: "zalazun thenam bl_#22,7 thomam vudurul.", teach: true }, "zazozon thenam blalazun thomam vehohel."],
      reject: [],
    },
    {
      id: "overlay.enar.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.clauseHinge", root: "enar" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger" },
      status: "allowed",
      cite: { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
      accept: ["zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", { text: "zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.enar.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "enar" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
        { anchor: "as-of.md#as-of", quote: "In a later clause, `genar` / `gunor` on a noun and `wenar` / `wunor` before an adjective take the snapshot of the latest pair of their letter: the same word with `-r` and no `/b/`." },
      ],
      accept: [{ text: "zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.enar.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.clauseHinge", root: "enar" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
        { anchor: "as-of.md#as-of", quote: "In a later clause, `genar` / `gunor` on a noun and `wenar` / `wunor` before an adjective take the snapshot of the latest pair of their letter: the same word with `-r` and no `/b/`." },
      ],
      accept: ["zalazun dohahal wenam b_#22,7 gamahum vayebel. xazozon dohahal wenar gamahum vayebel.", { text: "zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.enar.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "enar" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.ledger" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
        { anchor: "as-of.md#stance-as-of", quote: "Resume works as on `/h/`: **`thenar`** / **`thunor`** with no `/b/` in a later clause keeps the stance-now of the latest `/th/` pair." },
      ],
      noTeaching: {
        "as-of.md#as-of": "as-of.md#as-of teaches the `/h/`, `/ɡ/` and `/w/` as-of words; the `/th/` resume comes in as-of.md#stance-as-of, which shows it",
      },
      accept: [{ text: "zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.unom.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.clauseHinge", root: "unom" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark", classNote: "as-of, any PoS; on `/th/` it dates the stance" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`hunom`** when the moment is only a placeholder you are not claiming." },
        { anchor: "as-of.md#as-of", quote: "A bare person as the snapshot is odd, because a person is not a moment: `zazozon henam blalazun vehohel.` leaves open which moment of Alazun's is meant." },
      ],
      accept: [{ text: "zazozon hunom bl_#22,7 vehohel al blohahal.", teach: true }, "zazozon hunom blalazun vehohel."],
      reject: [],
      differ: [["zazozon hunom bl_#22,7 vehohel al blohahal.", "zazozon henam bl_#22,7 vehohel al blohahal."]],
    },
    {
      id: "overlay.unom.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "unom" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`hunom`** when the moment is only a placeholder you are not claiming." },
        { anchor: "as-of.md#as-of", quote: "The role letter says what the snapshot applies to: `/h/` the whole clause, `/ɡ/` one noun (`genam`, *as of* said of the noun before it), and `/w/` the `/ɡ/` adjective immediately after the pair (`wenam b_#22,7 gamahum`)." },
      ],
      accept: ["zalazun dohahal gunom bl_#22,7 vudurul.", { text: "zazozon dohahal gunom bl_#23,7 vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.unom.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.clauseHinge", root: "unom" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`hunom`** when the moment is only a placeholder you are not claiming." },
        { anchor: "as-of.md#as-of", quote: "The role letter says what the snapshot applies to: `/h/` the whole clause, `/ɡ/` one noun (`genam`, *as of* said of the noun before it), and `/w/` the `/ɡ/` adjective immediately after the pair (`wenam b_#22,7 gamahum`)." },
      ],
      accept: ["zalazun wunom b_#22,7 gamahum vudurul.", { text: "zazozon zalazun zol wunom b_#23,7 gamahum.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.unom.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "unom" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "Use **`hunom`** when the moment is only a placeholder you are not claiming." },
        { anchor: "as-of.md#stance-as-of", quote: "To date it, put the same *as-of* pair on `/th/`: **`thenam`** for a real now, **`thunom`** for a now you are not claiming, then the snapshot in `/b/`." },
      ],
      noTeaching: {
        "as-of.md#as-of": "as-of.md#as-of teaches the `/h/`, `/ɡ/` and `/w/` as-of words; the `/th/` pair comes in as-of.md#stance-as-of, which shows it",
      },
      accept: [{ text: "zalazun thunom bl_#22,7 thomam vudurul.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.unor.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.clauseHinge", root: "unor" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark" },
      status: "allowed",
      cite: { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
      accept: ["zalazun hunom bl_#22,7 vudurul. xazozon hunor vowurol.", { text: "zalazun thubom blral hunom bl_#23,7 vowurol. xazozon thubom blral hunor vehohel.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.unor.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.clauseHinge", root: "unor" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
        { anchor: "as-of.md#as-of", quote: "In a later clause, `genar` / `gunor` on a noun and `wenar` / `wunor` before an adjective take the snapshot of the latest pair of their letter: the same word with `-r` and no `/b/`." },
      ],
      accept: [{ text: "zazozon dohahal gunom bl_#23,7 vayebel. xalazun dohahal gunor vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.unor.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.clauseHinge", root: "unor" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
        { anchor: "as-of.md#as-of", quote: "In a later clause, `genar` / `gunor` on a noun and `wenar` / `wunor` before an adjective take the snapshot of the latest pair of their letter: the same word with `-r` and no `/b/`." },
      ],
      accept: ["zalazun dohahal wunom b_#22,7 gamahum vayebel. xazozon dohahal wunor gamahum vayebel.", { text: "zazozon zalazun zol wunom b_#23,7 gamahum. xalazun wunor gamahum.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.unor.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.clauseHinge", root: "unor" }],
      reads: { class: "detail:time", classKey: "overlay:clause_hinge:*:as-of.bookmark" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
        { anchor: "as-of.md#stance-as-of", quote: "Resume works as on `/h/`: **`thenar`** / **`thunor`** with no `/b/` in a later clause keeps the stance-now of the latest `/th/` pair." },
      ],
      noTeaching: {
        "as-of.md#as-of": "as-of.md#as-of teaches the `/h/`, `/ɡ/` and `/w/` as-of words; the `/th/` resume comes in as-of.md#stance-as-of, which shows it",
      },
      accept: [{ text: "zalazun thunom bl_#23,7 thomam vudurul. xazozon thunor thomam vowurol.", teach: true }],
      reject: [],
    },

    // ---- the as-of rejections (no hand entry) ----
    // An as-of word (`ena` or `uno` on a clause hinge) ending `-m` needs its hosted or paired `/b/` right after it.
    // The bound-word sites of enforce-structure.ts run these rows, for an `hUnit`, a `gPackage` word and the
    // `/w/` pair.
    {
      id: "asOfIntroduceBound",
      shape: "partner",
      rejection: "asOfIntroduceBound",
      slots: [{ letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "ena", endings: ["m"] }, { letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "uno", endings: ["m"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      status: "allowed",
      message: "an as-of word introduces its bound with a /b/ word",
      cite: { anchor: "as-of.md#as-of", quote: "To move it, write an *as-of* word and put the moment, called the **snapshot**, in `/b/` immediately after it." },
      accept: [{ text: "zazozon henam bl_#22,7 vehohel al blohahal.", teach: true }, "zalazun dohahal genam bl_#22,7 vudurul.", "zalazun wenam b_#22,7 gamahum vudurul.", "zalazun thenam bl_#22,7 thomam vudurul."],
      reject: [
        { text: "zazozon henam vehohel al blohahal.", rejection: "asOfIntroduceBound" },
        { text: "zazozon hunom vehohel.", rejection: "asOfIntroduceBound" },
        { text: "zalazun dohahal genam vudurul.", rejection: "asOfIntroduceBound" },
        { text: "zalazun wenam gamahum vudurul.", rejection: "asOfIntroduceBound" },
        { text: "zazozon thenam thomam vudurul.", rejection: "asOfIntroduceBound" },
      ],
    },
    // An as-of word ending `-r` takes no `/b/`; whether an earlier pair set its snapshot is the row `asOfResumeUnbound`.
    {
      id: "asOfResumeBound",
      shape: "partner",
      rejection: "asOfResumeBound",
      slots: [{ letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "ena", endings: ["r"] }, { letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "uno", endings: ["r"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: {} },
      status: "allowed",
      message: "an as-of resume (-r) takes no /b/",
      cite: [
        { anchor: "as-of.md#as-of", quote: "To keep the same whose-now in a later clause, repeat the same word with `-r` and no `/b/` (`henar` / `hunor`)." },
        { anchor: "as-of.md#as-of", quote: "In a later clause, `genar` / `gunor` on a noun and `wenar` / `wunor` before an adjective take the snapshot of the latest pair of their letter: the same word with `-r` and no `/b/`." },
        { anchor: "as-of.md#stance-as-of", quote: "Resume works as on `/h/`: **`thenar`** / **`thunor`** with no `/b/` in a later clause keeps the stance-now of the latest `/th/` pair." },
      ],
      accept: ["zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", { text: "zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.", teach: true }, { text: "zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.", teach: true }],
      reject: [
        { text: "zazozon henar bl_#22,7 vowurol.", rejection: "asOfResumeBound" },
        { text: "zazozon hunor bl_#22,7 vowurol.", rejection: "asOfResumeBound" },
        { text: "zazozon thenar bl_#22,7 thomam vowurol.", rejection: "asOfResumeBound" },
        { text: "zalazun genar bl_#22,7 vudurul.", rejection: "asOfResumeBound" },
        { text: "zalazun wenar b_#22,7 gamahum vudurul.", rejection: "asOfResumeBound" },
        { text: "zalazun henam bl_#22,7 vudurul. xazozon henar bl_#22,7 vowurol.", rejection: "asOfResumeBound" },
      ],
    },
    // A binding rule (enforce-binding.ts, bind kind `asOf`): an as-of resume binds the snapshot of the latest pair of its
    // letter, ledger or bookmark, in any earlier sentence, until a new pair of that letter or a goodbye (resolve.ts
    // `considerAsOf`, the discourse slot `asOfResume`); with none, it has no reading.
    {
      id: "asOfResumeUnbound",
      shape: "predicate",
      rejection: "asOfResumeUnbound",
      bind: { kind: "asOf", state: "unbound" },
      status: "allowed",
      message: "an as-of resume (-r) takes the snapshot of an earlier as-of pair of its letter, and there is none: start with the pair (henam + /b/)",
      cite: [
        { anchor: "as-of.md#as-of", quote: "A resume with no earlier pair of its letter is not a sentence, because it has no snapshot of its own: say the pair first, `henam` and a `/b/`." },
        { anchor: "as-of.md#as-of", quote: "A resume takes the latest pair of its letter, `henam` or `hunom`, in any earlier sentence, by either speaker, until a new pair of that letter replaces it or a goodbye ends the conversation." },
      ],
      accept: [
        "zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.",
        { text: "zalazun haram henam bl_#22,7 vudurul. zazozon vowurol. zahelan haram henar vehohel.", teach: true },
        "zalazun hunom bl_#22,7 vudurul. xazozon henar vowurol.",
        "zalazun henam bl_#22,7 vudurul. xazozon hunor vowurol.",
      ],
      reject: [
        "zazozon henar vowurol.",
        "zalazun henar vudurul.",
        "zalazun thunor thomam vudurul.",
        "zalazun wenar gamahum vudurul.",
        "zazozon dohahal genar vayebel.",
        "zalazun thenar thomam vudurul.",
        "zalazun henam bl_#22,7 vudurul. xazozon thenar thomam vowurol.",
        "azozon. alazun. zalazun henam bl_#22,7 vudurul. azozon. alazun. zazozon henar vowurol.",
      ],
    },
    {
      id: "resolve.asOf.bound",
      shape: "reach",
      summary: "an as-of resume binds the snapshot of the latest as-of pair of its letter",
      dependsOn: "antecedent",
      slots: [{ letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "ena", endings: ["r"] }, { letters: ["h", "g", "w", "th"], set: "overlay.clauseHinge", root: "uno", endings: ["r"] }],
      // The reader hosts that snapshot on the resume's detail, as its pronoun term (`resumedSnapshot`, read-terms.ts),
      // and the realizer writes the resume bare (`isAsOfResume`, details-hinge.ts): the snapshot is said at the pair.
      reads: { class: "link", classKey: "anaphor:asOf", classNote: "An as-of resume taking the latest pair's snapshot, which its detail hosts" },
      status: "allowed",
      cite: [
        { anchor: "as-of.md#as-of", quote: "A resume takes the latest pair of its letter, `henam` or `hunom`, in any earlier sentence, by either speaker, until a new pair of that letter replaces it or a goodbye ends the conversation." },
        { anchor: "as-of.md#as-of", quote: "It goes on every clause it covers, so a clause without one is measured from speech-now." },
      ],
      accept: ["zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", { text: "zalazun haram henam bl_#22,7 vudurul. xazozon haram henar vowurol.", teach: true }],
      reject: [],
    },
    // `enforceUnitList` (enforce-structure.ts) counts the as-of words per letter over a clause's unit list: at most one
    // on `/h/` and one on `/th/`. `structureVisitor`'s `npPackage` case counts a noun's `/ɡ/` as-of words, a pair or a
    // resume: at most one.
    {
      id: "asOfPerHost",
      shape: "predicate",
      rejection: "asOfPerHost",
      predicate: "enforceUnitList",
      slots: [{ letters: ["h", "th"], set: "overlay.clauseHinge" }, { letters: ["g"], set: "overlay.clauseHinge", root: "ena" }, { letters: ["g"], set: "overlay.clauseHinge", root: "uno" }],
      status: "allowed",
      message: "a clause takes at most one /h/ and one /th/ as-of pair, and a noun at most one /ɡ/ as-of pair",
      cite: [
        { anchor: "as-of.md#as-of", quote: "A clause (or a noun or adjective, below) takes at most one *as-of* pair." },
        { anchor: "as-of.md#stance-as-of", quote: "A clause may take one of each, so a stance you held then can be about an event measured from then:" },
      ],
      noTeaching: {
        "as-of.md#as-of": "it only forbids a second as-of pair on one host; every example of as-of.md#as-of shows one pair per clause, noun or adjective, witnessed by the overlay.enam and overlay.unom rows",
      },
      accept: [
        { text: "zalazun thenam bl_#22,7 thomam henam bl_#22,7 vudurul.", teach: true },
        "zazozon henam bl_#22,7 dohahal genam bl_#22,7 vayebel.",
        "zazozon genam bl_#22,7 dohahal gunom bl_#23,7 vayebel.",
      ],
      reject: [
        { text: "zalazun dohahal genam bl_#22,7 gunom bl_#23,7 vudurul.", rejection: "asOfPerHost" },
        { text: "zalazun dohahal genam bl_#22,7 genam bl_#23,7 vudurul.", rejection: "asOfPerHost" },
        { text: "zalazun dohahal genam bl_#22,7 gunor vudurul.", rejection: "asOfPerHost" },
        { text: "zazozon henam bl_#22,7 hunom bl_#23,7 vehohel.", rejection: "asOfPerHost" },
        { text: "zazozon henam bl_#22,7 henam bl_#23,7 vehohel.", rejection: "asOfPerHost" },
        { text: "zalazun thenam bl_#22,7 thunom bl_#23,7 thomam vudurul.", rejection: "asOfPerHost" },
        { text: "zalazun henam bl_#22,7 hunom bl_#23,7 thomam vudurul.", rejection: "asOfPerHost" },
      ],
    },
    // `enforceOffsets` (enforce-structure.ts, `/h/` units only, not `/th/`) and, for a noun's `/ɡ/` pair and the `/w/`
    // pair, `structureVisitor`'s `gPackage` case: `offsetSign` on the hosted `/b/` (a signed time measure or a sign word
    // such as `blrul`). The offset is a number word (`family`): a noun with a signed numeric prefix is a noun.
    {
      id: "asOfOffset",
      shape: "partner",
      rejection: "asOfOffset",
      slots: [{ letters: ["h", "g", "w"], roots: ["ena", "uno"], endings: ["m", "r"] }],
      partner: {
        side: "after",
        need: "forbidden",
        adjacent: true,
        slot: { family: ["number"], body: { sign: ["+", "-"] } },
        amount: { family: ["number"], body: { sign: ["+", "-"] } },
      },
      status: "allowed",
      message: "a signed offset in as-of /b/ goes only on stance as-of (/th/); an event, noun or adjective past needs a channel",
      cite: [
        { anchor: "as-of.md#as-of", quote: "The snapshot is never an offset from speech-now such as *three hours ago*: that would date the event without saying how you know the date." },
        { anchor: "as-of.md#stance-as-of", quote: "Unlike the event pair, stance *as-of* also takes a signed offset from speech-now in its `/b/`, an amount of time earlier or later than now, because it dates only your stance." },
      ],
      accept: [
        "zalazun thenam blazurom grugel thomam vudurul.",
        { text: "zalazun thenam blrul thomam vudurul.", teach: true },
        { text: "zazozon henam bl_#22,7 vehohel al blohahal.", teach: true },
        { text: "zazozon zalazun zol wenam b_#22,7 gamahum.", teach: true },
        "zalazun henam blazurom vudurul.",
        "zalazun dohahal genam bl_#22,7 vudurul.",
        "zalazun dohahal genam blazurom vudurul.",
        "zalazun dohahal genam blrabaxezuyol vudurul.",
      ],
      reject: [
        { text: "zalazun henam blazurom grugel vudurul.", rejection: "asOfOffset" },
        { text: "zalazun henam blugorum grugel vudurul.", rejection: "asOfOffset" },
        { text: "zalazun henam blrul vudurul.", rejection: "asOfOffset" },
        { text: "zalazun hunom blrul vudurul.", rejection: "asOfOffset" },
        { text: "zalazun wenam brul gamahum vudurul.", rejection: "asOfOffset" },
        { text: "zalazun wunom brul gamahum vudurul.", rejection: "asOfOffset" },
        { text: "zalazun dohahal genam blrul vudurul.", rejection: "asOfOffset" },
        { text: "zalazun dohahal genam blazurom grugel vudurul.", rejection: "asOfOffset" },
        { text: "zalazun dohahal gunom blral vudurul.", rejection: "asOfOffset" },
      ],
    },
  ],
  prose: {
    judged: ["as-of.md"],
    noise: [
      { anchor: "as-of.md#as-of", quote: "With no extra marking, whose-now is **speech-now**, the moment you are speaking.", why: "It names the default reading of a clause with no as-of word; it states no rule on forms." },
      { anchor: "as-of.md#as-of", quote: "A moment that didn't happen, or may never come, takes `hunom`.", why: "It is advice on choosing between the two as-of words; it states no rule on forms." },
      { anchor: "as-of.md#as-of", quote: "Every example so far has a date as its snapshot.", why: "It is about the page's examples." },
      { anchor: "as-of.md#as-of", quote: "The speaking only sets the now.", why: "It explains one example's reading." },
      { anchor: "as-of.md#as-of", quote: "Here the middle sentence has no resume, and the third takes the 22 July now again:", why: "It explains one example's reading." },
      { anchor: "as-of.md#as-of", quote: "A bare `h_#…` with no pair dates the event itself ([time](/digit-strings#time)) and leaves whose-now at speech-now:", why: "It states another construction's reading (digit-strings.md), which that page's rows state." },
      { anchor: "as-of.md#as-of", quote: "*Before the departure* places the sitting itself, and *as of 22 July* only sets the now the clause is measured from.", why: "It explains one example's reading." },
      { anchor: "as-of.md#as-of", quote: "[FORMER](/residue-and-former#former-climate) means the pattern no longer held *at* that now.", why: "It is a meaning counted from whose-now; it states no rule on forms." },
      { anchor: "as-of.md#as-of", quote: "[MAY](/knowing#may), [CAUSE](/cause#mechanism), and every other stance still count from speech-now.", why: "It is a meaning counted from speech-now; it states no rule on forms." },
      { anchor: "as-of.md#stance-as-of", quote: "Digitless `blrul` is *back then*, with no amount claimed:", why: "It glosses one word." },
      { anchor: "as-of.md#stance-as-of", quote: "That's how you report a change of mind: *I was fairly sure on the 22nd* takes `thenam`, *I'm unsure now* takes no pair, and both are true.", why: "It is usage advice on one example; it states no rule on forms." },
      { anchor: "as-of.md#advanced-what-changes", quote: "**`henam`** claims 22 July as a real dated entry (*as of 22 July, Azozon sits*); **`hunom`** only takes it as a placeholder now (*taking 22 July as now, Azozon would sit*).", why: "It is a practice summary restating the as-of words' readings, which the overlay rows state." },
    ],
    pending: [],
  },
} satisfies GrammarFile;
