// The rows of of-relations.md and locative-relations.md (the relations family): the of-relations and the locatives;
// what the engines do today (filled in P2 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/relations/of-and-locative.ts",
  constructions: [
    // ---- the of-relations (`lexicon-overlays.csv`, kind `of_relation`): every member on `/ɡ/`, five on `/h/` ----
    // `overlay.ehugom.h` is anchored on `topic.md#topic-dependents`, so no `/h/` set row: that family writes its row,
    // with the same `reads` as the five here (`hehugom` reads as `overlay:of_relation:h`).
    {
      id: "overlay.ofRelation.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.ofRelation" }],
      eachMember: true,
      memberId: "overlay.{member}.g",
      reads: { class: "detail:relation", classKey: "overlay:of_relation:g" },
      // The realizer writes it as one of the term's adjectives, `g-GLOSS` with its landmark as a `bl-` word.
      prefer: { preferSlot: "afterHost", realize: "relationWord" },
      status: "allowed",
      cite: [
        { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/ɡ/` and put it right after the noun." },
        { anchor: "of-relations.md#of-relations", quote: "They do it as SHARED words, written right after the join word so they describe every item ([every and none, by set](universals-domains.md#kind-domains))." },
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
      ],
      reject: [],
    },
    {
      id: "overlay.obom.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.ofRelation", root: "obom" }],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:h" },
      // The realizer writes a hosted relation right before the verb (`out.before`, src/realize/details-relation.ts relationDetail).
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
      accept: [{ text: "zazozon vudurol hobom bleguval.", teach: true }, "zazozon hobom bleguval vudurol."],
      reject: [],
    },
    {
      id: "overlay.adam.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.ofRelation", root: "adam" }],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:h" },
      status: "allowed",
      cite: { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
      accept: [{ text: "zazozon vobuvul hadam bledudal.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.ulom.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.ofRelation", root: "ulom" }],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:h" },
      status: "allowed",
      cite: [
        { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
        { anchor: "of-relations.md#of-relations", quote: "A [recipient](/hooks#landmark-test), a plain `/b/` word, can follow once the pair is complete." },
      ],
      accept: [{ text: "zazozon vaguyel hulom blulol.", teach: true }, "zazozon vaguyel hulom blulol bahelan."],
      reject: [],
    },
    {
      id: "overlay.aham.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.ofRelation", root: "aham" }],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:h" },
      status: "allowed",
      cite: { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
      accept: [{ text: "zalazun vowurol haham blazahol.", teach: true }],
      reject: [],
    },
    {
      id: "overlay.uvam.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.ofRelation", root: "uvam" }],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:h" },
      status: "allowed",
      cite: { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
      accept: [{ text: "zazozon vubewol huvam blalazun.", teach: true }],
      reject: [],
    },

    // ---- the locatives (`lexicon-overlays.csv`, kind `locative`): every member on `/h/` and on `/ɡ/` ----
    {
      id: "overlay.locative.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.locative" }],
      eachMember: true,
      memberId: "overlay.{member}.h",
      reads: { class: "detail:place", classKey: "overlay:locative:h" },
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
      accept: [
        { text: "zalazun vehohel hedam bledavol blezahol bal.", teach: true },
        "zalazun vowurol hohom blohol.",
        { text: "zogozelx vehohel hevam bledavol.", teach: true },
        { text: "zazozon vowurol hegalom blohahal.", teach: true },
        { text: "zalazun veruvol herahom bledavol.", teach: true },
        { text: "zahelan vehohel havunam blazozon.", teach: true },
        { text: "zalazun vehohel huzurum blezahol.", teach: true },
        { text: "zalazun hedam bledavol blezahol bal vehohel.", teach: true },
      ],
      reject: [],
    },
    {
      id: "overlay.locative.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.locative" }],
      eachMember: true,
      memberId: "overlay.{member}.g",
      reads: { class: "detail:place", classKey: "overlay:locative:g" },
      // As the of-relations: one of the term's adjectives, its landmark a `bl-` word.
      prefer: { preferSlot: "afterHost", realize: "relationWord" },
      status: "allowed",
      cite: [
        { anchor: "locative-relations.md#locative-relations", quote: "Each of the three roots has an `/h/` form for the verb and a `/ɡ/` form for a noun:" },
        { anchor: "locative-relations.md#path-and-far-side", quote: "Here are the four, each with its verb form and its noun form:" },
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
} satisfies GrammarFile;
