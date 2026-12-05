// The rows of more-occasions.md (the restrictors family): the ranked restrictor and the entries of
// § Restrictors it holds; what the engines do today (filled in P3 of grammar-tables-sakes-restrictors).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/restrictors/occasions.ts",
  constructions: [
    // ---- the ranked restrictors (`RESTRICTOR_CONSTRUCTIONS`, construction-trace.ts `restrictorIds`): the series `o`,
    // `ao`, `oe`, `uo` (`RESTRICTOR_GROUP`), so `hor` traces it too. The other four groups are restrictors.md's
    // (restrictors/core.ts). ----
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
        "zazozon vowurol heyaham hanurul hol.",
        "zazozon vowurol heyaham hanurul hom.",
        "zazozon vowurol heyaham hanurul haol.",
        "zazozon vowurol heyaham hanurul hoel.",
        "zazozon vowurol herulal huol.",
        "zazozon vowurol hor.",
        "zazozon vowurol heyaham hanurul hor.",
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
      // Stacked `-r` on `/h/` (the joins row `stackedJoinResume`, joins/verbs.ts, gives the id its status). Placed
      // under § Restrictors, where its hand entry stood (plan Open decisions 3 and 4).
      id: "reserved.stackedJoinResume",
      shape: "word",
      rejection: "stackedJoinResume",
      status: "open",
      note: "Other join spellings under `/h/` / `/w/` beyond the defined restrictor core and the join-relations have no reading: a stacked blank (`-r` after two vowels) has no statement job.",
      site: "more-occasions.md#defined-core-full",
      accept: [],
      reject: ["zazozon vowurol haer.", "zazozon vowurol huar."],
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
    pending: [
      { anchor: "more-occasions.md#occasions-vs-a-dependent-when", quote: "A restrictor closes a list of occasion words and isn't a hinge, so no sentence can follow it as its occasion.", why: "the parser rejects `hal blarl` only through the hosted stand-in rule (`dependents.md#dependent-clauses`); no rejection id of this family names it (run-state R5, Differences)" },
    ],
  },
} satisfies GrammarFile;
