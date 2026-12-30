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
      truth: [
        { says: "{A} gan {P}.", truth: { all: [{ does: "P", who: "A" }, { fact: "including", who: "A" }] }, cite: { anchor: "join-relations.md#join-relations", quote: "After a join-relation you can leave the `/b/` word out. The extra thing is then left unstated:" } },
      ],
      status: "allowed",
      cite: [
        { anchor: "join-relations.md#join-relations", quote: "Keep the pair together: `gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb." },
        { anchor: "join-relations.md#join-relations", quote: "After a join-relation you can leave the `/b/` word out. The extra thing is then left unstated:" },
        { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." },
      ],
      agentText: [
        { anchor: "join-relations.md#join-relations", says: "join-relation = adjective `g`{data-form=form.roleLetter.adjective} or adverb `h`{data-form=form.roleLetter.adverb} + join vowel (same ten as the list verbs) + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, then right away one `/b/` word (a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word) naming the extra thing; keep the pair together.", name: "join-relation-adjective" },
        { anchor: "join-relations.md#join-relations", says: "Any join-relation can stand with no `/b/` word; the extra thing is then left unstated (`zugedal gan`; `zazozon han vowurol.`).", name: "any-join-relation" },
        { anchor: "join-relations.md#join-relations", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = one fixed unit of the join (joins#join-endings), here a relation word, no name; associative group → noun `-x`{data-form=form.pluralMark.plural} on the `/b/` word.", name: "one-fixed-unit" },
        { anchor: "join-relations.md#join-relations", says: "Near misses: a tool = hook `aol` + `/b/` (`zazozon vuruyel aol blohowel.`), not `han`; *on behalf of* = proxy `hanem`, not `hen`; *against* a party = hook `uol`, not `hun`; adjective joins `gal` / `gam` / `gar` close a list and take no `/b/` word; *including* as an afterthought = hook `al` between same-role phrases (`zuhunam al zazozon`); *like* = `gewem` / `hewem`, not `goen` / `hoen`.", name: "near-misses-tool" },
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
      truth: [
        { says: "{A} {P} han.", truth: { event: [{ does: "P", who: "A" }, { fact: "with", claim: { does: "P", who: "A" } }] }, cite: { anchor: "join-relations.md#join-relations", quote: "The adverbs work the same way: `zazozon han vowurol.` is *Azozon walks with someone or something left unstated*." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "join-relations.md#join-relations", quote: "The pair goes wherever an adverb goes, with the `bl-` word right after `han`: `zazozon vowurol han blalazun.` says the same as `zazozon han blalazun vowurol.`" },
        { anchor: "join-relations.md#join-relations", quote: "Keep the pair together: `gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb." },
        { anchor: "join-relations.md#join-relations", quote: "The adverbs work the same way: `zazozon han vowurol.` is *Azozon walks with someone or something left unstated*." },
      ],
      agentText: [
        { anchor: "join-relations.md#join-relations", saidBy: "token.joinRelationG#join-relation-adjective" },
        { anchor: "join-relations.md#join-relations", says: "`gan` + `/b/` describes a noun (`zugedal gan bluwedal.`); `han` + `/b/` = one adverb (`zazozon han blalazun vowurol.`), placed wherever an adverb goes, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `han` (`zazozon vowurol han blalazun.` = the same)." },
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
      cite: [{ anchor: "locative-relations.md#locative-relations", quote: "Everything in `bl-` after the relation word counts as one landmark." }, { anchor: "join-relations.md#join-relations", quote: "For several members, put a [phrase join](/joins) inside the `/b/` phrase: the members, then one join word after the last of them (`gan bluwedal blugedam bal`; `zazozon han blalazun blahelan bal vowurol`, *Azozon walks with Alazun and Ahelan*)." }],
      agentText: [
        { anchor: "join-relations.md#join-relations", says: "Several members → a phrase join inside the `/b/` phrase (`zazozon han blalazun blahelan bal vowurol`), read as in a role (`zazozon han blalazun blual vowurol` = with everyone but Alazun); unnamed member or none → a standalone `/b/` join as the only `/b/` word (`gan blar` including something, `guan blal` excluding nothing)." },
        { anchor: "locative-relations.md#locative-relations", says: "`hedam` / `gedam` between: both landmarks as one join, each item in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, join word bare or `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (`zalazun vehohel hedam bledavol blezahol bal.`, `zazozon gedam bledavol blezahol bal vehohel.`); not the hook `uol`, which is a range with both ends out between two same-role phrases and *against* before a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word.", name: "between-both-landmarks" },
        { anchor: "locative-relations.md#locative-relations", says: "Everything in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after the relation word = one landmark; a join or plural fills it whole, no relation word per landmark; a join with no items before it takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} itself (`hewem blar`, `hewem blal`).", name: "everything-in-after" },
      ],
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
      id: "sentence.adjectivePackage.boundJoinTail",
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
      cite: { anchor: "locative-relations.md#locative-relations", quote: "Everything in `bl-` after the relation word counts as one landmark." },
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
      cite: [{ anchor: "locative-relations.md#locative-relations", quote: "A join (`bal`) or a [plural](/plurality) fills that landmark whole: each item takes `bl-`, the join word needs none (`bl-` on it is also correct), and the landmarks do not each need their own relation word." }],
      agentText: [
        { anchor: "locative-relations.md#locative-relations", saidBy: "sentence.hUnitRule.boundJoinTail#between-both-landmarks" },
      ],
      accept: ["zugedal gan bluwedal blugedam bal.", "zugedal gan bluwedal blugedam blumudel bal.", { text: "zalazun vehohel hedam bledavol blezahol bal.", teach: true }],
      reject: [{ text: "zazozon han blalazun bahelan bal vowurol.", rejection: "blListItem" }],
    },
    {
      // Between an ordinary root that names a tie (`gegunum`) and one that names a property (`gelazem`) nothing shows, so
      // the count of `bl-` words up to the join decides (`joinClosesAhead`, src/parse/mark-context.ts).
      id: "sentence.boundJoinTail.adjectivePackage",
      shape: "placement",
      summary: "adjective on an item of a hosted /b/ join",
      at: ["hosted"],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
        ],
      },
      reads: { class: "detail:adjective", classKey: "slot:adj", classAnchor: "clause.md#adjectives-ɡ" },
      status: "allowed",
      cite: [
        { anchor: "locative-relations.md#locative-relations", quote: "An adjective in the list goes right after the landmark it describes, as in [any list](/joins#right-close), and the `bl-` word after it is the list's next item:" },
        { anchor: "locative-relations.md#locative-relations", quote: "On the first item, an adjective with two or more `bl-` words still to come takes them as a list of its own:" },
      ],
      agentText: [
        { anchor: "locative-relations.md#locative-relations", says: "Adjective in the list = right after its landmark, and the next `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the list's next item, never the adjective's own (`hedam bledavol gelazem blezahol bal`; same in a hook's landmark list). Two exceptions host the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} words after them: a relation word or number on `/ɡ/` (`gewem`; after a later item it leaves the list no join, so it is refused), and any `/ɡ/` on the first item with two or more `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} words up to the join (`hewem blodozel gegunum blazozon blahelan bal` = like the dog Azozon and Ahelan own).", name: "adjective-in-list" },
      ],
      accept: [
        { text: "zalazun vehohel hedam bledavol gelazem blezahol bal.", teach: true },
        "zalazun hedam bledavol blezahol gelazem bal vehohel.",
        "zazozon vowurol al blodozel gelazem blogozel bal.",
        "zazozon hewem blodozel gelazem blogozel gonumul blazozon bal vowurol.",
        { text: "zazozon vowurol hewem blodozel gegunum blazozon blahelan bal.", teach: true },
      ],
      reject: [{ text: "zalazun hedam bledavol blezahol gewem blazozon bal vehohel.", rejection: "hostedItemRelation" }],
      differ: [["zazozon hewem blodozel gelazem blogozel bal vowurol.", "zazozon hewem blodozel blogozel gelazem bal vowurol."]],
    },
    // A plain `/b/` tag on an item (`HostedTag`, src/parse/mark-context.ts); a `bl-` tag is an item (`isBlTagAt`). One after the
    // list's join is the group's (`sentence.npCoordPart.groupTag`), and one on a lone landmark is `sentence.npPackage.tag`.
    {
      id: "sentence.boundJoinTail.tag",
      shape: "placement",
      summary: "tag naming an item of a hosted /b/ join",
      at: ["hosted"],
      placement: {
        scope: "list",
        positions: [
          { name: "item", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "tag", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "link", classKey: "slot:tag", classAnchor: "tag-pronouns.md#naming-with-a-tag" },
      status: "allowed",
      cite: [
        { anchor: "locative-relations.md#locative-relations", quote: "A [tag](/tag-pronouns#naming-with-a-tag) without `bl-` names the landmark before it, after that landmark's adjectives:" },
        { anchor: "locative-relations.md#locative-relations", quote: "A tag in `bl-` is a landmark of its own, so it can stand anywhere in the list: `hedam blezahol blwol bal` is *between a station and O*." },
        { anchor: "locative-relations.md#locative-relations", quote: "After the list's join word, a tag without `bl-` names the landmarks as one group: `hedam bledavol blezahol bal bwal` is *between a train and a station, call them A*." },
      ],
      agentText: [
        { anchor: "locative-relations.md#locative-relations", says: "Tag in the list: no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} → names the landmark before it, past its adjectives (`hedam blezahol gelazem bwal blezahol bwol bal`), and after the list's join the group (`hedam bledavol blezahol bal bwal`); in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} → a landmark of its own, anywhere in the list (`hedam blezahol blwol bal` = between a station and O).", name: "tag-in-list" },
      ],
      accept: [
        { text: "zalazun vehohel hedam blezahol gelazem bwal blezahol bwol bal.", teach: true },
        "zalazun vehohel hedam blezahol blwol bal.",
        { text: "hedam blezahol blwol bal", teach: true },
        "zohel gedam blwol blwel bal.",
        "zohel gedam blurahal bwol blurahal bwel bal.",
        "zazozon vowurol al blurahal bwol blurahal bwel bal.",
        { text: "hedam bledavol blezahol bal bwal", teach: true },
      ],
      reject: [
        { text: "zohel gedam blurahal bwolx blurahal bwel bal.", rejection: "tagPlural" },
        { text: "zohel gedam blwol bwel blurahal bal.", rejection: "tagPronoun" },
      ],
      differ: [["zalazun vehohel hedam blezahol bwol bal.", "zalazun vehohel hedam blezahol blwol bal."]],
    },
    {
      // A `/ɡ/` word on a later item whose form names a relation or a role, or that is a number (`isItemAdj`,
      // src/parse/mark-context.ts): it takes the `bl-` words after it, and the list has no join left (`hostedListSlip`).
      id: "hostedItemRelation",
      shape: "predicate",
      rejection: "hostedItemRelation",
      slots: [{ roles: ["adjective"] }],
      predicate: "enforceLocks",
      status: "allowed",
      message: "in a hosted list only an ordinary adjective describes a later item (`hedam bledavol blezahol gelazem bal`): a relation word, a role word or a number on /ɡ/ takes the `bl-` words after it, and the list is left with no join; describe that item in a sentence of its own",
      cite: { anchor: "locative-relations.md#locative-relations", quote: "Only an adjective such as `gelazem` goes on a later landmark. A relation word on `/ɡ/`, such as `gewem`, or a number takes the `bl-` words after it, so describe that landmark in a sentence of its own." },
      agentText: [{ anchor: "locative-relations.md#locative-relations", saidBy: "sentence.boundJoinTail.adjectivePackage#adjective-in-list" }],
      accept: [{ text: "zalazun vehohel hedam bledavol gelazem blezahol bal.", teach: true }],
      reject: ["zohel gedam bluzahal blurahal gwezeduyol bal.", "zohel gedam bluzahal blurahal gwezeduyol blalazun bal.", "zohel gedam bluzahal blurahal grubal bal.", "zazozon vowurol al blahelan blogozel gwezeduyol bal."],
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
      cite: { anchor: "locative-relations.md#locative-relations", quote: "A join (`bal`) or a [plural](/plurality) fills that landmark whole: each item takes `bl-`, the join word needs none (`bl-` on it is also correct), and the landmarks do not each need their own relation word." },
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
      cite: [{ anchor: "join-relations.md#join-relations", quote: "The ten vowels are the ones the list verbs have, and each gives one adjective and one adverb:" }],
      agentText: [
        { anchor: "join-relations.md#join-relations", says: "Ten pairs: `gan` / `han` including, with; `gen` / `hen` exclusive for; `gaen` / `haen` open to, among options; `gun` / `hun` against, refusing; `guan` / `huan` without; `guen` / `huen` anything but; `gon` / `hon` prioritizing; `gaon` / `haon` starting with; `goen` / `hoen` on a par with, tying; `guon` / `huon` deprioritizing.", name: "ten-pairs-including" },
        { anchor: "join-relations.md#join-relations", says: "Close pairs: `zugedal gun blumudel` / `zugedal guan blumudel`; `zugedal guan bluwedal` / `zugedal guen bluwedal`; `zuhunam gen blazozon` / `zuhunam gaen blazozon`; `zobeval gon blurewem` / `zobeval gaon blurewem`.", name: "close-pairs" },
      ],
      accept: ["zugedal g{member} bluwedal.", { text: "zugedal gan bluwedal", teach: true }],
      reject: [],
      // each member against every other
      differ: [["zugedal g{member} bluwedal.", "zugedal g{other} bluwedal."]],
      choose: [
        { anchor: "join-relations.md#join-relations", picks: [{ form: "the pair", when: "one of the ten fits" }], unsure: "leave the pair out" },
      ],
    },
    {
      id: "overlay.joinRelation.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.joinRelation" }],
      hosted: ["partner"],
      eachMember: true,
      memberId: "overlay.{member}.adverb",
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", classKey: "overlay:join_relation:adverb", attaches: "clause", named: false },
      status: "allowed",
      cite: [{ anchor: "join-relations.md#join-relations", quote: "The ten vowels are the ones the list verbs have, and each gives one adjective and one adverb:" }],
      agentText: [
        { anchor: "join-relations.md#join-relations", saidBy: "overlay.joinRelation.adjective#ten-pairs-including" },
      ],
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
      { anchor: "join-relations.md#join-relations", quote: "After `hewem` the `bl-` word only names what the act is compared to: `zazozon hewem blalazun vozuyel` is *Azozon sings like Alazun*, and the last row of the table has the same sentence with `hoen`.", why: "a reading claim about `hewem`, a relation of another page; no form is ruled out" },
    ],
    pending: [],
  },
  claimedPages: ["join-relations.md"],
  claims: [
    { cite: { anchor: "join-relations.md#join-relations", quote: "The adverbs work the same way: `zazozon han vowurol.` is *Azozon walks with someone or something left unstated*." }, works: "zazozon … vowurol.", fill: [{ group: "joinRelation", as: "adverb" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "The adverbs work the same way: `zazozon han vowurol.` is *Azozon walks with someone or something left unstated*." }, given: "zazozon han … vowurol.", follows: "zazozon han vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, works: "zugedal … blar.", fill: [{ group: "joinRelation", as: "adjective" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, works: "zugedal … blal.", fill: [{ group: "joinRelation", as: "adjective" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, works: "zazozon … blar vowurol.", fill: [{ group: "joinRelation", as: "adverb" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, works: "zazozon … blal vowurol.", fill: [{ group: "joinRelation", as: "adverb" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, works: "zugedal gan ….", fill: [{ group: "joinWord", as: "hosted" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, works: "zazozon han … vowurol.", fill: [{ group: "joinWord", as: "hosted" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, refused: "zugedal gan … bluwedal.", by: "blNoHost", fill: [{ group: "joinWord", as: "hosted" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, refused: "zazozon han … blalazun vowurol.", by: "blNoHost", fill: [{ group: "joinWord", as: "hosted" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, given: "zugedal gan ….", follows: "zugedal gan blar.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, given: "zazozon han … vowurol.", follows: "zazozon han blar vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "join-relations.md#join-relations", quote: "For an unnamed member or none at all, use a [standalone](/joins#standalone-phrase) `/b/` join, a join with no items before it, as the only `/b/` word (`gan blar` is *including something*, and `guan blal` is *excluding nothing*)." }, untestable: "That `guan blal` leaves nothing out: the solver doesn't yet read `blal` after a join-relation, so it can't say no to *a cupcake without peanuts* (`zugedal guan bluwedal.`)." },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "join-relations.md#join-relations", order: ["token.joinRelationG#join-relation-adjective", "token.joinRelationH", "token.joinRelationG#any-join-relation", "choose overlay.joinRelation.adjective", "token.joinRelationG#one-fixed-unit", "sentence.hUnitRule.boundJoinTail", "shared.distribute#shared-in-hosted-list (src/grammar/joins/structure.ts)", "overlay.joinRelation.adjective#ten-pairs-including", "overlay.joinRelation.adjective#close-pairs", "token.joinRelationG#near-misses-tool"] },
    ],
  },
} satisfies GrammarFile;
