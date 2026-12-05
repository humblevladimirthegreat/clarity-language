// The rows of joins.md, And-lists to Negation (JN1): what the engines do today.
//
// Five groups. The set row over `parser.JOIN_SERIES` gives one row per join series (`join.a` … `join.uo`, the ten
// `JOIN_SERIES_CONSTRUCTIONS` ids, five of them taught on rank-joins.md and set-joins.md); its members' readings differ
// (a structure key, a polarity frame, a binder frame), so each member's class key is a class row of its own in the file
// of the page that teaches it (`joinSeries.a`, `.e`, `.u` here). The join word rows say what a join token is. The list
// shape rows are the parser's phrase lists (np-rules.ts, vp-rules.ts, modifier-rules.ts): items, then the join at the
// list's end. The standalone rows are a part with no items. The two rejection rows are the parser's list checks
// (`enforceLeadingFence`, `enforceOnePerRole`), kept as code: no field holds them (see the run-state file).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/lists.ts",
  constructions: [
    // ---- the join series: one row per series vowel ----
    {
      id: "join.series",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES" }],
      eachMember: true,
      memberId: "join.{member}",
      status: "allowed",
      cite: [
        { anchor: "joins.md#joins", quote: "The join's vowel says how the items combine" },
        { anchor: "joins.md#joins", quote: "The join starts with the same role letter as the items" },
      ],
      accept: ["zazozon zalazun z{member}l vowurol."],
      reject: [],
      // each member against every other
      differ: [["zazozon zalazun z{member}l vowurol.", "zazozon zalazun z{other}l vowurol."]],
    },
    {
      id: "joinSeries.a",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "a" }],
      reads: { class: "structure", classKey: "joinSeries:a" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#and-lists-a", quote: "To say *and*, write every item, then one join word with the vowel `a`, which means the items go together as one group." },
        { anchor: "joins.md#and-lists-a", quote: "Closed `-l`, as above, means these are the only items. Open `-m` means there may be others" },
        { anchor: "joins.md#standalone-phrase", quote: "Closed `-l` says that item is the whole list, and open `-m` leaves room for others" },
      ],
      accept: [
        "zodozel zogozel zal vowurol.",
        "zazozon zalazun zam vowurol.",
        "zazozon vowurol veruvol vam.",
        "zazozon zalazun zal vowurol. zwuzer vehohel.",
        "zazozon zal vowurol.",
        "zazozon dogozel dal vayebel.",
      ],
      reject: [],
      differ: [
        ["zazozon zalazun zal vowurol.", "zazozon zalazun zam vowurol."],
        ["zazozon zal vowurol.", "zazozon zam vowurol."],
      ],
    },
    {
      id: "joinSeries.e",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "e" }],
      reads: { class: "structure", classKey: "joinSeries:e" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#choice-e", quote: "With closed `-l` (`zel`), the listener picks exactly one of the listed items. English *or* sometimes allows both, and `zel` never does." },
        { anchor: "joins.md#choice-e", quote: "Open `-m` (`zem`) makes the pick optional, so the listener may also pick none." },
      ],
      accept: ["zazozon dedudal dogudal del vayebel.", "zazozon dedudal dogudal dem vayebel.", "zazozon dogudal dem vayebel."],
      reject: [],
      differ: [["zazozon dedudal dogudal del vayebel.", "zazozon dedudal dogudal dem vayebel."]],
    },
    // The `u` join is a polarity frame that reaches its own list (`FRAME_KEYS`, scope.ts); the reader orders each
    // `u` list over the clause's denials (read-joins.ts) and the solver denies every pairing of two `u` lists.
    {
      id: "joinSeries.u",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "u" }],
      reads: { class: "frame:polarity", family: "polarity", reach: "list", classKey: "joinSeries:u" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#negation-u", quote: "One item before `zul` is *not X*, two are *neither A nor B*, and more are *none of these*; the join alone (`zul` / `zum`) is *no*." },
        { anchor: "joins.md#negation-u", quote: "Because the denial is a join, it reaches only the items in its list, and the rest of the sentence stands." },
        { anchor: "joins.md#negation-u", quote: "With two `u` lists in one clause, you deny every pairing: no item from one list goes with any item from the other." },
      ],
      accept: [
        "zazozon gamahum gul.",
        "zazozon zul vowurol.",
        "zazozon vowurol vul.",
        "zazozon zalazun zul dodozel dogozel dul vayebel.",
        "zul vowurol.",
      ],
      reject: [],
      differ: [
        ["zazozon zul vowurol.", "zazozon vowurol vul."],
        ["zazozon zul vowurol.", "zazozon zal vowurol."],
      ],
    },

    // ---- the join word ----
    // A join token: a role letter that has a join token (`JOIN_BY_POS`, tokens.ts), a series vowel and an ending. No
    // field says that the join's letter is its items' letter (the grammar's per-role list rules hold it).
    {
      id: "token.join",
      shape: "word",
      slots: [{ letters: ["z", "d", "b", "v", "g", "w", "h", "th", "x"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#joins", quote: "The join starts with the same role letter as the items (`z` for subjects, `v` for verbs, `x` for whole clauses)." },
        { anchor: "joins.md#and-lists-a", quote: "Its first letter matches theirs, so two `/z/` nouns close with a `z` join and two `/v/` verbs with a `v` join." },
      ],
      accept: ["zodozel zogozel zal vowurol.", "zazozon vowurol veruvol vam.", "zazozon gamahum gul."],
      reject: [],
    },
    {
      id: "word.reading.join",
      shape: "word",
      slots: [{ letters: ["z", "d", "b", "v", "g", "w", "h", "th", "x"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "lexReading:join" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "because the join is the only word that says how the items combine" },
        { anchor: "joins.md#joins", quote: "That last word is how you know the list has ended." },
      ],
      accept: ["zodozel zogozel zal vowurol.", "zazozon vowurol veruvol vam."],
      reject: [],
    },

    // ---- noun lists: parts of items, each closed by its join (np-rules.ts) ----
    {
      id: "sentence.zCoord.zCoordPart",
      shape: "placement",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["z"] }, min: 0 },
          { name: "join", slot: { letters: ["z"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "English puts *and* between the items, but here the join comes once, after the last one." },
      accept: ["zodozel zogozel zal vowurol.", "zazozon zal zalazun zal vowurol."],
      reject: [],
    },
    {
      id: "sentence.dCoord.dCoordPart",
      shape: "placement",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["d"] }, min: 0 },
          { name: "join", slot: { letters: ["d"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "The join applies to every item right before it, back to the last word of another role, so a flat list needs only one join, at its end." },
      accept: ["zazozon dodozel dogozel dal vayebel."],
      reject: [],
    },
    {
      id: "sentence.bCoord.bCoordPart",
      shape: "placement",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["b"] }, min: 0 },
          { name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "Objects and extra nouns list the same way: two `/d/` objects close with `dal`, and two `/b/` recipients close with `bal`." },
      accept: ["zazozon vezuyol balazun bahelan bal."],
      reject: [],
    },
    {
      id: "sentence.zCoordPart.npConjunct",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "items", slot: { letters: ["z"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "To say *and*, write every item" },
      accept: ["zodozel zogozel zal vowurol."],
      reject: [],
    },
    {
      id: "sentence.dCoordPart.npConjunct",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "items", slot: { letters: ["d"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "Here `dal` applies to the dog and the cat, and it doesn't reach `zazozon`, because that word has another role." },
      accept: ["zazozon dodozel dogozel dal vayebel."],
      reject: [],
    },
    {
      id: "sentence.bCoordPart.npConjunct",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "items", slot: { letters: ["b"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "two `/b/` recipients close with `bal`" },
      accept: ["zazozon vezuyol balazun bahelan bal."],
      reject: [],
    },
    {
      id: "sentence.zCoordPart.npJoinClose",
      shape: "placement",
      at: ["listLast"],
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["z"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "English puts *and* between the items, but here the join comes once, after the last one." },
      accept: ["zodozel zogozel zal vowurol.", "zazozon zalazun zam vowurol."],
      reject: [{ text: "zal zazozon zalazun vowurol.", rejection: "leftFence" }],
    },
    {
      id: "sentence.dCoordPart.npJoinClose",
      shape: "placement",
      at: ["listLast"],
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["d"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "two `/d/` objects close with `dal`" },
      accept: ["zazozon dodozel dogozel dal vayebel."],
      reject: [{ text: "zazozon dal dodozel dogozel vayebel.", rejection: "leftFence" }],
    },
    {
      id: "sentence.bCoordPart.npJoinClose",
      shape: "placement",
      at: ["listLast"],
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "two `/b/` recipients close with `bal`" },
      accept: ["zazozon vezuyol balazun bahelan bal."],
      reject: [],
    },
    {
      id: "sentence.npJoinClose.JoinZ",
      shape: "word",
      slots: [{ letters: ["z"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "two `/z/` nouns close with a `z` join" },
      accept: ["zodozel zogozel zal vowurol."],
      reject: [],
    },
    {
      id: "sentence.npJoinClose.JoinD",
      shape: "word",
      slots: [{ letters: ["d"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "two `/d/` objects close with `dal`" },
      accept: ["zazozon dodozel dogozel dal vayebel."],
      reject: [],
    },
    {
      id: "sentence.npJoinClose.JoinB",
      shape: "word",
      slots: [{ letters: ["b"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "two `/b/` recipients close with `bal`" },
      accept: ["zazozon vezuyol balazun bahelan bal."],
      reject: [],
    },
    // An adjective right after a noun join describes the whole list (`sharedAfterJoin`, np-rules.ts).
    {
      id: "sentence.npJoinClose.sharedAfterJoin",
      shape: "placement",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { letters: ["g"] }, min: 1 }] },
      reads: { class: "link", classKey: "shared:ordinary" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "The join applies to every item right before it" },
      accept: ["zodozel zogozel zal gamahum vowurol."],
      reject: [],
    },
    {
      id: "sentence.sharedAfterJoin.gPackage",
      shape: "placement",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { letters: ["g"] }, min: 1, max: 1 }] },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes" },
        { anchor: "joins.md#right-close", quote: "The join applies to every item right before it" },
      ],
      accept: ["zodozel zogozel zal gamahum vowurol."],
      reject: [],
    },

    // ---- verb lists (vp-rules.ts) ----
    {
      id: "sentence.vpCoord.vpCoordPart",
      shape: "placement",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["v"] }, min: 0 },
          { name: "join", slot: { letters: ["v"], set: "parser.JOIN_SERIES" }, min: 0, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:vp" },
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "Names and verbs list the same way" },
      accept: ["zazozon vowurol veruvol vam.", "zazozon vowurol vul."],
      reject: [],
    },
    {
      id: "sentence.vpCoordPart.vJoinClose",
      shape: "placement",
      at: ["listLast"],
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["v"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "two `/v/` verbs with a `v` join" },
      accept: ["zazozon vowurol veruvol vam."],
      reject: [],
    },
    {
      id: "sentence.vJoinClose.JoinV",
      shape: "word",
      slots: [{ letters: ["v"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "two `/v/` verbs with a `v` join" },
      accept: ["zazozon vowurol veruvol vam.", "zazozon vowurol vul."],
      reject: [],
    },

    // ---- adjective lists: a clause-level `/ɡ/` list (modifier-rules.ts) ----
    // A row of adjectives needs no join; a `/ɡ/` join closes them into one list.
    {
      id: "sentence.unit.gCoord",
      shape: "placement",
      placement: { scope: "clause", positions: [{ name: "list", slot: { letters: ["g"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:gCoord" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "A row of them needs no join, because each one describes on its own ([adjectives](clause.md#adjectives-ɡ)), so with them only the join shows a list." },
        { anchor: "joins.md#negation-u", quote: "`gamahum gul`" },
      ],
      accept: ["zazozon gamahum gul.", "zazozon gamahum gezamel gal."],
      reject: [],
    },
    {
      id: "sentence.gCoord.gCoordPart",
      shape: "placement",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["g"] }, min: 0 },
          { name: "join", slot: { letters: ["g"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:gCoord" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "A row of them needs no join, because each one describes on its own ([adjectives](clause.md#adjectives-ɡ)), so with them only the join shows a list." },
        { anchor: "joins.md#negation-u", quote: "`gamahum gul`" },
      ],
      accept: ["zazozon gamahum gul.", "zazozon gamahum gezamel gal."],
      reject: [],
    },
    {
      id: "sentence.gCoordPart.gPackage",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "items", slot: { letters: ["g"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:gCoord" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "A row of them needs no join, because each one describes on its own ([adjectives](clause.md#adjectives-ɡ)), so with them only the join shows a list." },
        { anchor: "joins.md#negation-u", quote: "`gamahum gul`" },
      ],
      accept: ["zazozon gamahum gul.", "zazozon gamahum gezamel gal."],
      reject: [],
    },
    {
      id: "sentence.gCoordPart.gJoinClose",
      shape: "placement",
      at: ["listLast"],
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["g"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#right-close", quote: "A row of them needs no join, because each one describes on its own ([adjectives](clause.md#adjectives-ɡ)), so with them only the join shows a list." },
      accept: ["zazozon gamahum gezamel gal.", "zazozon gamahum gezamel vowurol."],
      reject: [],
    },
    {
      id: "sentence.gJoinClose.JoinG",
      shape: "word",
      slots: [{ letters: ["g"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#negation-u", quote: "`gamahum gul`" },
      accept: ["zazozon gamahum gul.", "zazozon gamahum gezamel gal."],
      reject: [],
    },

    // ---- a part with no items: the standalone join (np-rules.ts, vp-rules.ts) ----
    {
      id: "sentence.zCoordPart.standaloneJoin",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["z"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#negation-u", quote: "the join alone (`zul` / `zum`) is *no*" },
      accept: ["zul vowurol."],
      reject: [],
    },
    {
      id: "sentence.dCoordPart.standaloneJoin",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["d"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#standalone-phrase", quote: "A standalone join fills its role with no items. As the object, `dal` is *nothing*" },
        { anchor: "joins.md#standalone-phrase", quote: "Open `-m` adds *as far as I know*" },
      ],
      accept: ["zazozon dal vayebel.", "zazozon dam vayebel."],
      reject: [],
      differ: [["zazozon dal vayebel.", "zazozon dam vayebel."]],
    },
    {
      id: "sentence.bCoordPart.standaloneJoin",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#standalone-phrase", quote: "as an extra noun, `bal` is *nobody*" },
      accept: ["zazozon vezuyol bal."],
      reject: [],
    },
    {
      id: "sentence.vpCoordPart.standaloneJoin",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["v"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: { anchor: "joins.md#standalone-phrase", quote: "a join on its own can say *nothing* or *nobody*" },
      accept: ["zazozon val."],
      reject: [],
    },
    // The parser gives the class `slot:boundJoin` to the hosted `/b/` list (`*.boundJoinTail`, relations.ts rows), taught
    // on locative-relations.md; this row's `hewem blal` is a lone `bl-` join (`hUnitRule.B`).
    {
      id: "slot.boundJoin",
      shape: "word",
      slots: [{ letters: ["b"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "slot:boundJoin" },
      status: "allowed",
      cite: { anchor: "locative-relations.md#locative-relations", quote: "A join with no items before it is the whole landmark, so it takes `bl-` itself" },
      accept: ["zazozon vowurol hewem blal.", "zazozon han blalazun blahelan bal vowurol."],
      reject: [],
    },

    // ---- the list checks ----
    // A join on an empty first part of a list with two or more parts (`enforceLeadingFence`, enforce-structure.ts;
    // also named by `diagnoseParseError` on a failed parse). No field says *a list of two or more parts*.
    {
      id: "leftFence",
      shape: "placement",
      rejection: "leftFence",
      at: ["listFirst"],
      slots: [{ set: "parser.JOIN_SERIES" }],
      predicate: "enforceLeadingFence",
      status: "allowed",
      cite: { anchor: "joins.md#and-lists-a", quote: "English puts *and* between the items, but here the join comes once, after the last one." },
      accept: ["zazozon zal zalazun zal vowurol.", "zul vowurol."],
      reject: [
        { text: "zal zazozon zalazun vowurol.", rejection: "leftFence" },
        { text: "zazozon dal dodozel dogozel vayebel.", rejection: "leftFence" },
      ],
    },
    // Each of `/z/`, `/d/`, `/b/` and the verb phrase once per unit list (a clause's, an island's, a verb-list item's),
    // a unit right after a hook not counted unless the hook takes none (a point-back `-r`, a discourse hook) (`enforceOnePerRole`,
    // enforce.ts). No field holds the hook exception.
    {
      id: "joinlessRun",
      shape: "placement",
      rejection: "joinlessRun",
      count: { slot: { letters: ["z", "d", "b", "v"] }, max: 1, key: "perLetter", scope: "unitList" },
      predicate: "enforceOnePerRole",
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "Two nouns in the same role, or two verbs, can't stand side by side without one, because the join is the only word that says how the items combine: *Azozon and Alazun walk* is `zazozon zalazun zal vowurol.`, never the two names alone." },
        { anchor: "joins.md#right-close", quote: "A second noun in the same role, or a second verb in the clause, can only be the next item of a list, so you know one has started." },
        { anchor: "joins.md#right-close", quote: "a second noun in a role that is already filled, with other words between the two, is not a sentence" },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "A verb after a hook with `-r` is still a second verb of the clause, so it still needs its join" },
      ],
      accept: ["zazozon zalazun zal vowurol.", "zazozon vowurol veruvol val.", "zazozon ol balazun vezuyol ol bahelan."],
      reject: [
        { text: "zazozon zalazun vowurol.", rejection: "joinlessRun" },
        { text: "zazozon vowurol veruvol.", rejection: "joinlessRun" },
        { text: "zazozon dodozel vayebel dogozel.", rejection: "joinlessRun" },
        { text: "zazozon vowurol zalazun.", rejection: "joinlessRun" },
        { text: "zazozon vowurol er veruvol.", rejection: "joinlessRun" },
      ],
    },
  ],
} satisfies GrammarFile;
