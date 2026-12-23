/**
 * The series and ending a whole-spelled join word carries, by its job (grammar-tables.md#code-table): a member of a set
 * that spells each of its words whole, though its letters are a join series and an ending: a bare restrictor of
 * `parser.TIME_JOINS` (`al`), an act, stance or polar word (`yel`, `yom`, `yaol`), and a list verb's or join
 * relation's sense form (`an`). Such a set keeps its spellings when the series or the endings trade, so a word of it is
 * never cut into parts by its letters: its job, found by its spelling, names its parts here, and a trade of the set
 * itself moves which spelling carries them. Uses no Node API, since the site bundles the parser.
 */
import { JOIN_SERIES_CONSTRUCTIONS_FORMS } from "../grammar/forms/join-series-constructions.js";
import type {
  ClosedPolarJob,
  ClosedStanceJob,
  ClosedTurnJob,
  OverlayJoinRelationJob,
  OverlayListVerbJob,
  ParserTimeJoinsJob,
} from "../grammar/sets.generated.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { memberJob } from "./set-jobs.js";
import type { FormTable } from "../grammar/types.js";
import type { Ending, Series } from "./types.js";

/** A whole-spelled word's series and ending, by job. */
export type SeriesParts = { readonly series: Series; readonly ending: Ending };

const parts = (series: Series, ending: Ending): SeriesParts => ({ series, ending });

/** Each whole-spelled set's members' parts, by job: as the tree spelled them when these sets were first read by job. */
const PARTS = {
  "parser.TIME_JOINS": {
    never: parts(SERIES.and, ENDING.concrete),
    neverAsFarAsKnown: parts(SERIES.and, ENDING.abstract),
    always: parts(SERIES.everythingBut, ENDING.concrete),
    usually: parts(SERIES.everythingBut, ENDING.abstract),
    sometimes: parts(SERIES.and, ENDING.resume),
    anytime: parts(SERIES.orExactlyOne, ENDING.resume),
    someOtherTime: parts(SERIES.not, ENDING.resume),
    preferredTime: parts(SERIES.rankMore, ENDING.resume),
  } satisfies Record<ParserTimeJoinsJob, SeriesParts>,
  "closed.turn": {
    command: parts(SERIES.rankMore, ENDING.concrete),
    prohibition: parts(SERIES.not, ENDING.concrete),
    question: parts(SERIES.orExactlyOne, ENDING.concrete),
    statement: parts(SERIES.and, ENDING.concrete),
  } satisfies Record<ClosedTurnJob, SeriesParts>,
  "closed.stance": {
    asThingsStand: parts(SERIES.and, ENDING.resume),
    forWhatItsWorth: parts(SERIES.and, ENDING.abstract),
    holdOff: parts(SERIES.not, ENDING.resume),
    justChecking: parts(SERIES.orExactlyOne, ENDING.resume),
    please: parts(SERIES.rankMore, ENDING.abstract),
    pleaseDont: parts(SERIES.not, ENDING.abstract),
    untilToldOtherwise: parts(SERIES.rankMore, ENDING.resume),
  } satisfies Record<ClosedStanceJob, SeriesParts>,
  "closed.polar": {
    accept: parts(SERIES.andOr, ENDING.concrete),
    acceptForNow: parts(SERIES.andOr, ENDING.resume),
    acceptReluctantly: parts(SERIES.andOr, ENDING.abstract),
    complicated: parts(SERIES.everythingBut, ENDING.abstract),
    no: parts(SERIES.rankLess, ENDING.concrete),
    noForNow: parts(SERIES.rankLess, ENDING.resume),
    notApplicable: parts(SERIES.everythingBut, ENDING.concrete),
    notApplicableForNow: parts(SERIES.everythingBut, ENDING.resume),
    passForNow: parts(SERIES.equalRank, ENDING.resume),
    ratherNotSay: parts(SERIES.equalRank, ENDING.abstract),
    refuse: parts(SERIES.equalRank, ENDING.concrete),
    rejectForNow: parts(SERIES.anythingBut, ENDING.resume),
    rejectOption: parts(SERIES.anythingBut, ENDING.concrete),
    rejectOptionSoftly: parts(SERIES.anythingBut, ENDING.abstract),
    thinkNot: parts(SERIES.rankLess, ENDING.abstract),
    thinkSo: parts(SERIES.inOrder, ENDING.abstract),
    wonder: parts(SERIES.orExactlyOne, ENDING.abstract),
    yes: parts(SERIES.inOrder, ENDING.concrete),
    yesForNow: parts(SERIES.inOrder, ENDING.resume),
  } satisfies Record<ClosedPolarJob, SeriesParts>,
  "overlay.listVerb": {
    bars: parts(SERIES.anythingBut, ENDING.named),
    chooses: parts(SERIES.orExactlyOne, ENDING.named),
    denies: parts(SERIES.not, ENDING.named),
    deprioritizes: parts(SERIES.rankLess, ENDING.named),
    equates: parts(SERIES.equalRank, ENDING.named),
    excludes: parts(SERIES.everythingBut, ENDING.named),
    includes: parts(SERIES.and, ENDING.named),
    picks: parts(SERIES.andOr, ENDING.named),
    prioritizes: parts(SERIES.rankMore, ENDING.named),
    startsWith: parts(SERIES.inOrder, ENDING.named),
  } satisfies Record<OverlayListVerbJob, SeriesParts>,
  "overlay.joinRelation": {
    against: parts(SERIES.not, ENDING.named),
    anythingBut: parts(SERIES.anythingBut, ENDING.named),
    deprioritize: parts(SERIES.rankLess, ENDING.named),
    include: parts(SERIES.and, ENDING.named),
    onAPar: parts(SERIES.equalRank, ENDING.named),
    openTo: parts(SERIES.andOr, ENDING.named),
    prioritize: parts(SERIES.rankMore, ENDING.named),
    soleFor: parts(SERIES.orExactlyOne, ENDING.named),
    startWith: parts(SERIES.inOrder, ENDING.named),
    without: parts(SERIES.everythingBut, ENDING.named),
  } satisfies Record<OverlayJoinRelationJob, SeriesParts>,
} as const;

/** A set whose words are spelled whole of a series and an ending. */
export type PartsSet = keyof typeof PARTS;

/** The sets whose words are spelled whole of a series and an ending. */
export const PARTS_SETS: readonly PartsSet[] = Object.keys(PARTS) as PartsSet[];

/** Whether `set` spells its words whole of a series and an ending. */
export function isPartsSet(set: string): set is PartsSet {
  return Object.hasOwn(PARTS, set);
}

/** The parts of the member of `set` whose job is `job`; undefined for a job the set does not have. */
export function partsOf(set: PartsSet, job: string): SeriesParts | undefined {
  const members: Readonly<Record<string, SeriesParts>> = PARTS[set];
  return Object.hasOwn(members, job) ? members[job] : undefined;
}

/** The first of `sets` with a member whose parts are `series` and `ending`, and that member's job; undefined when none has. */
export function jobOfParts(sets: readonly PartsSet[], series: Series, ending: Ending): { set: PartsSet; job: string } | undefined {
  for (const set of sets) {
    for (const [job, found] of Object.entries(PARTS[set] as Readonly<Record<string, SeriesParts>>)) {
      if (found.series === series && found.ending === ending) return { set, job };
    }
  }
  return undefined;
}

const SERIES_OF_SAME: ReadonlyMap<string, Series> = new Map(JOIN_SERIES_CONSTRUCTIONS_FORMS.members.map(({ same, job }) => [same, memberJob("parser.JOIN_SERIES_CONSTRUCTIONS", job)]));

/**
 * A series set's jobs by series (`parser.STAND_IN_CONSTRUCTIONS`: `and` → `that`): each member names its series by
 * `same`; throws on a member that names none.
 */
export function jobsBySeries(table: FormTable): ReadonlyMap<Series, string> {
  return new Map(
    table.members.map((member) => {
      const series = "same" in member && typeof member.same === "string" ? SERIES_OF_SAME.get(member.same) : undefined;
      if (series === undefined) throw new Error(`${table.name}.${member.job} names no series by same`);
      return [series, member.job];
    }),
  );
}
