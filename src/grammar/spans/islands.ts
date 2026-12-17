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

export const grammar = {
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
        { anchor: "word-reach.md#boxes", quote: "What stops at the braces is the binder inside them: in `zazozon { hogugem zodozel gerulol } vayebel.`, `hogugem` reaches only the red dog." },
        { anchor: "scope-islands.md#scope-islands", quote: "The binder is what stops at the braces: it reaches what they hold and nothing more." },
        { anchor: "review-intermediate.md#intermediate-pick-one", quote: "Inside braces, **`hogugem`** reaches only that chunk." },
      ],
      accept: [
        { text: "zazozon { hogugem zodozel gerulol } vayebel.", teach: true },
        { text: "zazozon { hogugem dodozel } vayebel.", teach: true },
        { text: "zazozon { zalazun zal } zam vowurol.", teach: true },
        "{ hogugem zazozon zalazun zam } vowurol.",
        { text: "zazozon { hogugem balazun } vezuyol.", teach: true },
        "zazozon { balazun hogugem } vezuyol.",
        { text: "zazozon { hogugem dedal } vayebel.", teach: true },
      ],
      reject: [],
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
      accept: [
        { text: "zodozel gerulol { gamezem gul } gal vowurol.", teach: true },
        { text: "zazozon { hogugem balazun } vezuyol.", teach: true },
        "zazozon { balazun hogugem } vezuyol.",
        "zazozon { hogugem denumul } vayebel.",
      ],
      reject: [],
    },
    // An island's clause joins (`OPTION2(clauseRest)`, whose join and clauses the registry keys on the island): the
    // island holds a clause group (scope-islands.md#clause-groups).
    {
      id: "sentence.islandUnit.midJoin",
      shape: "placement",
      summary: "/x/ join between clauses inside an island",
      slots: [{ letters: ["x"], set: "parser.JOIN_SERIES" }],
      idKey: "unit:clauseCoord",
      status: "allowed",
      cite: [
        { anchor: "scope-islands.md#clause-groups", quote: "An island may also hold a group of clauses, with the clause join as its binder." },
        { anchor: "scope-islands.md#clause-groups", quote: "Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting." },
        { anchor: "scope-islands.md#clause-groups", quote: "An `e` join such as `xel` can't start a sentence, but it can take an island:" },
      ],
      accept: [
        { text: "zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.", teach: true },
        { text: "zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.", teach: true },
        "zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.",
        "{ zalazun veruvol xel zahelan vezuvel } xol zazozon vowurol.",
        "zazozon vowurol xam { zalazun veruvol xel xal }.",
      ],
      reject: [],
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
      taughtAt: "scope-islands.md#scope-islands",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "scope-islands.md#scope-islands", quote: "A [tone mark](tone-marks.md#showing-your-tone) written right before the opening brace applies to the whole island (`!{ hogugem zodozel gerulol }`)." },
      ],
      noTeaching: {
        "tone-marks.md#showing-your-tone": "tone-marks.md#showing-your-tone states what every tone mark leaves alone, before scope islands are taught; a mark on an island is taught at scope-islands.md#scope-islands, which shows its witness.",
      },
      accept: ["zazozon !{ hogugem zodozel gerulol } vayebel.", { text: "!{ hogugem zodozel gerulol }", teach: true }],
      reject: [],
    },

    // ---- what an island holds (`enforceIsland`, enforce-structure.ts), in the order the code checks it ----
    // Each count runs over one island's own top-level units; `distinctRoles` counts the distinct phrase roles (an
    // `np` its level, `v` for a `vp`, `g` for a predicate or `gCoord`; none for `h`, a hook, a join or a nested island).
    {
      id: "emptyIsland",
      shape: "placement",
      rejection: "emptyIsland",
      count: { slot: {}, min: 1, scope: "island" },
      status: "allowed",
      message: "a scope island needs words between its edges",
      cite: [{ anchor: "scope-islands.md#scope-islands", quote: "Empty `{ }` has no reading." }],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }],
      reject: ["zazozon { } vayebel."],
    },
    // Some unit at any depth is a binder (an `h` or clause-join unit, a joined part, a `gCoord`, recursing into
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
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }, { text: "zazozon { zalazun zal } zam vowurol.", teach: true }],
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
      cite: [{ anchor: "scope-islands.md#scope-islands", quote: "A clause has at most one island, and islands do not nest." }],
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
        { anchor: "scope-islands.md#scope-islands", quote: "A clause has at most one island, and islands do not nest." },
        { anchor: "scope-islands.md#clause-groups", quote: "It is still the clause's one island, so none of the clauses inside holds braces of its own." },
      ],
      noTeaching: {
        "scope-islands.md#scope-islands": "At scope-islands.md#scope-islands the sentence states the general one-island rule, which islandPerClause witnesses there; an island of clauses is taught only at #clause-groups, where this row's witness stands.",
      },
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
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }],
      reject: ["z{ hogugem zazozon } vayebel.", "{ hogugem zazozon }z vayebel.", "zazozon th{ hogugem dodozel } vayebel."],
    },

    // ---- braces pair within one sentence (the token walk in `diagnoseParseError`, enforce.ts) ----
    {
      id: "islandUnclosed",
      shape: "predicate",
      rejection: "islandUnclosed",
      onFailure: { depth: "open" },
      status: "allowed",
      message: "a scope island opened with { closes with } in the same sentence",
      cite: [
        { anchor: "scope-islands.md#scope-islands", quote: "By the end of the phrase at the latest, it has closed: a new role letter or the outer join always comes after the island." },
      ],
      accept: [{ text: "zazozon { hogugem dodozel } vayebel.", teach: true }],
      reject: ["zazozon { hogugem dodozel vayebel."],
    },
    {
      id: "islandStrayClose",
      shape: "predicate",
      rejection: "islandStrayClose",
      onFailure: { depth: "below" },
      status: "open",
      note: "A `}` with no `{` before it: the page teaches braces only as a pair.",
      advice: "Put a `{` before the chunk the `}` closes, or drop the `}`.",
      message: "} closes a scope island, so a { must come before it",
      site: "scope-islands.md#scope-islands",
      accept: [],
      reject: ["zazozon hogugem zodozel } vayebel.", "zazozon { hogugem dodozel } vayebel } ."],
    },
  ],
  prose: {
    judged: ["scope-islands.md"],
    noise: [
      { anchor: "scope-islands.md#scope-islands", quote: "Sometimes a word like *possibly*, or a join, should apply to only part of the sentence instead of the whole clause.", why: "why islands exist; the rule is the next sentence's (`unit:island`)" },
      { anchor: "scope-islands.md#scope-islands", quote: "Without the braces, `gul` would close every adjective before it and deny each one: `zodozel gerulol gamezem gul vowurol.` is *A dog that is neither red nor small walks.*", why: "the reading of a sentence with no island; how `gul` closes is the joins page's rule" },
      { anchor: "scope-islands.md#scope-islands", quote: "Islands only group so a binder inside can apply to that chunk.", why: "a contrast with spans; no form is ruled out" },
      { anchor: "scope-islands.md#scope-islands", quote: "Because an island never runs past one phrase, a listener who misses the closing break is off by at most part of that phrase.", why: "how an island is heard; the rule is `islandOneSlot`'s" },
      { anchor: "scope-islands.md#intermediate-pick-one", quote: "Inside braces, **`hogugem`** reaches only that chunk; outside, it applies to the whole seeing. :::", why: "a practice answer's reading (`zazozon { hogugem denumul } vayebel.`, a `sentence.islandUnit.unit` witness); no form is ruled out" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
