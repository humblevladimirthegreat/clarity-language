// The grammar files the engines and the row check read, one per owning grammar page, or a family folder's files.
// Each entry is a file's `grammar` export (`import { grammar as joinRelations } from "./joins/relations.js";`).
import { writeTraitFiles } from "./expand.js";
import { grammar as causationBecause } from "./causation/because.js";
import { grammar as causationCore } from "./causation/core.js";
import { grammar as clauseCore } from "./clause/core.js";
import { grammar as clauseModifiers } from "./clause/modifiers.js";
import { grammar as comparativesArity } from "./comparatives/arity.js";
import { grammar as comparativesCore } from "./comparatives/core.js";
import { grammar as compounds } from "./compounds.js";
import { grammar as dependentsHinges } from "./dependents/hinges.js";
import { grammar as dependentsLinkers } from "./dependents/linkers.js";
import { grammar as dependentsStandInVowels } from "./dependents/stand-in-vowels.js";
import { grammar as dependentsStandIns } from "./dependents/stand-ins.js";
import { grammar as endings } from "./endings.js";
import { grammar as everyProgram } from "./every-program.js";
import { grammar as feelingsCore } from "./feelings/core.js";
import { grammar as feelingsMore } from "./feelings/more.js";
import { grammar as fillAsk } from "./fill-ask.js";
import { grammar as hinge } from "./hinge.js";
import { grammar as coreHooks } from "./hooks/core.js";
import { grammar as discourseHooks } from "./hooks/discourse.js";
import { grammar as inClauseHooks } from "./hooks/in-clause.js";
import { grammar as joinedHooks } from "./hooks/joined.js";
import { grammar as intentionAbility } from "./intention/ability.js";
import { grammar as intentionCore } from "./intention/core.js";
import { grammar as joinClauses } from "./joins/clauses.js";
import { grammar as joinListVerbs } from "./joins/list-verbs.js";
import { grammar as joinLists } from "./joins/lists.js";
import { grammar as joinRelations } from "./joins/relations.js";
import { grammar as joinStructure } from "./joins/structure.js";
import { grammar as joinUniversals } from "./joins/universals.js";
import { grammar as joinVerbs } from "./joins/verbs.js";
import { grammar as knowingChannels } from "./knowing/channels.js";
import { grammar as knowingCore } from "./knowing/core.js";
import { grammar as holder } from "./knowing/holder.js";
import { grammar as may } from "./knowing/may.js";
import { grammar as knowingMoods } from "./knowing/moods.js";
import { grammar as say } from "./knowing/say.js";
import { grammar as numbersCore } from "./numbers/core.js";
import { grammar as numbersExponents } from "./numbers/exponents.js";
import { grammar as numbersGenerations } from "./numbers/generations.js";
import { grammar as numbersMarkers } from "./numbers/markers.js";
import { grammar as numbersMeasures } from "./numbers/measures.js";
import { grammar as numbersRoles } from "./numbers/roles.js";
import { grammar as numbersSpecialValues } from "./numbers/special-values.js";
import { grammar as numericPrefixes } from "./numeric-prefixes.js";
import { grammar as shapeRows } from "./shape-rows.js";
import { grammar as plurality } from "./plurality.js";
import { grammar as predicationCore } from "./predication/core.js";
import { grammar as predicationReach } from "./predication/reach.js";
import { grammar as pronounsPointers } from "./pronouns/pointers.js";
import { grammar as pronounsResume } from "./pronouns/resume.js";
import { grammar as pronounsTags } from "./pronouns/tags.js";
import { grammar as questionsCore } from "./questions/core.js";
import { grammar as questionsPolar } from "./questions/polar.js";
import { grammar as relationsAsOf } from "./relations/as-of.js";
import { grammar as relationsCore } from "./relations/core.js";
import { grammar as relationsOfAndLocative } from "./relations/of-and-locative.js";
import { grammar as relationsSameRole } from "./relations/same-role.js";
import { grammar as residueContrary } from "./residue/contrary.js";
import { grammar as residueCore } from "./residue/core.js";
import { grammar as residuePhase } from "./residue/phase.js";
import { grammar as rolesCore } from "./roles/core.js";
import { grammar as rolesParts } from "./roles/parts.js";
import { grammar as reviews } from "./reviews.js";
import { grammar as restrictorsCore } from "./restrictors/core.js";
import { grammar as restrictorsOccasions } from "./restrictors/occasions.js";
import { grammar as sakesBars } from "./sakes/bars.js";
import { grammar as sakesCore } from "./sakes/core.js";
import { grammar as sakesStances } from "./sakes/stances.js";
import { grammar as speechFrames } from "./speech/frames.js";
import { grammar as speechMoreTurns } from "./speech/more-turns.js";
import { grammar as speechTone } from "./speech/tone.js";
import { grammar as speechTurns } from "./speech/turns.js";
import { grammar as sounds } from "./sounds.js";
import { grammar as spansCore } from "./spans/core.js";
import { grammar as spansIslands } from "./spans/islands.js";
import { grammar as spansWords } from "./spans/words.js";
import { grammar as topic } from "./topic.js";
import type { GrammarFile } from "./types.js";
import { grammar as wordReach } from "./word-reach.js";

/** A list of grammar files, each checked against the type alone: as one array literal, their literal types make a union past what `tsc` compares. */
function grammarFiles(...files: readonly GrammarFile[]): readonly GrammarFile[] {
  return files;
}

/** The grammar files as written, with their word-kind traits (`seats`, `endings`, `complementOf`, `retired`); the row check reads them. */
export const GRAMMAR_SOURCES: readonly GrammarFile[] = grammarFiles(
  joinRelations,
  joinLists,
  joinClauses,
  joinStructure,
  joinUniversals,
  joinVerbs,
  joinListVerbs,
  discourseHooks,
  coreHooks,
  inClauseHooks,
  joinedHooks,
  holder,
  everyProgram,
  may,
  say,
  knowingCore,
  knowingChannels,
  knowingMoods,
  residueCore,
  residueContrary,
  residuePhase,
  hinge,
  numericPrefixes,
  shapeRows,
  endings,
  sounds,
  clauseCore,
  clauseModifiers,
  speechTurns,
  speechMoreTurns,
  speechTone,
  speechFrames,
  dependentsStandIns,
  dependentsHinges,
  dependentsLinkers,
  dependentsStandInVowels,
  compounds,
  pronounsResume,
  pronounsPointers,
  pronounsTags,
  plurality,
  predicationCore,
  predicationReach,
  questionsCore,
  questionsPolar,
  spansCore,
  spansWords,
  spansIslands,
  causationCore,
  causationBecause,
  sakesCore,
  sakesStances,
  sakesBars,
  restrictorsCore,
  restrictorsOccasions,
  fillAsk,
  numbersCore,
  numbersRoles,
  numbersExponents,
  numbersGenerations,
  numbersSpecialValues,
  numbersMarkers,
  numbersMeasures,
  comparativesCore,
  comparativesArity,
  relationsCore,
  relationsOfAndLocative,
  relationsAsOf,
  relationsSameRole,
  rolesCore,
  rolesParts,
  intentionCore,
  intentionAbility,
  feelingsCore,
  feelingsMore,
  topic,
  wordReach,
  reviews,
);

/**
 * The grammar files, each with its word-kind traits written out (`writeTraitFiles`, expand.ts), so a reader that does
 * not expand its rows still reads the rows the traits stand for; set rows stay for `expandRows`.
 */
export const GRAMMAR_FILES: readonly GrammarFile[] = writeTraitFiles(GRAMMAR_SOURCES);
