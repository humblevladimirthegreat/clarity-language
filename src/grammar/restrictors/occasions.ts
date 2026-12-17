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
      ],
      reject: [],
      differ: [
        ["zazozon vowurol herulal hanurul hel.", "zazozon vowurol herulal hanurul hem."],
        ["zazozon vowurol herulal hual.", "zazozon vowurol herulal huel."],
        ["zazozon vowurol herulal hul.", "zazozon vowurol herulal hual."],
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
      ],
      reject: [],
      differ: [
        ["zazozon vowurol heyaham hanurul hal.", "zazozon vowurol heyaham hanurul hol."],
        ["zazozon vowurol heyaham hanurul hol.", "zazozon vowurol heyaham hanurul haol."],
        ["zazozon vowurol heyaham hanurul hol.", "zazozon vowurol heyaham hanurul hom."],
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
      cite: { anchor: "more-occasions.md#unspecified-member-r", quote: "`-r` goes only on a restrictor with one vowel, so a two-vowel restrictor such as `hael` or `hual` can't take it." },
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
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "e", endings: ["l", "m"] },
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "ae", endings: ["l", "m"] },
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "u", endings: ["l", "m"] },
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "ue", endings: ["l", "m"] },
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "o", endings: ["l", "m"] },
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "ao", endings: ["l", "m"] },
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "oe", endings: ["l", "m"] },
        { letters: ["h", "w"], set: "parser.JOIN_SERIES", root: "uo", endings: ["l", "m"] },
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
} satisfies GrammarFile;
