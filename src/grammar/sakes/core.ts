// The rows of sakes.md (the sakes family): the sake inventory, the met and unmet stances, the word shape, and the sake family row;
// what the engines do today (filled in P2 of grammar-tables-sakes-restrictors).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/sakes/core.ts",
  families: [
    {
      family: "sake",
      anchor: "sakes.md#word-shape",
      seat: "body",
      order: "text",
      traits: { reach: "clause", order: "text", layer: "remark", owner: "view", doubling: "free" },
      // `force × sake` is derived from this remark (`derive`, scope-profiles.ts: `escape:force`), not a pair exception.
      remark: { anchor: "for-a-sake.md#whose-stake", quote: "A sake word on the clause, with or without a `bl-` word, is your own remark on what the act serves" },
      textCites: [
        { cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["intention", "ability", "occasion"] },
        // A feeling word beside NOTIONAL: notional.md states the pair in each order.
        { cites: [{ anchor: "notional.md#follow-up-endings-notional", quote: "A [feeling word](how-you-feel.md#feeling-no-object) on the clause and NOTIONAL follow the usual rule for order: [the earlier word covers the later](/clause#which-covers-which)." }], with: ["notional"] },
      ],
      members: [
        { id: "feeling", traits: { owner: "speaker" }, feeling: true, escapes: ["carried"], anchor: "how-you-feel.md#feeling-word" },
        // #whose-stake teaches the sake word on the clause and on `/w/` as well as on `/ɡ/`: its badge shares the
        // family's traits with the `/ɡ/` form's.
        { id: "whose-stake", anchor: "for-a-sake.md#whose-stake" },
      ],
      // The six forms of `FRAME_KEY_TABLE` (scope.ts), each with its reach and anchor there.
      forms: [
        { key: "lexReading:sake", reach: "clause", anchor: "sakes.md#word-shape", inShortReply: "dropped", note: "Met, unmet, motive, prescription. On `/th/` it is about the whole claim (`for-a-sake.md#whose-stake`); on `/ɡ/` it nests under its noun. A `bl-` is whose stake (`party`). Feeling words read here too (`how-you-feel.md#feeling-word`); after one whose urge moves you relative to someone (`e`, `o`, `u`), the `bl-` is the urge's landmark (`hosted`, `reading:feelingLandmark`)" },
        { key: "lexReading:sake:g", reach: "noun", anchor: "for-a-sake.md#whose-stake" },
        { key: "xFamily:sake", reach: "clause", anchor: "sakes.md#word-shape", note: "The sake seam; read as `lexReading:sake`" },
        { key: "overlay:sake:th", reach: "clause", anchor: "sakes.md#word-shape", inShortReply: "dropped" },
        { key: "overlay:sake:w", reach: "adjective", anchor: "sakes.md#personal-possession", note: "adjective reach" },
        { key: "overlay:stimulus:g", reach: "noun", anchor: "sakes.md#personal-possession", note: "a sake about a noun you do not possess; nests under its noun" },
      ],
      boundaryColumn: "outerFrames",
      // A short reply keeps a frame unless its word is `/th/` (read-reply.ts `carries`).
      inShortReply: "carried",
      // No wrap and no composesWith: the solver's sake rows (`sakeRow`, `motiveRow`, translate-sake.ts) stay code.
    },
  ],
  constructions: [
    // ---- the sake word (`enforceWord`, enforce-word.ts, runs these three rows in this order) ----
    // The guard (a sake word with a letter) stays in `enforceWord`.
    {
      id: "sakeSlot",
      shape: "word",
      rejection: "sakeSlot",
      slots: [{ letters: ["g", "th", "w"] }],
      slotsList: "allowed",
      status: "allowed",
      message: "a sake form goes on /ɡ/, /th/, or /w/ only",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "The same word goes in two places." },
        { anchor: "sakes.md#personal-possession", quote: "Put the same met or unmet word you would use on `/ɡ/` on `/w/` immediately before `goyom`, as extra detail on it." },
      ],
      accept: ["zewal gawethal.", { text: "zazozon vezuyol thuwatham.", teach: true }, "zewal wawethal goyom.", { text: "zanal wuwatham goyom.", teach: true }],
      reject: ["zuwatham vezuyol.", "zazozon vezuyol duwatham.", "zazozon vezuyol buwatham.", "zazozon vuwatham.", "zazozon vezuyol huwatham.", "xuwatham zazozon vezuyol.", "yawetham zazozon vowurol.", "zazozon vezuyol blawethal."],
    },
    // A stance of two vowels after `th`. The slot holds on any x family; the site runs it on a sake word only.
    {
      id: "sakeStackedVowel",
      shape: "word",
      rejection: "sakeStackedVowel",
      slots: [{ stanceVowel: 2 }],
      slotsList: "rejected",
      status: "open",
      note: "A sake stance is one vowel, and two vowels after `th` have no reading as a stance.",
      advice: "Write one stance vowel after `th`: `a` for serves, `u` for detracts from.",
      message: "a sake stance is one vowel; stacked vowels after th are the emotion urge after the horizon letter",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "The stance is one vowel, so two vowels in a row after `th` make no sake word." },
        { anchor: "sakes.md#word-shape", quote: "Every sake word has the same four parts: a sake root, mid-word `th`, a stance vowel, and an ending." },
      ],
      accept: ["zazozon guwatham."],
      reject: ["zazozon guwathaol.", "zazozon vezuyol thuwathaom."],
    },
    // The page's list of endings is `-l`, `-m` or `-r`, so `-n` and the three `-r` + letter endings are out. A lateral
    // whose left root is a sake root (`zewal gawethawer.`) raises this id too, in code.
    {
      id: "sakeEnding",
      shape: "word",
      rejection: "sakeEnding",
      slots: [{ endings: ["n", "rl", "rm", "rn"] }],
      slotsList: "rejected",
      status: "allowed",
      message: "a sake word ends in -l / -m / -r (its stance's ending table), with or without an emotion tail",
      cite: { anchor: "sakes.md#word-shape", quote: "The ending is `-l`, `-m`, or `-r`, on the one scale of how long the effect lasts, and never `-n`." },
      accept: [{ text: "zazozon vezuyol thuwatham.", teach: true }, "zewal gawethal.", "zewal gawethar.", "zewal wawethal goyom."],
      reject: ["zazozon vezuyol thuwathan.", "zewal gawethan.", "zewal wawethan goyom.", "zazozon vezuyol thuwatharn.", "zazozon vezuyol thuwatharl.", "zazozon vezuyol thuwatharm.", "zewal gawetharl."],
    },
    // ---- the sake inventory and the sake reading ----
    {
      id: "word.xFamily.sake",
      shape: "word",
      summary: "sake word",
      reader: "A sake word `SAKE-STANCE-ending` (competence, relatedness, pleasure, purpose, …) says how something stands toward that payoff, for the speaker unless a holder, or a `b-` right after it, says whose (after a feeling whose urge moves you, that `b-` is instead what the urge is about). `met` = it serves it, `unmet` = it costs it, `motive` = done for that payoff, `ought` = advice that the act would serve it (`-unasked` not asked for, `-invited` asked for, `-tryout` worth a try); on `met` and `motive` the ending says how far the payoff reaches (`-lasting`, `-for-a-while` a stretch such as this week, `-immediate`); with `ought` the verb is what ought to happen, not what happens. On `g-` after a noun it is about that thing of mine; on `th-` it is about the whole event: `z-X | v-sing | th-pleasure-met-for-a-while` = X sings, and I enjoy it. With a capital tail (`-STAYING-FLEETING`, `-AIMED-LINGERING`) it is the speaker's feeling about it, said piece by piece: the sake part says what happened to the payoff, the urge says which way the feeling pulls (STAYING stay with it, AIMED act on someone, TOWARD turn to someone, GIVING do something for someone, RESISTING push back, AWAY get away, RELEASING let go, PLACATING keep the peace, HELD frozen or holding it in, UNPLACED no clear pull), and the last part how long the feeling lasts (SETTLED it has set in, LINGERING it stays a while, then passes, FLEETING a passing wave). An English emotion word may sum it up (`th-competence-met-for-a-while-TOWARD-LINGERING` = proud, and I want to show someone), but keep the pull it names. `[w-FEELING | g-stimulus]` after a noun = that feeling about the noun.",
      taughtAt: "sakes.md#met",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "sake" }],
      reads: { class: "frame:sake", family: "sake", classKey: "xFamily:sake", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "Every sake word has the same four parts: a sake root, mid-word `th`, a stance vowel, and an ending." },
        { anchor: "sakes.md#sake-inventory", quote: "Nine roots are the sakes you can name, and no other root takes the sake form." },
      ],
      noTeaching: {
        "sakes.md#sake-inventory": "Its sakes.md#sake-inventory cite lists the nine roots; the sake form is taught from sakes.md#met on, so the inventory can show no sake word.",
      },
      accept: [{ text: "zazozon vezuyol thuwatham.", teach: true }, "zewal gawethal.", "zewal wawethal goyom."],
      reject: [],
      // Another root takes no sake form: on `/ɡ/` it is a label reach word.
      differ: [["zewal gawethal.", "zewal gazotham."]],
    },
    {
      id: "word.reading.sake",
      shape: "word",
      summary: "sake reading",
      taughtAt: "sakes.md#met",
      // The same sake word on `/th/` (the event) and on `/ɡ/` (a noun you keep), by its lexicon reading: no overlay row
      // spells a sake word on `/ɡ/`.
      slots: [{ letters: ["g", "th"], reading: ["sake"] }],
      reads: { class: "frame:sake", family: "sake", classKey: "lexReading:sake", reach: "clause" },
      // The realizer writes it as MAY or a channel, after the roles and before the verb, in the order the words cover each
      // other (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late" },
      solve: {
        fn: "motiveRow",
        table: {
          row: 58,
          title: "A motive word on a clause, alone or under a holder",
          keys: "`lexReading:sake` on `/th/` (frame:sake), stance vowel `o`, `a` or `u`",
          anchors: "`for-a-sake.md#sake-preference`, `for-a-sake.md#whose-stake`, `holder.md#holder-plans-and-motives`",
          program: "Alone: row 1 and `holds(sake(T, Who, S, V, E)) :- on(Id).`, `T` the claim's term, the root, stance vowel and ending as row 48 writes them, `Who` the `bl-` party after the sake word, else the turn's speaker (`zazozon vezuyol thawethom.`: `sake(ezuyo(z(azozo)),sp(\"a\"),awe,\"o\",m)`). Under a holder's plain view, stated with a seam channel or carried: *Holders* row 1 and `holds(view(H, sake(T, Who, S, V, E))) :- on(Id).`, `Who` the party, else `H`, never `holds(T)`; the seam channel stays `via` data. Your attitude (row 54) or MIRATIVE (row 71) beside your own motive word goes to the notes, and `uom` and its stance beside it mark the claim as row 63 does (`zazozon vowurol uom thagom thudathum blalazun.`). Prescription (`the`), `hual` after the motive word, a sake word in a list or with details, MAY or a hinge beside it, MAY as the seam word, a say word, your own channel, a list claim, and a motive word with no claim (`thawethum blawan.`) stay left",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "sakes.md#word-shape", quote: "The same word goes in two places." },
        { anchor: "sakes.md#sake-inventory", quote: "The root means the sake in the English column only when it has mid-word `th` and a stance vowel after it (the vowel for *serves* or *detracts from*, taught below)." },
        { anchor: "sakes.md#personal-possession", quote: "A sake word on `/ɡ/` also says the noun is yours, with no separate word for *my*, which keeps thanks and costs short for the things you already call *my X*." },
      ],
      noTeaching: {
        "sakes.md#sake-inventory": "Its sakes.md#sake-inventory cite lists the nine roots; the sake form is taught from sakes.md#met on, so the inventory can show no sake word.",
      },
      accept: [{ text: "zazozon vezuyol thuwatham.", teach: true }, { text: "zuwen vudurol thunatham thodethar.", teach: true }, "zazozon thuwatham vezuyol.", "zazozon theguyom vowurol thudathum blalazun.", { text: "zanal guwatham.", teach: true }],
      reject: [],
      // Without the stance vowel the root keeps its everyday sense.
      differ: [["zazozon vezuyol thuwatham.", "zazozon vezuyol thuwam."]],
    },
    // ---- the stance vowel and the ending (`SAKE_FEATURE_CONSTRUCTIONS`): written one by one, since a set row would
    // also write the `e` and `o` stances (the stances file's) and `emotion` (how-you-feel.md) ----
    {
      id: "sake.stance.a",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met tha",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.a" }],
      solve: {
        fn: "sakeRow",
        table: {
          row: 48,
          title: "A sake word on a noun: how that belonging stands toward a sake, and whose stake it is",
          keys: "`lexReading:sake:g` (a sake word on `/ɡ/` as the only predicate)",
          anchors: "`sakes.md#met`, `for-a-sake.md#whose-stake`",
          program: "`holds(sake(Thing, Who, Sake, Stance, Ending)) :- on(Id).`, `Who` the `bl-` party after the sake word, else the turn's speaker; the root, stance vowel and ending kept as said, and no `isa` for the sake word (`zohahal guwatham.`: `sake(nm(Id, z), sp(\"a\"), uwa, a, m)`). A sake word in a list, beside a verb, a feeling word, or a sake word with any frame or detail of its own stays left",
        },
      },
      status: "allowed",
      cite: { anchor: "sakes.md#met", quote: "To say that a belonging of yours *serves* a sake (pays it off), write that thing as a noun, then a `/ɡ/` word: sake root, mid-word `th`, `a`, then an ending." },
      accept: [{ text: "zohahal guwatham.", teach: true }, "zazozon vezuyol thuwatham."],
      reject: [],
      differ: [["zanal guwatham.", "zanal guwathum."]],
    },
    {
      id: "sake.ending.a.m",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met time horizon -m",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.a.m" }],
      status: "allowed",
      cite: [
        { anchor: "sakes.md#met", quote: "The ending says the payoff's **time horizon**, which is whether the payoff lasts, covers a stretch, or arrives right away." },
        { anchor: "sakes.md#met", quote: "The most common is `-m`, *for a while*:" },
      ],
      accept: [{ text: "zohahal guwatham.", teach: true }, "zazozon vezuyol thuwatham."],
      reject: [],
      differ: [["zanal guwatham.", "zanal guwathal."]],
    },
    {
      id: "sake.ending.a.l",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met time horizon -l",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.a.l" }],
      status: "allowed",
      cite: { anchor: "sakes.md#time-horizon-endings-on-met", quote: "The pinned `-l` is the lasting end, the open `-m` is the middle, *for a while* (the payoff covers a stretch, such as this week or this project), and the displaced `-r` is the passing end, a payoff right now." },
      accept: [{ text: "zanal guwathal.", teach: true }, { text: "zewal gawethal.", teach: true }],
      reject: [],
      differ: [["zanal guwathal.", "zanal guwathar."]],
    },
    {
      id: "sake.ending.a.r",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "met time horizon -r",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.a.r" }],
      status: "allowed",
      cite: { anchor: "sakes.md#time-horizon-endings-on-met", quote: "The pinned `-l` is the lasting end, the open `-m` is the middle, *for a while* (the payoff covers a stretch, such as this week or this project), and the displaced `-r` is the passing end, a payoff right now." },
      accept: [{ text: "zanal guwathar.", teach: true }, { text: "zodel godethar.", teach: true }],
      reject: [],
      differ: [["zanal guwathar.", "zanal guwatham."]],
    },
    {
      id: "sake.stance.u",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet thu",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "stance.u" }],
      status: "allowed",
      cite: { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "To say that a belonging of yours *detracts from* a sake, write that thing as a noun, then a `/ɡ/` word: sake root, mid-word `th`, `u`, then an ending." },
      accept: [{ text: "zanal guwathum.", teach: true }, "zazozon vezuyol thuwathum."],
      reject: [],
    },
    {
      id: "sake.ending.u.l",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet -l",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.u.l" }],
      status: "allowed",
      cite: [
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "The ending on a *detracts from* word is **changeability**: the same scale as on a met word, *how long the effect lasts*, now read on the harm." },
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "At the settled end, `-l`, the harm is fixed as far as you can tell:" },
      ],
      accept: [{ text: "zanal guwathul.", teach: true }],
      reject: [],
      differ: [["zanal guwathul.", "zanal guwathum."]],
    },
    {
      id: "sake.ending.u.m",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet -m",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.u.m" }],
      status: "allowed",
      cite: [
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "The ending on a *detracts from* word is **changeability**: the same scale as on a met word, *how long the effect lasts*, now read on the harm." },
        { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "If you don't know, say `-m`, the open ending ([when you're not sure](knowing.md#when-unsure))." },
      ],
      accept: [{ text: "zanal guwathum.", teach: true }, "zazozon vezuyol thuwathum."],
      reject: [],
      differ: [["zanal guwathum.", "zanal guwathur."]],
    },
    {
      id: "sake.ending.u.r",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "unmet -r",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "ending.u.r" }],
      status: "allowed",
      cite: { anchor: "sakes.md#unmet-thu-detracts-from-the-sake", quote: "The ending on a *detracts from* word is **changeability**: the same scale as on a met word, *how long the effect lasts*, now read on the harm." },
      accept: ["zabowam wunathur goyom.", { text: "zanal godethur guwathal gal.", teach: true }],
      reject: [],
      differ: [["zanal guwathur.", "zanal guwathul."]],
    },
    // ---- the overlay rows (`lexicon-overlays.csv`, kind `sake`): every sake root on `/th/` and on `/w/` ----
    // A member is the overlay form (`uwam`), not the root a sake word is built on (`uwa`), so `{member}` cannot spell
    // the member's own sake word: every member row carries the page's fixed sentences.
    {
      id: "overlay.sake.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.sake" }],
      eachMember: true,
      memberId: "overlay.{member}.th",
      reads: { class: "frame:sake", family: "sake", classKey: "overlay:sake:th", reach: "clause" },
      status: "allowed",
      cite: { anchor: "sakes.md#word-shape", quote: "Every sake root works the same way on `/th/`:" },
      accept: [
        { text: "zuwen vudurol thunatham thodethar.", teach: true },
        { text: "zuwen varuyol thurotham.", teach: true },
        { text: "zazozon vahuyal buwen thawetham.", teach: true },
        { text: "zuwen veduyol balazun thewatham.", teach: true },
        { text: "zuwen vazuvol thobathal.", teach: true },
        { text: "zuwen veluyol thowetham.", teach: true },
        { text: "zazozon vozuyel thudatham.", teach: true },
        { text: "zazozon vezuyol thuwatham.", teach: true },
      ],
      reject: [],
    },
    {
      id: "overlay.sake.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.sake" }],
      eachMember: true,
      memberId: "overlay.{member}.w",
      reads: { class: "frame:sake", family: "sake", classKey: "overlay:sake:w", reach: "adjective" },
      status: "allowed",
      cite: { anchor: "sakes.md#personal-possession", quote: "Every sake root works the same way before `goyom`:" },
      accept: [
        { text: "zobeval wuwatham goyom.", teach: true },
        { text: "zehahal wurotham goyom.", teach: true },
        { text: "zabowam wawetham goyom.", teach: true },
        { text: "zuzahal wewatham goyom.", teach: true },
        { text: "zerulal wobathum goyom.", teach: true },
        { text: "zalel wowetham goyom.", teach: true },
        { text: "zobahal wudatham goyom.", teach: true },
        { text: "zabowam wunathur goyom.", teach: true },
        { text: "zedudal wodetham goyom.", teach: true },
      ],
      reject: [],
    },
    {
      id: "overlay.oyom.g",
      shape: "word",
      slots: [{ letters: ["g"], set: "overlay.stimulus", root: "oyom" }],
      reads: { class: "frame:sake", family: "sake", classKey: "overlay:stimulus:g", reach: "noun" },
      status: "allowed",
      cite: [
        { anchor: "sakes.md#personal-possession", quote: "`goyom` with no `/w/` sake word before it names no sake." },
        { anchor: "sakes.md#personal-possession", quote: "When the noun is not yours (weather, a gathering, another person's church), follow it with the adjective **`goyom`**, *as stimulus*, which marks it as the thing you react to (cue: same root as `oyol` *emphasis*: you point at the thing instead of keeping it)." },
      ],
      accept: ["zewal goyom.", "zewal wawethal goyom.", { text: "zanal wuwatham goyom.", teach: true }],
      reject: [],
    },
    // ---- reservations (§ Values and sakes) ----
    {
      id: "reserved.sakeSlot",
      shape: "word",
      rejection: "sakeSlot",
      slots: [{ letters: ["z", "d", "b", "v", "h", "x", "y"] }],
      slotsList: "rejected",
      status: "open",
      note: "A sake word is a stance on a belonging, an unowned noun, or the clause, and these slots are none of those.",
      advice: "For *walks healthily*, use the clause stance (`thobatham`).",
      site: "sakes.md#word-shape",
      accept: ["zewal gawethal.", "zazozon vezuyol thuwatham."],
      reject: ["zuwatham vezuyol.", "zazozon vezuyol duwatham.", "zazozon vezuyol buwatham.", "zazozon vuwatham.", "zazozon vezuyol huwatham.", "xuwatham zazozon vezuyol.", "yawetham zazozon vowurol."],
    },
    {
      id: "reserved.sakeEnding",
      shape: "word",
      rejection: "sakeEnding",
      slots: [{ endings: ["n"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-36",
      advice: "End the sake word in `-l`, `-m` or `-r`.",
      cite: { anchor: "sakes.md#word-shape", quote: "The ending is `-l`, `-m`, or `-r`, on the one scale of how long the effect lasts, and never `-n`." },
      accept: ["zewal gawethal."],
      reject: ["zazozon vezuyol thuwathan.", "zewal gawethan.", "zewal wawethan goyom."],
    },
    // The `-r` + letter endings: the page's list leaves them out, and no reading is ruled out for good.
    {
      id: "reserved.sakeEndingAfterR",
      shape: "word",
      rejection: "sakeEnding",
      slots: [{ endings: ["rl", "rm", "rn"] }],
      slotsList: "rejected",
      status: "open",
      note: "A sake word's ending is one letter on the scale of how long the effect lasts, and `-rl`, `-rm` and `-rn` name no step of it.",
      advice: "End the sake word in `-l`, `-m` or `-r`.",
      site: "sakes.md#word-shape",
      accept: ["zewal gawethar."],
      reject: ["zazozon vezuyol thuwatharn.", "zazozon vezuyol thuwatharl.", "zazozon vezuyol thuwatharm.", "zewal gawetharl."],
    },
  ],
  prose: {
    judged: ["sakes.md"],
    noise: [
      { anchor: "sakes.md#which-sake", quote: "You can fix a machine you don't understand, and you can understand stars that you can never change.", why: "an English illustration of two sakes apart, not a rule of the language" },
      { anchor: "sakes.md#which-sake", quote: "An anonymous donation serves beneficence and leaves relatedness alone, and an easy evening with friends serves relatedness with no one helped.", why: "an English illustration of two sakes apart, not a rule of the language" },
      { anchor: "sakes.md#which-sake", quote: "Writing a novel serves purpose with no one helped.", why: "an English illustration of a sake, not a rule of the language" },
      { anchor: "sakes.md#met", quote: "No word in that sentence means *my*.", why: "describes the example above it; the reading is the sake word's own (word.reading.sake)" },
      { anchor: "sakes.md#personal-possession", quote: "To say who owns something without naming a sake, or to name someone else's thing, use `gegunum` *owned by* plus a `bl-` word for the owner, and never a sake word alone on `/ɡ/`:", why: "advice on which form says someone else's thing; a sake word alone on `/ɡ/` is well formed and reads as yours" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
