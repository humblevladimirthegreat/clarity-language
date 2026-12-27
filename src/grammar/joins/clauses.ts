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
          program: "`nm(Id, P)` with `holds(isa(nm(Id, P), K)) :- on(Id).` and its count and details. A SHARED `/ɡ/` adjective after an *and* list of first-mention nouns is a detail of each, `detail(nm(Id, P), D)` (`zodozel zogozel zal gamayam vowurol.`); on named members with no verb it is each one's kind, `holds(isa(X, K))` through row 11 (`zazozon zalazun zal gamayam.`, as `zazozon gamayam.`). A denial *not … a dog* takes row 2 on the root's kind. One of a name (`-ln`, `proper-names.md#name-instance--ln`) is a first mention too, of the name's kind: `zalazun dazozoln vayebel.` writes `nm(Id, d)` with `isa(nm(Id, d), azozo)`, never the named one's constant, so *does Alazun see Azozon?* is unknown. Beside a universal, only a noun that covers it is a first mention (`dogozel zual godozel vayebel.`, one cat for every dog; translate-cover.ts), and one after it is its kind. **Existence** (`predication.md#existence`): every first mention's `isa(nm(Id, P), K)` is pooled with the claim *there is K* (`z` alone, no verb), so any clause with a new dog answers `yel zodozel vuzuvem.`. A `vuzuvem` clause on a new noun (`existenceClaim`) is that claim, its term the witness itself (`zodozel vuzuvem.`); on a name it keeps its verb (`zalazun vuzuvem.`). An existence question keeps its witness on, never answers itself with it, and is *no* when row 9's `none(Id)` uses it (`zul godozel vuzuvem.`)",
        },
      },
      truth: [
        { says: "{K:z} {P}.", truth: { any: "X", of: "K", holds: { does: "P", who: "X" } }, cite: { anchor: "joins.md#everything-ua", quote: "In a statement, a noun you mention for the first time, such as *a cat*, says the claim holds of one such thing." }, granted: { truth: { any: "X", of: "K", holds: { isA: "K", who: "X" } }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "Whoever asks about *a cat* speaks of it as being there, so after *every cat sits* the answer to *does a cat sit?* is *yes*, and once the talk says that there is no cat, it's *no*." } } },
      ],
      status: "allowed",
      cite: [
        { anchor: "joins.md#everything-ua", quote: "A phrase like *every dog*, and a phrase that brings in a new member (*a cat*, someone or something you haven't mentioned yet), reaches from where it stands to the end of its sentence, so whatever comes later is inside it." },
        { anchor: "joins.md#everything-ua", quote: "Which phrases take part in this order? The ones that bring in a new member." },
        { anchor: "joins.md#new-member-in-a-statement", quote: "In a statement, a noun you mention for the first time, such as *a cat*, says the claim holds of one such thing." },
        { anchor: "joins.md#new-member-in-a-command", quote: "In a command, a noun you mention for the first time, such as *a door*, asks the listener to act on one such thing, whichever one they pick." },
        { anchor: "word-reach.md#reach-sizes", quote: "Three more kinds of word reach from their place to the end of the sentence: an *every* phrase, a noun you mention for the first time, and a bound tag, which is the tag right after a phrase such as *every cat* that names each cat in turn." },
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "The join then stands for one member of its list that you aren't naming." },
        { anchor: "clause.md#which-covers-which", quote: "A noun that brings someone or something new into the talk, such as *a dog* the first time you mention it, takes part in this order too." },
        { anchor: "feelings.md#speaker-attitude", quote: "Next to a noun that brings in something new, such as *a jar*, a stance word follows the usual [order](/clause#which-covers-which): whichever comes first covers the other, which means it is about the other and the claim together." },
        { anchor: "word-reach.md#earlier-covers-later", quote: "An *every* phrase and a noun you mention for the first time take part in the same order, so you choose which covers which by moving one of them to the front." },
      ],
      agentText: [
        { anchor: "clause.md#which-covers-which", says: "A noun introducing someone or something new (*a dog* on first mention) takes part too: `zodozel thevemem vowurol.` = there is a dog that I doubt is walking; so put stance words before such a noun." },
        { anchor: "joins.md#everything-ua", says: "Order: such a phrase, and a phrase that brings in a new member (*a cat*), reaches from where it stands to the end of its sentence, by the same rule as a stance word: with two of them, or one and a stance word, the earlier covers the later, and fronting chooses which.", name: "order-such-phrase" },
        { anchor: "joins.md#everything-ua", says: "`zual godozel dogozel vayebel.` = each dog may see a different cat; `dogozel zual godozel vayebel.` = one cat that every dog sees.", name: "each-dog-may" },
        { anchor: "joins.md#everything-ua", says: "Table: a phrase takes part when it brings in a new member (first-mention noun after `/z/`, `/d/` or `/b/`, with or without a number, compounds too; an and-list of such nouns, as one phrase where the list stands; a join in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; a new noun after a word such as *in* or *for*); not a question blank, the unit in an amount, or the words inside a title.", name: "table-phrase-takes" },
        { anchor: "joins.md#everything-ua", says: "First-mention noun in a statement = the claim holds of one such thing (`zalazun dogozel vayebel.`); a new-one pointer in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} brings in a new member the same way (`zazozon dodozel vayebel. zahelan dwudel vayebel.`); in a command = act on one such thing, whichever the listener picks (`yol vohel dohel.`).", name: "first-mention-noun" },
        { anchor: "feelings.md#speaker-attitude", says: "Beside a noun that brings in something new, the earlier covers the later: `dadal thevemem vumewel.` vs `thevemem dadal vumewel.` Why it stays yours: an attitude is a remark on the whole claim, like a speech move, not part of what is claimed." },
        { anchor: "word-reach.md#reach-sizes", says: "**onward**: from its place to the period, into later join clauses and the sentence a stand-in there points to: an *every* phrase, a newly mentioned noun, a bound tag, a free-standing tone mark (`zual gogozel vezuvel thahum blarl. zogozer guzemel.`: `zogozer` = each cat in turn)." },
        { anchor: "word-reach.md#earlier-covers-later", says: "**text**: the earlier covers the later = it is about the later word and the claim together, so swapping them changes the meaning (`thewemum thevemem zodozel vowurol.` = the doubt worries you; `thevemem thewemum zodozel vowurol.` = the walking would worry you); an *every* phrase and a first-mention noun take part (`zual godozel dogozel vayebel.` = each dog may see a different cat; `dogozel zual godozel vayebel.` = one cat for all); one such word → its place changes nothing; the act word is first in its turn, so it covers the rest (`yel zazozon vowurol.`); of two act words the first is the act really done (`yol yel vabuvul dubogal zawan.` = a request)." },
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
            program: "`holds(T[X]) :- holds(isa(X, K)), on(Id).`; with the verb denied (`zual gogozel vezuvel vul.`, `zul gobozal vewobol.`) the head is `holds(neg(T[X]))`. A hinge on it runs per member, row 22. *Every K but X* (`zazozon zual gogozel vezuvel.`) adds `X != x` per leftover, each a name or a literal; under a say word that covers it, the whole is `T[every(K, but(x, ..))]`. A kind with a second adjective (`zual godozel gelazem vowurol.`) or an owner (`zual godozel om blazozon vowurol.`) adds each as a premise, `detail(X, D)`, the fact a first mention's own detail is, and its whole term is `every(kd(K, w(D)))`; under a hinge or in a holder's view it has no row. A second closed set in the clause, of a kind or of any kind (row 88), is `Y` with a premise of its own, `holds(T[X, Y]) :- holds(isa(X, K)), holds(isa(Y, K2)), on(Id).` (`zazozon dual gavonal vobohal bual geyel.`), plain or under a say word. A hinge over a say word on a set runs per member too, and writes no whole term (`zazozon dual gavonal vobohal balazun thohem blerulal hwovul.`)",
          },
        },
        {
          fn: "Translator.body",
          rules: [{ head: "holds(T[X])", body: ["any(X)", "on(Id)"], kind: "holds" }],
          table: {
            row: 88,
            title: "*Everything*, *everything but X*: everyone, named or not",
            keys: "`joinSeries:everythingBut` with no `shared:kind`, step `universalRange`",
            anchors: "`joins.md#everything-ua`, `universals-domains.md#universals-domains-generics`, `rank-joins.md#invert-u-stacks`",
            program: "`holds(T[X]) :- any(X), on(Id).`: `any` holds of whatever the log names or puts in a kind, of its speakers and *we*, of a question's named asker, and of `else`, which stands for whatever it does not name. Each leftover (`zazozon zual vezuvel.`, each a name or a literal) adds `X != x`, and beside one, on row 8 too, so does each new noun of the question, which may be the one left out; the head is denied as row 8's is. Under a say word that covers it, the whole is `T[every(all)]`, with leftovers `T[every(all, but(x, ..))]`. Only on a plain claim or a say word, its list in a `/z/`, `/d/` or `/b/` role; it stands beside a second set as row 8 does, whose any kind is `holds(isa(Y, L))`",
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
      truth: [
        { says: "zual {P}.", line: 88, truth: { every: "X", of: "people", holds: { does: "P", who: "X" } }, cite: { anchor: "joins.md#everything-ua", quote: "To say *everything* or *everyone*, write a join on its own with two vowels, `u` then `a`: `zual`." } },
        { says: "{A} zual {P}.", line: 88, truth: { every: "X", of: "people", but: ["A"], holds: { does: "P", who: "X" } }, cite: { anchor: "joins.md#everything-ua", quote: "An item before it, in the same role, is the one thing left out: *everything but* that item. That item isn't denied, so whether the claim also holds for it is left open." } },
        { says: "zual {K} {P}.", line: 8, truth: { every: "X", of: "K", holds: { does: "P", who: "X" } }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "For English *every cat*, write the *everything* join `zual` and put the kind right after it, as an adjective on `/ɡ/`." } },
        { says: "zual {K} {P}. {A} {K}.", line: 8, truth: { all: [{ every: "X", of: "K", holds: { does: "P", who: "X" } }, { isA: "K", who: "A" }] }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "For English *every cat*, write the *everything* join `zual` and put the kind right after it, as an adjective on `/ɡ/`." } },
        { says: "zuam {K} {P}.", line: 10, truth: { fact: "asKnown", claim: { every: "X", of: "K", holds: { does: "P", who: "X" } } }, cite: { anchor: "universals-domains.md#not-every", quote: "Open `zuam` makes the same claim and leaves the list of exceptions open, the way `-m` leaves any list open: *every cat, as far as I know*. You aren't saying that you know of exceptions, only that you don't rule them out." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "joins.md#everything-ua", quote: "To say *everything* or *everyone*, write a join on its own with two vowels, `u` then `a`: `zual`." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "So the word after `blual` names its range, and the *every* phrase covers what comes after it, as `zual` does:" },
        { anchor: "join-relations.md#join-relations", quote: "The list means what it means in a role, so `zazozon han blalazun blual vowurol` is *Azozon walks with everyone but Alazun*." },
        { anchor: "universals-domains.md#universals-domains-generics", quote: "You know `zual` from [joins](/joins#everything-ua): on its own it's *everything* or *everyone*, and one item before it is the one thing left out." },
        { anchor: "universals-domains.md#not-every", quote: "Use closed `zual` plus kind when the claim allows no exceptions, and open `zuam` plus kind when you leave the exceptions open." },
        { anchor: "usually-vs-must.md#general-claims", quote: "A [universal fence](/universals-domains#universals-domains-generics), `zual` or `zuam` before a kind word, says *who* the claim covers, and a [restrictor](/restrictors), `hual` or `huam` for *always* and `hal` for *never*, says *when* it holds." },
        { anchor: "usually-vs-must.md#general-claims", quote: "The ending says how many exceptions the claim allows: closed `-l` allows none, and open `-m` leaves them open, as on any list." },
      ],
      agentText: [
        { anchor: "joins.md#everything-ua", says: "*everything* / *everyone* = a standalone join with two vowels in one word, `u`{data-form=parser.JOIN_SERIES.not} then `a`{data-form=parser.JOIN_SERIES.and} (`zual`).", name: "everything-everyone-standalone" },
        { anchor: "joins.md#everything-ua", says: "One item before it, in the same role = *everything but* that item (`zazozon zual`); whether the claim also holds for it is left open.", name: "one-item-before" },
        { anchor: "joins.md#everything-ua", says: "A kind after it, on `/ɡ/` = every member of that kind (`zual godozel` = every dog).", name: "kind-after-it" },
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "A list hosted by a relation word or a hinge (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}) reads as it does in a role: the word after `blual` names its range (`hewem blual godozel` = like every dog), and the *every* phrase covers what comes after it." },
        { anchor: "universals-domains.md#universals-domains-generics", says: "Standalone `zual` = *everything* / *everyone*." },
        { anchor: "universals-domains.md#not-every", says: "`zual` / `zuam` + kind + a further `/ɡ/` = property of every member, *every K is ADJ*, never *there is …* (`zual gavulul gohamul.`).", name: "kind-further-property" },
        { anchor: "universals-domains.md#not-every", says: "`zuam` = same claim, exceptions left open, the everyday general claim (`zuam gogozel guzemel.` = cats are sleepy); `zual` = no exceptions (`zual gogozel guzemel.`); unsure → `zuam`.", name: "same-claim-exceptions" },
        { anchor: "usually-vs-must.md#general-claims", says: "general claim (*always*, *usually*, *every*, *never*) = a universal fence (`zual` / `zuam` + kind) or a restrictor (`hual` / `huam` / `hal`); no other word needed.", name: "general-claim-always" },
        { anchor: "usually-vs-must.md#general-claims", says: "Ending = exceptions allowed: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} none (`zazozon hual vowurol.`), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} left open ≈ *usually*, *as a rule* (`zazozon huam vowurol.`; `zuam gogozel guzemel.` = cats are sleepy); unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.", name: "ending-exceptions-allowed" },
        { anchor: "usually-vs-must.md#general-claims", says: "Channel first, before the fence or restrictor → how you know the whole generalization (a pattern, a rule, a deduction; reaches unseen cases): `thubor zazozon hual vowurol.`, `thanal zual gwozeduyol veduyol.`, `thebal blezunal zalazun hal vabuvul.` (the rules as the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} source), `thubol zual gogozel vezuvel.` Channel after the fence or restrictor → how you know each case (you checked every member; the claim is only as wide as the checking): `zual gogozel vezuvel thugel.` Near miss: *always, as far as I have checked* = closed `hual` + a weak channel first, ≠ open `huam`.", name: "channel-first-before" },
        { anchor: "usually-vs-must.md#general-claims", says: "Channel naming a holder → how you know the holder's view; the fence and the claim are the holder's wherever it sits (`zawan vebal hal thevumayan.`).", name: "channel-naming-holder" },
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
        "zohahal gaen bluam gazurom.",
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
      reader: { says: [
        { anchor: "joins.md#everything-ua", says: "Who did what never changes; with one such phrase the order changes nothing.", name: "who-did-what" },
        { anchor: "joins.md#everything-ua", says: "Command + `zual` and a kind = each one of that kind there when the command is given; one that arrives later isn't covered (`yol vehohel zual gohoyol.`).", name: "command-and-kind" },
      ] },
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
      truth: [
        { says: "{A} {B} zol gamahum.", truth: { more: "A", than: "B" }, cite: { anchor: "comparatives.md#comparatives", quote: "Write both names, then **`zol`**, then the adjective they share (`/ɡ/`), and the first name ranks higher on that quality than the second." } },
        { says: "{K:z}x {J:z}x zol gral vuzuvem.", truth: { some: [{ all: [{ count: "X", of: "people", is: { exactly: 0 }, holds: { isA: "J", who: "X" } }, { count: "X", of: "people", is: { atLeast: 1 }, holds: { isA: "K", who: "X" } }] }, { all: [{ count: "X", of: "people", is: { exactly: 1 }, holds: { isA: "J", who: "X" } }, { count: "X", of: "people", is: { atLeast: 2 }, holds: { isA: "K", who: "X" } }] }, { all: [{ count: "X", of: "people", is: { exactly: 2 }, holds: { isA: "J", who: "X" } }, { count: "X", of: "people", is: { atLeast: 3 }, holds: { isA: "K", who: "X" } }] }, { all: [{ count: "X", of: "people", is: { exactly: 3 }, holds: { isA: "J", who: "X" } }, { count: "X", of: "people", is: { atLeast: 4 }, holds: { isA: "K", who: "X" } }] }] }, cite: { anchor: "comparative-arity.md#amount-scale", quote: "English *more cats than dogs* ranks the cats and the dogs by how many there are." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "joins.md#rank-o", quote: "When you rank items (a priority, a favorite, *A before B*), write them in that order, then a join with vowel `o`: the earlier item outranks the later one." },
        { anchor: "comparatives.md#comparatives", quote: "Write both names, then **`zol`**, then the adjective they share (`/ɡ/`), and the first name ranks higher on that quality than the second." },
        { anchor: "comparatives.md#superlatives-zol-one-name", quote: "On the Joins page, one name and `zol` with nothing after them, `zazozon zol`, means *only Azozon matters*." },
      ],
      agentText: [
        { anchor: "comparatives.md#comparatives", says: "*A is more ADJ than B* = both names, then the rank join `zol` (vowel `o`{data-form=parser.JOIN_SERIES.rankMore}), then the adjective they share on `/ɡ/`; the first name ranks higher on that quality: `zazozon zalazun zol gamahum.` = Azozon is more challenging than Alazun; `zalazun zazozon zol gamahum.` = the reverse." },
        { anchor: "comparatives.md#superlatives-zol-one-name", says: "With no adjective, `zazozon zol` = only Azozon matters." },
        { anchor: "joins.md#rank-o", says: "rank (a priority, a favorite, *A before B*) = the items in rank order, then a join with vowel `o`{data-form=parser.JOIN_SERIES.rankMore}; the earlier item outranks the later (`zedudal zogudal zol` = tea before coffee; `zogudal zedudal zol` = coffee before tea).", name: "rank-priority-favorite" },
        { anchor: "joins.md#rank-o", says: "One item: closed `zol` = *only X matters* (`zazozon zol`); open `zom` = *X first* / *mainly X* (`zazozon zom`).", name: "one-item-closed" },
      ],
      accept: [{ text: "zedudal zogudal zol", teach: true }, { text: "zogudal zedudal zol", teach: true }, { text: "zazozon zol", teach: true }],
      reject: [],
      differ: [["zedudal zogudal zol", "zogudal zedudal zol"], ["zazozon zol vowurol.", "zazozon zom vowurol."]],
      reader: { says: [
        { anchor: "joins.md#rank-o", says: "The *and*, *or* and *not* joins are set joins: the items share a role as a group and their order ranks nothing.", name: "joins-are-set" },
        { anchor: "joins.md#rank-o", says: "*Before* = matters more, not a numbered place in a count.", name: "before-matters-more" },
        { anchor: "rank-joins.md#rank-single-standalone", says: "Standalone: `zol` = nothing on top (*no favorite*; + SHARED scale *there is no biggest*); `zuol` = nothing at the bottom (*no least-favorite*, no veto); neither = tied (that is `zoel`, *it's a draw*) or *whichever is on top* (that is `zor`); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = a fact about the set, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = you know of none.", name: "standalone-nothing-on" },
        { anchor: "comparatives.md#comparatives", says: "Says only who ranks higher: both may have the quality.", name: "says-only-who" },
        { anchor: "comparative-arity.md#full-comparative-arity", says: "A rank join with no names says only that nothing is at that end, not why (a tie, no end to the scale, items that do not compare); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = a fact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = none comes to mind (`zom gamahum`), unsure → `zom`; tie → `zoel`; someone on top, not saying who → `zor` (`zor gamahum`; `zazozon zalazun zor gamahum` = whichever of the two ranks higher).", name: "rank-join-with" },
        { anchor: "comparative-arity.md#full-comparative-arity", says: "`zom` after 2+ names = others may fit in the ranking too (`zazozon zalazun zahelan zom gamahum`).", name: "after-names-others" },
        { anchor: "comparative-arity.md#place-on-a-scale", says: "A name holds one place only (the second biggest → not the biggest, not the third biggest).", name: "name-holds-one" },
        { anchor: "comparative-arity.md#manner-scale", says: "Every name in the rank does the act; the rank or the tie compares only how.", name: "every-name-in" },
      ] },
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
      ],
      agentText: [
        { anchor: "joins.md#unspecified-member-r-phrase", says: "More than one (*some of them*, *some people*) = `-x`{data-form=form.pluralMark.plural} after the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zarx`); on a `/z/` `/d/` `/b/` join, `-x`{data-form=form.pluralMark.plural} goes after `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only." },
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
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "On a `/v/` join it follows any ending and means one shared act: `zayan varx.` is *we do something together*, and `zayan valx.` is *we do nothing together*." },
      ],
      agentText: [
        { anchor: "collectives.md#verbs-v", says: "A `/v/` join word takes it too (`zayan varx.`, `zayan valx.`)." },
        { anchor: "join-limits.md#allowed-joins-by-pos", says: "`-x`{data-form=form.pluralMark.plural}: after `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `/z/` `/d/` `/b/` = more than one unnamed member (`zar` something, `zarx` some of them); after any ending on `/v/` = one shared act (`zayan varx.`, `zayan valx.`)." },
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
      ],
      agentText: [
        { anchor: "joins.md#unspecified-member-r-phrase", saidBy: "join.plural" },
        { anchor: "stand-in-vowels.md#stand-in", says: "No `-x`{data-form=form.pluralMark.plural} on a stand-in (`darlx`): what a sentence says is not a group." },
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
            program: "`xal` / `xam`: row 1 on each member (`zazozon vowurol xal zalazun veruvol.`: `holds(owuro(z(azozo)))`, `holds(eruvo(z(alazu)))`). `xel`, `xem`, `xael`, `xaem`: row 8 with each clause an item `i(Id, K)` (`zalazun vozumul xel zahelan varal.`: `{ holds(ozumu(z(alazu))) }`, `clash(noneof(Id))`, one held denies the other). `xul` / `xum`: row 2 on each member. A group (a list on the left, or an island) is one member of the list around it; a nested *or* list is keyed `Id/lN`. An item of an *or* list or a denial is a term, whatever it is. A plain clause is its claim. A clause with a denial on its verb (`vul`, or `xun` before it) is its claim said denied: its choice is its denial, and a claim of it denies the item (`zazozon vowurol xel zalazun veruvol vul.`: `{ holds(neg(eruvo(z(alazu)))) }`). A group of any job (an *and* list, a sequence, a `xun` list, an *or* list or a denial) is the one term `grp(Id, K)`, `K` the item's number, which row 8's bounds and row 2 take as they take a clause, its slot `i(Id, K)` fitting only that term (`zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.`: `{ holds(grp(Id,2)) }`; `zalazun veruvol xal zahelan vezuvel xul zazozon vowurol.`: `holds(neg(grp(Id,1)))`). The group's own items are keyed by its term, `i(grp(Id,K),J)`, and a group inside it is `grp(grp(Id,K),J)`, so nesting adds no predicate. The group's rules say what its term means. An *and* list, a sequence, a `xun` list and a denial are one conjunction, the lists among them that are no *or* list flattened and a denial's clauses said denied: `holds(M) :- holds(grp(Id,K)), on(Id).` for each item as it is said and each `then` step (`zazozon vehohel xun zalazun vowurol xel zahelan veruvol.`: `holds(neg(owuro(z(alazu)))) :- holds(grp(Id,1)), on(Id).`), `holds(grp(Id,K)) :- fits(i(grp(Id,K),1),P1), holds(P1), …, on(Id).` over them all, one item the other way denies the group (`holds(neg(grp(Id,K))) :- fits(N1,i(grp(Id,K),1)), holds(neg(N1)), on(Id).`), and of a denied group with no step every item but one as said turns the last; a denied sequence may fail by its order alone, so it turns no item. An *or* list as a group is row 8 under the group: its choices and bounds have `holds(grp(Id,K))` in their body, and `some` and `noneof` are keyed by the group's term (`zazozon vowurol xel { zalazun veruvol xael zahelan vezuvel }.`: `{ holds(eruvo(z(alazu))) } :- holds(grp(Id,2)), on(Id).`, `clash(noneof(grp(Id,2))) :- holds(grp(Id,2)), not some(grp(Id,2)), on(Id).`). That group holds from one item held (`xael`, `xaem`), or from one held with every other denied (`xel`, `xem`), and for `xem` from every item denied; it is denied from every item denied (not `xem`) or from two held (`xel`, `xem`); and a denied `xael` / `xaem` group denies each item. A `then` step to or from a group names each clause it ends on: every clause of an *and* group, the nearer end of a sequence, and the item of an *or* list that holds (`zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.`: `holds(then(ehohe(z(azozo)),R1)) :- fits(i(Id,1),R1), holds(R1), on(Id).`); an item of that list that is a group gives its own ends under the group (`zazozon vehohel xan { zalazun veruvol xal zahelan vezuvel xel zazozon vowurol }.`: `holds(then(ehohe(z(azozo)),eruvo(z(alazu)))) :- holds(grp(Id,1)), on(Id).`), and a denial, the later side of a `xun` list and a denied clause name no event. A joined sentence after a speech-act verb is such a group too (row 64). Left: an item with a first mention, a link or a list other than its verb's denial; a sequence in a group with a step that is not a clause; what a denied `xel` / `xem` group says of its items; a denial with a group as an item, asked back (*unknown*); `xen` and the rank joins with clause items A list of words inside a list (`zazozon zalazun zel zahelan zal vowurol.`, `list-structure.md#fence-nesting`) is written the same way, the claim of each member in place of a clause, and its outermost join closes it (`nestedLists`)",
          },
        },
      ],
      truth: [
        { says: "{A} {P} xan {B} {Q}.", line: 50, truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "then", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }] }, cite: { anchor: "clause-sequence.md#clause-sequence", quote: "`xan` says the clauses happened in the order you tell them:" } },
        { says: "{A} {P} xun {B} {Q}.", line: 50, truth: { all: [{ does: "P", who: "A" }, { not: { does: "Q", who: "B" } }] }, cite: { anchor: "clause-sequence.md#clause-sequence", quote: "A clause with `vul` names something that didn't happen, so `xan` beside it puts nothing in order. It just tells you both things." } },
        { says: "{A} {P} xam {B} {Q}.", line: 62, truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }] }, cite: { anchor: "joins.md#clause-joins", quote: "Each clause in a join is a claim of its own." } },
        { says: "{A} {P} xel {B} {Q}.", line: 62, truth: { oneOf: [{ does: "P", who: "A" }, { does: "Q", who: "B" }] }, cite: { anchor: "joins.md#choice-e", quote: "English *or* sometimes allows both, and `zel` never does." } },
        { says: "{A} {P} xul {B} {Q}.", line: 62, truth: { all: [{ not: { does: "P", who: "A" } }, { not: { does: "Q", who: "B" } }] }, cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." } },
        { says: "{A} {P} xel {B} {P} xam {B} {Q}.", line: 62, truth: { all: [{ oneOf: [{ does: "P", who: "A" }, { does: "P", who: "B" }] }, { does: "Q", who: "B" }] }, cite: { anchor: "joins.md#clause-joins", quote: "A different join word closes everything before it as one group." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "joins.md#clause-joins", quote: "To join two whole clauses (*Azozon walks and Alazun runs*), use a join that starts with `x`, and put it between them: first clause, join, second clause." },
        { anchor: "joins.md#clause-joins", quote: "Repeating the same join word keeps the list flat, as in the three clauses above." },
        { anchor: "joins.md#clause-joins", quote: "A different join word closes everything before it as one group." },
        { anchor: "joins.md#clause-joins", quote: "As a pattern, `A xel B xal C` is *(A or B) and C*, so a group is always on the left." },
        { anchor: "list-verbs.md#list-verbs", quote: "The `/x/` forms connect clauses and keep one speech act." },
        { anchor: "clause-sequence.md#clause-sequence", quote: "Like every clause join, it goes [between](joins.md#clause-joins) the clauses: first clause, join, second clause." },
        { anchor: "list-structure.md#fence-nesting", quote: "Only the join word's place differs: between its clauses, not after them ([clause joins](/joins#clause-joins))." },
        { anchor: "set-joins.md#named-phrase-n", quote: "Clause `xan` is *and then*, not a named list: `zazozon vowurol xan zalazun veruvol.` is *Azozon walks, and then Alazun runs.*" },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "What the clauses do share is one speech act. Any `/y/` word goes before the first clause only, and the later clauses take the same act and leave `/y/` out." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A join word that starts with `v` goes after the verbs it joins, and one that starts with `x` goes between whole clauses, as `xam` did in [Joins](/joins#clause-joins)." },
        { anchor: "try.md#fallback", quote: "For *try A; failing that, B*, put the clause join `xen` ([clause sequence](/clause-sequence#clause-sequence)) between the attempt and the backup." },
        { anchor: "joins.md#right-close", quote: "Whole clauses are the one exception to the join coming last: their join, which starts with `x`, goes between them.", exceptionTo: "word.reading.join" },
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "`/x/` is the one exception: there `-n` makes a [sequence](/clause-sequence#clause-sequence) on five vowels, `xan`, `xen`, `xun`, `xaen` and `xuon`, as in `zazozon vowurol xan zalazun veruvol.` *Azozon walks, and then Alazun runs.*", exceptionTo: "reading.namedList" },
      ],
      agentText: [
        { anchor: "clause-sequence.md#clause-sequence", says: "events told in time order (*and then*) = ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a clause join (`/x/`): `xan`, placed between the clauses like every clause join (`zazozon vehohel xan zazozor vowurol.`); repeat `xan` for each further step.", name: "events-told-in" },
        { anchor: "clause-sequence.md#clause-sequence", says: "Contrast: `xam` adds a clause without saying which came first (`zazozon vehohel xam zalazun vowurol.`); `xan` says the clauses happened in the order told (`zazozon vehohel xan zalazun vowurol.`).", name: "contrast-adds-clause" },
        { anchor: "clause-sequence.md#clause-sequence", says: "Table: `xan` *and then*, `xen` *failing that* / *otherwise* (`zazozon vowurol xen zazozor veruvol.`; the later clause comes into play only if the one before it fails, so exactly one holds, and the first is the preferred one), `xun` *and then not* (`zazozon vehohel xun zazozor vowurol.` = A, and after it B does not happen).", name: "table-and-then" },
        { anchor: "clause-sequence.md#clause-sequence", says: "A clause denied with `vul` did not happen → `xan` before or after it puts nothing in order, it adds the denial (`zazozon vehohel vul xan zalazun vowurol.`).", name: "clause-denied-with" },
        { anchor: "joins.md#clause-joins", says: "joining whole clauses = a join that starts with `x`{data-form=form.roleLetter.joiner}, placed between the clauses: first clause, join, second clause (`zazozon vowurol xam zalazun veruvol.`); every other join closes its list on the right.", name: "joining-whole-clauses" },
        { anchor: "joins.md#clause-joins", says: "Groups by the right-close grouping rule: repeating the same join word keeps the list flat (`xel` twice = exactly one of the three); a different join word closes everything before it as one group: `zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.` = (Azozon walks or Alazun runs) and Ahelan sleeps; so a group always sits on the left.", name: "groups-by-right" },
        { anchor: "joins.md#clause-joins", says: "Each joined clause is a claim of its own: the act word at the start of the turn is about every clause in it; a stance word is about its own clause alone (`thevemem zazozon vowurol xam zalazun veruvol.` doubts only that Azozon walks).", name: "each-joined-clause" },
        { anchor: "list-structure.md#fence-nesting", says: "Clause joins follow the same grouping rule; only the join word's place differs: between clauses, not after them." },
        { anchor: "list-verbs.md#list-verbs", says: "Near misses: two acts joined = a verb join (`zazozon vowurol veruvol val`), not `van`; *and then* = clause sequence (`zazozon vehohel xan zazozor vowurol`): `/x/` forms connect clauses and keep one speech act, `/v/` forms take an object and name an act." },
        { anchor: "set-joins.md#named-phrase-n", says: "Near misses: a titled phrase = the same `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a hook, join or span as a proper name (`dogudal dedudal dan` Coffee-and-Tea); clause `xan` = *and then* (`zazozon vowurol xan zalazun veruvol.`), not a named list." },
        { anchor: "try.md#fallback", says: "*try A; failing that, B* = clause join `xen` between the attempt and the backup: `zazozon howar vowurol xen zazozor vozuyel.`; as with any `xen`, the backup is used only if the attempt before it fails, so exactly one of them holds." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "`/x/`: nothing SHARED after it, each clause carries its own words; all clauses share one speech act, any `/y/` word before the first clause only; `xaol` = steps whose order is part of the message, standalone `xaol` = any order; `xan` = what happened next; `xuon` = the later clause happened first; standalone `xal` = nothing happened, `xam.` = nothing happened, as far as I know." },
        { anchor: "joins.md#clause-joins", says: "Near miss: a sentence linker (*therefore*, *however*) also starts the next sentence but is a content word with its own meaning.", name: "near-miss-sentence" },
        { anchor: "clause-sequence.md#clause-sequence", says: "Near miss: on a clause join `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} orders the clauses and does not mark a name.", name: "near-miss-on" },
      ],
      noTeaching: {
        "list-structure.md#fence-nesting": "The section states the clause-join grouping rule only to point at joins.md#clause-joins and shows no clause join; the row's teaching witnesses stand there.",
        "joins.md#right-close": "sets the clause join apart from the closing join; the clause joins section shows it",
      },
      accept: [
        { text: "zodozel gelazem xam zogozel guzemel.", teach: true },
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
      reader: { says: [
        { anchor: "joins.md#clause-joins", says: "Command = asks for each clause in it, and the join says how: `xam` = the steps in the order said (`yol vehohel xam vowurol.` = sit, then walk); `xel` = one step, the first that can be done, so the most wanted goes first (`yol vehohel xel vowurol.`).", name: "command-asks-for" },
        { anchor: "clause-sequence.md#clause-sequence", says: "On a join, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes one fixed unit (joins#join-endings); on a clause join that unit is the sequence, not a name.", name: "on-join-makes" },
      ] },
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
      ],
      agentText: [
        { anchor: "joins.md#clause-joins", says: "A join word with no clause before it stands for a clause of its own: `xal.` = nothing happened, `xar` = something happened, `xur` = something else happened, `xual` = everything happened; it can also be one item of a clause list (table)." },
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
      ],
      agentText: [
        { anchor: "joins.md#clause-joins", says: "To put a group last, end the sentence and start the next one with the join, which then takes the whole next sentence (`zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.`)." },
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
        { anchor: "joins.md#clause-joins", quote: "A clause join never sits on one clause alone inside a sentence.", exceptionTo: "joins.md#standalone-phrase" },
        { anchor: "joins.md#clause-joins", quote: "To deny or single out one clause, put the join on the part you mean: `vowurol vul` *does not walk*, `zazozon zal` *only Azozon*." },
        { anchor: "joins.md#right-close", quote: "Whole clauses are the one exception to the join coming last: their join, which starts with `x`, goes between them." },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "Clause `/x/` joins have standalone and stand-in readings but no single-item one ([clause joins](/joins#clause-joins))." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A join word that starts with `v` goes after the verbs it joins, and one that starts with `x` goes between whole clauses, as `xam` did in [Joins](/joins#clause-joins)." },
      ],
      agentText: [
        { anchor: "joins.md#right-close", says: "Exception: a clause join (`x`{data-form=form.roleLetter.joiner}) goes between its clauses." },
        { anchor: "joins.md#clause-joins", saidBy: "sentence.clause.midJoin#joining-whole-clauses" },
        { anchor: "joins.md#clause-joins", says: "A clause join never sits on one clause alone inside a sentence: to deny or single out, put the join on the part you mean (`vowurol vul`, `zazozon zal`)." },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", says: "the rest of the set readings with one item or none; clause `/x/` joins have standalone and stand-in readings but no single-item one." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "a join word for verbs starts `v`{data-form=form.roleLetter.verb} and closes its list on the right (`zazozon vowurol veruvol val.`); one for whole clauses starts `x`{data-form=form.roleLetter.joiner} and goes between the clauses (`zazozon vowurol xan zalazun veruvol.`); `th`{data-form=form.roleLetter.stance} joins stance words." },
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
      ],
      agentText: [
        { anchor: "joins.md#clause-joins", says: "A join word on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`xar`, `xur`) and `xual` only stand for a clause and never join two: between two clauses, or first in a sentence with a clause right after, = not a sentence." },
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
        { anchor: "list-verbs.md#list-verbs", quote: "Not every list verb has a clause sequence to match: prioritizing (`von`) has none, and of the two-vowel forms only `xaen` and `xuon` have one." },
      ],
      agentText: [
        { anchor: "clause-sequence.md#clause-sequence", says: "Only these three one-vowel joins (and two two-vowel ones later) take sequence `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; `xon` / `xuan` between clauses have no reading (`sequenceSeries`)." },
        { anchor: "list-verbs.md#list-verbs", says: "Clause sequence exists for `xan`, `xen`, `xun`, `xaen`, `xuon` only." },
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
  claims: [
    { cite: { anchor: "joins.md#everything-ua", quote: "A [new-one pointer](/pronouns#a-new-one), the pointer in `-l` that means a new one of the same kind, brings in a new member the same way, because it stands for the noun it copies, written out." }, given: "zazozon … vayebel. zahelan dwudel vayebel.", follows: "zahelan … vayebel.", fill: [{ group: "noun", as: "object" }], pending: "After a noun on a pronoun's root (`duwel` *a microphone*, `dawal`, `dayal`) the parser refuses the pointer (`pointerNewSpecial`), since it looks at the root alone. Pronouns speaks only of the special pronouns themselves (pronouns.md#a-new-one), so the parser looks wrong." },
    { cite: { anchor: "joins.md#everything-ua", quote: "A [new-one pointer](/pronouns#a-new-one), the pointer in `-l` that means a new one of the same kind, brings in a new member the same way, because it stands for the noun it copies, written out." }, given: "zazozon … vayebel. zahelan dwudel vayebel.", follows: "zahelan … vayebel.", fill: [{ group: "noun", as: "object" }], leftOut: ["pointerNewSpecial"] },
    { cite: { anchor: "joins.md#everything-ua", quote: "A [new-one pointer](/pronouns#a-new-one), the pointer in `-l` that means a new one of the same kind, brings in a new member the same way, because it stands for the noun it copies, written out." }, untestable: "That the noun brings a new member into the group: the solver counts no members of a group." },
    { cite: { anchor: "joins.md#unspecified-member-r-phrase", quote: "The other two vowels work the same way on a menu and on a ranking: `zer` is *anything*, any one of the options, and `zor` is *whatever ranks highest*." }, works: "… vowurol.", fill: [{ group: "joinWord", as: "subject", only: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne", "rankMore"], endings: ["resume"], plural: false }] }] },
    { cite: { anchor: "joins.md#unspecified-member-r-phrase", quote: "The other two vowels work the same way on a menu and on a ranking: `zer` is *anything*, any one of the options, and `zor` is *whatever ranks highest*." }, works: "zazozon zalazun … vowurol.", fill: [{ group: "joinWord", as: "subject", only: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne", "rankMore"], endings: ["resume"], plural: false }] }] },
  ],
  summaries: {
    texts: [
      { anchor: "joins.md#and-lists-a", says: "Same `a`{data-form=parser.JOIN_SERIES.and} as the root tail of a thing that holds or gathers.", name: "same-as-tail", kind: "noise", about: "lexicon", why: "a fact of the root tails; it states no rule of the join" },
      { anchor: "joins.md#choice-e", says: "Same `e`{data-form=parser.JOIN_SERIES.orExactlyOne} as the root tail of one whole thing: the choice keeps one item.", name: "same-as-tail", kind: "noise", about: "lexicon", why: "a fact of the root tails; it states no rule of the join" },
      { anchor: "joins.md#negation-u", says: "Same `u`{data-form=parser.JOIN_SERIES.not} as the root tail of a thing that takes away or works against something.", name: "same-as-tail", kind: "noise", about: "lexicon", why: "a fact of the root tails; it states no rule of the join" },
      { anchor: "joins.md#rank-o", says: "Same `o`{data-form=parser.JOIN_SERIES.rankMore} as the root tail of a thing that follows an order or a path.", name: "same-as-tail", kind: "noise", about: "lexicon", why: "a fact of the root tails; it states no rule of the join" },
      { anchor: "joins.md#everything-ua", says: "The reach runs on into the sentence a stand-in in it points to (`zual gogozel vezuvel thahum blarl. zogozer guzemel.` = each cat, because that cat is sleepy).", kind: "pending", why: "The engine reads it so (the stand-in's sentence nests under the binder frame), but no reach value states a reach that runs past the period into a stand-in's sentence." },
      { anchor: "joins.md#clause-joins", says: "After a stand-in (`derl`, `blarl`), every clause joined in the same sentence belongs to the dependent clause; a clause meant for the main sentence starts a new sentence, or, with an `e`{data-form=parser.JOIN_SERIES.orExactlyOne} join, goes first.", kind: "pending", why: "No field states where a stand-in's dependent ends (the rest of its sentence)." },
    ],
    order: [
      { anchor: "clause-sequence.md#clause-sequence", order: ["sentence.clause.midJoin#events-told-in", "sentence.clause.midJoin#contrast-adds-clause", "sentence.clause.midJoin#table-and-then", "sentence.clause.midJoin#clause-denied-with", "sequenceSeries", "reader sentence.clause.midJoin#on-join-makes", "turnMidSentence (src/grammar/speech/turns.ts)", "sentence.clause.midJoin#near-miss-on"] },
      { anchor: "joins.md#and-lists-a", order: ["sentence.subjectCoordPart.npJoinClose (src/grammar/joins/lists.ts)", "joinlessRun (src/grammar/joins/lists.ts)", "sentence.subjectCoord.subjectCoordPart (src/grammar/joins/lists.ts)", "reader joinSeries.and#command-list-in (src/grammar/joins/lists.ts)", "noise#same-as-tail"] },
      { anchor: "joins.md#right-close", order: ["joinlessRun#join-is-required (src/grammar/joins/lists.ts)", "sentence.objectCoordPart.npJoinClose (src/grammar/joins/lists.ts)", "sentence.objectCoord.objectCoordPart (src/grammar/joins/lists.ts)", "joinlessRun#second-same-role (src/grammar/joins/lists.ts)", "clauseSingleItem", "joinlessRun#new-subject-with (src/grammar/joins/lists.ts)", "joinlessRun#letter-traits-role (src/grammar/joins/lists.ts)", "sentence.adjectiveCoord.adjectiveCoordPart (src/grammar/joins/lists.ts)", "sentence.npPackage.adjectivePackage (src/grammar/clause/modifiers.ts)"] },
      { anchor: "joins.md#choice-e", order: ["joinSeries.orExactlyOne#menu-to-pick (src/grammar/joins/lists.ts)", "joinSeries.orExactlyOne#closed-listener-picks (src/grammar/joins/lists.ts)", "joinSeries.orExactlyOne#open-pick-is (src/grammar/joins/lists.ts)", "noise#same-as-tail"] },
      { anchor: "joins.md#standalone-phrase", order: ["leftFence (src/grammar/joins/lists.ts)", "reader sentence.objectCoordPart.standaloneJoin (src/grammar/joins/lists.ts)", "joinSeries.and (src/grammar/joins/lists.ts)", "sentence.objectCoordPart.standaloneJoin (src/grammar/joins/lists.ts)", "slot.boundJoin (src/grammar/joins/lists.ts)"] },
      { anchor: "joins.md#negation-u", order: ["joinSeries.not#deny-listed-items (src/grammar/joins/lists.ts)", "sentence.unit.adjectiveCoord (src/grammar/joins/lists.ts)", "joinSeries.not#denial-is-join (src/grammar/joins/lists.ts)", "joinSeries.not#two-lists-in (src/grammar/joins/lists.ts)", "noise#same-as-tail"] },
      { anchor: "joins.md#everything-ua", order: ["joinSeries.everythingBut#everything-everyone-standalone", "joinSeries.everythingBut#one-item-before", "joinSeries.everythingBut#kind-after-it", "slot.newMember#order-such-phrase", "slot.newMember#each-dog-may", "reader joinSeries.everythingBut#who-did-what", "pending", "slot.newMember#table-phrase-takes", "slot.newMember#first-mention-noun", "reader joinSeries.everythingBut#command-and-kind"] },
      { anchor: "joins.md#rank-o", order: ["joinSeries.rankMore#rank-priority-favorite", "reader joinSeries.rankMore#joins-are-set", "reader joinSeries.rankMore#before-matters-more", "joinSeries.rankMore#one-item-closed", "noise#same-as-tail"] },
      { anchor: "joins.md#unspecified-member-r-phrase", order: ["reader token.join#something-someone-one (src/grammar/joins/lists.ts)", "reader token.join#vowel-keeps-its (src/grammar/joins/lists.ts)", "pointerUnbound (src/grammar/pronouns/pointers.ts)", "stackedJoinResume#slots (src/grammar/joins/verbs.ts)", "join.plural", "token.join#near-misses-on (src/grammar/joins/lists.ts)", "stackedJoinResume#endings-on-join (src/grammar/joins/verbs.ts)", "token.join (src/grammar/joins/lists.ts)", "sentence.adjectiveCoordPart.adjectiveJoinClose (src/grammar/joins/lists.ts)"] },
      { anchor: "joins.md#clause-joins", order: ["sentence.clause.midJoin#joining-whole-clauses", "sentence.clause.midJoin#groups-by-right", "sentence.bodyClause.crossJoin", "choiceJoinOpens (src/grammar/dependents/linkers.ts)", "pending", "sentence.clause.midJoin#each-joined-clause", "reader sentence.clause.midJoin#command-asks-for", "clauseSingleItem", "sentence.clauseItem.standIn", "clauseJoinSeries", "sentence.clause.midJoin#near-miss-sentence"] },
    ],
  },
} satisfies GrammarFile;
