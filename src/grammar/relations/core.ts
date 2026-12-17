// The rows of relations.md and social-ties.md (the relations family): likeness (exactly like among it), exchange, proxy and social ties;
// what the engines do today (filled in P2 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/relations/core.ts",
  constructions: [
    // ---- likeness (`lexicon-overlays.csv`, kind `likeness`: `ewem`, `ewel`); `overlay.ewem.h` is a row of clause/core.ts ----
    // An overlay word reads `overlay:<kind>:<pos>` (classes.ts); `ewel` has kind `likeness`, so its rows carry the likeness keys.
    {
      id: "overlay.ewem.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.likeness", root: "ewem" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:g" },
      // The realizer writes it as one of the term's adjectives, `g-GLOSS` with its landmark as a `bl-` word.
      prefer: { preferSlot: "afterHost", realize: "relationWord" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "On a noun, the same root is **`gewem`**, and it describes the person or thing:" },
        { anchor: "relations.md#likeness", quote: "The event or thing itself is real, and the `bl-` word only names what you compare it to." },
        { anchor: "relations.md#likeness", quote: "With `gewem` and no verb, the sentence says what Azozon is like" },
        { anchor: "relations.md#likeness", quote: "When the subject is a joined list and no `bl-` word follows, the model is the other members: each one resembles the others." },
        { anchor: "relations.md#likeness", quote: "With `gewem` in the same place, the dog resembles a house and no quality is named:" },
      ],
      accept: [{ text: "zohahal gewem blazozon", teach: true }, { text: "zazozon gewem bladozal.", teach: true }, { text: "zodozel gewem blohahal vowurol.", teach: true }, { text: "zazozon zalazun zal gewem.", teach: true }],
      reject: [],
    },
    // On `/w/` the word reads this key; inside a likeness pair the reader gives the pair's `slot:likeness` instead.
    {
      id: "overlay.ewem.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.likeness", root: "ewem" }],
      reads: {
        class: "detail:likeness",
        classKey: "overlay:likeness:w",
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
          { name: "likeness", slot: { letters: ["w"], set: "overlay.likeness" }, min: 1, max: 1 },
          { name: "model", slot: { letters: ["b"], bl: true }, min: 1, max: 1 },
          { name: "adjective", slot: { letters: ["g"] }, min: 1, max: 1 },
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
        positions: [{ name: "likeness", slot: { letters: ["w"], set: "overlay.likeness" }, min: 1, max: 1 }],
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
          { name: "likeness", slot: { letters: ["w"], set: "overlay.likeness" }, min: 1, max: 1 },
          { name: "model", slot: { letters: ["b"], bl: true }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:likeness", classKey: "slot:likeness" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#likeness", quote: "Unlike other `/w/` words, `wewem` hosts a `bl-` word: its model, which sits between `wewem` and the adjective." },
        { anchor: "relations.md#exactly-like", quote: "`wuhuram` goes before `wewem`, and the `bl-` model still sits right after `wewem`." },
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
      slots: [{ letters: ["w"], set: "overlay.likeness" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { bl: true } },
      status: "allowed",
      message: "a likeness /w/ word introduces its model with a bl- word (wewem blohahal gelazem)",
      cite: [{ anchor: "relations.md#likeness", quote: "Leave the `bl-` model out and what's left is not a sentence." }],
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
      rejection: "likenessIntroduceModel",
      slots: [{ letters: ["w"], set: "overlay.likeness" }],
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
      id: "overlay.eham.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.exchange", root: "eham" }],
      reads: {
        class: "detail:relation",
        classKey: "overlay:exchange:h",
        classNote: "With no `bl-` word in a clause whose subject is an `a` join, the model is the other members (`zazozon zalazun zal heham vowurol.`): the detail stays the claim's and carries `values.role` `distribute`, each member to each other member, as a SHARED `/ɡ/` relation word after the join does",
      },
      // The realizer writes a hosted relation right before the verb (`out.before`, src/realize/details-relation.ts relationDetail).
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#exchange", quote: "The relation word is **`heham`**, and its `bl-` word names what is given in return." },
        { anchor: "relations.md#likeness", quote: "Every hosted relation follows this rule." },
      ],
      noTeaching: {
        "relations.md#likeness": "relations.md#likeness states a rule every hosted relation shares, before `heham` is taught (relations.md#exchange, which shows it)",
      },
      accept: [{ text: "zazozon danal heham blohowel veham.", teach: true }, { text: "zazozon daral heham blanal varal balazun.", teach: true }, "zazozon zalazun zal heham vowurol."],
      reject: [],
    },
    {
      id: "overlay.eham.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.exchange", root: "eham" }],
      reads: { class: "detail:relation", classKey: "overlay:exchange:g" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#exchange", quote: "On a noun, the same root is **`geham`** (`danal geham blohowel` *a book for a hammer*)." },
        { anchor: "relations.md#likeness", quote: "Every hosted relation follows this rule." },
      ],
      noTeaching: {
        "relations.md#likeness": "relations.md#likeness states a rule every hosted relation shares, before `geham` is taught (relations.md#exchange, which shows it)",
      },
      accept: [{ text: "danal geham blohowel", teach: true }, "zazozon zalazun zal geham."],
      reject: [],
    },
    {
      id: "overlay.anem.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.proxy", root: "anem" }],
      reads: {
        class: "detail:relation",
        classKey: "overlay:proxy:h",
        classNote: "With no `bl-` word in a clause whose subject is an `a` join, the model is the other members (`zazozon zalazun zal hanem vowurol.`): the detail stays the claim's and carries `values.role` `distribute`, each member to each other member, as a SHARED `/ɡ/` relation word after the join does",
      },
      // The realizer writes a hosted relation right before the verb (`out.before`, src/realize/details-relation.ts relationDetail).
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#proxy", quote: "The subject still does the act." },
        { anchor: "relations.md#proxy", quote: "A recipient `/b/` can follow once the pair is complete, and then the sentence names both people: `zazozon hanem blalazun vezuyol bahelan` (*tells Ahelan on behalf of Alazun*)." },
        { anchor: "relations.md#likeness", quote: "Every hosted relation follows this rule." },
      ],
      noTeaching: {
        "relations.md#likeness": "relations.md#likeness states a rule every hosted relation shares, before `hanem` is taught (relations.md#proxy, which shows it)",
      },
      accept: [{ text: "zazozon hanem blalazun vezuyol.", teach: true }, { text: "zazozon hanem blalazun vezuyol bahelan.", teach: true }, "zazozon zalazun zal hanem vowurol."],
      reject: [],
    },
    {
      id: "overlay.anem.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.proxy", root: "anem" }],
      reads: { class: "detail:relation", classKey: "overlay:proxy:g" },
      status: "allowed",
      cite: [
        { anchor: "relations.md#proxy", quote: "On a noun, the same root is **`ganem`** (`danal ganem blalazun` *a book on behalf of Alazun*)." },
      ],
      accept: [{ text: "danal ganem blalazun", teach: true }],
      reject: [],
    },

    // ---- like B and nothing else (`ewel`, the likeness set's `-l` member, closed as same-role `ewel` is): the same keys as `ewem`'s rows ----
    {
      id: "overlay.ewel.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.likeness", root: "ewel" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:h" },
      // The realizer writes it as `h-GLOSS` with its degree words before it and its landmark as a `bl-` word, right
      // before the verb with the other hosted relations (as `overlay.ewem.h`, clause/core.ts).
      prefer: { preferSlot: "detailsBefore", realize: "likenessDetail" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "Some words name a relation that needs a second person or thing (*like …*: like whom?)." },
        { anchor: "relations.md#like-nothing-else", quote: "End the same relation word in `-l` and the `bl-` word is the only model: **`hewel`** on the event, **`gewel`** on a noun." },
        { anchor: "relations.md#like-nothing-else", quote: "Use it when English says *only like* or *like nothing else*: the sentence shuts out every other model." },
        { anchor: "same-role-words.md#same-role-like", quote: "[`hewel`](/relations#like-nothing-else) has the same `-l` and also shuts out every model but B." },
        { anchor: "same-role-words.md#same-role-like", quote: "Ahelan is only what the walk is compared to, so the sentence doesn't say Ahelan walks:" },
      ],
      noTeaching: {
        "clause.md#extra-nouns": "clause.md cites only the relation that needs a second noun, which hewem shows; hewel (like nothing else) is taught at relations.md#like-nothing-else, so no example at clause.md#extra-nouns can use it.",
      },
      accept: [{ text: "zazozon hewel bladozal vowurol.", teach: true }, "zazozon zalazun zal hewel vowurol.", { text: "zazozon hewel blahelan vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.ewel.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.likeness", root: "ewel" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:g" },
      // As `overlay.ewem.g`: one of the term's adjectives, its landmark a `bl-` word.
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
      slots: [{ letters: ["w"], root: "ewe", endings: ["l"] }],
      slotsList: "rejected",
      status: "open",
      note: "A match of degree with B is a match with everything of that degree, so leaving the other models out says nothing.",
      advice: "For *exactly as … as*, use `wuhuram wewem`.",
      message: "wewel has no reading: a degree match with B matches every other thing of that degree; for exactly as … as, write wuhuram wewem (`zodozel wuhuram wewem bladozal gelazem`)",
      cite: [
        { anchor: "relations.md#like-nothing-else", quote: "On `/w/`, `wewel` is not a word." },
        { anchor: "relations.md#like-nothing-else", quote: "A dog as big as a duck is as big as everything else of that size, so saying the duck is the only model would say nothing more." },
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
      ],
      accept: [{ text: "zodozel om blazozon veruvol.", teach: true }, { text: "zodozel gelazem om bluwen vezuvel.", teach: true }, { text: "zodozel gelazem om bluwen.", teach: true }, "zodozel zogozel zal om blahelan vowurol.", { text: "zazozon om blalazun vowurol.", teach: true }],
      reject: [],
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
      ],
      accept: [{ text: "zodozel om blazozon veruvol.", teach: true }, { text: "zodozel om blalazun veruvol. om blazozon.", teach: true }],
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
        why: "It translates one practice answer; the `overlay.ewel.g` row states the reading.",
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
        why: "The sentence is about `hewem` + `blarl`, whose row `overlay.ewem.h` is in clause/core.ts, which this batch does not edit; a cite there would back it.",
      },
      {
        anchor: "social-ties.md#genitive",
        quote: "`om` never names a feeling or trait either: a feeling or trait is something B has, not something B uses.",
        why: "No slot field names a semantic class (feeling or trait) of the host noun.",
      },
      {
        anchor: "social-ties.md#social-relations",
        quote: "With no `bl-` word after a joined subject, the tie points at the other members, as with `gewem` ([likeness](relations.md#likeness)), where the same shape means *alike*.",
        why: "The reading distributes, but the tie words are plain lexicon words with no row in this family, and the row that states a joined subject's distribute is not this file's.",
      },
    ],
  },
} satisfies GrammarFile;
