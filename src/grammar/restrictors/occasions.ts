// The rows of more-occasions.md (the restrictors family): the set and ranked restrictors and the entries of
// § Restrictors it holds; what the engines do today (filled in P3 of grammar-tables-sakes-restrictors).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/restrictors/occasions.ts",
  constructions: [
    // ---- the set restrictors (`RESTRICTOR_CONSTRUCTIONS`, construction-trace.ts `joinMarkerFeatures`): the series `e`,
    // `ae`, `u`, `ue` on `-l` / `-m` (`RESTRICTOR_GROUP`). The other three groups are restrictors.md's
    // (restrictors/core.ts). ----
    {
      id: "restrictor.set",
      idKey: "lexReading:restrictor",
      shape: "word",
      summary: "set / invert / inclusive restrictor",
      slots: [{ set: "parser.RESTRICTOR_CONSTRUCTIONS", root: "set" }],
      status: "allowed",
      cite: [
        { anchor: "more-occasions.md#more-occasions", quote: "`e`, the choice vowel, makes the list a menu: *either when A or when B*, not both. `ae` is *when A and/or when B*, `u` alone is *not when…*, and `ue` is *anytime except when…*." },
        { anchor: "more-occasions.md#more-occasions", quote: "Open `hem` also allows *or never*." },
        { anchor: "more-occasions.md#more-occasions", quote: "The *anytime* is the one you know from `her`: any one time will do, whichever you pick, where *always* is every time." },
        { anchor: "more-occasions.md#more-occasions", quote: "`hul`, `hual` and `huel` start with `u`, and the listed times are taken out: `hul` is *not when* those times, `hual` is every time but those, and `huel` is any time but those." },
        { anchor: "more-occasions.md#more-occasions", quote: "Each row pairs a closed `-l` word with an open `-m` word, and the table gives the open word's English where it has its own: `ham` is *when…, among other occasions* (bare, *never, as far as I know*), `hem` also allows *or never*, `hum` is *not when…, for one*, and bare `huam` is *usually*." },
        { anchor: "more-occasions.md#more-occasions", quote: "`/w/` uses that same map on the next adjective or prefix-less hook: `wal`, `wam`, `wual`, `wuam`, `war`, `wer` and `wur`, which you know, and now every row of the table." },
      ],
      agentText: [
        { anchor: "more-occasions.md#more-occasions", says: "restrictor vowels and endings = the join's, stated once here (joins#join-series, knowing#ending-traits); the `/h/` occasion words + their restrictor = one unit.", name: "restrictor-vowels-and" },
        { anchor: "more-occasions.md#more-occasions", says: "`e`{data-form=parser.JOIN_SERIES.orExactlyOne} one exclusive time menu: `hel` *either when A or when B (not both)* (`zazozon vowurol herulal hanurul hel.`); `hem` also allows *or never* (`zazozon vowurol herulal hanurul hem.`).", name: "one-exclusive-time" },
        { anchor: "more-occasions.md#more-occasions", says: "`ae`{data-form=parser.JOIN_SERIES.andOr} any of the listed times suffices: `hael` / `haem` *when A and/or when B*, open `haem` adds *and maybe at other times* (`zalazun vezuvel herulal hozulal hael.`).", name: "any-of-listed" },
        { anchor: "more-occasions.md#more-occasions", says: "`u`{data-form=parser.JOIN_SERIES.not} inverts the list: `hul` *not when…* (`zazozon vowurol herulal hul.`), `hum` *not when…, for one*.", name: "inverts-list-not" },
        { anchor: "more-occasions.md#more-occasions", says: "`ue`{data-form=parser.JOIN_SERIES.anythingBut} any leftover time minus the listed exceptions: `huel` / `huem` *anytime except when…*, open `huem` adds *for one* (`zazozon vowurol herulal huel.`).", name: "any-leftover-time" },
        { anchor: "more-occasions.md#more-occasions", says: "Near miss: `hur` = some leftover occasion (*some other time*) vs `huel` = leftover times in general.", name: "near-miss-some" },
        { anchor: "more-occasions.md#more-occasions", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on every row leaves the list open as on a join.", name: "on-every-row" },
        { anchor: "more-occasions.md#more-occasions", says: "Same map on `/w/` before an adjective or prefix-less hook (`wal`, `wam`, `wual`, `wuam`, `war`, `wer`, `wur`, and every row of the table), in one run of words immediately before it (`zazozon werulal wanurul wael guzemel.`, `zazozon werulal wanurul wel guzemel.`).", name: "same-map-on" },
      ],
      accept: [
        { text: "zazozon vowurol herulal hanurul hel.", teach: true },
        { text: "zazozon vowurol herulal hanurul hem.", teach: true },
        { text: "zalazun vezuvel herulal hozulal hael.", teach: true },
        "zalazun vezuvel herulal hozulal haem.",
        { text: "zazozon vowurol herulal hul.", teach: true },
        "zazozon vowurol herulal hum.",
        { text: "zazozon vowurol herulal huel.", teach: true },
        "zazozon vowurol herulal huem.",
        { text: "zazozon werulal wanurul wael guzemel.", teach: true },
        { text: "zazozon werulal wanurul wel guzemel.", teach: true },
        "zazozon vowurol werulal wanurul wel em blalazun.",
      ],
      reject: [],
      differ: [
        ["zazozon vowurol herulal hanurul hel.", "zazozon vowurol herulal hanurul hem."],
        ["zazozon vowurol herulal hual.", "zazozon vowurol herulal huel."],
        ["zazozon vowurol herulal hul.", "zazozon vowurol herulal hual."],
        ["zazozon vowurol herulal hur.", "zazozon vowurol herulal huel."],
      ],
    },

    // ---- the ranked restrictors: the series `o`, `ao`, `oe`, `uo` (`RESTRICTOR_GROUP`), and `hor`
    // (`RESTRICTOR_BLANK_GROUP`). ----
    {
      id: "restrictor.ranked",
      idKey: "lexReading:restrictor",
      shape: "word",
      summary: "ranked restrictor",
      slots: [{ set: "parser.RESTRICTOR_CONSTRUCTIONS", root: "ranked" }],
      status: "allowed",
      cite: [
        { anchor: "more-occasions.md#ranked-with-listed-occasions", quote: "For that, a restrictor takes the rank vowel `o`, the same `o` that ranks the items of a join." },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", quote: "Closed **`hol`** ranks the listed occasions: the first one listed is the preferred time." },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", quote: "Plain `hal` means *only when* these times, with no ranking among them." },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", quote: "One occasion before `huol` is the last resort: the claim counts there, but only when nothing better applies." },
        { anchor: "more-occasions.md#unspecified-member-r", quote: "The rank vowel takes `-r` too." },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", quote: "On `/w/` the same words limit the next adjective (`wuol` / `wuom`)." },
      ],
      agentText: [
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "rank vowel `o`{data-form=parser.JOIN_SERIES.rankMore} on a restrictor ranks the listed occasions.", name: "rank-vowel-on" },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "`hol` / `hom` = priority among occasions, first listed = the preferred time: *preferably when A, or else when B* (`zazozon vowurol heyaham hanurul hol.`); plain `hal` = *only when* these times, no ranking among them (`zazozon vowurol heyaham hanurul hal.`).", name: "priority-among-occasions" },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "`haol` / `haom` = occasions in order, *first when A, then when B* (`zazozon vowurol heyaham hanurul haol.`).", name: "occasions-in-order" },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "`hoel` / `hoem` = equal frequency among occasions, *as often as* (`zazozon vowurol heyaham hanurul hoel.`).", name: "equal-frequency-among" },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "`huol` / `huom`: one occasion = the last resort, the claim counts there but only when nothing better applies (`zazozon vowurol herulal huol.`); several = the order reverses as with `zuol`, the last one listed is the most preferred (`herulal hanurul huol` → night first choice, rain last).", name: "one-occasion-last" },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} closed / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open (`hom`, `haom`, `hoem`, `huom`) = there may be occasions you haven't ranked (`zazozon vowurol heyaham hanurul hom.` = preferably on weekends, or else at night, and maybe at other times after those).", name: "closed-open-there" },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "On `/w/` the same words limit the next adjective (`wuol` / `wuom`).", name: "on-same-words" },
        { anchor: "more-occasions.md#unspecified-member-r", says: "The vowel keeps its reading: `har` *sometimes* (with occasions: *sometimes among these*), `her` *anytime* (*anytime among these*), `hur` *some other time* (*some time other than these*), `hor` *at the preferred time* (*at whichever of these ranks first*): `zazozon vowurol hor.`, `zazozon vowurol heyaham hanurul hor.` vs `hol` in the same place (ranking stated: weekends first)." },
        { anchor: "more-occasions.md#unspecified-member-r", saidBy: "restrictor.sometimes#these-are-statement (src/grammar/restrictors/core.ts)" },
      ],
      accept: [
        { text: "zazozon vowurol heyaham hanurul hol.", teach: true },
        { text: "zazozon vowurol heyaham hanurul hom.", teach: true },
        { text: "zazozon vowurol heyaham hanurul haol.", teach: true },
        { text: "zazozon vowurol heyaham hanurul hoel.", teach: true },
        { text: "zazozon vowurol herulal huol.", teach: true },
        { text: "zazozon vowurol hor.", teach: true },
        { text: "zazozon vowurol heyaham hanurul hor.", teach: true },
        "zazozon werulal wuom guzemel.",
        { text: "yel hor zayan vowurol.", teach: true },
        { text: "yel heyaham hanurul hor zayan vowurol.", teach: true },
      ],
      reject: [],
      differ: [
        ["zazozon vowurol heyaham hanurul hal.", "zazozon vowurol heyaham hanurul hol."],
        ["zazozon vowurol heyaham hanurul hol.", "zazozon vowurol heyaham hanurul haol."],
        ["zazozon vowurol heyaham hanurul hol.", "zazozon vowurol heyaham hanurul hom."],
        ["zazozon vowurol heyaham hanurul hol.", "zazozon vowurol heyaham hanurul hor."],
        ["zazozon vowurol herulal hanurul huol.", "zazozon vowurol hanurul herulal huol."],
      ],
    },

    // ---- reservations (§ Restrictors) ----
    {
      // Stacked `-r` on `/h/` (the joins row `stackedJoinResume`, joins/verbs.ts, gives the id its status and holds
      // the same cite). Placed under § Restrictors, where its hand entry stood.
      id: "reserved.stackedJoinResume",
      shape: "word",
      rejection: "stackedJoinResume",
      status: "open",
      note: "Other join spellings under `/h/` / `/w/` beyond the defined restrictor core and the join-relations have no reading: a stacked blank (`-r` after two vowels) has no statement job.",
      cite: [{ anchor: "more-occasions.md#unspecified-member-r", quote: "`-r` goes only on a restrictor with one vowel, so a two-vowel restrictor such as `hael` or `hual` can't take it." }],
      agentText: [
        { anchor: "more-occasions.md#unspecified-member-r", says: "`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only on a one-vowel restrictor: a two-vowel one (`hael`, `hual`) takes none." },
      ],
      accept: [{ text: "zazozon vowurol hor.", teach: true }],
      reject: ["zazozon vowurol haer.", "zazozon vowurol huar."],
    },
    {
      // D-98: a restrictor with no occasion before it, other than the eight bare ones (`parser.TIME_JOINS`: `al` `am`
      // `ual` `uam` `ar` `er` `ur` `or`), on `/h/` and on `/w/`. The slots are the sixteen that need an occasion. On
      // `/h/` the occasion is the reader's (`restrictorOccasions`, scope.ts: a frame word or an earlier restrictor
      // ends the run), or the `/h/` word a list's join shares right before it (`… val herulal hol`); on `/w/` it is
      // the `/w/` word right before it in its run that is no restrictor. No partner field states such a run, so the
      // rule stays the named predicate (`enforceRestrictorOccasion`, enforce-structure.ts). A phrase of the one word
      // with no end mark (`hol`) cites the word and is not held to it (`citesOneWord`).
      id: "bareRestrictor",
      shape: "predicate",
      rejection: "bareRestrictor",
      slots: [
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["concrete", "abstract"] },
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "andOr", endings: ["concrete", "abstract"] },
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "not", endings: ["concrete", "abstract"] },
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "anythingBut", endings: ["concrete", "abstract"] },
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "rankMore", endings: ["concrete", "abstract"] },
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "inOrder", endings: ["concrete", "abstract"] },
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "equalRank", endings: ["concrete", "abstract"] },
        { roles: ["adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "rankLess", endings: ["concrete", "abstract"] },
      ],
      predicate: "enforceRestrictorOccasion",
      status: "closed",
      decision: "D-98",
      advice: "Name an occasion before it (`herulal hel`, `werulal wel`), or use a bare restrictor: `hal` *never*, `hual` *always*, `har` *sometimes*, `her` *anytime*, `hor` *at the preferred time*.",
      message: "this restrictor ends a list of occasions and needs one right before it, on its own letter; only `al` `am` `ual` `uam` `ar` `er` `ur` `or` stand with no occasion",
      cite: [
        { anchor: "more-occasions.md#more-occasions", quote: "Each of them needs at least one occasion before it, and with none it isn't a word." },
        { anchor: "more-occasions.md#more-occasions", quote: "With no occasion to list, use `hal`, `hual` or one of the `-r` words." },
        { anchor: "more-occasions.md#more-occasions", quote: "A word that needs an occasion on `/h/` needs one on `/w/` too." },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", quote: "Each of the eight ranks the occasions before it, so it needs at least one, on `/h/` and on `/w/`. With no occasion before it, none of them is a word." },
      ],
      agentText: [
        { anchor: "more-occasions.md#more-occasions", says: "Bare: only `hal` / `ham` and `hual` / `huam` (and the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} words); `hel`, `hael`, `hul`, `huel` and their `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} partners need ≥ 1 occasion before them, on `/h/` and `/w/`, and with none are no word (rejected, `bareRestrictor`)." },
        { anchor: "more-occasions.md#ranked-with-listed-occasions", says: "Each of the eight needs ≥ 1 occasion before it, on `/h/` and `/w/`; with none it is no word (rejected)." },
      ],
      accept: [
        "zazozon vowurol herulal hel.",
        "zazozon vowurol herulal hol.",
        "zazozon werulal wel guzemel.",
        "zazozon werulal wuol guzemel.",
        "zazozon vowurol halam blozulul hel.",
        "zazozon vowurol hal.",
        "zazozon vowurol helam hual.",
        "zazozon wor guzemel.",
        "yel heyaham hanurul hor zayan vowurol.",
        "zazozon vowurol veruvol val herulal hol.",
      ],
      reject: [
        "zazozon vowurol hel.",
        "zazozon vowurol hem.",
        "zazozon vowurol hael.",
        "zazozon vowurol haem.",
        "zazozon vowurol hul.",
        "zazozon vowurol hum.",
        "zazozon vowurol huel.",
        "zazozon vowurol huem.",
        "zazozon vowurol hol.",
        "zazozon vowurol hom.",
        "zazozon vowurol haol.",
        "zazozon vowurol haom.",
        "zazozon vowurol hoel.",
        "zazozon vowurol hoem.",
        "zazozon vowurol huol.",
        "zazozon vowurol huom.",
        "zazozon wel guzemel.",
        "zazozon wem guzemel.",
        "zazozon wael guzemel.",
        "zazozon waem guzemel.",
        "zazozon wul guzemel.",
        "zazozon wum guzemel.",
        "zazozon wuel guzemel.",
        "zazozon wuem guzemel.",
        "zazozon wol guzemel.",
        "zazozon wom guzemel.",
        "zazozon waol guzemel.",
        "zazozon waom guzemel.",
        "zazozon woel guzemel.",
        "zazozon woem guzemel.",
        "zazozon wuol guzemel.",
        "zazozon wuom guzemel.",
        "hol zazozon vowurol.",
        "yel hol zayan vowurol.",
        "zazozon vowurol helam hol.",
        "zazozon vowurol hal hol.",
        "zazozon wal wel guzemel.",
        "zazozon vowurol veruvol val hol.",
      ],
    },
  ],
  prose: {
    judged: ["more-occasions.md"],
    noise: [
      { anchor: "more-occasions.md#exclusive-and-ranked-times", quote: "Beginner restrictors said *only when*, *always*, and *sometimes*.", why: "the page's intro; the absolutes are English glosses" },
      { anchor: "more-occasions.md#exclusive-and-ranked-times", quote: "It then gives the rest of the restrictor vowel map, for *either when A or when B* and *always except when…*.", why: "the page's intro; the absolute is an English gloss" },
      { anchor: "more-occasions.md#more-occasions", quote: "Beginner already used *only when* / *never* (`hal`), *always* (`hual`), and *sometimes* / *anytime* / *some other time* (`har` / `her` / `hur`).", why: "a recap of restrictors.md, whose rows are restrictors/core.ts's" },
      // Practice
      { anchor: "more-occasions.md#intermediate-ageben-to-english", quote: "*When it's icy, Alazun walks only as a last resort.* :::", why: "a practice answer" },
      { anchor: "more-occasions.md#intermediate-ageben-to-english", quote: "*Alazun climbs during a thunderstorm, or never.* :::", why: "a practice answer" },
      { anchor: "more-occasions.md#intermediate-pick-one", quote: "Rank **`hol`** names the preferred time; **`hal`** would say *only* when foggy. :::", why: "a practice answer; restates the ranked section" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "more-occasions.md#occasions-vs-a-dependent-when", quote: "A time hinge on `/h/` takes its sentence the same way." }, works: "zahelan vozuyel … blarl zazozon vowurol.", fill: [{ set: "overlay.clauseHinge", roots: ["while", "before", "after", "until", "by"], roles: ["adverb"], plural: false }] },
    { cite: { anchor: "more-occasions.md#ranked-with-listed-occasions", quote: "On `/w/` the same words limit the next adjective (`wuol` / `wuom`)." }, works: "zazozon weyaham wanurul … gelazem vowurol.", fill: [{ set: "parser.JOIN_SERIES", roles: ["nextDescriber"], roots: ["rankMore", "inOrder", "equalRank", "rankLess"], endings: ["concrete", "abstract"], plural: false }] },
  ],
  summaries: {
    texts: [
      { anchor: "more-occasions.md#occasions-vs-a-dependent-when", says: "A listed occasion can also be a longer unit: an `/h/` word with its `/b/`, or a run of adjacent `/w/` words.", name: "listed-occasion-can", kind: "pending", why: "the scope stage takes the occasions (`restrictorOccasions`, scope.ts, which counts an `/h/` word with its `/b/` as one), and no row field states what an occasion is (run-state R4, Fields)" },
      { anchor: "more-occasions.md#occasions-vs-a-dependent-when", says: "On a command: plain `thohem blarl` is checked once, when carried out; bare `hual` before it = a standing order, done each time the condition comes true (`yol vowurol hual thohem blarl zazozon vehohel.`); a time hinge waits and is done once, when the time comes (`yol vowurol herom blarl zazozon vehohel.`).", name: "on-command-plain", kind: "pending", why: "the interpreter runs a `hual` + *if* order each time its condition comes true and a time-hinge order once (standing-orders.ts triggers `hinge`, `once`; host.ts `COMPOSES`), but no grammar row field states a standing order" },
    ],
    order: [
      { anchor: "more-occasions.md#occasions-vs-a-dependent-when", order: ["restrictor.onlyWhen (src/grammar/restrictors/core.ts)", "standInHost#occasion-whole-sentence (src/grammar/dependents/stand-ins.ts)", "overlay.after.adverb (src/grammar/dependents/hinges.ts)", "standInHost#near-miss-right (src/grammar/dependents/stand-ins.ts)", "pending#listed-occasion-can", "pending#on-command-plain"] },
      { anchor: "more-occasions.md#more-occasions", order: ["restrictor.set#restrictor-vowels-and", "restrictor.onlyWhen (src/grammar/restrictors/core.ts)", "restrictor.set#one-exclusive-time", "restrictor.set#any-of-listed", "restrictor.set#inverts-list-not", "restrictor.always (src/grammar/restrictors/core.ts)", "restrictor.set#any-leftover-time", "restrictor.set#near-miss-some", "restrictor.set#on-every-row", "bareRestrictor", "restrictor.set#same-map-on"] },
      { anchor: "more-occasions.md#ranked-with-listed-occasions", order: ["restrictor.ranked#rank-vowel-on", "restrictor.ranked#priority-among-occasions", "restrictor.ranked#occasions-in-order", "restrictor.ranked#equal-frequency-among", "restrictor.ranked#one-occasion-last", "restrictor.ranked#closed-open-there", "restrictor.ranked#on-same-words", "bareRestrictor"] },
      { anchor: "more-occasions.md#unspecified-member-r", order: ["restrictor.sometimes#on-restrictor-claim (src/grammar/restrictors/core.ts)", "reader restrictor.sometimes#glossed-as-set (src/grammar/restrictors/core.ts)", "restrictor.ranked", "reserved.stackedJoinResume", "restrictor.sometimes#these-are-statement (src/grammar/restrictors/core.ts)"] },
    ],
  },
} satisfies GrammarFile;
