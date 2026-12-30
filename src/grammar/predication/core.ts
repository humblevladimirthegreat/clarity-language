// The rows of predication.md and label-reach.md (the predication family): classification, existence and identity; what
// the engines do today (filled in P2 of grammar-tables-predication-questions).
//
// Four groups. The clause-level `/ɡ/` unit (`unit:predicate`) and its reading on the subject. Existence: the
// `reading.existence` trace mark on `vuzuvem`, and the verbless feeling clause it rules out (`enforceVerbless`).
// Identity: the IDENTITY overlay on `gorel`, the hosted `/b/` label after it, and the reservations of the Identity
// section of unassigned-reserved.md, and the hostless `gorem`. The rule no field holds stays a named predicate: a `/ɡ/`
// right after the verb (`enforceVerbPredicate`).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/predication/core.ts",
  constructions: [
    // ---- the clause-level `/ɡ/`: the predicate (Translator.claim reads it) ----
    {
      // The last bare `/ɡ/` of a verbless clause is the predicate; an earlier one is an adjective on the noun
      // (`sentence.npPackage.adjectivePackage`, clause/modifiers.ts).
      id: "sentence.unit.predicate",
      shape: "placement",
      placement: {
        scope: "clause",
        positions: [
          { name: "subject", slot: { roles: ["subject"] }, min: 1, max: 1 },
          { name: "predicate", slot: { roles: ["adjective"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:predicate", classNote: "Clause-level `/ɡ/`: fills `claim.predicate`" },
      // With a verb, a `/ɡ/` word right after it has no reading (predication.md#property-is-adj), so the realizer moves
      // the predicate before the verb (`PLACEMENT_FALLBACKS`, body-order.ts: `zalazun dodozel dogozel dol garolem gelazem vayebel`).
      prefer: { preferSlot: "predicate" },
      // An event sense on `/ɡ/` gives the act, one way (the user's decision 3 of story solver-reading-rulings, 2026-12-23).
      solve: {
        fn: "underWaySection",
        rules: [
          { head: "holds(A)", body: ["holds(Q)", "underway(Q, A)"], kind: "holds", when: "rule" },
          // Said by the reading that says Q, at its time: a claim of *was walking* is no claim about now.
          { head: "fired(R, A)", body: ["fired(R, Q)", "underway(Q, A)"], kind: "marker", when: "rule" },
          { head: "used(R, A, Q)", body: ["fired(R, Q)", "underway(Q, A)"], kind: "marker", when: "rule" },
          // With a *no longer* in the log, a claim that has lapsed (row 72) gives its act no more.
          { head: "holds(A)", body: ["holds(Q)", "underway(Q, A)", "not lapsed(Q)"], kind: "holds", when: "lapse" },
          { head: "fired(R, A)", body: ["fired(R, Q)", "underway(Q, A)", "not lapsed(Q)"], kind: "marker", when: "lapse" },
          { head: "used(R, A, Q)", body: ["fired(R, Q)", "underway(Q, A)", "not lapsed(Q)"], kind: "marker", when: "lapse" },
        ],
        table: {
          row: 102,
          title: "An event root on `/ɡ/`: whoever is in the middle of it does it",
          keys: "`unit:predicate`, with a root whose sense on that ending names an event (the `event` column of `data/lexicon-published.csv`)",
          anchors: "`predication.md#in-progress`",
          program: "`holds(A) :- holds(Q), underway(Q, A).`, with one fact `underway(Q, A).` per claim Q whose one predicate is such a word, A the act of the same root with the same doer and details (`zazozon gowurol.`: `underway(isa(azozo,owuro),owuro(z(azozo))).`), so it answers `zazozon vowurol?` with *yes* and clashes with `zazozon vowurol vul.` by row 3. The act is said by the reading that says Q and at its time (`fired(R, A) :- fired(R, Q), underway(Q, A).`). Beside a *no longer*, each rule has `not lapsed(Q)` too (row 72): who is no longer walking may still walk. No rule runs from the act to Q: *walks* leaves open whether the walk is under way. A thing root (`zazozon godozel.`), a word with a grade or a frame on it, and a claim with a noun beside the doer have no fact, and a claim under a denial, a holder, a say word or an ability is another term, so nothing follows from it",
        },
      },
      truth: [
        { says: "{A} {K}.", truth: { isA: "K", who: "A" }, cite: { anchor: "predication.md#classification", quote: "To say someone is a kind of thing or has a role (*Azozon is a dog*), put the kind word on `/ɡ/` right after the noun." } },
        { says: "{A} {K}. {A} {P}.", truth: { all: [{ isA: "K", who: "A" }, { does: "P", who: "A" }] }, cite: { anchor: "predication.md#classification", quote: "To say someone is a kind of thing or has a role (*Azozon is a dog*), put the kind word on `/ɡ/` right after the noun." } },
        { says: "{A} {P:g}.", truth: { event: [{ does: "P", who: "A" }, { fact: "underWay", claim: { does: "P", who: "A" } }] }, cite: { anchor: "predication.md#in-progress", quote: "*Is walking* tells you that Azozon walks, so it clashes with *Azozon doesn't walk*." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "predication.md#identity", quote: "On `/ɡ/` it puts Azozon in the kind:" },
        { anchor: "predication.md#property-is-adj", quote: "It's the pair you already write for *a blue dog*, and you add nothing to it: there's no verb and no separate *is*." },
        { anchor: "predication.md#property-is-adj", quote: "Only the last one is the predicate, and the ones before it describe the noun, as they would in a longer sentence:" },
        { anchor: "predication.md#classification", quote: "It's the same pattern as a quality, again with no word for *is*: the `/ɡ/` word is what English puts after *is a*." },
        { anchor: "predication.md#classification", quote: "A kind word followed by a quality is the case above: the last `/ɡ/` word is the predicate, so the kind word only describes the noun." },
        { anchor: "predication.md#in-progress", quote: "Only a sense that is an event has this meaning." },
        { anchor: "predication.md#in-progress", quote: "*Is walking* tells you that Azozon walks, so it clashes with *Azozon doesn't walk*." },
        { anchor: "predication.md#existence", quote: "A new noun, such as a common noun on `-l`, also introduces its thing, as it does in any sentence, so *a dog is big* needs no `vuzuvem`:" },
        { anchor: "numbers.md#counts", quote: "Without it, the count is what the sentence says about the set, as any adjective after a noun is:" },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "You already say what kind something is by putting the kind on `/ɡ/` after the name." },
      ],
      agentText: [
        { anchor: "numbers.md#counts", says: "English about how many there are → keep `vuzuvem` (`zogozelx gragel vuzuvem.` = there are three cats); without it the count is what the sentence says about the set (`zogozelx gragel.` = the cats number three)." },
        { anchor: "predication.md#property-is-adj", says: "*X is ADJ* = noun + `/ɡ/` word, no verb and no word for *is* (`zazozon gamahum.` = Azozon is challenging).", name: "x-is-adj" },
        { anchor: "predication.md#property-is-adj", says: "Several bare `/ɡ/` words with no verb: only the last is the predicate, the earlier ones describe the noun (`zodozel gonumul gelazem.` = an angry dog is big); *angry and big* needs a join word after the two (lists, later).", name: "several-bare-words" },
        { anchor: "predication.md#classification", says: "*X is a KIND* / *X has a ROLE* = noun + the kind word on `/ɡ/` right after it, no word for *is* (`zazozon godozel.` = Azozon is a dog; `zazozon gagayul.` = Azozon is a guard).", name: "x-is-kind" },
        { anchor: "predication.md#classification", says: "With a quality after it, the quality is the predicate: `zazozon godozel gelazem.` = Azozon the dog is big (not *Azozon is a big dog*).", name: "with-quality-after" },
        { anchor: "predication.md#in-progress", says: "One way: *is walking* gives *walks* and clashes with *doesn't walk*; *walks* does not give *is walking*.", name: "one-way-is" },
        { anchor: "predication.md#in-progress", says: "A thing root on `/ɡ/` stays a kind (`godozel` = is a dog).", name: "thing-root-on" },
        { anchor: "predication.md#existence", says: "When the point is what the thing is like → `/ɡ/` word and no `vuzuvem`: noun + `/ɡ/` word is that one claim whatever the noun's ending; a new noun (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) brings its thing in anyway (`zodozel gelazem.` = a dog is big); a name (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}) or resumed noun (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) is already known (`zodozer gelazem.` = the dog is big)." },
        { anchor: "predication.md#identity", says: "A kind word on `/ɡ/` is kind / role instead: `zazozon gebayol.` = Azozon is a police officer; `zazozon gorel blebayol.` = Azozon is the police officer." },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", says: "the kind word stays on `/ɡ/` after the name, unchanged (`zazozon godozel.` = Azozon is a dog); one more word says how firmly the kind holds." },
        { anchor: "how-you-feel.md#feeling-label", says: "Body sentence (`zobal gegewal.`) is about a body part; label (`zuwen gevemul.`) is about you and names the feeling.", name: "body-sentence-is" },
      ],
      accept: [{ text: "zazozon gebayol.", teach: true }, { text: "zazozon gamahum.", teach: true }, { text: "zazozon godozel.", teach: true }, { text: "zazozon gowurol.", teach: true }, { text: "zazozon guvuvum.", teach: true }, { text: "zodozel gonumul gelazem.", teach: true }, { text: "zazozon godozel gelazem.", teach: true }, { text: "zodozel gelazem.", teach: true }, { text: "zodozer gelazem.", teach: true }, { text: "zogozelx gragel.", teach: true }],
      reject: [],
      differ: [["zodozel gonumul gelazem.", "zodozel gelazem gonumul."]],
    },
    {
      // A `/ɡ/` word right after the verb: a `predicate` unit or a list of them right after the `vp`, or after the `vp`
      // and a point-back hook of job `resume`, whatever comes after it (an object noun, its own `bl-` word) but a stand-in,
      // which a `/ɡ/` word right before it describes.
      id: "predicateAfterVerb",
      shape: "partner",
      rejection: "predicateAfterVerb",
      at: ["afterVerb"],
      slots: [{ unit: ["predicate"] }, { unit: ["adjectiveCoord"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { unit: ["np"], endings: ["standInLocked", "standInOpen", "standInNamed", "standInBack"] } },
      atOnly: { afterVerb: { skip: [{ kind: "hook", job: ["resume"] }] } },
      status: "closed",
      decision: "D-33",
      advice: "To describe the noun after it, use `gl-` (`zazozon vayebel glonumul dodozel.`). Say a state in its own sentence (`zalazun gadamul. zalazur vudurul.`), with `herom blarl`, or with the adjective as a verb under `thewom`; a side word that places the act goes on `/h/` (`habuhol blodozel`).",
      message: "a /ɡ/ word right after the verb has no reading (no depictive or resultative); to describe the noun after it, use gl- (`glonumul dodozel`); say a state in its own sentence, with `herom blarl`, or with the adjective as a verb under `thewom`",
      cite: [
        { anchor: "predication.md#property-is-adj", quote: "In Ageben a `/ɡ/` word right after the verb has no reading, so `gadamul` can't follow `vudurul`." },
        { anchor: "stand-in-roles.md#sentence-as-subject", quote: "Here `zarl` is the subject, and the `/ɡ/` word comes before it, as before any [stand-in](/dependents#dependent-clauses) on `/z/`, `/d/` or `/b/`, or right after it, as after any noun: `zarl gamahum zazozon vowurol.` says the same thing." },
      ],
      agentText: [
        { anchor: "predication.md#property-is-adj", says: "A `/ɡ/` word right after the verb has no reading (no *left tired*), since `/ɡ/` binds left, to a noun (clause.md#role-letters): give the state its own sentence (`zalazun gadamul. zalazur vudurul.`)." },
      ],
      accept: [{ text: "zalazun gadamul. zalazur vudurul.", teach: true }, "zazozon vayebel glonumul dodozel.", "zebezel vehohel habuhol blodozel.", "zazozon vayebel gamahum darl zalazun vowurol."],
      reject: ["zalazun vudurul gadamul.", "zodozel vudurul gadamul.", "zalazun vudurul or gadamul.", "zazozon vayebel gonumul dodozel.", "vowurol gonumul zodozel.", "zalazun vudurul gadamul blazozon.", "vowurol gelazem guzemel gal zodozel.", "zazozon vayebel darl zalazun vudurul gadamul.", "zazozon vowurol gadamul xal zalazun vayebel."],
    },
    {
      // A `/ɡ/` word set off from its noun by an `/h/` word or a point-back hook, in a clause with a verb, on either side
      // of the verb. A stand-in after it is described by it, as in `predicateAfterVerb`. A `/th/` word may stand between
      // (mood-on-one-adjective.md), and so may a hook between two phrases (`gragel oel grazal`).
      id: "predicateSetOff",
      shape: "partner",
      rejection: "predicateSetOff",
      at: ["afterFreeWord"],
      slots: [{ unit: ["predicate"] }, { unit: ["adjectiveCoord"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { unit: ["np"], endings: ["standInLocked", "standInOpen", "standInNamed", "standInBack"] } },
      status: "closed",
      decision: "D-33",
      advice: "Put it right after its noun (`zazozon guzemel hadurom vowurol.`), or say it in a second sentence (`zazozon guzemel. zazozor hadurom vowurol.`).",
      message: "in a sentence with a verb, a /ɡ/ word right after an /h/ word or a point-back hook has no reading, since it is cut off from its noun; say it in a second sentence (`zazozon guzemel. zazozor hadurom vowurol.`), or put it right after its noun (`zazozon guzemel hadurom vowurol.`)",
      cite: [
        { anchor: "predication.md#property-is-adj", quote: "In a sentence with a verb, an `/h/` word cuts a `/ɡ/` word off from its noun, on either side of the verb." },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "In a sentence with a verb, no `/ɡ/` word can come right after the hook, which cuts it off from its noun as an [`/h/` word](/predication#property-is-adj) does." },
      ],
      agentText: [
        { anchor: "predication.md#property-is-adj", says: "In a sentence with a verb, no `/ɡ/` word right after an `/h/` word either, on either side of the verb: put it right after its noun (`zazozon guzemel hadurom vowurol.`) or in its own sentence." },
        { anchor: "in-clause-hooks.md#hook-resume", says: "In a sentence with a verb, no `/ɡ/` word right after the hook.", name: "no-word-after" },
      ],
      accept: [{ text: "zazozon guzemel hadurom vowurol.", teach: true }, "zazozon hadurom guzemel.", "zazozon guzemel ar vowurol.", "zazozon dahobal thugem gerulol vayebel.", "zodozel gragel oel grazal vowurol.", "zazozon vowurol huzugom gamahum barl zalazun vayebel."],
      reject: ["zazozon huzugom guzemel vowurol.", "zodozel gragel ar grazal vowurol.", "zazozon vayebel dodozel huzugom gelazem.", "zazozon hadurom guzemel gelazem gal vowurol.", "zazozon vayebel darl zalazun hadurom gadamul vudurul."],
    },

    // ---- existence: `vuzuvem` (construction-trace.ts) ----
    {
      id: "reading.existence",
      shape: "word",
      summary: "a clause whose verb is vuzuvem: there is …",
      reader: "`v-exist` says that something exists: `z-bird | v-exist` = *There is a bird*; with a count on the subject, how many there are (`[z-bird-x | g-three] | v-exist` = *There are three birds*). A noun alone with no verb is never *there is*: it is a short reply to the sentence before.",
      slots: [{ roles: ["verb"], root: "uzuve", endings: ["abstract"] }],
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
      agentText: [
        { anchor: "predication.md#existence", says: "*there is X* / *X exists* / *X is here* = noun + verb `vuzuvem` (root `uzuve` *stand* + abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = presence): `zodozel vuzuvem.` = there is a dog.", name: "there-is-x" },
        { anchor: "predication.md#existence", says: "Always write the verb: a noun with no verb and no `/ɡ/` word, or a noun + feeling word with no verb, is not a sentence.", name: "always-write-verb" },
        { anchor: "predication.md#existence", says: "Yes/no question: `yel` in front (`yel zodozel vuzuvem.`).", name: "yes-no-question" },
      ],
      accept: [{ text: "zodozel vuzuvem.", teach: true }, { text: "yel zodozel vuzuvem.", teach: true }, "zalazun vuzuvem thudathumum."],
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
      cite: [{ anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }],
      agentText: [
        { anchor: "predication.md#existence", saidBy: "reading.existence#always-write-verb" },
      ],
      accept: ["zalazun vuzuvem thudathumum."],
      reject: ["zalazun thudathumum."],
    },
    // A sake word beside a rank join with no items: a bar (bars.md) with nothing it ranks.
    {
      id: "barNoItem",
      shape: "predicate",
      rejection: "barNoItem",
      predicate: "enforceVerbless",
      status: "open",
      note: "*Enough* on its own says nothing of what is enough.",
      advice: "Name what the bar ranks and its quality (`zodozel thudatham zoel gelazem.`).",
      message: "a feeling word and a rank join make a bar, and a bar ranks something: put the noun before them and its quality after them (`zodozel thudatham zoel gelazem.`)",
      messageAt: "bars.md#sake-bars",
      accept: ["zodozel thudatham zoel gelazem."],
      reject: ["thudatham zoel.", "thudatham zol."],
    },

    // ---- identity: `gorel` and its hosted `/b/` label ----
    {
      id: "overlay.identity.adjective",
      shape: "word",
      slots: [{ roles: ["adjective"], set: "overlay.identity" }],
      reads: { class: "structure", classKey: "overlay:identity:adjective", classNote: "fills `claim.predicate`" },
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
        // The collective `-x` (`word.plural.adjective`) on `gorel`: the subject's group, as one unit, is the one the `bl-` word names.
        { anchor: "collectives.md#adjectives-g", quote: "`-x` on `gorel` ([identity](/predication#identity)) works the same way: the group as one unit is the one that the `bl-` word names." },
        { anchor: "label-reach.md#identity-endings", quote: "The ending of the *is the same as* word says how firmly you claim the match. With `-l` you stand behind it: the two names pick out one person." },
        { anchor: "universals-domains.md#not-every", quote: "When a joined subject shares one thing marked `gorel` with no `bl-` label, the members are compared with each other: they all have *the same one*." },
      ],
      agentText: [
        { anchor: "predication.md#identity", says: "two labels for one individual = first label + `gorel` (IDENTITY, root `ore`) + the other label on `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} right after `gorel`: `zalazun gorel blazozon.` = Alazun is Azozon.", name: "two-labels-for" },
        { anchor: "predication.md#identity", saidBy: "joinlessRun (src/grammar/joins/lists.ts)" },
        { anchor: "predication.md#identity", says: "No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → `gorel` after a noun = the same one already mentioned (`danal gorel` = the same book).", name: "no-word-after" },
        { anchor: "collectives.md#adjectives-g", says: "`gorelx` likewise: the group as one unit is the one the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word names (`zalazun zazozon zal gorelx blagayulx.` = Alazun and Azozon together are the guards)." },
        { anchor: "label-reach.md#identity-endings", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`gorel`) = stand behind the match, closed (`zalazun gorel blazozon.` = Alazun is Azozon, the same person)." },
        { anchor: "universals-domains.md#not-every", says: "Joined subject + one thing marked `gorel` with no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label = *the same one* (`zazozon zalazun zal danal gorel varuyol.`)." },
      ],
      accept: [
        { text: "zalazun gorel blazozon.", teach: true },
        { text: "zagayul gorel blazozon.", teach: true },
        { text: "zagayul gorel blebayol.", teach: true },
        { text: "zagayul gorel bluwen.", teach: true },
        { text: "zalazun danal gorel varuyol.", teach: true },
        "glorel blazozon zagayul gorel blebayol.",
        { text: "zalazun zazozon zal gorelx blagayulx.", teach: true },
        "zalazun gorelx blazozon.",
        { text: "zazozon zalazun zal danal gorel varuyol.", teach: true },
      ],
      reject: [],
      differ: [
        ["zazozon gebayol.", "zazozon gorel blebayol."],
        ["zalazun zazozon zal gorel blagayulx.", "zalazun zazozon zal gorelx blagayulx."],
        ["zalazun gorel blazozon.", "zalazun gorem blazozon."],
      ],
      choose: [
        { anchor: "label-reach.md#identity-endings", picks: [{ form: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}", when: "you claim the match outright" }, { form: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}", when: "only *basically*" }] },
      ],
    },
    // The `/ɡ/` host's hosted `/b/` reads `slot:hosted`, the key of a hosted word. The row is homed where its key is
    // anchored, on the section that teaches a hosted `bl-` word after any host (clause.md#extra-nouns); IDENTITY's
    // label is one use of it, and a further cite.
    {
      id: "sentence.adjectivePackage.B",
      shape: "placement",
      summary: "hosted /b/ after /ɡ/",
      at: ["hosted"],
      placement: {
        scope: "clause",
        positions: [
          { name: "host", slot: { roles: ["adjective"] }, min: 1, max: 1 },
          { name: "label", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "slot:hosted" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "Put the relation word in `/ɡ/`, `/h/`, or `/th/`, then put the other noun right after it, with `l` after the `b`." },
        { anchor: "predication.md#identity", quote: "A `bl-` word goes right after the word it completes, so keep it next to `gorel`." },
        // A person before `gegunum` + its `bl-` word is a meaning the parser cannot see (grammar-tables.md#settling, rule 2).
        { anchor: "social-ties.md#genitive", quote: "`gegunum` after a person is odd in the same way: `zazozon gegunum blalazun vowurol.` says that Alazun owns Azozon, and people are not owned." },
        { anchor: "social-ties.md#social-relations", quote: "Put the root for the tie on `/ɡ/` with `-m` (the abstract sense), and put the other person in a `bl-` word right after it." },
        { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-` label, kept next to each other." },
        { anchor: "viewpoint.md#viewpoint-vs-landmark", quote: "A bare compass word plus `/b/` is the region on that side of the landmark:" },
      ],
      agentText: [
        { anchor: "social-ties.md#genitive", says: "Legal ownership → `gegunum` + B in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zodozel gegunum blazozon veruvol.`); something B made → role compound (`zalazun voguyol. zazozon dwudoguyor vayebel.`)." },
        { anchor: "social-ties.md#social-relations", says: "Tie root on `/ɡ/` with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (abstract sense) + the other person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, the same pair as `gewem` + its model; `/b/` = the person the tie points to, the one English puts before *'s* (`zalazun gamayam blazozon.` = Alazun is Azozon's friend).", name: "tie-root-on" },
        { anchor: "social-ties.md#social-relations", says: "On a noun in a longer sentence: `zazozon dalazun gegobom blazozon vayebel.` Swap the names → the tie runs the other way (`zalazun gegobom blazozon.` vs `zazozon gegobom blalazun.`).", name: "on-noun-in" },
        { anchor: "social-ties.md#social-relations", says: "Roots: `gamayam` *friend of*, `gegobom` *boss of* (`/b/` answers to the person described), `gohuyam` *partner of*, `gabolem` *in the care of* (`/b/` looks after the person described: responsibility, not ownership or use; `zalazun gabolem blazozon.`); any root whose abstract sense is a tie (`gawem` *bound to*).", name: "roots-friend-of" },
        { anchor: "label-reach.md#identity-endings", says: "identity = first label + `gorel` + the other label on `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} right after it; the ending of that word says how firmly the match is claimed, by its ending trait (knowing.md#ending-traits: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} pinned, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open).", name: "identity-first-label" },
        { anchor: "label-reach.md#identity-endings", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`gorem`) = leave the match open: basically the same, the same for practical purposes (`zalazun gorem blazozon.` = Alazun is basically Azozon).", name: "leave-match-open" },
        { anchor: "label-reach.md#identity-endings", says: "Ordinary noun `zorel` = a coin; identity = `gorel` / `gorem` + a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other.", name: "ordinary-noun-coin" },
        { anchor: "viewpoint.md#viewpoint-vs-landmark", says: "Bare compass word + `/b/` = the region on that side of the landmark: `zanal gewuhol bledalol.` = west of the tree.", name: "bare-compass-word" },
        { anchor: "viewpoint.md#viewpoint-vs-landmark", says: "Gravity + `/b/`: bare `oduho` = under (`zodozel vezuvel hoduhol bledalol.`), bare `abuho` = above / over (`zebezel vehohel habuhol blodozel.`).", name: "gravity-bare-under" },
      ],
      noTeaching: {
        "clause.md#extra-nouns": "clause.md#extra-nouns names /ɡ/ as a host letter, but no /ɡ/ relation word is taught by then (gewem comes at relations.md#likeness), so no example here can show a bl- word after a /ɡ/ host.",
      },
      accept: [{ text: "zanal gewuhol bledalol.", teach: true }, { text: "zalazun gorel blazozon.", teach: true }, { text: "zazozon gorel blebayol.", teach: true }, { text: "zalazun gorem blazozon.", teach: true }, { text: "zazozon gegunum blalazun vowurol.", teach: true }, { text: "zalazun gamayam blazozon.", teach: true }, { text: "zazozon dalazun gegobom blazozon vayebel.", teach: true }, { text: "zalazun gabolem blazozon.", teach: true }, "zazozon gawem blalazun."],
      reject: [],
      differ: [["zalazun gegobom blazozon.", "zazozon gegobom blalazun."]],
    },

    {
      // A hostless `gorem` after a noun: the ordinary root `ore` on `-m` with no `bl-` word, read as any `/ɡ/`
      // adjective (`slot:adj`), the open twin of the hostless `gorel` (`overlay.identity.adjective`); a trace mark
      // (`addReadingConstructions`, construction-trace.ts). Like `gorel` it needs no earlier noun of that kind to parse.
      id: "reading.looseIdentityHostless",
      idKey: "slot:adj",
      shape: "word",
      summary: "hostless gorem: basically the same one already mentioned",
      slots: [{ roles: ["adjective"], root: "ore", endings: ["abstract"] }],
      status: "allowed",
      cite: [
        {
          anchor: "label-reach.md#identity-endings",
          quote: "With no `bl-` word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*.",
        },
      ],
      agentText: [
        { anchor: "label-reach.md#identity-endings", says: "No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → `gorem` after a noun = basically the same one already mentioned, as hostless `gorel` (`danal gorem` = basically the same book)." },
      ],
      accept: ["zalazun danal gorem varuyol.", "zalazun gorem.", { text: "zahelan danal gorem varuyol.", teach: true }],
      reject: [],
    },

    // ---- reserved: Identity (`IDENTITY`) (unassigned-reserved.md) ----
    {
      // A reservation of a reading, not of a spelling: `goren` and `gorer` parse with other readings (`g-Oren`, a `/ɡ/`
      // name; `g-←coin`, the resumed `orel`), and D-33 rules out reading either as IDENTITY, which is on `-l` (and
      // `gorem`) only. So no spelling is a reject witness, and each `differ` pair shows the reading is not IDENTITY's.
      id: "reserved.identityEnding",
      shape: "word",
      noSpelling: true,
      noWord: true,
      status: "closed",
      decision: "D-33",
      advice: "Write `gorel` (or `gorem` for basically the same).",
      cite: { anchor: "predication.md#identity", quote: "Write the first label, then the special adjective `gorel` (English name **IDENTITY**, root `ore`), then the other label as an [extra noun](clause.md#extra-nouns) on `bl-`." },
      accept: [],
      reject: [],
      differ: [
        ["zalazun gorel blazozon.", "zalazun goren blazozon."],
        ["zalazun gorel blazozon.", "zalazun gorer blazozon."],
      ],
    },
    // The collective `-x` on `gorel` (once `reserved.identityPlural`) is `allowed`: its witnesses and its cite are on
    // `overlay.identity.adjective` above.
    // A `/z/` or `/d/` word as the second label is rejected by the rows that raise it: `joinlessRun` (joins/lists.ts)
    // for a second `/z/`, `shortReplyNoSentence` (fill-ask.ts) for a `/d/`, each with its witness and a cite on
    // predication.md#identity.
  ],
  prose: {
    judged: ["predication.md", "label-reach.md"],
    noise: [
      { anchor: "predication.md#property-is-adj", quote: "Here *angry* only says which dog you mean.", why: "the reading of one example (`zodozel gonumul gelazem.`, a `sentence.unit.predicate` witness); no form is ruled out" },
      { anchor: "predication.md#in-progress", quote: "The ending picks the sense as always, so `-l` is the everyday event and `-m` is its abstract sense.", why: "*always* points to the ending rules (word-endings.md); no form is ruled out" },
      { anchor: "predication.md#beginner-english-to-ageben", quote: "Only the last `/ɡ/` word is the claim, and `gonumul` before it says which officer you mean.", why: "a practice answer's reading; the rule is `sentence.unit.predicate`" },
      { anchor: "predication.md#beginner-ageben-to-english", quote: "The last `/ɡ/` word is the claim; `gebayol` before it only says who Azozon is.", why: "a practice answer's reading; the rule is `sentence.unit.predicate`" },
      { anchor: "label-reach.md#how-a-label-holds", quote: "In the first section, one added word softens a kind, holds it at every time, or denies it, and the kind word doesn't change.", why: "a preview of the section; *every time* is the meaning of `hual`, no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "English can also say how firmly that kind holds: *sort of a dog*, *always a dog*, *not a dog*.", why: "*always* is an English example; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "In Ageben the kind word stays on `/ɡ/` unchanged, and one more word softens the label, holds it at every time, or denies it.", why: "*every time* is the meaning of `hual`; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "To say the kind holds at every time, add `hual` (*always*) after the kind word:", why: "how to say it; `hual` and its place are the restrictors' rows, and *every* and *always* are its meaning" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "Either order says the kind is denied at every time, a second way to say `hal` (*never*):", why: "a reading of `gul` with `hual` and a second way to say it; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "In English, *sort of*, *always* and *not* can all come before *a dog*.", why: "about English order; no form is ruled out" },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "**Related form:** habitual *always* uses [`hual`](/restrictors), the restrictor that says a claim holds at every time.", why: "a pointer to restrictors.md; no form is ruled out" },
      { anchor: "label-reach.md#identity-endings", quote: "Use `-l` when you claim the match outright, and `-m` when you mean only *basically*.", why: "advice on choosing the ending; both `gorel` and `gorem` are accepted" },
      { anchor: "label-reach.md#identity-endings", quote: "`gul` after a `gorem` pair denies only the loose match (*not basically the same*).", why: "the reading of `gul` after a `gorem` pair (`zalazun gorem blazozon gul.` parses); no form is ruled out" },
      { anchor: "label-reach.md#intermediate-english-to-ageben", quote: "*The statue is never a guard.*", why: "a practice prompt" },
      { anchor: "label-reach.md#intermediate-english-to-ageben", quote: "z-statue | [g-guard | g-not] | h-always", why: "a practice answer's gloss" },
      { anchor: "label-reach.md#intermediate-ageben-to-english", quote: "z-Alazun | g-guard | h-always", why: "a practice answer's gloss" },
      { anchor: "label-reach.md#intermediate-ageben-to-english", quote: "*Alazun is always a guard.*", why: "a practice answer" },
    ],
    pending: [],
  },
  claimedPages: ["label-reach.md", "predication.md"],
  claims: [
    { cite: { anchor: "predication.md#property-is-adj", quote: "In Ageben a `/ɡ/` word right after the verb has no reading, so `gadamul` can't follow `vudurul`." }, refused: "zalazun vudurul ….", by: "predicateAfterVerb", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "In Ageben a `/ɡ/` word right after the verb has no reading, so `gadamul` can't follow `vudurul`." }, refused: "zalazun … gadamul.", by: "predicateAfterVerb", fill: [{ group: "verb" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "In Ageben a `/ɡ/` word right after the verb has no reading, so `gadamul` can't follow `vudurul`." }, refused: "zazozon vayebel … dodozel.", by: "predicateAfterVerb", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "In Ageben a `/ɡ/` word right after the verb has no reading, so `gadamul` can't follow `vudurul`." }, refused: "zalazun vudurul … blazozon.", by: "predicateAfterVerb", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "In a sentence with a verb, an `/h/` word cuts a `/ɡ/` word off from its noun, on either side of the verb." }, refused: "zazozon … guzemel vowurol.", by: "predicateSetOff", fill: [{ group: "adverb" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "In a sentence with a verb, an `/h/` word cuts a `/ɡ/` word off from its noun, on either side of the verb." }, refused: "zazozon vowurol … guzemel.", by: "predicateSetOff", fill: [{ group: "adverb" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "In a sentence with a verb, an `/h/` word cuts a `/ɡ/` word off from its noun, on either side of the verb." }, refused: "zazozon hadurom … vowurol.", by: "predicateSetOff", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "In a sentence with a verb, an `/h/` word cuts a `/ɡ/` word off from its noun, on either side of the verb." }, refused: "zazozon vowurol hadurom ….", by: "predicateSetOff", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "So `guzemel` can't come right after `hadurom` in `zazozon hadurom vowurol`." }, refused: "zazozon hadurom … vowurol.", by: "predicateSetOff", fill: [{ roles: ["adjective"], root: "uzeme", endings: ["concrete"], plural: false, notGl: true }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "Put it right after its noun, or give it its own sentence:" }, works: "zazozon … hadurom vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#property-is-adj", quote: "Put it right after its noun, or give it its own sentence:" }, works: "zazozon …. zazozor hadurom vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#classification", quote: "It's the same pattern as a quality, again with no word for *is*: the `/ɡ/` word is what English puts after *is a*." }, works: "zazozon ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#classification", quote: "It's the same pattern as a quality, again with no word for *is*: the `/ɡ/` word is what English puts after *is a*." }, works: "… godozel.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#classification", quote: "It's the same pattern as a quality, again with no word for *is*: the `/ɡ/` word is what English puts after *is a*." }, untestable: "That it is what English puts after *is a*: no tool reads the English." },
    { cite: { anchor: "predication.md#classification", quote: "A kind word followed by a quality is the case above: the last `/ɡ/` word is the predicate, so the kind word only describes the noun." }, given: "zazozon godozel ….", follows: "zazozon ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#classification", quote: "A kind word followed by a quality is the case above: the last `/ɡ/` word is the predicate, so the kind word only describes the noun." }, given: "zazozon … gelazem hal.", notFollows: "zazozon … hal.", answer: "no", yesFrom: "zazozon … hal.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#existence", quote: "A noun with no verb and no `/ɡ/` word isn't a sentence." }, refused: "….", by: "shortReplyNoSentence", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#existence", quote: "A noun with no verb and no `/ɡ/` word isn't a sentence." }, refused: "….", by: "shortReplyNoSentence", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "predication.md#existence", quote: "A noun with no verb and no `/ɡ/` word isn't a sentence." }, refused: "….", by: "shortReplyNoSentence", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "predication.md#existence", quote: "A noun with no verb and no `/ɡ/` word isn't a sentence." }, works: "zodozel ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "predication.md#existence", quote: "A noun with no verb and no `/ɡ/` word isn't a sentence." }, works: "zodozel ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }, refused: "zalazun ….", by: "feelingNounNoVerb", fill: [{ group: "feelingWord", as: "stance" }] },
    { cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }, refused: "… thudathumum.", by: "feelingNounNoVerb", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }, works: "zalazun vuzuvem ….", fill: [{ group: "feelingWord", as: "stance" }] },
    { cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }, works: "… vuzuvem thudathumum.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }, works: "zalazun … thudathumum.", fill: [{ group: "verb" }] },
    { cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }, refused: "… zalazun.", by: "feelingNounNoVerb", fill: [{ group: "feelingWord", as: "stance" }] },
    { cite: { anchor: "predication.md#existence", quote: "Neither is a noun and a feeling word with no verb, so `vuzuvem` still goes after the noun." }, refused: "thudathumum ….", by: "feelingNounNoVerb", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#existence", quote: "Ask about it with `yel` in front, as with any yes/no question." }, works: "yel … vuzuvem.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#existence", quote: "Ask about it with `yel` in front, as with any yes/no question." }, refused: "… yel vuzuvem.", by: "turnMidSentence", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#existence", quote: "Ask about it with `yel` in front, as with any yes/no question." }, refused: "… vuzuvem yel.", by: "turnMidSentence", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "predication.md#existence", quote: "Ask about it with `yel` in front, as with any yes/no question." }, works: "yel zodozel ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "predication.md#existence", quote: "Ask about it with `yel` in front, as with any yes/no question." }, works: "yel zodozel ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "predication.md#existence", quote: "Ask about it with `yel` in front, as with any yes/no question." }, untestable: "That it asks whether the thing is there: a question states nothing the solver could answer from." },
    { cite: { anchor: "predication.md#existence", quote: "A new noun, such as a common noun on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, also introduces its thing, as it does in any sentence, so *a dog is big* needs no `vuzuvem`:" }, given: "… gelazem.", follows: "… vuzuvem.", fill: [{ group: "noun", as: "subject", only: [{ said: "A new noun", endings: ["concrete", "abstract"] }] }], unanswered: [{ stanceVowel: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"], why: "it does not yet read a label with a reach vowel as a thing brought in" }, { part: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber", "act", "joiner"], why: "it does not yet read a role word as a thing brought in" }, { seam: "th", why: "it does not yet read a side of someone as a thing brought in" }] },
    { cite: { anchor: "predication.md#existence", quote: "A new noun, such as a common noun on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, also introduces its thing, as it does in any sentence, so *a dog is big* needs no `vuzuvem`:" }, given: "… vowurol.", follows: "… vuzuvem.", fill: [{ group: "noun", as: "subject", only: [{ said: "A new noun", endings: ["concrete", "abstract"] }] }], unanswered: [{ stanceVowel: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"], why: "it does not yet read a label with a reach vowel as a thing brought in" }, { part: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber", "act", "joiner"], why: "it does not yet read a role word as a thing brought in" }, { seam: "th", why: "it does not yet read a side of someone as a thing brought in" }] },
    { cite: { anchor: "predication.md#existence", quote: "A new noun, such as a common noun on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, also introduces its thing, as it does in any sentence, so *a dog is big* needs no `vuzuvem`:" }, given: "zazozon d… vayebel.", follows: "z… vuzuvem.", fill: [{ group: "noun", as: "bare", only: [{ said: "A new noun", endings: ["concrete", "abstract"] }] }], unanswered: [{ stanceVowel: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"], why: "it does not yet read a label with a reach vowel as a thing brought in" }] },
    { cite: { anchor: "predication.md#existence", quote: "A new noun, such as a common noun on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, also introduces its thing, as it does in any sentence, so *a dog is big* needs no `vuzuvem`:" }, given: "zazozon varal b….", follows: "z… vuzuvem.", fill: [{ group: "noun", as: "bare", only: [{ said: "A new noun", endings: ["concrete", "abstract"] }] }], unanswered: [{ stanceVowel: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"], why: "it does not yet read a label with a reach vowel as a thing brought in" }] },
    { cite: { anchor: "predication.md#identity", quote: "With *no* `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorel` points back to the one already mentioned: *the same one again*." }, works: "zahelan … vayebel. zalazun … gorel varuyol.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "predication.md#identity", quote: "With *no* `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorel` points back to the one already mentioned: *the same one again*." }, works: "zalazun danal gorel … varuyol.", fill: [{ group: "landmark" }], leftOut: ["numberResumeUnbound", "tagUnbound", "blNoHost", "topicUnbound"] },
    { cite: { anchor: "predication.md#identity", quote: "With *no* `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorel` points back to the one already mentioned: *the same one again*." }, untestable: "That it is the one already mentioned: the solver does not yet tie the noun before `gorel` to the one an earlier sentence names." },
    { cite: { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "`hual` is an `/h/` word, free like any other, so it can also go before the kind word: `zazozon hual godozel.` says the same as `zazozon godozel hual.`" }, given: "zazozon hual ….", follows: "zazozon … hual.", fill: [{ group: "adjective", as: "adjective" }, { roles: ["adjective"], root: "odoze", endings: ["concrete"], plural: false, notGl: true }] },
    { cite: { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "`hual` is an `/h/` word, free like any other, so it can also go before the kind word: `zazozon hual godozel.` says the same as `zazozon godozel hual.`" }, given: "zazozon … hual.", follows: "zazozon hual ….", fill: [{ group: "adjective", as: "adjective" }, { roles: ["adjective"], root: "odoze", endings: ["concrete"], plural: false, notGl: true }] },
    { cite: { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "`hual` is an `/h/` word, free like any other, so it can also go before the kind word: `zazozon hual godozel.` says the same as `zazozon godozel hual.`" }, given: "zazozon godozel ….", follows: "zazozon … godozel.", fill: [{ group: "adverb" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*." }, worksIn: "zahelan … vayebel. zalazun … gorel varuyol.", soWorksIn: "zahelan … vayebel. zalazun … gorem varuyol.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*." }, worksIn: "… vowurol. … gorel veruvol.", soWorksIn: "… vowurol. … gorem veruvol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*." }, works: "zahelan … vayebel. zalazun … gorem varuyol.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*." }, works: "zahelan danal vayebel. zalazun ….", fill: [{ roles: ["adjective"], notGl: true, root: "ore", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*." }, works: "zalazun danal gorem … varuyol.", fill: [{ group: "landmark" }], leftOut: ["numberResumeUnbound", "tagUnbound", "blNoHost", "topicUnbound"] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*." }, given: "zahelan … vayebel. zazozon … gorem varuyol.", notFollows: "zazozon … gorel varuyol.", answer: "unknown", yesFrom: "zazozon … gorel varuyol.", fill: [{ roles: ["object"], root: "ana", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it, `gorem` points back the way `gorel` does: *basically the same one already mentioned*." }, untestable: "That it is the one already mentioned: the solver does not yet tie the noun before `gorem` to the one an earlier sentence names." },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, works: "zalazun gorel ….", fill: [{ group: "landmark" }], leftOut: ["numberResumeUnbound", "tagUnbound", "blNoHost", "topicUnbound"] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, works: "zalazun gorem ….", fill: [{ group: "landmark" }], leftOut: ["numberResumeUnbound", "tagUnbound", "blNoHost", "topicUnbound"] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun … gorel.", by: "blNoHost", fill: [{ group: "landmark" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun … gorem.", by: "blNoHost", fill: [{ group: "landmark" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun gorel … blazozon.", by: "blNoHost", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }, { group: "compound", as: "verb" }, { group: "contentWord", as: "subject" }, { group: "contentWord", as: "object" }, { group: "contentWord", as: "extraNoun" }, { group: "contentWord", as: "hosted" }, { group: "contentWord", as: "act" }, { group: "contentWord", as: "nextDescriber" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun gorel … blazozon.", by: "linkerMidSentence", fill: [{ group: "contentWord", as: "joiner" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun gorel … blazozon.", by: "hostedJob", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }, { group: "feelingRoot", as: "stance" }, { group: "openFeeling" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun gorem … blazozon.", by: "blNoHost", fill: [{ roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }, { group: "compound", as: "verb" }, { group: "contentWord", as: "subject" }, { group: "contentWord", as: "object" }, { group: "contentWord", as: "extraNoun" }, { group: "contentWord", as: "hosted" }, { group: "contentWord", as: "act" }, { group: "contentWord", as: "nextDescriber" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun gorem … blazozon.", by: "linkerMidSentence", fill: [{ group: "contentWord", as: "joiner" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, refused: "zalazun gorem … blazozon.", by: "hostedJob", fill: [{ group: "plan" }, { group: "want" }, { group: "decision" }, { group: "feelingRoot", as: "stance" }, { group: "openFeeling" }] },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, untestable: "That the two are one and the same, so that what is true of Alazun is true of Azozon: the solver does not yet carry a fact from one to the other. After `zalazun gorel blazozon. zalazun vowurol.` it leaves `zazozon vowurol.` open." },
    { cite: { anchor: "label-reach.md#identity-endings", quote: "Identity is `gorel` / `gorem` plus a following `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, kept next to each other." }, untestable: "That a word between the two that can take a `bl-` word of its own (a describing word, an `/h/` word, a channel, a hook, a verb with a viewpoint) takes the label for itself, as in `zalazun gorel gadamul blazozon.` and `zalazun gorel hadurom blazozon.`, so that Alazun is no longer said to be Azozon: the parser takes the sentence, and the solver leaves out `gorel` with no label after it, so its answer would show nothing." },
  ],
  summaries: {
    texts: [
      { anchor: "predication.md#classification", says: "Called classification: it puts someone in a category.", kind: "noise", about: "remark", why: "the name of the construction; it rules out no form" },
    ],
    order: [
      { anchor: "predication.md#property-is-adj", order: ["sentence.unit.predicate#x-is-adj", "sentence.npPackage.adjectivePackage (src/grammar/clause/modifiers.ts)", "sentence.unit.predicate#several-bare-words", "predicateAfterVerb", "predicateSetOff", "word.ending.abstract (src/grammar/endings.ts)"] },
      { anchor: "predication.md#classification", order: ["sentence.unit.predicate#x-is-kind", "sentence.unit.predicate#with-quality-after", "noise", "sentence.npPackage.Z (src/grammar/clause/core.ts)"] },
      { anchor: "predication.md#in-progress", order: ["reader sentence.npPackage.adjectivePackage#event-root-walk (src/grammar/clause/modifiers.ts)", "reader sentence.npPackage.adjectivePackage#same-root-as (src/grammar/clause/modifiers.ts)", "sentence.unit.predicate#one-way-is", "reader sentence.npPackage.adjectivePackage#ending-picks-sense (src/grammar/clause/modifiers.ts)", "sentence.npPackage.adjectivePackage (src/grammar/clause/modifiers.ts)", "sentence.unit.predicate#thing-root-on"] },
      { anchor: "predication.md#existence", order: ["reading.existence#there-is-x", "reading.existence#always-write-verb", "reading.existence#yes-no-question", "sentence.unit.predicate"] },
      { anchor: "predication.md#identity", order: ["overlay.identity.adjective#two-labels-for", "joinlessRun (src/grammar/joins/lists.ts)", "sentence.unit.predicate", "overlay.identity.adjective#no-word-after"] },
      { anchor: "label-reach.md#how-firmly-a-kind-holds", order: ["sentence.unit.predicate", "sentence.adjectivePackage.W (src/grammar/clause/modifiers.ts)", "restrictor.always (src/grammar/restrictors/core.ts)", "joinSeries.not (src/grammar/joins/lists.ts)", "sentence.unit.adverbCoord#placement-follows-attachment (src/grammar/clause/modifiers.ts)", "sentence.unit.adverbCoord#has-operand-reach (src/grammar/clause/modifiers.ts)", "sentence.unit.adverbCoord#english-can-put (src/grammar/clause/modifiers.ts)"] },
      { anchor: "label-reach.md#identity-endings", order: ["sentence.adjectivePackage.B#identity-first-label", "overlay.identity.adjective", "sentence.adjectivePackage.B#leave-match-open", "choose overlay.identity.adjective", "joinSeries.not (src/grammar/joins/lists.ts)", "reading.looseIdentityHostless", "sentence.npPackage.adjectivePackage (src/grammar/clause/modifiers.ts)", "sentence.adjectivePackage.B#ordinary-noun-coin"] },
    ],
  },
} satisfies GrammarFile;
