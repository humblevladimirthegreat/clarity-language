// The functions that stay: each `predicate` a grammar row gives (src/grammar/), held to the code that runs that row's
// rule and to one line saying why the rule stays code. A row's `predicate` is a name; this table is what ties the name
// to a function, so renaming or removing one fails `tsc` here, and predicate-fns.test.ts checks every `predicate` the
// rows give is a key and every key is given by a row. Nothing reads the table to call a function: the engines call
// their code directly (the parser's word, side and unit predicates through their tables in enforce-rows.ts), and the
// table only holds the names to it.
import { buildHeadTerm, hostedTerm } from "./read-terms.js";
import { sakeActLink } from "./read.js";
import { turnWord } from "../parse/ast-walk.js";
import { isBarStance, isHolderSeamW, isNonHostSeam, isZoneStance, markMentions } from "../parse/classify.js";
import { addFeelingHost, covaryingScales } from "../parse/construction-trace.js";
import { stackKind } from "../parse/enforce-act.js";
import { enforcePointer } from "../parse/enforce-binding.js";
import { enforceRecastPlace } from "../parse/enforce-recast.js";
import { clauseHasOneIsland, islandGroupHasNoDependent, islandGroupHasNoIsland, islandGroupIsWholeClause, islandHasBinder, PREDICATES, SIDE_PREDICATES } from "../parse/enforce-rows.js";
import {
  enforceBars,
  enforceDependentContent,
  enforceDirectiveRemarks,
  enforceFenceTag,
  enforceForcePair,
  enforceHingeStack,
  enforceHostedStandIn,
  enforceKindSingular,
  enforceOffsets,
  enforceRespectively,
  enforceRestrictorOccasion,
  enforceSayHost,
  enforceSaySpeaker,
  enforceShared,
  enforceGenericNumber,
  enforceTagHost,
  enforceTurnWordMods,
  enforceUnitList,
  enforceVerbContent,
  enforceVerbless,
  structureVisitor,
  wReplyHost,
} from "../parse/enforce-structure.js";
import { enforceLocks, enforceSameRoleEndings, enforceThousandsGroups, enforceTones, enforceUnpicked, enforceWord, isUnpickedJoinHost } from "../parse/enforce-word.js";
import { diagnoseParseError, enforceAsides, enforceCitationSentences, enforceCiteInsides, enforceIslandEdges, enforceOnePerRole, enforceResult, enforceSpanClosers, enforceTokens } from "../parse/enforce.js";
import { hookJob } from "../parse/hook-jobs.js";
import { classifySharedRole, fillAnswers, isQuestionForce, resolveVisitor } from "../parse/resolve.js";
import { verblessKind } from "../parse/verbless.js";
import { greetingHead, newMemberHead, orderPair } from "../parse/scope.js";
import { doubledVerbSlot } from "../parse/verb-items.js";

/** Any function, whatever it takes. */
type PredicateFn = (...args: never[]) => unknown;

/**
 * Why a rule stays code: `classifier`, it picks one of several outcomes by first match, and no field holds the order;
 * `reader`, it writes a reading (a term, a frame, a link, a class key), not a rejection; `resolve`, it is a rule of the
 * resolve stage, over the bindings, answers and turns the resolver works out; `field`, it waits on a field no row has
 * yet, which its `why` names.
 */
export type Stays = "classifier" | "reader" | "resolve" | "field";

/** A function that stays, with why. */
export interface PredicateEntry {
  fn: PredicateFn;
  stays: Stays;
  why: string;
}

/** Each `predicate` name a row gives, against its function and why it stays. */
export const PREDICATE_FNS: Readonly<Record<string, PredicateEntry>> = {
  // ---- classifiers: first match wins ----
  classifySharedRole: { fn: classifySharedRole, stays: "classifier", why: "the word after a join takes its role from the join's series, by a series-to-role table in code" },
  hookJob: { fn: hookJob, stays: "classifier", why: "a hook's job, from the units around it; first match wins, and the order has no field" },
  stackKind: { fn: stackKind, stays: "classifier", why: "two act words: the first stack row whose act condition holds, else a plain stack" },

  // ---- readers ----
  sakeActLink: { fn: sakeActLink, stays: "reader", why: "a lone sake word claims nothing, so it links to the reading before it, the act that met or hurt the sake, as a polar word's link does (`prevTo`)" },
  buildHeadTerm: { fn: buildHeadTerm, stays: "reader", why: "links singular *you* to the speaker's last call, and `awanx` to everyone the turn addresses" },
  addFeelingHost: { fn: addFeelingHost, stays: "reader", why: "whose stake a `bl-` after a feeling word is, by the urge's landmark (`family.locus`)" },
  covaryingScales: { fn: covaryingScales, stays: "reader", why: "two clauses on `xoel` / `xuol`, each with exactly one digitless number, read as amounts that rise together" },
  greetingHead: { fn: greetingHead, stays: "reader", why: "a bare left edge and one named citation whose head is not itself a greeting reading" },
  hostedTerm: { fn: hostedTerm, stays: "reader", why: "pushes the grounds link of a channel's `blarl`, key `slot:grounds`" },
  markMentions: { fn: markMentions, stays: "reader", why: "marks the words a mention marker takes, and gives the marker its lexical reading" },
  newMemberHead: { fn: newMemberHead, stays: "reader", why: "the phrase that brings in a new member, by its kind, gets a binder frame to the end of its sentence" },
  orderPair: { fn: orderPair, stays: "reader", why: "orders a holder over the host its seam sits on, by word shape" },
  turnWord: { fn: turnWord, stays: "reader", why: "the walk of a call or reaction with its modifiers; it hands the `w` words before a reaction to the visitor" },

  // ---- rules of the resolve stage ----
  fillAnswers: { fn: fillAnswers, stays: "resolve", why: "the reply after a fill-ask question fills its blank, its letters against the blank's across sentences, and a hooked `bl-` blank's hook (`replyHookMismatch`)" },
  isQuestionForce: { fn: isQuestionForce, stays: "resolve", why: "at the utterance's exit, a question tone on a turn whose act word is no question word sets the ask kind" },
  resolveVisitor: { fn: resolveVisitor, stays: "resolve", why: "every utterance gets a question type, `none` with no question act word" },
  verblessKind: { fn: verblessKind, stays: "resolve", why: "the kind of a verbless body, which no slot or shape states" },

  // ---- rules that wait on a field ----
  diagnoseParseError: { fn: diagnoseParseError, stays: "field", why: "an `onFailure` pattern that scans forward with a skip (`after` with `skip`) and names a rejection the parse stopped on" },
  doubledVerbSlot: { fn: doubledVerbSlot, stays: "field", why: "a `count` scope per verb item" },
  enforceBars: { fn: enforceBars, stays: "field", why: "a count over a list part's bars and its other items" },
  enforceCitationSentences: { fn: enforceCitationSentences, stays: "field", why: "a count over tokens (`Citation` tokens per sentence), which `Count.slot` does not read" },
  enforceDependentContent: { fn: enforceDependentContent, stays: "field", why: "a scope that names the dependent clause" },
  enforceDirectiveRemarks: { fn: enforceDirectiveRemarks, stays: "field", why: "a slot that leaves out a holder's host (F2)" },
  enforceFenceTag: { fn: enforceFenceTag, stays: "field", why: "a partner slot for the quantifier fence set and the previous list part's join" },
  enforceForcePair: { fn: enforceForcePair, stays: "field", why: "a count and an order on the left edge" },
  enforceHingeStack: { fn: enforceHingeStack, stays: "field", why: "a partner slot for the word right before, and an `except` that reads a gloss pair, not roots" },
  enforceHostedStandIn: { fn: enforceHostedStandIn, stays: "field", why: "a parser set of stand-in host kinds, and a slot that says *hosts a stand-in*" },
  enforceKindSingular: { fn: enforceKindSingular, stays: "field", why: "a field that relates a clause's subject, verb and predicate" },
  enforceLocks: { fn: enforceLocks, stays: "field", why: "a partner slot for a `bl-` host that takes a hooked join and a reach-seam word, and a hosted list closed by a `/b/` join" },
  enforceOffsets: { fn: enforceOffsets, stays: "field", why: "a number-body field *signed, not zero* (F3), and a slot over several sets (F4)" },
  enforceOnePerRole: { fn: enforceOnePerRole, stays: "field", why: "the hook exception in a per-role count over a unit list" },
  enforcePointer: { fn: enforcePointer, stays: "field", why: "a slot on the binding's antecedent (a role-pronoun root or a generic pronoun)" },
  enforceRecastPlace: { fn: enforceRecastPlace, stays: "field", why: "a slot on the binding's antecedent (the lexicon kind of its root)" },
  enforceRespectively: { fn: enforceRespectively, stays: "field", why: "a partner over another list's length and its join's series" },
  enforceResult: { fn: enforceResult, stays: "field", why: "the body's fragment, a body's minimum of units and the linker's topic effect" },
  enforceSameRole: { fn: SIDE_PREDICATES["enforceSameRole"]!, stays: "field", why: "a partner exception for a clause join before the hook" },
  enforceSameRoleEndings: { fn: enforceSameRoleEndings, stays: "field", why: "a field for *the sentence has a clause*, and a set of the same-role roots" },
  enforceRestrictorOccasion: { fn: enforceRestrictorOccasion, stays: "field", why: "a partner before that is one of a run on the host's letter, which a frame word or an earlier restrictor ends" },
  enforceSayHost: { fn: enforceSayHost, stays: "field", why: "a slot field for the say family's part and its reach" },
  enforceSaySpeaker: { fn: enforceSaySpeaker, stays: "field", why: "a slot for the say family's `v` part, and a scope for a statement with the speaker in its clause" },
  enforceShared: { fn: enforceShared, stays: "field", why: "a slot field for *not a scale number*" },
  enforceAsides: { fn: enforceAsides, stays: "field", why: "a field for the words inside an aside, which the outer parse reads as one word" },
  enforceIslandEdges: { fn: enforceIslandEdges, stays: "field", why: "a text-level field: a letter written against a brace, before any word exists" },
  enforceSpanClosers: { fn: enforceSpanClosers, stays: "field", why: "a text-level field: the raw text after a close-all `|`" },
  enforceCiteInsides: { fn: enforceCiteInsides, stays: "field", why: "a text-level field: the words inside a span, which the outer parse reads as one word, and the span's close marks" },
  enforceGenericNumber: { fn: enforceGenericNumber, stays: "field", why: "a slot that leaves out the kin numbers, and a number that is the claim itself" },
  enforceTagHost: { fn: enforceTagHost, stays: "field", why: "a slot on the package head that names a topic pronoun or a tag" },
  enforceThousandsGroups: { fn: enforceThousandsGroups, stays: "field", why: "a group-length field over a run of number groups" },
  enforceTokens: { fn: enforceTokens, stays: "field", why: "a token-type slot, and a position for the token before" },
  enforceTones: { fn: enforceTones, stays: "field", why: "an `afterTone` position with a token-type slot" },
  enforceTurnWordMods: { fn: enforceTurnWordMods, stays: "field", why: "a slot that names a number word or a writing span" },
  enforceUnitList: { fn: enforceUnitList, stays: "field", why: "a count per letter, and per verb item, over a unit list" },
  enforceUnpicked: { fn: enforceUnpicked, stays: "field", why: "`Slot.gl`, for the `/ɡ/` marker before or after a stand-in" },
  enforceVerbContent: { fn: enforceVerbContent, stays: "field", why: "a slot that says *holds the sentence after it*, and a scope that names the dependent clause" },
  enforceVerbless: { fn: enforceVerbless, stays: "field", why: "a position for the sentence before, and a clause-content test over a verbless body" },
  enforceWord: { fn: enforceWord, stays: "field", why: "the holder exception on `/th/` `-x`, and a slot field for a role compound's part consonant" },
  isBarStance: { fn: isBarStance, stays: "field", why: "a slot over overlay kinds, a say word's answer, a sake's horizon and a holder's host" },
  isHolderSeamW: { fn: isHolderSeamW, stays: "field", why: "a slot for where a seam sits, which takes a lexicon lookup of each cut of the root" },
  isNonHostSeam: { fn: isNonHostSeam, stays: "field", why: "a slot for where a seam sits, which takes a lexicon lookup of each cut of the root" },
  isSameRoleWord: { fn: PREDICATES["isSameRoleWord"]!, stays: "field", why: "a slot field that names a word's reading" },
  isUnpickedJoinHost: { fn: isUnpickedJoinHost, stays: "field", why: "a slot that names a hooked join or the tie on `-m`" },
  isPairReachLabel: { fn: PREDICATES["isPairReachLabel"]!, stays: "field", why: "a slot field for the reach vowel of a label-reach word and of a role compound" },
  pinsNoSense: { fn: PREDICATES["pinsNoSense"]!, stays: "field", why: "a slot field for the sense a resume is pinned to" },
  showsEndingTwice: { fn: PREDICATES["showsEndingTwice"]!, stays: "field", why: "a slot field for the letters a number is written with beside its mark" },
  isZoneStance: { fn: isZoneStance, stays: "field", why: "a slot over overlay kinds, a say word's answer and a reading" },
  clauseHasOneIsland: { fn: clauseHasOneIsland, stays: "field", why: "a count of islands at any depth of a clause's own units, run as the walk leaves the clause" },
  islandGroupHasNoDependent: { fn: islandGroupHasNoDependent, stays: "field", why: "a field for a stand-in's dependent in any clause of an island's clause group" },
  islandGroupHasNoIsland: { fn: islandGroupHasNoIsland, stays: "field", why: "a field for an island at any depth of an island's clause group" },
  islandGroupIsWholeClause: { fn: islandGroupIsWholeClause, stays: "field", why: "a field for which island holds a clause group, beside a count over the clause's units" },
  islandHasBinder: { fn: islandHasBinder, stays: "field", why: "a field for a binder at any depth of an island" },
  retiredChannelRoot: { fn: PREDICATES["retiredChannelRoot"]!, stays: "field", why: "a slot field that names a closed root" },
  retiredSomeone: { fn: PREDICATES["retiredSomeone"]!, stays: "field", why: "a slot field that names a closed root" },
  stanceLikelihoodRange: { fn: PREDICATES["stanceLikelihoodRange"]!, stays: "field", why: "a slot field that bounds a number body's value, a point, an exponent and groups included" },
  structureVisitor: { fn: structureVisitor, stays: "field", why: "a `joinShared` scope, for the rank-marker `/w/` number and the one-name `zol` / `zuol` frame it needs" },
  wReplyHost: { fn: wReplyHost, stays: "field", why: "a count over the sentence before" },
};
