/**
 * The sets whose members a word spells (grammar-tables.md#code-table): one row each, saying which part of a word its
 * members spell. Every set is read by job, the role letters included: a word holds its member's job, never letters, and
 * rows, ids and keys name jobs, so a trade committed to a set's form table moves only spellings. Their lookups are
 * the one family of set-jobs.ts, by set and job (`memberCode("form.roleLetter", role)`), with the job constants generated
 * from the form tables (`ROLE`, `ENDING`, `SERIES`, `VOWEL`, src/grammar/jobs.generated.ts). What a member is made of is in
 * pronoun-parts.ts (a pronoun's root, ending and plural by job), hook-members.ts (a hook word's member in each hook set,
 * `HookMembers`, and its extra-noun column and ending, `hookParts`), series-parts.ts (the parts of a word made of a
 * series and an ending, by job) and leaf-front.ts (the front of a morph gloss leaf: a role, a left-bound `gl` or a
 * hosted `bl`). A member's code, its set and job, is what `readCode` reads from a word part and what a built word's part
 * holds (`codePart`); its letters as the tree spells them (`codeText`) are what a value, an atom or a message shows, so
 * after a committed trade they are the traded ones. The classify shapes, the slot readers of `SET_PARTS`
 * (slot-match.ts) and the spelling the realizer and the glosser write (`spellCode`,
 * word-codes.ts) all read their set's row here, so a set comes into the table by gaining a row.
 * src/forms/ending-trade.test.ts, series-trade.test.ts, closed-trade.test.ts, role-trade.test.ts and vowel-trade.test.ts
 * trade them.
 */
import type { ROLE_LETTER_FORMS } from "../grammar/forms/role-letter.js";
import type { SetName } from "../grammar/sets.generated.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { Pos } from "../parse/types.js";

/** A set the code table may hold: a set of the grammar sets, or a form table read by code (the role letters). */
export type CodeSetName = SetName | (typeof ROLE_LETTER_FORMS)["name"];

/**
 * The part of a word a set's members spell:
 * - `word`: the whole word (`yem`, an act word), as written;
 * - `sense`: an overlay sense form after a role letter, a stem (a root or a join series) and an ending (`evum` in
 *   `thevum`), the ending held as the tree spells it;
 * - `rootEnding`: a one-root content word less its role letter, the root and the ending, held as the tree spells it, and a
 *   plural `-x` where the row says `plural` (`uwenx`);
 * - `series`: a join word's series (`oe` in `zoel`), as written;
 * - `ending`: a word's ending (`m`), as written, read as its job (`abstract`);
 * - `seriesEnding`: a join word's series and ending (`al` in `hal`), as written, read by the job its series and ending
 *   name (series-parts.ts);
 * - `hook`: a hook's form, or a hooked join's hook in its free form (`el` for the `e` of `zexual`), as written;
 * - `roleLetter`: a word's role letter (`z` in `zahelan`), as written, read as its job, so a
 *   word built from its front's job (`frontParts`, src/forms/built.ts) starts with the letter the inventory writes for it;
 * - `seamVowel`: the vowel or vowel pair of a stance, a reach, a pointer, a locus, a say word's answer or a tag (`a` in
 *   `guzemexal`), as written, read as its job. A word may hold several, each in a slot of its own (parts.ts), and one
 *   map trades them all (`slotSpelledAs`, respell.ts).
 */
export type CodePart = "word" | "sense" | "rootEnding" | "series" | "ending" | "seriesEnding" | "hook" | "roleLetter" | "seamVowel";

/** One set read by code. */
export type CodeSetRow = {
  readonly set: CodeSetName;
  readonly part: CodePart;
  /** The roles the set's members sit after, where a grammar row places them (`placedAfter`, src/forms/drill-sets.ts). */
  readonly after?: readonly Pos[];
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
 * the act words before the stance and polar words, and the hook sets in the order `HOOK_MEMBER_SETS` holds them. The number
 * markers (`form.numberMarker`, `parser.SPAN_ENDPOINT_KIND`) take no row: the word grammar gives the stem a spoken
 * marker's written twin, the `form.writtenMarker` member of its job (the number body's shape rows, shape-rows.ts), which
 * is the marker's code under any inventory, and the glosser spells it back by job (`spokenOfWritten`, number-marker.ts);
 * no part here is a marker.
 */
export const CODE_TABLE: readonly CodeSetRow[] = [
  { set: "closed.turn", part: "word", after: [ROLE.act] },
  { set: "closed.stance", part: "word", after: [ROLE.act] },
  { set: "closed.polar", part: "word", after: [ROLE.act] },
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
  { set: "parser.TIME_JOINS", part: "seriesEnding", after: [ROLE.adverb] },
  { set: "parser.JOIN_SERIES", part: "series" },
  // A kind join's series (`ua` in `zual`), a rank join's (`oe` in `zoel`) and a stand-in's vowel (`a` in `darl`).
  { set: "parser.KIND_SERIES", part: "series", same: "parser.JOIN_SERIES" },
  { set: "parser.RANK_SERIES", part: "series", same: "parser.JOIN_SERIES" },
  { set: "parser.STAND_IN_CONSTRUCTIONS", part: "series", same: "parser.JOIN_SERIES" },
  { set: "parser.WORD_ENDING_CONSTRUCTIONS", part: "ending", slot: false },
  // A slot names a role letter by `letters`, not by this set.
  { set: "form.roleLetter", part: "roleLetter", slot: false },
  // A slot names a seam vowel by the field that holds it (`pointerVowel`, `reach`), since a word may hold several.
  { set: "form.vowelSeries", part: "seamVowel", slot: false },
];
