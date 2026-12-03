// The rows of join-relations.md: what the engines do today (filled in P3 of the pilot).
//
// Four groups. The two token rows hold the rule of the page: a `/ɡ/` or `/h/` word from the `join_relation` overlay
// rows, its optional `bl-` partner, what the reader writes, where the detail attaches and how the matcher and the
// solver take it. The four placement rows are the phrase join that may fill the one hosted `/b/` slot (any hosting
// `/ɡ/`, `/h/` or `/th/` word uses the same rule, not only a join-relation). The two overlay set rows are the inventory:
// one per letter, giving one row per sense form and letter (`overlay.an.g`, as the parser names them), each with its
// member's job. The reservation rows hold the shapes the page reserves with no reading yet.
import type { GrammarFile } from "./types.js";

export const grammar = {
  page: "join-relations.md",
  file: "src/grammar/join-relations.ts",
  constructions: [
    // ---- the join-relation word and its partner ----
    {
      id: "token.joinRelationG",
      shape: "word",
      slots: [{ letters: ["g"], endings: ["n"], set: "overlay.joinRelation" }],
      partner: { side: "after", need: "optional", adjacent: true, count: 1, slot: { letters: ["b"] } },
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "lexReading:joinRelation", attaches: "noun" },
      compare: "bySpelling",
      solve: { takes: ["lexReading:joinRelation"], rules: [], noRule: true },
      status: "allowed",
      cite: [
        { anchor: "join-relations.md#join-relations", quote: "`gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb" },
        { anchor: "join-relations.md#join-relations", quote: "After a join-relation you can leave the `/b/` word out. The extra thing is then left unstated" },
      ],
      accept: [
        "zugedal gan bluwedal.",
        "zugedal gan.",
        "zazozon gan blalazun vowurol.",
        "zuhunam gan blazozonx.",
        "zugedal gan blar.",
        "zugedal guan blal.",
        "zugedal gan gelazem bluwedal.",
        "zugedal gan bluwedal guan blumudel.",
        // a second witness for each sense form
        "zobeval gon blurewem.",
        "zobeval gaon blurewem.",
        "zugedal gun blumudel.",
        "zugedal guan blumudel.",
        "zugedal guon blugedam.",
        "zuhunam gen blazozon.",
        "zuhunam gaen blazozon.",
        "zedudal goen blogudal.",
        "zowulal guen bluwedal.",
      ],
      reject: [
        "zugedal gin bluwedal.",
        { text: "zugedal gal bluwedal.", rejection: "blNoHost" },
        { text: "zugedal gam bluwedal.", rejection: "blNoHost" },
        { text: "zugedal gar bluwedal.", rejection: "blNoHost" },
        { text: "zugedal gan bluwedal blugedam.", rejection: "blNoHost" },
      ],
      differ: [
        ["zugedal gun blumudel.", "zugedal guan blumudel."],
        ["zugedal guan bluwedal.", "zugedal guen bluwedal."],
        ["zuhunam gen blazozon.", "zuhunam gaen blazozon."],
        ["zobeval gon blurewem.", "zobeval gaon blurewem."],
        ["zugedal gan.", "zugedal gan bluwedal."],
        ["zuhunam gan blazozon vowurol.", "zuhunam al zazozon vowurol."],
        // each sense form against a near neighbor
        ["zugedal gan bluwedal.", "zugedal gon bluwedal."],
        ["zugedal gon bluwedal.", "zugedal gaon bluwedal."],
        ["zugedal gaon bluwedal.", "zugedal gun bluwedal."],
        ["zugedal gun bluwedal.", "zugedal guan bluwedal."],
        ["zugedal guan bluwedal.", "zugedal guon bluwedal."],
        ["zugedal guon bluwedal.", "zugedal gen bluwedal."],
        ["zugedal gen bluwedal.", "zugedal gaen bluwedal."],
        ["zugedal gaen bluwedal.", "zugedal goen bluwedal."],
        ["zugedal goen bluwedal.", "zugedal guen bluwedal."],
        ["zugedal guen bluwedal.", "zugedal gan bluwedal."],
      ],
    },
    {
      id: "token.joinRelationH",
      shape: "word",
      slots: [{ letters: ["h"], endings: ["n"], set: "overlay.joinRelation" }],
      partner: { side: "after", need: "optional", adjacent: true, count: 1, slot: { letters: ["b"] } },
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "lexReading:joinRelation", attaches: "clause" },
      compare: "bySpelling",
      prefer: { preferSlot: "beforeVerb" },
      solve: { takes: ["lexReading:joinRelation"], rules: [], noRule: true },
      status: "allowed",
      cite: [
        { anchor: "join-relations.md#join-relations", quote: "The pair goes wherever an adverb goes, with the `bl-` word right after `han`" },
        { anchor: "join-relations.md#join-relations", quote: "`gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb" },
        { anchor: "join-relations.md#join-relations", quote: "The adverbs work the same way: `zazozon han vowurol.` is Azozon walks with someone or something left unstated" },
      ],
      accept: [
        "zazozon han blalazun vowurol.",
        "zazozon han vowurol.",
        "zazozon vowurol han blalazun.",
        "han blalazun zazozon vowurol.",
        "zazozon vowurol han.",
        "zazozon han blalazun huan blahelan vowurol.",
        "zazozon han bal vowurol.",
        // a second witness for each sense form
        "zazozon hon blabezul vuruyel.",
        "zazozon haon blabezul vuruyel.",
        "zazozon hun blumudel vuguyol.",
        "zazozon huan blumudel vuguyol.",
        "zazozon huon blabezul vuruyel.",
        "zalazun hen blazozon vuguyol.",
        "zazozon haen bluwedal vuguyol.",
        "zazozon hoen blalazun vozuyel.",
        "zazozon huen blumudel vuguyol.",
      ],
      reject: [{ text: "zazozon han vowurol blalazun.", rejection: "blNoHost" }],
      same: [
        ["zazozon vowurol han blalazun.", "zazozon han blalazun vowurol."],
        ["han blalazun zazozon vowurol.", "zazozon han blalazun vowurol."],
      ],
      differ: [
        ["zazozon han blalazun vowurol.", "zazozon huan blalazun vowurol."],
        ["zazozon han vowurol.", "zazozon han blalazun vowurol."],
        ["zazozon hanem blalazun vuguyol.", "zazozon hen blalazun vuguyol."],
        ["zazozon hewem blalazun vozuyel.", "zazozon hoen blalazun vozuyel."],
        // each sense form against a near neighbor
        ["zazozon han blalazun vowurol.", "zazozon hon blalazun vowurol."],
        ["zazozon hon blalazun vowurol.", "zazozon haon blalazun vowurol."],
        ["zazozon haon blalazun vowurol.", "zazozon hun blalazun vowurol."],
        ["zazozon hun blalazun vowurol.", "zazozon huan blalazun vowurol."],
        ["zazozon huan blalazun vowurol.", "zazozon huon blalazun vowurol."],
        ["zazozon huon blalazun vowurol.", "zazozon hen blalazun vowurol."],
        ["zazozon hen blalazun vowurol.", "zazozon haen blalazun vowurol."],
        ["zazozon haen blalazun vowurol.", "zazozon hoen blalazun vowurol."],
        ["zazozon hoen blalazun vowurol.", "zazozon huen blalazun vowurol."],
        ["zazozon huen blalazun vowurol.", "zazozon han blalazun vowurol."],
      ],
    },

    // ---- a phrase join filling the hosted /b/ slot ----
    {
      id: "sentence.hUnitRule.boundJoinTail",
      shape: "placement",
      slots: [{ letters: ["h", "th"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { letters: ["h", "th"] }, min: 1, max: 1 },
          { name: "first", slot: { letters: ["b"] }, min: 1, max: 1 },
          { name: "members", slot: { letters: ["b"] }, min: 0 },
          { name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      status: "allowed",
      cite: { anchor: "join-relations.md#join-relations", quote: "For several members, put a [phrase join](/joins) inside the `/b/` phrase: the members, then one join word after the last of them" },
      accept: [
        "zazozon han blalazun blahelan bal vowurol.",
        "zazozon hewem blalazun blahelan bal vozuyel.",
        "zazozon thahum blalazun blahelan bal vowurol.",
      ],
      reject: [
        { text: "zazozon han blalazun blahelan vowurol.", rejection: "blNoHost" },
        { text: "zazozon han blalazun bahelan bal vowurol.", rejection: "blListItem" },
      ],
    },
    {
      id: "sentence.gPackage.boundJoinTail",
      shape: "placement",
      slots: [{ letters: ["g"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { letters: ["g"] }, min: 1, max: 1 },
          { name: "first", slot: { letters: ["b"] }, min: 1, max: 1 },
          { name: "members", slot: { letters: ["b"] }, min: 0 },
          { name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      status: "allowed",
      cite: { anchor: "join-relations.md#join-relations", quote: "For several members, put a [phrase join](/joins) inside the `/b/` phrase: the members, then one join word after the last of them" },
      accept: ["zugedal gan bluwedal blugedam bal.", "zodozel gewem blalazun blahelan bal."],
      reject: [
        { text: "zugedal gan bluwedal blugedam.", rejection: "blNoHost" },
        { text: "zugedal gan bluwedal blugedam bal blumudel.", rejection: "blNoHost" },
      ],
    },
    {
      id: "sentence.boundJoinTail.B",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "members", slot: { letters: ["b"] }, min: 0 }] },
      status: "allowed",
      cite: { anchor: "join-relations.md#join-relations", quote: "the members, then one join word after the last of them" },
      accept: ["zugedal gan bluwedal blugedam bal.", "zugedal gan bluwedal blugedam blumudel bal."],
      reject: [{ text: "zazozon han blalazun bahelan bal vowurol.", rejection: "blListItem" }],
    },
    {
      id: "sentence.boundJoinTail.JoinB",
      shape: "placement",
      placement: { scope: "list", positions: [{ name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      status: "allowed",
      cite: { anchor: "join-relations.md#join-relations", quote: "then one join word after the last of them" },
      accept: ["zugedal gan bluwedal bal.", "zugedal gan bluwedal blugedam bam.", "zazozon han blalazun blahelan bar vowurol."],
      reject: [
        { text: "zugedal gan bluwedal blugedam.", rejection: "blNoHost" },
        { text: "zugedal gan bluwedal blugedam bal blumudel.", rejection: "blNoHost" },
      ],
    },

    // ---- the inventory: one row per sense form and letter (`lexicon-overlays.csv`, kind `join_relation`) ----
    // Each set row gives ten member rows `overlay.<member>.<letter>`, each with its member's job. Each member against a
    // near neighbor, and a second witness for each, are on the token rows above.
    {
      id: "overlay.joinRelation.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.joinRelation" }],
      eachMember: true,
      memberId: "overlay.{member}.g",
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "overlay:join_relation:g", attaches: "noun" },
      status: "allowed",
      cite: { anchor: "join-relations.md#join-relations", quote: "The ten vowels are the ones the list verbs have, and each gives one adjective and one adverb" },
      accept: ["zugedal g{member} bluwedal."],
      reject: [],
    },
    {
      id: "overlay.joinRelation.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.joinRelation" }],
      eachMember: true,
      memberId: "overlay.{member}.h",
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "overlay:join_relation:h", attaches: "clause" },
      status: "allowed",
      cite: { anchor: "join-relations.md#join-relations", quote: "The ten vowels are the ones the list verbs have, and each gives one adjective and one adverb" },
      accept: ["zazozon h{member} blalazun vowurol."],
      reject: [],
    },

    // ---- reservations: shapes with no reading yet ----
    {
      // The page's Restrictors section, with the `/h/` twin here; it moves with that section if restrictors gets a file.
      id: "reserved.wJoinRelation",
      shape: "word",
      slots: [{ letters: ["w"], endings: ["n"] }],
      status: "open",
      note: "`/w/` is never a phrase-list item, so there is no package to name.",
      noWord: true,
      accept: [],
      reject: ["zazozon wan vowurol.", "zugedal wan."],
    },
  ],
} satisfies GrammarFile;
