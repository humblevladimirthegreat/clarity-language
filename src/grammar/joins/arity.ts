/**
 * The arity grid: each phrase join word's reading with one item before it, or none (joins.md#standalone-phrase).
 * The one source for the tables `npm run cheat-sheet-blocks` renders on joins.md, set-joins.md, rank-joins.md and join-limits.md.
 */

/** One cell of the arity grid. */
export type ArityCell = {
  /** The join vowel or vowel pair, a key of `JOIN_SERIES` (`a`, `ua`, …). */
  series: string;
  ending: "l" | "m" | "n" | "r";
  /** How many items come before the join. */
  items: 0 | 1;
  /** What the cell does, in the words of the page that teaches it (*closed add of one*). */
  use: string;
  /** The English reading, as Markdown. */
  english: string;
  /** What a SHARED word right after the join makes of it, as Markdown (`scale → superlative`). */
  shared?: string;
  /** A fixed phrase: a reading the vowel and the ending don't give. */
  idiom?: true;
  /** Where the cell is first taught: B on joins.md, I on set-joins.md or rank-joins.md. */
  stage: "B" | "I";
};

const cell = (series: string, ending: ArityCell["ending"], items: 0 | 1, stage: "B" | "I", use: string, english: string, more: Partial<ArityCell> = {}): ArityCell => ({
  series,
  ending,
  items,
  use,
  english,
  stage,
  ...more,
});

/** Every cell, set joins then rank joins, one item then none, in teaching order. */
export const JOIN_ARITY: readonly ArityCell[] = [
  // ---- set joins, one item (set-joins.md#set-joins-with-one-item-or-none) ----
  cell("a", "l", 1, "B", "closed add of one", "*just X* / *only X*"),
  cell("a", "m", 1, "B", "open add of one", "*X, for one* / *X (and possibly more)*"),
  cell("e", "l", 1, "B", "closed menu of one", "*the only option is X*"),
  cell("e", "m", 1, "B", "open menu of one", "*X (optional)*"),
  cell("ua", "l", 1, "B", "closed invert-add of one", "*everything but X*"),
  cell("ua", "m", 1, "I", "open invert-add of one", "*everything but X (and possibly more)*"),
  cell("ue", "l", 1, "I", "closed invert-menu of one", "*anything but X*"),
  cell("ue", "m", 1, "I", "open invert-menu of one", "*anything but X (and possibly more)*"),
  cell("ae", "l", 1, "I", "closed inclusive of one", "*X is enough* / *X'll do*"),
  cell("ae", "m", 1, "I", "open inclusive of one", "*at least X* / *X would work*"),
  cell("a", "r", 1, "I", "unspecified add", "*some (unknown) X*"),
  cell("e", "r", 1, "I", "unspecified menu", "*any X*"),
  cell("u", "l", 1, "B", "closed deny of one", "*not X*"),
  cell("u", "m", 1, "B", "open deny of one", "*not X (and possibly more)*"),
  cell("u", "n", 1, "I", "fixed denial of one", "*not X* (fixed / conventional)"),
  cell("u", "r", 1, "I", "unspecified leftover", "*something other than X*"),
  // ---- set joins, no items ----
  cell("a", "l", 0, "B", "closed empty add", "*nothing* / *nobody*"),
  cell("a", "m", 0, "B", "open empty add", "*nothing, as far as I know*"),
  cell("a", "n", 0, "I", "named empty add", "*null* / *void* (with items, `-n` instead names the bundle)", { idiom: true }),
  cell("e", "l", 0, "B", "closed empty menu", "*no options* / *we're stuck*"),
  cell("e", "m", 0, "B", "open empty menu", "*no pick, as far as I know*"),
  cell("ua", "l", 0, "B", "closed empty invert-add", "*everything* / *everyone*"),
  cell("ua", "m", 0, "B", "open empty invert-add", "*everything, as far as I know*"),
  cell("ua", "n", 0, "I", "fixed empty invert-add", "*everyone* / *everything* (fixed phrase)", { shared: "kind → the kind itself" }),
  cell("ue", "l", 0, "I", "closed empty invert-menu", "*anything (goes)*"),
  cell("ue", "m", 0, "I", "open empty invert-menu", "*anything offered*"),
  cell("ae", "l", 0, "I", "closed empty inclusive", "*all set* / *nothing more needed*", { idiom: true }),
  cell("ae", "m", 0, "I", "open empty inclusive", "*nothing needed, as far as I know*"),
  cell("u", "l", 0, "B", "closed empty deny", "*no*"),
  cell("u", "m", 0, "B", "open empty deny", "*no, as far as I know*"),
  cell("u", "n", 0, "I", "fixed empty deny", "*No* (fixed phrase)", { idiom: true }),
  cell("a", "r", 0, "I", "unspecified empty add", "*something* / *someone*"),
  cell("e", "r", 0, "I", "unspecified empty menu", "*anything* / *anyone*"),
  cell("u", "r", 0, "I", "unspecified empty leftover", "*something else* / *someone else*"),
  // ---- rank joins, one item (rank-joins.md#rank-single-standalone) ----
  cell("o", "l", 1, "B", "closed rank of one", "*only X matters* / *X, period*", { shared: "scale → superlative ([comparatives](/comparatives))" }),
  cell("o", "m", 1, "B", "open rank of one", "*X first* / *mainly X*", { shared: "scale → open superlative" }),
  cell("oe", "l", 1, "I", "closed tie of one", "*X tied for* / equal priority to X"),
  cell("oe", "m", 1, "I", "open tie of one", "*X about tied for* / soft equal priority"),
  cell("oe", "n", 1, "I", "fixed tie of one", "*X tied for* (a fixed, conventional draw label)"),
  cell("ao", "m", 1, "I", "open route start", "*maybe start with X*"),
  cell("ao", "l", 1, "I", "closed route start", "*start with X* / *from X on*"),
  cell("uo", "l", 1, "I", "closed last place", "*X last*", { shared: "scale → least" }),
  cell("uo", "m", 1, "I", "open last place", "*mainly leave X for last*"),
  cell("o", "n", 1, "I", "fixed first", "*X first* (fixed phrase) / *X, as usual*"),
  cell("o", "r", 1, "I", "unspecified ranked member", "*preferably some X* / *X as a priority*"),
  // ---- rank joins, no items ----
  cell("o", "l", 0, "B", "closed empty rank", "*no favorite* / *nobody's first*", { shared: "scale → *there is no biggest*" }),
  cell("o", "m", 0, "B", "open empty rank", "*no favorite, as far as I know*", { shared: "scale → *no biggest comes to mind*" }),
  cell("oe", "l", 0, "I", "closed empty tie", "*it's a draw* / *tie*"),
  cell("oe", "m", 0, "I", "open empty tie", "*probably a tie* / *looks even*"),
  cell("oe", "n", 0, "I", "fixed empty tie", "*it's a draw* (fixed phrase)"),
  cell("ao", "m", 0, "I", "open empty route", "*not sure where to start*"),
  cell("ao", "l", 0, "I", "closed empty route", "*in no particular order* / *any order*", { idiom: true }),
  cell("uo", "l", 0, "I", "closed empty last", "*no least-favorite* / *nobody's last*", { shared: "scale → *there is no smallest*" }),
  cell("uo", "m", 0, "I", "open empty last", "*no objection* (not naming a veto)"),
  cell("o", "n", 0, "I", "fixed empty rank", "*no favorite* (fixed phrase)"),
  cell("o", "r", 0, "I", "unspecified empty rank", "*whatever's most important*"),
];
