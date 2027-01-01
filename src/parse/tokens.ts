/**
 * The sentence parser's token types and how a word gets one. No token has a pattern: each classified word or surface
 * atom becomes a token by its class ({@link classifyTokenBranch}), and `markContext` later retypes some words by their
 * neighbors into the leaf types declared here.
 */

import { createToken, type IToken, Lexer, type TokenType } from "chevrotain";
import { writtenLength } from "../forms/word-reads.js";

import type { LexWord, Pos, PunctKind } from "./types.js";
import { isAsOfOverlay, isClauseAdverb, isStandIn, STAND_IN_SERIES } from "./classify.js";
import { isTopicCompound } from "./linkers.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";

/** Non-word surface atoms peeled before Peggy. */
export type SurfaceAtom =
  | { kind: "islandEdge"; open: boolean }
  | { kind: "tone"; mark: string; attached: boolean }
  | { kind: "punct"; punct: PunctKind };

/** What a token carries: the classified word, or the surface atom it stands for. */
export type TokenPayload = LexWord | SurfaceAtom;

/** A Chevrotain token type; every Ageben token type is matched by its class, never by a pattern. */
export type AgebenTokenType = ReturnType<typeof createToken>;

function wordToken(name: string, categories: AgebenTokenType[] = []): AgebenTokenType {
  return createToken({ name, pattern: Lexer.NA, categories });
}

/** Either edge of a scope island (`{` or `}`). */
export const IslandEdge = wordToken("IslandEdge");
/** The `{` that opens a scope island. */
export const IslandOpen = wordToken("IslandOpen", [IslandEdge]);
/** The `}` that closes a scope island. */
export const IslandClose = wordToken("IslandClose", [IslandEdge]);
/** The `.` that ends a sentence. */
export const Period = wordToken("Period");
/** The `?` that ends a sentence. */
export const QMark = wordToken("QMark");
/** The `!` that ends a sentence. */
export const Bang = wordToken("Bang");
/** Tone mark (prosody only); checked and removed before the sentence grammar runs. */
export const Tone = wordToken("Tone");

/** A `/z/` join word, which closes a list of `/z/` nouns. */
export const JoinZ = wordToken("JoinZ");
/** A `/d/` join word, which closes a list of `/d/` nouns. */
export const JoinD = wordToken("JoinD");
/** A `/b/` join word, which closes a list of `/b/` nouns. */
export const JoinB = wordToken("JoinB");
/** A `/ɡ/` join word, which closes a list of adjectives. */
export const JoinG = wordToken("JoinG");
/**
 * A `/ɡ/` join word that closes the adjectives on the lone landmark of an `/h/` or `/th/` word (`hewem blodozel gelazem gamahum gal`,
 * longer-chains.md#complex-chaining). Set by `markContext`. After a `/ɡ/` relation word the join closes that word's own row, so it stays a {@link JoinG}.
 */
export const HostedJoinG = wordToken("HostedJoinG");
/** A `/w/` join word. */
export const JoinW = wordToken("JoinW");
/** An `/h/` or `/th/` join word. Only a stance `/th/` join stands alone (`thul`); a bare `/h/` join only closes a list. */
export const JoinH = wordToken("JoinH");
/** An `/h/` join word, which only closes a list of adverbs. */
export const JoinHPlain = wordToken("JoinHPlain", [JoinH]);
/** A `/th/` stance join word, which may stand alone. */
export const JoinTh = wordToken("JoinTh", [JoinH]);
/** A `/v/` join word; `markContext` gives each one a leaf type, {@link JoinVEnd} or {@link JoinVMore}. */
export const JoinV = wordToken("JoinV");
/** An `/x/` join word, which goes between clauses (joins.md § clause joins). */
export const JoinX = wordToken("JoinX");

/** A `/z/` content word (the doer slot). */
export const Z = wordToken("Z");
/** A `/d/` content word (the undergoer slot). */
export const D = wordToken("D");
/** A `/b/` content word (the extra-party slot); `markContext` retypes one that completes the word before it. */
export const B = wordToken("B");
/** Any verb. */
export const V = wordToken("V");
/** A plain verb; `markContext` gives each one a leaf type, {@link VPlainEnd} or {@link VPlainMore}. */
export const VPlain = wordToken("VPlain", [V]);
/**
 * A verb or a `/v/` join word by what comes after it, past the item words of a verb list's item: another verb (`…More`:
 * the verb list goes on, so those words are that verb's item), or anything else (`…End`). Every verb and `/v/` join gets
 * one of these leaf types. Set by `markContext`. Whether a verb goes on a list rather than starting one is the grammar's:
 * the verb right after another verb or a `/v/` join, past its own item, is the list's next verb
 * (verb-and-stance-joins.md#vp-clause-forms).
 */
export const VPlainEnd = wordToken("VPlainEnd", [VPlain]);
/** A verb whose next verb, past its item words, goes on the same verb list (see {@link VPlainEnd}). */
export const VPlainMore = wordToken("VPlainMore", [VPlain]);
/**
 * A named stand-in on `/v/` (`varn`, `vaorn`) with its sentence after it: it ends the main clause as `darl` does, so
 * that sentence starts right after it, on any word (stand-in-roles.md#speech-act-verbs). Set by `markContext`; any
 * other `-rn` verb is a plain verb ({@link VPlainEnd}).
 */
export const VStandIn = wordToken("VStandIn", [VPlain]);
/** A `/v/` join word with no verb after it past its item words (see {@link VPlainEnd}). */
export const JoinVEnd = wordToken("JoinVEnd", [JoinV]);
/** A `/v/` join word with another verb after it past its item words (see {@link VPlainEnd}). */
export const JoinVMore = wordToken("JoinVMore", [JoinV]);
/** A `/ɡ/` word: a plain adjective describes what is before it; a `gl-` adjective leans on the noun or call after it (left-bound-adjectives.md#left-bound-adjectives). */
export const G = wordToken("G");
/** A plain adjective, which describes what is before it. */
export const GPlain = wordToken("GPlain", [G]);
/** A plain adjective a noun list's join may share (list-structure.md#a-word-for-the-whole-list): not one that starts a respectively list. */
export const GShareable = wordToken("GShareable");
/**
 * A plain adjective by the run it sits in (set by `markContext`): one that a `/ɡ/` join closes (`GInList`), one that
 * `wazem` and a `/ɡ/` join close (`GInRespList`, list-structure.md#respectively), or any other (`GAdj`). Where a plain adjective
 * describes the word before it, it does so whatever its run.
 */
export const GAdj = wordToken("GAdj", [GPlain, GShareable]);
/** A plain adjective that a `/ɡ/` join closes (see {@link GAdj}). */
export const GInList = wordToken("GInList", [GPlain, GShareable]);
/** A plain adjective that `wazem` and a `/ɡ/` join close (see {@link GAdj}). */
export const GInRespList = wordToken("GInRespList", [GPlain]);
/**
 * A plain adjective on an item of a list that fills a hosted `/b/` slot, before that list's join
 * (`hedam bledavol gelazem blezahol bal`): the `bl-` word after it is the list's next item, never its own `/b/`
 * (joins.md#right-close). Set by `markContext`.
 */
export const GOnItem = wordToken("GOnItem", [G]);
/** A `gl-` adjective, which leans on the noun or call after it; `markContext` retypes it by that target ({@link GGlBefore}). */
export const GGl = wordToken("GGl", [G]);
/**
 * A `gl-` adjective by what it leans on: the noun (by slot), call or reaction, citation, or topic word after it, past its
 * own hosted `/b/` and what describes that `/b/`. Set by `markContext`.
 */
export const GL_TARGETS = ["Z", "D", "B", "Turn", "Citation", "Linker", "Other"] as const;
/** One target a `gl-` adjective leans on, from {@link GL_TARGETS}. */
export type GlTarget = (typeof GL_TARGETS)[number];
/** The `gl-` adjective token for each target in {@link GL_TARGETS}, all of category {@link GGl}. */
export const GGlBefore = Object.fromEntries(GL_TARGETS.map((target) => [target, wordToken(`GGl${target}`, [GGl])])) as Record<GlTarget, AgebenTokenType>;
/**
 * A `/w/` word. An as-of `/w/` (as-of.md#as-of) or a likeness `/w/` (relations.md#likeness) opens a pair with the `/b/`
 * after it; every other `/w/` grades what follows.
 */
export const W = wordToken("W");
/** A plain `/w/` word, which grades what follows. */
export const WPlain = wordToken("WPlain", [W]);
/** An as-of `/w/` word, which pairs with the `/b/` after it (as-of.md#as-of). */
export const WAsOf = wordToken("WAsOf", [W]);
/** A likeness `/w/` word, which pairs with the `/b/` after it (relations.md#likeness). */
export const WLikeness = wordToken("WLikeness", [W]);
/** Respectively `wazem`: right before a join word, it pairs the list item by item with an earlier one (list-structure.md#respectively). */
export const WPairing = wordToken("WPairing", [W]);
/**
 * What a `/w/` word grades: the word after its `/w/` run (past an as-of or likeness pair's `/b/`). Each `/w/` gets one leaf type
 * per kind and target (`WPlainH`, a plain `/w/` before an adverb), a member of its kind (`WPlain`) and of its target
 * (`WBefore.H`), so a rule takes exactly the `/w/` words that grade its head. A rule whose head is one of several
 * targets takes a group (`WBefore.G`: any plain adjective; `WGroup.Plain.G`: a plain `/w/` before one). Set by `markContext`.
 */
export const W_TARGETS = [
  "Turn",
  "HookPlain",
  "HookHosting",
  "JoinZ",
  "JoinD",
  "JoinB",
  "JoinV",
  "JoinG",
  "HList",
  "HLone",
  "Bar",
  "HScale",
  "GAdj",
  "GInList",
  "GInRespList",
  "GOnItem",
  "GlZ",
  "GlD",
  "GlB",
  "GlTurn",
  "GlCitation",
  "Other",
] as const;
/** One word a `/w/` word grades, from {@link W_TARGETS}. */
export type WTarget = (typeof W_TARGETS)[number];
/** Targets a rule takes together: any plain adjective, one a noun join may share, or any hook. */
export const W_GROUPS = {
  G: ["GAdj", "GInList", "GInRespList"],
  Shareable: ["GAdj", "GInList"],
  Hook: ["HookPlain", "HookHosting"],
} as const satisfies Record<string, readonly WTarget[]>;
/** The name of a target group in {@link W_GROUPS}. */
export type WGroupName = keyof typeof W_GROUPS;
const W_KINDS = { Plain: WPlain, AsOf: WAsOf, Likeness: WLikeness, Pairing: WPairing } as const;
/** A kind of `/w/` word: plain, as-of, likeness or pairing. */
export type WKind = keyof typeof W_KINDS;
const wGroupsOf = (target: WTarget) => (Object.keys(W_GROUPS) as WGroupName[]).filter((group) => (W_GROUPS[group] as readonly WTarget[]).includes(target));
/** Each target's and each group's category of `/w/` words before it (`WBefore.H`, `WBefore.G`), of any kind. */
export const WBefore = {
  ...Object.fromEntries((Object.keys(W_GROUPS) as WGroupName[]).map((group) => [group, wordToken(`WBefore${group}`)])),
  ...Object.fromEntries(W_TARGETS.map((target) => [target, wordToken(`WBefore${target}`)])),
} as Record<WTarget | WGroupName, AgebenTokenType>;
for (const target of W_TARGETS) for (const group of wGroupsOf(target)) WBefore[target]!.CATEGORIES!.push(WBefore[group]!);
/** A kind's `/w/` words before any target of a group (`WGroup.Plain.G`). */
export const WGroup = Object.fromEntries(
  Object.keys(W_KINDS).map((kind) => [
    kind,
    Object.fromEntries((Object.keys(W_GROUPS) as WGroupName[]).map((group) => [group, wordToken(`W${kind}${group}`)])),
  ]),
) as Record<WKind, Record<WGroupName, AgebenTokenType>>;
/** The leaf type of a `/w/` word by kind and target (`WLeaf.Plain.H`); each is in its kind's, its target's and its groups' categories. */
export const WLeaf = Object.fromEntries(
  (Object.entries(W_KINDS) as [WKind, AgebenTokenType][]).map(([kind, category]) => [
    kind,
    Object.fromEntries(
      W_TARGETS.map((target) => [
        target,
        wordToken(`W${kind}${target}`, [category, WBefore[target]!, ...wGroupsOf(target).map((group) => WGroup[kind][group])]),
      ]),
    ),
  ]),
) as Record<WKind, Record<WTarget, AgebenTokenType>>;
/** An `/h/` adverb or a `/th/` stance word. A plain adjective after either host's `/b/` describes that noun (longer-chains.md#complex-chaining). */
export const H = wordToken("H");
/** An `/h/` adverb. */
export const HPlain = wordToken("HPlain", [H]);
/** A `/th/` stance word, or an intention adverb, which covers the whole clause like one (can-and-cant.md#intention-adverbs). */
export const HTh = wordToken("HTh", [H]);
/**
 * An `/h/` or `/th/` word by its run (set by `markContext`): one that an `/h/` join closes, past the adverbs after it
 * (`HList`: an item of that list), or any other (`HLone`: a unit of its own). A list takes every adverb right before
 * its join (joins.md#right-close).
 */
export const HList = wordToken("HList");
/** An `/h/` or `/th/` word that is a unit of its own (see {@link HList}). */
export const HLone = wordToken("HLone");
/** An `/h/` adverb that is an item of an `/h/` list (see {@link HList}). */
export const HPlainList = wordToken("HPlainList", [HPlain, HList]);
/** An `/h/` adverb that is a unit of its own (see {@link HList}). */
export const HPlainLone = wordToken("HPlainLone", [HPlain, HLone]);
/** A `/th/` word that is an item of an `/h/` list (see {@link HList}). */
export const HThList = wordToken("HThList", [HTh, HList]);
/** A `/th/` word that is a unit of its own (see {@link HList}). */
export const HThLone = wordToken("HThLone", [HTh, HLone]);
/**
 * A `/b/` right after an `/h/`, `/th/` or `/ɡ/` word: it completes that word (clause.md § extra nouns), so it is never a
 * `/b/` phrase of its own. Likewise a stand-in right after an `/h/` or `/th/` word. Set by `markContext`.
 */
export const HostedB = wordToken("HostedB");
/** A hosted `/b/` number: an offset or amount, which no adjective describes. */
export const HostedBNumber = wordToken("HostedBNumber", [HostedB]);
/** A hosted `/b/` noun (not a number), which adjectives may describe. */
export const HostedBNoun = wordToken("HostedBNoun", [HostedB]);
/**
 * A hosted `/b/` that a list's second `bl-` word follows, or `/b/` words and then a `/b/` join: the list fills the hosted
 * slot (joins.md#right-close).
 */
export const HostedBJoined = wordToken("HostedBJoined", [HostedB]);
/**
 * A {@link HostedBJoined} whose join shares the plain adjectives after it (list-structure.md#a-word-for-the-whole-list:
 * `hedam bledavol blezahol bal gelazem`). A `/ɡ/` join that closes those adjectives makes them a list of their own.
 */
export const HostedBShared = wordToken("HostedBShared", [HostedB]);
/**
 * A lone hosted `/b/`, a noun or a number, that a {@link HostedTag} names, past its amount and its adjectives (tag-pronouns.md#naming-with-a-tag:
 * `gorel blohahal bwol`). The tag ends the landmark's phrase, so an adjective after it describes no landmark.
 */
export const HostedBTagged = wordToken("HostedBTagged", [HostedB]);
/** The first item of a hosted list whose group a {@link HostedTag} names after the list's join (`gedam blodozel blogozel bal bwol`; see {@link HostedBTagged}). */
export const HostedBJoinedTagged = wordToken("HostedBJoinedTagged", [HostedB]);
/** A stand-in right after an `/h/` or `/th/` word (or a factor, scale or zone): it fills that word's `/b/` slot. Set by `markContext`. */
export const HostedOdo = wordToken("HostedOdo");
/** The unpicked marker right after a stand-in that fills a host's `/b/` slot (`hewem blarm gohevem`, stand-in-vowels.md#stand-in). Set by `markContext`. */
export const HostedOdoMark = wordToken("HostedOdoMark");
/**
 * `barl` that fills a `/th/` host from further right, so it is never a `/b/` stand-in of its own: after a stance join
 * that closes a hinge with no `/b/` (verb-and-stance-joins.md#stance-join-before-barl), or after a channel's offset
 * (evidentiality.md#evidence-clause). Set by `markContext`.
 */
export const LateOdo = wordToken("LateOdo");
/** A cardinal `/ɡ/` number right after a hosted `/b/`: that unit's amount (measures-and-percent.md#measure-phrases). Set by `markContext`. */
export const Amount = wordToken("Amount");
/** A signed `/h/` number right after an equative's shared scale: the factor (comparative-arity.md#factor). Set by `markContext`. */
export const Factor = wordToken("Factor");
/**
 * The scale a rank, equative or route noun join shares (comparative-arity.md#manner-scale): an `/h/` or `/th/` word right
 * after the join (past any `/w/`), or a digitless `/b/` number right after it. Set by `markContext`; neither is an
 * adverb or a noun of its own there.
 */
export const HScale = wordToken("HScale");
/** A `/th/` stance right after *contrary to* `uom`: the hook's zone, not a stance on the claim (contrary-to.md#contrary-to-stance). Set by `markContext`. */
export const HZone = wordToken("HZone");
/** WANT, PLAN or DECISION right after a holder zone: whose wish, plan or choice the event goes against, with how you know it (want-and-decide.md#whose-intention). Set by `markContext`. */
export const HZoneHeld = wordToken("HZoneHeld");
/** A digitless `/b/` number right after a rank noun join: the scale the join shares (see {@link HScale}). Set by `markContext`. */
export const BScale = wordToken("BScale");
/** A `/th/` stance word that is a rank fence's bar: it runs up to the list's rank join (bars.md#bars). Set by `markContext`. */
export const Bar = wordToken("Bar");
/** A bar that is not the first bar after a closed `ua` fence (see {@link FenceBar}). */
export const BarPlain = wordToken("BarPlain", [Bar]);
/** The first bar right after a closed `ua` fence: the whole fence is its ranked item (comparatives.md § every bar). Set by `markContext`. */
export const FenceBar = wordToken("FenceBar", [Bar]);
/** A bare tag **-l** (`zwal`) or single **-n** (`zwan`): it names the phrase right before it, or a new referent (tag-pronouns.md#naming-with-a-tag). */
export const TagZ = wordToken("TagZ");
/** A `/d/` tag that names the phrase before it or a new referent (see {@link TagZ}). */
export const TagD = wordToken("TagD");
/** A `/b/` tag that names the phrase before it or a new referent (see {@link TagZ}). */
export const TagB = wordToken("TagB");
/**
 * A plain `/b/` tag that names a landmark (tag-pronouns.md#naming-with-a-tag): right after an item of a list that fills a hosted
 * `/b/` slot, past the item's adjectives (`gedam blurahal bwol blurahal bwel bal`); right after a lone landmark
 * ({@link HostedBTagged}); or after that list's join, for the group ({@link HostedBJoinedTagged}). Set by `markContext`. A
 * `bl-` tag there is an item of its own, so `markContext` makes it a {@link B}.
 */
export const HostedTag = wordToken("HostedTag");
/** A word with no role letter (a citation form): it names, filling no slot, so it stands only as a sentence of its own (word-endings.md#citation-forms). */
export const Citation = wordToken("Citation");
/**
 * A forward stand-in, by the slot it fills: a noun-phrase head (`zarl`, `darl`, `barl`) or another slot. A noun-phrase
 * one keeps its type as a phrase of its own; `markContext` retypes it when it is a list item ({@link OdoZList}).
 */
export const Odo = wordToken("Odo");
/** A `/z/` stand-in (`zarl`) that is a phrase of its own (see {@link OdoZList}). */
export const OdoZ = wordToken("OdoZ", [Odo]);
/** A `/d/` stand-in (`darl`) that is a phrase of its own (see {@link OdoZList}). */
export const OdoD = wordToken("OdoD", [Odo]);
/** A `/b/` stand-in (`barl`) that is a phrase of its own (see {@link OdoZList}). */
export const OdoB = wordToken("OdoB", [Odo]);
/**
 * A noun-phrase stand-in that is an item of a list (set by `markContext`): the items after it reach that list's join
 * (`zarl zodogal zam`). Any other stays {@link OdoZ} / {@link OdoD} / {@link OdoB}, a phrase of its own, which ends the
 * main clause (`zarl vowogal.`).
 */
export const OdoZList = wordToken("OdoZList", [Odo]);
/** A `/d/` stand-in that is an item of a list (see {@link OdoZList}). */
export const OdoDList = wordToken("OdoDList", [Odo]);
/** A `/b/` stand-in that is an item of a list (see {@link OdoZList}). */
export const OdoBList = wordToken("OdoBList", [Odo]);
/** A stand-in for a slot other than a noun-phrase head. */
export const OdoOther = wordToken("OdoOther", [Odo]);
/** A speech-act word: a one-vowel `/y/` join-marker word not ending in **-n**, such as ask `yel` (questions.md#question). */
export const Force = wordToken("Force");
/** A polar word (*yes*, *no*, *sure*): a `/y/` join-marker word of more than one vowel not ending in **-n** (questions.md#polar-particle). */
export const Polar = wordToken("Polar");
/** A call: a `/y/` word ending in **-n** or **-r**, a named `/y/` span, or a greeting. */
export const Vocative = wordToken("Vocative");
/** A reaction itself: a `/y/` word ending in **-l** or **-m**, or a `/y/` span with no name. */
export const Interjection = wordToken("Interjection");
/** An `/x/` linker word (see {@link isLinkerWord}) or `/x/` span. */
export const Linker = wordToken("Linker");
/** Any hook word; `markContext` gives each one a leaf type, {@link HookPlain}, {@link HookHosting} or {@link ItemHook}. */
export const Hook = wordToken("Hook");
/** A hook with no `/b/` word (or zone) right after it: at the front of a sentence, glue (hooks.md#discourse-hooks). */
export const HookPlain = wordToken("HookPlain", [Hook]);
/** A hook with a `/b/` word right after it (an extra noun, hooks.md#extra-noun), or `uom` with its zone. Set by `markContext`. */
export const HookHosting = wordToken("HookHosting", [Hook]);
/**
 * A hook and its `/b/` right before a noun list's join word (or its bar), after a noun of that list's slot: it belongs
 * to that last item (list-structure.md#a-word-for-the-whole-list), so no hook unit takes it. Set by `markContext`.
 */
export const ItemHook = wordToken("ItemHook", [Hook]);
/**
 * A same-role word right before a fill-ask blank (`abam zar`): the pair is one unit, so it may come first in the body and
 * take its A from the same-role phrase after it (same-role-words.md). Not a hook token, so it is never glue. Set by `markContext`.
 */
export const SameRolePair = wordToken("SameRolePair");
/** A written span as a noun-phrase head, by slot. A span with no slot letter keeps the bare category, which no rule takes. */
export const WritingSpan = wordToken("WritingSpan");
/** A written span as a `/z/` noun-phrase head (`z[…]`). */
export const WritingSpanZ = wordToken("WritingSpanZ", [WritingSpan]);
/** A written span as a `/d/` noun-phrase head (`d[…]`). */
export const WritingSpanD = wordToken("WritingSpanD", [WritingSpan]);
/** A written span as a `/b/` noun-phrase head (`b[…]`). */
export const WritingSpanB = wordToken("WritingSpanB", [WritingSpan]);

/**
 * The tokens of a `/b/` word that stands as an item of a hosted or landmark list: a noun or a written span
 * (spans-as-words.md#span-noun). A stand-in (`OdoB`) is no such item: `thabem blral blarl` is an offset and a late
 * stand-in, not a list.
 */
export const B_ITEM_TOKENS: readonly AgebenTokenType[] = [B, WritingSpanB];

/** Whether a token is a `/b/` list item's word, `bl-` or plain ({@link B_ITEM_TOKENS}). */
export function isBItemToken(token: IToken | undefined): boolean {
  return !!token && B_ITEM_TOKENS.includes(token.tokenType);
}

/** Every token type, in the order the parser takes them. */
export const allTokens = [
  IslandEdge,
  IslandOpen,
  IslandClose,
  Period,
  QMark,
  Bang,
  JoinZ,
  JoinD,
  JoinB,
  JoinG,
  HostedJoinG,
  JoinW,
  JoinH,
  JoinHPlain,
  JoinTh,
  JoinV,
  JoinX,
  Z,
  D,
  B,
  V,
  VPlain,
  VPlainEnd,
  VPlainMore,
  VStandIn,
  JoinVEnd,
  JoinVMore,
  G,
  GPlain,
  GShareable,
  GAdj,
  GInList,
  GInRespList,
  GOnItem,
  GGl,
  ...Object.values(GGlBefore),
  W,
  WPlain,
  WAsOf,
  WLikeness,
  WPairing,
  ...Object.values(WBefore),
  ...Object.values(WGroup).flatMap((byGroup) => Object.values(byGroup)),
  ...Object.values(WLeaf).flatMap((byTarget) => Object.values(byTarget)),
  H,
  HPlain,
  HTh,
  HList,
  HLone,
  HPlainList,
  HPlainLone,
  HThList,
  HThLone,
  HostedB,
  HostedBNumber,
  HostedBNoun,
  HostedBJoined,
  HostedBShared,
  HostedBTagged,
  HostedBJoinedTagged,
  HostedOdo,
  HostedOdoMark,
  LateOdo,
  Amount,
  Factor,
  HScale,
  HZone,
  HZoneHeld,
  BScale,
  Bar,
  BarPlain,
  FenceBar,
  Citation,
  TagZ,
  TagD,
  TagB,
  HostedTag,
  Odo,
  OdoZ,
  OdoD,
  OdoB,
  OdoZList,
  OdoDList,
  OdoBList,
  OdoOther,
  Force,
  Polar,
  Vocative,
  Interjection,
  Linker,
  Hook,
  HookPlain,
  HookHosting,
  ItemHook,
  SameRolePair,
  WritingSpan,
  WritingSpanZ,
  WritingSpanD,
  WritingSpanB,
];

/** The join token of each role that has one (`token.join`), by its job: the roles of `parser.JOIN_BY_POS`. */
export const JOIN_BY_POS: Readonly<Partial<Record<Pos, TokenType>>> = {
  subject: JoinZ,
  object: JoinD,
  extraNoun: JoinB,
  adjective: JoinG,
  nextDescriber: JoinW,
  adverb: JoinHPlain,
  stance: JoinTh,
  verb: JoinV,
  joiner: JoinX,
};

const CONTENT_BY_POS = {
  [ROLE.subject]: Z,
  [ROLE.object]: D,
  [ROLE.extraNoun]: B,
  [ROLE.verb]: VPlain,
  [ROLE.adjective]: GPlain,
  [ROLE.nextDescriber]: WPlain,
  [ROLE.adverb]: HPlain,
  [ROLE.stance]: HTh,
} as const;

const TAG_BY_POS: Partial<Record<Pos, AgebenTokenType>> = { [ROLE.subject]: TagZ, [ROLE.object]: TagD, [ROLE.extraNoun]: TagB };
const ODO_BY_POS: Partial<Record<Pos, AgebenTokenType>> = { [ROLE.subject]: OdoZ, [ROLE.object]: OdoD, [ROLE.extraNoun]: OdoB };
const WRITING_SPAN_BY_POS: Partial<Record<Pos, AgebenTokenType>> = { [ROLE.subject]: WritingSpanZ, [ROLE.object]: WritingSpanD, [ROLE.extraNoun]: WritingSpanB };

function isForceWord(word: LexWord): boolean {
  if (word.pos !== ROLE.act || word.family.kind !== "joinMarker") return false;
  // **-n** on `/y/` calls someone; `yan` / `yaen` / … read as a call, which enforce refuses (`turnSeriesCall`).
  // A force word's series is one of the four of one vowel; a polar word's, one of the six of two.
  return STAND_IN_SERIES.has(word.family.series) && word.ending !== ENDING.named;
}

function isPolarWord(word: LexWord): boolean {
  if (word.pos !== ROLE.act || word.family.kind !== "joinMarker") return false;
  return !STAND_IN_SERIES.has(word.family.series) && word.ending !== ENDING.named;
}

/**
 * A word of the opener's slot, the `Linker` token: a content root (a sentence linker when it is one of `LINKER_ENGLISH`,
 * else a topic word), an `x` compound (always a topic word, `isTopicCompound`), or a numbered point (`xrodol` *point 2*,
 * number-roles.md#number-as-discourse-marker-by-marker).
 */
export function isLinkerWord(word: LexWord): boolean {
  return word.pos === ROLE.joiner && (word.family.kind === "content" || word.family.kind === "number" || isTopicCompound(word));
}

/** Which `classifyTokenBranch` rule assigned a word its token class (construction registry key). */
export type TokenBranch =
  | "hook"
  | "writingSpanSlot"
  | "writingSpan"
  | "standIn"
  | "join"
  | "listVerb"
  | "joinRelationG"
  | "joinRelationH"
  | "greeting"
  | "polar"
  | "force"
  | "yVocative"
  | "yInterjection"
  | "linker"
  | "tagAssign"
  | "clauseAdverb"
  | "content"
  | "sameRole"
  | "citationFallback";

/**
 * The token type a word takes on its own, before `markContext` looks at its neighbors, and the rule that chose it.
 * A word no rule takes (no role letter) is a {@link Citation}.
 */
export function classifyTokenBranch(word: LexWord): { type: AgebenTokenType; branch: TokenBranch } {
  const { family, pos, reading } = word;

  if (family.kind === "hook") return { type: HookPlain, branch: "hook" };
  // A listed citation in a clause stands where a same-role hook does (`zazozon abam zahelan vowurol.`).
  if (reading === "sameRole") return { type: HookPlain, branch: "sameRole" };
  // A written span fills its PoS slot: `d[…]` / `z[…]` / `b[…]` are NP heads; `v[…]`, `th(…)`, … take the V / H / … slot.
  if (family.kind === "writingSpan") {
    // Under `/y/`: a named span (`y@<Sam>`, or one bearer of the name, `y^@<Sam>`) calls someone; any other span is the reaction itself.
    if (pos === ROLE.act) {
      const named = family.marks.includes("@") || family.marks.includes("^@");
      return named ? { type: Vocative, branch: "yVocative" } : { type: Interjection, branch: "yInterjection" };
    }
    if (pos === ROLE.joiner) return { type: Linker, branch: "linker" };
    if (pos === ROLE.adjective && word.gl) return { type: GGl, branch: "writingSpanSlot" };
    if (pos && pos !== ROLE.subject && pos !== ROLE.object && pos !== ROLE.extraNoun && pos in CONTENT_BY_POS) {
      return { type: CONTENT_BY_POS[pos as keyof typeof CONTENT_BY_POS], branch: "writingSpanSlot" };
    }
    return { type: (pos && WRITING_SPAN_BY_POS[pos]) || WritingSpan, branch: "writingSpan" };
  }

  if (isStandIn(word)) return { type: (pos && ODO_BY_POS[pos]) || OdoOther, branch: "standIn" };

  const joinToken = family.kind === "joinMarker" && reading === "join" && pos ? JOIN_BY_POS[pos] : undefined;
  if (joinToken) {
    return { type: joinToken, branch: "join" };
  }

  if (reading === "listVerb") return { type: VPlain, branch: "listVerb" };
  if (reading === "joinRelation") {
    if (pos === ROLE.adjective) return { type: word.gl ? GGl : GPlain, branch: "joinRelationG" };
    if (pos === ROLE.adverb) return { type: HPlain, branch: "joinRelationH" };
  }

  if (reading === "greeting") return { type: Vocative, branch: "greeting" };

  if (pos === ROLE.act) {
    if (isPolarWord(word)) return { type: Polar, branch: "polar" };
    if (isForceWord(word)) return { type: Force, branch: "force" };
    // -n (a name) and -r (a resume, read through its antecedent) call someone; -l / -m give the reaction itself.
    if (word.ending === ENDING.concrete || word.ending === ENDING.abstract) return { type: Interjection, branch: "yInterjection" };
    return { type: Vocative, branch: "yVocative" };
  }

  if (pos === ROLE.joiner && isLinkerWord(word)) return { type: Linker, branch: "linker" };

  if (pos === ROLE.nextDescriber && isAsOfOverlay(word)) return { type: WAsOf, branch: "content" };
  if (pos === ROLE.nextDescriber && word.overlay?.kind === "likeness") return { type: WLikeness, branch: "content" };
  if (pos === ROLE.nextDescriber && word.overlay?.kind === "pairing") return { type: WPairing, branch: "content" };
  // Tag **-l**, or a single tag **-n** (a pseudonym), can name the phrase before it (tag-pronouns.md#naming-with-a-tag);
  // a **-lx** too, so that after a phrase enforce rejects it as `tagPlural` (`zodozelx zwalx`), and alone it is `zwalx`.
  const assigns = word.ending === ENDING.concrete || (word.ending === ENDING.named && family.kind === "tag" && family.vowels.length === 1 && !word.plural);
  const tag = family.kind === "tag" && assigns && pos ? TAG_BY_POS[pos] : undefined;
  if (tag) return { type: tag, branch: "tagAssign" };
  if (pos === ROLE.adjective && word.gl) return { type: GGl, branch: "content" };
  // An intention adverb covers the whole clause like a `/th/` word: it can be a bar or a `uom` zone (can-and-cant.md#intention-adverbs).
  if (isClauseAdverb(word)) return { type: HTh, branch: "clauseAdverb" };
  if (pos && pos in CONTENT_BY_POS) {
    return { type: CONTENT_BY_POS[pos as keyof typeof CONTENT_BY_POS], branch: "content" };
  }

  // Citation / unknown without PoS: it names, and fills no slot.
  return { type: Citation, branch: "citationFallback" };
}

/** The token type a word takes on its own (see {@link classifyTokenBranch}). */
export function classifyToTokenType(word: LexWord): AgebenTokenType {
  return classifyTokenBranch(word).type;
}

/** The token for a scope-island edge, tone mark or end mark at word position `index`. */
export function surfaceAtomToToken(atom: SurfaceAtom, index: number): IToken {
  if (atom.kind === "islandEdge") {
    const type = atom.open ? IslandOpen : IslandClose;
    return {
      image: atom.open ? "{" : "}",
      startOffset: index,
      endOffset: index + 1,
      startLine: 1,
      endLine: 1,
      startColumn: index + 1,
      endColumn: index + 2,
      tokenType: type,
      tokenTypeIdx: type.tokenTypeIdx!,
      payload: atom,
    };
  }

  if (atom.kind === "tone") {
    return {
      image: atom.mark,
      startOffset: index,
      endOffset: index + atom.mark.length,
      startLine: 1,
      endLine: 1,
      startColumn: index + 1,
      endColumn: index + atom.mark.length + 1,
      tokenType: Tone,
      tokenTypeIdx: Tone.tokenTypeIdx!,
      payload: atom,
    };
  }

  const image = atom.punct === "period" ? "." : atom.punct === "qmark" ? "?" : "!";
  return {
    image,
    startOffset: index,
    endOffset: index + 1,
    startLine: 1,
    endLine: 1,
    startColumn: index + 1,
    endColumn: index + 2,
    tokenType: atom.punct === "period" ? Period : atom.punct === "qmark" ? QMark : Bang,
    tokenTypeIdx:
      (atom.punct === "period" ? Period : atom.punct === "qmark" ? QMark : Bang).tokenTypeIdx!,
    payload: atom,
  };
}

/** The token for a classified word at word position `index`, carrying the word as its payload. */
export function lexWordToToken(word: LexWord, index: number): IToken {
  const tokenType = classifyToTokenType(word);
  return {
    image: word.raw,
    startOffset: index,
    endOffset: index + writtenLength(word),
    startLine: 1,
    endLine: 1,
    startColumn: index + 1,
    endColumn: index + writtenLength(word) + 1,
    tokenType,
    tokenTypeIdx: tokenType.tokenTypeIdx!,
    payload: word,
  };
}

/** Whether a token's payload is a classified word rather than a surface atom. */
export function isLexWordPayload(payload: TokenPayload): payload is LexWord {
  return "raw" in payload && "reading" in payload;
}

/** The classified word a token carries; throws on a surface-atom token. */
export function lexWordFromToken(token: IToken): LexWord {
  const payload = token.payload as TokenPayload;
  if (!isLexWordPayload(payload)) {
    throw new Error(`Expected LexWord payload on token ${token.image}`);
  }
  return payload;
}
