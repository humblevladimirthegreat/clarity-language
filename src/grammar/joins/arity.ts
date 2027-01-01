/**
 * The arity grid: each phrase join word's reading with one item before it, or none (joins.md#standalone-phrase).
 * The one source for the tables `npm run cheat-sheet-blocks` renders on joins.md, set-joins.md, rank-joins.md and join-limits.md.
 */
import type { ArityCell } from "../claim-types.js";

/** Every cell, set joins then rank joins, one item then none, in teaching order. */
export const JOIN_ARITY = [
  // ---- set joins, one item (set-joins.md#set-joins-with-one-item-or-none) ----
  { series: "and", ending: "concrete", items: 1, stage: "B", use: "closed add of one", english: "*just X* / *only X*" },
  { series: "and", ending: "abstract", items: 1, stage: "B", use: "open add of one", english: "*X, for one* / *X (and possibly more)*" },
  { series: "orExactlyOne", ending: "concrete", items: 1, stage: "B", use: "closed menu of one", english: "*the only option is X*" },
  { series: "orExactlyOne", ending: "abstract", items: 1, stage: "B", use: "open menu of one", english: "*X (optional)*", cite: { anchor: "joins.md#unspecified-member-r-phrase", quote: "Plain `zem` is the exception to open `-m`: it's *optional*, so the listener may pick none ([choice](#choice-e)).", exceptionTo: "joins.md#join-endings" } },
  { series: "everythingBut", ending: "concrete", items: 1, stage: "B", use: "closed invert-add of one", english: "*everything but X*" },
  { series: "everythingBut", ending: "abstract", items: 1, stage: "I", use: "open invert-add of one", english: "*everything but X (and possibly more)*" },
  { series: "anythingBut", ending: "concrete", items: 1, stage: "I", use: "closed invert-menu of one", english: "*anything but X*" },
  { series: "anythingBut", ending: "abstract", items: 1, stage: "I", use: "open invert-menu of one", english: "*anything but X (and possibly more)*" },
  { series: "andOr", ending: "concrete", items: 1, stage: "I", use: "closed inclusive of one", english: "*X is enough* / *X'll do*" },
  { series: "andOr", ending: "abstract", items: 1, stage: "I", use: "open inclusive of one", english: "*at least X* / *X would work*" },
  { series: "and", ending: "resume", items: 1, stage: "I", use: "unspecified add", english: "*some (unknown) X*" },
  { series: "orExactlyOne", ending: "resume", items: 1, stage: "I", use: "unspecified menu", english: "*any X*" },
  { series: "not", ending: "concrete", items: 1, stage: "B", use: "closed deny of one", english: "*not X*" },
  { series: "not", ending: "abstract", items: 1, stage: "B", use: "open deny of one", english: "*not X (and possibly more)*" },
  { series: "not", ending: "named", items: 1, stage: "I", use: "fixed denial of one", english: "*not X* (fixed / conventional)" },
  { series: "not", ending: "resume", items: 1, stage: "I", use: "unspecified leftover", english: "*something other than X*" },
  // ---- set joins, no items ----
  { series: "and", ending: "concrete", items: 0, stage: "B", use: "closed empty add", english: "*nothing* / *nobody*" },
  { series: "and", ending: "abstract", items: 0, stage: "B", use: "open empty add", english: "*nothing, as far as I know*" },
  { series: "and", ending: "named", items: 0, stage: "I", use: "named empty add", english: "*null* / *void* (with items, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} instead names the bundle)" },
  { series: "orExactlyOne", ending: "concrete", items: 0, stage: "B", use: "closed empty menu", english: "*no options* / *we're stuck*" },
  { series: "orExactlyOne", ending: "abstract", items: 0, stage: "B", use: "open empty menu", english: "*no pick, as far as I know*" },
  { series: "everythingBut", ending: "concrete", items: 0, stage: "B", use: "closed empty invert-add", english: "*everything* / *everyone*" },
  { series: "everythingBut", ending: "abstract", items: 0, stage: "B", use: "open empty invert-add", english: "*everything, as far as I know*" },
  { series: "everythingBut", ending: "named", items: 0, stage: "I", use: "fixed empty invert-add", english: "*everyone* / *everything* (fixed phrase)", shared: "kind → the kind itself" },
  { series: "anythingBut", ending: "concrete", items: 0, stage: "I", use: "closed empty invert-menu", english: "*anything (goes)*" },
  { series: "anythingBut", ending: "abstract", items: 0, stage: "I", use: "open empty invert-menu", english: "*anything offered*", cite: { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "That makes standalone `zuem` the second exception to the open ending, after plain `zem` ([endings on a join](/joins#join-endings)).", exceptionTo: "joins.md#join-endings" } },
  { series: "andOr", ending: "concrete", items: 0, stage: "I", use: "closed empty inclusive", english: "*all set* / *nothing more needed*" },
  { series: "andOr", ending: "abstract", items: 0, stage: "I", use: "open empty inclusive", english: "*nothing needed, as far as I know*" },
  { series: "not", ending: "concrete", items: 0, stage: "B", use: "closed empty deny", english: "*no*" },
  { series: "not", ending: "abstract", items: 0, stage: "B", use: "open empty deny", english: "*no, as far as I know*" },
  { series: "not", ending: "named", items: 0, stage: "I", use: "fixed empty deny", english: "*No* (fixed phrase)" },
  { series: "and", ending: "resume", items: 0, stage: "I", use: "unspecified empty add", english: "*something* / *someone*" },
  { series: "orExactlyOne", ending: "resume", items: 0, stage: "I", use: "unspecified empty menu", english: "*anything* / *anyone*" },
  { series: "not", ending: "resume", items: 0, stage: "I", use: "unspecified empty leftover", english: "*something else* / *someone else*" },
  // ---- rank joins, one item (rank-joins.md#rank-single-standalone) ----
  { series: "rankMore", ending: "concrete", items: 1, stage: "B", use: "closed rank of one", english: "*only X matters* / *X, period*", shared: "scale → superlative ([comparatives](/comparatives))" },
  { series: "rankMore", ending: "abstract", items: 1, stage: "B", use: "open rank of one", english: "*X first* / *mainly X*", shared: "scale → open superlative" },
  { series: "equalRank", ending: "concrete", items: 1, stage: "I", use: "closed tie of one", english: "*X tied for* / equal priority to X" },
  { series: "equalRank", ending: "abstract", items: 1, stage: "I", use: "open tie of one", english: "*X about tied for* / soft equal priority" },
  { series: "equalRank", ending: "named", items: 1, stage: "I", use: "fixed tie of one", english: "*X tied for* (a fixed, conventional draw label)" },
  { series: "inOrder", ending: "abstract", items: 1, stage: "I", use: "open route start", english: "*maybe start with X*" },
  { series: "inOrder", ending: "concrete", items: 1, stage: "I", use: "closed route start", english: "*start with X* / *from X on*" },
  { series: "rankLess", ending: "concrete", items: 1, stage: "I", use: "closed last place", english: "*X last*", shared: "scale → least" },
  { series: "rankLess", ending: "abstract", items: 1, stage: "I", use: "open last place", english: "*mainly leave X for last*" },
  { series: "rankMore", ending: "named", items: 1, stage: "I", use: "fixed first", english: "*X first* (fixed phrase) / *X, as usual*" },
  { series: "rankMore", ending: "resume", items: 1, stage: "I", use: "unspecified ranked member", english: "*preferably some X* / *X as a priority*" },
  // ---- rank joins, no items ----
  { series: "rankMore", ending: "concrete", items: 0, stage: "B", use: "closed empty rank", english: "*no favorite* / *nobody's first*", shared: "scale → *there is no biggest*" },
  { series: "rankMore", ending: "abstract", items: 0, stage: "B", use: "open empty rank", english: "*no favorite, as far as I know*", shared: "scale → *no biggest comes to mind*" },
  { series: "equalRank", ending: "concrete", items: 0, stage: "I", use: "closed empty tie", english: "*it's a draw* / *tie*" },
  { series: "equalRank", ending: "abstract", items: 0, stage: "I", use: "open empty tie", english: "*probably a tie* / *looks even*" },
  { series: "equalRank", ending: "named", items: 0, stage: "I", use: "fixed empty tie", english: "*it's a draw* (fixed phrase)" },
  { series: "inOrder", ending: "abstract", items: 0, stage: "I", use: "open empty route", english: "*not sure where to start*" },
  { series: "inOrder", ending: "concrete", items: 0, stage: "I", use: "closed empty route", english: "*in no particular order* / *any order*", idiom: true, cite: { anchor: "rank-joins.md#rank-single-standalone", quote: "A route with no items is `zaol`, *in no particular order*, or `zaom`, *not sure where to start*." } },
  { series: "rankLess", ending: "concrete", items: 0, stage: "I", use: "closed empty last", english: "*no least-favorite* / *nobody's last*", shared: "scale → *there is no smallest*" },
  { series: "rankLess", ending: "abstract", items: 0, stage: "I", use: "open empty last", english: "*no objection* (not naming a veto)" },
  { series: "rankMore", ending: "named", items: 0, stage: "I", use: "fixed empty rank", english: "*no favorite* (fixed phrase)" },
  { series: "rankMore", ending: "resume", items: 0, stage: "I", use: "unspecified empty rank", english: "*whatever's most important*" },
] satisfies readonly ArityCell[];
