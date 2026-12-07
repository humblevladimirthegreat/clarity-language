// The rows of predication.md and label-reach.md (the predication family): classification, existence and identity; what
// the engines do today (filled in P2 of grammar-tables-predication-questions).
//
// Four groups. The clause-level `/ɡ/` unit (`unit:predicate`) and its reading on the subject. Existence: the
// `reading.existence` trace mark on `vuzuvem`, and the verbless feeling clause it rules out (`enforceVerbless`).
// Identity: the IDENTITY overlay on `gorel`, the hosted `/b/` label after it, and the reservations of the Identity
// section of unassigned-reserved.md. The two rules no field holds stay named predicates: a `/ɡ/` right after the verb
// (`enforceVerbPredicate`) and `gorem` with no `bl-` label (`enforceLooseIdentity`).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/predication/core.ts",
  constructions: [
    // ---- the clause-level `/ɡ/`: the predicate (Translator.claim reads it) ----
    {
      // The last bare `/ɡ/` of a verbless clause is the predicate; an earlier one is an adjective on the noun
      // (`sentence.npPackage.gPackage`, clause/modifiers.ts).
      id: "sentence.unit.predicate",
      shape: "placement",
      placement: {
        scope: "clause",
        positions: [
          { name: "subject", slot: { letters: ["z"] }, min: 1, max: 1 },
          { name: "predicate", slot: { letters: ["g"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:predicate", classNote: "Clause-level `/ɡ/`: fills `claim.predicate`" },
      prefer: { preferSlot: "predicate" },
      status: "allowed",
      cite: [
        { anchor: "predication.md#identity", quote: "On `/ɡ/` it puts Azozon in the kind:" },
        { anchor: "predication.md#property-is-adj", quote: "It's the pair you already write for *a blue dog*, and you add nothing to it: there's no verb and no separate *is*." },
        { anchor: "predication.md#property-is-adj", quote: "Only the last one is the predicate, and the ones before it describe the noun, as they would in a longer sentence:" },
        { anchor: "predication.md#classification", quote: "It's the same pattern as a quality, again with no word for *is*: the `/ɡ/` word is what English puts after *is a*." },
        { anchor: "predication.md#classification", quote: "A kind word followed by a quality is the case above: the last `/ɡ/` word is the predicate, so the kind word only describes the noun." },
        { anchor: "predication.md#existence", quote: "A new noun, such as a common noun on `-l`, also introduces its thing, as it does in any sentence, so *a dog is big* needs no `vuzuvem`:" },
      ],
      accept: ["zazozon gebayol.", "zazozon gamahum.", "zazozon godozel.", "zodozel gonumul gelazem.", "zazozon godozel gelazem.", "zodozel gelazem.", "zodozer gelazem."],
      reject: [],
      differ: [["zodozel gonumul gelazem.", "zodozel gelazem gonumul."]],
    },
    {
      // A `/ɡ/` word right after the verb: a `predicate` unit (not a hosted adjective) right after the `vp`, or after
      // the `vp` and a point-back hook of job `resume`, with no `np` unit right after it.
      id: "predicateAfterVerb",
      shape: "partner",
      rejection: "predicateAfterVerb",
      at: ["afterVerb"],
      slots: [{ unit: ["predicate"], hosts: false }],
      partner: { side: "after", need: "required", adjacent: true, slot: { unit: ["np"] } },
      atOnly: { afterVerb: { skip: [{ kind: "hook", job: ["resume"] }] } },
      status: "closed",
      decision: "D-33",
      advice: "Say the state in its own sentence (`zalazun gadamul. zalazur vudurul.`), with `herom blarl`, or with the adjective as a verb under `thewom`.",
      message: "a /ɡ/ word right after the verb has no reading (no depictive or resultative); say the state in its own sentence, with `herom blarl`, or with the adjective as a verb under `thewom`",
      cite: { anchor: "predication.md#property-is-adj", quote: "In Ageben a `/ɡ/` word right after the verb has no reading, so `gadamul` can't follow `vudurul`." },
      accept: ["zalazun gadamul. zalazur vudurul.", "zalazun vudurul gadamul blazozon."],
      reject: ["zalazun vudurul gadamul.", "zodozel vudurul gadamul.", "zalazun vudurul or gadamul."],
    },

    // ---- existence: `vuzuvem` (construction-trace.ts) ----
    {
      id: "reading.existence",
      shape: "word",
      summary: "a clause whose verb is vuzuvem: there is …",
      reader: "`v-exist` says that something exists: `z-bird | v-exist` = *There is a bird*; with a count on the subject, how many there are (`[z-bird-x | g-three] | v-exist` = *There are three birds*). A noun alone with no verb is never *there is*: it is a short reply to the sentence before.",
      slots: [{ letters: ["v"], root: "uzuve", endings: ["m"] }],
      reads: { class: "structure", classKey: "reading:existence", classNote: "A clause whose verb is `vuzuvem`" },
      prefer: { preferSpelling: "vuzuvem" },
      status: "allowed",
      cite: [
        {
          anchor: "predication.md#existence",
          quote: "To say that something exists or is here (English *there is …*, *exists*, *is here*), put the verb **`vuzuvem`** after the noun.",
        },
        { anchor: "predication.md#existence", quote: "Write the verb every time you mean *there is*." },
        // A bare noun is a short reply with no sentence before it (fill-ask's `shortReplyNoSentence`).
        { anchor: "predication.md#existence", quote: "A noun with no verb and no `/ɡ/` word isn't a sentence." },
        { anchor: "predication.md#existence", quote: "Ask about it with `yel` in front, as with any yes/no question." },
      ],
      accept: ["zodozel vuzuvem.", "yel zodozel vuzuvem.", "zalazun vuzuvem thudathumum."],
      reject: [{ text: "zodozel.", rejection: "shortReplyNoSentence" }],
    },
    {
      // A verbless body read as a short reply that holds a `/th/` sake word and a noun. A clause-content test over a
      // verbless body: no position and no word slot states it, so the rule stays code (run-state R1, Fields).
      id: "reserved.feelingNounNoVerb",
      shape: "predicate",
      rejection: "feelingNounNoVerb",
      predicate: "enforceVerbless",
      status: "open",
      note: "No claim and no short reply.",
      advice: "Give the clause a verb: existence is `zalazun vuzuvem thudathumum.`",
      message: "a feeling word with nouns and no verb is no sentence: give the clause a verb, such as `vuzuvem` (`zalazun vuzuvem thudathumum.`)",
      cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." },
      accept: ["zalazun vuzuvem thudathumum."],
      reject: ["zalazun thudathumum."],
    },

    // ---- identity: `gorel` and its hosted `/b/` label ----
    {
      id: "overlay.orel.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.identity" }],
      reads: { class: "structure", classKey: "overlay:identity:g", classNote: "fills `claim.predicate`" },
      // The realizer writes the `/ɡ/` word right after the noun it describes (`relationWord`, src/realize/details-likeness.ts).
      prefer: { preferSlot: "afterHost", realize: "beforeNounRelations" },
      status: "allowed",
      cite: [
        {
          anchor: "predication.md#identity",
          quote: "When two names pick out the same person or thing (*Alazun is Azozon*), you aren't putting Alazun in a kind: you're saying the two labels match, and they are one individual.",
        },
        { anchor: "predication.md#identity", quote: "The second label goes on `bl-` whatever it is: a common noun or a pronoun works as well as a name." },
        { anchor: "predication.md#identity", quote: "With *no* `bl-` word after it, `gorel` points back to the one already mentioned: *the same one again*." },
      ],
      accept: ["zalazun gorel blazozon.", "zagayul gorel blazozon.", "zagayul gorel blebayol.", "zagayul gorel bluwen.", "zalazun danal gorel varuyol.", "glorel blazozon zagayul gorel blebayol."],
      reject: [],
      differ: [["zazozon gebayol.", "zazozon gorel blebayol."]],
    },
    // The `/ɡ/` host's hosted `/b/` reads `slot:hosted` (classes.ts, `/^(hUnitRule|gPackage)\.[BG]$/`), as
    // `sentence.gPackage.G` does (clause/modifiers.ts).
    {
      id: "sentence.gPackage.B",
      shape: "placement",
      summary: "hosted /b/ after /ɡ/",
      taughtAt: "predication.md#identity",
      at: ["hosted"],
      placement: {
        scope: "clause",
        positions: [
          { name: "host", slot: { letters: ["g"] }, min: 1, max: 1 },
          { name: "label", slot: { letters: ["b"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "slot:hosted" },
      status: "allowed",
      // `slot:hosted` is a classification key: its hand anchor (clause.md#extra-nouns) comes first.
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "Put the relation word in `/ɡ/`, `/h/`, or `/th/`, then put the other noun right after it, with `l` after the `b`." },
        { anchor: "predication.md#identity", quote: "A `bl-` word goes right after the word it completes, so keep it next to `gorel`." },
      ],
      accept: ["zalazun gorel blazozon.", "zazozon gorel blebayol.", "zalazun gorem blazozon."],
      reject: [],
    },

    {
      // `gorem` with no `bl-` word right after it. Its site (`enforceLooseIdentity`, enforce-word.ts) still runs the
      // code; it can call `enforceAfterRow` on this row with the next token's word as `after`.
      id: "reserved.looseIdentityNoLabel",
      shape: "partner",
      rejection: "looseIdentityNoLabel",
      slots: [{ letters: ["g"], root: "ore", endings: ["m"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { letters: ["b"], bl: true } },
      status: "open",
      note: "A loose match needs the other side to match; *the same as each other* would have to guess it.",
      advice: "Put the other label on `bl-` right after `gorem` (`zalazun gorem blazozon.`).",
      message: "`gorem` (basically the same as) takes its `bl-` label right after it (`zalazun gorem blazozon.`)",
      cite: [
        {
          anchor: "label-reach.md#identity-endings",
          quote: "`gorem` always takes its `bl-` label right after it: with no other side there is nothing to match, so a name followed by `gorem` alone is not a sentence.",
        },
        { anchor: "label-reach.md#identity-endings", quote: "`gul` after a `gorem` pair denies only the loose match (*not basically the same*)." },
      ],
      accept: ["zalazun gorem blazozon.", "zalazun gorem blazozon gul."],
      reject: ["zalazun gorem."],
    },

    // ---- reserved: Identity (`IDENTITY`) (unassigned-reserved.md) ----
    {
      // `goren` and `gorer` parse with other readings (`g-Oren`, a `/ɡ/` name; `g-←coin`, the resumed `orel`): the
      // overlay is on `-l` (and `gorem`) only, so no spelling is a reject witness (run-state R1, Differences).
      id: "reserved.identityEnding",
      shape: "word",
      noSpelling: true,
      noWord: true,
      status: "closed",
      decision: "D-33",
      advice: "Write `gorel` (or `gorem` for basically the same).",
      cite: { anchor: "predication.md#identity", quote: "Write the first label, then the special adjective `gorel` (English name **IDENTITY**, root `ore`)" },
      accept: [],
      reject: [],
    },
    {
      // `zalazun gorelx blazozon.` parses (`g-IDENTITY-x`), so the spelling is no reject witness (run-state R1,
      // Differences).
      id: "reserved.identityPlural",
      shape: "word",
      noSpelling: true,
      noWord: true,
      status: "open",
      note: "No guessable reading (*the same as a group*?).",
      advice: "On a joined subject plain `gorel` already compares the members.",
      cite: { anchor: "predication.md#identity", quote: "Write the first label, then the special adjective `gorel` (English name **IDENTITY**, root `ore`)" },
      accept: [],
      reject: [],
    },
    {
      // No id of its own: a `/z/` or `/d/` after `gorel` raises other families' ids, so each witness names its own.
      // `noWord` only stands in for a row-level rejection here: there is no plain witness for it to govern (run-state
      // R1, Fields).
      id: "reserved.identityLabelLetter",
      shape: "word",
      noWord: true,
      status: "open",
      note: "The label is a hosted `/b/`; a `/z/` or `/d/` there is a new participant.",
      advice: "Put the second label on `bl-` (`zalazun gorel blazozon.`).",
      cite: { anchor: "predication.md#identity", quote: "Write the first label, then the special adjective `gorel` (English name **IDENTITY**, root `ore`)" },
      accept: ["zalazun gorel blazozon."],
      reject: [
        { text: "zalazun gorel zazozon.", rejection: "joinlessRun" },
        { text: "zalazun gorel dazozon.", rejection: "shortReplyNoSentence" },
      ],
    },
  ],
  prose: {
    judged: ["predication.md", "label-reach.md"],
    noise: [
      { anchor: "predication.md#property-is-adj", quote: "Here *angry* only says which dog you mean.", why: "the reading of one example (`zodozel gonumul gelazem.`, a `sentence.unit.predicate` witness); no form is ruled out" },
      { anchor: "predication.md#in-progress", quote: "The ending picks the sense as always, so `-l` is the everyday event and `-m` is its abstract sense.", why: "*always* points to the ending rules (word-endings.md); no form is ruled out" },
      { anchor: "predication.md#beginner-english-to-ageben", quote: "Only the last `/ɡ/` word is the claim, and `gonumul` before it says which officer you mean.", why: "a practice answer's reading; the rule is `sentence.unit.predicate`" },
      { anchor: "predication.md#beginner-ageben-to-english", quote: "The last `/ɡ/` word is the claim; `gebayol` before it only says who Azozon is. :::", why: "a practice answer's reading; the rule is `sentence.unit.predicate`" },
      { anchor: "label-reach.md#how-a-label-holds", quote: "In the first section, one added word softens a kind, holds it at every time, or denies it, and the kind word doesn't change.", why: "a preview of the section; *every time* is the meaning of `hual`, no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "English can also say how firmly that kind holds: *sort of a dog*, *always a dog*, *not a dog*.", why: "*always* is an English example; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "In Ageben the kind word stays on `/ɡ/` unchanged, and one more word softens the label, holds it at every time, or denies it.", why: "*every time* is the meaning of `hual`; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "To say the kind holds at every time, add `hual` (*always*) after the kind word:", why: "how to say it; `hual` and its place are the restrictors' rows, and *every* and *always* are its meaning" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "`hual` after the denied kind says it is denied at every time, a second way to say `hal` (*never*):", why: "a reading of `gul hual` and a second way to say it; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "In English, *sort of*, *always* and *not* can all come before *a dog*.", why: "about English order; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "**Related form:** habitual *always* uses [`hual`](/restrictors), the restrictor that says a claim holds at every time.", why: "a pointer to restrictors.md; no form is ruled out" },
      { anchor: "label-reach.md#identity-endings", quote: "Use `-l` when you claim the match outright, and `-m` when you mean only *basically*.", why: "advice on choosing the ending; both `gorel` and `gorem` are accepted" },
      { anchor: "label-reach.md#intermediate-english-to-ageben", quote: "*The statue is never a guard.*", why: "a practice prompt" },
      { anchor: "label-reach.md#intermediate-english-to-ageben", quote: "z-statue | [g-guard | g-not] | h-always :::", why: "a practice answer's gloss" },
      { anchor: "label-reach.md#intermediate-ageben-to-english", quote: "::: details Show answer z-Alazun | g-guard | h-always", why: "a practice answer's gloss" },
      { anchor: "label-reach.md#intermediate-ageben-to-english", quote: "*Alazun is always a guard.* :::", why: "a practice answer" },
      { anchor: "label-reach.md#intermediate-ageben-to-english", quote: "::: details Show answer z-Ahelan | g-quiet | h-always", why: "a practice answer's gloss" },
      { anchor: "label-reach.md#intermediate-ageben-to-english", quote: "*Ahelan is always quiet.* :::", why: "a practice answer" },
    ],
    pending: [
      { anchor: "predication.md#in-progress", quote: "Only a sense that is an event has this meaning.", why: "a reading rule (a thing root on `/ɡ/` stays a kind): no row reads a root's sense as an event, and no field can state it" },
    ],
  },
} satisfies GrammarFile;
