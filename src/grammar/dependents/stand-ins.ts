// The rows of the stand-in part of dependents.md and nested-dependents.md (the dependents family): stand-ins and dependent clauses; what the engines do today (filled in P3 of
// grammar-tables-speech-dependents).
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/dependents/stand-ins.ts",
  constructions: [
    // ---- the stand-in word (lexer token `standIn`; classify.ts reads it `lexReading:standIn`) ----
    // The token and the reading cover `-rl` and `-rm`; a back (`-rth`) or named (`-rn`) stand-in is its own reading
    // (stand-in-vowels.md, stand-in-roles.md).
    {
      id: "token.standIn",
      shape: "word",
      summary: "stand-in (darl / barl / …)",
      slots: [{ endings: ["standInLocked", "standInOpen"] }],
      reads: { class: "link", classKey: "lexReading:standIn", classNote: "The slot a dependent fills; the dependent is a nested reading" },
      // The realizer writes a hosted clause's stand-in word where its host puts it, ending the body, and the clause after
      // the body (body-stand-in.ts `standInWords`).
      prefer: { preferSlot: "standInClause", realize: "standInWords" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In *Azozon tells Alazun **that the dog runs***, the part after *that* is what Azozon tells (the direct object), and that inner sentence is a **dependent clause**." },
        { anchor: "dependents.md#dependent-clauses", quote: "In the main sentence, a **stand-in** holds its place: here **`darl`**, the direct-object letter `d`, then `a`, then `-rl`." },
      ],
      accept: [{ text: "zazozon vezuyol balazun darl zodozel veruvol.", teach: true }, "zazozon vowurol thahum blarl zalazun veruvol."],
      reject: [],
    },
    {
      id: "word.reading.standIn",
      shape: "word",
      summary: "stand-in",
      slots: [{ endings: ["standInLocked", "standInOpen"] }],
      reads: { class: "link", classKey: "lexReading:standIn" },
      // The realizer writes a `-rl` stand-in bound to no term in its own sentence (its clause is the next sentence) as
      // its stand-in word (terms-stand-in.ts `standInLeaf`).
      prefer: { realize: "standInLeaf" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In *Azozon tells Alazun **that the dog runs***, the part after *that* is what Azozon tells (the direct object), and that inner sentence is a **dependent clause**." },
        { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." },
        { anchor: "sentence-linkers.md#past-a-period", quote: "The clause can also be the next sentence: a period closes the main sentence right after the stand-in, and the sentence after the rest fills the stand-in's role." },
        { anchor: "sentence-linkers.md#past-a-period", quote: "A stand-in with no hinge works the same way: in `zazozon vezuyol balazun darl. zodozel veruvol.`, the next sentence, *the dog runs*, is what Azozon tells Alazun." },
      ],
      agentText: [
        { anchor: "dependents.md#dependent-clauses", says: "Stand-in ends its sentence because the sentence it stands for comes right after it (the next full sentence is its content); a `/ɡ/` word right after it still describes it, as after any noun; the words before it go in any order, and the person told is plain `/b/` before it." },
        { anchor: "sentence-linkers.md#past-a-period", says: "No rest (clause join, stand-in) → the same sentence goes on, same act, period after the whole stretch; a stand-in's clause may instead be the next sentence, after a period right after the stand-in, and fills its role (`zual gogozel vezuvel thahum blarl. zogozer guzemel.`; with no hinge, `zazozon vezuyol balazun darl. zodozel veruvol.`)." },
      ],
      accept: [
        { text: "zazozon vezuyol balazun darl zodozel veruvol.", teach: true },
        { text: "zazozon vayebel derl zalazun vowurol.", teach: true },
        { text: "zazozon vayebel darl gamahum zalazun vowurol.", teach: true },
        { text: "zual gogozel vezuvel thahum blarl. zogozer guzemel.", teach: true },
        "zazozon vezuyol balazun darl. zodozel veruvol.",
        "zazozon vayebel derl. zalazun vowurol.",
      ],
      reject: [],
    },
    {
      id: "word.ending.standInLocked",
      shape: "word",
      summary: "-rl stand-in",
      slots: [{ endings: ["standInLocked"] }],
      reads: { class: "link", classKey: "ending:standInLocked", classNote: "Stand-in for the dependent that follows" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In *Azozon tells Alazun **that the dog runs***, the part after *that* is what Azozon tells (the direct object), and that inner sentence is a **dependent clause**." },
        { anchor: "dependents.md#dependent-clauses", quote: "In the main sentence, a **stand-in** holds its place: here **`darl`**, the direct-object letter `d`, then `a`, then `-rl`." },
      ],
      accept: [{ text: "zazozon vezuyol balazun darl zodozel veruvol.", teach: true }, "zazozon vowurol thahum blarl zalazun veruvol."],
      reject: [],
    },
    // The stand-in's vowel says what kind of content it is. `standIn.to` and `standIn.lest` are stand-in-vowels.md's
    // (`stand-in-vowels.ts`), so the two here are written out rather than a set row over `parser.STAND_IN_CONSTRUCTIONS`.
    {
      id: "standIn.that",
      shape: "word",
      summary: "darl / barl that",
      slots: [{ set: "parser.STAND_IN_CONSTRUCTIONS", root: "and" }],
      reads: { class: "link", classKey: "lexReading:standIn" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In *Azozon tells Alazun **that the dog runs***, the part after *that* is what Azozon tells (the direct object), and that inner sentence is a **dependent clause**." },
        { anchor: "dependents.md#dependent-clauses", quote: "In the main sentence, a **stand-in** holds its place: here **`darl`**, the direct-object letter `d`, then `a`, then `-rl`." },
      ],
      agentText: [
        { anchor: "dependents.md#dependent-clauses", says: "`darl` (`d`{data-form=form.roleLetter.object} + `a`{data-form=parser.STAND_IN_CONSTRUCTIONS.that} + `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked}) = *that …* as direct object; `derl` (vowel `e`{data-form=parser.STAND_IN_CONSTRUCTIONS.whether}) = *whether …*, a yes or no left open; English *if* is `derl` when *whether* fits in its place with the same meaning." },
      ],
      accept: [{ text: "zazozon vezuyol balazun darl zodozel veruvol.", teach: true }, { text: "zazozon vayebel darl zalazun vowurol.", teach: true }, "zazozon vowurol thahum blarl zalazun veruvol."],
      reject: [],
    },
    {
      id: "standIn.whether",
      shape: "word",
      summary: "derl whether",
      slots: [{ set: "parser.STAND_IN_CONSTRUCTIONS", root: "orExactlyOne" }],
      reads: { class: "link", classKey: "lexReading:standIn" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In *Azozon tells Alazun **that the dog runs***, the part after *that* is what Azozon tells (the direct object), and that inner sentence is a **dependent clause**." },
        { anchor: "dependents.md#dependent-clauses", quote: "For English *whether*, change the stand-in's vowel to `e`: **`derl`**." },
        { anchor: "dependents.md#beginner-pick-one", quote: "*Whether* leaves a yes-or-no open, so the stand-in takes **`e`**; `darl` would be *sees that Azozon runs*." },
      ],
      agentText: [
        { anchor: "dependents.md#dependent-clauses", saidBy: "standIn.that" },
      ],
      accept: [{ text: "zazozon vayebel derl zalazun vowurol.", teach: true }, { text: "zalazun vayebel derl zazozon veruvol.", teach: true }],
      reject: [],
      differ: [["zazozon vayebel darl zalazun vowurol.", "zazozon vayebel derl zalazun vowurol."]],
    },

    // ---- where the stand-in sits (classes.ts reads `hUnitRule.Odo` and `npPackage.Odo` as `slot:dependent`) ----
    // The stand-in as a noun of the main sentence (`darl`, `barl`, and the named `darn`): one word in its role, never on
    // a noun (`dodozel darl` is two `/d/` nouns, which the joins rule rejects).
    {
      id: "sentence.npPackage.Odo",
      shape: "placement",
      summary: "stand-in as a noun",
      placement: {
        scope: "clause",
        positions: [{ name: "standIn", slot: { endings: ["standInLocked", "standInOpen", "standInNamed"] }, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "slot:dependent", classNote: "`Clause.dependent`: a nested reading in the stand-in's term" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "In *Azozon tells Alazun **that the dog runs***, the part after *that* is what Azozon tells (the direct object), and that inner sentence is a **dependent clause**." },
        { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." },
        { anchor: "dependents.md#dependent-clauses", quote: "**Compare with:** in *the dog that runs*, *that* says which dog, so it [describes the dog](#which-noun), and `darl` never goes on the noun." },
        { anchor: "dependents.md#dependent-clauses", quote: "Like any sentence, an inner sentence with no `/z/` word [says nothing about who does it](no-subject.md#no-subject)." },
        { anchor: "stand-in-roles.md#speech-act-verbs", quote: "**Compare with:** a speaking verb with [`darl`](/dependents#dependent-clauses) reports the act of speaking, and the content is its object, what was said." },
        { anchor: "stand-in-roles.md#sentence-as-subject", quote: "With the subject letter it is **`zarl`**, and the whole following sentence is the subject." },
        { anchor: "stand-in-roles.md#sentence-as-subject", quote: "Here `zarl` is the subject, and the `/ɡ/` word comes before it, as before any [stand-in](/dependents#dependent-clauses) on `/z/`, `/d/` or `/b/`, or right after it, as after any noun: `zarl gamahum zazozon vowurol.` says the same thing." },
        { anchor: "nested-dependents.md#nested-dependents", quote: "A clause has at most one stand-in, since a stand-in [ends its clause](/dependents#dependent-clauses)." },
        { anchor: "nested-dependents.md#nested-dependents", quote: "A sentence that follows [`darl`](/dependents#dependent-clauses) may end in its own `darl`:" },
      ],
      agentText: [
        { anchor: "dependents.md#dependent-clauses", says: "a whole sentence fills one role in another = dependent clause; a stand-in holds its place in the main sentence.", name: "whole-sentence-fills" },
        { anchor: "dependents.md#dependent-clauses", saidBy: "word.reading.standIn" },
        { anchor: "dependents.md#dependent-clauses", saidBy: "turnMidSentence (src/grammar/speech/turns.ts)" },
        { anchor: "dependents.md#dependent-clauses", says: "Main sentence's act word and `/th/` stance words are about the main claim only (`thevemem zazozon vezuyol balazun darl …` = you doubt the telling).", name: "main-sentence-s" },
        { anchor: "dependents.md#dependent-clauses", says: "Near misses: *the dog that runs* = a description of the dog (#which-noun), never `darl` on a noun; *because …* = hinge + stand-in.", name: "near-misses-dog" },
        { anchor: "nested-dependents.md#nested-dependents", says: "a clause has at most one stand-in, since a stand-in ends its clause (dependents.md#dependent-clauses); a dependent clause is a clause too → it may end in its own hinge + `blarl`, and a further sentence follows it on the right.", name: "clause-has-at" },
        { anchor: "nested-dependents.md#nested-dependents", says: "Any stand-in chains the same way (`… darl … darl …`).", name: "any-stand-in" },
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Near miss: speaking verb + `darl` = the speaking is the event and the content is its object (`zazozon vezuyol balazun darl zalazun vehohel.`); the fixed word = the act (confirming, denying) is the event." },
        { anchor: "stand-in-roles.md#sentence-as-subject", says: "`/z/` stand-in `zarl` = the whole following sentence is the subject.", name: "stand-in-whole" },
        { anchor: "stand-in-roles.md#sentence-as-subject", says: "A `/ɡ/` word describing that sentence + `zarl` + the sentence = English *it is … that* / *it is … to* (`gamahum zarl zazozon vowurol.` = it is hard for Azozon to walk).", name: "word-describing-that" },
        { anchor: "stand-in-roles.md#sentence-as-subject", says: "The `/ɡ/` word comes before `zarl`, as before any stand-in on `/z/`, `/d/` or `/b/` (dependents.md#dependent-clauses), or right after it, as after any noun, with the same reading (`zarl gamahum zazozon vowurol.`); the following sentence names its own `/z/`.", name: "word-comes-before" },
      ],
      // The dependent with no `/z/` is any sentence with none (no-subject.md#no-subject): nothing is said of who does it.
      // A stance word in the main sentence is a frame of the main reading; in the dependent it is the nested reading's.
      accept: [
        { text: "zazozon vezuyol balazun darl zodozel veruvol.", teach: true },
        { text: "zazozon balazun vezuyol darl zodozel veruvol.", teach: true },
        { text: "zazozon vayebel derl zalazun vowurol.", teach: true },
        "zazozon vezuyol balazun darl vehohel.",
        { text: "thevemem zazozon vezuyol balazun darl zodozel veruvol.", teach: true },
        "zazozon vezuyol balazun darl thevemem zodozel veruvol.",
        // A dependent ends in its own stand-in (nested-dependents.md), and `zarl` is the subject of a verbless claim.
        { text: "zazozon vezuyol darl zalazun vayebel darl zahelan vehohel.", teach: true },
        { text: "zazozon vezuyol balazun darl zalazun vehohel.", teach: true },
        { text: "gamahum zarl zazozon vowurol.", teach: true },
        { text: "gagugom zarl zalazun vehohel.", teach: true },
        // A plain `/ɡ/` right after the stand-in describes it, as after any noun, and stays in the main sentence.
        { text: "zarl gamahum zazozon vowurol.", teach: true },
      ],
      reject: [{ text: "zazozon vayebel dodozel darl zodozel veruvol.", rejection: "joinlessRun" }],
      same: [
        ["zazozon vezuyol balazun darl zodozel veruvol.", "zazozon balazun vezuyol darl zodozel veruvol."],
        ["gamahum zarl zazozon vowurol.", "zarl gamahum zazozon vowurol."],
      ],
      differ: [["thevemem zazozon vezuyol balazun darl zodozel veruvol.", "zazozon vezuyol balazun darl thevemem zodozel veruvol."]],
    },
    // The stand-in hosted on an `/h/` or `/th/` hinge (`thahum blarl`); the engine also reads the grounds after a
    // channel's offset as this construction, which no slot here says (run-state R5, Fields).
    {
      id: "sentence.hUnitRule.Odo",
      shape: "placement",
      summary: "stand-in hosted on /h/, or the grounds after a channel's offset",
      placement: {
        scope: "word",
        positions: [
          { name: "host", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 },
          { name: "standIn", slot: { roles: ["extraNoun"], endings: ["standInLocked", "standInOpen"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "slot:dependent" },
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "*Because Alazun walks* gives a reason and fills no role, so its stand-in needs a hinge word in front of it (next section)." },
        { anchor: "dependents.md#hinges", quote: "The pair goes last in the main sentence for the same reason [`darl` does](#dependent-clauses): the sentence `blarl` stands for comes right after it." },
        { anchor: "nested-dependents.md#nested-dependents", quote: "But the dependent clause is a clause too, so it may end in its own `blarl`, and a further sentence follows it on the right." },
        { anchor: "nested-dependents.md#nested-dependents", quote: "The second `thahum` needs its own `blarl`, as the first one does, because `blarl` is the word that stands for the sentence after it." },
      ],
      agentText: [
        { anchor: "dependents.md#hinges", says: "`blarl` = the hinge's hosted `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} extra noun (hinge = relation word; a clause completes it)." },
        { anchor: "nested-dependents.md#nested-dependents", saidBy: "sentence.npPackage.Odo#clause-has-at" },
        { anchor: "nested-dependents.md#nested-dependents", says: "Each new dependent belongs to the clause just before it = a reason for a reason (`zazozon guzemel thahum blarl zalazun vowurol thahum blarl zahelan vezuvel.` = Ahelan's sleep is why Alazun walks).", name: "each-new-dependent" },
        { anchor: "nested-dependents.md#nested-dependents", says: "Every hinge in the chain needs its own `blarl`.", name: "every-hinge-in" },
        { anchor: "nested-dependents.md#nested-dependents", says: "A clause joined on after the last dependent belongs to that dependent too (`zazozon guzemel thahum blarl zalazun vowurol xal zahelan vezuvel.` = both are why Azozon is sleepy).", name: "clause-joined-on" },
      ],
      noTeaching: {
        "dependents.md#dependent-clauses": "dependents.md#dependent-clauses only points ahead to the hinge and its blarl, which the next section teaches and shows",
      },
      // The dependent may end in its own hinge and `blarl`, and a clause joined on after it stays in it
      // (nested-dependents.md); a hinge with no `blarl` starts no sentence.
      accept: [
        "zazozon vowurol thahum blarl zalazun veruvol.",
        { text: "zazozon vozuyel herom blarl zalazun vowurol.", teach: true },
        "zodozel vezuvel hewem blarl zalazun vowurol.",
        "zazozon vowurol thahum blarl vehohel.",
        { text: "zazozon guzemel thahum blarl zalazun vowurol thahum blarl zahelan vezuvel.", teach: true },
        { text: "zazozon guzemel thahum blarl zalazun vowurol xal zahelan vezuvel.", teach: true },
      ],
      reject: [{ text: "zazozon guzemel thahum blarl zalazun vowurol thahum zahelan vezuvel.", rejection: "missingLandmark" }],
    },
    // A stand-in after a host is `blarl` (or the host's own stand-in), on a listed hinge, a grounds channel, likeness
    // `hewem` or an `/h/` hooked join (`enforceHostedStandIn`, and `enforceZone` for a stand-in after `uom` + stance,
    // src/parse/enforce-structure.ts). A stand-in right after a clause hinge is read as hosted whatever its letter
    // (`hostedType`, src/parse/mark-context.ts), so a plain `/b/` one (`thezem barl`) fails here too. The host kinds are
    // no parser set, so the rule stays the predicate (run-state R5, Fields). A stand-in after a channel that takes no
    // grounds is the row `groundsChannel` (../knowing/channels.ts), with evidentiality.md's message.
    // `-x` after `-rth`: the word grammar gives no word. After `-rl` / `-rm` / `-rn` it does, and `joinPlural` (joins/clauses.ts) refuses it.
    {
      id: "reserved.standInBackPlural",
      shape: "word",
      noWord: true,
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun"] },
          { optional: { name: "hosted", set: "form.wordMark", jobs: ["hosted"] } },
          { name: "standIn", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["standInBack"] },
          { name: "plural", set: "form.pluralMark" },
        ],
      },
      status: "open",
      note: "A stand-in takes no plural `-x`: it stands for what a sentence says, which is not a group.",
      advice: "Take out the `x`: `darth` for `darthx`.",
      cite: { anchor: "stand-in-vowels.md#stand-in", quote: "A stand-in on `/z/`, `/d/` or `/b/` takes no `-x` either: it stands for what a sentence says, which is not a group, so `darlx` is not a word." },
      accept: ["zalazun vehohel. zazozon vezuyol darth."],
      reject: ["zazozon vezuyol darthx.", "zarthx gunugem.", "zazozon vowurol hewem blorthx."],
    },
    {
      id: "standInHost",
      shape: "predicate",
      rejection: "standInHost",
      predicate: "enforceHostedStandIn",
      slots: [{ roles: ["adverb", "stance"] }, { endings: ["standInLocked", "standInOpen"] }],
      status: "allowed",
      message: "a hosted stand-in is `blarl` after a listed hinge, a reasoned channel (CLUES, PATTERN or DEDUCED), like (`hewem`), or an /h/ hooked join",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "*Because Alazun walks* gives a reason and fills no role, so its stand-in needs a hinge word in front of it (next section)." },
        { anchor: "dependents.md#hinges", quote: "The pair goes last in the main sentence for the same reason [`darl` does](#dependent-clauses): the sentence `blarl` stands for comes right after it." },
        { anchor: "dependents.md#hinges", quote: "Ageben uses two words for this, kept together: a **hinge** word that names the link, then the stand-in **`blarl`**." },
        { anchor: "dependents.md#beginner-fix-it", quote: "A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes a whole sentence of its own." },
        { anchor: "more-occasions.md#occasions-vs-a-dependent-when", quote: "A restrictor closes a list of occasion words and isn't a hinge, so no sentence can follow it as its occasion." },
        { anchor: "because-and-iff.md#closed-hinges", quote: "The other hinges (*until*, *by*, *before*, *after*, *so* as a result, *although*, *whereas*, and the *as of* hinges) have no closed form, since none of them has a closed reading that matches something English says.", exceptionTo: "because-and-iff.md#closed-hinges" },
      ],
      agentText: [
        { anchor: "dependents.md#hinges", says: "*because*, *although*, time links = a pair kept together: hinge word (names the link, ends `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: abstract sense of its root) + stand-in `blarl`; pair last in the main sentence for the same reason as `darl` (the sentence `blarl` stands for comes right after it; cites #dependent-clauses)." },
        { anchor: "more-occasions.md#occasions-vs-a-dependent-when", says: "Occasion = a whole sentence (*if Azozon walks*) → hinge + `blarl`: `/th/` `thohem` *if*, or an `/h/` time hinge such as `herom` *while*; the main sentence stops after `blarl` and the next sentence is the occasion (`zahelan vozuyel thohem blarl zazozon vowurol.`, `zahelan vozuyel herom blarl zazozon vowurol.`).", name: "occasion-whole-sentence" },
        { anchor: "more-occasions.md#occasions-vs-a-dependent-when", says: "Near miss: `blarl` right after a restrictor such as `hal`; a restrictor is not a hinge.", name: "near-miss-right" },
        { anchor: "because-and-iff.md#closed-hinges", says: "No closed form: *until*, *by*, *before*, *after*, *so* as a result, *although*, *whereas*, the *as of* hinges." },
      ],
      noTeaching: {
        "dependents.md#dependent-clauses": "dependents.md#dependent-clauses only points ahead to the hinge and its blarl, which the next section teaches and shows",
        "because-and-iff.md#closed-hinges": "names the hinges with no closed form, so it has no form to show",
      },
      accept: ["zazozon vowurol thahum blarl zalazun veruvol.", "zazozon vezuyol balazun hadurom darl zodozel veruvol.", "zazozon vezuyol balazun thomam darl zodozel veruvol.", "zodozel vezuvel hewem blarl zalazun vowurol.", { text: "zazozon vozuyel thahum blarl zalazun vowurol.", teach: true }, { text: "zalazun vebumol thezem blarl zagayul veruvol.", teach: true }, { text: "zahelan vozuyel thohem blarl zazozon vowurol.", teach: true }],
      reject: ["zazozon vowurol thahum darl zalazun veruvol.", "zodozel vezuvel hewem darl zalazun vowurol.", "zalazun vebumol thezem barl zagayul.", "zazozon vowurol thohem burl zalazun veruvol.", "zazozon vowurol thovam durl zalazun vezuvel.", "zazozon vowurol hal blarl zalazun veruvol.", { text: "zalazun vebumol thezel blarl zagayul veruvol.", rejection: "standInHost" }, { text: "zalazun vebumol hezel blarl zagayul veruvol.", rejection: "standInHost" }, { text: "zalazun vebumol harul blarl zagayul veruvol.", rejection: "standInHost" }],
    },

    // ---- reservation rows ----
    // The hand entry of unassigned-reserved.md § Stand-ins and dependents (`enforceDependentContent`,
    // enforce-structure.ts): every unit of the dependent an `/h/` unit, except a lone sake word. No scope names the
    // dependent clause, so the rule stays the predicate (run-state R5, Fields).
    {
      id: "dependentStanceOnly",
      shape: "predicate",
      rejection: "dependentStanceOnly",
      predicate: "enforceDependentContent",
      slots: [{ roles: ["extraNoun"], endings: ["standInLocked", "standInOpen"] }, { roles: ["stance", "adverb"] }],
      status: "open",
      note: "The sentence after a stand-in needs a noun or a verb, except a lone sake word: a lone stance there adds nothing (`thezem blarl hwavul` says what `uom hwuvul` says).",
      advice: "Give the dependent a claim with a verb (`zalazun vehohel thahum blarl thevemem zazozon vowurol.`).",
      message: "the sentence after a stand-in names an event or a thing (`zazozon vowurol thahum blarl. zodozel gerulol.`), so stance words alone do not fill it",
      cite: [{ anchor: "dependents.md#hinges", quote: "A stance word by itself doesn't fill it: `thahum blarl` followed by `thevemem` and nothing else isn't a sentence, with a period between them or without." }],
      agentText: [
        { anchor: "dependents.md#hinges", says: "Sentence after `blarl` needs a noun or a verb; a stance word alone does not fill it, with a period before it or without; give it a claim with a verb (`zalazun vehohel thahum blarl thevemem zazozon vowurol.`)." },
      ],
      accept: [{ text: "zalazun vehohel thahum blarl thevemem zazozon vowurol.", teach: true }, "zazozon vowurol thahum blarl.", "zazozon vowurol thahum blarl. yal thevemem."],
      reject: ["zazozon vowurol thezem blarl hwavul.", "zazozon vowurol thahum blarl thevemem.", "zazozon vowurol thahum blarl. thevemem.", "zazozon vowurol thahum blarl. hwuvol."],
    },
  ],
  prose: {
    judged: ["dependents.md", "nested-dependents.md"],
    noise: [
      { anchor: "dependents.md#which-noun", quote: "Ageben has no such word.", why: "says English *who / that / which* has no one-word match; no form is ruled out" },
      { anchor: "dependents.md#which-noun", quote: "You need a second sentence only when the description is a clause.", why: "advice on translating an English description; a one-word one is an adjective (clause.md), and the two-sentence form is taught at pronouns.md#resume-r" },
      { anchor: "dependents.md#dependent-clauses", quote: "After `derl` the inner sentence is question-like, because it leaves a yes or no open.", why: "the reading of `derl` (`standIn.whether`); no form is ruled out" },
      { anchor: "dependents.md#dependent-clauses", quote: "The inner sentence only fills a role.", why: "the scope of the main sentence's act and stance words, a reading; no form is ruled out" },
      { anchor: "nested-dependents.md#nested-dependents", quote: "The second hinge doesn't have to be `thahum` again: Practice has chains that mix *if*, *only if* and *because*.", why: "*only if* names a hinge; no form is ruled out" },
      { anchor: "nested-dependents.md#nested-dependents", quote: "The same holds for a stand-in with no hinge.", why: "*no* names a plain stand-in; no form is ruled out" },
      { anchor: "nested-dependents.md#advanced-english-to-ageben", quote: "*Ahelan sits only if Azozon finds the coat because Alazun sees the shirt.*", why: "a practice sentence in English; *only if* is its meaning" },
      { anchor: "nested-dependents.md#advanced-english-to-ageben", quote: "z-Ahelan | v-sit | [th-only-if | bl-that-clause] | z-Azozon | d-coat | v-find | [th-because | bl-that-clause] | z-Alazun | d-shirt | v-see", why: "a gloss line; *only-if* is a gloss" },
      { anchor: "nested-dependents.md#advanced-what-changes", quote: "z-Azozon | v-wait | [th-because | bl-that-clause] | z-Alazun | d-shirt | v-find | [th-only-if | bl-that-clause] | z-Ahelan | d-basket | v-lift", why: "a gloss line; *only-if* is a gloss" },
      { anchor: "nested-dependents.md#advanced-what-changes", quote: "The second: Alazun finds the shirt only if Ahelan lifts the basket, with no claim that Ahelan does.", why: "the meaning of a practice answer; no form is ruled out" },
    ],
    pending: [],
  },
  claimedPages: ["dependents.md", "nested-dependents.md"],
  claims: [
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, refused: "… vayebel.", by: "shortReplyNoSentence", fill: [{ group: "standIn", as: "subject" }, { group: "standIn", as: "object" }, { group: "standIn", as: "extraNoun" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, refused: "thahum … vayebel.", by: "shortReplyNoSentence", fill: [{ kind: "standIn", root: "and", roles: ["extraNoun"], bl: true, endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, given: "zazozon vezuyol … balazun zodozel veruvol.", notFollows: "zazozon vezuyol balazun.", answer: "unknown", yesFrom: "zazozon vezuyol balazun … zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, worksIn: "zazozon vayebel dodozel ….", soWorksIn: "zazozon vayebel darl … zalazun vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, worksIn: "zazozon vayebel ….", soWorksIn: "zazozon vayebel … gamahum.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, given: "zazozon vayebel … zodozel veruvol.", notFollows: "zazozon vayebel … zodozel vowurol.", answer: "unknown", yesFrom: "zazozon vayebel … zodozel vowurol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, given: "zazozon vayebel … zodozel veruvol.", notFollows: "zodozel veruvol.", answer: "unknown", yesFrom: "zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, refused: "zazozon vayebel darl ….", by: "dependentStanceOnly", fill: [{ group: "adverb" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, untestable: "That the `/ɡ/` word describes what `darl` stands for and not the inner sentence: the solver leaves out an adjective on a stand-in so far." },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for." }, untestable: "That a sentence comes after `darl`: the parser takes a text that ends there, since the sentence that `darl` stands for may also be the next one, after a period." },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "zazozon vezuyol balazun … zodozel veruvol.", follows: "zazozon balazun vezuyol … zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "zazozon balazun vezuyol … zodozel veruvol.", follows: "balazun zazozon vezuyol … zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "balazun zazozon vezuyol … zodozel veruvol.", follows: "balazun vezuyol zazozon … zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "balazun vezuyol zazozon … zodozel veruvol.", follows: "vezuyol balazun zazozon … zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "vezuyol balazun zazozon … zodozel veruvol.", follows: "vezuyol zazozon balazun … zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "vezuyol zazozon balazun … zodozel veruvol.", follows: "zazozon vezuyol balazun … zodozel veruvol.", fill: [{ kind: "standIn", root: "and", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon vezuyol … darl zodozel veruvol.", soWorksIn: "zazozon … vezuyol darl zodozel veruvol.", fill: [{ group: "noun", as: "extraNoun" }, { group: "personPronoun", as: "extraNoun" }, { group: "number", as: "extraNoun" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon vezuyol … darl zodozel veruvol.", soWorksIn: "… zazozon vezuyol darl zodozel veruvol.", fill: [{ group: "noun", as: "extraNoun" }, { group: "personPronoun", as: "extraNoun" }, { group: "number", as: "extraNoun" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "… vezuyol balazun darl zodozel veruvol.", soWorksIn: "vezuyol … balazun darl zodozel veruvol.", fill: [{ group: "noun", as: "subject" }, { group: "personPronoun", as: "subject" }, { group: "number", as: "subject" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "… vezuyol balazun darl zodozel veruvol.", soWorksIn: "vezuyol balazun … darl zodozel veruvol.", fill: [{ group: "noun", as: "subject" }, { group: "personPronoun", as: "subject" }, { group: "number", as: "subject" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon … balazun darl zodozel veruvol.", soWorksIn: "… zazozon balazun darl zodozel veruvol.", fill: [{ group: "verb" }, { group: "number", as: "verb" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon … balazun darl zodozel veruvol.", soWorksIn: "zazozon balazun … darl zodozel veruvol.", fill: [{ group: "verb" }, { group: "number", as: "verb" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon … vezuyol balazun darl zodozel veruvol.", soWorksIn: "… zazozon vezuyol balazun darl zodozel veruvol.", fill: [{ group: "adverb" }, { group: "stance" }, { group: "number", as: "adverb" }], firstLeavesOut: ["asOfIntroduceBound", "asOfResumeUnbound", "stackedJoinResume", "numberResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon … vezuyol balazun darl zodozel veruvol.", soWorksIn: "zazozon vezuyol … balazun darl zodozel veruvol.", fill: [{ group: "adverb" }, { group: "stance" }, { group: "number", as: "adverb" }], firstLeavesOut: ["asOfIntroduceBound", "asOfResumeUnbound", "stackedJoinResume", "numberResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon … vezuyol balazun darl zodozel veruvol.", soWorksIn: "zazozon vezuyol balazun … darl zodozel veruvol.", fill: [{ group: "adverb" }, { group: "stance" }, { group: "number", as: "adverb" }], firstLeavesOut: ["asOfIntroduceBound", "asOfResumeUnbound", "stackedJoinResume", "numberResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zogozel … vezuyol balazun darl zodozel veruvol.", soWorksIn: "vezuyol zogozel … balazun darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zogozel … vezuyol balazun darl zodozel veruvol.", soWorksIn: "vezuyol balazun zogozel … darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon vezuyol bogozel … darl zodozel veruvol.", soWorksIn: "zazozon bogozel … vezuyol darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "zazozon vezuyol bogozel … darl zodozel veruvol.", soWorksIn: "bogozel … zazozon vezuyol darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], firstLeavesOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "… zogozel vezuyol balazun darl zodozel veruvol.", soWorksIn: "vezuyol … zogozel balazun darl zodozel veruvol.", fill: [{ group: "adjective", as: "beforeNoun" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, worksIn: "… zogozel vezuyol balazun darl zodozel veruvol.", soWorksIn: "vezuyol balazun … zogozel darl zodozel veruvol.", fill: [{ group: "adjective", as: "beforeNoun" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "zogozel … vezuyol balazun darl zodozel veruvol.", follows: "vezuyol zogozel … balazun darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "vezuyol zogozel … balazun darl zodozel veruvol.", follows: "vezuyol balazun zogozel … darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "vezuyol balazun zogozel … darl zodozel veruvol.", follows: "zogozel … vezuyol balazun darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "zazozon vezuyol bogozel … darl zodozel veruvol.", follows: "zazozon bogozel … vezuyol darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "zazozon bogozel … vezuyol darl zodozel veruvol.", follows: "bogozel … zazozon vezuyol darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "bogozel … zazozon vezuyol darl zodozel veruvol.", follows: "zazozon vezuyol bogozel … darl zodozel veruvol.", fill: [{ group: "adjective", as: "adjective" }, { group: "number", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "… vezuyol balazun darl zodozel veruvol.", follows: "vezuyol … balazun darl zodozel veruvol.", fill: [{ group: "personPronoun", as: "subject" }, { group: "number", as: "subject" }], leftOut: ["numberResumeUnbound"], unanswered: [{ set: "closed.pronoun", root: "softWe", why: "the solver does not yet say that the soft *we* of one sentence is the same people in the next, in any word order" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "vezuyol … balazun darl zodozel veruvol.", follows: "vezuyol balazun … darl zodozel veruvol.", fill: [{ group: "personPronoun", as: "subject" }, { group: "number", as: "subject" }], leftOut: ["numberResumeUnbound"], unanswered: [{ set: "closed.pronoun", root: "softWe", why: "the solver does not yet say that the soft *we* of one sentence is the same people in the next, in any word order" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "vezuyol balazun … darl zodozel veruvol.", follows: "… vezuyol balazun darl zodozel veruvol.", fill: [{ group: "personPronoun", as: "subject" }, { group: "number", as: "subject" }], leftOut: ["numberResumeUnbound"], unanswered: [{ set: "closed.pronoun", root: "softWe", why: "the solver does not yet say that the soft *we* of one sentence is the same people in the next, in any word order" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "zazozon vezuyol … darl zodozel veruvol.", follows: "zazozon … vezuyol darl zodozel veruvol.", fill: [{ group: "personPronoun", as: "extraNoun" }, { group: "number", as: "extraNoun" }], leftOut: ["numberResumeUnbound"], unanswered: [{ set: "closed.pronoun", root: "softWe", why: "the solver does not yet say that the soft *we* of one sentence is the same people in the next, in any word order" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "zazozon … vezuyol darl zodozel veruvol.", follows: "… zazozon vezuyol darl zodozel veruvol.", fill: [{ group: "personPronoun", as: "extraNoun" }, { group: "number", as: "extraNoun" }], leftOut: ["numberResumeUnbound"], unanswered: [{ set: "closed.pronoun", root: "softWe", why: "the solver does not yet say that the soft *we* of one sentence is the same people in the next, in any word order" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "The words before `darl` can go in any order: `zazozon balazun vezuyol darl zodozel veruvol.` says the same thing." }, given: "… zazozon vezuyol darl zodozel veruvol.", follows: "zazozon vezuyol … darl zodozel veruvol.", fill: [{ group: "personPronoun", as: "extraNoun" }, { group: "number", as: "extraNoun" }], leftOut: ["numberResumeUnbound"], unanswered: [{ set: "closed.pronoun", root: "softWe", why: "the solver does not yet say that the soft *we* of one sentence is the same people in the next, in any word order" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "Like any sentence, an inner sentence with no `/z/` word [says nothing about who does it](no-subject.md#no-subject)." }, worksIn: "….", soWorksIn: "zodozel vayebel darl ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "Like any sentence, an inner sentence with no `/z/` word [says nothing about who does it](no-subject.md#no-subject)." }, given: "….", notFollows: "zazozon ….", answer: "unknown", yesFrom: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "Like any sentence, an inner sentence with no `/z/` word [says nothing about who does it](no-subject.md#no-subject)." }, given: "zazozon vayebel darl ….", notFollows: "zazozon vayebel darl zazozon ….", answer: "unknown", yesFrom: "zazozon vayebel darl zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "**Compare with:** in *the dog that runs*, *that* says which dog, so it [describes the dog](#which-noun), and `darl` never goes on the noun." }, refused: "… darl veruvol vowurol.", by: "joinlessRun", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "**Compare with:** in *the dog that runs*, *that* says which dog, so it [describes the dog](#which-noun), and `darl` never goes on the noun." }, refused: "zazozon vayebel … darl veruvol.", by: "joinlessRun", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "**Compare with:** in *the dog that runs*, *that* says which dog, so it [describes the dog](#which-noun), and `darl` never goes on the noun." }, given: "zazozon vezuyol b… darl veruvol.", notFollows: "z… veruvol.", answer: "unknown", yesFrom: "z… veruvol.", fill: [{ roles: [], root: "odoze", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "**Compare with:** in *the dog that runs*, *that* says which dog, so it [describes the dog](#which-noun), and `darl` never goes on the noun." }, given: "zazozon vayebel d… geruvol.", notFollows: "zazozon vayebel darl z… veruvol.", answer: "unknown", yesFrom: "zazozon vayebel darl z… veruvol.", fill: [{ roles: [], root: "odoze", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "dependents.md#dependent-clauses", quote: "**Compare with:** in *the dog that runs*, *that* says which dog, so it [describes the dog](#which-noun), and `darl` never goes on the noun." }, untestable: "What *that* does in *the dog that runs*: it is a fact about English, and no tool reads the English." },
    { cite: { anchor: "dependents.md#beginner-pick-one", quote: "*Whether* leaves a yes-or-no open, so the stand-in takes **`e`{data-form=parser.STAND_IN_CONSTRUCTIONS.whether}**; `darl` would be *sees that Azozon runs*." }, given: "zalazun vayebel … zazozon veruvol.", notFollows: "zalazun vayebel darl zazozon veruvol.", answer: "unknown", yesFrom: "zalazun vayebel darl zazozon veruvol.", fill: [{ kind: "standIn", root: "orExactlyOne", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#beginner-pick-one", quote: "*Whether* leaves a yes-or-no open, so the stand-in takes **`e`{data-form=parser.STAND_IN_CONSTRUCTIONS.whether}**; `darl` would be *sees that Azozon runs*." }, given: "zalazun vayebel … zazozon veruvol.", notFollows: "zalazun vayebel darl zazozon veruvol vul.", answer: "unknown", yesFrom: "zalazun vayebel darl zazozon veruvol vul.", fill: [{ kind: "standIn", root: "orExactlyOne", roles: ["object"], endings: ["standInLocked"] }] },
    { cite: { anchor: "dependents.md#beginner-fix-it", quote: "A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes a whole sentence of its own." }, works: "zalazun vebumol … blarl zagayul.", fill: [{ group: "hinge", as: "stance" }, { group: "hinge", as: "adverb" }], leftOut: ["asOfResumeBound"] },
    { cite: { anchor: "dependents.md#beginner-fix-it", quote: "A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes a whole sentence of its own." }, refused: "zalazun vebumol … barl zagayul.", by: "standInHost", fill: [{ group: "hinge", as: "stance" }, { group: "hinge", as: "adverb" }] },
    { cite: { anchor: "dependents.md#beginner-fix-it", quote: "A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes a whole sentence of its own." }, works: "zalazun vebumol thezem blarl ….", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "dependents.md#beginner-fix-it", quote: "A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes a whole sentence of its own." }, given: "zalazun vebumol thezem blarl … veruvol.", follows: "… veruvol.", fill: [{ roles: ["subject"], root: "agayu", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "dependents.md#beginner-fix-it", quote: "A hinge's stand-in is `blarl`, never plain `barl`, and with `blarl`, `zagayul` becomes a whole sentence of its own." }, untestable: "That `zagayul` alone is what `blarl` stands for: the solver answers no question that is a noun with no verb, and the parser reads such a text as a short reply." },
  ],
  summaries: {
    texts: [
      { anchor: "dependents.md#hinges", says: "Root's ordinary word unchanged (`zezel` = a zebra).", name: "root-s-ordinary", kind: "noise", about: "lexicon", why: "a gloss of the root's ordinary noun; no form is ruled out" },
      { anchor: "dependents.md#so-that", says: "Ordinary `zoval` = a goal (the net).", kind: "noise", about: "lexicon", why: "a gloss of the root's ordinary noun; no form is ruled out" },
    ],
    order: [
      { anchor: "dependents.md#which-person-or-thing-who-that-which", order: ["sentence.npPackage.adjectivePackage#english-relative-clause (src/grammar/clause/modifiers.ts)", "sentence.npPackage.adjectivePackage (src/grammar/clause/modifiers.ts)", "choose sentence.npPackage.adjectivePackage#description-that-is (src/grammar/clause/modifiers.ts)", "sentence.npPackage.adjectivePackage#near-miss-tells (src/grammar/clause/modifiers.ts)"] },
      { anchor: "dependents.md#dependent-clauses", order: ["sentence.npPackage.Odo#whole-sentence-fills", "standIn.that", "word.reading.standIn", "turnMidSentence (src/grammar/speech/turns.ts)", "sentenceEndMark (src/grammar/speech/tone.ts)", "sentence.npPackage.Odo#main-sentence-s", "sentence.npPackage.Odo#near-misses-dog"] },
      { anchor: "dependents.md#hinges", order: ["standInHost", "sentence.hUnitRule.Odo", "overlay.because.stance#hinge-letter-speaker (src/grammar/dependents/hinges.ts)", "overlay.because.stance#hinge-orders-at (src/grammar/dependents/hinges.ts)", "overlay.although.stance (src/grammar/dependents/hinges.ts)", "retiredDespiteHinge (src/grammar/dependents/hinges.ts)", "dependentStanceOnly", "overlay.although.stance#however-therefore-start (src/grammar/dependents/hinges.ts)", "noise#root-s-ordinary", "hostedJob (src/grammar/knowing/core.ts)"] },
      { anchor: "dependents.md#time-hinges", order: ["overlay.while.adverb (src/grammar/dependents/hinges.ts)", "overlay.until.adverb (src/grammar/dependents/hinges.ts)", "overlay.after.adverb (src/grammar/dependents/hinges.ts)", "choose overlay.because.stance#since-meaning-because (src/grammar/dependents/hinges.ts)", "reader overlay.while.adverb#verbs-have-no (src/grammar/dependents/hinges.ts)"] },
      { anchor: "dependents.md#so-that", order: ["overlay.soThat.stance#so-that-hinge (src/grammar/dependents/hinges.ts)", "overlay.soThat.stance#unlike-it-does (src/grammar/dependents/hinges.ts)", "overlay.soThat.stance#in-order-to (src/grammar/dependents/hinges.ts)", "overlay.soThat.stance#stance-aim-is (src/grammar/dependents/hinges.ts)", "noise", "hostedJob (src/grammar/knowing/core.ts)"] },
      { anchor: "nested-dependents.md#nested-dependents", order: ["sentence.npPackage.Odo#clause-has-at", "sentence.hUnitRule.Odo#each-new-dependent", "sentence.hUnitRule.Odo#every-hinge-in", "sentence.npPackage.Odo#any-stand-in", "sentence.hUnitRule.Odo#clause-joined-on"] },
    ],
  },
};
