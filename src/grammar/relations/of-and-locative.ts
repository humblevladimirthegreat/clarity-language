// The rows of of-relations.md and locative-relations.md (the relations family): the of-relations and the locatives;
// what the engines do today (filled in P2 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/relations/of-and-locative.ts",
  constructions: [
    // ---- the of-relations (`lexicon-overlays.csv`, kind `of_relation`): every member on `/ɡ/`, five on `/h/` ----
    // `overlay.about.adverb` is anchored on `topic.md#topic-dependents`, so no `/h/` set row: that family writes its row,
    // with the same `reads` as the five here (`hehugom` reads as `overlay:of_relation:adverb`).
    {
      id: "overlay.ofRelation.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.ofRelation" }],
      eachMember: true,
      memberId: "overlay.{member}.adjective",
      reads: { class: "detail:relation", classKey: "overlay:of_relation:adjective" },
      // The realizer writes it as one of the term's adjectives, `g-GLOSS` with its landmark as a `bl-` word.
      prefer: { preferSlot: "afterHost", realize: "relationWord" },
      status: "allowed",
      cite: [
        { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/ɡ/` and put it right after the noun." },
        { anchor: "of-relations.md#of-relations", quote: "They do it as SHARED words, written right after the join word so they describe every item ([every and none, by set](universals-domains.md#kind-domains))." },
      ],
      agentText: [
        { anchor: "of-relations.md#of-relations", says: "six of-ties, relation word on `/ɡ/` right after the noun (or `/h/` on the event) + the extra noun in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, the hosted pair of *like*: `gobom` part of, `gadam` contents of, `gulom` made of, `gaham` from (origin), `guvam` depiction, `gehugom` about (`zazozon danal gehugom blalazun vayebel.`).", name: "six-of-ties" },
        { anchor: "of-relations.md#of-relations", says: "*A piece of* = substance + `gozowum`, no `/b/` → the whole is left open; `gozowum` is the seventh root of the table and the only one listed on `/ɡ/` alone, with no form on an event; `gobom` = a part that belongs to the thing's structure, `gozowum` = a piece taken off it.", name: "piece-of-substance" },
        { anchor: "of-relations.md#of-relations", says: "`gadam`: the noun before it = the vessel, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = the filling; *tea of the teapot* = hook `al`, not `gadam`.", name: "noun-before-it" },
        { anchor: "of-relations.md#of-relations", says: "Both on one work → one before the noun with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} (`zazozon glehugom blezahem dugewel guvam blodozel vayebel.`).", name: "both-on-one" },
        { anchor: "of-relations.md#of-relations", says: "*Her photo*: kept = `om`, shows her = `guvam`; the person shown or written about is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word in the work's phrase → their yes = `hwevam` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}.", name: "her-photo-kept" },
        { anchor: "of-relations.md#of-relations", says: "After a join, `gobom` / `gaham` as SHARED words limit the set (`zual gobom bluvayal vezuvel.`, `zual gaham blanaham vowurol.`); a hook after the join = an extra noun of the clause, set unchanged (`zual ul blanaham vowurol.`).", name: "after-join-as" },
      ],
      accept: [
        { text: "zazozon dahebal gobom blalazun vayebel.", teach: true },
        { text: "zazozon dedodal gadam bledudal vayebel.", teach: true },
        { text: "zazozon dohahal gulom blulol vayebel.", teach: true },
        { text: "zalazun gaham blazahol vowurol.", teach: true },
        { text: "zazozon dugewel guvam blayan vayebel.", teach: true },
        { text: "zazozon danal gehugom blalazun vayebel.", teach: true },
        { text: "zual gobom bluvayal vezuvel.", teach: true },
        { text: "zual gaham blanaham vowurol.", teach: true },
        { text: "zazozon dobodel gozowum vayebel.", teach: true },
        "zazozon glehugom blezahem dugewel guvam blodozel vayebel.",
        "zuwen dugewel guvam blayan vobohal hwevam blalazun.",
      ],
      reject: [],
      choose: [
        { anchor: "of-relations.md#of-relations", name: "work-reproduces-how", picks: [{ form: "`guvam`", when: "the work reproduces how a thing looks, sounds or is shaped (photo, recording, model, map, statue, imitation)" }, { form: "`gehugom`", when: "everything else a work conveys (a description, a character based on someone)" }, { form: "origin `gaham`", when: "a transcript" }] },
        { anchor: "of-relations.md#of-relations", name: "plain-azozon-s", picks: [{ form: "the hook `om`", when: "plain *Azozon's*, no particular tie" }] },
      ],
    },
    {
      id: "overlay.partOf.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.ofRelation", root: "partOf" }],
      hosted: ["partner"],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:adverb" },
      // The realizer writes a hosted relation right before the verb (`out.before`, src/realize/details-relation.ts relationDetail).
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: [
        { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
        { anchor: "of-relations.md#of-relations", quote: "Like any [adverb](/clause#adverbs-h), the pair may go anywhere in the sentence, and the usual place is right before the verb." },
      ],
      accept: [{ text: "zazozon hobom bleguval vudurol.", teach: true }, "zazozon vudurol hobom bleguval."],
      reject: [],
      // the pair says the same before the verb and after it; the realizer writes it before, as the page does
      same: [["zazozon hobom bleguval vudurol.", "zazozon vudurol hobom bleguval."]],
    },
    {
      id: "overlay.ofRelation.adverb",
      memberId: "overlay.{member}.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.ofRelation" }],
      hosted: ["partner"],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:adverb" },
      status: "allowed",
      cite: { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
      accept: [],
      reject: [],
      members: {
        contents: { accept: [{ text: "zazozon hadam bledudal vobuvul.", teach: true }, "zazozon vobuvul hadam bledudal."] },
        material: {
          cite: { anchor: "of-relations.md#of-relations", quote: "A [recipient](/hooks#landmark-test), a plain `/b/` word, can follow once the pair is complete." },
          accept: [{ text: "zazozon hulom blulol vaguyel.", teach: true }, "zazozon vaguyel hulom blulol.", "zazozon vaguyel hulom blulol bahelan."],
        },
        origin: { accept: [{ text: "zalazun haham blazahol vowurol.", teach: true }, "zalazun vowurol haham blazahol."] },
        depiction: { accept: [{ text: "zazozon huvam blalazun vubewol.", teach: true }, "zazozon vubewol huvam blalazun."] },
      },
    },

    // ---- the locatives (`lexicon-overlays.csv`, kind `locative`): every member on `/h/` and on `/ɡ/` ----
    {
      id: "overlay.locative.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.locative" }],
      hosted: ["landmark"],
      eachMember: true,
      memberId: "overlay.{member}.adverb",
      reads: { class: "detail:place", classKey: "overlay:locative:adverb" },
      // The realizer writes a list landmark's members each as a `bl-` word and its join as a `b-` word, and the relation
      // right before the verb (`out.before`, src/realize/details-relation.ts relationDetail).
      prefer: { preferSlot: "detailsBefore", realize: "landmark" },
      status: "allowed",
      cite: [
        { anchor: "locative-relations.md#locative-relations", quote: "Each of the three roots has an `/h/` form for the verb and a `/ɡ/` form for a noun:" },
        { anchor: "locative-relations.md#path-and-far-side", quote: "Here are the four, each with its verb form and its noun form:" },
        { anchor: "locative-relations.md#locative-relations", quote: "A relation root says it with its role letter: `hedam` on `/h/` describes the act, and `gedam` on `/ɡ/` describes the noun right before it." },
        // The house form (settling rule 9): the page names the place `preferSlot` states.
        { anchor: "locative-relations.md#locative-relations", quote: "Like any [adverb](/clause#adverbs-h), it may go anywhere in the sentence with its landmark right after it, and the usual place is right before the verb" },
      ],
      agentText: [
        { anchor: "locative-relations.md#locative-relations", says: "*Between*, *across*, *around* = relation root + landmark in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the shape of `hewem` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}; `/h/` form on the verb, `/ɡ/` form on a noun.", name: "between-across-around" },
        { anchor: "locative-relations.md#locative-relations", says: "The `/h/` form goes anywhere an adverb may, its landmark right after it; usual place = right before the verb (`zalazun hedam bledavol blezahol bal vehohel.` = `zalazun vehohel hedam bledavol blezahol bal.`).", name: "form-goes-anywhere" },
        { anchor: "locative-relations.md#locative-relations", says: "One host rule (clause#role-letters, linked): both take their landmark in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after them; a relation root names what it describes by its role letter (`hedam` the act, `gedam` the noun), a hook by its position (right after a `/b/` noun that noun, elsewhere the act).", name: "one-host-rule" },
        { anchor: "locative-relations.md#locative-relations", says: "`hohom` / `gohom` across: edge to far edge (street, river) vs hook `uel` through the inside (crowd, tunnel): `zazozon vowurol hohom blezahol.` vs `zazozon vowurol uel blezahol.`.", name: "across-edge-to" },
        { anchor: "locative-relations.md#locative-relations", says: "`hevam` / `gevam` around: on all sides of one landmark (`zogozelx vehohel hevam bledavol.`) vs `em` near = only close (`zogozelx vehohel em bledavol.`).", name: "around-on-all" },
        { anchor: "locative-relations.md#path-and-far-side", says: "four more relation roots, each + one landmark in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it; `/h/` form on the verb, `/ɡ/` form on a noun.", name: "four-more-relation" },
        { anchor: "locative-relations.md#path-and-far-side", says: "`hegalom` / `gegalom` past: the path comes near the landmark and goes on, no stop, no going in (`zazozon vowurol hegalom blohahal.`); vs `em` near = only close (`zazozon vowurol em blohahal.`); vs `hohom` across = the path reaches both edges; `gegalom` on a noun = what you reach by going past the landmark (`zohahal gegalom blezahol`).", name: "past-path-comes" },
        { anchor: "locative-relations.md#path-and-far-side", says: "`herahom` / `gerahom` along: the path, or a row of things, follows the long side of the landmark, on it or beside it (`zalazun veruvol herahom bledavol.`, `zohahalx gerahom bledavol`); no hook comes close (`uel` *through* goes through the inside).", name: "along-path-or" },
        { anchor: "locative-relations.md#path-and-far-side", says: "`havunam` / `gavunam` opposite: faces the landmark with a gap between (hook `uol` *against* names an opponent, not a place) (`zahelan vehohel havunam blazozon.`, `zohahal gavunam blezahol`); name the gap with `hohom` + the gap as its landmark (`zahelan vehohel havunam blazozon hohom blezahol.`).", name: "opposite-faces-landmark" },
        { anchor: "locative-relations.md#path-and-far-side", says: "`huzurum` / `guzurum` beyond: on the far side of the landmark from where the speaker stands, no path (hook `ual` *out of* = a path leaving the inside) (`zalazun vehohel huzurum blezahol.`); past = a route that goes by the landmark, beyond = only the far side, no route (`zohahal guzurum blezahol`).", name: "beyond-on-far" },
      ],
      accept: [
        { text: "zalazun vehohel hedam bledavol blezahol bal.", teach: true },
        "zalazun vowurol hohom blohol.",
        { text: "zogozelx vehohel hevam bledavol.", teach: true },
        { text: "zazozon vowurol hegalom blohahal.", teach: true },
        { text: "zalazun veruvol herahom bledavol.", teach: true },
        { text: "zahelan vehohel havunam blazozon.", teach: true },
        "zahelan vehohel havunam blazozon hohom blezahol.",
        { text: "zalazun vehohel huzurum blezahol.", teach: true },
        { text: "zalazun hedam bledavol blezahol bal vehohel.", teach: true },
      ],
      reject: [],
    },
    {
      id: "overlay.locative.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.locative" }],
      eachMember: true,
      memberId: "overlay.{member}.adjective",
      reads: { class: "detail:place", classKey: "overlay:locative:adjective" },
      // As the of-relations: one of the term's adjectives, its landmark a `bl-` word.
      prefer: { preferSlot: "afterHost", realize: "relationWord" },
      status: "allowed",
      cite: [
        { anchor: "locative-relations.md#locative-relations", quote: "Each of the three roots has an `/h/` form for the verb and a `/ɡ/` form for a noun:" },
        { anchor: "locative-relations.md#path-and-far-side", quote: "Here are the four, each with its verb form and its noun form:" },
      ],
      agentText: [
        { anchor: "locative-relations.md#locative-relations", saidBy: "overlay.locative.adverb#between-across-around" },
        { anchor: "locative-relations.md#path-and-far-side", saidBy: "overlay.locative.adverb#four-more-relation" },
        { anchor: "locative-relations.md#path-and-far-side", saidBy: "overlay.locative.adverb#past-path-comes" },
        { anchor: "locative-relations.md#path-and-far-side", saidBy: "overlay.locative.adverb#beyond-on-far" },
      ],
      accept: [
        { text: "zazozon gedam bledavol blezahol bal vehohel.", teach: true },
        "zalazun gohom blowulal vowurol.",
        { text: "zogozelx gevam bledavol", teach: true },
        "zahelan gegalom blohol vowurol.",
        { text: "zohahalx gerahom bledavol", teach: true },
        { text: "zohahal gavunam blezahol", teach: true },
        { text: "zohahal guzurum blezahol", teach: true },
      ],
      reject: [],
    },
  ],
  prose: {
    judged: ["of-relations.md", "locative-relations.md"],
    noise: [
      { anchor: "of-relations.md#of-relations", quote: "With no `/b/`, the whole it was cut from is left open.", why: "what `gozowum` leaves unsaid with no landmark: the sentence is its meaning, not a rule of form" },
      { anchor: "of-relations.md#of-relations", quote: "When you mean plain *Azozon's*, with no particular tie, use the hook [`om`](/social-ties#genitive) (`zodozel om blazozon`).", why: "advice on which word says a plain tie, pointing to social-ties.md#genitive" },
      { anchor: "locative-relations.md#locative-relations", quote: "`oel` *toward* gives only the heading.", why: "the meaning of a hook, by contrast with the relation words" },
      { anchor: "locative-relations.md#locative-relations", quote: "The hook `em` *near* says only that the person or thing is close.", why: "the meaning of a hook, by contrast with `hevam`" },
      { anchor: "locative-relations.md#locative-relations", quote: "**Compare with:** a plain `/b/` word is the recipient, never a landmark ([landmark rule](/hooks#landmark-test)).", why: "a compare-with pointer to the recipient, taught on its own page" },
      { anchor: "locative-relations.md#locative-relations", quote: "Neither one places a thing between two landmarks.", why: "the meaning of the hook `uol`, by contrast with `hedam`" },
      { anchor: "locative-relations.md#locative-relations", quote: "A hook has no role letter, so its position says it instead", why: "restates where an extra-noun hook attaches, which `sentence.hookUnit.ExtraNoun` cites from `hooks.md#extra-noun` and `extra-noun-hooks.md`" },
      { anchor: "locative-relations.md#path-and-far-side", quote: "No hook says *along*: `uel` *through* would take the path through the inside of the train.", why: "the meaning of the hook `uel`, by contrast with `herahom`" },
      { anchor: "locative-relations.md#path-and-far-side", quote: "`huzurum` names no path, only the far side.", why: "the meaning of `huzurum`, by contrast with the hook `ual`" },
      { anchor: "locative-relations.md#path-and-far-side", quote: "The hook `em` *near* says only that the person is close:", why: "the meaning of a hook, by contrast with `hegalom`" },
      { anchor: "locative-relations.md#path-and-far-side", quote: "`zohahal guzurum blezahol` *a house beyond the station* names only the far side, with no route.", why: "the meaning of `guzurum` against `gegalom`, not a rule of form" },
      { anchor: "locative-relations.md#intermediate-pick-one", quote: "**`gegalom`** would say where Ahelan is, and leave the walk with no route.", why: "a practice answer's meaning, not a rule of form" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "Like any [adverb](/clause#adverbs-h), it may go anywhere in the sentence with its landmark right after it, and the usual place is right before the verb: `zalazun hedam bledavol blezahol bal vehohel.` says the same as the first example." }, given: "zalazun hedam … bal vehohel.", follows: "zalazun vehohel hedam … bal.", fill: [[{ roles: ["extraNoun"], bl: true, endings: ["concrete", "named"], family: ["content"], reading: ["ordinary"], plural: false, notSet: "closed.pronoun" }, { roles: ["extraNoun"], bl: true, endings: ["concrete", "named"], family: ["content"], reading: ["ordinary"], plural: false, notSet: "closed.pronoun" }]] },
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "Like any [adverb](/clause#adverbs-h), it may go anywhere in the sentence with its landmark right after it, and the usual place is right before the verb: `zalazun hedam bledavol blezahol bal vehohel.` says the same as the first example." }, given: "zalazun vehohel hedam … bal.", follows: "zalazun hedam … bal vehohel.", fill: [[{ roles: ["extraNoun"], bl: true, endings: ["concrete", "named"], family: ["content"], reading: ["ordinary"], plural: false, notSet: "closed.pronoun" }, { roles: ["extraNoun"], bl: true, endings: ["concrete", "named"], family: ["content"], reading: ["ordinary"], plural: false, notSet: "closed.pronoun" }]] },
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "Like any [adverb](/clause#adverbs-h), it may go anywhere in the sentence with its landmark right after it, and the usual place is right before the verb: `zalazun hedam bledavol blezahol bal vehohel.` says the same as the first example." }, given: "zalazun vehohel hedam … bal.", follows: "hedam … bal zalazun vehohel.", fill: [[{ roles: ["extraNoun"], bl: true, endings: ["concrete", "named"], family: ["content"], reading: ["ordinary"], plural: false, notSet: "closed.pronoun" }, { roles: ["extraNoun"], bl: true, endings: ["concrete", "named"], family: ["content"], reading: ["ordinary"], plural: false, notSet: "closed.pronoun" }]] },
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "Like any [adverb](/clause#adverbs-h), it may go anywhere in the sentence with its landmark right after it, and the usual place is right before the verb: `zalazun hedam bledavol blezahol bal vehohel.` says the same as the first example." }, works: "zalazun hedam … bal vehohel.", fill: [[{ roles: ["extraNoun"], bl: true, root: "edavo" }, { roles: ["extraNoun"], bl: true, root: "ezaho" }]] },
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "<a id=\"host-rule\"></a>\nA hook and a relation root take their landmark the same way, in a `bl-` word right after them." }, worksIn: "zazozon vowurol al ….", soWorksIn: "zazozon vowurol hegalom ….", fill: [{ roles: ["extraNoun"], bl: true, family: ["content"] }] },
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "<a id=\"host-rule\"></a>\nA hook and a relation root take their landmark the same way, in a `bl-` word right after them." }, worksIn: "zazozon vowurol hegalom ….", soWorksIn: "zazozon vowurol al ….", fill: [{ roles: ["extraNoun"], bl: true }] },
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "<a id=\"host-rule\"></a>\nA hook and a relation root take their landmark the same way, in a `bl-` word right after them." }, worksIn: "zazozon vowurol al ….", soWorksIn: "zazozon vowurol hegalom ….", fill: [{ roles: ["extraNoun"], bl: true, tagVowels: 1 }], pending: "A tag on `-l` is a landmark after a hook (`al blwal`) and none after a relation root (`hegalom blwal`: `blNoHost`, whose message asks for the host that stands there), where the same tag on `-r` is one after both. The parser looks wrong." },
    { cite: { anchor: "locative-relations.md#locative-relations", quote: "<a id=\"host-rule\"></a>\nA hook and a relation root take their landmark the same way, in a `bl-` word right after them." }, works: "zazozon vowurol … blohahal.", fill: [{ kind: "hook", endings: ["concrete"] }, { kind: "hook", vowels: ["openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"], endings: ["abstract"] }, { set: "overlay.locative", roles: ["adverb"], plural: false }] },
    { cite: { anchor: "locative-relations.md#path-and-far-side", quote: "Each is a relation root too, and takes one landmark in a `bl-` word, the same way *across* and *around* do." }, works: "zazozon vowurol … blohahal.", fill: [{ set: "overlay.locative", roots: ["past", "along", "opposite", "beyond", "across", "around"], roles: ["adverb"], plural: false }] },
    { cite: { anchor: "locative-relations.md#path-and-far-side", quote: "Each is a relation root too, and takes one landmark in a `bl-` word, the same way *across* and *around* do." }, works: "zazozon … blohahal vowurol.", fill: [{ set: "overlay.locative", roots: ["past", "along", "opposite", "beyond", "across", "around"], roles: ["adjective"], notGl: true, plural: false }] },
    { cite: { anchor: "of-relations.md#of-relations", quote: "With any other act, `hehugom` is the *as for* you already know, which sets the scene for that one clause ([topic words and dependents](/topic#topic-dependents))." }, given: "hehugom blalazun zodozel ….", follows: "zodozel ….", fill: [{ roles: ["verb"], endings: ["concrete"], family: ["content"], reading: ["ordinary"], plural: false }] },
  ],
  summaries: {
    texts: [
      { anchor: "locative-relations.md#locative-relations", says: "Plain nouns: `zedal` sandwich, `zohol` bridge, `zeval` carousel.", name: "plain-nouns-sandwich", kind: "noise", about: "lexicon", why: "glosses of the plain nouns; no form is ruled out" },
      { anchor: "locative-relations.md#path-and-far-side", says: "Plain nouns: `zegalol` comet, `zerahol` railway, `zavunal` volleyball, `zuzurul` sunset.", name: "plain-nouns-comet", kind: "noise", about: "lexicon", why: "glosses of the plain nouns; no form is ruled out" },
      { anchor: "of-relations.md#of-relations", says: "Plain nouns: `zobol`, `zadal`, `zulol`, `zahal`, `zuval`, `zehugol`.", name: "plain-nouns", kind: "noise", about: "lexicon", why: "names the plain nouns of the roots; no form is ruled out" },
    ],
    order: [
      { anchor: "locative-relations.md#locative-relations", order: ["sentence.hookUnit.ExtraNoun#in-on-at (src/grammar/hooks/core.ts)", "sentence.hookUnit.ExtraNoun#from-and-to (src/grammar/hooks/core.ts)", "sentence.hookUnit.ExtraNoun#goal-first-says (src/grammar/hooks/core.ts)", "reader sentence.hookUnit.ExtraNoun#hook-keeps-its (src/grammar/hooks/core.ts)", "sentence.hookUnit.ExtraNoun#hook-right-after (src/grammar/hooks/core.ts)", "overlay.locative.adverb#between-across-around", "overlay.locative.adverb#form-goes-anywhere", "overlay.locative.adverb#one-host-rule", "sentence.hUnitRule.boundJoinTail#between-both-landmarks (src/grammar/joins/relations.ts)", "sentence.hUnitRule.boundJoinTail#everything-in-after (src/grammar/joins/relations.ts)", "overlay.locative.adverb#across-edge-to", "overlay.locative.adverb#around-on-all", "noise#plain-nouns-sandwich", "sentence.hookUnit.ExtraNoun#plain-recipient-never (src/grammar/hooks/core.ts)"] },
      { anchor: "locative-relations.md#path-and-far-side", order: ["overlay.locative.adverb#four-more-relation", "overlay.locative.adverb#past-path-comes", "overlay.locative.adverb#along-path-or", "overlay.locative.adverb#opposite-faces-landmark", "overlay.locative.adverb#beyond-on-far", "noise#plain-nouns-comet"] },
      { anchor: "of-relations.md#of-relations", order: ["overlay.ofRelation.adjective#six-of-ties", "overlay.about.adverb#word-what-follows (src/grammar/topic.ts)", "overlay.about.adverb#on-event-pair (src/grammar/topic.ts)", "overlay.ofRelation.adjective#piece-of-substance", "overlay.ofRelation.adjective#noun-before-it", "choose overlay.ofRelation.adjective#work-reproduces-how", "overlay.ofRelation.adjective#both-on-one", "overlay.ofRelation.adjective#her-photo-kept", "overlay.ofRelation.adjective#after-join-as", "choose overlay.ofRelation.adjective#plain-azozon-s", "noise#plain-nouns"] },
    ],
  },
} satisfies GrammarFile;
