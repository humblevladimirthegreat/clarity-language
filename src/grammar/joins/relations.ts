// The rows of join-relations.md: what the engines do today (filled in P3 of the pilot).
//
// Four groups. The two token rows hold the rule of the page: a `/ɡ/` or `/h/` word from the `join_relation` overlay
// rows, its optional `bl-` partner, what the reader writes, where the detail attaches and how the matcher and the
// solver take it. The four placement rows are the phrase join that may fill the one hosted `/b/` slot (any hosting
// `/ɡ/`, `/h/` or `/th/` word uses the same rule, not only a join-relation). The two overlay set rows are the inventory:
// one per letter, giving one row per sense form and letter (`overlay.include.adjective`, as the parser names them), each with its
// member's job. The reservation rows hold the shapes the page reserves with no reading yet.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/relations.ts",
  constructions: [
    // ---- the join-relation word and its partner ----
    {
      id: "token.joinRelationG",
      shape: "word",
      summary: "join-relation on /ɡ/",
      slots: [{ roles: ["adjective"], endings: ["named"], set: "overlay.joinRelation" }],
      partner: { side: "after", need: "optional", adjacent: true, count: 1, slot: { roles: ["extraNoun"] } },
      reads: {
        class: "detail:relation",
        edge: "lexReading:joinRelation",
        job: "fromMember",
        classKey: "lexReading:joinRelation",
        attaches: "noun",
        classNote: "*with*, *without*, *prioritizing* + `/b/`",
        named: false,
      },
      compare: "bySpelling",
      prefer: { realize: "joinRelationWord" },
      solve: { takes: ["lexReading:joinRelation"], rules: [], noRule: true },
      status: "allowed",
      cite: [
        { anchor: "join-relations.md#join-relations", quote: "`gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb" },
        { anchor: "join-relations.md#join-relations", quote: "After a join-relation you can leave the `/b/` word out. The extra thing is then left unstated" },
        { anchor: "join-relations.md#join-relations", quote: "a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)" },
        { anchor: "join-relations.md#join-relations", quote: "join-relation = adjective `g` or adverb `h` + join vowel (same ten as the list verbs) + `-n`" },
        { anchor: "join-relations.md#join-relations", quote: "Any join-relation can stand with no `/b/` word; the extra thing is then left unstated" },
        { anchor: "join-relations.md#join-relations", quote: "here a relation word, no name; associative group → noun `-x` on the `/b/` word" },
        { anchor: "join-relations.md#join-relations", quote: "adjective joins `gal` / `gam` / `gar` close a list and take no `/b/` word" },
      ],
      accept: [
        { text: "zugedal gan bluwedal.", teach: true },
        { text: "zugedal gan.", teach: true },
        "zazozon gan blalazun vowurol.",
        { text: "zuhunam gan blazozonx.", teach: true },
        "zugedal gan blar.",
        "zugedal guan blal.",
        "zugedal gan gelazem bluwedal.",
        "zugedal gan bluwedal guan blumudel.",
        // a second witness for each sense form
        { text: "zobeval gon blurewem.", teach: true },
        { text: "zobeval gaon blurewem.", teach: true },
        { text: "zugedal gun blumudel.", teach: true },
        { text: "zugedal guan blumudel.", teach: true },
        { text: "zugedal guon blugedam.", teach: true },
        { text: "zuhunam gen blazozon.", teach: true },
        { text: "zuhunam gaen blazozon.", teach: true },
        { text: "zedudal goen blogudal.", teach: true },
        { text: "zowulal guen bluwedal.", teach: true },
      ],
      reject: [
        "zugedal gin bluwedal.",
        { text: "zugedal gal bluwedal.", rejection: "blNoHost" },
        { text: "zugedal gam bluwedal.", rejection: "blNoHost" },
        { text: "zugedal gar bluwedal.", rejection: "blNoHost" },
        { text: "zugedal gan bluwedal blugedam.", rejection: "blNoHost" },
      ],
      differ: [
        ["zugedal gan.", "zugedal gan bluwedal."],
        ["zuhunam gan blazozon vowurol.", "zuhunam al zazozon vowurol."],
      ],
    },
    {
      id: "token.joinRelationH",
      shape: "word",
      summary: "join-relation on /h/ or /th/",
      slots: [{ roles: ["adverb"], endings: ["named"], set: "overlay.joinRelation" }],
      partner: { side: "after", need: "optional", adjacent: true, count: 1, slot: { roles: ["extraNoun"] } },
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "lexReading:joinRelation", attaches: "clause", named: false },
      compare: "bySpelling",
      prefer: { preferSlot: "detailsBefore" },
      solve: { takes: ["lexReading:joinRelation"], rules: [], noRule: true },
      status: "allowed",
      cite: [
        { anchor: "join-relations.md#join-relations", quote: "The pair goes wherever an adverb goes, with the `bl-` word right after `han`" },
        { anchor: "join-relations.md#join-relations", quote: "`gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb" },
        { anchor: "join-relations.md#join-relations", quote: "The adverbs work the same way: `zazozon han vowurol.` is Azozon walks with someone or something left unstated" },
        { anchor: "join-relations.md#join-relations", quote: "then right away one `/b/` word (a `bl-` word) naming the extra thing; keep the pair together" },
        { anchor: "join-relations.md#join-relations", quote: "`han` + `/b/` = one adverb (`zazozon han blalazun vowurol.`), placed wherever an adverb goes, the `bl-` word right after `han`" },
      ],
      accept: [
        { text: "zazozon han blalazun vowurol.", teach: true },
        { text: "zazozon han vowurol.", teach: true },
        { text: "zazozon vowurol han blalazun.", teach: true },
        "han blalazun zazozon vowurol.",
        "zazozon vowurol han.",
        "zazozon han blalazun huan blahelan vowurol.",
        "zazozon han bal vowurol.",
        // a second witness for each sense form
        { text: "zazozon hon blabezul vuruyel.", teach: true },
        { text: "zazozon haon blabezul vuruyel.", teach: true },
        { text: "zazozon hun blumudel vuguyol.", teach: true },
        { text: "zazozon huan blumudel vuguyol.", teach: true },
        { text: "zazozon huon blabezul vuruyel.", teach: true },
        { text: "zalazun hen blazozon vuguyol.", teach: true },
        { text: "zazozon haen bluwedal vuguyol.", teach: true },
        { text: "zazozon hoen blalazun vozuyel.", teach: true },
        { text: "zazozon huen blumudel vuguyol.", teach: true },
      ],
      reject: [{ text: "zazozon han vowurol blalazun.", rejection: "blNoHost" }],
      same: [
        ["zazozon vowurol han blalazun.", "zazozon han blalazun vowurol."],
        ["han blalazun zazozon vowurol.", "zazozon han blalazun vowurol."],
      ],
      differ: [
        ["zazozon han vowurol.", "zazozon han blalazun vowurol."],
        ["zazozon hanem blalazun vuguyol.", "zazozon hen blalazun vuguyol."],
        ["zazozon hewem blalazun vozuyel.", "zazozon hoen blalazun vozuyel."],
      ],
    },

    // ---- a phrase join filling the hosted /b/ slot ----
    {
      id: "sentence.hUnitRule.boundJoinTail",
      idKey: "slot:boundJoin",
      shape: "placement",
      summary: "hosted /b/ slot filled by a join",
      taughtAt: "join-relations.md#join-relations",
      at: ["hosted"],
      slots: [{ roles: ["adverb", "stance"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 },
          { name: "first", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "members", slot: { roles: ["extraNoun"] }, min: 0 },
          { name: "join", slot: { roles: ["extraNoun"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      status: "allowed",
      cite: [{ anchor: "locative-relations.md#locative-relations", quote: "Everything in `bl-` after the relation word counts as one landmark" }, { anchor: "join-relations.md#join-relations", quote: "Several members → a phrase join inside the `/b/` phrase (`zazozon han blalazun blahelan bal vowurol`)" }, { anchor: "locative-relations.md#locative-relations", quote: "`hedam` / `gedam` between: both landmarks as one join, each item in `bl-`, join word bare or `bl-`" }, { anchor: "locative-relations.md#locative-relations", quote: "Everything in `bl-` after the relation word = one landmark; a join or plural fills it whole, no relation word per landmark" }, { anchor: "join-relations.md#join-relations", quote: "For several members, put a [phrase join](/joins) inside the `/b/` phrase: the members, then one join word after the last of them" }],
      accept: [
        { text: "zazozon han blalazun blahelan bal vowurol.", teach: true },
        "zazozon hewem blalazun blahelan bal vozuyel.",
        "zazozon thahum blalazun blahelan bal vowurol.",
        { text: "zalazun vehohel hedam bledavol blezahol bal.", teach: true },
      ],
      reject: [
        { text: "zazozon han blalazun blahelan vowurol.", rejection: "blNoHost" },
        { text: "zazozon han blalazun bahelan bal vowurol.", rejection: "blListItem" },
      ],
    },
    {
      id: "sentence.gPackage.boundJoinTail",
      idKey: "slot:boundJoin",
      shape: "placement",
      summary: "hosted /b/ slot on /ɡ/ filled by a join",
      taughtAt: "join-relations.md#join-relations",
      at: ["hosted"],
      slots: [{ roles: ["adjective"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { roles: ["adjective"] }, min: 1, max: 1 },
          { name: "first", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "members", slot: { roles: ["extraNoun"] }, min: 0 },
          { name: "join", slot: { roles: ["extraNoun"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      status: "allowed",
      cite: { anchor: "locative-relations.md#locative-relations", quote: "Everything in `bl-` after the relation word counts as one landmark" },
      accept: ["zugedal gan bluwedal blugedam bal.", "zodozel gewem blalazun blahelan bal.", { text: "zazozon gedam bledavol blezahol bal vehohel.", teach: true }],
      reject: [
        { text: "zugedal gan bluwedal blugedam.", rejection: "blNoHost" },
        { text: "zugedal gan bluwedal blugedam bal blumudel.", rejection: "blNoHost" },
      ],
    },
    {
      id: "sentence.boundJoinTail.B",
      idKey: "slot:boundJoin",
      shape: "placement",
      summary: "later member of a hosted /b/ join",
      taughtAt: "join-relations.md#join-relations",
      at: ["hosted"],
      placement: { scope: "list", positions: [{ name: "members", slot: { roles: ["extraNoun"] }, min: 0 }] },
      status: "allowed",
      cite: [{ anchor: "locative-relations.md#locative-relations", quote: "each item takes `bl-`" }, { anchor: "locative-relations.md#locative-relations", quote: "both landmarks as one join, each item in `bl-`" }],
      accept: ["zugedal gan bluwedal blugedam bal.", "zugedal gan bluwedal blugedam blumudel bal.", { text: "zalazun vehohel hedam bledavol blezahol bal.", teach: true }],
      reject: [{ text: "zazozon han blalazun bahelan bal vowurol.", rejection: "blListItem" }],
    },
    {
      id: "sentence.boundJoinTail.JoinB",
      idKey: "slot:boundJoin",
      shape: "placement",
      summary: "join word closing a hosted /b/ slot",
      taughtAt: "join-relations.md#join-relations",
      at: ["hosted"],
      placement: { scope: "list", positions: [{ name: "join", slot: { roles: ["extraNoun"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      status: "allowed",
      cite: { anchor: "locative-relations.md#locative-relations", quote: "the join word needs none (`bl-` on it is also correct)" },
      accept: ["zugedal gan bluwedal bal.", "zugedal gan bluwedal blugedam bam.", "zazozon han blalazun blahelan bar vowurol.", { text: "zalazun vehohel hedam bledavol blezahol bal.", teach: true }],
      reject: [
        { text: "zugedal gan bluwedal blugedam.", rejection: "blNoHost" },
        { text: "zugedal gan bluwedal blugedam bal blumudel.", rejection: "blNoHost" },
      ],
    },

    // ---- the inventory: one row per sense form and letter (`lexicon-overlays.csv`, kind `join_relation`) ----
    // Each set row gives ten member rows `overlay.<member>.<letter>`, each with its member's job. Each member against a
    // other is on the set row; a second witness for each is on the token rows above.
    {
      id: "overlay.joinRelation.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.joinRelation" }],
      eachMember: true,
      memberId: "overlay.{member}.adjective",
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "overlay:join_relation:adjective", attaches: "noun", named: false },
      status: "allowed",
      cite: [{ anchor: "join-relations.md#join-relations", quote: "The ten vowels are the ones the list verbs have, and each gives one adjective and one adverb" }, { anchor: "join-relations.md#join-relations", quote: "Ten pairs: `gan` / `han` including, with; `gen` / `hen` exclusive for; `gaen` / `haen` open to, among options; `gun` / `hun` against, refusing; `guan` / `huan` without; `guen` / `huen` anything but; `gon` / `hon` prioritizing; `gaon` / `haon` starting with; `goen` / `hoen` on a par with, tying; `guon` / `huon` deprioritizing." }, { anchor: "join-relations.md#join-relations", quote: "Close pairs: `zugedal gun blumudel` / `zugedal guan blumudel`; `zugedal guan bluwedal` / `zugedal guen bluwedal`; `zuhunam gen blazozon` / `zuhunam gaen blazozon`; `zobeval gon blurewem` / `zobeval gaon blurewem`." }],
      accept: ["zugedal g{member} bluwedal.", { text: "zugedal gan bluwedal", teach: true }],
      reject: [],
      // each member against every other
      differ: [["zugedal g{member} bluwedal.", "zugedal g{other} bluwedal."]],
    },
    {
      id: "overlay.joinRelation.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.joinRelation" }],
      eachMember: true,
      memberId: "overlay.{member}.adverb",
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "overlay:join_relation:adverb", attaches: "clause", named: false },
      status: "allowed",
      cite: [{ anchor: "join-relations.md#join-relations", quote: "The ten vowels are the ones the list verbs have, and each gives one adjective and one adverb" }, { anchor: "join-relations.md#join-relations", quote: "Ten pairs: `gan` / `han` including, with; `gen` / `hen` exclusive for; `gaen` / `haen` open to, among options; `gun` / `hun` against, refusing; `guan` / `huan` without; `guen` / `huen` anything but; `gon` / `hon` prioritizing; `gaon` / `haon` starting with; `goen` / `hoen` on a par with, tying; `guon` / `huon` deprioritizing." }],
      accept: ["zazozon h{member} blalazun vowurol.", { text: "zazozon han blalazun vowurol.", teach: true }],
      reject: [],
      // each member against every other
      differ: [["zazozon h{member} blalazun vowurol.", "zazozon h{other} blalazun vowurol."]],
    },

    // ---- reservations: shapes with no reading yet ----
    {
      // The page's Restrictors section, with the `/h/` twin here; it moves with that section if restrictors gets a file.
      id: "reserved.wJoinRelation",
      shape: "word",
      rejection: "wJoinRelation",
      // A join-relation's form on `/w/`: one of the ten list-verb vowels, then `-n` (`wan`).
      slots: [{ roles: ["nextDescriber"], set: "parser.JOIN_SERIES", endings: ["named"] }],
      slotsList: "rejected",
      status: "open",
      note: "`/w/` is never a phrase-list item, so there is no package to name.",
      advice: "A join-relation goes on `/ɡ/` or `/h/` (`zugedal gan bluwedal.`, `zazozon han blalazun vowurol.`).",
      message: "a join-relation (a list-verb vowel + -n) is an adjective on /ɡ/ or an adverb on /h/; /w/ has none",
      messageAt: "join-relations.md#join-relations",
      accept: [],
      reject: ["zazozon wan vowurol.", "zugedal wan."],
    },
  ],
  prose: {
    judged: ["join-relations.md"],
    noise: [
      { anchor: "join-relations.md#join-relations", quote: "After `hewem` the `bl-` word only names what the act is compared to", why: "a reading claim about `hewem`, a relation of another page; no form is ruled out" },
    ],
    pending: [],
  },
  summaries: {
    judged: ["join-relations.md"],
    noise: [
      { anchor: "join-relations.md#join-relations", quote: "The pair is optional: unsure which of the ten fits → leave it out.", why: "Usage advice to leave the pair out when unsure; it rules out no form." },
    ],
    pending: [],
  },
} satisfies GrammarFile;
