// The rows of joins.md, Everything to Clause joins, and clause-sequence.md (JN2): what the engines do today.
// The `join.*` ids and their `joinSeries:*` keys are the one set row over `parser.JOIN_SERIES` (lists.ts).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/clauses.ts",
  constructions: [
    // ---- Everything (`ua`) ----
    // A phrase that brings in a new member gets a binder frame that reaches to the end of its sentence (`newMemberHead`,
    // scope.ts; frame key `slot:newMember`, family `binder`). Which phrases bring one in is a test on the phrase kind:
    // no field holds it, so the predicate names the code. The `binder` family row (and its pair `binder×binder`, text
    // order with itself) is not written: see jn2.md, Fields.
    {
      id: "slot.newMember",
      shape: "predicate",
      predicate: "newMemberHead",
      reads: { class: "frame:binder", family: "binder", classKey: "slot:newMember", reach: "clause" },
      solve: {
        fn: "Translator.firstMention",
        table: {
          row: 14,
          title: "First-mention noun",
          keys: "`slot:newMember` (frame:binder)",
          anchors: "`joins.md#everything-ua`",
          program: "`nm(Id, P)` with `holds(isa(nm(Id, P), K)) :- on(Id).` and its count and details. A SHARED `/ɡ/` adjective after an *and* list of first-mention nouns is a detail of each, `detail(nm(Id, P), D)` (`zodozel zogozel zal gamayam vowurol.`); on named members with no verb it is each one's kind, `holds(isa(X, K))` through row 11 (`zazozon zalazun zal gamayam.`, as `zazozon gamayam.`). A denial *not … a dog* takes row 2 on the root's kind. One of a name (`-ln`, `proper-names.md#name-instance--ln`) is a first mention too, of the name's kind: `zalazun dazozoln vayebel.` writes `nm(Id, d)` with `isa(nm(Id, d), azozo)`, never the named one's constant, so *does Alazun see Azozon?* is unknown. **Existence** (`predication.md#existence`): every first mention's `isa(nm(Id, P), K)` is pooled with the claim *there is K* (`z` alone, no verb), so any clause with a new dog answers `yel zodozel vuzuvem.`. A `vuzuvem` clause on a new noun (`existenceClaim`) is that claim, its term the witness itself (`zodozel vuzuvem.`); on a name it keeps its verb (`zalazun vuzuvem.`). An existence question keeps its witness on, never answers itself with it, and is *no* when row 9's `none(Id)` uses it (`zul godozel vuzuvem.`)",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "joins.md#everything-ua", quote: "A phrase like *every dog*, and a phrase that brings in a new member (*a cat*, someone or something you haven't mentioned yet), reaches from where it stands to the end of its sentence, so whatever comes later is inside it." },
        { anchor: "joins.md#everything-ua", quote: "Which phrases take part in this order? The ones that bring in a new member." },
        { anchor: "joins.md#new-member-in-a-statement", quote: "In a statement, a noun you mention for the first time, such as *a cat*, says the claim holds of one such thing." },
        { anchor: "joins.md#new-member-in-a-command", quote: "In a command, a noun you mention for the first time, such as *a door*, asks the listener to act on one such thing, whichever one they pick." },
        { anchor: "word-reach.md#reach-sizes", quote: "Three more kinds of word reach from their place to the end of the sentence: an *every* phrase, a noun you mention for the first time, and a bound tag, which is the tag right after a phrase such as *every cat* that names each cat in turn." },
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "The join then stands for one member of its list that you aren't naming." },
        { anchor: "joins.md#everything-ua", quote: "a phrase that brings in a new member (*a cat*), reaches from where it stands to the end of its sentence" },
        { anchor: "joins.md#everything-ua", quote: "`zual godozel dogozel vayebel.` = each dog may see a different cat; `dogozel zual godozel vayebel.` = one cat that every dog sees." },
        { anchor: "joins.md#everything-ua", quote: "a phrase takes part when it brings in a new member" },
        { anchor: "joins.md#everything-ua", quote: "First-mention noun in a statement = the claim holds of one such thing" },
        { anchor: "clause.md#which-covers-which", quote: "A noun introducing someone or something new (*a dog* on first mention) takes part too: `zodozel thevemem vowurol.` = there is a dog that I doubt is walking; so put stance words before such a noun." },
        { anchor: "feelings.md#speaker-attitude", quote: "Beside a noun that brings in something new, the earlier covers the later: `dadal thevemem vumewel.` vs `thevemem dadal vumewel.`" },
        { anchor: "word-reach.md#reach-sizes", quote: "**onward**: from its place to the period, into later join clauses and the sentence a stand-in there points to: an *every* phrase, a newly mentioned noun, a bound tag, a free-standing tone mark" },
        { anchor: "word-reach.md#earlier-covers-later", quote: "an *every* phrase and a first-mention noun take part (`zual godozel dogozel vayebel.` = each dog may see a different cat; `dogozel zual godozel vayebel.` = one cat for all)" },
        { anchor: "clause.md#which-covers-which", quote: "A noun that brings someone or something new into the talk, such as *a dog* the first time you mention it, takes part in this order too." },
      ],
      // A join on -r with no items brings one in in a statement under any act (a tone mark on it, a hook's landmark on a
      // noun, one member of a clause join), which the realizer writes (frames-binder.ts).
      accept: [
        { text: "zalazun dogozel vayebel.", teach: true },
        { text: "yol vohel dohel.", teach: true },
        { text: "zual godozel dogozel vayebel.", teach: true },
        { text: "dogozel zual godozel vayebel.", teach: true },
        { text: "zazozon dar vayebel.", teach: true },
        { text: "zazozon dur vayebel.", teach: true },
        "yal ?zar vowurol.",
        "yal zodozel om blar vowurol.",
        "zar vowurol xam zazozon vezuvel.",
        { text: "zodozel thevemem vowurol.", teach: true },
        // A speaker attitude beside a first-mention noun: the earlier covers the later (feelings.md#speaker-attitude).
        { text: "dadal thevemem vumewel.", teach: true },
        { text: "thevemem dadal vumewel.", teach: true },
      ],
      reject: [],
      differ: [
        ["zual godozel dogozel vayebel.", "dogozel zual godozel vayebel."],
        ["zodozel thevemem vowurol.", "thevemem zodozel vowurol."],
        ["dadal thevemem vumewel.", "thevemem dadal vumewel."],
      ],
    },
    // The `ua` member of the join series: a binder frame that reaches to the end of its sentence (`FRAME_KEYS`, scope.ts).
    {
      id: "joinSeries.everythingBut",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "everythingBut" }],
      reads: { class: "frame:binder", family: "binder", classKey: "joinSeries:everythingBut", reach: "clause" },
      prefer: { implied: "carried", realize: "listGloss" },
      solve: [
        {
          fn: "Translator.body",
          rules: [{ head: "holds(T[X])", body: ["holds(isa(X, K))", "on(Id)"], kind: "holds" }],
          table: {
            row: 8,
            title: "Closed every kind; *no K* with the head denied",
            keys: "`joinSeries:everythingBut` + `shared:kind`; `joinSeries:not:kind` (frame:binder), step `universalInstance`; with leftovers, `universalRange`",
            anchors: "`universals-domains.md#universals-domains-generics`, `usually-vs-must.md#general-claims`",
            program: "`holds(T[X]) :- holds(isa(X, K)), on(Id).`; with the verb denied (`zual gogozel vezuvel vul.`, `zul gobozal vewobol.`) the head is `holds(neg(T[X]))`. A hinge on it runs per member, row 22. *Every K but X* (`zazozon zual gogozel vezuvel.`) adds `X != x` per leftover, each a name or a literal; under a say word that covers it, the whole is `T[every(K, but(x, ..))]`",
          },
        },
        {
          fn: "Translator.body",
          rules: [{ head: "holds(T[X])", body: ["holds(isa(X, K))", "on(Id)"], kind: "holds" }],
          table: {
            row: 88,
            title: "*Everything*, *everything but X*: any kind",
            keys: "`joinSeries:everythingBut` with no `shared:kind`, step `universalRange`",
            anchors: "`joins.md#everything-ua`, `universals-domains.md#universals-domains-generics`, `rank-joins.md#invert-u-stacks`",
            program: "`holds(T[X]) :- holds(isa(X, K)), on(Id).` with `K` a local variable: the things the log puts in some kind, the one predicate every kind shares. Each leftover (`zazozon zual vezuvel.`, each a name or a literal) adds `X != x`; the head is denied as row 8's is. Under a say word that covers it, the whole is `T[every(all)]`, with leftovers `T[every(all, but(x, ..))]`. Only on a plain claim or a say word, its list in a `/z/`, `/d/` or `/b/` role",
          },
        },
        {
          fn: "Translator.body",
          rules: [
            { head: "{ holds(T[X]) }", body: ["holds(isa(X, K))", "not holds(neg(T[X]))", "on(Id)"], kind: "choice" },
            { head: "holds(T[X])", body: ["holds(isa(X, K))", "not holds(neg(T[X]))", "switch(defaults)", "on(Id)"], kind: "holds" },
          ],
          table: {
            row: 10,
            title: "Open every kind",
            keys: "`joinSeries:everythingBut` (`zuam`) + `shared:kind`",
            anchors: "`universals-domains.md#not-every`",
            program: "`{ holds(T[X]) } :- holds(isa(X, K)), not holds(neg(T[X])), on(Id).`; with `switch(defaults)` the same body derives `holds(T[X])`",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "joins.md#everything-ua", quote: "To say *everything* or *everyone*, write a join on its own with two vowels, `u` then `a`: `zual`." },
        { anchor: "joins.md#everything-ua", quote: "*everything* / *everyone* = a standalone join with two vowels in one word, `u` then `a` (`zual`)." },
        { anchor: "joins.md#everything-ua", quote: "One item before it, in the same role = *everything but* that item" },
        { anchor: "joins.md#everything-ua", quote: "A kind after it, on `/ɡ/` = every member of that kind" },
        { anchor: "universals-domains.md#universals-domains-generics", quote: "Standalone `zual` = *everything* / *everyone*." },
        { anchor: "universals-domains.md#not-every", quote: "`zual` / `zuam` + kind + a further `/ɡ/` = property of every member, *every K is ADJ*, never *there is …* (`zual gavulul gohamul.`)." },
        { anchor: "universals-domains.md#not-every", quote: "`zuam` = same claim, exceptions left open, the everyday general claim (`zuam gogozel guzemel.` = cats are sleepy); `zual` = no exceptions (`zual gogozel guzemel.`); unsure → `zuam`." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "So the word after `blual` names its range, and the *every* phrase covers what comes after it, as `zual` does" },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "A list hosted by a relation word or a hinge" },
        { anchor: "join-relations.md#join-relations", quote: "The list means what it means in a role, so `zazozon han blalazun blual vowurol` is *Azozon walks with everyone but Alazun*." },
        { anchor: "usually-vs-must.md#general-claims", quote: "general claim (*always*, *usually*, *every*, *never*) = a universal fence (`zual` / `zuam` + kind)" },
        { anchor: "usually-vs-must.md#general-claims", quote: "Ending = exceptions allowed" },
        { anchor: "usually-vs-must.md#general-claims", quote: "Channel first, before the fence or restrictor → how you know the whole generalization" },
        { anchor: "usually-vs-must.md#general-claims", quote: "Channel after the fence or restrictor → how you know each case" },
        { anchor: "usually-vs-must.md#general-claims", quote: "Channel naming a holder → how you know the holder's view; the fence and the claim are the holder's wherever it sits" },
      ],
      accept: [
        { text: "zual", teach: true },
        { text: "zazozon zual", teach: true },
        { text: "zual godozel dogozel vayebel.", teach: true },
        "zual gwozeduyol veduyol xam zazozon gwozeduyol.",
        { text: "zuam gogozel guzemel.", teach: true },
        // Rows 8 and 88: *every K but X*, *everything*, and *everything but X* under a say word.
        "zazozon zual gogozel vezuvel.",
        "zual vezuvel.",
        "zazozon d<src/a.ts> dual varuyol hwuval.",
        // The list a relation or a hinge hosts binds as it does in a role: with items, and with a count as its shared word.
        "zohahal gaen blazozon blual.",
        "zohahal gaen blual gragel.",
        { text: "zazozon vowurol hewem blual godozel.", teach: true },
        { text: "zazozon han blalazun blual vowurol", teach: true },
      ],
      reject: [],
      differ: [
        ["zual godozel dogozel vayebel.", "dogozel zual godozel vayebel."],
        // The ending says how many exceptions the claim allows (usually-vs-must.md#general-claims).
        ["zual gogozel guzemel.", "zuam gogozel guzemel."],
        // A channel before the fence covers the whole generalization; after it, each case (usually-vs-must.md#general-claims).
        ["thugel zual gogozel vezuvel.", "zual gogozel vezuvel thugel."],
      ],
      // A channel that names a holder gives the holder's view, fence and all, wherever it sits (usually-vs-must.md#general-claims).
      same: [["thevumayan zual gogozel vezuvel.", "zual gogozel vezuvel thevumayan."]],
    },
    // ---- Rank (`o`) ----
    // The `o` member of the join series: a rank join (`CLASSES`, classes.ts).
    {
      id: "joinSeries.rankMore",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "rankMore" }],
      reads: { class: "structure", classKey: "joinSeries:rankMore", classNote: "A list term, rank" },
      solve: {
        fn: "Translator.ranked",
        heads: [{ term: "more(S, A, B)", over: "pair" }],
        table: {
          row: 17,
          title: "*More cats than dogs* with no counts; a rank of two or more (R4c decisions 1 to 3)",
          keys: "`joinSeries:rankMore` with a shared scale word",
          anchors: "`comparative-arity.md#amount-scale`, `comparatives.md#comparatives`, `comparative-arity.md#manner-scale`",
          program: "`holds(more(amount, cats, dogs))`: data, answered only when asked as said, with no link to stated counts. The scale S keeps its `/w/` degree (`dt(Key, Word, none, w(..))`). Three or more give `more(S, Xi, Xj)` for each i < j in text order; `zaol` sorts low to high, so each later name ranks higher. A rank one way and the other clash: `clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).` With a verb (`zazozon zahelan zol hahunom velunel.`) the scale is the `/h/` word and each member's act holds as row 11's. Beyond two names with no verb, only with no frame: `zom` and a denied rank stay left",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "joins.md#rank-o", quote: "When you rank items (a priority, a favorite, *A before B*), write them in that order, then a join with vowel `o`: the earlier item outranks the later one." },
        { anchor: "joins.md#rank-o", quote: "rank (a priority, a favorite, *A before B*) = the items in rank order, then a join with vowel `o`; the earlier item outranks the later" },
        { anchor: "joins.md#rank-o", quote: "One item: closed `zol` = *only X matters*" },
        { anchor: "comparatives.md#comparatives", quote: "both names, then the rank join `zol` (vowel `o`), then the adjective they share on `/ɡ/`; the first name ranks higher on that quality" },
        { anchor: "comparatives.md#superlatives-zol-one-name", quote: "With no adjective, `zazozon zol` = only Azozon matters." },
        { anchor: "comparatives.md#comparatives", quote: "Write both names, then **`zol`**, then the adjective they share (`/ɡ/`), and the first name ranks higher on that quality than the second." },
        { anchor: "comparatives.md#superlatives-zol-one-name", quote: "On the Joins page, one name and `zol` with nothing after them, `zazozon zol`, means *only Azozon matters*." },
      ],
      accept: [{ text: "zedudal zogudal zol", teach: true }, { text: "zogudal zedudal zol", teach: true }, { text: "zazozon zol", teach: true }],
      reject: [],
      differ: [["zedudal zogudal zol", "zogudal zedudal zol"], ["zazozon zol vowurol.", "zazozon zom vowurol."]],
    },
    // ---- Unspecified member (`-r`) ----
    // `-x` after a join's `-r` on `/z/` `/d/` `/b/`: an unspecified group. No slot field holds the plural `-x`.
    {
      id: "join.plural",
      idKey: "wordFamily:joinMarker",
      shape: "word",
      summary: "-x after a join -r: some ones (zarx)",
      slots: [{ set: "parser.JOIN_SERIES", roles: ["subject", "object", "extraNoun"], endings: ["resume"] }],
      prefer: { realize: "unspecifiedMemberOf" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "When English says *some of them* or *some people*, more than one, add [`-x`](plurality.md#associative), the ending that turns one into a group, after the `-r`." },
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "The join then stands for a group of members you aren't naming." },
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "More than one (*some of them*, *some people*) = `-x` after the `-r` (`zarx`)" },
      ],
      accept: [{ text: "zarx vowurol.", teach: true }, { text: "zazozon zalazun zahelan zarx vowurol.", teach: true }, "darx vayebel."],
      reject: [],
    },
    // `-x` on a `/v/` join word, alone (`zayan varx.`) or closing a verb list (`vezuvel vowurol valx`): a collective verb,
    // one shared act, as a verb's own `-x` is (`collective`, steps.ts: the list's `values.plural`). No slot field holds
    // the plural `-x`.
    {
      id: "join.plural.verb",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", roles: ["verb"] }],
      status: "allowed",
      cite: [
        { anchor: "collectives.md#verbs-v", quote: "A `/v/` join word is a verb too, so it takes the same `-x`: `zayan varx.` is *we do something together*, and `zayan valx.` is *we do nothing together*." },
        { anchor: "collectives.md#verbs-v", quote: "A `/v/` join word takes it too (`zayan varx.`, `zayan valx.`)." },
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "after any ending on `/v/` = one shared act (`zayan varx.`, `zayan valx.`)" },
      ],
      accept: [{ text: "zayan varx.", teach: true }, { text: "zayan valx.", teach: true }, "zazozon zalazun zal vezuvel vowurol valx.", "zazozon zalazun zal vezuvel vowurol varx."],
      reject: [],
      differ: [
        ["zayan varx.", "zayan var."],
        ["zazozon zalazun zal vezuvel vowurol valx.", "zazozon zalazun zal vezuvel vowurol val."],
      ],
    },
    // Reserved (unassigned-reserved.md, Joins): `-x` on a join takes `-r` on `/z/` `/d/` `/b/`, or any ending on `/v/`,
    // as on a list verb. The rejected words: a plural join on `/z/` `/d/` `/b/` with an ending other than `-r` (a stand-in's
    // `-rl` included), or on `/g/` `/h/` `/w/` `/th/` `/x/` `/y/`; the site (`enforceWord`) reads the slots.
    {
      id: "joinPlural",
      shape: "word",
      rejection: "joinPlural",
      slotsList: "rejected",
      slots: [
        { roles: ["subject", "object", "extraNoun"], notEndings: ["resume"], set: "parser.JOIN_SERIES", plural: true },
        { roles: ["adjective", "adverb", "nextDescriber", "stance", "joiner", "act"], set: "parser.JOIN_SERIES", plural: true },
      ],
      status: "open",
      note: "On an empty set **-x** contradicts the **-l** (*several nobodies*), and on a universal it repeats it; a named package with associates has no job yet.",
      message: "a join takes -x after -r on /z/ /d/ /b/ (`zarx`, some ones), or on /v/ for one shared act (`varx`)",
      site: "joins.md#unspecified-member-r-phrase",
      cite: [
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "On a `/z/`, `/d/` or `/b/` join, `-x` goes after `-r` only." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in takes no `-x` either: it stands for what a sentence says, which is not a group, so `darlx` is not a word." },
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "on a `/z/` `/d/` `/b/` join, `-x` goes after `-r` only" },
        { anchor: "stand-in-vowels.md#stand-in", quote: "No `-x` on a stand-in (`darlx`): what a sentence says is not a group." },
      ],
      accept: [{ text: "zarx vowurol.", teach: true }, "darx vayebel.", "zazozon varx.", "zazozon vezuvel vowurol valx.", "zazozon daledel vanx."],
      reject: ["zalx vowurol.", "zamx vowurol.", "zanx vowurol.", "darlx"],
    },
    // Retired (D-69): `-n` on the neutral root, in any slot (enforce-retired.ts, a `word:` test on the root). No slot
    // field names a closed root, so the predicate names the code.
    {
      id: "retiredSomeone",
      shape: "word",
      retired: true,
      predicate: "retiredSomeone",
      status: "closed",
      decision: "D-69",
      advice: "For *someone*, use `zeyel zar`, or the tag `zwal` when you will return to them.",
      site: "joins.md#unspecified-member-r-phrase",
      accept: ["zeyel zar"],
      reject: ["zumen vowurol.", "zazozon dumen vayebel.", "xumen.", "zumenx vowurol."],
    },
    // ---- Clause joins (`/x/`) ----
    // An `/x/` join between two clauses (`midJoin`, clause-rules.ts). A repeated join word keeps one flat list; a new
    // one closes everything before it as one group on the left (`joinClauseItems`, sentence-build.ts). No position
    // names *between two clauses* and no field holds the grouping: see jn2.md, Fields.
    {
      id: "sentence.clause.midJoin",
      shape: "placement",
      summary: "/x/ join between clauses",
      slots: [{ roles: ["joiner"], set: "parser.JOIN_SERIES" }],
      reads: {
        class: "structure",
        classKey: "unit:clauseCoord",
        classNote: "One reading per member (rule 1); the join itself is read by its `joinSeries` row",
      },
      prefer: { realize: "clauseJoinGloss" },
      solve: [
        {
          fn: "clauseList",
          rules: [{ head: "holds(then(E1, E2))", body: ["on(Id)"], kind: "holds" }],
          table: {
            row: 50,
            title: "A clause sequence: `xan` claims each clause, `xun` denies the later one",
            keys: "`clauseJoin` (a clause list, series `a`, ending `-n`)",
            anchors: "`clause-sequence.md#clause-sequence`",
            program: "Rows 1 and 2 on each member, under the outer reading's `on(Id)` (`zazozon vehohel xun zazozor vowurol.`: `ehohe(z(azozo))`, `neg(owuro(z(azozo)))`), and for each `xan` step the data `holds(then(E1, E2)) :- on(Id).`, kept apart from `while` and `cause` (`zazozon vehohel xan zazozor vowurol.`: `then(ehohe(z(azozo)),owuro(z(azozo)))`); `xun` adds no `then`, nor does a `xan` step to or from a clause denied on its verb, which did not happen (`zazozon vehohel xan zazozor vowurol vul.` says the same as with `xun`). A sequence question asks each member (a `xun` member's denial) and each `xan` step's `then`: asked back it is yes, in the other order unknown; asked with `yel`, the act word is the outer reading's alone (no member holds a copy) and is stripped, so it asks the same (the `?` form stays left: its tone frame has no row). Only when the outer reading holds nothing but the list, and each member has a row and no frame but first mentions and a statement act word (row 52). Each member's first mentions are its own, `nm` on the member's id as *Things* in [encoding](#encoding) says (`zazozon dodozel vayebel xan zalazun dabedal vayebel.`: `nm(\"t:0.0/m0\",d)`, `nm(\"t:0.0/m1\",d)`), and a later member's resume binds the earlier member's (`zazozon dodozel vayebel xan zodozer veruvol.`: `eruvo(z(nm(\"t:0.0/m0\",d)))`). A member that is a list is a group (row 62), and the sequence is written over its members' terms. An *and* list or a sequence as a step is each of its clauses, and the step names each clause it ends on; a denial as a step denies each of its clauses, and it and the later side of a `xun` list name no event, so no `then` is written to or from them (`zazozon vehohel xan { zalazun vowurol xul zahelan veruvol }.`: `ehohe(z(azozo))`, `neg(owuro(z(alazu)))`, `neg(eruvo(z(ahela)))`, and no `then`). A sequence inside an item of an *or* list or a denial is part of that group's term: its clauses and its steps hold under the group, `holds(then(E1, E2)) :- holds(grp(Id, K)), on(Id).`, and a `xun` list there is its first clause and its later one denied (`zazozon vehohel xun zalazun vowurol xel zahelan veruvol.`: `holds(neg(owuro(z(alazu)))) :- holds(grp(Id,1)), on(Id).`); after a speech-act verb the sequence is the sentence's group (row 64). Left: a `xun` list with a list as a member (`zazozon vehohel xan zalazun vowurol xun zahelan veruvol.`)",
          },
        },
        {
          fn: "clauseList",
          table: {
            row: 62,
            title: "A set join between clauses: `xal` / `xam` claim each, `xel` / `xem` / `xael` / `xaem` choose, `xul` / `xum` deny each; a group is one member, and a group of any job is the one term `grp(Id, K)` as an option or a denied item",
            keys: "`clauseJoin` (a clause list, series `a`, `e`, `ae` or `u`, ending `-l` or `-m`; or a nested list in a sequence)",
            anchors: "`joins.md#clause-joins`, `set-joins.md#and-or-and-denying-a-whole-list`, `scope-islands.md#clause-groups`",
            program: "`xal` / `xam`: row 1 on each member (`zazozon vowurol xal zalazun veruvol.`: `holds(owuro(z(azozo)))`, `holds(eruvo(z(alazu)))`). `xel`, `xem`, `xael`, `xaem`: row 8 with each clause an item `i(Id, K)` (`zalazun vozumul xel zahelan varal.`: `{ holds(ozumu(z(alazu))) }`, `clash(noneof(Id))`, one held denies the other). `xul` / `xum`: row 2 on each member. A group (a list on the left, or an island) is one member of the list around it; a nested *or* list is keyed `Id/lN`. An item of an *or* list or a denial is a term, whatever it is. A plain clause is its claim. A clause with a denial on its verb (`vul`, or `xun` before it) is its claim said denied: its choice is its denial, and a claim of it denies the item (`zazozon vowurol xel zalazun veruvol vul.`: `{ holds(neg(eruvo(z(alazu)))) }`). A group of any job (an *and* list, a sequence, a `xun` list, an *or* list or a denial) is the one term `grp(Id, K)`, `K` the item's number, which row 8's bounds and row 2 take as they take a clause, its slot `i(Id, K)` fitting only that term (`zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.`: `{ holds(grp(Id,2)) }`; `zalazun veruvol xal zahelan vezuvel xul zazozon vowurol.`: `holds(neg(grp(Id,1)))`). The group's own items are keyed by its term, `i(grp(Id,K),J)`, and a group inside it is `grp(grp(Id,K),J)`, so nesting adds no predicate. The group's rules say what its term means. An *and* list, a sequence, a `xun` list and a denial are one conjunction, the lists among them that are no *or* list flattened and a denial's clauses said denied: `holds(M) :- holds(grp(Id,K)), on(Id).` for each item as it is said and each `then` step (`zazozon vehohel xun zalazun vowurol xel zahelan veruvol.`: `holds(neg(owuro(z(alazu)))) :- holds(grp(Id,1)), on(Id).`), `holds(grp(Id,K)) :- fits(i(grp(Id,K),1),P1), holds(P1), …, on(Id).` over them all, one item the other way denies the group (`holds(neg(grp(Id,K))) :- fits(N1,i(grp(Id,K),1)), holds(neg(N1)), on(Id).`), and of a denied group with no step every item but one as said turns the last; a denied sequence may fail by its order alone, so it turns no item. An *or* list as a group is row 8 under the group: its choices and bounds have `holds(grp(Id,K))` in their body, and `some` and `noneof` are keyed by the group's term (`zazozon vowurol xel { zalazun veruvol xael zahelan vezuvel }.`: `{ holds(eruvo(z(alazu))) } :- holds(grp(Id,2)), on(Id).`, `clash(noneof(grp(Id,2))) :- holds(grp(Id,2)), not some(grp(Id,2)), on(Id).`). That group holds from one item held (`xael`, `xaem`), or from one held with every other denied (`xel`, `xem`), and for `xem` from every item denied; it is denied from every item denied (not `xem`) or from two held (`xel`, `xem`); and a denied `xael` / `xaem` group denies each item. A `then` step to or from a group names each clause it ends on: every clause of an *and* group, the nearer end of a sequence, and the item of an *or* list that holds (`zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.`: `holds(then(ehohe(z(azozo)),R1)) :- fits(i(Id,1),R1), holds(R1), on(Id).`); an item of that list that is a group gives its own ends under the group (`zazozon vehohel xan { zalazun veruvol xal zahelan vezuvel xel zazozon vowurol }.`: `holds(then(ehohe(z(azozo)),eruvo(z(alazu)))) :- holds(grp(Id,1)), on(Id).`), and a denial, the later side of a `xun` list and a denied clause name no event. A joined sentence after a speech-act verb is such a group too (row 64). Left: an item with a first mention, a link or a list other than its verb's denial; a sequence in a group with a step that is not a clause; what a denied `xel` / `xem` group says of its items; a denial with a group as an item, asked back (*unknown*); `xen` and the rank joins with clause items",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "joins.md#clause-joins", quote: "To join two whole clauses (*Azozon walks and Alazun runs*), use a join that starts with `x`, and put it between them: first clause, join, second clause." },
        { anchor: "joins.md#clause-joins", quote: "Repeating the same join word keeps the list flat, as in the three clauses above." },
        { anchor: "joins.md#clause-joins", quote: "A different join word closes everything before it as one group." },
        { anchor: "joins.md#clause-joins", quote: "As a pattern, `A xel B xal C` is *(A or B) and C*, so a group is always on the left." },
        { anchor: "joins.md#clause-joins", quote: "joining whole clauses = a join that starts with `x`, placed between the clauses: first clause, join, second clause" },
        { anchor: "joins.md#clause-joins", quote: "repeating the same join word keeps the list flat" },
        { anchor: "joins.md#clause-joins", quote: "Each joined clause is a claim of its own" },
        { anchor: "clause-sequence.md#clause-sequence", quote: "events told in time order (*and then*) = ending `-n` on a clause join (`/x/`): `xan`, placed between the clauses like every clause join" },
        { anchor: "clause-sequence.md#clause-sequence", quote: "`xan` says the clauses happened in the order told" },
        { anchor: "clause-sequence.md#clause-sequence", quote: "`zazozon vehohel xun zazozor vowurol.` = A, and after it B does not happen" },
        { anchor: "clause-sequence.md#clause-sequence", quote: "A clause denied with `vul` did not happen → `xan` before or after it puts nothing in order, it adds the denial" },
        { anchor: "list-structure.md#fence-nesting", quote: "only the join word's place differs: between clauses, not after them" },
        { anchor: "set-joins.md#named-phrase-n", quote: "clause `xan` = *and then* (`zazozon vowurol xan zalazun veruvol.`), not a named list" },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "all clauses share one speech act" },
        { anchor: "list-verbs.md#list-verbs", quote: "`/x/` forms connect clauses and keep one speech act" },
        { anchor: "try.md#fallback", quote: "*try A; failing that, B* = clause join `xen` between the attempt and the backup" },
        { anchor: "clause-sequence.md#clause-sequence", quote: "Like every clause join, it goes [between](joins.md#clause-joins) the clauses: first clause, join, second clause." },
      ],
      noTeaching: {
        "list-structure.md#fence-nesting": "The section states the clause-join grouping rule only to point at joins.md#clause-joins and shows no clause join; the row's teaching witnesses stand there.",
      },
      accept: [
        { text: "zazozon vowurol xam zalazun veruvol.", teach: true },
        { text: "zazozon vowurol xel zalazun veruvol xel zahelan vezuvel.", teach: true },
        { text: "zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.", teach: true },
        { text: "zazozon vehohel xan zazozor vowurol.", teach: true },
        { text: "zazozon vowurol xan zalazun veruvol.", teach: true },
        { text: "zazozon howar vowurol xen zazozor vozuyel.", teach: true },
      ],
      reject: [],
      // The act word's frame is the sentence's and no member holds a copy, so a statement word said or left out reads the same.
      same: [["yal vehohel xan vowurol.", "vehohel xan vowurol."]],
      differ: [["zazozon vehohel xam zalazun vowurol.", "zazozon vehohel xan zalazun vowurol."]],
    },
    // A join word with no clause before it is a clause of its own (the stand-in item, sentence-build.ts), alone or as one
    // item of a clause list.
    {
      id: "sentence.clauseItem.standIn",
      idKey: "unit:clauseCoord",
      shape: "placement",
      summary: "standalone /x/ join as a stand-in clause",
      slots: [{ roles: ["joiner"], set: "parser.JOIN_SERIES" }],
      prefer: { realize: "clauseOfItsOwn" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#clause-joins", quote: "A join word with no clause before it stands for a clause of its own: `xal.` *nothing happened*, `xar` *something happened*, `xur` *something else happened*, `xual` *everything happened*." },
        { anchor: "joins.md#clause-joins", quote: "That join word can also be one item of a clause list:" },
        { anchor: "joins.md#clause-joins", quote: "A join word with no clause before it stands for a clause of its own" },
      ],
      accept: [{ text: "xal.", teach: true }, { text: "xar.", teach: true }, { text: "xur.", teach: true }, { text: "xual.", teach: true }, { text: "zazozon vowurol xam xar.", teach: true }, { text: "zazozon vowurol xel xal.", teach: true }, { text: "zazozon vowurol xol xur.", teach: true }],
      reject: [],
    },
    // An `/x/` join at the start of a sentence takes the whole sentence and links the one before (`crossJoin`,
    // clause-rules.ts). It parses with no sentence before it too (`xul zazozon vowurol.`): see `clauseSingleItem`.
    {
      id: "sentence.bodyClause.crossJoin",
      idKey: "unit:clauseCoord",
      shape: "placement",
      summary: "/x/ join linking the prior sentence to this one",
      slots: [{ roles: ["joiner"], set: "parser.JOIN_SERIES" }],
      at: ["sentenceStart"],
      status: "allowed",
      cite: [
        { anchor: "joins.md#clause-joins", quote: "To put a group last, end the sentence and start the next one with the join." },
        { anchor: "joins.md#clause-joins", quote: "The join takes the whole next sentence:" },
        { anchor: "joins.md#clause-joins", quote: "To put a group last, end the sentence and start the next one with the join, which then takes the whole next sentence" },
      ],
      accept: [{ text: "zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.", teach: true }, "zahelan veruvol. xul zazozon vowurol."],
      reject: [],
    },
    // A clause list whose last join has no clause after it (enforce-structure.ts, the `clauseCoord` case). A join at the
    // start of a sentence is a `crossJoin`, so `xul zazozon vowurol.` parses (jn2.md, difference 1).
    {
      id: "clauseSingleItem",
      shape: "partner",
      rejection: "clauseSingleItem",
      slots: [{ roles: ["joiner"], set: "parser.JOIN_SERIES" }],
      at: ["afterListJoin"],
      partner: { side: "after", need: "required", adjacent: true, slot: {}, scope: "clause" },
      status: "closed",
      decision: "D-39",
      advice: "To deny or single out one clause, put the join on its verb or noun (`vowurol vul`, `zazozon zal`).",
      message: "a clause join goes between two clauses; to deny or focus one clause, put the join on its verb or noun (vul, zal)",
      cite: [
        { anchor: "joins.md#clause-joins", quote: "A clause join never sits on one clause alone inside a sentence." },
        { anchor: "joins.md#clause-joins", quote: "To deny or single out one clause, put the join on the part you mean: `vowurol vul` *does not walk*, `zazozon zal` *only Azozon*." },
        { anchor: "joins.md#right-close", quote: "a clause join (`x`) goes between its clauses" },
        { anchor: "joins.md#clause-joins", quote: "joining whole clauses = a join that starts with `x`, placed between the clauses" },
        { anchor: "joins.md#clause-joins", quote: "A clause join never sits on one clause alone inside a sentence: to deny or single out, put the join on the part you mean" },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "clause `/x/` joins have standalone and stand-in readings but no single-item one" },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "one for whole clauses starts `x` and goes between the clauses" },
        { anchor: "joins.md#right-close", quote: "Whole clauses are the one exception to the join coming last: their join, which starts with `x`, goes between them." },
      ],
      accept: [{ text: "zazozon vowurol xam zalazun veruvol.", teach: true }, { text: "zazozon vowurol xam xar.", teach: true }, "zahelan veruvol. xul zazozon vowurol."],
      reject: ["zazozon vowurol xul.", "zazozon vowurol xal."],
    },
    // Reserved (unassigned-reserved.md, Joins): *everything but* / *anything but* (`ua`, `ue`) and a join on `-r` with
    // a clause after it, between two clauses or opening a sentence. No position names *between two clauses*, so the
    // sites read the slots: the `clauseCoord` case (enforce-structure.ts) for a join with a clause after it, and the
    // body's linker (enforce.ts). The same word with no clause after it is `sentence.clauseItem.standIn`.
    {
      id: "clauseJoinSeries",
      shape: "word",
      rejection: "clauseJoinSeries",
      slots: [
        { roles: ["joiner"], set: "parser.JOIN_SERIES", roots: ["everythingBut", "anythingBut"], endings: ["concrete", "abstract"] },
        { roles: ["joiner"], set: "parser.JOIN_SERIES", endings: ["resume"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "No reading is guessable between two clauses: *everything but* and *anything but* leave one item out of a kind, and one clause names no kind the other could be left out of; a join on `-r` stands for a member nobody names, which between clauses is already the clause of its own (`xam xar`).",
      advice: "For a choice between clauses, use `xel`; for *and something else happened*, `xam xar`.",
      message: "`xual`, `xuel` and a clause join on -r (`xar`, `xur`) join no clauses: each only stands for a clause of its own (`xual.`, `zazozon vowurol xam xar.`); for a choice between clauses use `xel`",
      cite: [
        { anchor: "joins.md#clause-joins", quote: "Join words that end in `-r`, and `xual`, only stand for a clause this way: they never join two clauses." },
        { anchor: "joins.md#clause-joins", quote: "Put one between two clauses, or first in a sentence with a clause right after it, and the sentence has no reading." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "The `ua` and `ue` words on `x`, and the `x` words on `-r`, don't go between two clauses: each only stands for a clause of its own ([clause joins](/joins#clause-joins))." },
        { anchor: "joins.md#clause-joins", quote: "A join word on `-r` (`xar`, `xur`) and `xual` only stand for a clause and never join two: between two clauses, or first in a sentence with a clause right after, = not a sentence." },
      ],
      accept: ["xual.", "zazozon vowurol xam xar.", "zazozon vowurol xam xual.", "xual ul zazozon vowurol.", "zazozon vowurol xel zalazun veruvol."],
      reject: [
        "zazozon vowurol xual zalazun veruvol.",
        "zazozon vowurol xuam zalazun veruvol.",
        "zazozon vowurol xuel zalazun veruvol.",
        "zazozon vowurol xuem zalazun veruvol.",
        "zazozon vowurol xar zalazun veruvol.",
        "zazozon vowurol xer zalazun veruvol.",
        "zazozon vowurol xor zalazun veruvol.",
        "zazozon vowurol xur zalazun veruvol.",
        "zazozon vowurol xual xar.",
        "zazozon vowurol xal zalazun veruvol xual zahelan vezuvel.",
        "zazozon vowurol. xual zalazun veruvol.",
        "zazozon vowurol. xar zalazun veruvol.",
        "xar zalazun veruvol.",
      ],
    },
    // ---- clause-sequence.md: Sequence (`-n`, clause only) ----
    // Reserved (unassigned-reserved.md, Joins): `-n` on an `/x/` join only in the series of `parser.SEQUENCE_SERIES`
    // (`enforceSequenceSeries`, enforce-word.ts). No slot field says *not in a set*, so the slots list the five other
    // series.
    {
      id: "sequenceSeries",
      shape: "word",
      rejection: "sequenceSeries",
      slots: [
        { roles: ["joiner"], set: "parser.JOIN_SERIES", root: "rankMore", endings: ["named"] },
        { roles: ["joiner"], set: "parser.JOIN_SERIES", root: "everythingBut", endings: ["named"] },
        { roles: ["joiner"], set: "parser.JOIN_SERIES", root: "anythingBut", endings: ["named"] },
        { roles: ["joiner"], set: "parser.JOIN_SERIES", root: "inOrder", endings: ["named"] },
        { roles: ["joiner"], set: "parser.JOIN_SERIES", root: "equalRank", endings: ["named"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "No reading is guessable: `xon` and `xaon` put rank or order into a sequence that is already ordered, `xoen` could be *at the same time* or *in either order*, and `xuan` / `xuen` (*everything but* / *anything but*) have no clause job. `xon` is also a departure mark after a name.",
      advice: "For *and then*, use `xan`.",
      message: "sequence -n is on `xan` `xen` `xun` `xaen` `xuon` only; the other clause joins (`xon`, `xuan`, `xuen`, `xaon`, `xoen`) have no -n reading",
      cite: [
        { anchor: "clause-sequence.md#clause-sequence", quote: "Only these three one-vowel joins take the sequence `-n`, and two two-vowel ones come later." },
        { anchor: "clause-sequence.md#clause-sequence", quote: "Other clause joins have no sequence `-n`: `xon` and `xuan` can't go between clauses, so for *and then* write `xan`." },
        { anchor: "clause-sequence.md#clause-sequence", quote: "Only these three one-vowel joins (and two two-vowel ones later) take sequence `-n`; `xon` / `xuan` between clauses have no reading (`sequenceSeries`)." },
        { anchor: "list-verbs.md#list-verbs", quote: "Clause sequence exists for `xan`, `xen`, `xun`, `xaen`, `xuon` only." },
      ],
      accept: [{ text: "zazozon vehohel xan zazozor vowurol.", teach: true }, { text: "zazozon vowurol xen zazozor veruvol.", teach: true }, { text: "zazozon vehohel xun zazozor vowurol.", teach: true }],
      reject: [
        "zazozon vehohel xon zazozor vowurol.",
        "zazozon vehohel xuan zazozor vowurol.",
        "zazozon vehohel xuen zazozor vowurol.",
        "zazozon vehohel xaon zazozor vowurol.",
        "zazozon vehohel xoen zazozor vowurol.",
      ],
    },
  ],
  prose: {
    judged: ["joins.md", "clause-sequence.md"],
    noise: [
      { anchor: "joins.md#right-close", quote: "That is the **grouping rule**, the same for every join: a join takes every item back to the last fence.", why: "It states the grouping the right-close list rows build; no row field counts fences, and no form is ruled out." },
      { anchor: "joins.md#right-close", quote: "So a group always sits on the left.", why: "A consequence of the grouping rule; no form is ruled out." },
      { anchor: "joins.md#clause-joins", quote: "Clause joins follow the same [grouping rule](#right-close) as every other join.", why: "It points to the grouping rule; it states no rule of its own." },
      { anchor: "joins.md#joins", quote: "Sometimes you only care that the items belong together, with no ranking among them (*and*, *or*, *not*): that is a **set**.", why: "It names the set joins; no form is ruled out." },
      { anchor: "joins.md#everything-ua", quote: "A kind after it, on `/ɡ/`, gives you *every* member of that kind:", why: "It gives the reading of `ua` with a kind; no form is ruled out." },
      { anchor: "joins.md#everything-ua", quote: "When it comes after *every dog*, each dog can have its own cat, and when it comes first, it's one cat for all the dogs:", why: "It reads the pair of examples; it states no rule on forms." },
      { anchor: "joins.md#everything-ua", quote: "Who did what never changes: in both, the dogs see and the cat is seen.", why: "It reads the pair of examples; it states no rule on forms." },
      { anchor: "joins.md#everything-ua", quote: "With only one such phrase in the sentence, the order changes nothing.", why: "A consequence of the reach rule for readings; no form is ruled out." },
      { anchor: "joins.md#rank-o", quote: "With one item, closed `zol` means *only X matters*, and open `zom` means *X first* or *mainly X*:", why: "It gives the single-item readings of `o`; no form is ruled out." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "A row of adjectives needs no join, but it can still close with one.", why: "It says two forms are both allowed; no form is ruled out." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "This table collects the readings for a join with only one item before it, or none.", why: "It introduces the readings table; no form is ruled out." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "In the single-item rows for `a`, `e` and `o`, `-l` makes that one item the whole list", why: "It gives readings by ending; no form is ruled out." },
      { anchor: "joins.md#clause-joins", quote: "Every other join closes its list on the right, so why not this one?", why: "A question that motivates the position; it states no rule of its own." },
      { anchor: "joins.md#clause-joins", quote: "A clause is long, and if the join came only at the end, you'd hold two whole sentences in mind before you learned how they relate.", why: "The reason for the position; it states no rule on forms." },
      { anchor: "joins.md#clause-joins", quote: "The act word at the start of the turn is about every clause in it, but a stance word sits in one clause and is about that clause alone.", why: "It gives what each joined clause's words cover, a reading; no form is ruled out." },
      { anchor: "joins.md#clause-joins", quote: "In `thevemem zazozon vowurol xam zalazun veruvol.` the doubt is only about Azozon walking.", why: "It reads the example; it states no rule on forms." },
      { anchor: "joins.md#beginner-english-to-ageben", quote: "*only Azozon matters*", why: "A practice prompt in English; it states no rule." },
      { anchor: "joins.md#beginner-ageben-to-english", quote: "*There is a mango that every ant sees.*", why: "A practice answer in English; it states no rule." },
      { anchor: "joins.md#beginner-ageben-to-english", quote: "The mango stands first, so it covers *every ant*: one mango serves for all of them.", why: "A practice answer restating joins.md#everything-ua; no new rule." },
      { anchor: "joins.md#beginner-fix-it", quote: "With no verb and no join, only the last `/ɡ/` word is the claim", why: "A fix-it answer giving a reading; no form is ruled out." },
      { anchor: "clause-sequence.md#clause-sequence", quote: "Like every clause join, it goes [between](joins.md#clause-joins) the clauses: first clause, join, second clause.", why: "It restates joins.md#clause-joins (the `sentence.clause.midJoin` row); no new rule." },
      { anchor: "clause-sequence.md#clause-sequence", quote: "The later clause applies only if the one before it fails, so exactly one of them holds, and the first is the one you prefer.", why: "It gives the reading of `xen`; no form is ruled out." },
    ],
    pending: [
      { anchor: "joins.md#clause-joins", quote: "Every clause joined in the same sentence belongs to the dependent clause, so a clause meant for the main sentence starts a new sentence too, or, with an `e` join, goes first.", why: "No field states where a stand-in's dependent ends (the rest of its sentence)." },
    ],
  },
  summaries: {
    judged: ["joins.md", "clause-sequence.md"],
    noise: [
      { anchor: "joins.md#and-lists-a", quote: "Command + a list in one role = the act once for each member, in the order listed; the order says who goes first, not who matters more", why: "It gives the reading of a command over a list; no form is ruled out." },
      { anchor: "joins.md#and-lists-a", quote: "Cue: `a` ≈ add; same `a` as the root tail of a thing that holds or gathers.", why: "A mnemonic for the vowel; it states no rule." },
      { anchor: "joins.md#choice-e", quote: "Cue: `e` ≈ choice; same `e` as the root tail of one whole thing: the choice keeps one item.", why: "A mnemonic for the vowel; it states no rule." },
      { anchor: "joins.md#standalone-phrase", quote: "2+ = ordinary *and* / *or*.", why: "It gives the reading of a join with two or more items; no form is ruled out." },
      { anchor: "joins.md#standalone-phrase", quote: "The rule: one item = the join sets it against the unlisted rest by its vowel's job; no items = the vowel's job on an empty list", why: "It gives the reading of a join with one item or none, which the arity grid (arity.ts) holds; no form is ruled out." },
      { anchor: "joins.md#negation-u", quote: "Cue: `u` ≈ undo; same `u` as the root tail of a thing that takes away or works against something.", why: "A mnemonic for the vowel; it states no rule." },
      { anchor: "joins.md#everything-ua", quote: "Who did what never changes; with one such phrase the order changes nothing.", why: "A consequence of the reach rule for readings; no form is ruled out." },
      { anchor: "joins.md#everything-ua", quote: "Command + `zual` and a kind = each one of that kind there when the command is given; one that arrives later isn't covered", why: "It gives the reading of `zual` in a command; no form is ruled out." },
      { anchor: "joins.md#everything-ua", quote: "Cue: `u` ≈ undo, then `a` ≈ add.", why: "A mnemonic for the vowels; it states no rule." },
      { anchor: "joins.md#rank-o", quote: "`a` / `e` / `u` joins are set joins: the items share a role as a group and their order ranks nothing.", why: "It names the set joins and says they read no rank; no form is ruled out." },
      { anchor: "joins.md#rank-o", quote: "*Before* = matters more, not a numbered place in a count.", why: "It glosses what a rank means; no form is ruled out." },
      { anchor: "joins.md#rank-o", quote: "Cue: `o` ≈ rank; same `o` as the root tail of a thing that follows an order or a path.", why: "A mnemonic for the vowel; it states no rule." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "*something* / *someone* / *one of these* without saying which = ending `-r` on a join: the join stands for one member of its list that you are not naming", why: "It gives the reading of `-r` on a join; no form is ruled out." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "The vowel keeps its meaning: `zar` *something*, `zer` *anything* (any one option of a menu), `zor` *whatever ranks highest*, `zur` *something else*", why: "It glosses each vowel's `-r` word; no form is ruled out." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "Near misses: on a content word, `-r` resumes the last match", why: "It contrasts the join's `-r` with the resume and stand-in endings, whose rows cite pronouns.md and dependents.md; it states no rule of its own." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "Table of join vowels.", why: "It points to the table; it states no rule." },
      { anchor: "joins.md#unspecified-member-r-phrase", quote: "Readings with one item or none: a generated table of the Beginner cells", why: "It points to the generated readings table (arity.ts); the `-m` reading it repeats is backed at joins.md#standalone-phrase." },
      { anchor: "joins.md#clause-joins", quote: "Command = asks for each clause in it, and the join says how", why: "It gives the reading of a clause join in a command; no form is ruled out." },
      { anchor: "joins.md#clause-joins", quote: "Near miss: a sentence linker (*therefore*, *however*) also starts the next sentence but is a content word with its own meaning.", why: "It contrasts clause joins with sentence linkers, which speech-moves.md teaches; it states no rule of its own." },
      { anchor: "clause-sequence.md#clause-sequence", quote: "On a join, `-n` makes one fixed unit (joins#join-endings); on a clause join that unit is the sequence, not a name.", why: "It glosses what `-n` means on a clause join and points to the endings box; no form is ruled out." },
      { anchor: "clause-sequence.md#clause-sequence", quote: "Near miss: on a clause join `-n` orders the clauses and does not mark a name.", why: "It restates the sentence before as a contrast with a name's `-n`; it states no rule of its own." },
    ],
    pending: [
      { anchor: "joins.md#everything-ua", quote: "The reach runs on into the sentence a stand-in in it points to", why: "The engine reads it so (the stand-in's sentence nests under the binder frame), but no reach value states a reach that runs past the period into a stand-in's sentence." },
      { anchor: "joins.md#clause-joins", quote: "After a stand-in (`derl`, `blarl`), every clause joined in the same sentence belongs to the dependent clause", why: "No field states where a stand-in's dependent ends (the rest of its sentence)." },
    ],
  },
} satisfies GrammarFile;
