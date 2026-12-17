// The rows of verb-and-stance-joins.md (JN5): what the engines do today.
//
// Five groups. The verb-list rows are the parser's item units (vp-rules.ts, verb-items.ts): an item ends at its verb,
// and words after the join are shared. The two `reading.verb*` rows are trace marks (construction-trace.ts), set by a
// tree test no field holds. The stance-list rows are the `/h/` list rules the `/th/` stance lists use (modifier-rules.ts).
// The ten `joinSeries.<member>.standalone` class rows are the frame keys of a `/th/` join that closes no stance words
// (scope.ts frame table): `u` is polarity, the other nine stance, so each member's key is a class row of its own. The
// `polarity` family row states the text-order cites the scope stage's polarity profile reads (scope-profiles.ts); the
// profile is not `fromRows`, so the row is not read yet. The two rejection rows are reservations (unassigned-reserved.md).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/verbs.ts",
  constructions: [
    // ---- verb lists: items end at their verb (vp-rules.ts, verb-items.ts) ----
    // An item after the first verb: its `/d/`, `/b/`, `/h/` words or hook before its verb (`vpItemUnit.*`). The first
    // item's words, between the subject and the first verb, are clause units the trace marks `reading.verbFirstItem`.
    {
      id: "sentence.vpCoordPart.vpItemUnit",
      shape: "placement",
      summary: "words before a later verb of a /v/ list",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["d", "b", "h"] }, min: 1 },
          { name: "verb", slot: { letters: ["v"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      prefer: { realize: "itemOrder" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "a word before a verb belongs to that verb." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "An `/h/`, `/d/`, or `/b/` word, or a hook with its `/b/`, between two joined verbs belongs to the verb after it." },
        // A stance word or intention adverb among the items leaves them for the clause (verb-items.ts `liftClaimWords`).
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Two kinds of word are never item words, wherever they sit" },
      ],
      accept: [{ text: "zazozon vowurol dahelan vayebel val.", teach: true }, { text: "zazozon vowurol bahelan vezuyol val.", teach: true }, "zazozon vowurol hadurom veruvol val.", { text: "zazozon vowurol al blahaham vezuvel val.", teach: true }],
      reject: [],
      same: [
        ["zazozon vowurol thevemem veruvol val.", "zazozon thevemem vowurol veruvol val."],
        ["zazozon vowurol hodaxol veruvol val.", "zazozon hodaxol vowurol veruvol val."],
      ],
      differ: [["zazozon vugudol dabedal vozedal val.", "zazozon vugudol vozedal val dabedal."]],
    },
    {
      id: "sentence.vpItemUnit.dCoord",
      shape: "placement",
      summary: "/d/ phrase inside a verb item",
      placement: { scope: "list", positions: [{ name: "items", slot: { letters: ["d"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      // The realizer writes a clause in a verb list as its `/d/` item word and verb (`clauseVerb`, src/realize/terms-clause-verb.ts).
      prefer: { realize: "clauseVerb" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "So an object or a `/b/` party between two verbs goes only with the second verb:" },
      accept: [{ text: "zazozon vowurol dahelan vayebel val.", teach: true }, { text: "dabedal vugudol daledel vozedal val.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.vpItemUnit.bCoord",
      shape: "placement",
      summary: "/b/ phrase inside a verb item",
      placement: { scope: "list", positions: [{ name: "items", slot: { letters: ["b"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Each verb takes its own recipient the same way, so one clause can name two:" },
      accept: [{ text: "zazozon vowurol bahelan vezuyol val.", teach: true }, { text: "zalazun bahelan vezuyol bazozon varal val.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.vpItemUnit.hCoord",
      shape: "placement",
      summary: "/h/ unit inside a verb item",
      placement: { scope: "list", positions: [{ name: "items", slot: { letters: ["h"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "An adverb follows the same rule, and here English word order can mislead you." },
      accept: ["zazozon vowurol hadurom veruvol val.", { text: "vowurol hadurom veruvol val", teach: true }],
      reject: [],
    },
    {
      id: "sentence.vpItemUnit.hookUnit",
      shape: "placement",
      summary: "extra-noun hook inside a verb item",
      placement: {
        scope: "list",
        positions: [
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "noun", slot: { letters: ["b"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A hook with its `/b/`, the pair Ageben uses where English has a preposition and its noun, is an item word too:" },
      accept: [{ text: "zazozon vowurol al blahaham vezuvel val.", teach: true }],
      reject: [],
    },
    // Shared words after the join (`vJoinClose.sharedAfterJoin`, vp-rules.ts): an `/h/` adverb is a unit of the join's
    // close; a shared `/d/` or `/b/` is a clause unit the trace marks `reading.verbSharedNoun`.
    {
      id: "sentence.vJoinClose.sharedAfterJoin",
      shape: "placement",
      summary: "shared /h/ after a verb join (covers every verb)",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { letters: ["d", "b", "h"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Words that every verb shares go in one of two places: after the join, or before the subject." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "After the join, a `/d/` object, a recipient `/b/`, or an `/h/` adverb is SHARED, which means every verb takes it" },
      ],
      accept: [{ text: "zazozon vowurol veruvol val hahunom.", teach: true }, { text: "zazozon vugudol vozedal val dabedal.", teach: true }, { text: "zalazun vezuyol varal val bazozon hahunom.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.sharedAfterJoin.hUnitRule",
      shape: "placement",
      summary: "shared /h/ after a join",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { letters: ["h"] }, min: 1, max: 1 }] },
      reads: {
        class: "detail:adverb",
        classKey: "unit:h",
        classAnchor: "clause.md#adverbs-h",
        classNote: "Default for a plain `/h/` word. An `/h/` word with a restrictor, ability, or overlay reading takes that word's row first; an occasion on a restrictor's list is this row (`restrictors.md#only-when-never-hal`), and a word with a frame reading of its own ends that list. A plain `/h/` resume the resolver binds (`hazuror`, *on that day*) hosts its pronoun term, with the antecedent it names (`pronouns.md#resume-r`)",
      },
      // The realizer writes a plain `/h/` word by its read gloss, a resume by its root's label (`plainWord`, src/realize/terms.ts).
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "An adverb after the join is shared the same way:" },
      accept: [{ text: "zazozon vowurol veruvol val hahunom.", teach: true }],
      reject: [],
    },
    // Trace marks (construction-trace.ts): the first part's item units include its first verb; a part has shared `np`
    // or `h` units. No field holds a trace test; the slots say what each mark picks out.
    {
      id: "reading.verbFirstItem",
      shape: "placement",
      summary: "words between the subject and the first joined verb: that verb's own",
      at: ["listFirst"],
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["d", "b", "h"] }, min: 1 },
          { name: "verb", slot: { letters: ["v"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "reading:verbFirstItem" },
      prefer: { preferSlot: "detailsFront", realize: "bodyPieces" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "The first item starts at the subject: the words between the subject and the first verb belong to the first verb." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "With no subject in the clause, the first item reaches back to the start of the clause." },
      ],
      accept: [{ text: "zazozon dabedal vugudol vehohel val.", teach: true }, { text: "zazozon hadurom vugudol veruvol val.", teach: true }, { text: "dabedal vugudol daledel vozedal val.", teach: true }, "hadurom zazozon vowurol veruvol val.", { text: "dabedal zazozon vugudol vozedal val.", teach: true }],
      reject: [],
    },
    {
      id: "reading.verbSharedNoun",
      shape: "placement",
      summary: "/d/, /b/ or /h/ right after a verb join: every verb's",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { letters: ["d", "b"] }, min: 1 }] },
      reads: { class: "link", classKey: "reading:verbSharedNoun", classNote: "An argument or adverb shared by joined verbs" },
      prefer: { preferSlot: "afterHost" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "With no subject, a statement with a shared object starts with its verbs (`vugudol vozedal val dabedal`), and that is also the default order for a command." },
      accept: [{ text: "zazozon vugudol vozedal val dabedal.", teach: true }, { text: "vugudol vozedal val dabedal.", teach: true }, { text: "zalazun vezuyol varal val bazozon hahunom.", teach: true }],
      reject: [],
    },
    // Reserved (unassigned-reserved.md, Joins): a joined verb with its own `/d/` (or `/b/`) and a shared one, before the
    // subject or after the join (`doubledVerbSlot`, verb-items.ts; `enforceUnitList`, enforce-structure.ts). The count
    // is per verb item, which no `count` scope names (`unitList` is the nearest).
    {
      id: "verbSharedOwn",
      shape: "placement",
      rejection: "verbSharedOwn",
      count: { slot: { letters: ["d", "b"] }, max: 1, key: "perLetter", scope: "unitList" },
      predicate: "doubledVerbSlot",
      status: "closed",
      decision: "D-47",
      advice: "Put the second object in its own verb's item (`dabedal vugudol daledel vozedal val`), or share it and drop the item's own.",
      message: "a joined verb with its own object or recipient takes no shared one: say it in that verb's item, or share it and drop the item's own",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A verb that has its own object takes no shared object, and a verb that has its own recipient takes no shared recipient." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Before the subject, a word covers every verb." },
      ],
      accept: [{ text: "dabedal vugudol daledel vozedal val.", teach: true }, { text: "dabedal zazozon vugudol vozedal val.", teach: true }, "zazozon vezuyol varal val bazozon."],
      reject: [
        "dabedal vugudol vozedal val daledel.",
        "dabedal zazozon vugudol daledel vozedal val.",
        "zazozon vugudol daledel vozedal val dabedal.",
        "zalazun bahelan vezuyol varal val bazozon.",
      ],
    },
    // Reserved (unassigned-reserved.md, Joins): `-r` on a two-vowel join on `z d b v x g h` (`parser.STACKED_JOIN_R_POS`,
    // run by `enforceWord`, enforce-word.ts), and on `/th/` outside a question (`pushGap`, resolve.ts). No slot field says
    // *not in a set* (the slots list the six two-vowel series) or *under a question*, so the slots list only the
    // `z d b v x g h` half; the `/th/` half stays code in `pushGap` (the `/th/` fill-asks are accept witnesses).
    {
      id: "stackedJoinResume",
      shape: "word",
      rejection: "stackedJoinResume",
      slots: [
        { letters: ["z", "d", "b", "v", "x", "g", "h"], set: "parser.JOIN_SERIES", root: "ao", endings: ["r"] },
        { letters: ["z", "d", "b", "v", "x", "g", "h"], set: "parser.JOIN_SERIES", root: "ua", endings: ["r"] },
        { letters: ["z", "d", "b", "v", "x", "g", "h"], set: "parser.JOIN_SERIES", root: "uo", endings: ["r"] },
        { letters: ["z", "d", "b", "v", "x", "g", "h"], set: "parser.JOIN_SERIES", root: "ae", endings: ["r"] },
        { letters: ["z", "d", "b", "v", "x", "g", "h"], set: "parser.JOIN_SERIES", root: "oe", endings: ["r"] },
        { letters: ["z", "d", "b", "v", "x", "g", "h"], set: "parser.JOIN_SERIES", root: "ue", endings: ["r"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "No statement wants a stacked blank, and no question has asked for one on these joins; on `/th/` the stacked `-r` words are fill-asks only.",
      advice: "For a blank, use a one-vowel `-r` join (`var`, `zur`); a two-vowel `-r` stance join is a question word (`yel thaer zazozon vowurol.`).",
      message: "stacked join vowels take no -r on /z/ /d/ /b/ /v/ /x/ /ɡ/ /h/ /th/ (only a / o / e / u do); the one exception is a /th/ stance join under a question, the fill-ask for the grounds",
      cite: [
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "`-r` goes only on a join with one vowel (`a` / `o` / `e` / `u`), so a two-vowel join such as `ua` can't take it." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Those cells say *none* because `-r` goes on a one-vowel join under `/v/` and `/x/` ([endings on a join](/joins#join-endings))." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Only a stance join has a two-vowel `-r`, and only as a question word." },
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "Outside a question, only the single-vowel `-r` cells are words." },
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "Every vowel takes `-r` there." },
        { anchor: "more-occasions.md#unspecified-member-r", quote: "`-r` goes only on a restrictor with one vowel, so a two-vowel restrictor such as `hael` or `hual` can't take it." },
      ],
      accept: ["yel thaer zazozon vowurol.", "yel thuor zazozon vowurol.", "yel thuar zazozon vowurol.", "zazozon vowurol veruvol var.", "zazozon vowurol har."],
      reject: [
        "zazozon vowurol thaer.",
        "zazozon vowurol thuor.",
        "thuar zazozon vowurol.",
        "yel zazozon vowurol vaer.",
        "yel zuar vowurol.",
        "zazozon vowurol veruvol vaor.",
        "zazozon vowurol xuar zalazun veruvol.",
        "zuburol gaor buwedal.",
        "zazozon vowurol haer.",
        "zazozon vowurol huar.",
      ],
    },

    // ---- stance lists: the `/h/` list rules, on `/th/` stance words (modifier-rules.ts) ----
    {
      id: "sentence.hCoord.hCoordPart",
      shape: "placement",
      summary: "/h/ phrase parts",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["th"] }, min: 0 },
          { name: "join", slot: { letters: ["th"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:adverb", classKey: "unit:h", classAnchor: "clause.md#adverbs-h" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "The join is about the run of stance words it attaches to, so it takes no part in which word covers which in the clause." },
      accept: [{ text: "zazozon vowurol thahum blerulal thul.", teach: true }, { text: "zazozon vowurol thahum blerulal thohem blalazun thol.", teach: true }, { text: "zazozon vowurol thahum blerulal thal.", teach: true }],
      reject: [],
      differ: [["zazozon vowurol thahum blerulal thul.", "zazozon vowurol vul thahum blerulal."]],
    },
    {
      id: "sentence.hCoordPart.hJoinClose",
      shape: "placement",
      summary: "/h/ join after its adverbs",
      taughtAt: "verb-and-stance-joins.md#stance-joins",
      at: ["listLast"],
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["th"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker", classAnchor: "joins.md#right-close" },
      // The realizer writes a stance list last in the body, its join right after its stance words (`slots.stanceList`, src/realize/claim.ts bodyPieces).
      prefer: { preferSlot: "stanceList" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#stance-join-reach", quote: "A `/th/` join attaches only to the stance words right before it, with nothing between them and the join, and that run is what it denies or weighs." },
      accept: ["zazozon vowurol thahum blerulal thul.", { text: "zazozon vowurol thomam thul.", teach: true }],
      reject: [],
      differ: [
        ["zazozon vowurol thomam thul.", "thomam zazozon vowurol thul."],
        ["zazozon vowurol thahum blerulal thohem blalazun thol.", "zazozon vowurol thahum blerulal thohem blalazun thuol."],
      ],
    },
    {
      id: "sentence.hJoinClose.JoinH",
      shape: "word",
      summary: "/h/ join fence",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker", classAnchor: "joins.md#right-close" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "In Ageben, put a `/th/` join word after the [stance](/clause#stance-th) words" },
      accept: [{ text: "zazozon vowurol thahum blerulal thul.", teach: true }, { text: "zazozon vowurol thul.", teach: true }],
      reject: [],
    },
    // A `/th/` join between a hinge and `blarl` (`LateOdo`, a token switch in mark-context.ts; `lateBound`,
    // modifier-rules.ts). The limit to a hinge with no `/b/` yet is held by other pages' rules (clause.md#extra-nouns,
    // dependents.md#dependent-clauses), so the reject witnesses carry no id of this page.
    {
      id: "sentence.hCoordPart.lateBound",
      shape: "placement",
      summary: "stance join between a hinge and its blarl",
      placement: {
        scope: "list",
        positions: [
          { name: "hinge", slot: { letters: ["th"] }, min: 1, max: 1 },
          { name: "join", slot: { letters: ["th"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "standIn", slot: { kind: "standIn" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:adverb", classKey: "unit:h", classAnchor: "clause.md#adverbs-h" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#stance-join-before-barl", quote: "Put the join word between the hinge and `blarl` instead." },
        { anchor: "verb-and-stance-joins.md#stance-join-before-barl", quote: "Only one join fits there, and only when the last stance word before it is a hinge with no `/b/` yet." },
        { anchor: "verb-and-stance-joins.md#stance-join-before-barl", quote: "The same works for every join vowel and every hinge." },
      ],
      accept: [{ text: "zazozon vowurol thahum thul blarl zalazun veruvol.", teach: true }, "zazozon vowurol thahum thal blarl zalazun veruvol.", "zazozon vowurol thohem thul blarl zalazun veruvol."],
      reject: [
        "zazozon vowurol thahum blerulal thul blarl zalazun veruvol.",
        "zazozon vowurol thahum thul thal blarl zalazun veruvol.",
        "zazozon vowurol thomam thul blarl zalazun veruvol.",
      ],
    },

    // ---- standalone stance joins: a `/th/` join that closes no stance words ----
    {
      id: "sentence.hCoordPart.standaloneJoin",
      shape: "placement",
      summary: "standalone stance /th/ join",
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["th"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker", classAnchor: "joins.md#right-close" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "put a `/th/` join with no stance words before it" },
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A standalone stance join is optional." },
      ],
      accept: [{ text: "zazozon vowurol thul.", teach: true }, { text: "zazozon vowurol thal.", teach: true }, { text: "zazozon vowurol thual.", teach: true }, { text: "zazozon vowurol thum.", teach: true }, "thomam zazozon vowurol thul."],
      reject: [],
      differ: [["zazozon vowurol thul.", "zazozon vowurol thal."]],
    },
    // The frame key of a standalone `/th/` join, by series (scope.ts frame table; not given to a blank `-r` under a
    // question). `u` is polarity; the other nine are stance. No field gives a set row's members a family each.
    {
      id: "joinSeries.u.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "u" }],
      reads: { class: "frame:polarity", family: "polarity", reach: "clause", classKey: "joinSeries:u:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "`thul` says outright that you give none" },
      accept: [{ text: "zazozon vowurol thul.", teach: true }, { text: "zazozon vowurol thum.", teach: true }, "zazozon vowurol thur."],
      reject: [],
    },
    {
      id: "joinSeries.a.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "a" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:a:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "It works like standalone `zal` *nothing*: the list of stance words is empty, and the join says what that empty stance means." },
      accept: [{ text: "zazozon vowurol thal.", teach: true }, "zazozon vowurol tham.", "zazozon vowurol thar."],
      reject: [],
    },
    {
      id: "joinSeries.o.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "o" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:o:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "As a statement `thor` says *for one main reason, not named*, and under `yel` it asks for that reason." },
      accept: ["zazozon vowurol thol.", "zazozon vowurol thom.", "zazozon vowurol thor.", { text: "thor", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.ao.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "ao" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:ao:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thaol.", "zazozon vowurol thaom.", { text: "thaol", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.ua.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "ua" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:ua:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: [{ text: "zazozon vowurol thual.", teach: true }, "zazozon vowurol thuam."],
      reject: [],
    },
    {
      id: "joinSeries.uo.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "uo" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:uo:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thuol.", "zazozon vowurol thuom.", { text: "thuol", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.e.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "e" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:e:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thel.", "zazozon vowurol them.", "zazozon vowurol ther.", { text: "thel", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.ae.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "ae" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:ae:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thael.", "zazozon vowurol thaem.", { text: "thael", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.oe.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "oe" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:oe:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thoel.", "zazozon vowurol thoem.", { text: "thoel", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.ue.standalone",
      shape: "word",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", root: "ue" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:ue:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thuel.", "zazozon vowurol thuem.", { text: "thuel", teach: true }],
      reject: [],
    },
  ],
  families: [
    {
      // The scope stage's polarity profile (scope-profiles.ts, not `fromRows` yet): text order, a standalone `u` with
      // every family but the binder, a `u` list with the eight families a `/th/` join reaches. The solver notes a
      // standalone frame and never asks `pairRule` about polarity (jn5.md, Fields).
      family: "polarity",
      anchor: "joins.md#negation-u",
      seat: "body",
      order: "text",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      textCites: [
        {
          cites: [{ anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "The claim itself is untouched." }],
          except: ["binder"],
        },
        {
          cites: [{ anchor: "verb-and-stance-joins.md#stance-join-reach", quote: "A stance word with other words between it and the join is a stance of its own, and the join after it is standalone." }],
          with: ["stance", "intention", "hinge", "sake", "attitude", "notional", "mirative", "contrary"],
        },
      ],
      forms: [
        { key: "joinSeries:u", reach: "list", anchor: "joins.md#negation-u", note: "List reach: a list join denies only its items, so it nests in its list term (rule 2) and does not pair. On `/v/` it denies the verb (`verb-and-stance-joins.md#vp-clause-forms`); on `/th/` the stance words right before it, its operand, so it sits in their [stance list](#terms) (`verb-and-stance-joins.md#stance-joins`, `verb-and-stance-joins.md#stance-join-reach`). A standalone `/th/` join (`thul`, `thum`, `thur`) has no stance words right before it and says how to take the whole claim, so it pairs (`verb-and-stance-joins.md#standalone-stance-joins`). A standalone `/th/` join of any other series (`thal`, `thol`, `thual`, `ther`, …) is a `stance` frame under `joinSeries:S:standalone` (`S` its series), whatever its row above says of the series; it leaves the claim untouched, so the program reads it as a standalone note, as it reads `thul`. Under a question a standalone `-r` join of any series (`yel thar …`, `yel thuar …`) is a fill-ask for the grounds (`questions.md#fill-ask`): a blank, with no frame, read as an adverb detail under its series' key before that series' row, since \"Every vowel takes `-r` there\" (`verb-and-stance-joins.md#standalone-stance-joins`). A `zul` fence with no items and a shared kind is `u:kind`. Two `u` lists in one clause: every pairing denied, `neg(T[a][b])` (D9)" },
        { key: "joinSeries:u:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins", inShortReply: "dropped" },
        { key: "joinSeries:ue", reach: "list", anchor: "rank-joins.md#invert-u-stacks", note: "List reach, as `u`; frame by default. Row 2 on each item; nothing for the outside item (D7). With no verb, a fragment" },
      ],
      boundaryColumn: "outerFrames",
      // A frame of a `/th/` word drops from a short reply (read-reply.ts `carries`): the standalone `thul`, and a `u`
      // list on stance words; a `u` list on any other role carries.
      inShortReply: "carried",
    },
  ],
  prose: {
    judged: ["verb-and-stance-joins.md"],
    noise: [
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Nothing is SHARED after a clause (`/x/`) join, since no word could go with a whole clause, and each clause carries its own words.", why: "It restates that no clause-join row admits a shared word; no row field states the general rule." },
      { anchor: "verb-and-stance-joins.md#joins-on-verbs-and-stances", quote: "A stance join denies or weighs the grounds you give for a claim, or, with no grounds before it, says how to take the claim.", why: "It introduces the page; the rows of its H3s state the rules." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "You can read every word in the table below in three parts.", why: "It introduces the table; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "So `val` means the listed acts and no others, `vam` adds *and possibly more*, and `var` stands for an act you aren't naming (`zazozon var` *Azozon does something*).", why: "It gives the readings of the endings on `/v/`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Standalone **`xaol`**, with no clause before it, says the steps can go in any order.", why: "It gives the reading of standalone `xaol`; the clause-join rows are joins.md's (clauses.ts)." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A clause join with no clause before it is standalone, like `zal` *nothing*: `xal` means *nothing happened*, and open `xam` adds *as far as I know*.", why: "It gives the readings of a standalone clause join; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "(cue: same vowels as every other join.)", why: "A memory cue; it states no rule." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "`a`, `e` and `ae` say how many of the listed grounds hold: all of them and no others, one and not both, or at least one.", why: "It groups the vowels' readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "`ua` and `ue` are about the grounds you didn't list, every one of them or any one of them.", why: "It groups the vowels' readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "Closed `thal` says the grounds you list are the only ones:", why: "It gives the reading of `thal`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "Change `thal` to `thel` and only one of the two grounds holds", why: "It gives the reading of `thel`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "with one ground, closed `thal` says the ground you give is the only one", why: "It gives the one-ground reading of `thal`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "English *only because* is the hinge pair `thebem thahum`, which says the walk needs the rain", why: "It points to another form for *only because*; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "When English would say how to take a claim without naming any grounds (*at face value*, *no judgment*, *all things considered*), put a `/th/` join with no stance words before it.", why: "It says when to use the form the `sentence.hCoordPart.standaloneJoin` row cites; the *no* is in the English." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "Each `-m` word is the open version of the `-l` word beside it, and most of them say so with *I think* or *that I know of*", why: "A way to learn the table's readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "As a memory aid for the rows, start from what the vowel does on any join", why: "A memory aid; it states no rule." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "To learn a two-vowel question, pair it with the `-l` word of the same vowel where the two match", why: "A memory aid; it states no rule." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "with no stance word, the sentence leaves your stance unsaid, and the listener may still guess one.", why: "It gives the reading of a clause with no stance word; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "`thul` *no judgment* gives no stance at all, while a *no chance* stance number is a stance that the claim is false.", why: "It contrasts two readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#intermediate-english-to-ageben", quote: "No judgment.*", why: "A practice prompt in English; it states no rule." },
      { anchor: "verb-and-stance-joins.md#intermediate-what-changes", quote: "**`thul`** withholds any stance: no judgment.", why: "A summary of a reading; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#intermediate-what-changes", quote: "**`thol`** says there are no decisive grounds, or ranks an empty list.", why: "A summary of a reading; no form is ruled out." },
    ],
    pending: [
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Any `/y/` word goes before the first clause only, and the later clauses take the same act and leave `/y/` out.", why: "The engine agrees (`yol vehohel xan yol vowurol.` is rejected by the turn rule of speech-moves.md#turn-y), but no row of this family states it." },
    ],
  },
} satisfies GrammarFile;
