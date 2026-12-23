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
        { anchor: "clause.md#who-acts-and-the-action", quote: "Subject + verb only → order Subject – Verb." },
        { anchor: "clause.md#who-acts-and-the-action", quote: "A period ends the statement, so `zodozel vowurol.` is a whole sentence." },
        { anchor: "no-subject.md#no-subject", quote: "no `/z/` word → the sentence says nothing about who acted (English passive: *is seen*); it fits whether or not the speaker knows who did it." },
        { anchor: "no-subject.md#no-subject", quote: "Ageben leaves out the `/z/` word, the subject. The verb and its object stay the same, and the sentence says nothing about who did it" },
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
      status: "allowed",
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "mark the **subject** (who acts) with `/z/` and the **verb** (the action) with `/v/`." }, { anchor: "clause.md#who-acts-and-the-action", quote: "verb (the action) = `/v/`" }, { anchor: "clause.md#stance-th", quote: "without it, `zodozel vowurol.` = a dog walks, stated as so with no stance on it." }, { anchor: "clause.md#stance-th", quote: "The claim is still `zodozel vowurol.`, *a dog walks*" }],
      accept: [{ text: "zodozel vowurol.", teach: true }, { text: "zazozon vowurol.", teach: true }],
      reject: [],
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
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "mark the **subject** (who acts) with `/z/` and the **verb** (the action) with `/v/`." }],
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
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "mark the **subject** (who acts) with `/z/` and the **verb** (the action) with `/v/`." }, { anchor: "clause.md#who-acts-and-the-action", quote: "subject (who acts) = `/z/`" }, { anchor: "predication.md#classification", quote: "The same root on `/z/` is the one who acts, in a sentence with a verb" }, { anchor: "predication.md#classification", quote: "on `/z/`, the kind word is the one who acts, and the sentence has a verb." }],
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
      cite: [{ anchor: "clause.md#who-acts-and-the-action", quote: "Each word keeps the ending of its citation." }, { anchor: "clause.md#who-acts-and-the-action", quote: "Word = role letter + root + ending, one word: citation `odozel` → `zodozel`; root and ending stay as cited." }, { anchor: "clause.md#who-acts-and-the-action", quote: "A name keeps its `-n`: `azozon` → `zazozon`." }],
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
        { anchor: "clause.md#direct-object-d", quote: "Default order Subject – Direct Object – Verb (`zodozel dogozel vayebel.`)." },
        { anchor: "clause.md#direct-object-d", quote: "The letters carry the roles: swapping `z` and `d` between two nouns swaps who does what (`zogozel dodozel vayebel.` = a cat sees a dog)." },
        { anchor: "clause.md#direct-object-d", quote: "Moving words keeps each role and adds no stress; keep the default order anyway." },
        { anchor: "speech-moves.md#act-word-order", quote: "the body can come in any order with the same meaning" },
        { anchor: "tone-marks.md#emphasis-and-clefts", quote: "word order carries no emphasis: the speech act sets the default order, and any other order means the same." },
        { anchor: "speech-moves.md#act-word-order", quote: "The first letter of each word already says its role, so the body can come in any order and who did what stays the same." },
        { anchor: "tone-marks.md#emphasis-and-clefts", quote: "The [speech act](/speech-moves#act-word-order) sets a default order, and a sentence in any other order means the same, so word order carries no emphasis." },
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
      cite: [{ anchor: "clause.md#direct-object-d", quote: "To say who or what the action is done to, add a **direct object**, marked with `/d/`." }, { anchor: "clause.md#direct-object-d", quote: "direct object (who/what is acted on) = `/d/`." }, { anchor: "no-subject.md#no-subject", quote: "The verb and its object stay the same: `zalazun dazozon vayebel.` (Alazun sees Azozon) → `dazozon vayebel.` (Azozon is seen)." }, { anchor: "no-subject.md#no-subject", quote: "Near miss: English makes the one acted on the subject; Ageben keeps their letter." }, { anchor: "no-subject.md#no-subject", quote: "What is acted on stays `/d/` (`zazozon vayebel.` = Azozon sees)" }, { anchor: "no-subject.md#no-subject", quote: "In Ageben, Azozon is still the one seen, so the name keeps its `/d/`." }],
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
      cite: [{ anchor: "clause.md#extra-nouns", quote: "Mark that **extra noun** with `/b/`, and the letter after the `b` says which of the two it is." }, { anchor: "clause.md#extra-nouns", quote: "extra noun beyond subject and object = `/b/`; the letter after `b` sets its job." }, { anchor: "clause.md#extra-nouns", quote: "usually right after the verb (S – D – V – B)" }, { anchor: "speech-moves.md#act-word-order", quote: "`/b/` (who receives) stays right after the verb wherever the verb goes: `yol varal bazozon.`." }, { anchor: "speech-moves.md#act-word-order", quote: "The person who receives (`/b/`) stays right after the verb, wherever the verb goes" }],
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
        { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is whoever receives what the verb passes on" },
        { anchor: "clause.md#extra-nouns", quote: "A plain `/b/` word is never a host's partner, so the receiver can stand next to any word." },
        { anchor: "clause.md#extra-nouns", quote: "Plain `b` = who receives what the verb passes on (who is paid, who is told); the thing given or said stays `/d/` (`zazozon daral varal balazun.` = Azozon pays Alazun money); at most one receiver per verb, usually right after the verb (S – D – V – B)." },
        { anchor: "clause.md#extra-nouns", quote: "plain `b` may stand next to any word (`hadurom balazun` = still the one paid)." },
        { anchor: "no-subject.md#no-subject", quote: "the one paid stays plain `/b/` (`varal balazun.` = Alazun is paid)." },
        { anchor: "proper-names.md#multipart-names", quote: "A plain `/b/` receiver may stand right after the family name (`zalon golowon balazun vezuyol.` = `zalon golowon vezuyol balazun.`)" },
        { anchor: "no-subject.md#no-subject", quote: "A plain `/b/` word, the one who receives what the verb passes on, keeps its letter in the same way." },
        { anchor: "proper-names.md#multipart-names", quote: "The person who receives is a plain `/b/` word, so it may stand right after the family name and still belongs to the verb" },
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
        { anchor: "clause.md#extra-nouns", quote: "`/w/` goes before the host (`welazem hewem blazozon`)." },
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
        { anchor: "clause.md#extra-nouns", quote: "`bl` = the second person or thing of a relation word (its host) in `/ɡ/`, `/h/` or `/th/`, right after the host: `hewem blazozon` = like Azozon" },
        { anchor: "fill-ask-jobs.md#how", quote: "`hewem` is a relation word, so its model is a `bl-` word and the blank is `blar`; a hook's landmark is a `bl-` word too, so its blank is also `blar`; `bar` after `hewem` asks for the recipient." },
        { anchor: "spans.md#pos", quote: "`bl` + span = an extra noun that completes the host right before it, as a `bl-` word does" },
        { anchor: "phonotactics.md#syllabic-l", quote: "a hosted extra noun writes `l` after its `b`." },
        { anchor: "spans-as-words.md#span-noun", quote: "As a noun, a span with `bl` = any item (first, middle or last) of a hosted list after a relation word or of a hook's landmark list" },
        { anchor: "generations.md#kin-generations", quote: "Whose family → that person in a `bl-` word right after the number" },
        { anchor: "fill-ask-jobs.md#how", quote: "`hewem` is a relation word, so its model is a `bl-` word and the blank is `blar`." },
        { anchor: "phonotactics.md#syllabic-l", quote: "A [hosted extra noun](/clause#extra-nouns), the `/b/` word that completes the relation word right before it, has `l` after its `b`." },
        { anchor: "generations.md#kin-generations", quote: "To say whose family it is, put that person in a `bl-` word right after the number." },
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
      ],
      reject: [],
      differ: [["yel hewem bar zazozon vowurol.", "yel hewem blar zazozon vowurol."]],
    },
    // `hewem` *like*, the `/h/` form of the likeness overlay (`lexicon-overlays.csv`, kind `likeness`).
    {
      id: "overlay.like.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.likeness", root: "like" }],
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
        // The reader's `eachOtherRelations` (read.ts): the word may sit anywhere in the clause.
        { anchor: "relations.md#likeness", quote: "When the subject is a joined list and no `bl-` word follows, the model is the other members: each one resembles the others." },
        { anchor: "clause.md#extra-nouns", quote: "`/h/` host → the relation describes the action; anywhere an adverb may sit, usually right before the verb (`zodozel hewem blazozon vezuvel.` = `zodozel vezuvel hewem blazozon.` = a dog sleeps like Azozon)." },
        { anchor: "relations.md#likeness", quote: "*like* a model = relation word `hewem` + the model in a `bl-` word right after it (hosted pair); the event or thing is real, the `bl-` word only names what it is compared to (`zazozon hewem bladozal vowurol.` = Azozon walks like a duck)." },
        { anchor: "relations.md#likeness", quote: "Optional `/w/` word right before `hewem` grades the likeness (`zazozon welazem hewem bladozal vowurol.`)." },
        { anchor: "relations.md#likeness", quote: "Model an event → `hewem` + `blarl`, pair last, then the model event as the next sentence; the model event is not claimed." },
        { anchor: "fill-ask-jobs.md#how", quote: "Manner (*in what way?*) = `hewem` *like* + `blar`, so *like what?*" },
        { anchor: "fill-ask-jobs.md#how", quote: "For manner (*in what way?*), that word is [`hewem`](relations.md) *like* and the blank is `blar`, so the question asks *like what?*" },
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
      message: "a bl- word completes the /ɡ/ /h/ or /th/ word right before it, so it needs one there (`hewem blazozon`); a recipient is a plain /b/ (`balazun`)",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "A `bl-` word needs its host right before it." },
        { anchor: "clause.md#beginner-fix-it", quote: "After the verb there is no host, so the one paid takes plain `/b/`." },
        { anchor: "clause.md#role-letters", quote: "A noun never hosts." },
        { anchor: "clause.md#role-letters", quote: "A verb relates its own nouns, so it names no relation for a `bl-` word to complete: after a verb, the one paid is a plain `/b/`." },
        { anchor: "clause.md#extra-nouns", quote: "A `bl-` word not right after its host is not a sentence" },
        { anchor: "clause.md#role-letters", quote: "`bl` = partner of the relation word before it" },
        { anchor: "clause.md#role-letters", quote: "Hosting rule: a word hosts `bl-` iff it names a relation of its own and is not a noun: a relation word on `/ɡ/`, `/h/` or `/th/` hosts (`hewem blazozon`); a noun never does; a verb relates its own nouns, so it hosts none (after a verb the one paid is a plain `/b/`)." },
      ],
      accept: [],
      reject: ["zazozon varal blazozon.", "zodozel blazozon vowurol.", "zodozel dogozel blazozon vayebel.", "zodozel vowurol blazozon.", "zodozel welazem blazozon vowurol."],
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
      cite: [{ anchor: "clause.md#extra-nouns", quote: "A `bl-` word needs its host right before it." }, { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "On `/b/`, `bl-` is a different job, not a different order." }, { anchor: "scope-islands.md#scope-islands", quote: "A host (`/ɡ/`, `/h/`, `/th/`) and its `bl-` word are both inside or both outside" }, { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "[`bl-`](clause.md#extra-nouns) marks the second person or thing of a relation word and goes right after that word." }, { anchor: "scope-islands.md#scope-islands", quote: "A host (`/ɡ/`, `/h/`, `/th/`) and its `bl-` word are both inside the island or both outside." }],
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
      advice: "Write each item with `bl-` (`hazam blodahal blozedel bal`).",
      message: "in a hosted list every /b/ item takes bl- (`hazam blodahal blozedel bal`); the join word does not",
      cite: [
        { anchor: "clause.md#extra-nouns", quote: "Put the relation word in `/ɡ/`, `/h/`, or `/th/`, then put the other noun right after it, with `l` after the `b`." },
        { anchor: "locative-relations.md#locative-relations", quote: "each item takes `bl-`, the join word needs none" },
        { anchor: "spans-as-words.md#span-noun", quote: "A span with plain `b` there is an error, as a plain `/b/` noun is" },
        { anchor: "spans-as-words.md#span-noun", quote: "a plain `b` span there is an error, as a plain `/b/` noun is" },
      ],
      accept: [],
      reject: [
        "hazam blodahal bozedel bal",
        "zazozon hazam blodahal bozedel bal vowurol.",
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
      cite: [{ anchor: "clause.md#role-letters", quote: "`/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`." }, { anchor: "clause.md#role-letters", quote: "The `l` in `bl-` = bound by position; `/z/` `/d/` `/v/` `/h/` `/th/` `/w/` never take it." }],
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
  summaries: {
    judged: ["clause.md", "no-subject.md"],
    noise: [
      { anchor: "clause.md#adjectives-ɡ", quote: "Event root in `/ɡ/` → the noun is in the middle of the event (`gowurol` on a dog = a walking dog).", why: "what an event root means as an adjective; it rules out no form" },
      { anchor: "clause.md#stance-th", quote: "`/th/` = what is in a mind; with nothing else marked, the speaker's mind, now, as they speak.", why: "what a `/th/` word means and whose mind it is by default (the attitude family's solver row 54); it rules out no form" },
      { anchor: "clause.md#which-covers-which", quote: "a `/th/` stance word is about the whole claim, as are some words taught later (*always*, *I plan*).", why: "restates the stance section's whole-claim sentence, backed there; *always* and *I plan* point to later pages" },
      { anchor: "clause.md#which-covers-which", quote: "Table: words with their own rule (speech-act word first in its turn; *because* / *if* clause last, said first and pointed back to in order to cover; whose-view word covers the whole clause; join word right after stance words works only on them).", why: "points to the table of words whose own rules their pages teach and back, as the section says; none is taught by this page" },
      { anchor: "clause.md#which-covers-which", quote: "Then the seven traits, one line per value", why: "a glossary of the trait values; each value's rule is stated and backed where a word has it, and the list rules out no form" },
      { anchor: "clause.md#which-covers-which", quote: "Holders taught later are named in words.", why: "says how the section names words taught later (in English, not forms); it states no rule" },
      { anchor: "clause.md#role-letters", quote: "the eight role letters so far, in three groups.", why: "introduces the table of role letters; it states no rule" },
      { anchor: "clause.md#role-letters", quote: "Action: `/v/` verb.", why: "recaps the verb letter of `clause.md#who-acts-and-the-action`, backed there" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
