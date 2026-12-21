/**
 * The sets whose words the engines read by their job's code (grammar-tables.md#code-table): one row each. A word of
 * such a set is read as the default inventory spells its job (its code), so the rows, the reader and the solver name
 * it by those letters, and a trade that respells it changes no reading. The classify shapes that put the code on a
 * word, the slot readers of `SET_PARTS` (slot-match.ts) and the spelling the realizer and the glosser write
 * (`spellCode`, word-codes.ts) all read their set's row here, so a set comes to be read by code by gaining a row. The
 * ending set is read by job instead (ending-jobs.ts): a word's ending is its job (`concrete`), never letters, and its
 * code is only the ending part of another set's code (`endingCode`). So are the join series and the series sets that
 * name it by `same` (series-jobs.ts): a join word's series is its job (`rankMore`), rows name a series member by it
 * (`memberKey`), and its code is only the series part of another set's code (`seriesCode`). A `seriesEnding` or `word`
 * set spelled whole of a series and an ending (`parser.TIME_JOINS`, the act words) gives its word the parts its job
 * names (series-parts.ts), never those its letters spell; `src/forms/series-trade.test.ts` commits a trade of both.
 */
import type { ROLE_LETTER_FORMS } from "../grammar/forms/role-letter.js";
import type { SetName } from "../grammar/sets.generated.js";

/** A set the code table may hold: a set of the grammar sets, or a form table read by code (the role letters). */
export type CodeSetName = SetName | (typeof ROLE_LETTER_FORMS)["name"];

/**
 * The part of a word a set's members spell:
 * - `word`: the whole word (`yem`, an act word), as written;
 * - `sense`: an overlay sense form after a role letter, a stem (a root or a join series) and an ending (`evum` in
 *   `thevum`), the ending held as its code;
 * - `rootEnding`: a one-root content word less its role letter, the root and the ending, held as its code, and a
 *   plural `-x` where the row says `plural` (`uwenx`);
 * - `series`: a join word's series (`oe` in `zoel`), as written;
 * - `ending`: a word's ending (`m`), as written, read as its job (`abstract`, ending-jobs.ts);
 * - `seriesEnding`: a join word's series and ending (`al` in `hal`), as written, so a code is read after its series and
 *   ending are spelled, and one the set does not hold is spelled by those parts;
 * - `hook`: a hook's form, or a hooked join's hook in its free form (`el` for the `e` of `zexual`), as written;
 * - `roleLetter`: a word's role letter (`z` in `zahelan`), as written, so a word the realizer or the glosser builds from
 *   a role letter's code (`spellRole`, word-codes.ts) starts with the letter the inventory writes for its job.
 */
export type CodePart = "word" | "sense" | "rootEnding" | "series" | "ending" | "seriesEnding" | "hook" | "roleLetter";

/** One set read by code. */
export type CodeSetRow = {
  readonly set: CodeSetName;
  readonly part: CodePart;
  /** The role letters the set's members sit after, where a grammar row places them (`placedAfter`, src/forms/drill-sets.ts). */
  readonly after?: readonly string[];
  /** The set whose members' codes these members are, when they name its members: such a row is read and spelled through its part's other rows. */
  readonly same?: SetName;
  /** A `rootEnding` member may end in the plural `-x`, which is part of its code. */
  readonly plural?: true;
  /** No slot reads the set on a word: a slot naming it reads its construction ids (`constructionPrefix`, src/grammar/check-slots.ts). */
  readonly slot?: false;
};

/** The overlay sets, one per overlay kind of lexicon-overlays.csv: each member a sense form. */
const OVERLAY_SETS = [
  "overlay.ability",
  "overlay.attempt",
  "overlay.cause",
  "overlay.clauseHinge",
  "overlay.decision",
  "overlay.evidential",
  "overlay.exchange",
  "overlay.formerClimate",
  "overlay.identity",
  "overlay.joinRelation",
  "overlay.likeness",
  "overlay.listVerb",
  "overlay.locative",
  "overlay.may",
  "overlay.mention",
  "overlay.mirative",
  "overlay.notional",
  "overlay.ofRelation",
  "overlay.pairing",
  "overlay.phasal",
  "overlay.plan",
  "overlay.proxy",
  "overlay.residue",
  "overlay.sake",
  "overlay.stimulus",
  "overlay.unpicked",
  "overlay.want",
] as const satisfies readonly SetName[];

/**
 * Every set read by code. Within a part, a code is read and spelled through the rows without `same`, in this order:
 * the act words before the stance and polar words, and the hook sets in the order `hookShape` tries them. The number
 * markers (`form.numberMarker`, `parser.SPAN_ENDPOINT_KIND`) take no row: the word grammar gives the stem a spoken
 * marker's written twin, the `form.writtenMarker` member of its job (the number body's shape rows, shape-rows.ts), which
 * is the marker's code under any inventory, and the glosser spells it back by job (`spokenOfWritten`, number-marker.ts);
 * no part here is a marker.
 */
export const CODE_TABLE: readonly CodeSetRow[] = [
  { set: "closed.turn", part: "word", after: ["y"] },
  { set: "closed.stance", part: "word", after: ["y"] },
  { set: "closed.polar", part: "word", after: ["y"] },
  ...OVERLAY_SETS.map((set): CodeSetRow => ({ set, part: "sense" })),
  // The first-hand channels are evidential overlays: their members are sense forms (`evum` in `thevum`).
  { set: "parser.LIVE_CHANNELS", part: "sense", same: "overlay.evidential" },
  { set: "parser.MEMORY_CHANNELS", part: "sense", same: "overlay.evidential" },
  { set: "closed.pronoun", part: "rootEnding", plural: true },
  { set: "closed.discourseHook", part: "hook" },
  { set: "closed.pointBackHook", part: "hook" },
  // The extra-noun grid, whose named and stacked hooks no closed set holds.
  { set: "parser.HOOK_EXTRA_NOUN", part: "hook" },
  // The range hooks on `-r` (`oer`, `uar`, `uor`).
  { set: "parser.RANGE_MEMBER_CONSTRUCTIONS", part: "hook", slot: false },
  { set: "parser.POINT_BACK_HOOKS", part: "hook", same: "parser.HOOK_EXTRA_NOUN" },
  { set: "parser.TIME_HOOKS", part: "hook", same: "parser.HOOK_EXTRA_NOUN" },
  { set: "parser.EXTRA_NOUN_HOOKS", part: "hook", same: "parser.HOOK_EXTRA_NOUN" },
  // A bare restrictor on `/h/` (restrictors.md#restrictors), held by its own spelling: `al` is also a hook word.
  { set: "parser.TIME_JOINS", part: "seriesEnding", after: ["h"] },
  { set: "parser.JOIN_SERIES", part: "series" },
  // A kind join's series (`ua` in `zual`), a rank join's (`oe` in `zoel`) and a stand-in's vowel (`a` in `darl`).
  { set: "parser.KIND_SERIES", part: "series", same: "parser.JOIN_SERIES" },
  { set: "parser.RANK_SERIES", part: "series", same: "parser.JOIN_SERIES" },
  { set: "parser.STAND_IN_CONSTRUCTIONS", part: "series", same: "parser.JOIN_SERIES" },
  { set: "parser.WORD_ENDING_CONSTRUCTIONS", part: "ending", slot: false },
  // A slot names a role letter by `letters`, not by this set.
  { set: "form.roleLetter", part: "roleLetter", slot: false },
];
