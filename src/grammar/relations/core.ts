// The rows of relations.md and social-ties.md (the relations family): likeness (exactly like among it), exchange, proxy and social ties;
// what the engines do today (filled in P2 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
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
        { anchor: "relations.md#likeness", quote: "With `gewem` and no verb, the sentence says what Azozon is like, where the first example said how Azozon walks:" },
        { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-` word follows, the model is the other members: each one resembles the others." },
        { anchor: "relations.md#likeness", quote: "With `gewem` in the same place, the dog resembles a house and no quality is named:" },
        { anchor: "relations.md#exactly-like", quote: "The model still sits in a `bl-` word right after the likeness word, and the event or thing is still real." },
      ],
      agentText: [
        { anchor: "relations.md#likeness", says: "`hewem` = adverb, describes the action; on a noun the root is `gewem` (`zohahal gewem blazozon` = a house like Azozon's; `zazozon gewem bladozal.` = Azozon is like a duck).", name: "adverb-describes-action" },
        { anchor: "relations.md#likeness", says: "Joined subject and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → the model is the other members = *alike* (`zazozon zalazun zal gewem.`, `zazozon zalazun zal hewem vowurol.`); every hosted relation follows this.", name: "joined-subject-and" },
        { anchor: "relations.md#exactly-like", says: "*exactly like* a model = the degree word `wuhuram` *completely* (very-and-slightly#grading-a-quality) right before the likeness word, where `welazem` goes: `wuhuram hewem` on the event (`zazozon wuhuram hewem bladozal vowurol.` = Azozon walks exactly like a duck), `wuhuram gewem` on a noun (`zohahal wuhuram gewem blazozon` = a house just like Azozon's).", name: "exactly-like-model" },
        { anchor: "relations.md#exactly-like", says: "Model = the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `hewem` / `gewem`; the event or thing is still real.", name: "model-word-right" },
        { anchor: "relations.md#exactly-like", says: "A weaker degree word grades the match the same way (`wamezem hewem bladozal` = a bit like a duck).", name: "weaker-degree-word" },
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
      choose: [
        { anchor: "relations.md#likeness", name: "choice-match-is", picks: [{ form: "the equative `zoel` / `zoem` (`zodozel zohahal zoem gelazem.`)", when: "the match is the whole claim" }, { form: "`wewem` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}", when: "the sentence is about one thing and the other is only the measure" }] },
      ],
    },
    // The likeness pair (`adjectivePackage` with a `/w/` likeness word): `/w/` + plain `/b/` model + `/ɡ/` adjective. All three
    // ids read `slot:likeness` (classes.ts, the likeness-pair regex).
    {
      id: "sentence.adjectivePackage.likenessWPair",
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
      ],
      agentText: [
        { anchor: "relations.md#likeness", says: "After `wewem` the adjective names the scale and claims only the match, as a tie does (the dog is not claimed big).", name: "after-adjective-names" },
        { anchor: "relations.md#likeness", says: "Before a verb they differ: `zodozel wewem blohahal gelazem vowurol.` = only the dog walks; `zodozel zohahal zoem gelazem vowurol.` = the dog and the house both walk.", name: "before-verb-they" },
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
      ],
      agentText: [
        { anchor: "relations.md#exactly-like", says: "*Exactly as … as* = `wuhuram` before `wewem`, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model still right after `wewem` (`zodozel wuhuram wewem bladozal gelazem vowurol.` = a dog exactly as big as a duck walks)." },
      ],
      accept: [{ text: "zodozel wewem blohahal gelazem vowurol.", teach: true }, { text: "zodozel wuhuram wewem bladozal gelazem vowurol.", teach: true }],
      reject: [],
    },
    // A likeness `/w/` word with no bound `/b/` model right after it (an `adjectivePackage`'s likeness
    // site in enforce-structure.ts runs this row).
    {
      id: "likenessIntroduceModel",
      shape: "partner",
      rejection: "likenessIntroduceModel",
      slots: [{ roles: ["nextDescriber"], set: "overlay.likeness" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { bl: true } },
      status: "allowed",
      message: "a likeness /w/ word introduces its model with a bl- word (wewem blohahal gelazem)",
      cite: [{ anchor: "relations.md#likeness", quote: "Leave the `bl-` model out and what's left is not a sentence." }],
      agentText: [
        { anchor: "relations.md#likeness", says: "Graded likeness, *about as big as* = `wewem` + the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word + the `/ɡ/` adjective, all right after the noun (`zodozel wewem blohahal gelazem vowurol.`); `wewem` is a `/w/` word that hosts a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, its model; no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model → not a sentence." },
      ],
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
    // A likeness on `/h/` or `/ɡ/` with no model (`missingLandmark`, dependents/hinges.ts, says where the check runs): only a
    // subject, or a noun a `/ɡ/` form describes, that names several has the other members for one.
    {
      id: "missingLandmark.likeness",
      shape: "partner",
      rejection: "missingLandmark",
      slots: [{ roles: ["adverb"], set: "overlay.likeness" }, { roles: ["adjective"], set: "overlay.likeness", endings: ["abstract"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      status: "allowed",
      cite: [{ anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-` word follows, the model is the other members: each one resembles the others." }],
      agentText: [{ anchor: "relations.md#likeness", saidBy: "overlay.like.adjective#joined-subject-and" }],
      accept: [{ text: "zazozon zalazun zal hewem vowurol.", teach: true }, { text: "zazozon zalazun zal gewem.", teach: true }, "zodozelx hewem vowurol.", "zazozon dodozelx gewem vagobol.", "zazozon hewem bladozal vowurol.", "hewem"],
      reject: ["zazozon hewem vowurol.", "zazozon dalazun dahelan dal hewem vayebel.", "zazozon vowurol hewem.", "zazozon vowurol hewem bar.", "zazozon hewel vowurol.", "zodozel gewem vowurol."],
    },

    // ---- exchange (`eham`) and proxy (`anem`): one-member overlay sets, plain rows ----
    {
      id: "overlay.inExchangeFor.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.exchange", root: "inExchangeFor" }],
      hosted: ["price"],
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
        { anchor: "relations.md#likeness", quote: "Every hosted relation except a hinge follows this rule." },
      ],
      agentText: [
        { anchor: "relations.md#exchange", says: "the other side of a swap, *for* = relation word `heham` + what is given in return in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the same hosted pair as *like* (`zazozon danal heham blohowel veham.` = Azozon trades a book for a hammer).", name: "other-side-of" },
        { anchor: "relations.md#exchange", says: "The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = the other half of the trade; who gets the thing = the recipient, a plain `/b/` word (stated once at #likeness, linked) (`zazozon daral heham blanal varal balazun.` = Azozon pays Alazun money for a book).", name: "word-other-half" },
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
        { anchor: "relations.md#likeness", quote: "Every hosted relation except a hinge follows this rule." },
      ],
      agentText: [
        { anchor: "relations.md#exchange", says: "On a noun: `geham` (`danal geham blohowel`)." },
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
      hosted: ["person"],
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
        { anchor: "relations.md#likeness", quote: "Every hosted relation except a hinge follows this rule." },
      ],
      agentText: [
        { anchor: "relations.md#proxy", says: "acting as another person's agent, *on behalf of* = relation word `hanem` + that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the same hosted pair as *like* (`zazozon hanem blalazun vezuyol.` = Azozon speaks on behalf of Alazun).", name: "acting-as-another" },
        { anchor: "relations.md#proxy", says: "The subject does the act; the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = the person they act for; who hears the telling = the recipient, a plain `/b/` word (#likeness, linked) (`zazozon vezuyol balazun.` = Azozon tells Alazun).", name: "subject-does-act" },
        { anchor: "relations.md#proxy", says: "A recipient `/b/` can follow once the pair is complete (`zazozon hanem blalazun vezuyol bahelan` = tells Ahelan on behalf of Alazun).", name: "recipient-can-follow" },
        { anchor: "relations.md#proxy", says: "Not the benefit hook: *for Alazun* (meant to benefit Alazun) = `ol` + `/b/` (`zazozon dogobal vuruyel ol blalazun.`): Alazun gains, but Azozon is not Alazun's agent.", name: "not-benefit-hook" },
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
      ],
      agentText: [
        { anchor: "relations.md#proxy", says: "On a noun: `ganem` (`danal ganem blalazun` = a book on behalf of Alazun): the noun stands or acts for B, held, sent or used in B's name, as an id card stands for its holder." },
      ],
      accept: [{ text: "danal ganem blalazun", teach: true }],
      reject: [],
    },

    // ---- like B and nothing else (`ewel`, the likeness set's `-l` member, closed as same-role `ewel` is): the same keys as `ewem`'s rows ----
    {
      id: "overlay.likeClosed.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.likeness", root: "likeClosed" }],
      hosted: ["model"],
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
      ],
      agentText: [
        { anchor: "relations.md#like-nothing-else", says: "the likeness relation word on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = B is the only model, the list of models closed at B: `hewel` on the event (`zazozon hewel bladozal vowurol.` = Azozon walks like a duck, and like nothing else), `gewel` on a noun (`zohahal gewel blazozon` = a house like Azozon's and no one else's).", name: "likeness-relation-word" },
        { anchor: "relations.md#like-nothing-else", says: "`hewem` leaves other models open.", name: "leaves-other-models" },
        { anchor: "relations.md#like-nothing-else", says: "Not *exactly like*: that is `wuhuram` before the likeness word (#exactly-like).", name: "not-exactly-like" },
        { anchor: "same-role-words.md#same-role-like", says: "`hewel` + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} model has the same closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} but says how the act is done, and the model is only compared to (`zazozon hewel blahelan vowurol.` = Azozon walks like Ahelan, and like no one else).", name: "model-has-same" },
        { anchor: "same-role-words.md#same-role-like", says: "Neither is *exactly like*: that is `wuhuram hewem` (relations#exactly-like).", name: "neither-is-exactly" },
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
      ],
      agentText: [
        { anchor: "relations.md#like-nothing-else", says: "On `/w/`, `wewel` is not a word: a degree match with B matches everything of that degree, so shutting out other models says nothing; *exactly as … as* = `wuhuram` before `wewem`." },
      ],
      accept: ["zodozel wuhuram wewem bladozal gelazem vowurol.", "zodozel wewem bladozal gelazem vowurol."],
      reject: ["zodozel wewel bladozal gelazem vowurol.", "zodozel wewel bladozal gelazem."],
    },

    // ---- whose (`om` + `/b/`, social-ties.md) ----
    // The job `genitive` (hook-jobs.ts `hasGenitiveHost`): `om` + a `bl-` landmark right after a host (a noun phrase, a
    // recipient included, a hosted `/h/`, a predicate, a `/ɡ/` list, a writing span or an island). The reader
    // takes the key from the unit's job (read-units.ts).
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
        { anchor: "social-ties.md#genitive", quote: "After the [join word](joins.md#right-close) of a list of nouns, `om` belongs to every item, so you write it once for the whole list." },
        { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" },
        // A person on the left is a meaning the parser cannot see (grammar-tables.md#settling, rule 2): the form reads as after a thing.
        { anchor: "social-ties.md#genitive", quote: "After a person, `om` says what it says after a thing: `zazozon om blalazun vowurol.` is *Azozon, who is in Alazun's use, walks.*" },
        { anchor: "social-ties.md#genitive", quote: "After a feeling or trait, `om` says the same: `zazozon devemul om blalazun vayebel.` is *Azozon sees the fear that is in Alazun's use.*" },
        { anchor: "social-ties.md#genitive", quote: "That is odd too, because B has a feeling or trait rather than uses it." },
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`om` is the one hook whose `-m` isn't a looser version of its `-l` relation.", exceptionTo: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m" },
        { anchor: "social-ties.md#genitive", quote: "`om` is the one hook whose `-m` isn't a looser version of its `-l` relation ([extra-noun hooks](extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m)): it has a job of its own, *B's*, and its own rules for where it goes, which the rest of this section gives." },
      ],
      agentText: [
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", says: "`om` = *used by* (*B's*), the one hook whose `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is not a looser `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: right after a noun, with the user in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zazozon danal om blalazun vayebel.` = sees Alazun's book)." },
        { anchor: "social-ties.md#genitive", says: "thing + `om` + the user in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (B) = *B's thing*: B uses it or has access to it; says nothing about who owns it (`zodozel om blazozon veruvol.`).", name: "thing-user-in" },
        { anchor: "social-ties.md#genitive", says: "`om` = the one hook whose `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} isn't a looser `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (extra-noun-hooks#extra-noun-stacked-vowels-and-loose-m, linked): its own job and its own host rules.", name: "one-hook-whose" },
        { anchor: "social-ties.md#genitive", says: "*my* / *your* = `om bluwen` / `om blawan`.", name: "my-your" },
        { anchor: "social-ties.md#genitive", says: "The thing's `/ɡ/` word goes between the noun and `om` (`zodozel gelazem om blazozon vezuvel.`); a `/ɡ/` word after the `/b/` describes B (`zodozel om blazozon gelazem vezuvel.`).", name: "thing-s-word" },
        { anchor: "social-ties.md#genitive", says: "No verb, same order = a property of a noun the listener can pick out (`zodozel gelazem om bluwen.` = my dog is big); *is here* keeps `vuzuvem`.", name: "no-verb-same" },
        { anchor: "social-ties.md#genitive", says: "Things B uses: places B lives or sits, tools, rides, ideas, B's turn, time or occasion (`zuburol om blazozon vuzuvem.`).", name: "things-b-uses" },
        { anchor: "social-ties.md#genitive", says: "After a noun list's join word `om` belongs to every item, also past another word the items share there (`zodozel zogozel zol garolem om blahelan.` = Ahelan's dog is heavier than Ahelan's cat).", name: "after-noun-list" },
        { anchor: "social-ties.md#genitive", says: "A person on the left parses but is odd: `om` = that person is in B's use, `gegunum` = B owns them (`zazozon om blalazun vowurol.`, `zazozon gegunum blalazun vowurol.`), so *Azozon's friend* takes neither.", name: "person-on-left" },
        { anchor: "social-ties.md#genitive", says: "A feeling or trait on the left reads the same, *in B's use*, so it is odd too, since B has it rather than uses it (`zazozon devemul om blalazun vayebel.`); B's own trait = `/ɡ/` word on B.", name: "feeling-or-trait" },
        { anchor: "social-ties.md#genitive", says: "*for B* = `ol` + `/b/`, on the act (`zazozon dogobal vuruyel ol blalazun.` vs `zazozon dogobal om blalazun vuruyel.`).", name: "for-b-on" },
        { anchor: "social-ties.md#social-relations", says: "a person tied to a person: `om` doesn't say it (after a person = *in B's use*, #genitive).", name: "person-tied-to" },
      ],
      accept: [
        { text: "zodozel om blazozon veruvol.", teach: true },
        { text: "zodozel gelazem om bluwen vezuvel.", teach: true },
        { text: "zodozel gelazem om bluwen.", teach: true },
        "zodozel zogozel zal om blahelan vowurol.",
        { text: "zodozel zogozel zol garolem om blahelan.", teach: true },
        // The word before `om` may have any role letter: an `/h/` scale, or the factor of a tie. Both are taught after this page.
        "zodozel zogozel zol hagamum om blahelan vowurol.",
        "zazozon zalazun zoel gelazem hradol om blahelan.",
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
        // `om` after the join word is every item's; right before it, the last item's alone.
        ["zodozel zogozel zol garolem om blahelan.", "zodozel zogozel om blahelan zol garolem."],
        // `om` goes with the noun B uses; `ol` + `/b/` goes with the act and names who it is meant for.
        ["zazozon dogobal om blalazun vuruyel.", "zazozon dogobal vuruyel ol blalazun."],
      ],
      reader: { says: [
        { anchor: "fill-ask-jobs.md#whose", says: "`om` says the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun uses the thing, so the question asks who uses it." },
        { anchor: "relations.md#likeness", says: "Plain `/b/` = only ever the recipient, the page's one statement, linking hooks#landmark-test (`zazozon hewem blahelan vezuyol balazun.`).", name: "plain-only-ever" },
      ] },
      choose: [
        { anchor: "social-ties.md#genitive", picks: [{ form: "its own sentence", when: "B's act" }] },
        { anchor: "social-ties.md#social-relations", name: "other-side-of", picks: [{ form: "a role compound with part consonant `b`{data-form=form.roleLetter.extraNoun} (`zwubamayar`)", when: "the other side of the tie, without repeating anyone" }] },
        { anchor: "social-ties.md#social-relations", name: "plain-s-on", picks: [{ form: "`om`", when: "plain *'s* on a thing" }, { form: "`gegunum`", when: "ownership" }] },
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
        { anchor: "social-ties.md#genitive", quote: "After a verb or at the start of a full sentence there is no thing for B to use, so `om` + `bl-` can't go there: what you get is not a sentence at all." },
        { anchor: "social-ties.md#genitive", quote: "In `zodozel om blazozon veruvol.` it follows `zodozel`; move `om` and `blazozon` to the end, after `veruvol`, and you no longer have a sentence." },
        // A reply of `om` + `bl-` alone has no noun either: it needs the one `om` + `bl-` of the sentence before (`enforceVerbless`, enforce-structure.ts).
        { anchor: "fill-ask-jobs.md#short-replies", quote: "The sentence before must have `om` with a `bl-` word exactly once." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "If it has none, or two or more, the reply has no place to go and is not a sentence." },
        { anchor: "fill-ask-jobs.md#whose", quote: "To ask *whose?*, write the hook `om` (*used by*) after the thing, then the blank `blar`." },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#whose", says: "*whose?* = the hook `om` (*used by*) after the thing + the blank `blar`, the same shape as *where?* (`yel zodozel om blar vowurol.`)." },
        { anchor: "fill-ask-jobs.md#short-replies", saidBy: "reading.shortReply#reply-of-alone (src/grammar/fill-ask.ts)" },
        { anchor: "social-ties.md#genitive", says: "`om` needs a noun on its left and belongs to the nearest noun before it (after that noun's `/ɡ/` words); after a verb or first in a full sentence → not a sentence." },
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
  claimedPages: ["relations.md", "social-ties.md"],
  claims: [
    { cite: { anchor: "relations.md#likeness", quote: "The event or thing itself is real, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what you compare it to." }, works: "zazozon hewem … vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "relations.md#likeness", quote: "The event or thing itself is real, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what you compare it to." }, given: "zazozon … blalazun vowurol.", follows: "zazozon vowurol.", fill: [{ roles: ["adverb"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "The event or thing itself is real, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what you compare it to." }, given: "zazozon dohahal … blalazun vayebel.", follows: "zazozon dohahal vayebel.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "The event or thing itself is real, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what you compare it to." }, given: "zazozon … blalazun vowurol.", notFollows: "zalazun vowurol.", answer: "unknown", yesFrom: "zalazun vowurol.", fill: [{ roles: ["adverb"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "The event or thing itself is real, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what you compare it to." }, given: "zazozon dohahal … blalazun vayebel.", notFollows: "zazozon dalazun vayebel.", answer: "unknown", yesFrom: "zazozon dalazun vayebel.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` and no verb, the sentence says what Azozon is like, where the first example said how Azozon walks:" }, works: "zazozon gewem ….", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` and no verb, the sentence says what Azozon is like, where the first example said how Azozon walks:" }, given: "zazozon … bladozal.", notFollows: "zazozon hewem bladozal vowurol.", answer: "unknown", yesFrom: "zazozon hewem bladozal vowurol.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` and no verb, the sentence says what Azozon is like, where the first example said how Azozon walks:" }, given: "zazozon … bladozal vowurol.", follows: "zazozon vowurol.", fill: [{ roles: ["adverb"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` and no verb, the sentence says what Azozon is like, where the first example said how Azozon walks:" }, given: "zazozon … bladozal vowurol.", notFollows: "zazozon gewem bladozal.", answer: "unknown", yesFrom: "zazozon gewem bladozal.", fill: [{ roles: ["adverb"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, works: "zazozon zalazun … gewem.", fill: [{ group: "joinWord", as: "subject" }], leftOut: ["shortReplyNoSentence"] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, works: "z…x gewem.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, untestable: "That after a plural (`zodozelx gewem.`) each one is like the others: the solver does not name the members of a plural, so no question asks about one beside another." },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zahelan zal ….", follows: "zazozon gewem blalazun.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zahelan zal ….", follows: "zazozon gewem blahelan.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zahelan zal ….", follows: "zalazun gewem blazozon.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zahelan zal ….", follows: "zalazun gewem blahelan.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zahelan zal ….", follows: "zahelan gewem blazozon.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zahelan zal ….", follows: "zahelan gewem blalazun.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zal … vowurol.", follows: "zazozon hewem blalazun vowurol.", fill: [{ roles: ["adverb"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows, the model is the other members: each one resembles the others." }, given: "zazozon zalazun zal … bladozal vowurol.", notFollows: "zazozon hewem blalazun vowurol.", answer: "unknown", yesFrom: "zazozon hewem blalazun vowurol.", fill: [{ roles: ["adverb"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun." }, works: "… wewem blohahal gelazem vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun." }, works: "zodozel wewem … gelazem vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun." }, works: "zodozel wewem blohahal … vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun." }, refused: "zodozel wewem … blohahal vowurol.", by: "likenessIntroduceModel", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun." }, refused: "zodozel … wewem blohahal vowurol.", by: "wNoHost", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun." }, refused: "wewem blohahal … zodozel vowurol.", by: "predicateBeforeNoun", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "relations.md#likeness", quote: "Write **`wewem`**, then the model as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then the `/ɡ/` adjective, all right after the noun." }, refused: "zodozel vowurol wewem blohahal ….", by: "predicateAfterVerb", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "relations.md#likeness", quote: "After `wewem`, the adjective names the scale and claims only the match, as a tie does." }, given: "zazozon wewem blalazun ….", notFollows: "zazozon ….", answer: "unknown", yesFrom: "zazozon ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "relations.md#likeness", quote: "After `wewem`, the adjective names the scale and claims only the match, as a tie does." }, given: "zazozon zalazun … gelazem.", notFollows: "zazozon gelazem.", answer: "unknown", yesFrom: "zazozon gelazem.", fill: [{ set: "parser.JOIN_SERIES", root: "equalRank", roles: ["subject"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "After `wewem`, the adjective names the scale and claims only the match, as a tie does." }, untestable: "That the match itself is claimed: the solver does not yet take *about as big as* from `wewem` to the tie `zoem` or back." },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` in the same place, the dog resembles a house and no quality is named:" }, worksIn: "zodozel wewem … gelazem vowurol.", soWorksIn: "zodozel gewem … vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` in the same place, the dog resembles a house and no quality is named:" }, works: "zodozel … blohahal vowurol.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` in the same place, the dog resembles a house and no quality is named:" }, given: "zazozon … blohahal.", notFollows: "zazozon wewem blohahal gelazem.", answer: "unknown", yesFrom: "zazozon wewem blohahal gelazem.", fill: [{ roles: ["adjective"], root: "ewe", endings: ["abstract"], plural: false, notGl: true }] },
    { cite: { anchor: "relations.md#likeness", quote: "With `gewem` in the same place, the dog resembles a house and no quality is named:" }, untestable: "That the dog that walks resembles a house: the solver leaves a `gewem` phrase before a verb out." },
    { cite: { anchor: "relations.md#likeness", quote: "The difference shows before a verb: in `zodozel wewem blohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk." }, given: "zodozel … blohahal gelazem vowurol.", follows: "zodozel vowurol.", fill: [{ roles: ["nextDescriber"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "The difference shows before a verb: in `zodozel wewem blohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk." }, given: "zodozel … blohahal gelazem vowurol.", notFollows: "zohahal vowurol.", answer: "unknown", yesFrom: "zohahal vowurol.", fill: [{ roles: ["nextDescriber"], root: "ewe", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "The difference shows before a verb: in `zodozel wewem blohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk." }, works: "zodozel zohahal … gelazem vowurol.", fill: [{ set: "parser.JOIN_SERIES", root: "equalRank", roles: ["subject"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#likeness", quote: "The difference shows before a verb: in `zodozel wewem blohahal gelazem vowurol.` only the dog walks, and in `zodozel zohahal zoem gelazem vowurol.` the dog and the house both walk." }, untestable: "That the dog and the house both walk after `zoem`: the solver does not yet read a verb after the tie and its adjective." },
    { cite: { anchor: "relations.md#exactly-like", quote: "When English says the match is exact (*walks exactly like a duck*, *a house just like Azozon's*), grade the likeness word with [`wuhuram`](very-and-slightly.md#grading-a-quality) *completely*." }, given: "zazozon … hewem blodozel vowurol.", follows: "zazozon hewem blodozel vowurol.", fill: [{ roles: ["nextDescriber"], root: "uhura", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#exactly-like", quote: "When English says the match is exact (*walks exactly like a duck*, *a house just like Azozon's*), grade the likeness word with [`wuhuram`](very-and-slightly.md#grading-a-quality) *completely*." }, given: "zohahal … gewem blohahal.", follows: "zohahal gewem blohahal.", fill: [{ roles: ["nextDescriber"], root: "uhura", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "relations.md#like-nothing-else", quote: "End the same relation word in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the only model: **`hewel`** on the event, **`gewel`** on a noun." }, works: "zohahal gewel ….", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "relations.md#like-nothing-else", quote: "End the same relation word in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the only model: **`hewel`** on the event, **`gewel`** on a noun." }, worksIn: "zazozon hewem … vowurol.", soWorksIn: "zazozon hewel … vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "relations.md#like-nothing-else", quote: "End the same relation word in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the only model: **`hewel`** on the event, **`gewel`** on a noun." }, untestable: "That the `bl-` word is a model and the only one: after `zazozon hewel blalazun vowurol.` or `zazozon gewel blalazun.` the solver does not yet answer whether Azozon is like Alazun, or like anyone else, with `hewem` or `gewem`." },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, works: "… om blazozon veruvol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, refused: "zazozon … om blalazun vowurol.", by: "genitiveHost", fill: [{ group: "adverb" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, refused: "zodozel … om blazozon.", by: "genitiveHost", fill: [{ group: "verb" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, refused: "om … zodozel veruvol.", by: "genitiveHost", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, works: "zodozel … om blazozon veruvol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, given: "zazozon dodozel … blalazun vayebel.", notFollows: "zazozon … blalazun vayebel.", answer: "unknown", yesFrom: "zazozon … blalazun vayebel.", fill: [{ kind: "hook", vowels: ["back"], endings: ["abstract"] }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, given: "zazozon dodozel … blalazun vayebel.", follows: "dodozel … blalazun zazozon vayebel.", fill: [{ kind: "hook", vowels: ["back"], endings: ["abstract"] }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`om` always needs a noun on its left: it belongs to the nearest noun before it (after that noun's `/ɡ/` words)." }, given: "zazozon dodozel gelazem … blalazun vayebel.", follows: "dodozel gelazem … blalazun zazozon vayebel.", fill: [{ kind: "hook", vowels: ["back"], endings: ["abstract"] }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After a verb or at the start of a full sentence there is no thing for B to use, so `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} can't go there: what you get is not a sentence at all." }, refused: "zodozel … om blazozon.", by: "genitiveHost", fill: [{ group: "verb" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After a verb or at the start of a full sentence there is no thing for B to use, so `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} can't go there: what you get is not a sentence at all." }, refused: "zodozel veruvol om ….", by: "genitiveHost", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After a verb or at the start of a full sentence there is no thing for B to use, so `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} can't go there: what you get is not a sentence at all." }, refused: "om … zodozel veruvol.", by: "genitiveHost", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "In `zodozel om blazozon veruvol.` it follows `zodozel`; move `om` and `blazozon` to the end, after `veruvol`, and you no longer have a sentence." }, works: "zodozel … blazozon veruvol.", fill: [{ kind: "hook", vowels: ["back"], endings: ["abstract"] }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "In `zodozel om blazozon veruvol.` it follows `zodozel`; move `om` and `blazozon` to the end, after `veruvol`, and you no longer have a sentence." }, refused: "zodozel veruvol … blazozon.", by: "genitiveHost", fill: [{ kind: "hook", vowels: ["back"], endings: ["abstract"] }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After the [join word](joins.md#right-close) of a list of nouns, `om` belongs to every item, so you write it once for the whole list." }, given: "zodozel zogozel zal om … vowurol.", follows: "zodozel om … vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After the [join word](joins.md#right-close) of a list of nouns, `om` belongs to every item, so you write it once for the whole list." }, given: "zodozel zogozel zal om … vowurol.", follows: "zogozel om … vowurol.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After the [join word](joins.md#right-close) of a list of nouns, `om` belongs to every item, so you write it once for the whole list." }, given: "zodozel zogozel zohahal zal om … vuzuvem.", follows: "zogozel om … vuzuvem.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After the [join word](joins.md#right-close) of a list of nouns, `om` belongs to every item, so you write it once for the whole list." }, given: "zazozon dodozel dogozel dal om … vayebel.", follows: "zazozon dodozel om … vayebel.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "After the [join word](joins.md#right-close) of a list of nouns, `om` belongs to every item, so you write it once for the whole list." }, works: "zodozel zogozel … om blahelan vowurol.", fill: [{ group: "joinWord", as: "subject" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" }, given: "zodozel zogozel zol … om blahelan.", follows: "zodozel zogozel om blahelan zol ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" }, given: "zodozel zogozel om blahelan zol ….", notFollows: "zodozel zogozel zol … om blahelan.", answer: "unknown", yesFrom: "zodozel zogozel zol … om blahelan.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" }, given: "zodozel zogozel zal … om blahelan vowurol.", follows: "zodozel om blahelan vowurol.", fill: [{ group: "adjective", as: "adjective" }], unanswered: [{ plural: true, why: "with `-x` the adjective is about the list as one unit, which the solver does not read beside `om` yet" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" }, given: "zodozel zogozel zal … om blahelan vowurol.", follows: "zogozel om blahelan vowurol.", fill: [{ group: "adjective", as: "adjective" }], unanswered: [{ plural: true, why: "with `-x` the adjective is about the list as one unit, which the solver does not read beside `om` yet" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" }, works: "zodozel zogozel zol … om blahelan vowurol.", fill: [{ group: "adverb" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" }, given: "zodozel zogozel zol … om blahelan vowurol.", follows: "zodozel om blahelan vowurol.", fill: [{ group: "adverb" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "When the items share another word after the join, such as the adjective of a [comparison](comparatives.md#comparatives), put `om` after that word, and it still belongs to every item:" }, given: "zodozel zogozel zol … om blahelan vowurol.", follows: "zogozel om blahelan vowurol.", fill: [{ group: "adverb" }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`gegunum` after a person is odd in the same way: `zazozon gegunum blalazun vowurol.` says that Alazun owns Azozon, and people are not owned." }, works: "… gegunum blalazun vowurol.", fill: [{ group: "noun", as: "subject", only: [{ said: "a person", endings: ["named"] }] }, { roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "social-ties.md#genitive", quote: "`gegunum` after a person is odd in the same way: `zazozon gegunum blalazun vowurol.` says that Alazun owns Azozon, and people are not owned." }, untestable: "That Alazun is the owner, and that it is odd to own a person: the solver leaves the `gegunum` phrase out, and what is odd is about the world." },
  ],
  summaries: {
    texts: [
      { anchor: "relations.md#likeness", says: "Ordinary `zewel` = a mirror.", name: "ordinary-mirror", kind: "noise", about: "lexicon", why: "a gloss of the plain noun; no form is ruled out" },
      { anchor: "relations.md#exchange", says: "Ordinary `zehal` = a currency exchange; `veham` = to trade.", name: "ordinary-currency-exchange", kind: "noise", about: "lexicon", why: "glosses of the plain noun and verb; no form is ruled out" },
      { anchor: "relations.md#proxy", says: "Ordinary `zanel` = an id.", name: "ordinary-id", kind: "noise", about: "lexicon", why: "a gloss of the plain noun; no form is ruled out" },
      { anchor: "social-ties.md#social-relations", says: "Joined subject and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → the tie points at the other members (`zazozon zalazun zal gamayam.` = are friends; `zazozon zalazun zal gohuyam.`).", kind: "pending", why: "the reader takes a tie word after the join as a SHARED adjective of each member (`shared:distribute`, `slot:adj`) with no landmark, so nothing points at the other members; only the likeness overlay gets each member to each other member (solver row 28)" },
    ],
    order: [
      { anchor: "relations.md#likeness", order: ["overlay.like.adverb#like-model-relation (src/grammar/clause/core.ts)", "overlay.like.adverb#optional-word-right (src/grammar/clause/core.ts)", "overlay.like.adjective#adverb-describes-action", "reader hookJob.genitive#plain-only-ever", "overlay.like.adverb#model-event-pair (src/grammar/clause/core.ts)", "overlay.like.adjective#joined-subject-and", "likenessIntroduceModel", "sentence.adjectivePackage.likenessWPair#after-adjective-names", "choose overlay.like.nextDescriber#choice-match-is", "sentence.adjectivePackage.likenessWPair#before-verb-they", "noise#ordinary-mirror"] },
      { anchor: "relations.md#exactly-like", order: ["overlay.like.adjective#exactly-like-model", "overlay.like.adjective#model-word-right", "sentence.likenessWPair.B", "overlay.like.adjective#weaker-degree-word"] },
      { anchor: "relations.md#like-nothing-else", order: ["overlay.likeClosed.adverb#likeness-relation-word", "overlay.likeClosed.adverb#leaves-other-models", "overlay.likeClosed.adverb#not-exactly-like", "likenessDegreeClosed"] },
      { anchor: "relations.md#exchange", order: ["overlay.inExchangeFor.adverb#other-side-of", "overlay.inExchangeFor.adverb#word-other-half", "overlay.inExchangeFor.adjective", "noise#ordinary-currency-exchange"] },
      { anchor: "relations.md#proxy", order: ["overlay.onBehalfOf.adverb#acting-as-another", "overlay.onBehalfOf.adverb#subject-does-act", "overlay.onBehalfOf.adverb#recipient-can-follow", "overlay.onBehalfOf.adjective", "overlay.onBehalfOf.adverb#not-benefit-hook", "noise#ordinary-id"] },
      { anchor: "social-ties.md#genitive", order: ["hookJob.genitive#thing-user-in", "hookJob.genitive#one-hook-whose", "hookJob.genitive#my-your", "hookJob.genitive#thing-s-word", "hookJob.genitive#no-verb-same", "hookJob.genitive#things-b-uses", "sentence.adjectivePackage.B (src/grammar/predication/core.ts)", "genitiveHost", "choose hookJob.genitive", "hookJob.genitive#after-noun-list", "hookJob.genitive#person-on-left", "hookJob.genitive#feeling-or-trait", "hookJob.genitive#for-b-on", "word.reading.sake (src/grammar/sakes/core.ts)"] },
      { anchor: "social-ties.md#social-relations", order: ["hookJob.genitive#person-tied-to", "sentence.adjectivePackage.B#tie-root-on (src/grammar/predication/core.ts)", "sentence.adjectivePackage.B#on-noun-in (src/grammar/predication/core.ts)", "pending", "sentence.adjectivePackage.B#roots-friend-of (src/grammar/predication/core.ts)", "choose hookJob.genitive#other-side-of", "choose hookJob.genitive#plain-s-on"] },
    ],
  },
};
