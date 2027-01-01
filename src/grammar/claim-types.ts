// The types of what a grammar file says beside its rows: the claims and the words they try, the verdicts on prose, the
// sound rows and the agent summary sentences; and of the form tables, job lists and dimension tables.
import type { VowelJob } from "../forms/vowel-parts.js";
import type { Pos, Series } from "../parse/types.js";
import type { RejectionId } from "./ids.generated.js";
import type { SetJobs } from "./jobs.generated.js";
import type { Slot, Cite, Cites, OwnedText, Ending } from "./types.js";
import type { WORD_GROUPS } from "./word-groups.js";

// ---- claims (grammar-tables.md#claims) ----

/** Ageben text with one gap, `…`, that a fill's words stand in. */
export type Frame = `${string}…${string}`;

/** The slot fields a word on its own has: a unit's fields and a hook's job are its site's to give. */
type WordFields = Omit<Slot, "unit" | "hosts" | "job">;

/** A slot as a claim writes it: with a `set`, `root` and `roots` take that set's jobs alone, so a member it lacks is a type error. */
export type WordSlot =
  | { [S in keyof SetJobs]: Omit<WordFields, "set" | "root" | "roots"> & { set: S; root?: SetJobs[S]; roots?: readonly SetJobs[S][] } }[keyof SetJobs]
  | (Omit<WordFields, "set"> & { set?: never });

/** Where a frame puts a word: under a role letter, as a hosted `bl-` word, as a `gl-` word before its noun, or `bare`, with no letter of its own (a citation, a hook, or a word after a letter the frame writes: `x…`). */
export type Place = Pos | "hosted" | "beforeNoun" | "bare";

/**
 * A slot as a group writes it. `feelingTail` names roots by how their letters read after a sake root and `th`: those of a
 * feeling tail on one of these stance vowels (`ale`, in `guwathalel`), which the forms spell (`groupOf`, claim-words.ts).
 */
export type GroupSlot = WordSlot & { feelingTail?: readonly VowelJob[] };

/**
 * A group of words that sentences speak of (src/grammar/word-groups.ts), so that *any noun* is tried on the same nouns
 * wherever it stands. It holds only words that some sentence takes: a word refused wherever it stands is in `except`.
 */
export type WordGroup = {
  /** What the pages call it after *any*, *every*, *all*, *each*, *no* or *other* (`noun`, `` `/th/` word ``). */
  phrases: readonly string[];
  /** Where its words stand: a pick says which (`as`), unless there is one. */
  places: readonly Place[];
  /** The slot that picks its words out, whatever the place. */
  pick: GroupSlot;
  /** Words `pick` takes in that belong to no sentence, or to another group. */
  except?: readonly GroupSlot[];
};

/** A word group, by its id. */
export type GroupId = keyof typeof WORD_GROUPS;

/** What narrows a group in one claim: a slot, and the words of the claim's sentence that say so. A limit that leaves only forms the sentence names in backticks needs no `said`. */
export type Limit = WordSlot & { said?: string };

/** The words of a group in one place of the frame, `only` those its limits leave. */
export type GroupPick = { [G in GroupId]: { group: G; as?: (typeof WORD_GROUPS)[G]["places"][number]; only?: readonly Limit[] } }[GroupId];

/** A word in a frame's gap: any of a group, or one word, which its slot picks out alone and which is part of the frame. */
export type WordPick = GroupPick | WordSlot;

/** What goes in a frame's gap: one word, or two or more in a row. */
export type Fill = WordPick | readonly [WordPick, WordPick, ...WordPick[]];

/**
 * Words of a claim's fills that the parser takes and the solver can't answer for, with the reason. `says` tells that the
 * solver answers *no* to what the claim says follows, and rightly, since the sentence does not speak of these words.
 */
export type Unanswered = WordSlot & { why: string; says?: "no" };

/**
 * What a `refused` claim gives as `by` when no rejection id names the refusal, since one word of the text is at fault:
 * `noWord` when the word grammar has no shape for it, `notInDictionary` when only the dictionary lacks it.
 */
export type WordFault = "noWord" | "notInDictionary";

/** What a claim the build tries holds beside its frames: `leftOut` lists the rules whose refusals leave a word out. */
type Tried = { fill: Fill[]; leftOut?: RejectionId[]; pending?: string };

/**
 * What a sentence of a page says of the grammar, as data the build runs (src/grammar/claims.ts). `cite` quotes the
 * whole sentence, or several that follow each other. A word the parser refuses breaks the claim, unless the refusal is
 * by a rule `leftOut` lists, or for the first of two frames `firstLeavesOut`. `pending` keeps a claim that is false
 * until the user rules which side changes, with the reason; a pending claim that comes true fails.
 *
 * A `refused` claim by a {@link WordFault} holds when that is the fault of the same one word of the frame with every
 * fill (`g~+m`, `z…rl`), and every other word of the text is a word. A text refused by a rejection id breaks it.
 *
 * With `notFollows` the claim says that a sentence does not follow from `given`: `answer` is `"unknown"` when `given`
 * leaves it open and `"no"` when `given` rules it out. `yesFrom` is a text that it does follow from, which shows that
 * the solver can read the question at all.
 *
 * With `widen` the solver is asked with its switch of that name on: a compound, or a numeric prefix that keeps the kind,
 * is also the kind its last root names. A claim whose answers need no such step fails.
 */
export type Claim = { cite: Cite } & (
  | ({ works: Frame } & Tried)
  | ({ refused: Frame; by: RejectionId | WordFault } & Tried)
  | ({ worksIn: Frame; soWorksIn: Frame; firstLeavesOut?: RejectionId[] } & Tried)
  | ({ given: Frame; follows: string; widen?: true; unanswered?: Unanswered[] } & Tried)
  | ({ given: string; notFollows: string; answer: "unknown" | "no"; yesFrom: string; widen?: true; unanswered?: Unanswered[] } & ({ given: Frame } | { notFollows: Frame }) & Tried)
  | { untestable: string }
);

/**
 * The registry entry of a rejection id that the parser raises from code and that no row carries, so the id keeps no
 * status until it is ruled (a row with a cite would rule it). When a row comes to carry the id, the row takes the
 * `message` and this entry goes: the row check fails an id that a row carries and that this list also holds.
 */
export type UnruledMessage = { id: string; message: string; messageAt: string };

/** One page sentence with an absolute that no row backs: its anchor, its quote (checked like a cite), and why. */
export type ProseVerdict = { anchor: string; quote: string; why: string };

/** The pages a file judges (`page.md`), and its noise and pending entries on them. */
export type JudgedVerdicts = { judged: string[]; noise: ProseVerdict[]; pending: ProseVerdict[] };

/** What a sound row's rule is of: a `letter` and its sounds, a `syllable`, `stress`, vowel `pitch`, `timing` (beats, holds and silence), the `voice` a listener goes by, a letter `name`, or `song`. */
export const SOUND_KINDS = ["letter", "syllable", "stress", "pitch", "timing", "voice", "name", "song"] as const;

export type SoundKind = (typeof SOUND_KINDS)[number];

/**
 * One rule of sound or singing (grammar-tables.md#rows). The parser reads written forms, so no engine reads the row and
 * it has no witnesses: its cites hold it to the page, and the sections its cites name take its sentence in their
 * summaries (`soundText`, src/grammar/summary-homes.ts).
 */
export type SoundRow = {
  /** `sound.` and a name in camelCase, unique across the files. */
  id: string;
  of: SoundKind;
  /** The case the rule is for, where it holds only there. */
  when?: string;
  /** What you say, or what a listener hears. */
  rule: string;
  /** What the rule gives each form or part it covers, in the order the page has them. */
  each?: { form: string; says: string }[];
  /** What follows from the rule. */
  so?: string;
  examples?: string[];
  /** The first is where the row sits. */
  cite: Cites;
};

/**
 * What a noise sentence is about (grammar-tables.md#owned-text), a closed list: `reading` what a form means, `advice` which accepted form to choose, `contrast` a near miss set against another form, `pointer` where
 * to look and nothing more, `sound` a rule of sound or singing, `lexicon` a fact of the root or the word, and `remark`
 * the rest: a term defined, a section's overview, a usage note that chooses between no forms.
 */
export const NOISE_KINDS = ["reading", "advice", "contrast", "pointer", "sound", "lexicon", "remark"] as const;

export type NoiseKind = (typeof NOISE_KINDS)[number];

/**
 * A summary sentence no row states, which its file owns: `kind` says whether it states a rule no field can state yet
 * (`pending`) or no rule of form (`noise`, with what it is `about`), and `why` how it is so. `home` names the data
 * home that is to replace the sentence, as an order list names it (src/grammar/summary-homes.ts), or `drop` for one
 * that goes with nothing in its place: the sentence still renders, until the user has reviewed the two.
 */
export type UnbackedText = OwnedText & ({ kind: "pending"; why: string; home?: string } | { kind: "noise"; about: NoiseKind; why: string; home?: string });

/**
 * The order of a section's summary sentences, each named `OWNER`, with `#NAME` where the sentence has a `name` and
 * ` (FILE)` where another file holds it. OWNER is a row's id, `family F`, `pair OVER/UNDER`, `noise` or `pending`. One
 * list names every sentence of the section, whichever files own them.
 */
export type SummaryOrder = { anchor: string; order: string[] };

/**
 * What a file says of the stage pages' agent summaries, beside its rows' `agentText`: `texts`, the sentences no row
 * states, and `order`, the order list of each section of the pages it orders. One file orders a page.
 */
export type SummaryTexts = { texts: UnbackedText[]; order: SummaryOrder[] };

/** One cell of the arity grid (`joins/arity.ts`): a phrase join word's reading with one item before it, or none. */
export type ArityCell = {
  /** The join series, by its job (`and`, `everythingBut`, …; `SERIES`). */
  series: Series;
  ending: Extract<Ending, "concrete" | "abstract" | "named" | "resume">;
  /** How many items come before the join. */
  items: 0 | 1;
  /** What the cell does, in the words of the page that teaches it (*closed add of one*). */
  use: string;
  /** The English reading, as Markdown. */
  english: string;
  /** What a SHARED word right after the join makes of it, as Markdown (`scale → superlative`). */
  shared?: string;
  /** A fixed phrase: a reading the vowel and the ending don't give. Its `cite` is the sentence that teaches it. */
  idiom?: true;
  /** The sentence that teaches the cell, on a fixed phrase or a cell that departs from a rule (its `exceptionTo`). */
  cite?: Cite;
  /** Where the cell is first taught: B on joins.md, I on set-joins.md or rank-joins.md. */
  stage: "B" | "I";
};

/**
 * A member of a form table: its job (an English id in camelCase, unique in its table, never the spelling), and either
 * its spelling (`form`, this table spells it), the member of another set that spells it (`same`, `"<set>.<job>"`:
 * `"closed.turn.command"`, `"parser.JOIN_SERIES.and"`), or the parts it is made of (`parts`), in the order the word
 * spells them, each written as a sequence tag writes one (src/forms/form-tag.ts): a member's `"<set>.<job>"`, or letters
 * no member owns in single quotes (`"'elaze'"`). A member made of parts is spelled by joining them, so it follows a
 * trade of any of them, and it has a code of its own, also when it has one part. With `part: "rootEnding"` the member is
 * the root and the ending of the closed word `same` names (`xahom`: `aho` and **-m**), the parts after the role letter in
 * that word's parse, so its data file stays the one place that spells it. With `written` the member has a written twin
 * too, the member of a `written` table with the same job (`"form.writtenMarker.plus"` beside `"form.numberMarker.plus"`):
 * the set holds both spellings, and an inventory the spoken one. `src/forms/tables.ts` resolves members to spellings.
 */
export type FormMember = { job: string; form: string } | { job: string; same: string; part?: "rootEnding"; written?: string } | { job: string; parts: readonly string[] };

/**
 * A form table under `src/grammar/forms/`: an inventory of spellings, each written once. A table named `parser.*` is
 * the set of that name (the parser export reads it); one named `form.*` is a part other tables and the shape rows name.
 * A `written` table holds the shorthand's glyphs (`#-`, `e-`, `%*`): each member writes the spoken form of its job, and
 * the forms drill holds every member back, since an inventory spells what is said.
 */
export type FormTable = { name: `parser.${string}` | `form.${string}`; written?: true; members: readonly FormMember[] };

/**
 * A job list under `src/grammar/forms/`: members of another set, picked out by the jobs they have there. It spells
 * nothing and has no code; `src/forms/job-lists.ts` resolves it. It names one set and its jobs, one set and the ending
 * its members are made with (`where`, a filter on a member's parts), or each of several sets with its jobs.
 */
export type JobList =
  | { name: FormTable["name"]; of: string; jobs: readonly string[] }
  | { name: FormTable["name"]; of: string; where: { ending: Ending | readonly Ending[] } }
  | { name: FormTable["name"]; of: readonly { set: string; jobs: readonly string[] }[] };

/**
 * A family's literal dimension table (`src/grammar/<family>/dimensions.ts`, or `<family>-dimensions.ts` beside a family
 * of one file; docs/meta/design-search.md#dimensions):
 * a paradigm over the members of some sets of the family's rows, and for each dimension the exponents of a spelling it
 * reads (`letter`, `vowels`, `ending`) and the English of each value they spell, where the sets' jobs do not show it.
 * A value of the ending alone is named by the ending's job (`named`), with ` plural` for the plural mark after it.
 */
export type DimensionTable = {
  paradigm: string;
  sets: readonly string[];
  dimensions: readonly { name: string; exponents: readonly ("letter" | "vowels" | "ending")[]; values: Readonly<Record<string, string>> }[];
};
