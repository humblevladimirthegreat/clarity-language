// The solver's named functions: each `fn` a grammar row's `solve` names (src/grammar/), held to the code that writes
// that row. A row's `fn` is a name; this table is what ties the name to a function, so renaming or removing one fails
// `tsc` here, and solve-fns.test.ts checks every `fn` the rows name is a key. Nothing reads the table to call a
// function: the translator calls its code directly, and the table only holds the names to it.
import { fill } from "./solve.js";
import { hits } from "./solve-questions.js";
import { Translator } from "./translate.js";
import { although } from "./translate-although.js";
import { deniedAlways } from "./translate-body.js";
import { causeOf } from "./translate-cause.js";
import { hinge, nounCondition, nounHinge } from "./translate-conditions.js";
import { itemRules } from "./translate-condition-items.js";
import { clauseList, duringRules, excepted, resumedDetails, talkRules } from "./translate-links.js";
import { dropAsides } from "./translate-aside.js";
import { builtKind, prefixedKind } from "./translate-numeric.js";
import { feelingMarks, loneWrap } from "./translate-feeling.js";
import { filledAnswer } from "./translate-filled.js";
import { motiveRow, nounSakeOf, prescriptionRow, sakeRow } from "./translate-sake.js";
import { abilityOf } from "./translate-ability.js";
import { bidRow } from "./translate-bid.js";
import { climateOf } from "./translate-climate.js";
import { soResult } from "./translate-result.js";
import { marginRows } from "./translate-margin.js";
import { softWeRows } from "./translate-soft-we.js";
import { memberClaimsOf, toldRows } from "./translate-members.js";
import { hookedClaims } from "./translate-phrase-hooks.js";
import { recastActionOf, recastUnderwayOf } from "./translate-recast.js";
import { reciprocalOf } from "./translate-reciprocal.js";
import { phaseOf } from "./translate-phase.js";
import { underWaySection } from "./translate-under-way.js";
import { markRows } from "./translate-marks.js";
import { ownActOf, sentenceTerm } from "./translate-speech-acts.js";
import { channelFacts, groundsOf, reportedQuestion, wrapOf, zoneOf } from "./translate-say.js";

/** Any function, whatever it takes. */
type SolveFn = (...args: never[]) => unknown;

const methods = Translator.prototype;

/**
 * Each `fn` name a row's `solve` gives, against the function itself: a module's function by import, a `Translator`
 * method as `Translator.prototype[...]`. `excepted` is the function that carries out the `ul` / `um` exception
 * (translate-links.ts); translate-rows.ts sorts the hooks by that name.
 */
export const SOLVE_FNS: Readonly<Record<string, SolveFn>> = {
  "Translator.asOne": methods["asOne"],
  "Translator.body": methods["body"],
  "Translator.claim": methods["claim"],
  "Translator.finish": methods["finish"],
  "Translator.firstMention": methods["firstMention"],
  "Translator.members": methods["members"],
  "Translator.ranked": methods["ranked"],
  "Translator.sharedDetails": methods["sharedDetails"],
  "Translator.term": methods["term"],
  "Translator.verbJoin": methods["verbJoin"],
  abilityOf,
  although,
  bidRow,
  builtKind,
  causeOf,
  channelFacts,
  clauseList,
  climateOf,
  deniedAlways,
  dropAsides,
  duringRules,
  excepted,
  feelingMarks,
  fill,
  filledAnswer,
  groundsOf,
  hinge,
  hookedClaims,
  hits,
  itemRules,
  loneWrap,
  marginRows,
  markRows,
  softWeRows,
  memberClaimsOf,
  motiveRow,
  phaseOf,
  nounCondition,
  nounHinge,
  nounSakeOf,
  ownActOf,
  prefixedKind,
  prescriptionRow,
  recastActionOf,
  recastUnderwayOf,
  reciprocalOf,
  reportedQuestion,
  resumedDetails,
  sakeRow,
  sentenceTerm,
  soResult,
  talkRules,
  toldRows,
  underWaySection,
  wrapOf,
  zoneOf,
};
