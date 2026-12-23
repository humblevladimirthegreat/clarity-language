// The rows of relations.md and social-ties.md (the relations family): likeness (exactly like among it), exchange, proxy and social ties;
// what the engines do today (filled in P2 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/relations/core.ts",
  constructions: [
    // ---- likeness (`lexicon-overlays.csv`, kind `likeness`: `ewem`, `ewel`); `overlay.like.adverb` is a row of clause/core.ts ----
    // An overlay word reads `overlay:<kind>:<role>` (classes.ts); `ewel` has kind `likeness`, so its rows carry the likeness keys.
    {
      id: "overlay.like.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.likeness", root: "like" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:adjective" },
      // The realizer writes it as one of the term's adjectives, `g-GLOSS` with its landmark as a `bl-` word.
      prefer: { preferSlot: "afterHost", realize: "relationWord" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "On a noun, the same root is **`gewem`**, and it describes the person or thing:" },
        { anchor: "relations.md#likeness", quote: "The event or thing itself is real, and the `bl-` word only names what you compare it to." },
        { anchor: "relations.md#likeness", quote: "With `gewem` and no verb, the sentence says what Azozon is like" },
        { anchor: "relations.md#likeness", quote: "When the subject is a joined list and no `bl-` word follows, the model is the other members: each one resembles the others." },
        { anchor: "relations.md#likeness", quote: "With `gewem` in the same place, the dog resembles a house and no quality is named:" },
        { anchor: "relations.md#likeness", quote: "`hewem` = adverb, describes the action; on a noun the root is `gewem` (`zohahal gewem blazozon` = a house like Azozon's; `zazozon gewem bladozal.` = Azozon is like a duck)." },
        { anchor: "relations.md#likeness", quote: "Joined subject and no `bl-` word → the model is the other members = *alike* (`zazozon zalazun zal gewem.`, `zazozon zalazun zal hewem vowurol.`); every hosted relation follows this." },
        { anchor: "relations.md#exactly-like", quote: "*exactly like* a model = the degree word `wuhuram` *completely* (very-and-slightly#grading-a-quality) right before the likeness word, where `welazem` goes" },
        { anchor: "relations.md#exactly-like", quote: "Model = the `bl-` word right after `hewem` / `gewem`; the event or thing is still real." },
        { anchor: "relations.md#exactly-like", quote: "A weaker degree word grades the match the same way (`wamezem hewem bladozal` = a bit like a duck)." },
        { anchor: "relations.md#exactly-like", quote: "The model still sits in a `bl-` word right after the likeness word, and the event or thing is still real." },
      ],
      accept: [
        { text: "zohahal gewem blazozon", teach: true },
        { text: "zazozon gewem bladozal.", teach: true },
        { text: "zodozel gewem blohahal vowurol.", teach: true },
        { text: "zazozon zalazun zal gewem.", teach: true },
        // A degree word right before the likeness word grades the match (relations.md#exactly-like).
        { text: "zohahal wuhuram gewem blazozon", teach: true },
        "zohahal wamezem gewem blazozon",
      ],
      reject: [],
    },
    // On `/w/` the word reads this key; inside a likeness pair the reader gives the pair's `slot:likeness` instead.
    {
      id: "overlay.like.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.likeness", root: "like" }],
      reads: {
        class: "detail:likeness",
        classKey: "overlay:likeness:nextDescriber",
        classNote: "The `/w/` word of a likeness pair (`wewem`); the pair reads as `slot:likeness`",
      },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-` word, then the `/ɡ/` adjective, all right after the noun." },
      ],
      accept: [{ text: "zodozel wewem blohahal gelazem vowurol.", teach: true }],
      reject: [],
    },
    // The likeness pair (`gPackage` with a `/w/` likeness word): `/w/` + plain `/b/` model + `/ɡ/` adjective. All three
    // ids read `slot:likeness` (classes.ts, the likeness-pair regex).
    {
      id: "sentence.gPackage.likenessWPair",
      shape: "placement",
      summary: "likeness pair before an adjective",
      placement: {
        scope: "clause",
        positions: [
          { name: "likeness", slot: { roles: ["nextDescriber"], set: "overlay.likeness" }, min: 1, max: 1 },
          { name: "model", slot: { roles: ["extraNoun"], bl: true }, min: 1, max: 1 },
          { name: "adjective", slot: { roles: ["adjective"] }, min: 1, max: 1 },
        ],
      },
      reads: {
        class: "detail:likeness",
        classKey: "slot:likeness",
        classNote: "A `/w/` likeness pair before an adjective (`wewem blohahal gelazem` *as big as a house*): a detail of the adjective that hosts the `/b/` model. The graded adjective names the scale and claims only the match: `kd(K, w(likeness))`, so a denial of the plain adjective does not clash with it, and in the matcher a plain adjective never fits a graded one (*about as big as a house* never answers *is big*)",
      },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "After `wewem`, the adjective names the scale and claims only the match, as a tie does." },
        { anchor: "relations.md#likeness", quote: "The sentence doesn't say the dog is big, only that its size is about a house's." },
        { anchor: "relations.md#likeness", quote: "The difference shows before a verb: in `zodozel wewem blohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk." },
        { anchor: "relations.md#likeness", quote: "After `wewem` the adjective names the scale and claims only the match, as a tie does (the dog is not claimed big)." },
        { anchor: "relations.md#likeness", quote: "Before a verb they differ: `zodozel wewem blohahal gelazem vowurol.` = only the dog walks; `zodozel zohahal zoem gelazem vowurol.` = the dog and the house both walk." },
      ],
      accept: [{ text: "zodozel wewem blohahal gelazem vowurol.", teach: true }, "zodozel wewem blohahal gelazem.", { text: "zodozel wuhuram wewem bladozal gelazem vowurol.", teach: true }],
      reject: [],
      differ: [
        ["zodozel wewem blohahal gelazem vowurol.", "zodozel zohahal zoem gelazem vowurol."],
        ["zodozel wewem blohahal gelazem vowurol.", "zodozel gelazem vowurol."],
      ],
    },
    {
      id: "sentence.likenessWPair.W",
      shape: "placement",
      summary: "likeness /w/ (as … as)",
      placement: {
        scope: "clause",
        positions: [{ name: "likeness", slot: { roles: ["nextDescriber"], set: "overlay.likeness" }, min: 1, max: 1 }],
      },
      reads: { class: "detail:likeness", classKey: "slot:likeness" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-` word, then the `/ɡ/` adjective, all right after the noun." },
      ],
      accept: [{ text: "zodozel wewem blohahal gelazem vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.likenessWPair.B",
      shape: "placement",
      summary: "likeness /b/ model",
      placement: {
        scope: "clause",
        positions: [
          { name: "likeness", slot: { roles: ["nextDescriber"], set: "overlay.likeness" }, min: 1, max: 1 },
          { name: "model", slot: { roles: ["extraNoun"], bl: true }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:likeness", classKey: "slot:likeness" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "Unlike other `/w/` words, `wewem` hosts a `bl-` word: its model, which sits between `wewem` and the adjective." },
        { anchor: "relations.md#exactly-like", quote: "`wuhuram` goes before `wewem`, and the `bl-` model still sits right after `wewem`." },
        { anchor: "relations.md#exactly-like", quote: "*Exactly as … as* = `wuhuram` before `wewem`, the `bl-` model still right after `wewem` (`zodozel wuhuram wewem bladozal gelazem vowurol.` = a dog exactly as big as a duck walks)." },
      ],
      accept: [{ text: "zodozel wewem blohahal gelazem vowurol.", teach: true }, { text: "zodozel wuhuram wewem bladozal gelazem vowurol.", teach: true }],
      reject: [],
    },
    // A likeness `/w/` word with no bound `/b/` model right after it (a `gPackage`'s likeness
    // site in enforce-structure.ts runs this row).
    {
      id: "likenessIntroduceModel",
      shape: "partner",
      rejection: "likenessIntroduceModel",
      slots: [{ roles: ["nextDescriber"], set: "overlay.likeness" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { bl: true } },
      status: "allowed",
      message: "a likeness /w/ word introduces its model with a bl- word (wewem blohahal gelazem)",
      cite: [{ anchor: "relations.md#likeness", quote: "Leave the `bl-` model out and what's left is not a sentence." }, { anchor: "relations.md#likeness", quote: "Graded likeness, *about as big as* = `wewem` + the model as a `bl-` word + the `/ɡ/` adjective, all right after the noun (`zodozel wewem blohahal gelazem vowurol.`); `wewem` is a `/w/` word that hosts a `bl-` word, its model; no `bl-` model → not a sentence." }],
      accept: [{ text: "zodozel wewem blohahal gelazem vowurol.", teach: true }],
      reject: [
        { text: "zodozel wewem gelazem vowurol.", rejection: "likenessIntroduceModel" },
        { text: "zodozel wuhuram wewem gelazem vowurol.", rejection: "likenessIntroduceModel" },
        { text: "zodozel wewem bohahal gelazem vowurol.", rejection: "likenessIntroduceModel" },
      ],
    },
    {
      id: "reserved.likenessIntroduceModel",
      shape: "partner",
      complementOf: "likenessIntroduceModel",
      partner: { side: "after", need: "required", adjacent: true, slot: { bl: true } },
      status: "open",
      note: "With no model there is nothing to be as big as; *alike in size* would have to guess the model from context.",
      advice: "Put the model as a `bl-` word right after `wewem`.",
      site: "relations.md#likeness",
      accept: [],
      reject: [
        { text: "zodozel wewem gelazem vowurol.", rejection: "likenessIntroduceModel" },
        { text: "wewem gelazem", rejection: "likenessIntroduceModel" },
        { text: "zodozel wewem gelazem.", rejection: "likenessIntroduceModel" },
      ],
    },

    // ---- exchange (`eham`) and proxy (`anem`): one-member overlay sets, plain rows ----
    {
      id: "overlay.inExchangeFor.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.exchange", root: "inExchangeFor" }],
      reads: {
        class: "detail:relation",
        classKey: "overlay:exchange:adverb",
        classNote: "With no `bl-` word in a clause whose subject is an `a` join, the model is the other members (`zazozon zalazun zal heham vowurol.`): the detail stays the claim's and carries `values.role` `distribute`, each member to each other member, as a SHARED `/ɡ/` relation word after the join does",
      },
      // The realizer writes a hosted relation right before the verb (`out.before`, src/realize/details-relation.ts relationDetail).
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#exchange", quote: "The relation word is **`heham`**, and its `bl-` word names what is given in return." },
        { anchor: "relations.md#likeness", quote: "Every hosted relation follows this rule." },
        { anchor: "relations.md#exchange", quote: "the other side of a swap, *for* = relation word `heham` + what is given in return in a `bl-` word right after it, the same hosted pair as *like* (`zazozon danal heham blohowel veham.` = Azozon trades a book for a hammer)." },
        { anchor: "relations.md#exchange", quote: "The `bl-` word = the other half of the trade; who gets the thing = the recipient, a plain `/b/` word (stated once at #likeness, linked) (`zazozon daral heham blanal varal balazun.` = Azozon pays Alazun money for a book)." },
      ],
      noTeaching: {
        "relations.md#likeness": "relations.md#likeness states a rule every hosted relation shares, before `heham` is taught (relations.md#exchange, which shows it)",
      },
      accept: [{ text: "zazozon danal heham blohowel veham.", teach: true }, { text: "zazozon daral heham blanal varal balazun.", teach: true }, "zazozon zalazun zal heham vowurol."],
      reject: [],
    },
    {
      id: "overlay.inExchangeFor.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.exchange", root: "inExchangeFor" }],
      reads: { class: "detail:relation", classKey: "overlay:exchange:adjective" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#exchange", quote: "On a noun, the same root is **`geham`** (`danal geham blohowel` *a book for a hammer*)." },
        { anchor: "relations.md#likeness", quote: "Every hosted relation follows this rule." },
        { anchor: "relations.md#exchange", quote: "On a noun: `geham` (`danal geham blohowel`)." },
      ],
      noTeaching: {
        "relations.md#likeness": "relations.md#likeness states a rule every hosted relation shares, before `geham` is taught (relations.md#exchange, which shows it)",
      },
      accept: [{ text: "danal geham blohowel", teach: true }, "zazozon zalazun zal geham."],
      reject: [],
    },
    {
      id: "overlay.onBehalfOf.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.proxy", root: "onBehalfOf" }],
      reads: {
        class: "detail:relation",
        classKey: "overlay:proxy:adverb",
        classNote: "With no `bl-` word in a clause whose subject is an `a` join, the model is the other members (`zazozon zalazun zal hanem vowurol.`): the detail stays the claim's and carries `values.role` `distribute`, each member to each other member, as a SHARED `/ɡ/` relation word after the join does",
      },
      // The realizer writes a hosted relation right before the verb (`out.before`, src/realize/details-relation.ts relationDetail).
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#proxy", quote: "The subject still does the act." },
        { anchor: "relations.md#proxy", quote: "A recipient `/b/` can follow once the pair is complete, and then the sentence names both people: `zazozon hanem blalazun vezuyol bahelan` (*tells Ahelan on behalf of Alazun*)." },
        { anchor: "relations.md#likeness", quote: "Every hosted relation follows this rule." },
        { anchor: "relations.md#proxy", quote: "acting as another person's agent, *on behalf of* = relation word `hanem` + that person in a `bl-` word right after it, the same hosted pair as *like* (`zazozon hanem blalazun vezuyol.` = Azozon speaks on behalf of Alazun)." },
        { anchor: "relations.md#proxy", quote: "The subject does the act; the `bl-` word = the person they act for" },
        { anchor: "relations.md#proxy", quote: "A recipient `/b/` can follow once the pair is complete (`zazozon hanem blalazun vezuyol bahelan` = tells Ahelan on behalf of Alazun)." },
        { anchor: "relations.md#proxy", quote: "Not the benefit hook: *for Alazun* (meant to benefit Alazun) = `ol` + `/b/` (`zazozon dogobal vuruyel ol blalazun.`): Alazun gains, but Azozon is not Alazun's agent." },
      ],
      noTeaching: {
        "relations.md#likeness": "relations.md#likeness states a rule every hosted relation shares, before `hanem` is taught (relations.md#proxy, which shows it)",
      },
      accept: [{ text: "zazozon hanem blalazun vezuyol.", teach: true }, { text: "zazozon hanem blalazun vezuyol bahelan.", teach: true }, "zazozon zalazun zal hanem vowurol."],
      reject: [],
      // Not the benefit hook: `ol` + `/b/` says who the act is meant for, not whose agent the subject is.
      differ: [["zazozon dogobal hanem blalazun vuruyel.", "zazozon dogobal vuruyel ol blalazun."]],
    },
    {
      id: "overlay.onBehalfOf.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.proxy", root: "onBehalfOf" }],
      reads: { class: "detail:relation", classKey: "overlay:proxy:adjective" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#proxy", quote: "On a noun, the same root is **`ganem`** (`danal ganem blalazun` *a book on behalf of Alazun*)." },
        { anchor: "relations.md#proxy", quote: "On a noun: `ganem` (`danal ganem blalazun` = a book on behalf of Alazun)" },
      ],
      accept: [{ text: "danal ganem blalazun", teach: true }],
      reject: [],
    },

    // ---- like B and nothing else (`ewel`, the likeness set's `-l` member, closed as same-role `ewel` is): the same keys as `ewem`'s rows ----
    {
      id: "overlay.likeClosed.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.likeness", root: "likeClosed" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:adverb" },
      // The realizer writes it as `h-GLOSS` with its degree words before it and its landmark as a `bl-` word, right
      // before the verb with the other hosted relations (as `overlay.like.adverb`, clause/core.ts).
      prefer: { preferSlot: "detailsBefore", realize: "likenessDetail" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "Some words name a relation that needs a second person or thing (*like …*: like whom?)." },
        { anchor: "relations.md#like-nothing-else", quote: "End the same relation word in `-l` and the `bl-` word is the only model: **`hewel`** on the event, **`gewel`** on a noun." },
        { anchor: "relations.md#like-nothing-else", quote: "Use it when English says *only like* or *like nothing else*: the sentence shuts out every other model." },
        { anchor: "same-role-words.md#same-role-like", quote: "[`hewel`](/relations#like-nothing-else) has the same `-l` and also shuts out every model but B." },
        { anchor: "same-role-words.md#same-role-like", quote: "Ahelan is only what the walk is compared to, so the sentence doesn't say Ahelan walks:" },
        { anchor: "relations.md#like-nothing-else", quote: "the likeness relation word on `-l` = B is the only model, the list of models closed at B: `hewel` on the event (`zazozon hewel bladozal vowurol.` = Azozon walks like a duck, and like nothing else), `gewel` on a noun (`zohahal gewel blazozon` = a house like Azozon's and no one else's)." },
        { anchor: "relations.md#like-nothing-else", quote: "`hewem` leaves other models open." },
        { anchor: "relations.md#like-nothing-else", quote: "Not *exactly like*: that is `wuhuram` before the likeness word (#exactly-like)." },
        { anchor: "same-role-words.md#same-role-like", quote: "`hewel` + a `bl-` model has the same closed `-l` but says how the act is done, and the model is only compared to (`zazozon hewel blahelan vowurol.` = Azozon walks like Ahelan, and like no one else)." },
        { anchor: "same-role-words.md#same-role-like", quote: "Neither is *exactly like*: that is `wuhuram hewem` (relations#exactly-like)." },
      ],
      noTeaching: {
        "clause.md#extra-nouns": "clause.md cites only the relation that needs a second noun, which hewem shows; hewel (like nothing else) is taught at relations.md#like-nothing-else, so no example at clause.md#extra-nouns can use it.",
      },
      accept: [{ text: "zazozon hewel bladozal vowurol.", teach: true }, "zazozon zalazun zal hewel vowurol.", { text: "zazozon hewel blahelan vowurol.", teach: true }],
      reject: [],
      // `hewem` leaves other models open, and `wuhuram hewem` grades the match; neither is `hewel`.
      differ: [
        ["zazozon hewem bladozal vowurol.", "zazozon hewel bladozal vowurol."],
        ["zazozon wuhuram hewem bladozal vowurol.", "zazozon hewel bladozal vowurol."],
      ],
    },
    {
      id: "overlay.likeClosed.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.likeness", root: "likeClosed" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:adjective" },
      // As `overlay.like.adjective`: one of the term's adjectives, its landmark a `bl-` word.
      prefer: { preferSlot: "afterHost", realize: "relationWord" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "On a noun, the same root is **`gewem`**, and it describes the person or thing:" },
        { anchor: "relations.md#like-nothing-else", quote: "End the same relation word in `-l` and the `bl-` word is the only model: **`hewel`** on the event, **`gewel`** on a noun." },
      ],
      accept: [{ text: "zohahal gewel blazozon", teach: true }, "zazozon gewel bladozal."],
      reject: [],
    },
    // `wewel` has no closed reading: the likeness root on `/w/` + `-l` (its overlay row is gone, so the word reads as
    // the content root `ewe`), raised before the `bl-` lock check would call its model hostless.
    {
      id: "likenessDegreeClosed",
      shape: "word",
      rejection: "likenessDegreeClosed",
      slots: [{ roles: ["nextDescriber"], root: "ewe", endings: ["concrete"] }],
      slotsList: "rejected",
      status: "open",
      note: "A match of degree with B is a match with everything of that degree, so leaving the other models out says nothing.",
      advice: "For *exactly as … as*, use `wuhuram wewem`.",
      message: "wewel has no reading: a degree match with B matches every other thing of that degree; for exactly as … as, write wuhuram wewem (`zodozel wuhuram wewem bladozal gelazem`)",
      cite: [
        { anchor: "relations.md#like-nothing-else", quote: "On `/w/`, `wewel` is not a word." },
        { anchor: "relations.md#like-nothing-else", quote: "A dog as big as a duck is as big as everything else of that size, so saying the duck is the only model would say nothing more." },
        { anchor: "relations.md#like-nothing-else", quote: "On `/w/`, `wewel` is not a word: a degree match with B matches everything of that degree, so shutting out other models says nothing; *exactly as … as* = `wuhuram` before `wewem`." },
      ],
      accept: ["zodozel wuhuram wewem bladozal gelazem vowurol.", "zodozel wewem bladozal gelazem vowurol."],
      reject: ["zodozel wewel bladozal gelazem vowurol.", "zodozel wewel bladozal gelazem."],
    },

    // ---- whose (`om` + `/b/`, social-ties.md) ----
    // The job `genitive` (hook-jobs.ts `hasGenitiveHost`): `om` + a `bl-` landmark right after a host (a noun phrase, a
    // recipient included, a hosted `/h/`, a predicate, a `/ɡ/` list, a writing span or an island). The reader
    // takes the key from the unit's job (read.ts).
    {
      id: "hookJob.genitive",
      shape: "word",
      slots: [{ kind: "hook", job: ["genitive"] }],
      reads: {
        class: "detail:relation",
        classKey: "hookJob:genitive",
        classNote: "`om` + `/b/` on the noun to its left: a detail of that term. The noun's adjectives belong to it (`zodozel gelazem om bluwen`), so a hook after them is still that noun's detail, after its adjectives, with `values.onLeft`",
      },
      // The realizer writes it as that noun's hook, as a `unit:hook` is: its label and its `b-` phrase right after the noun.
      prefer: { preferSlot: "afterHost", realize: "termHook" },
      status: "allowed",
      cite: [
        { anchor: "social-ties.md#genitive", quote: "Put **`om`** right after the noun, then the user as a `bl-` word (call that person B)." },
        { anchor: "social-ties.md#genitive", quote: "With no verb, the same order is a sentence." },
        // A person on the left is a meaning the parser cannot see (grammar-tables.md#settling, rule 2): the form reads as after a thing.
        { anchor: "social-ties.md#genitive", quote: "After a person, `om` says what it says after a thing: `zazozon om blalazun vowurol.` is *Azozon, who is in Alazun's use, walks.*" },
        { anchor: "social-ties.md#genitive", quote: "thing + `om` + the user in a `bl-` word (B) = *B's thing*: B uses it or has access to it; says nothing about who owns it (`zodozel om blazozon veruvol.`)." },
        { anchor: "social-ties.md#genitive", quote: "`om` = the one hook whose `-m` isn't a looser `-l` (extra-noun-hooks#extra-noun-stacked-vowels-and-loose-m, linked): its own job and its own host rules." },
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`om` = *used by* (*B's*), the one hook whose `-m` is not a looser `-l`" },
        { anchor: "social-ties.md#genitive", quote: "*my* / *your* = `om bluwen` / `om blawan`." },
        { anchor: "social-ties.md#genitive", quote: "The thing's `/ɡ/` word goes between the noun and `om` (`zodozel gelazem om blazozon vezuvel.`); a `/ɡ/` word after the `/b/` describes B (`zodozel om blazozon gelazem vezuvel.`)." },
        { anchor: "social-ties.md#genitive", quote: "No verb, same order = a property of a noun the listener can pick out (`zodozel gelazem om bluwen.` = my dog is big); *is here* keeps `vuzuvem`." },
        { anchor: "social-ties.md#genitive", quote: "Things B uses: places B lives or sits, tools, rides, ideas, B's turn, time or occasion (`zuburol om blazozon vuzuvem.`)." },
        { anchor: "social-ties.md#genitive", quote: "A person on the left parses but is odd: `om` = that person is in B's use, `gegunum` = B owns them (`zazozon om blalazun vowurol.`, `zazozon gegunum blalazun vowurol.`), so *Azozon's friend* takes neither." },
        { anchor: "social-ties.md#genitive", quote: "After a feeling or trait, `om` says the same: `zazozon devemul om blalazun vayebel.` is *Azozon sees the fear that is in Alazun's use.*" },
        { anchor: "social-ties.md#genitive", quote: "That is odd too, because B has a feeling or trait rather than uses it." },
        { anchor: "social-ties.md#genitive", quote: "A feeling or trait on the left reads the same, *in B's use*, so it is odd too, since B has it rather than uses it (`zazozon devemul om blalazun vayebel.`); B's own trait = `/ɡ/` word on B." },
        { anchor: "social-ties.md#genitive", quote: "*for B* = `ol` + `/b/`, on the act (`zazozon dogobal vuruyel ol blalazun.` vs `zazozon dogobal om blalazun vuruyel.`)." },
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`om` is the one hook whose `-m` isn't a looser version of its `-l` relation." },
      ],
      accept: [
        { text: "zodozel om blazozon veruvol.", teach: true },
        { text: "zodozel gelazem om bluwen vezuvel.", teach: true },
        { text: "zodozel gelazem om bluwen.", teach: true },
        "zodozel zogozel zal om blahelan vowurol.",
        { text: "zazozon om blalazun vowurol.", teach: true },
        { text: "zazozon devemul om blalazun vayebel.", teach: true },
        { text: "zazozon danal om blalazun vayebel.", teach: true },
        { text: "zodozel om bluwen vezuvel.", teach: true },
        "zodozel om blawan vezuvel.",
        { text: "zodozel gelazem om blazozon vezuvel.", teach: true },
        { text: "zodozel om blazozon gelazem vezuvel.", teach: true },
        "zodozel om bluwen vuzuvem.",
        { text: "zuburol om blazozon vuzuvem.", teach: true },
        { text: "zazozon dogobal om blalazun vuruyel.", teach: true },
      ],
      reject: [],
      differ: [
        // A `/ɡ/` word before `om` describes the thing; one after the `bl-` word describes B.
        ["zodozel gelazem om blazozon vezuvel.", "zodozel om blazozon gelazem vezuvel."],
        // `om` goes with the noun B uses; `ol` + `/b/` goes with the act and names who it is meant for.
        ["zazozon dogobal om blalazun vuruyel.", "zazozon dogobal vuruyel ol blalazun."],
      ],
    },
    // With no host the job is `stray` (bare `om` + `/b/` alone is `extraNoun`), and `enforceUnitList`
    // (enforce-structure.ts) raises on it. The host test stays code under the job (run-state R3, Fields).
    {
      id: "genitiveHost",
      shape: "placement",
      rejection: "genitiveHost",
      slots: [{ kind: "hook", job: ["stray"] }],
      reads: { class: "structure", classKey: "hookJob:stray", classNote: "Rejected by enforce; never reaches a reading" },
      status: "allowed",
      message: "`om` + its `bl-` word follows the noun B uses",
      cite: [
        { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." },
        { anchor: "social-ties.md#genitive", quote: "After a verb or at the start of a sentence there is no thing for B to use, so `om` + `bl-` can't go there: what you get is not a sentence at all." },
        { anchor: "social-ties.md#genitive", quote: "In `zodozel om blazozon veruvol.` it follows `zodozel`; move `om` and `blazozon` to the end, after `veruvol`, and you no longer have a sentence." },
        // A reply of `om` + `bl-` alone has no noun either: it needs the one `om` + `bl-` of the sentence before (`enforceVerbless`, enforce-structure.ts).
        { anchor: "fill-ask-jobs.md#short-replies", quote: "The sentence before must have `om` with a `bl-` word exactly once." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "If it has none, or two or more, the reply has no place to go and is not a sentence." },
        { anchor: "social-ties.md#genitive", quote: "`om` needs a noun on its left and belongs to the nearest noun before it (after that noun's `/ɡ/` words); after a verb or sentence-first → not a sentence." },
        { anchor: "fill-ask-jobs.md#whose", quote: "*whose?* = the hook `om` (*used by*) after the thing + the blank `blar`, the same shape as *where?*" },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "with none, or two or more, it is not a sentence, so say the noun again (`zodozel veruvol. zodozel om blazozon.`)." },
        { anchor: "fill-ask-jobs.md#whose", quote: "To ask *whose?*, write the hook `om` (*used by*) after the thing, then the blank `blar`." },
      ],
      accept: [{ text: "zodozel om blazozon veruvol.", teach: true }, { text: "zodozel om blalazun veruvol. om blazozon.", teach: true }, { text: "yel zodozel om blar vowurol.", teach: true }],
      reject: [
        { text: "zodozel veruvol om blazozon.", rejection: "genitiveHost" },
        { text: "om blazozon zodozel veruvol.", rejection: "genitiveHost" },
        { text: "zazozon vowurol om blalazun.", rejection: "genitiveHost" },
        { text: "om blazozon veruvol.", rejection: "genitiveHost" },
        { text: "zodozel veruvol. om blazozon.", rejection: "genitiveHost" },
        { text: "zodozel om blalazun dogozel om blahelan vayebel. om blazozon.", rejection: "genitiveHost" },
        { text: "zodozel om blalazun veruvol. zogozel. om blazozon.", rejection: "genitiveHost" },
      ],
    },
  ],
  prose: {
    judged: ["relations.md", "social-ties.md"],
    noise: [
      {
        anchor: "relations.md#likeness",
        quote: "A plain `/b/` word is always the [recipient](hooks.md#landmark-test), the person who receives what the verb passes on.",
        why: "It restates the recipient rule of clause.md, which the clause family's rows state.",
      },
      {
        anchor: "relations.md#likeness",
        quote: "Use `wewem` with a `bl-` word when the sentence is about one thing and the other is only what you measure it against.",
        why: "It is advice on choosing between two forms; it states no rule on forms.",
      },
      {
        anchor: "relations.md#beginner-ageben-to-english",
        quote: "*The guard finds a mirror like Ahelan's and no one else's.*",
        why: "It translates one practice answer; the `overlay.likeClosed.adjective` row states the reading.",
      },
      {
        anchor: "relations.md#beginner-ageben-to-english",
        quote: "On the noun, **`ganem`** makes the guard Ahelan's stand-in; `hanem` before the verb would put only the finding on Ahelan's behalf.",
        why: "It explains one practice answer; the proxy rows state the rule.",
      },
      {
        anchor: "social-ties.md#social-relations",
        quote: "Here is `gohuyam` with a joined subject and no `bl-` word:",
        why: "It introduces an example; it states no rule.",
      },
      {
        anchor: "social-ties.md#beginner-pick-one",
        quote: "With no `bl-` word, the tie points at the other members of the join; **`gamayam blahelan`** would say only Alazun is Ahelan's friend.",
        why: "It explains one practice answer; it states no rule of its own.",
      },
    ],
    pending: [
      {
        anchor: "relations.md#likeness",
        quote: "You aren't claiming that the model event happened; you only compare the walk to it.",
        why: "The sentence is about `hewem` + `blarl`, whose row `overlay.like.adverb` is in clause/core.ts, which this batch does not edit; a cite there would back it.",
      },
      {
        anchor: "social-ties.md#social-relations",
        quote: "With no `bl-` word after a joined subject, the tie points at the other members, as with `gewem` ([likeness](relations.md#likeness)), where the same shape means *alike*.",
        why: "The reading distributes, but the tie words are plain lexicon words with no row in this family, and the row that states a joined subject's distribute is not this file's.",
      },
    ],
  },
  summaries: {
    judged: ["relations.md", "social-ties.md"],
    noise: [
      { anchor: "relations.md#likeness", quote: "Plain `/b/` = only ever the recipient, the page's one statement, linking hooks#landmark-test (`zazozon hewem blahelan vezuyol balazun.`).", why: "a pointer: it restates clause.md's recipient rule, which `sentence.npPackage.B` states, to link hooks.md#landmark-test" },
      { anchor: "relations.md#likeness", quote: "Choice: the match is the whole claim → equative `zoel` / `zoem` (`zodozel zohahal zoem gelazem.`); the sentence is about one thing and the other is only the measure → `wewem` + `bl-`.", why: "advice on choosing between two forms by what the sentence is about; both parse, and the next sentence's differ pair says how they read" },
      { anchor: "relations.md#likeness", quote: "Ordinary `zewel` = a mirror.", why: "a gloss of the plain noun; no form is ruled out" },
      { anchor: "relations.md#likeness", quote: "Cue: same root as `ewel` *mirror*.", why: "a memory cue; no form is ruled out" },
      { anchor: "relations.md#like-nothing-else", quote: "Cue: `-l` ≈ the list of models stops at B.", why: "a memory cue; no form is ruled out" },
      { anchor: "relations.md#exchange", quote: "Ordinary `zehal` = a currency exchange; `veham` = to trade.", why: "glosses of the plain noun and verb; no form is ruled out" },
      { anchor: "relations.md#exchange", quote: "Cue: same root as `ehal` *currency exchange*.", why: "a memory cue; no form is ruled out" },
      { anchor: "relations.md#proxy", quote: "Ordinary `zanel` = an id.", why: "a gloss of the plain noun; no form is ruled out" },
      { anchor: "relations.md#proxy", quote: "Cue: same root as `anel` *id*.", why: "a memory cue; no form is ruled out" },
      { anchor: "social-ties.md#genitive", quote: "B's act → its own sentence.", why: "a pointer to the resume form of pronouns.md#resume-r for *B's act*; no form is ruled out" },
      { anchor: "social-ties.md#social-relations", quote: "a person tied to a person: `om` doesn't say it (after a person = *in B's use*, #genitive).", why: "a pointer back to #genitive, where `hookJob.genitive` backs what `om` after a person says" },
      { anchor: "social-ties.md#social-relations", quote: "Other side of the tie without repeating anyone → role compound with part consonant `b` (`zwubamayar`).", why: "a pointer to the role compound of roles.md#the-extra-b-party-b, whose row `role.part.extraNoun` states the form (`zazozon gawem blalazun. zwubawer veruvol.`)" },
      { anchor: "social-ties.md#social-relations", quote: "Plain *'s* on a thing = `om`; ownership = `gegunum`.", why: "a pointer back to #genitive, whose backed sentences state both forms" },
    ],
    pending: [
      { anchor: "social-ties.md#social-relations", quote: "Joined subject and no `bl-` word → the tie points at the other members (`zazozon zalazun zal gamayam.` = are friends; `zazozon zalazun zal gohuyam.`).", why: "the reader takes a tie word after the join as a SHARED adjective of each member (`shared:distribute`, `slot:adj`) with no landmark, so nothing points at the other members; only the likeness overlay gets each member to each other member (solver row 28)" },
    ],
  },
} satisfies GrammarFile;
