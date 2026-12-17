// The realizer functions that stay (grammar-tables.md#functions-that-stay): each `prefer.realize` a grammar row gives
// (src/grammar/), held to the realizer code that makes that row's choice and to one line saying why the choice stays
// code. A row's `realize` is a name; this table is what ties the name to a function, so renaming or removing one fails
// `tsc` here, and realize-fns.test.ts checks every `realize` the rows give is a key and every key is given by a row.
// Nothing reads the table to call a function: the realizer calls its code directly, and the table only holds the names
// to it. Nothing imports this file but its test, so no realizer file can form a cycle through it.
import { actOrder, isGreeting } from "./acts.js";
import { speechActGloss, standInWords } from "./body-stand-in.js";
import { bodyPieces } from "./claim.js";
import { clauseJoinGloss, clauseOfItsOwn } from "./clause-join.js";
import { asideDetail } from "./details-aside.js";
import { islandGloss } from "./details-island.js";
import { likenessDetail, relationWord } from "./details-likeness.js";
import { extraNounDetail } from "./details-place.js";
import { rangeDetail } from "./details-range.js";
import { landmark, zoneGloss } from "./details.js";
import { unspecifiedMemberOf } from "./frames-binder.js";
import { hingeGloss } from "./frames-hinge.js";
import { placeStanceWords, sourceOf, standaloneJoinFrame } from "./frames-stance.js";
import { offsetGroundsOf } from "./grounds-offset.js";
import { topicLeaf } from "./link-linker.js";
import { linkerDenial, listGloss } from "./lists.js";
import { sharedNumberLeaf } from "./numbers.js";
import { saidPart } from "./replies.js";
import { clauseVerb } from "./terms-clause-verb.js";
import { literalRoleWord } from "./terms-literal.js";
import { pronounLeaf } from "./terms-pronoun.js";
import { quoteRoleWord, quoteVerbWord } from "./terms-quote.js";
import { liftRanges } from "./terms-range.js";
import { standInLeaf } from "./terms-stand-in.js";
import { beforeNounAdjectives, beforeNounRelations } from "./terms-thing.js";
import { barLeaf, joinRelationWord, plainWord, stemLabel, termHook, thingLeaf, verbWord } from "./terms.js";

/** Any function, whatever it takes. */
export type RealizeFn = (...args: never[]) => unknown;

/**
 * Why a choice stays code: `label`, the function writes the piece's word or
 * bracket (a gloss line, one form with no alternative); `condition`, it decides whether or which, by a test no field
 * holds; `rewrite`, it rebuilds the term before it is written.
 */
export type Reason = "label" | "condition" | "rewrite";

/**
 * A function that stays, with why. It is held by `fn`, or, when it lives outside `src/realize/` where a realizer file
 * may not import it (the allowlist in meaning.test.ts), by `site`, the repo path of the file that defines it; the test
 * holds a site entry's function by name.
 */
export type RealizeEntry = { reason: Reason; why: string } & ({ fn: RealizeFn; site?: never } | { site: string; fn?: never });

/** Each `prefer.realize` name a row gives, against its function and why it stays. */
export const REALIZE_FNS: Readonly<Record<string, RealizeEntry>> = {
  // ---- labels: the piece's word or bracket ----
  asideDetail: { fn: asideDetail, reason: "label", why: "an aside as `POS-ASIDE[…]`, its sentence written as a reading of its own by the whole realizer" },
  barLeaf: { fn: barLeaf, reason: "label", why: "a holder-seam bar's label, built from its `slot:bar` frame's gloss and party" },
  clauseJoinGloss: { fn: clauseJoinGloss, reason: "label", why: "a clause join as one bracket of its written clauses, the join word between each two" },
  clauseOfItsOwn: { fn: clauseOfItsOwn, reason: "label", why: "a join word with no clause before it, by its ending: its standalone job, or an unspecified clause on -r" },
  clauseVerb: { fn: clauseVerb, reason: "label", why: "a clause in a verb list as one bracket of its claim, written by the claim writer" },
  extraNounDetail: { fn: extraNounDetail, reason: "label", why: "an extra-noun hook and its landmark, a from-to pair as one bracket, a hook on -n as one name with its label" },
  hingeGloss: { fn: hingeGloss, reason: "label", why: "a hinge and its condition as one `bl-` word, a clause condition as its stand-in word; a hinge with none written bare" },
  islandGloss: { fn: islandGloss, reason: "label", why: "a scope island's bracket: its `/h/` binders, then its one noun phrase on the ending its new-member frame records" },
  isGreeting: { fn: isGreeting, reason: "label", why: "a greeting, or the speaker word's bare citation, written as the claim's bare named citation with no word of its own" },
  joinRelationWord: { fn: joinRelationWord, reason: "label", why: "a join relation on `/ɡ/` as the gloss of its job, then its `bl-` word" },
  landmark: { fn: landmark, reason: "label", why: "a landmark's `bl-` word, a list landmark's members each as `bl-` and its join as `b-`" },
  likenessDetail: { fn: likenessDetail, reason: "label", why: "a likeness on `/h/` as `h-like` with its degree words before it and its landmark after it" },
  listGloss: { fn: listGloss, reason: "label", why: "a list as its members in the reading's order, then its one join, then the shared words; an empty list as its standalone join" },
  plainWord: { fn: plainWord, reason: "label", why: "a plain word's leaf: a recast as `←` and its root's label, a hosted party as its `bl-` word, a role word on -r as its built label" },
  quoteRoleWord: { fn: quoteRoleWord, reason: "label", why: "a cite in a role as its letter and `[…]` around the quoted sentence, labelled by `citeGloss`" },
  quoteVerbWord: { fn: quoteVerbWord, reason: "label", why: "a cite in the verb slot, its frame left to the verb word" },
  rangeDetail: { fn: rangeDetail, reason: "label", why: "a same-role hook on -n and the two phrases it joins written as one name, the hook on -l" },
  relationWord: { fn: relationWord, reason: "label", why: "a relation overlay as `POS-GLOSS` with its landmark as a `bl-` word" },
  sharedNumberLeaf: { fn: sharedNumberLeaf, reason: "label", why: "a rank-join scale word by its scale label, for the marker `+` only" },
  sourceOf: { fn: sourceOf, reason: "label", why: "a channel's source or offset label as its `bl-` word; an unnamed source's -r join keeps `bl-`" },
  speechActGloss: { fn: speechActGloss, reason: "label", why: "a speech-act verb's leaf, from its link's vowels and ending" },
  standInWords: { fn: standInWords, reason: "label", why: "a stand-in clause's word on its letter (`/b/` or the role's), its clause written by the claim writer, an open link's unpicked detail" },
  stemLabel: { fn: stemLabel, reason: "label", why: "a listed hook compound's stem, labelled by the compound's row" },
  termHook: { fn: termHook, reason: "label", why: "a hook on a term, or a genitive a list's members share, as the hook's label and its landmark" },
  thingLeaf: { fn: thingLeaf, reason: "label", why: "a thing's leaf on its ending, a house-cast root on -r in a call or role by its built label" },
  topicLeaf: { fn: topicLeaf, reason: "label", why: "a topic word's leaf: an introduce on its noun's ending, a -r topic by the latest word's label" },
  verbWord: { fn: verbWord, reason: "label", why: "a verb's word: a list verb by its gloss, an ability vowel after the verb's own label" },
  zoneGloss: { fn: zoneGloss, reason: "label", why: "a contrary-to zone with its stance words in order, a held one on its holder's seam" },

  // ---- conditions: whether or which ----
  actOrder: { fn: actOrder, reason: "condition", why: "the body order the first act word sets, by its job: an asking word a question, a directing word a command, else a statement" },
  beforeNounAdjectives: { fn: beforeNounAdjectives, reason: "condition", why: "which plain adjectives go before the noun as `gl-`: those of a term that is the whole of a verbless body with nothing else after its noun, where a `/ɡ/` word ending the body would be the predicate" },
  beforeNounRelations: { fn: beforeNounRelations, reason: "condition", why: "which hosting relation words go before the noun as `gl-`: all but the last, and the last when a `/ɡ/` word follows" },
  bodyPieces: { fn: bodyPieces, reason: "condition", why: "a verb list with no `verbShared` link keeps an object read before the subject there, a test over the claim's links" },
  linkerDenial: { fn: linkerDenial, reason: "condition", why: "a sentence-initial `xun` written as the denial its stance frame says, when the frame's values match" },
  literalRoleWord: { fn: literalRoleWord, reason: "condition", why: "a mention's cite by `citeGloss` when the view reads its words as their own text, else by its payload" },
  offsetGroundsOf: { fn: offsetGroundsOf, reason: "condition", why: "whether a channel that hosts its offset writes a grounds clause after it, and which" },
  placeStanceWords: { fn: placeStanceWords, reason: "condition", why: "where each stance word goes: a holder on its host's seam, a late one in covering order, a channel with grounds last" },
  prefersNumberShorthand: { site: "src/parse/morph-gloss-labels.ts", reason: "condition", why: "whether a number's preferred writing is spelled out or the digit shorthand, by its stem" },
  standaloneJoinFrame: { fn: standaloneJoinFrame, reason: "condition", why: "a standalone stance join last in the body, or first when it covers a later frame" },

  // ---- rewrites: the term rebuilt ----
  liftRanges: { fn: liftRanges, reason: "rewrite", why: "a count's ranges lifted out of the term to follow its phrase at clause level, each marked so the count's leaf leaves it out" },
  itemOrder: { fn: bodyPieces, reason: "rewrite", why: "a verb list's item ends at its verb; a local of `bodyPieces` (claim.ts), the statement order rebuilt with the verb after `detailsAfter`" },
  pronounLeaf: { fn: pronounLeaf, reason: "rewrite", why: "a pointer or resume rewritten as what it names: the resume of its referent, the noun a new one copies, a pinned root" },
  saidPart: { fn: saidPart, reason: "rewrite", why: "a short reply rewritten as the parts it said; a lone `/w/` reply keeps its adjective as its own term" },
  standInLeaf: { fn: standInLeaf, reason: "rewrite", why: "a -rl stand-in bound to no term in its own sentence rewritten as its stand-in" },
  unspecifiedMemberOf: { fn: unspecifiedMemberOf, reason: "rewrite", why: "a join on -r with no items rewritten as its own new-member frame" },
};
