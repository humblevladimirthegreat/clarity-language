/**
 * What a closed word is made of, by its job (grammar-tables.md#code-table). An act, stance or polar word is its role
 * letter, a join series and an ending (`yel`, `yom`, `yaol`), and a list verb's or join relation's sense form a series
 * and an ending (`an`): the data files spell each whole, so its parts are the parse of that spelling, read once
 * (`partsOf`). A bare restrictor of `parser.TIME_JOINS` (`al`) states its vowels and its ending, and its series is the
 * join series on those vowels. A trade of the series or of the endings respells such a word with its parts (respell.ts),
 * so no reading of it moves, and a word given another word's spelling has that word's parts. Any other closed word is a
 * stem and an ending (`stemParts`, `memberStemParts`). Uses no Node API, since the site bundles the parser.
 */
import { invariant } from "../assert.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { defaultFormInventory, type FormInventory, formOfJob, membersByJob, perInventory } from "./inventory.js";
import { type JobSet, memberCode, type MemberJob, memberJobs, memberOfCode, memberPart, memberSpelling } from "./set-jobs.js";
import { partAt } from "./tables.js";
import type { Ending, Series } from "../parse/types.js";

/** A word's series and ending, by job. */
export type SeriesParts = { readonly series: Series; readonly ending: Ending };

/** The endings a closed word takes, a hook apart: the four of one letter. */
const CLOSED_ENDINGS: readonly Ending[] = [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume];

/** The sets whose data file spells each member whole of a series and an ending. */
const PARSED_SETS = ["closed.turn", "closed.stance", "closed.polar", "overlay.listVerb", "overlay.joinRelation"] as const;

/** The sets whose words are a series and an ending: those above, and the bare restrictors, whose table states their parts. */
export const PARTS_SETS = ["parser.TIME_JOINS", ...PARSED_SETS] as const;

/** A set whose words are a series and an ending. */
export type PartsSet = (typeof PARTS_SETS)[number];

/** Whether each word of `set` is a series and an ending. */
export function isPartsSet(set: string): set is PartsSet {
  return (PARTS_SETS as readonly string[]).includes(set);
}

/**
 * Each series and ending an inventory can spell, by its spelling: alone, as a sense form (`an`), and after the act role
 * letter, as an act word (`yan`). A sense form starts with a vowel and an act word with a consonant, so no spelling is both.
 */
const partsBySpelling = perInventory((inventory): ReadonlyMap<string, SeriesParts> => {
  const act = memberSpelling("form.roleLetter", ROLE.act, inventory);
  return new Map(
    memberJobs("parser.JOIN_SERIES_CONSTRUCTIONS").flatMap((series) =>
      CLOSED_ENDINGS.flatMap((ending) => {
        const sense = `${memberSpelling("parser.JOIN_SERIES_CONSTRUCTIONS", series, inventory)}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, inventory)}`;
        return [[sense, { series, ending }], [`${act}${sense}`, { series, ending }]] as const;
      }),
    ),
  );
});

/** The join series made of `vowels`, by job: the one whose member of `parser.JOIN_SERIES` names them. */
function seriesOfVowels(vowels: MemberJob<"form.vowelSeries">): Series {
  const found = memberJobs("parser.JOIN_SERIES_CONSTRUCTIONS").find((series) => memberPart("parser.JOIN_SERIES_CONSTRUCTIONS", series, "form.vowelSeries") === vowels);
  invariant(found, () => `no join series is made of the vowels ${vowels}`);
  return found;
}

/** Each set's members' parts, by job, read once: the bare restrictors' from the parts their table states, the others' from the parse of the spelling their data file gives. */
const partsByJob = perInventory((inventory): Readonly<Record<PartsSet, ReadonlyMap<string, SeriesParts>>> => {
  const stated = new Map(memberJobs("parser.TIME_JOINS").map((job): [string, SeriesParts] => {
    const [vowels, ending] = [memberPart("parser.TIME_JOINS", job, "form.vowelSeries"), memberPart("parser.TIME_JOINS", job, "parser.WORD_ENDING_CONSTRUCTIONS")];
    invariant(vowels && ending, () => `parser.TIME_JOINS.${job} states no vowels and ending, as a bare restrictor is made of`);
    return [job, { series: seriesOfVowels(vowels), ending }];
  }));
  const parsed = <S extends (typeof PARSED_SETS)[number]>(set: S): Map<string, SeriesParts> =>
    new Map(memberJobs(set).map((job): [string, SeriesParts] => {
      const form = memberSpelling(set, job, inventory);
      const found = partsBySpelling(inventory).get(form);
      invariant(found, () => `inventory ${inventory.name}: ${set}.${job} (${form}) is no join series and ending`);
      return [job, found];
    }));
  return {
    "parser.TIME_JOINS": stated,
    "closed.turn": parsed("closed.turn"),
    "closed.stance": parsed("closed.stance"),
    "closed.polar": parsed("closed.polar"),
    "overlay.listVerb": parsed("overlay.listVerb"),
    "overlay.joinRelation": parsed("overlay.joinRelation"),
  };
});

/** The parts of the members of `set`, by job. */
function partsOfSet(set: PartsSet): ReadonlyMap<string, SeriesParts> {
  // default inventory: a member's parts are the tree's, and a traded inventory moves its spelling alone
  return partsByJob(defaultFormInventory())[set];
}

/** The parts of the member of `set` whose job is `job`; undefined for a job the set does not have. */
export function partsOf(set: PartsSet, job: string): SeriesParts | undefined {
  return partsOfSet(set).get(job);
}

/** The first of `sets` with a member whose parts are `series` and `ending`, and that member's job; undefined when none has. */
export function jobOfParts(sets: readonly PartsSet[], series: Series, ending: Ending): { set: PartsSet; job: string } | undefined {
  for (const set of sets) {
    for (const [job, found] of partsOfSet(set)) {
      if (found.series === series && found.ending === ending) return { set, job };
    }
  }
  return undefined;
}

/** A closed word's stem, as written, its ending by job, and whether the plural mark follows. */
export type StemParts = { readonly stem: string; readonly ending: Ending; readonly plural: boolean };

/**
 * The parse of a stem and one of the four endings a closed word takes, as `inventory` spells them (`uwen`, `evum`, and
 * `uwenx` with the plural mark); undefined for text that is no such word, one on a composed ending among them.
 */
export function stemParts(form: string, inventory: FormInventory): StemParts | undefined {
  const mark = memberSpelling("form.pluralMark", "plural", inventory);
  const plural = form.endsWith(mark);
  const body = plural ? form.slice(0, -mark.length) : form;
  const found = partAt(body, "end", membersByJob(inventory, "parser.WORD_ENDING_CONSTRUCTIONS"));
  const ending = CLOSED_ENDINGS.find((job) => job === found?.job);
  return found && ending && { stem: body.slice(0, -found.form.length), ending, plural };
}

/** The parts of the member of `set` whose job is `job`, a stem and a one-letter ending (a pronoun, an overlay's sense form): the parse of the spelling its data file gives. */
export function memberStemParts(set: string, job: string): StemParts {
  // default inventory: a member's parts are the tree's, and a traded inventory moves its spelling alone
  const tree = defaultFormInventory();
  const form = formOfJob(tree, set, job);
  const parts = stemParts(form, tree);
  invariant(parts, () => `${set}.${job} (${form}) is no stem and one-letter ending`);
  return parts;
}

/** A series set's jobs by series (`parser.STAND_IN_CONSTRUCTIONS`: `and` → `that`), whose members name theirs by `same`; throws on one that names none. */
export function jobsBySeries<S extends JobSet>(set: S): ReadonlyMap<Series, MemberJob<S>> {
  return new Map(memberJobs(set).map((job) => [memberOfCode("parser.JOIN_SERIES_CONSTRUCTIONS", memberCode(set, job)), job]));
}
