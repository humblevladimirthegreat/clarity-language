// The rows of the core of clause.md and of no-subject.md (the clause family): what the engines do today (filled in
// P2 of grammar-tables-clause).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/clause/core.ts",
  constructions: [
    // ---- the unit chain (unit-rules.ts `unitChainRule`): a clause is a run of units, each a role phrase ----
    {
      id: "sentence.unit.unit",
      shape: "placement",
      summary: "the next unit of the clause",
      placement: {
        scope: "clause",
        positions: [{ name: "units", slot: {}, min: 1 }],
      },
      // `classKeyOf` reads `unit.unit` as `body:sentence` (classes.ts SENTENCE).
      reads: { class: "structure", classKey: "body:sentence", classNote: "A body and its punctuation" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#who-acts-and-the-action", quote: "A period ends the statement, so these two words are already a whole sentence." },
        { anchor: "clause.md#who-acts-and-the-action", quote: "With only a subject and a verb, the order is Subject – Verb." },
        { anchor: "no-subject.md#no-subject", quote: "Ageben leaves out the `/z/` word, the subject. The verb and its object stay the same, and the sentence says nothing about who did it: it fits whether or not you know." },
      ],
      agentText: [
        { anchor: "clause.md#who-acts-and-the-action", says: "Subject + verb only → order Subject – Verb.", name: "subject-verb-only" },
        { anchor: "clause.md#who-acts-and-the-action", says: "A period ends the statement, so `zodozel vowurol.` is a whole sentence.", name: "period-ends-statement" },
        { anchor: "no-subject.md#no-subject", says: "no `/z/` word → the sentence says nothing about who acted (English passive: *is seen*); it fits whether or not the speaker knows who did it." },
      ],
      // A clause with no `/z/` word (no-subject.md#no-subject).
      accept: [{ text: "zodozel vowurol.", teach: true }, { text: "zazozon vowurol.", teach: true }, "dogozel zodozel vayebel.", { text: "dazozon vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.unit.vpCoord",
      shape: "placement",
      summary: "/v/ verb phrase",
      placement: {
        scope: "clause",
        positions: [{ name: "verb", slot: { roles: ["verb"] }, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "unit:vp" },
      prefer: { preferSlot: "verb" },
      solve: {
        fn: "Translator.body",
        rules: [{ head: "holds(T)", body: ["on(Id)"], kind: "holds" }],
        table: {
          row: 1,
          title: "Plain claim",
          keys: "`unit:vp`, `unit:np`, `unit:predicate`",
          anchors: "`clause.md#who-acts-and-the-action`, `predication.md#identity`",
          program: "`holds(T) :- on(Id).` A predicate `/ɡ/` gives `holds(isa(X, K))`; one that hosts a `bl-` word keeps it, `isa(X, kd(K, w(D)))` (`zalazun gorel blazozon.`). A plain `/ɡ/` on a named thing in an asserted role is its property, `holds(isa(N, K))` as the verbless claim writes it (`zazozon gadamul vezuvel hewem blodozel.`, longer-chains.md)",
        },
      },
      truth: [{ says: "{A} {P}.", truth: { does: "P", who: "A" }, cite: { anchor: "clause.md#who-acts-and-the-action", quote: "A period ends the statement, so these two words are already a whole sentence." } }],
      status: "allowed",
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "To say who does something and what they do, mark the **subject** (who acts) with `/z/` and the **verb** (the action) with `/v/`." }, { anchor: "clause.md#stance-th", quote: "The claim you doubt is `zodozel vowurol.`, *a dog walks*, and `thevemem` adds your stance on it in the same sentence." }],
      agentText: [
        { anchor: "clause.md#who-acts-and-the-action", says: "subject (who acts) = `/z/`, verb (the action) = `/v/`." },
        { anchor: "clause.md#stance-th", says: "`thevemem zodozel vowurol.` = I doubt a dog is walking, so it doesn't say that one is; without it, `zodozel vowurol.` = a dog walks, stated as so with no stance on it." },
      ],
      accept: [{ text: "zodozel vowurol.", teach: true }, { text: "zazozon vowurol.", teach: true }],
      reject: [],
      reader: { says: [
        { anchor: "clause.md#role-letters", says: "Action: `/v/` verb.", name: "action-verb" },
      ] },
    },
    {
      id: "sentence.vpCoordPart.V",
      shape: "placement",
      summary: "verb",
      placement: {
        scope: "clause",
        positions: [{ name: "verb", slot: { roles: ["verb"] }, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "unit:vp" },
      status: "allowed",
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "To say who does something and what they do, mark the **subject** (who acts) with `/z/` and the **verb** (the action) with `/v/`." }],
      accept: [{ text: "zodozel vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.npPackage.Z",
      shape: "placement",
      summary: "/z/ noun",
      placement: {
        scope: "clause",
        positions: [{ name: "subject", slot: { roles: ["subject"] }, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "To say who does something and what they do, mark the **subject** (who acts) with `/z/` and the **verb** (the action) with `/v/`." }, { anchor: "predication.md#classification", quote: "**Compare with:** on `/z/`, the kind word is the one who acts, and the sentence has a verb." }],
      agentText: [
        { anchor: "clause.md#who-acts-and-the-action", saidBy: "sentence.unit.vpCoord" },
        { anchor: "predication.md#classification", says: "The same root on `/z/` is the one who acts, in a sentence with a verb (`zodozel vowurol.` = a dog walks)." },
      ],
      accept: [{ text: "zodozel vowurol.", teach: true }, { text: "zazozon vowurol.", teach: true }],
      reject: [],
    },
    // `token.content` and `citationFallback` read an ordinary word as `lexReading:ordinary` (classes.ts), as `wordKey`
    // does for a word that is no `/h/` and no `/w/` (read-context.ts).
    {
      id: "token.content",
      shape: "word",
      summary: "content word in its role slot",
      taughtAt: "phonology.md#word-edges",
      slots: [{}],
      reads: { class: "structure", classKey: "lexReading:ordinary", classNote: "Read by its PoS slot" },
      status: "allowed",
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "Each word keeps the ending of its citation." }],
      agentText: [
        { anchor: "clause.md#who-acts-and-the-action", says: "Word = role letter + root + ending, one word: citation `odozel` → `zodozel`; root and ending stay as cited.", name: "word-role-letter" },
        { anchor: "clause.md#who-acts-and-the-action", says: "A name keeps its `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `azozon` → `zazozon`.", name: "name-keeps-its" },
      ],
      accept: [{ text: "zodozel vowurol.", teach: true }, { text: "zazozon vowurol.", teach: true }],
      reject: [],
    },

    // ---- the direct object ----
    {
      id: "sentence.unit.objectCoord",
      shape: "placement",
      summary: "/d/ object phrase",
      placement: {
        scope: "clause",
        positions: [{ name: "object", slot: { roles: ["object"] }, min: 1 }],
      },
      reads: { class: "structure", classKey: "unit:np", classAnchor: "clause.md#who-acts-and-the-action" },
      prefer: { preferSlot: "before" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#direct-object-d", quote: "To say who or what the action is done to, add a **direct object**, marked with `/d/`." },
        { anchor: "clause.md#direct-object-d", quote: "That's also why you can move the subject, the direct object and the verb around without changing who did what." },
        { anchor: "speech-moves.md#act-word-order", quote: "The first letter of each word already says its role, so the body can come in any order and who did what stays the same." },
        { anchor: "tone-marks.md#emphasis-and-clefts", quote: "The [speech act](/speech-moves#act-word-order) sets a default order, and a sentence in any other order means the same, so word order carries no emphasis." },
      ],
      agentText: [
        { anchor: "clause.md#direct-object-d", says: "Default order Subject – Direct Object – Verb (`zodozel dogozel vayebel.`).", name: "default-order-subject" },
        { anchor: "clause.md#direct-object-d", says: "The letters carry the roles: swapping `/z/` and `/d/` between two nouns swaps who does what (`zogozel dodozel vayebel.` = a cat sees a dog).", name: "letters-carry-roles" },
        { anchor: "clause.md#direct-object-d", says: "Moving words keeps each role and adds no stress; keep the default order anyway.", name: "moving-words-keeps" },
        { anchor: "speech-moves.md#act-word-order", says: "the role letters already say who did what → the body can come in any order with the same meaning; still use each act's default order (the act word is one short syllable; if the listener misses it, the order still shows the act)." },
        { anchor: "tone-marks.md#emphasis-and-clefts", says: "word order carries no emphasis: the speech act sets the default order, and any other order means the same." },
      ],
      accept: [
        { text: "zodozel dogozel vayebel.", teach: true },
        { text: "dogozel zodozel vayebel.", teach: true },
        { text: "zazozon dubogal vabuvul.", teach: true },
        { text: "zazozon dogozel vayebel.", teach: true },
        { text: "dogozel zazozon vayebel.", teach: true },
      ],
      reject: [],
      differ: [["zodozel dogozel vayebel.", "zogozel dodozel vayebel."]],
      same: [
        ["zazozon dalazun vayebel.", "dalazun zazozon vayebel."],
        ["zodozel dogozel vayebel.", "dogozel zodozel vayebel."],
        ["zazozon dogozel vayebel.", "dogozel zazozon vayebel."],
      ],
    },
    {
      id: "sentence.npPackage.D",
      shape: "placement",
      summary: "/d/ noun",
      placement: {
        scope: "clause",
        positions: [{ name: "object", slot: { roles: ["object"] }, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "unit:np", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: [{ anchor: "clause.md#direct-object-d", quote: "To say who or what the action is done to, add a **direct object**, marked with `/d/`." }, { anchor: "no-subject.md#no-subject", quote: "In Ageben, Azozon is still the one seen, so the name keeps its `/d/`." }],
      agentText: [
        { anchor: "clause.md#direct-object-d", says: "direct object (who/what is acted on) = `/d/`." },
        { anchor: "no-subject.md#no-subject", says: "The verb and its object stay the same: `zalazun dazozon vayebel.` (Alazun sees Azozon) → `dazozon vayebel.` (Azozon is seen).", name: "verb-and-its" },
        { anchor: "no-subject.md#no-subject", says: "Near miss: English makes the one acted on the subject; Ageben keeps their letter.", name: "near-miss-english" },
        { anchor: "no-subject.md#no-subject", says: "What is acted on stays `/d/` (`zazozon vayebel.` = Azozon sees), and the one paid stays plain `/b/` (`varal balazun.` = Alazun is paid).", name: "what-is-acted" },
      ],
      // With no `/z/` word the one acted on keeps `/d/` (no-subject.md#no-subject).
      accept: [
        { text: "zodozel dogozel vayebel.", teach: true },
        { text: "zogozel dodozel vayebel.", teach: true },
        { text: "zalazun dazozon vayebel.", teach: true },
        { text: "dazozon vayebel.", teach: true },
      ],
      reject: [],
      differ: [["dazozon vayebel.", "zazozon vayebel."]],
    },

    // ---- extra nouns: the receiver (plain `/b/`) and the hosted `bl-` word ----
    {
      id: "sentence.unit.extraNounCoord",
      shape: "placement",
      summary: "unhosted /b/ phrase",
      placement: {
        scope: "clause",
        positions: [{ name: "extra", slot: { roles: ["extraNoun"], notBl: true }, min: 1 }],
      },
      reads: { class: "structure", classKey: "unit:np", classAnchor: "clause.md#who-acts-and-the-action" },
      prefer: { preferSlot: "after" },
      status: "allowed",
      cite: [{ anchor: "clause.md#extra-nouns", quote: "Mark that **extra noun** with `/b/`, and the letter after the `b` says which of the two it is." }, { anchor: "speech-moves.md#act-word-order", quote: "The person who receives (`/b/`) stays right after the verb, wherever the verb goes: `yol varal bazozon.` *Pay Azozon!*" }],
      agentText: [
        { anchor: "clause.md#extra-nouns", says: "extra noun beyond subject and object = `/b/`; the letter after `b`{data-form=form.roleLetter.extraNoun} sets its job." },
        { anchor: "clause.md#extra-nouns", saidBy: "sentence.npPackage.B#plain-who-receives" },
        { anchor: "speech-moves.md#act-word-order", says: "`/b/` (who receives) stays right after the verb wherever the verb goes: `yol varal bazozon.`." },
      ],
      accept: [{ text: "zazozon vezuyol balazun.", teach: true }, { text: "zazozon daral varal balazun.", teach: true }, { text: "zazozon hadurom balazun varal.", teach: true }, "zazozon vezuyol val bahelan.", "zazozon bahelan vezuyol val.", { text: "yol varal bazozon.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.npPackage.B",
      shape: "placement",
      summary: "/b/ noun",
      placement: {
        scope: "clause",
        positions: [{ name: "receiver", slot: { roles: ["extraNoun"], notBl: true }, min: 1, max: 1 }],
      },
      reads: { class: "structure", classKey: "unit:np", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is whoever receives what the verb passes on: the person who gets the thing given, or hears what's told." },
        { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." },
        { anchor: "no-subject.md#no-subject", quote: "A plain `/b/` word, the one who receives what the verb passes on, keeps its letter in the same way." },
        { anchor: "proper-names.md#multipart-names", quote: "The person who receives is a plain `/b/` word, so it may stand right after the family name and still belongs to the verb: `zalon golowon balazun vezuyol.` is *Alon Olowon tells Alazun*, the same as `zalon golowon vezuyol balazun.`" },
      ],
      agentText: [
        { anchor: "clause.md#extra-nouns", says: "Plain `b`{data-form=form.roleLetter.extraNoun} = who receives what the verb passes on (who is paid, who is told); the thing given or said stays `/d/` (`zazozon daral varal balazun.` = Azozon pays Alazun money); at most one receiver per verb, usually right after the verb (S – D – V – B).", name: "plain-who-receives" },
        { anchor: "clause.md#extra-nouns", says: "A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word not right after its host is not a sentence; plain `b`{data-form=form.roleLetter.extraNoun} may stand next to any word, but not between a host and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`hadurom balazun` = still the one paid).", name: "word-not-right" },
        { anchor: "no-subject.md#no-subject", saidBy: "sentence.npPackage.D#what-is-acted" },
        { anchor: "proper-names.md#multipart-names", says: "A plain `/b/` receiver may stand right after the family name (`zalon golowon balazun vezuyol.` = `zalon golowon vezuyol balazun.`); only a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word would complete the family name." },
      ],
      accept: [
        { text: "zazozon daral varal balazun.", teach: true },
        { text: "zazozon hadurom balazun varal.", teach: true },
        { text: "varal balazun.", teach: true },
        { text: "zalon golowon balazun vezuyol.", teach: true },
        "zalon golowon vezuyol balazun.",
      ],
      reject: [],
    },
    // The hosted `bl-` word right after its `/ɡ/`, `/h/` or `/th/` host (modifier-rules.ts); `classKeyOf` reads
    // `hUnitRule.B` as `slot:hosted`.
    {
      id: "sentence.hUnitRule.B",
      shape: "placement",
      summary: "hosted /b/ after /h/",
      placement: {
        scope: "word",
        positions: [
          { name: "host", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 },
          { name: "hosted", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "slot:hosted", classNote: "The hosted `/b/`: its host's landmark or content" },
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "The relation word is then the `bl-` word's **host**, and the `bl-` word completes the relation." },
        { anchor: "clause.md#extra-nouns", quote: "Put the relation word in `/ɡ/`, `/h/`, or `/th/`, then put the other noun right after it, with `l` after the `b`." },
      ],
      agentText: [
        { anchor: "clause.md#extra-nouns", says: "`bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = the second person or thing of a relation word (its host) in `/ɡ/`, `/h/` or `/th/`, right after the host: `hewem blazozon` = like Azozon; `/w/` goes before the host (`welazem hewem blazozon`)." },
      ],
      accept: [{ text: "zodozel vezuvel hewem blazozon.", teach: true }, { text: "welazem hewem blazozon", teach: true }, "zazozon thezem blozulul vowurol."],
      reject: [],
    },
    // A `bl-` word needs its host right before it (`enforceLocks`, enforce-word.ts). The rule stays the predicate: a
    // hooked join (`zexual blohahal`), a reach-seam word (`venumuthel blalazun`), a hook (`al blohahal`) and the
    // likeness `/w/` word (`wewem blohahal`) host one too, which one partner slot beside `/ɡ/` `/h/` `/th/` cannot name,
    // and the hosted list's later `bl-` items, closed by a `/b/` join, need a list scope no partner has (run-state R4, Fields). Its rejection `blNoHost` is open (the reservation rows below).
    // The `bl-` word may be a span (`hostedType`, mark-context.ts): it reads as the span does under any other letter,
    // a `@` one as the one with that name and an unmarked one as the foreign word (spans.md#pos).
    {
      id: "word.bl",
      shape: "partner",
      summary: "bl- hosted extra noun: completes the /ɡ/ /h/ or /th/ word right before it",
      slots: [{ roles: ["extraNoun"] }],
      partner: { side: "before", need: "required", adjacent: true, slot: { roles: ["adjective", "adverb", "stance"] } },
      predicate: "enforceLocks",
      reads: { class: "structure", classKey: "slot:hosted" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "A `bl-` word needs its host right before it." },
        { anchor: "clause.md#extra-nouns", quote: "Put the relation word in `/ɡ/`, `/h/`, or `/th/`, then put the other noun right after it, with `l` after the `b`." },
        { anchor: "spans.md#pos", quote: "Write `bl` before the bracket, as you write `bl-` on a word, and put the span right after its host." },
        { anchor: "spans.md#pos", quote: "With `@` it is the person or the work with that name, and with no mark it is the foreign word, used as a noun:" },
        { anchor: "spans-as-words.md#span-noun", quote: "Write `bl` before its bracket, since every item of that list takes `bl-`, and put it first, in the middle or last:" },
        { anchor: "fill-ask-jobs.md#how", quote: "`hewem` is a relation word, so its model is a `bl-` word and the blank is `blar`." },
        { anchor: "phonotactics.md#syllabic-l", quote: "A [hosted extra noun](/clause#extra-nouns), the `/b/` word that completes the relation word right before it, has `l` after its `b`." },
        { anchor: "generations.md#kin-generations", quote: "To say whose relative it is, put that person in a `bl-` word right after the number." },
        // Which roots name a relation is the lexicon's to say, one by one, so the parser takes a `bl-` word after any.
        { anchor: "clause.md#role-letters", quote: "Nothing in the spelling of a root says whether it names a relation, so a `bl-` word can follow an ordinary word such as `hadurom`, but the sentence seldom says what you mean." },
      ],
      agentText: [
        { anchor: "clause.md#role-letters", says: "A root's spelling does not say whether it names a relation, so `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after an ordinary `/ɡ/`, `/h/` or `/th/` word is a sentence with another meaning: `zalazun hadurom blazozon varal.` ties Azozon to the haste and names nobody who is paid.", name: "ordinary-word-hosts" },
        { anchor: "clause.md#extra-nouns", saidBy: "sentence.hUnitRule.B" },
        { anchor: "fill-ask-jobs.md#how", says: "`hewem` is a relation word, so its model is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word and the blank is `blar`; a hook's landmark is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word too, so its blank is also `blar`; `bar` after `hewem` asks for the recipient." },
        { anchor: "spans.md#pos", says: "`bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} + span = an extra noun that completes the host right before it, as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word does; the span reads as under any other letter: `bl@` + name after `gorel` = is the one with that name, `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} + a foreign word after `hewem` = like that thing (the foreign word as a noun)." },
        { anchor: "phonotactics.md#syllabic-l", says: "a hosted extra noun writes `l`{data-form=form.wordMark.hosted} after its `b`{data-form=form.roleLetter.extraNoun}." },
        { anchor: "spans-as-words.md#span-noun", says: "As a noun, a span with `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = any item (first, middle or last) of a hosted list after a relation word or of a hook's landmark list: <code>zazozon hewem blodozel bl@&lt;Ann&gt; bal vezuvel.</code> = Azozon sleeps like the dog and Ann; a plain `b`{data-form=form.roleLetter.extraNoun} span there is an error, as a plain `/b/` noun is." },
        { anchor: "generations.md#kin-generations", says: "Whose relative → that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the number: `zalazun growamol blazozon vowurol.`; `zeyelx growubal blalazun vehohel.` parents / `zeyelx growabal blalazun vehohel.` children." },
      ],
      noTeaching: {
        "phonotactics.md#syllabic-l": "The section shows the `bl-` spelling on lone words (`blazozon`, `blragel`), never with the host a `bl-` word needs; clause.md#extra-nouns shows it in a sentence.",
      },
      accept: [
        { text: "zodozel vezuvel hewem blazozon.", teach: true },
        "zodozel gelazem blazozon vowurol.",
        "zazozon thezem blozulul vowurol.",
        "zazozon hewem blodozel blogozel bal vezuvel.",
        // A span as the `bl-` word's body; the `hewem` one is a short reply, so it has a sentence before it.
        "zanaxageran gorel bl<loans>.",
        "zazozon vowurol. zanaxageran hewem bl<loans>.",
        "zazozon gorel bl@<Sam>.",
        "zazozon gorel bl@<Sam Smith>.",
        "zexual bl@<Sam> vezuvel.",
        { text: "zagayul gorel bl@<Sam>.", teach: true },
        // A span as any item of a hosted list or a hook's landmark list, as a `bl-` noun is.
        { text: "zazozon hewem blodozel bl@<Ann> bal vezuvel.", teach: true },
        "zazozon hewem bl@<Ann> blodozel bal vezuvel.",
        "zazozon hewem blodozel bl@<Ann> blahelan bal vezuvel.",
        "zazozon vowurol el bl@<Sam> bl@<Ann> bal.",
        "zazozon vowurol el blohahal bl@<Ann> bal.",
        { text: "yel hewem blar zazozon vowurol.", teach: true },
        { text: "zalazun growamol blazozon vowurol.", teach: true },
        // After a word that names no relation: a sentence, whose `bl-` word names no one paid and no one the anger is at.
        { text: "zalazun hadurom blazozon varal.", teach: true },
        "zodozel gonumul blazozon vowurol.",
      ],
      reject: [],
      differ: [["yel hewem bar zazozon zalazun zal vowurol.", "yel hewem blar zazozon zalazun zal vowurol."], ["zalazun hadurom blazozon varal.", "zalazun hadurom bazozon varal."]],
    },
    // `hewem` *like*, the `/h/` form of the likeness overlay (`lexicon-overlays.csv`, kind `likeness`).
    {
      id: "overlay.like.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.likeness", root: "like" }],
      hosted: ["model"],
      reads: {
        class: "detail:likeness",
        classKey: "overlay:likeness:adverb",
        classNote: "With no `bl-` word in a clause whose subject is an `a` join, the model is the other members (`zazozon zalazun zal hewem vowurol.`): the detail stays the claim's and carries `values.role` `distribute`, each member to each other member, as a SHARED `/ɡ/` relation word after the join does",
      },
      // The realizer writes `h-like` and its landmark right before the verb (`likenessDetail`, src/realize/details-likeness.ts).
      prefer: { preferSlot: "detailsBefore", realize: "likenessDetail" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "`hewem` is an adverb here, so *like Azozon* describes how the dog sleeps." },
        { anchor: "clause.md#extra-nouns", quote: "Like any adverb, the pair may go anywhere in the sentence, and the usual place is right before the verb:" },
        { anchor: "clause.md#extra-nouns", quote: "With the pair after the verb, `zodozel vezuvel hewem blazozon.` says the same." },
        { anchor: "clause.md#extra-nouns", quote: "Some words name a relation that needs a second person or thing (*like …*: like whom?)." },
        // The reader's `eachOtherRelations` (read-units.ts): the word may sit anywhere in the clause.
        { anchor: "relations.md#likeness", quote: "When the subject is a joined list or a plural and no `bl-` word follows, the model is the other members: each one resembles the others." },
        { anchor: "fill-ask-jobs.md#how", quote: "For manner (*in what way?*), that word is [`hewem`](relations.md) *like* and the blank is `blar`, so the question asks *like what?*" },
      ],
      agentText: [
        { anchor: "clause.md#extra-nouns", says: "`/h/` host → the relation describes the action; anywhere an adverb may sit, usually right before the verb (`zodozel hewem blazozon vezuvel.` = `zodozel vezuvel hewem blazozon.` = a dog sleeps like Azozon)." },
        { anchor: "fill-ask-jobs.md#how", says: "Manner (*in what way?*) = `hewem` *like* + `blar`, so *like what?* (`yel hewem blar zazozon vowurol.`)." },
        { anchor: "relations.md#likeness", says: "*like* a model = relation word `hewem` + the model in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it (hosted pair); the event or thing is real, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word only names what it is compared to (`zazozon hewem bladozal vowurol.` = Azozon walks like a duck).", name: "like-model-relation" },
        { anchor: "relations.md#likeness", says: "Optional `/w/` word right before `hewem` grades the likeness (`zazozon welazem hewem bladozal vowurol.`).", name: "optional-word-right" },
        { anchor: "relations.md#likeness", says: "Model an event → `hewem` + `blarl`, pair last, then the model event as the next sentence; the model event is not claimed.", name: "model-event-pair" },
      ],
      accept: [{ text: "zodozel hewem blazozon vezuvel.", teach: true }, "zodozel vezuvel hewem blazozon.", { text: "welazem hewem blazozon", teach: true }, { text: "zazozon hewem bladozal vowurol.", teach: true }, { text: "zazozon zalazun zal hewem vowurol.", teach: true }, { text: "yel hewem blar zazozon vowurol.", teach: true }, { text: "zazozon vowurol hewem blarl zadozal vazuvol.", teach: true }],
      reject: [],
      // the pair says the same before the verb and after it; the realizer writes it before, as the page does
      same: [
        ["zodozel hewem blazozon vezuvel.", "zodozel vezuvel hewem blazozon."],
        ["zazozon zalazun zal hewem vowurol.", "zazozon zalazun zal vowurol hewem."],
      ],
      differ: [["zazozon zalazun zal hewem vowurol.", "zazozon zalazun zal hewem bladozal vowurol."]],
    },

    // ---- reservations: `bl-` with no host, a plain `/b/` in a hosted list, lean `l` ----
    {
      // A `bl-` word after `/z/`, `/d/`, `/v/` or `/w/` (the hand entry's `zazozon varal blazozon.` is one, after `/v/`).
      // Not a partner row yet: a hooked join or a reach-seam word on those letters hosts one, and so does the likeness
      // `/w/` word (`wewem blohahal`, a D-22 exception) (run-state R4, Fields).
      id: "reserved.blAfterRole",
      shape: "word",
      rejection: "blNoHost",
      slots: [{ roles: ["extraNoun"] }],
      predicate: "enforceLocks",
      status: "closed",
      decision: "D-22",
      advice: "Put the relation word in `/ɡ/`, `/h/` or `/th/` right before it (`hewem blazozon`), or write the recipient as a plain `/b/` (`balazun`).",
      message: "a bl- word completes the /ɡ/ /h/ or /th/ word right before it, so it needs one there (`hewem blazozon`, and for a relative `zeyel growubal blazozon`); a recipient is a plain /b/ (`balazun`)",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "A `bl-` word needs its host right before it." },
        { anchor: "clause.md#beginner-fix-it", quote: "After the verb there is no host, so the one paid takes plain `/b/`." },
        { anchor: "clause.md#role-letters", quote: "A noun never hosts." },
        { anchor: "generations.md#kin-nouns", quote: "A noun never takes a `bl-` word of its own, and a kin number on `/z/` is a noun." },
        { anchor: "clause.md#role-letters", quote: "A plain verb relates its own nouns, so it names no relation for a `bl-` word to complete: after a verb, the one paid is a plain `/b/`." },
      ],
      agentText: [
        { anchor: "clause.md#extra-nouns", saidBy: "sentence.npPackage.B#word-not-right" },
        { anchor: "generations.md#kin-nouns", saidBy: "number.kin#whose-noun-first (src/grammar/numbers/generations.ts)" },
        { anchor: "clause.md#role-letters", says: "Nouns: `/z/` subject, `/d/` direct object, `/b/` extra noun (plain = receiver; `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = partner of the relation word before it).", name: "nouns-subject-direct" },
        { anchor: "clause.md#role-letters", says: "Hosting rule: a word hosts `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} iff it names a relation of its own and is not a noun: a relation word on `/ɡ/`, `/h/` or `/th/` hosts (`hewem blazozon`); a noun never does; a plain verb relates its own nouns, so it hosts none (after a verb the one paid is a plain `/b/`).", name: "hosting-rule-word" },
      ],
      accept: [],
      reject: ["zazozon varal blazozon.", "zodozel blazozon vowurol.", "zrowubal blazozon vowurol.", "zodozel dogozel blazozon vayebel.", "zodozel vowurol blazozon.", "zodozel welazem blazozon vowurol."],
    },
    {
      // A `bl-` word with no word before it, or after a plain `/b/`: none of the roles D-22 closes.
      id: "reserved.blNoHost",
      shape: "word",
      rejection: "blNoHost",
      slots: [{ roles: ["extraNoun"] }],
      predicate: "enforceLocks",
      status: "open",
      note: "It completes the word before it, and that word names no relation.",
      advice: "The recipient is a plain `/b/` (`balazun`).",
      cite: [{ anchor: "clause.md#extra-nouns", quote: "A `bl-` word needs its host right before it." }, { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "**Compare with:** on `/b/`, a second-letter `l` is a different job, not a different order. [`bl-`](clause.md#extra-nouns) marks the second person or thing of a relation word and goes right after that word." }, { anchor: "scope-islands.md#scope-islands", quote: "A host (`/ɡ/`, `/h/`, `/th/`) and its `bl-` word are both inside the island or both outside." }],
      agentText: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "On `/b/`, `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} is a different job, not a different order." },
        { anchor: "scope-islands.md#scope-islands", says: "A host (`/ɡ/`, `/h/`, `/th/`) and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word are both inside or both outside; a plain `/b/` recipient may sit on either side of an edge, and can share an island with an adverb (`zazozon { hogugem balazun } vezuyol.` = Azozon talks, possibly to Alazun); the binder may also follow the recipient (`{ balazun hogugem }`, same meaning)." },
      ],
      // the host and its `bl-` word both inside a scope island (scope-islands.md#scope-islands)
      accept: ["zazozon { hogugem zodozel gelazem blazozon } vowurol."],
      reject: [
        "blazozon zodozel vowurol.",
        "zazozon daral varal balazun blodozel.",
        "blazozon.",
        "zazozon el blohahal blezahol bal blal.",
        // its host inside a scope island and the `bl-` word outside it (scope-islands.md#scope-islands)
        "zazozon { hogugem zodozel gelazem } blazozon vowurol.",
      ],
    },
    {
      id: "blListItem",
      shape: "word",
      rejection: "blListItem",
      slots: [{ roles: ["extraNoun"], notBl: true }],
      predicate: "enforceLocks",
      status: "open",
      note: "Every item of the hosted slot takes `bl-`.",
      advice: "Write each item with `bl-` (`hewem blodozel blogozel bal`).",
      message: "in a hosted list every /b/ item takes bl- (`hewem blodozel blogozel bal`); the join word needs none",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "Put the relation word in `/ɡ/`, `/h/`, or `/th/`, then put the other noun right after it, with `l` after the `b`." },
        { anchor: "locative-relations.md#locative-relations", quote: "A join (`bal`) or a [plural](/plurality) fills that landmark whole: each item takes `bl-`, the join word needs none (`bl-` on it is also correct), and the landmarks do not each need their own relation word." },
        { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b` there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list." },
      ],
      agentText: [
        { anchor: "spans-as-words.md#span-noun", saidBy: "word.bl" },
      ],
      accept: ["zalazun vehohel hedam bledavol blezahol blal.", "zalazun vehohel hedam bledavolx."],
      reject: [
        "hewem blodozel bogozel bal",
        "zazozon hewem blodozel bogozel bal vowurol.",
        "zazozon hewem blodozel bogozel bal vezuvel.",
        // A plain span in a hosted or landmark list, as a plain noun there is.
        "zazozon hewem bl@<Sam> b@<Ann> bal vezuvel.",
        "zazozon vowurol el bl@<Sam> b@<Ann> bal.",
      ],
    },
    {
      // Lean `l` on any role letter but `/ɡ/` and `/b/`: the word grammar has no word for it.
      id: "reserved.leanL",
      shape: "word",
      slots: [{ roles: ["subject", "object", "verb", "adverb", "stance", "nextDescriber"] }],
      noWord: true,
      // The role letter, lean `l`, then the rest of the word.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", notJobs: ["extraNoun", "adjective", "joiner", "act"] },
          { name: "lean", set: "form.letter", jobs: ["lateral"] },
          { name: "rest", rest: true },
        ],
      },
      status: "open",
      note: "No job: a noun modifying a noun is mid-word `x`, an event root on `/ɡ/` or in `gl-` is already an act in progress, `/h/` and `/th/` already go anywhere, and `/w/` already sits before its host.",
      advice: "Join a noun to a noun with mid-word `x`, and write `/h/`, `/th/` and `/w/` words plain.",
      cite: [{ anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }],
      agentText: [
        { anchor: "clause.md#role-letters", says: "The `l`{data-form=form.wordMark.hosted} in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = bound by position; `/z/` `/d/` `/v/` `/h/` `/th/` `/w/` never take it." },
      ],
      accept: [],
      reject: [
        "zlodozel vowurol.",
        "zodozel dlogozel vayebel.",
        "zodozel vlowurol.",
        "zodozel hlodurom vowurol.",
        "thlevemem zodozel vowurol.",
        "zodozel wlelazem gonumul vowurol.",
      ],
    },
    {
      // A root with no abstract sense has no word on an ending that names one: `-m` misses the lexicon (UnknownWordError,
      // so the shape is laid over that miss only), and `-rm`, which resumes the abstract sense, raises the rejection
      // (`lacksPinnedAbstract`, classify.ts). No slot field says whether the lexicon lists an abstract. A reject of a root whose
      // third consonant is `l` or `m` also has the letters of `reserved.hookCompound.threeLetterRoot`, so `zovemem` is tried
      // in word-shape-rows.test.ts.
      id: "noAbstractSense",
      shape: "word",
      rejection: "noAbstractSense",
      slotsList: "rejected",
      slots: [{ family: ["content"], endings: ["abstract"] }, { family: ["content"], pinned: true }],
      status: "allowed",
      message: "this root has no published abstract sense, so nothing ends in -m on it and -rm has no sense to resume; write the concrete sense, `-l` (`zovemel`), or `-r` or `-rl` to resume it (`zovemer`)",
      cite: [
        { anchor: "word-endings.md#abstract-m", quote: "A root with no published abstract has no `-m` word at all." },
      ],
      agentText: [
        { anchor: "word-endings.md#abstract-m", saidBy: "word.ending.abstract#root-with-no (src/grammar/endings.ts)" },
      ],
      wordShape: {
        parts: [
          { optional: { name: "PoS", set: "form.roleLetter" } },
          { name: "ROOT", root: true },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["abstract", "standInOpen"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      wordShapeMiss: true,
      accept: [{ text: "azozom", teach: true }, "zovemel vowurol. zovemerl vowurol.", "zodozem vowurol. zodozerm vowurol."],
      reject: ["zovemerm vowurol.", "zodebum vowurol.", "zazozon dodeburm vayebel."],
    },
  ],
  prose: {
    judged: ["clause.md", "no-subject.md"],
    noise: [
      { anchor: "clause.md#stance-th", quote: "A **stance** word describes how you, the speaker, stand toward the whole claim: how sure you are, how you know it, why it holds, or whether it's only imagined.", why: "*only* is part of the content (imagined); the sentence says what a stance word means, no form is ruled out" },
      { anchor: "clause.md#stance-th", quote: "With no stance word, the sentence states that claim as so: a dog walks, with no doubt or other stance on it.", why: "the meaning of a plain claim (solver row 1), not a parse rule" },
      { anchor: "clause.md#which-covers-which", quote: "A stance word is about the whole claim, and so are a few other words you'll meet later, such as *always* and *I plan*.", why: "*always* is a word the sentence names, not an absolute" },
      { anchor: "clause.md#which-covers-which", quote: "- **none**: takes no part in the order, as an ordinary adverb, a name, or an operand word such as `welazem`.", why: "defines the Order trait's *none* value (a glossary line); it restates the adverb and name sentences above and rules out no form" },
    ],
    pending: [],
  },
  claimedPages: ["clause.md", "no-subject.md"],
  claims: [
    { cite: { anchor: "clause.md#who-acts-and-the-action", quote: "The letter goes in front of the citation, and the two are written as one word: `odozel` with `z` in front becomes `zodozel`, and `owurol` takes `v` the same way." }, works: "… vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "clause.md#who-acts-and-the-action", quote: "The letter goes in front of the citation, and the two are written as one word: `odozel` with `z` in front becomes `zodozel`, and `owurol` takes `v` the same way." }, works: "zodozel ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "After `gonumul`, `welazem` would stand right before the verb `vowurol`, and a verb takes no `/w/` word, so that sentence isn't well formed." }, refused: "zodozel gonumul … vowurol.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "joinDetail", "wJoinRelation", "unpickedHost"] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "After `gonumul`, `welazem` would stand right before the verb `vowurol`, and a verb takes no `/w/` word, so that sentence isn't well formed." }, refused: "zodozel gonumul welazem ….", by: "wNoHost", fill: [{ group: "verb" }] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." }, refused: "… zodozel vowurol.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "joinDetail", "wJoinRelation", "unpickedHost"] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." }, refused: "welazem … vowurol.", by: "wNoHost", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." }, refused: "zazozon welazem … vayebel.", by: "wNoHost", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." }, refused: "zazozon varal welazem ….", by: "wNoHost", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." }, works: "zodozel … vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." }, given: "zazozon … vowurol.", follows: "zazozon ….", fill: [{ group: "adjective", as: "adjective" }], unanswered: [{ endings: ["named"], plural: true, why: "it does not yet read a plural name beside a verb as said of the noun" }] },
    { cite: { anchor: "clause.md#which-covers-which", quote: "A name doesn't bring anyone new in, so it takes no part: `zazozon thevemem vowurol.` and `thevemem zazozon vowurol.` say the same." }, given: "… thevemem vowurol.", notFollows: "… vuzuvem.", answer: "unknown", yesFrom: "… vuzuvem.", fill: [{ group: "name", as: "subject" }, { roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "clause.md#which-covers-which", quote: "A name doesn't bring anyone new in, so it takes no part: `zazozon thevemem vowurol.` and `thevemem zazozon vowurol.` say the same." }, given: "thevemem … vowurol.", notFollows: "… vuzuvem.", answer: "unknown", yesFrom: "… vuzuvem.", fill: [{ group: "name", as: "subject" }, { roles: ["subject"], root: "azozo", endings: ["named"], plural: false }] },
    { cite: { anchor: "clause.md#which-covers-which", quote: "A name doesn't bring anyone new in, so it takes no part: `zazozon thevemem vowurol.` and `thevemem zazozon vowurol.` say the same." }, untestable: "That the two orders say the same: the solver has no reading of a doubt to compare yet." },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, refused: "zazozon hewem … varal.", by: "missingLandmark", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, given: "zazozon hewem blahelan … varal.", follows: "zazozon varal ….", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "… balazun varal.", fill: [{ group: "word", as: "subject" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon … balazun varal.", fill: [{ group: "word", as: "object" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon varal … balazun bal.", fill: [{ group: "word", as: "extraNoun" }], leftOut: ["numberResumeUnbound", "tagUnbound", "leftFence", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon hewem … balazun varal.", fill: [{ group: "word", as: "hosted" }], leftOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "blNoHost", "standInHost", "topicUnbound", "shortReplyNoSentence", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon … balazun.", fill: [{ group: "word", as: "verb" }], leftOut: ["numberResumeUnbound", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon … balazun varal.", fill: [{ group: "word", as: "adjective" }], leftOut: ["numberResumeUnbound", "asOfIntroduceBound", "asOfResumeUnbound", "unpickedStandIn", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon … balazun varal.", fill: [{ group: "word", as: "adverb" }], leftOut: ["numberResumeUnbound", "bareRestrictor", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon … balazun varal.", fill: [{ group: "word", as: "stance" }], leftOut: ["numberResumeUnbound", "stackedJoinResume", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon balazun … hadurom varal.", fill: [{ group: "word", as: "nextDescriber" }], leftOut: ["degreeNumber", "bareRestrictor", "wJoinRelation", "degreePlaceShape", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "… balazun zazozon varal.", fill: [{ group: "word", as: "act" }], leftOut: ["numberResumeUnbound", "linkerNoSentence", "turnSeriesCall"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon vowurol. … balazun zalazun varal.", fill: [{ group: "word", as: "joiner" }], leftOut: ["numberResumeUnbound", "clauseJoinSeries", "choiceJoinOpens", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon varal balazun … blohahal.", fill: [{ group: "hook" }], leftOut: ["hookResumeNoun"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, given: "zazozon … balazun varal.", notFollows: "zazozon … blalazun varal.", answer: "unknown", yesFrom: "zazozon … blalazun varal.", fill: [{ group: "relationRoot", as: "adverb" }, { group: "ofRelation", as: "adverb" }], leftOut: ["missingLandmark"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, untestable: "That it is no partner of a host under `/ɡ/` or `/th/`: the solver does not yet read a relation word under `/ɡ/` beside a verb, and no question asks whose a stance is." },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon … balazun varal.", fill: [{ group: "adjective", as: "beforeNoun" }] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon balazun … dalazun varal.", fill: [{ group: "adjective", as: "beforeNoun" }] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "balazun … varal.", fill: [{ group: "word", as: "subject" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon balazun … varal.", fill: [{ group: "word", as: "object" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon varal balazun … bal.", fill: [{ group: "word", as: "extraNoun" }], leftOut: ["numberResumeUnbound", "tagUnbound", "tagPlural", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon balazun ….", fill: [{ group: "word", as: "verb" }], leftOut: ["numberResumeUnbound", "resumeSenseName"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon balazun … varal.", fill: [{ group: "word", as: "adjective" }], leftOut: ["numberResumeUnbound", "asOfIntroduceBound", "asOfResumeUnbound", "unpickedStandIn", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon balazun … varal.", fill: [{ group: "word", as: "adverb" }], leftOut: ["numberResumeUnbound", "bareRestrictor", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word, but not between a host and its `bl-` word." }, works: "zazozon balazun … varal.", fill: [{ group: "word", as: "stance" }], leftOut: ["numberResumeUnbound", "stackedJoinResume", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }, refused: "zl… vowurol.", by: "noWord", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }, refused: "zazozon dl… vayebel.", by: "noWord", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }, refused: "zazozon vl….", by: "noWord", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }, refused: "zazozon vowurol hl….", by: "noWord", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }, refused: "zazozon thl… vowurol.", by: "noWord", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }, refused: "zazozon wl… gelazem vowurol.", by: "noWord", fill: [{ group: "word", as: "bare" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "… zodozel vowurol.", by: "predicateBeforeNoun", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "gonumul … vowurol.", by: "predicateBeforeNoun", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "vowurol … zodozel.", by: "predicateBeforeNoun", fill: [{ group: "adjective", as: "adjective" }], pending: "the parser takes a plain `/ɡ/` word right after the verb when a noun follows it, and reads it as said of the subject" },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "… zodozel vowurol.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "joinDetail", "wJoinRelation", "unpickedHost"] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "zodozel … vowurol.", by: "wNoHost", fill: [{ group: "wWord" }], leftOut: ["degreeNumber", "joinDetail", "wJoinRelation", "unpickedHost"] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "… zodozel vowurol.", by: "blNoHost", fill: [{ group: "landmark" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "zodozel … vowurol.", by: "blNoHost", fill: [{ group: "landmark" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "welazem … vowurol.", by: "wNoHost", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "zodozel welazem ….", by: "wNoHost", fill: [{ group: "verb" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, refused: "zazozon hewem varal ….", by: "blNoHost", fill: [{ group: "landmark" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." }, untestable: "That it is one rule behind all three: no tool asks why a sentence fails." },
    { cite: { anchor: "clause.md#role-letters", quote: "A plain verb relates its own nouns, so it names no relation for a `bl-` word to complete: after a verb, the one paid is a plain `/b/`." }, refused: "zazozon varal ….", by: "blNoHost", fill: [{ group: "landmark" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "A plain verb relates its own nouns, so it names no relation for a `bl-` word to complete: after a verb, the one paid is a plain `/b/`." }, refused: "zazozon … blazozon.", by: "blNoHost", fill: [{ group: "verb", only: [{ said: "A plain verb", family: ["content"] }] }] },
    { cite: { anchor: "clause.md#role-letters", quote: "A plain verb relates its own nouns, so it names no relation for a `bl-` word to complete: after a verb, the one paid is a plain `/b/`." }, refused: "zazozon … blazozon.", by: "blNoHost", fill: [{ group: "verb", only: [{ said: "A plain verb", stanceVowel: 0 }] }] },
    { cite: { anchor: "clause.md#role-letters", quote: "A plain verb relates its own nouns, so it names no relation for a `bl-` word to complete: after a verb, the one paid is a plain `/b/`." }, works: "zazozon varal ….", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "clause.md#role-letters", quote: "A plain verb relates its own nouns, so it names no relation for a `bl-` word to complete: after a verb, the one paid is a plain `/b/`." }, works: "zazozon … balazun.", fill: [{ group: "verb" }] },
    { cite: { anchor: "clause.md#beginner-fix-it", quote: "After the verb there is no host, so the one paid takes plain `/b/`." }, refused: "zahelan gonumul varal ….", by: "blNoHost", fill: [{ group: "landmark" }] },
    { cite: { anchor: "clause.md#beginner-fix-it", quote: "After the verb there is no host, so the one paid takes plain `/b/`." }, works: "zahelan gonumul varal ….", fill: [{ group: "noun", as: "extraNoun" }] },
    { cite: { anchor: "no-subject.md#no-subject", quote: "A plain `/b/` word, the one who receives what the verb passes on, keeps its letter in the same way." }, given: "zazozon varal ….", follows: "varal ….", fill: [{ group: "noun", as: "extraNoun" }] },
  ],
  summaries: {
    texts: [
      { anchor: "clause.md#which-covers-which", says: "Table: words with their own rule (speech-act word first in its turn; *because* / *if* clause last, said first and pointed back to in order to cover; whose-view word covers the whole clause; a *should* word is part of what a question asks, but only a comment in a command; join word right after stance words works only on them).", name: "table-words-with", kind: "noise", about: "remark", why: "points to the table of words whose own rules their pages teach and back, as the section says; none is taught by this page" },
      { anchor: "clause.md#which-covers-which", says: "Then the seven traits, one line per value: Reach (word < operand, e.g. `welazem` on `gonumul` < span < clause, the stance word < onward, the first-mention noun < sentence < talk); Order (text, the rule above; covers, the whose-view word; free; none, adverbs, names, operand words); Layer (act, remark, ground, claim); Owner (speaker, view); Carry, who uses the word after the period whatever its reach (frame, your later statements until the statement word is written out, as with an evidence word; thread, pointer, address; a goodbye ends all, the written statement word ends only frame, a quote starts empty); Box (part, argument, speech); Doubling (nest, two stance words; free).", name: "then-seven-traits", kind: "noise", about: "remark", why: "a glossary of the trait values; each value's rule is stated and backed where a word has it, and the list rules out no form" },
      { anchor: "clause.md#which-covers-which", says: "Holders taught later are named in words.", name: "holders-taught-later", kind: "noise", about: "remark", why: "says how the section names words taught later (in English, not forms); it states no rule" },
      { anchor: "clause.md#role-letters", says: "the eight role letters so far, in three groups.", name: "eight-role-letters", kind: "noise", about: "remark", why: "introduces the table of role letters; it states no rule" },
    ],
    order: [
      { anchor: "clause.md#who-acts-and-the-action", order: ["sentence.unit.vpCoord", "token.content#word-role-letter", "token.content#name-keeps-its", "sentence.unit.unit#subject-verb-only", "sentence.unit.unit#period-ends-statement"] },
      { anchor: "clause.md#direct-object-d", order: ["sentence.npPackage.D", "sentence.unit.objectCoord#default-order-subject", "sentence.unit.objectCoord#letters-carry-roles", "sentence.unit.objectCoord#moving-words-keeps"] },
      { anchor: "clause.md#adjectives-ɡ", order: ["sentence.npPackage.adjectivePackage#adjective-property-of (src/grammar/clause/modifiers.ts)", "sentence.npPackage.adjectivePackage#position-picks-noun (src/grammar/clause/modifiers.ts)", "reader sentence.npPackage.adjectivePackage (src/grammar/clause/modifiers.ts)"] },
      { anchor: "clause.md#adjective-detail-w", order: ["sentence.adjectivePackage.W (src/grammar/clause/modifiers.ts)", "wNoHost (src/grammar/clause/modifiers.ts)"] },
      { anchor: "clause.md#adverbs-h", order: ["sentence.unit.adverbCoord#adverb-how-when (src/grammar/clause/modifiers.ts)", "sentence.unit.adverbCoord#several-may-sit (src/grammar/clause/modifiers.ts)", "sentence.hUnitRule.H (src/grammar/clause/modifiers.ts)", "sentence.hUnitRule.W (src/grammar/clause/modifiers.ts)"] },
      { anchor: "clause.md#stance-th", order: ["sentence.unit.adverbCoord (src/grammar/clause/modifiers.ts)", "sentence.unit.vpCoord", "sentence.hUnitRule.H (src/grammar/clause/modifiers.ts)", "reader sentence.unit.adverbCoord (src/grammar/clause/modifiers.ts)"] },
      { anchor: "clause.md#which-covers-which", order: ["reader sentence.unit.adverbCoord#stance-word-is (src/grammar/clause/modifiers.ts)", "sentence.unit.adverbCoord#with-two-such (src/grammar/clause/modifiers.ts)", "slot.newMember (src/grammar/joins/clauses.ts)", "sentence.unit.adverbCoord#name-brings-nobody (src/grammar/clause/modifiers.ts)", "sentence.unit.adverbCoord#with-one-such (src/grammar/clause/modifiers.ts)", "sentence.unit.adverbCoord#ordinary-adverbs-never (src/grammar/clause/modifiers.ts)", "noise#table-words-with", "noise#then-seven-traits", "noise#holders-taught-later"] },
      { anchor: "clause.md#extra-nouns", order: ["sentence.unit.extraNounCoord", "sentence.npPackage.B#plain-who-receives", "sentence.hUnitRule.B", "overlay.like.adverb", "sentence.npPackage.B#word-not-right"] },
      { anchor: "clause.md#role-letters", order: ["noise#eight-role-letters", "reserved.blAfterRole#nouns-subject-direct", "reader sentence.unit.vpCoord#action-verb", "wNoHost#describers-noun-right (src/grammar/clause/modifiers.ts)", "wNoHost#attach-column-head (src/grammar/clause/modifiers.ts)", "wNoHost#binder-with-no (src/grammar/clause/modifiers.ts)", "reserved.leanL", "reserved.blAfterRole#hosting-rule-word", "word.bl#ordinary-word-hosts"] },
      { anchor: "no-subject.md#no-subject", order: ["sentence.unit.unit", "sentence.npPackage.D#verb-and-its", "sentence.npPackage.D#near-miss-english", "sentence.npPackage.D#what-is-acted"] },
    ],
  },
} satisfies GrammarFile;
