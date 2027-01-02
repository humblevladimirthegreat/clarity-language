// The rows of scope-islands.md (the spans family): the island braces and their counts; what the engines do today
// (filled in P2 of grammar-tables-spans-causation).
//
// An island is one clause unit (`islandUnit`, unit-rules.ts): `{`, an optional `unit` chain and its clause joins
// (`clauseRest`), `}`. An island with clause joins holds a clause group, one clause-join unit, whose join is its binder:
// `enforceIsland` checks it by `islandClauseStandIn` and `islandClauseNested` alone, and each clause in it as a clause;
// `islandClauseWhole` runs on every clause. Otherwise `enforceIsland`
// (enforce-structure.ts) checks each island's own top-level units in this order, and the order shows in output:
// `emptyIsland`, then `islandBinder` (`islandHasBinder`, which stays code), then `islandSlotRole` and `islandOneSlot`.
// So `zazozon { al } vayebel.` and `zazozon { dodozel vayebel }.` raise `islandBinder`, not a count's id. The count of
// islands in a clause (`islandPerClause`) runs as the walk leaves the clause, after each island's own checks. The brace
// pairing (`islandUnclosed`, `islandStrayClose`) is a token walk in `diagnoseParseError` (enforce.ts), run only after
// the sentence parser fails, so it stays code; a letter on a brace (`islandEdgeLetter`) is found on the text, before
// any word is read.
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/spans/islands.ts",
  constructions: [
    // ---- the island unit: `classKeyOf` reads `unit.islandUnit` and every `islandUnit.*` id as `unit:island` (classes.ts) ----
    // An island stands as one clause unit (`unitList`'s `islandUnit` entry, unit-rules.ts).
    {
      id: "sentence.unit.islandUnit",
      shape: "placement",
      summary: "scope island",
      reads: { class: "structure", classKey: "unit:island", classNote: "Nests: a stance inside frames that chunk only (rule 2)" },
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "Put that part in braces **`{ … }`**, with the word that applies to it inside." },
        { anchor: "scope-islands.md#scope-islands", quote: "The braced part is called an **island**, and that word is its **binder**: it reaches only what the braces hold." },
        { anchor: "scope-islands.md#scope-islands", quote: "Here `hogugem` reaches only *a red dog*, not the seeing." },
        { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" },
        { anchor: "word-reach.md#reach-sizes", quote: "Here `hogugem` *possibly* reaches only *a red dog*, not the seeing." },
        { anchor: "word-reach.md#boxes", quote: "What stops at the braces is the binder inside them: in `zazozon { hogugem dodozel gerulol } vayebel.`, `hogugem` reaches only the red dog." },
        { anchor: "scope-islands.md#scope-islands", quote: "The binder is what stops at the braces: it reaches what they hold and nothing more.", exceptionTo: "scope-islands.md#scope-islands" },
        { anchor: "review-intermediate.md#intermediate-pick-one", quote: "Inside braces, **`hogugem`** reaches only that chunk." },
        { anchor: "scope-islands.md#scope-islands", quote: "`/h/` and a join may share one island (`{ hogugem zazozon zalazun zam }`)." },
      ],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", says: "braces `{ … }` group a chunk so the binder inside reaches only what the braces hold; braces have no other use; no spoken word for the edges (a break before, one tight phrase, a break after).", name: "braces-group-chunk" },
        { anchor: "scope-islands.md#scope-islands", says: "`zazozon { hogugem dodozel } vayebel.` = Azozon sees what is possibly a dog; `zazozon hogugem dodozel vayebel.` = Azozon possibly sees a dog (outside = ordinary floating word, applies to the verb / clause).", name: "azozon-sees-what" },
        { anchor: "scope-islands.md#scope-islands", says: "Join inside joins only the items inside (`zazozon { zalazun zal } zam vowurol.`); a join outside = ordinary lookback, edges do not filter it.", name: "join-inside-joins" },
        { anchor: "scope-islands.md#scope-islands", says: "`/h/` and a join may share one island (`{ hogugem zazozon zalazun zam }`).", name: "and-join-may" },
        { anchor: "scope-islands.md#scope-islands", says: "Prefer the scope-taking word first in the island, and spaces inside the braces.", name: "prefer-scope-taking" },
        { anchor: "word-reach.md#reach-sizes", says: "**span**: what its braces or brackets hold: an island's binder (`zazozon { hogugem dodozel gerulol } vayebel.`: `hogugem` reaches only the red dog), a tone mark before a bracket." },
        { anchor: "word-reach.md#boxes", says: "Island (`{ … }`): everything that reaches the clause gets in; its binder reaches only the island (`zazozon { hogugem dodozel gerulol } vayebel.`)." },
        { anchor: "scope-islands.md#scope-islands", says: "Quoting, asides, mentions and opaque text use spans, not islands.", name: "near-miss" },
        { anchor: "scope-islands.md#scope-islands", says: "The binder alone stops at the braces.", name: "binder-stops" },
      ],
      accept: [
        { text: "zazozon { hogugem dodozel gerulol } vayebel.", teach: true },
        { text: "zazozon { hogugem dodozel } vayebel.", teach: true },
        { text: "zazozon { zalazun zal } zam vowurol.", teach: true },
        "{ hogugem zazozon zalazun zam } vowurol.",
        // an item of the list around it, first or later, of verbs as of nouns (`mergeIslandJoins`, `mergeIslandVerbs`, sentence-build.ts)
        "{ hogugem zazozon } zalazun zal vowurol.",
        "zazozon vowurol { vehohel val } vam.",
        "zazozon { hogugem vehohel } vowurol val.",
        "zazozon vowurol veruvol { hogugem vehohel } val.",
        "zazozon vowurol dahelan { hogugem vayebel } val.",
        { text: "zazozon { hogugem balazun } vezuyol.", teach: true },
        "zazozon { balazun hogugem } vezuyol.",
        { text: "zazozon { hogugem dedal } vayebel.", teach: true },
        // a plain `/b/` recipient outside the island, on either side of it
        "zazozon { hogugem dodozel } balazun vezuyol.",
        "zazozon balazun { hogugem dodozel } vezuyol.",
        // braces with no spaces inside, which the page writes with spaces
        "zazozon {hogugem dodozel} vayebel.",
      ],
      reject: [],
      same: [["zazozon { hogugem dodozel } vayebel.", "zazozon {hogugem dodozel} vayebel."]],
      // the binder inside the braces reaches only the dog; outside them it applies to the seeing
      differ: [["zazozon { hogugem dodozel } vayebel.", "zazozon hogugem dodozel vayebel."]],
      prefer: { preferSlot: "detailsBefore", realize: "islandGloss" },
    },
    // The braces are the island's own tokens (`islandUnit`, `CONSUME(IslandOpen)` and `CONSUME(IslandClose)`).
    {
      id: "sentence.islandUnit.IslandOpen",
      shape: "placement",
      summary: "{ island open",
      reads: { class: "structure", classKey: "unit:island" },
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "Put that part in braces **`{ … }`**, with the word that applies to it inside." },
        { anchor: "scope-islands.md#scope-islands", quote: "Braces have no other use." },
        { anchor: "scope-islands.md#scope-islands", quote: "Speech has no word for the edges: you hear a pause, then one tight phrase." },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.islandUnit.IslandClose",
      shape: "placement",
      summary: "} island close",
      reads: { class: "structure", classKey: "unit:island" },
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "Put that part in braces **`{ … }`**, with the word that applies to it inside." },
        { anchor: "scope-islands.md#scope-islands", quote: "Braces have no other use." },
        { anchor: "scope-islands.md#scope-islands", quote: "Speech has no word for the edges: you hear a pause, then one tight phrase." },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }],
      reject: [],
    },
    // The island holds one `unit` chain, which the rule makes optional (`OPTION`): `{ }` parses, and `emptyIsland`
    // rejects it after. The chain may stop partway through a phrase.
    {
      id: "sentence.islandUnit.unit",
      shape: "placement",
      summary: "units inside an island",
      reads: { class: "structure", classKey: "unit:island" },
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "Put that part in braces **`{ … }`**, with the word that applies to it inside." },
        { anchor: "scope-islands.md#scope-islands", quote: "The island may close early: it can stop partway through its phrase, and the pause marks where." },
        { anchor: "scope-islands.md#scope-islands", quote: "Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:" },
        { anchor: "scope-islands.md#scope-islands", quote: "A recipient is a plain `/b/` ([extra nouns](/clause#extra-nouns)), so it can share an island with an adverb." },
      ],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", says: "It may close early, partway through its phrase (`zodozel gerulol { gamezem gul } gal vowurol.` = red and not small), and has closed by the end of the phrase; without the braces `gul` closes every adjective before it and denies each one (`zodozel gerulol gamezem gul vowurol.` = a dog that is neither red nor small walks)." },
        { anchor: "scope-islands.md#scope-islands", saidBy: "reserved.blNoHost (src/grammar/clause/core.ts)" },
      ],
      accept: [
        { text: "zodozel gerulol { gamezem gul } gal vowurol.", teach: true },
        { text: "zazozon { hogugem balazun } vezuyol.", teach: true },
        "zazozon { balazun hogugem } vezuyol.",
        "zazozon { hogugem denumul } vayebel.",
      ],
      reject: [],
      // the binder after the recipient says the same
      same: [["zazozon { hogugem balazun } vezuyol.", "zazozon { balazun hogugem } vezuyol."]],
      // with no braces `gul` closes and denies every adjective before it
      differ: [["zodozel gerulol { gamezem gul } gal vowurol.", "zodozel gerulol gamezem gul vowurol."]],
    },
    // An island's clause joins (`OPTION2(clauseRest)`, whose join and clauses the registry keys on the island): the
    // island holds a clause group (scope-islands.md#clause-groups).
    {
      id: "sentence.islandUnit.midJoin",
      shape: "placement",
      summary: "/x/ join between clauses inside an island",
      slots: [{ roles: ["joiner"], set: "parser.JOIN_SERIES" }],
      idKey: "unit:clauseCoord",
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#clause-groups", quote: "An island may also hold a group of clauses, with the clause join as its binder." },
        { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." },
        { anchor: "scope-islands.md#clause-groups", quote: "An `e` join such as `xel` can't start a sentence, but it can take an island:" },
      ],
      agentText: [
        { anchor: "scope-islands.md#clause-groups", says: "an island may also hold a group of clauses, its clause join the binder, which joins only the clauses inside; the outer join takes the island as one item, so a group can sit on the right (`zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.` = Azozon sits, and then Alazun walks or Ahelan runs; without braces the group is on the left, (Azozon sits and then Alazun walks) or Ahelan runs).", name: "island-may-also" },
        { anchor: "scope-islands.md#clause-groups", says: "One sentence, where the other route ends the sentence and starts the next with the join; that route is closed to an `e`{data-form=parser.JOIN_SERIES.orExactlyOne} join, the island is not (`zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.`).", name: "one-sentence-where" },
      ],
      accept: [
        { text: "zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.", teach: true },
        { text: "zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.", teach: true },
        "zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.",
        "{ zalazun veruvol xel zahelan vezuvel } xol zazozon vowurol.",
        "zazozon vowurol xam { zalazun veruvol xel xal }.",
      ],
      reject: [],
      // with no braces the clause join groups on the left
      differ: [["zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.", "zazozon vehohel xan zalazun vowurol xel zahelan veruvol."]],
    },
    {
      id: "sentence.islandUnit.clauseItem",
      shape: "placement",
      summary: "clause after a join inside an island",
      idKey: "body:sentence",
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#clause-groups", quote: "An island may also hold a group of clauses, with the clause join as its binder." },
        { anchor: "scope-islands.md#clause-groups", quote: "The braces hold whole clauses, so nothing of a clause sits outside them: the island is one item of the outer join." },
      ],
      accept: [{ text: "zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.", teach: true }],
      reject: [],
    },
    // A mark right before `{` colors the whole island (`enforceTones`, enforce-word.ts, `tone.scope.${scope}`).
    {
      id: "tone.scope.island",
      shape: "word",
      summary: "mark attached to a scope island",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "A [tone mark](tone-marks.md#showing-your-tone) written right before the opening brace applies to the whole island (`!{ hogugem dodozel gerulol }`)." },
      ],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", says: "A tone mark right before the opening brace applies to the whole island (`!{ hogugem dodozel gerulol }`)." },
      ],
      accept: ["zazozon !{ hogugem dodozel gerulol } vayebel.", { text: "!{ hogugem dodozel gerulol }", teach: true }],
      reject: [],
    },

    // ---- what an island holds (`enforceIsland`, enforce-structure.ts), in the order the code checks it ----
    // Each count runs over one island's own top-level units; `distinctRoles` counts the distinct phrase roles (an
    // `np` its level, `v` for a `vp`, `g` for a predicate or `adjectiveCoord`; none for `h`, a hook, a join or a nested island).
    {
      id: "emptyIsland",
      shape: "placement",
      rejection: "emptyIsland",
      count: { slot: {}, min: 1, scope: "island" },
      status: "allowed",
      message: "a scope island needs words between its edges",
      cite: [{ anchor: "scope-islands.md#scope-islands", quote: "Empty `{ }` has no reading." }],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", says: "One island per clause, no nesting; empty braces have no reading." },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }],
      reject: ["zazozon { } vayebel."],
    },
    // Some unit at any depth is a binder (an `h` or clause-join unit, a joined part, an `adjectiveCoord`, recursing into
    // nested islands): no field states it. Runs before the role counts, so an island with no binder and no role, or
    // with no binder and two roles, raises this id.
    {
      id: "islandBinder",
      shape: "predicate",
      rejection: "islandBinder",
      predicate: "islandHasBinder",
      status: "allowed",
      message: "a scope island needs a binder inside: an /h/ word or a join",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "Every island needs a binder inside it." },
        { anchor: "scope-islands.md#scope-islands", quote: "A [hook](/hooks) is never a binder." },
      ],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", says: "Binder required inside: a scope-taking `/h/` or `/th/` and/or a join particle; a hook is never a binder." },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }, { text: "zazozon { zalazun zal } zam vowurol.", teach: true }, "zazozon { thevemem dodozel } vayebel."],
      reject: ["zazozon { dodozel } vayebel.", "zazozon { al dodozel } vayebel.", "zazozon { al } vayebel.", "zazozon { dodozel vayebel }."],
    },
    {
      id: "islandSlotRole",
      shape: "placement",
      rejection: "islandSlotRole",
      count: { slot: {}, min: 1, key: "distinctRoles", scope: "island" },
      status: "allowed",
      message: "a scope island needs one /z/, /d/, /b/, /v/, or /ɡ/ phrase after its binder",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "After its binder, an island holds at most one phrase: a `/z/`, `/d/`, or `/b/` noun phrase, a `/v/` verb phrase, or a `/ɡ/` stack, with that phrase’s own adjectives, `/w/` detail, and join." },
        { anchor: "scope-islands.md#scope-islands", quote: "An `/h/` word is a binder, never the phrase." },
        // An island nested as the outer one's only content leaves the outer one no phrase of its own.
        { anchor: "scope-islands.md#scope-islands", quote: "A clause has at most one island, and islands do not nest." },
      ],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", saidBy: "islandOneSlot" },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }, { text: "zodozel gerulol { gamezem gul } gal vowurol.", teach: true }],
      reject: ["zazozon { hogugem } vayebel.", "zazozon { hogugem { hogugem dodozel } } vayebel."],
    },
    {
      id: "islandOneSlot",
      shape: "placement",
      rejection: "islandOneSlot",
      count: { slot: {}, max: 1, key: "distinctRoles", scope: "island" },
      status: "allowed",
      message: "a scope island holds at most one phrase: /z/, /d/, /b/, /v/, or a /ɡ/ stack",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "After its binder, an island holds at most one phrase: a `/z/`, `/d/`, or `/b/` noun phrase, a `/v/` verb phrase, or a `/ɡ/` stack, with that phrase’s own adjectives, `/w/` detail, and join." },
      ],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", says: "After its binder an island holds at most one phrase: a `/z/`, `/d/` or `/b/` noun phrase, a `/v/` verb phrase, or a `/ɡ/` stack, with its own adjectives, `/w/` detail and join; an `/h/` word is a binder, never the phrase." },
      ],
      accept: [{ text: "zazozon { hogugem balazun } vezuyol.", teach: true }],
      reject: ["zazozon { hogugem dodozel vayebel }."],
    },
    // One island in a clause, counted at any depth of the clause's own units (a clause inside counts its own), so a
    // second island beside the first and one nested beside the outer island's phrase both raise it. It runs as the walk
    // leaves the clause (`structureVisitor`'s `exit`), after each island's own checks, so an island nested as the outer
    // one's only content keeps `islandSlotRole`.
    {
      id: "islandPerClause",
      shape: "predicate",
      rejection: "islandPerClause",
      predicate: "clauseHasOneIsland",
      status: "allowed",
      message: "a clause has at most one scope island, and islands do not nest",
      cite: [{ anchor: "scope-islands.md#scope-islands", quote: "A clause has at most one island, and islands do not nest.", exceptionTo: "sentence.unit.islandUnit" }],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", saidBy: "emptyIsland" },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }, "zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }."],
      reject: ["{ hogugem zazozon } { hogugem dodozel } vayebel.", "{ hogugem { hogugem zazozon } dodozel } vayebel."],
    },

    // ---- an island that holds a clause group (`islandClauseGroup`, enforce-rows.ts) ----
    // Runs on every clause, before its units: the island is the clause's one unit.
    {
      id: "islandClauseWhole",
      shape: "predicate",
      rejection: "islandClauseWhole",
      predicate: "islandGroupIsWholeClause",
      status: "allowed",
      message: "an island that holds clauses is a whole clause: nothing of the clause sits outside its braces",
      cite: [
        { anchor: "scope-islands.md#clause-groups", quote: "The braces hold whole clauses, so nothing of a clause sits outside them: the island is one item of the outer join." },
      ],
      agentText: [
        { anchor: "scope-islands.md#clause-groups", says: "The braces hold whole clauses: the island is one item of the outer join, nothing of a clause outside them." },
      ],
      accept: ["zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.", { text: "zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.", teach: true }],
      reject: [
        "zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel } zazozon.",
        "zazozon { zalazun veruvol xel zahelan vezuvel } vayebel.",
      ],
    },
    // A clause of the group that opens a stand-in's dependent: the dependent runs to the end of the written sentence,
    // so it can't close at the brace.
    {
      id: "islandClauseStandIn",
      shape: "predicate",
      rejection: "islandClauseStandIn",
      predicate: "islandGroupHasNoDependent",
      status: "allowed",
      message: "a stand-in's dependent runs to the end of the sentence, so it can't sit in an island of clauses",
      cite: [
        { anchor: "scope-islands.md#clause-groups", quote: "A stand-in's dependent runs to the end of the sentence, so it never sits in braces." },
      ],
      agentText: [
        { anchor: "scope-islands.md#clause-groups", says: "A stand-in's dependent runs to the end of the sentence, so a stand-in never sits in a clause island." },
      ],
      accept: ["zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.", { text: "zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.", teach: true }],
      reject: ["zazozon vowurol xol { zahelan vayebel derl zalazun vowurol xel zahelan veruvol }."],
    },
    {
      id: "islandClauseNested",
      shape: "predicate",
      rejection: "islandClauseNested",
      predicate: "islandGroupHasNoIsland",
      status: "allowed",
      message: "islands do not nest: an island of clauses holds no other island",
      cite: [
        { anchor: "scope-islands.md#clause-groups", quote: "It is still the clause's one island, so none of the clauses inside holds braces of its own." },
      ],
      agentText: [
        { anchor: "scope-islands.md#clause-groups", says: "Still the clause's one island: no clause inside holds braces of its own." },
      ],
      accept: ["zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.", { text: "zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.", teach: true }],
      reject: ["zazozon vowurol xol { zalazun { hogugem dodozel } vayebel xel zahelan vezuvel }."],
    },

    // ---- a role letter written against a brace (`enforceIslandEdges`, enforce.ts: on the text, before any word exists) ----
    // The letter alone is no word, so the word grammar would fail on it with no id.
    {
      id: "islandEdgeLetter",
      shape: "predicate",
      rejection: "islandEdgeLetter",
      predicate: "enforceIslandEdges",
      status: "allowed",
      message: "a scope island's braces take no role letter: the words inside keep their own",
      cite: [{ anchor: "scope-islands.md#scope-islands", quote: "- No role letter on the edges." }],
      agentText: [
        { anchor: "scope-islands.md#scope-islands", says: "No role letter on the edges." },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }],
      reject: ["z{ hogugem zazozon } vayebel.", "{ hogugem zazozon }z vayebel.", "zazozon th{ hogugem dodozel } vayebel."],
    },

    // ---- braces pair within one sentence (the token walk in `diagnoseParseError`, enforce.ts; the same walk
    // over the words of a cite or an aside in `enforceCiteInsides`, where `#` lets a fault by) ----
    {
      id: "islandUnclosed",
      shape: "predicate",
      rejection: "islandUnclosed",
      onFailure: { depth: "open" },
      status: "allowed",
      message: "a scope island opened with { closes with } in the same sentence, and one opened in a cite or an aside closes inside it",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "By the end of the phrase at the latest, it has closed: a new role letter or the outer join always comes after the island." },
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", quote: "An island opened in a cite must also close in it, unless the cite ends with `#` or `|`." },
      ],
      agentText: [
        { anchor: "span-nesting.md#close-forms-complete-editorial-close-all", says: "An island opened in a cite must also close in it, unless the cite ends with `#` or `|`." },
      ],
      noTeaching: {
        "span-nesting.md#close-forms-complete-editorial-close-all": "the sentence carries the islands page's rule into a cite, and that page shows the pair of braces at work",
      },
      accept: [
        { text: "zazozon { hogugem dodozel } vayebel.", teach: true },
        "zazozon d[zalazun vayebel { hogugem dodozel } ] vezuyol.",
        // `#` marks the wording as cut off, and `|` closes the island with the cite
        "zazozon d[zalazun vayebel { hogugem dodozel #] vezuyol.",
        "zazozon d[zalazun vayebel { hogugem dodozel |] vezuyol.",
        "zazozon d[zalazun vayebel { hogugem dodozel #|] vezuyol.",
      ],
      reject: [
        "zazozon { hogugem dodozel vayebel.",
        "zazozon d[zalazun vayebel { hogugem dodozel] vezuyol.",
        // the sentence ends inside the cite with the island open, which `|` at the cite's end comes too late to close
        "zazozon d[zalazun vayebel { hogugem dodozel. zahelan vowurol.] vezuyol.",
        "zazozon d[zalazun vayebel { hogugem dodozel. zahelan vowurol.|] vezuyol.",
        // a cite inside a cite, and an aside inside one
        "zazozon d[ zahelan d[zalazun { vowurol] vezuyol ] vezuyol.",
        "zazozon d[ zahelan vezuyol th(zalazun { vowurol) ] vezuyol.",
      ],
    },
    {
      id: "islandStrayClose",
      shape: "predicate",
      rejection: "islandStrayClose",
      onFailure: { depth: "below" },
      status: "open",
      note: "A `}` with no `{` before it: the page teaches braces only as a pair.",
      advice: "Put a `{` before the chunk the `}` closes, or drop the `}`; in a cite, `#` just inside the closing bracket marks the wording as faulty.",
      message: "} closes a scope island, so a { must come before it, inside the same cite or aside",
      site: "scope-islands.md#scope-islands",
      accept: ["zazozon d[zalazun vayebel hogugem dodozel } #] vezuyol."],
      reject: [
        "zazozon hogugem zodozel } vayebel.",
        "zazozon { hogugem dodozel } vayebel } .",
        "zazozon d[zalazun vayebel hogugem dodozel } ] vezuyol.",
        // `|` closes what is open, and no island is
        "zazozon d[zalazun vayebel hogugem dodozel } |] vezuyol.",
      ],
    },
  ],
  prose: {
    judged: ["scope-islands.md"],
    noise: [
      { anchor: "scope-islands.md#scope-islands", quote: "Sometimes a word like *possibly*, or a join, should apply to only part of the sentence instead of the whole clause.", why: "why islands exist; the rule is the next sentence's (`unit:island`)" },
      { anchor: "scope-islands.md#scope-islands", quote: "Without the braces, `gul` would close every adjective before it and deny each one: `zodozel gerulol gamezem gul vowurol.` is *A dog that is neither red nor small walks.*", why: "the reading of a sentence with no island; how `gul` closes is the joins page's rule" },
      { anchor: "scope-islands.md#scope-islands", quote: "Islands only group so a binder inside can apply to that chunk.", why: "a contrast with spans; no form is ruled out" },
      { anchor: "scope-islands.md#scope-islands", quote: "Because an island never runs past one phrase, a listener who misses the closing break is off by at most part of that phrase.", why: "how an island is heard; the rule is `islandOneSlot`'s" },
      { anchor: "scope-islands.md#intermediate-pick-one", quote: "Inside braces, **`hogugem`** reaches only that chunk; outside, it applies to the whole seeing.", why: "a practice answer's reading (`zazozon { hogugem denumul } vayebel.`, a `sentence.islandUnit.unit` witness); no form is ruled out" },
    ],
    pending: [],
  },
  claimedPages: ["scope-islands.md"],
  claims: [
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, given: "zazozon hogugem ….", notFollows: "zazozon ….", answer: "unknown", yesFrom: "zazozon ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zazozon { … dodozel } vayebel.", fill: [{ group: "hWord" }], leftOut: ["numberResumeUnbound", "bareRestrictor", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zazozon { zalazun … } zam vowurol.", fill: [{ group: "joinWord", as: "subject" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zazozon { dalazun dahelan … } vayebel.", fill: [{ group: "joinWord", as: "object" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zazozon vezuyol { balazun bahelan … }.", fill: [{ group: "joinWord", as: "extraNoun" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zazozon { vowurol vehohel … }.", fill: [{ group: "joinWord", as: "verb" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zazozon vowurol { al blohahal blezahol … }.", fill: [{ group: "joinWord", as: "hosted" }, { group: "joinWord", as: "extraNoun" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, refused: "zazozon { dalazun … } vezuyol.", by: "islandBinder", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, refused: "zazozon { dalazun … } vayebel.", by: "joinlessRun", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zodozel { guzemel gelazem … } vezuvel.", fill: [{ group: "joinWord", as: "adjective" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zazozon { … dodozel } vayebel.", fill: [{ group: "fixedStance" }], leftOut: ["missingLandmark", "asOfIntroduceBound", "asOfResumeUnbound"] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, refused: "zazozon { dodozel gerulol … }.", by: "islandBinder", fill: [{ group: "verb" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, refused: "zazozon { dodozel … } vayebel.", by: "islandBinder", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:" }, works: "zodozel { gewem blalazun blahelan … } vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["extraNoun"], endings: ["concrete"], plural: false, bl: true }], pending: "the parser refuses the join of a describing word's landmarks as the binder (`islandBinder`), and takes the same join after a hook (`{ al blohahal blezahol blal }`), and the user rules which side changes" },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here `hogugem` reaches only *a red dog*, not the seeing." }, refused: "zazozon { hogugem dodozel gerulol … }.", by: "islandOneSlot", fill: [{ group: "verb" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here `hogugem` reaches only *a red dog*, not the seeing." }, refused: "zazozon hogugem { dodozel gerulol } ….", by: "islandBinder", fill: [{ group: "verb" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here `hogugem` reaches only *a red dog*, not the seeing." }, works: "zazozon { hogugem dodozel gerulol } ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here `hogugem` reaches only *a red dog*, not the seeing." }, works: "zazozon { hogugem … gerulol } vayebel.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here `hogugem` reaches only *a red dog*, not the seeing." }, works: "zazozon { hogugem dodozel … } vayebel.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here `hogugem` reaches only *a red dog*, not the seeing." }, untestable: "That the seeing is certain and the red dog is only possible: the solver does not read an island that holds an `/h/` word yet, so it can't say that Azozon saw." },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, given: "zazozon { zalazun zal } zam ….", follows: "zazozon ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, given: "zahelan { zazozon zalazun zel } zam ….", follows: "zahelan ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, given: "zahelan zazozon zalazun zel ….", notFollows: "zahelan ….", answer: "unknown", yesFrom: "zahelan ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, given: "zazozon zahelan { zalazun zal } zam ….", follows: "zazozon zahelan zam ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, works: "zazozon { zalazun … } zam vowurol.", fill: [{ group: "joinWord", as: "subject" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, works: "zazozon { zalazun zal } … vowurol.", fill: [{ group: "joinWord", as: "subject" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, works: "… { zalazun zal } zam vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "`zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:" }, given: "zazozon { zalazun zal } zam ….", follows: "zalazun ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A [hook](/hooks) is never a binder." }, refused: "zazozon { … dodozel } vayebel.", by: "islandBinder", fill: [{ group: "hook" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A [hook](/hooks) is never a binder." }, refused: "zazozon { dodozel … } vayebel.", by: "islandBinder", fill: [{ group: "hook" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A [hook](/hooks) is never a binder." }, refused: "zazozon { dalazun … dahelan } vayebel.", by: "islandBinder", fill: [{ group: "hook" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A [hook](/hooks) is never a binder." }, refused: "zazozon vowurol { … blohahal }.", by: "islandBinder", fill: [{ group: "hook" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "A [hook](/hooks) is never a binder." }, works: "zazozon vowurol { hogugem … blohahal }.", fill: [{ group: "hook" }], leftOut: ["hookResumeNoun", "genitiveHost"] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "An `/h/` word is a binder, never the phrase." }, refused: "zazozon { … } vayebel.", by: "islandSlotRole", fill: [{ group: "hWord" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "An `/h/` word is a binder, never the phrase." }, refused: "zazozon { hogugem … } vayebel.", by: "islandSlotRole", fill: [{ group: "hWord" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "An `/h/` word is a binder, never the phrase." }, works: "zazozon { … dodozel } vayebel.", fill: [{ group: "hWord" }], leftOut: ["numberResumeUnbound", "bareRestrictor", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "An `/h/` word is a binder, never the phrase." }, works: "zazozon { … balazun } vezuyol.", fill: [{ group: "hWord" }], leftOut: ["numberResumeUnbound", "bareRestrictor", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "An `/h/` word is a binder, never the phrase." }, works: "zazozon { … vowurol }.", fill: [{ group: "hWord" }], leftOut: ["numberResumeUnbound", "bareRestrictor", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "- Empty `{ }` has no reading." }, refused: "… { } vayebel.", by: "emptyIsland", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "- Empty `{ }` has no reading." }, refused: "zazozon { } ….", by: "emptyIsland", fill: [{ group: "verb" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "- Empty `{ }` has no reading." }, refused: "zazozon … { }.", by: "emptyIsland", fill: [{ group: "verb" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "- Empty `{ }` has no reading." }, refused: "{ } … vowurol.", by: "emptyIsland", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "- Empty `{ }` has no reading." }, refused: "zazozon vowurol … { }.", by: "emptyIsland", fill: [{ group: "joinWord", as: "joiner" }], leftOut: ["clauseJoinSeries"] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:" }, given: "zazozon … { gamezem gul } gal.", follows: "zazozon ….", fill: [{ roles: ["adjective"], root: "erulo", endings: ["concrete"], plural: false, notGl: true }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:" }, given: "zodozel gerulol gamezem gal ….", follows: "zodozel gerulol ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:" }, works: "zodozel … { gamezem gul } gal vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:" }, works: "zodozel gerulol { … gul } gal vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:" }, works: "zodozel gerulol { gamezem … } gal vowurol.", fill: [{ group: "joinWord", as: "adjective" }] },
    { cite: { anchor: "scope-islands.md#scope-islands", quote: "Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:" }, untestable: "That *not small* is what `gul` says of Azozon or the dog: the solver has no answer yet for an adjective that `gul` denies (`zazozon gamezem gul.`), with braces or without." },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, given: "zazozon … xan { zalazun vowurol xel zahelan veruvol }.", follows: "zazozon ….", fill: [{ roles: ["verb"], root: "ehohe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, given: "zazozon … xan zalazun vowurol xel zahelan veruvol.", notFollows: "zazozon ….", answer: "unknown", yesFrom: "zazozon ….", fill: [{ roles: ["verb"], root: "ehohe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, given: "zazozon vehohel xan { zalazun … xel zahelan veruvol }.", follows: "zalazun … xel zahelan veruvol.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, given: "zazozon vehohel xan { zalazun … xel zahelan veruvol }.", notFollows: "zalazun ….", answer: "unknown", yesFrom: "zalazun ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, given: "zazozon vehohel xan { zalazun … xel zahelan veruvol }.", notFollows: "zalazun … xal zahelan veruvol.", answer: "no", yesFrom: "zalazun … xal zahelan veruvol.", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, given: "zazozon vehohel xan { zalazun … xel zahelan veruvol }. zalazun ….", follows: "zazozon vehohel xan zalazun ….", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, given: "zazozon vehohel xan { zalazun vowurol xel zahelan … }. zahelan ….", follows: "zazozon vehohel xan zahelan ….", fill: [{ roles: ["verb"], root: "eruvo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, works: "zazozon vehohel xan { zalazun vowurol … zahelan veruvol }.", fill: [{ group: "joinWord", as: "joiner" }], leftOut: ["clauseJoinSeries"] },
    { cite: { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." }, works: "zazozon vehohel … { zalazun vowurol xel zahelan veruvol }.", fill: [{ group: "joinWord", as: "joiner" }], leftOut: ["clauseJoinSeries"] },
  ],
  summaries: {
    texts: [
      { anchor: "scope-islands.md#clause-groups", says: "Aloud: a break before the first clause and after the last.", kind: "noise", about: "sound", why: "a rule of sound: the parser reads written forms, so no written form is ruled out" },
      { anchor: "scope-islands.md#scope-islands", says: "Box: open, the opposite of a cite: whatever reaches the clause reaches inside.", kind: "pending", why: "the island box's traits (word-reach.md#boxes): the binder's stop is `sentence.unit.islandUnit`'s, but no row field states what a box lets in, such as an act or stance word outside reaching the words inside (run-state R2, Fields)" },
    ],
    order: [
      { anchor: "scope-islands.md#scope-islands", order: ["sentence.unit.islandUnit#braces-group-chunk", "islandBinder", "sentence.unit.islandUnit#azozon-sees-what", "sentence.unit.islandUnit#join-inside-joins", "sentence.unit.islandUnit#and-join-may", "islandOneSlot", "sentence.islandUnit.unit", "islandEdgeLetter", "reserved.blNoHost (src/grammar/clause/core.ts)", "emptyIsland", "sentence.unit.islandUnit#prefer-scope-taking", "tone.scope.island", "pending", "sentence.unit.islandUnit#binder-stops", "sentence.unit.islandUnit#near-miss"] },
      { anchor: "scope-islands.md#clause-groups", order: ["sentence.islandUnit.midJoin#island-may-also", "sentence.islandUnit.midJoin#one-sentence-where", "islandClauseWhole", "islandClauseNested", "islandClauseStandIn", "noise"] },
    ],
  },
};
