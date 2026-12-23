/**
 * Binder frames for the realizer (joins.md#everything-ua, joins.md#new-member-in-a-statement): a join's binder frame,
 * written by the list it closes, and a first mention's new-member frame, written by its noun on the frame's ending.
 */
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { isMemberJob } from "../forms/set-jobs.js";
import type { Series } from "../parse/types.js";
import { isPlainEnding } from "./words.js";
import type { MeaningFrame, MeaningTerm, MeaningDetail } from "./meaning.js";
import type { FrameSlots } from "./frames.js";
import { Unrealized } from "./gaps.js";
import { frameEntry } from "./entries.js";
import { preferOf } from "./rows.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * A plain new member (joins.md#new-member-in-a-statement): the frame a first-mention noun in a role brings, hosting
 * that role's term, which carries the noun's ending.
 */
export function newMemberOf(frame: MeaningFrame, roles: Partial<Record<ClaimRole, MeaningTerm>>): ClaimRole | undefined {
  if (frame.key !== "slot:newMember" || frame.party || frame.content || frame.inner?.length || frame.details?.length) return undefined;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  const role = CLAIM_ROLES.find((r) => roles[r] === frame.hosted);
  const term = role && roles[role]!;
  // A new one (pronouns.md#a-new-one) brings in a new member, as the noun it copies does; so does an and-list of
  // such nouns, as one phrase where the list stands, and a one-vowel join's `-r` list with items (`dur`,
  // joins.md#everything-ua).
  const newOne = term?.kind === "pronoun" && term.values?.["ending"] === ENDING.concrete;
  const andList = term?.kind === "list" && memberList(term);
  return term && (term.kind === "thing" || newOne || andList) ? role : undefined;
}

/** The thing a new-member frame hosts when it is a claim detail's hosted phrase (a hook's landmark), not a role's noun. */
export function hostedNewMember(frame: MeaningFrame, details: readonly MeaningDetail[]): MeaningTerm | undefined {
  if (frame.key !== "slot:newMember" || frame.party || frame.content || frame.inner?.length || frame.details?.length) return undefined;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  const hosted = frame.hosted;
  // An and-list (`el bal`, *at no place*, here-there.md) brings one in as a landmark, as it does in a role (`newMemberOf`).
  const andList = hosted?.kind === "list" && memberList(hosted);
  return (hosted?.kind === "thing" || andList) && details.some((d) => d.hosted === hosted) ? hosted : undefined;
}

/** A list that brings in a new member (joins.md#everything-ua): an `a`-series list, or a one-vowel join's `-r` list. */
function memberList(list: Extract<MeaningTerm, { kind: "list" }>): boolean {
  const series = list.values["series"];
  return series === SERIES.and || (list.values["ending"] === ENDING.resume && series !== undefined && isMemberJob("parser.JOIN_SERIES_CONSTRUCTIONS", series) && ONE_VOWEL_SERIES.has(series));
}

/** The series a join word writes with one vowel: *and*, *rank more*, *not*, *or exactly one*. */
const ONE_VOWEL_SERIES: ReadonlySet<Series> = new Set([SERIES.and, SERIES.rankMore, SERIES.not, SERIES.orExactlyOne]);

/**
 * The details of each stance frame's hosted term (evidentiality.md#source: `thebam blazozon el bubogal`, *according to
 * Azozon at a box*): a hook there hangs on the channel's `bl-` word, which writes its landmark with it (`landmarkOf`), so
 * a new member that landmark brings in is written there too (`hostedNewMember`).
 */
export function stanceHostedDetails(frames: readonly MeaningFrame[]): MeaningDetail[] {
  return frames.flatMap((f) => (f.family === "stance" && f.hosted?.kind === "thing" ? (f.hosted.details ?? []) : []));
}

/**
 * The SHARED details of each list in a role, the list's own and each part's (of-relations.md: `zual ul banaham`, the
 * hook `ul` and its landmark after the join): the list writes a shared hook's landmark (terms-list.ts), so a new member
 * that landmark brings in is written there too (`hostedNewMember`).
 */
function listSharedDetails(roles: Partial<Record<ClaimRole, MeaningTerm>>): MeaningDetail[] {
  return CLAIM_ROLES.flatMap((r) => {
    const term = roles[r];
    return term?.kind === "list" ? [...(term.sharedDetails ?? []), ...term.parts.flatMap((part) => part.shared ?? [])] : [];
  });
}

/** A tone mark that is a list's own frame (tone-marks.md#showing-your-tone), which the list's join word writes. */
function ownTone(inner: MeaningFrame, list: MeaningTerm & { kind: "list" }): boolean {
  return inner.key === "edge:tone" && !inner.hosted && !inner.inner?.length && (list.frames ?? []).some((f) => f.key === inner.key && JSON.stringify(f.values) === JSON.stringify(inner.values));
}

/**
 * A join's own binder frame (joins.md#everything-ua: `zual godozel`, *every dog*), hosting the list it closes in a role:
 * the list's join writes it.
 */
export function binderListOf(frame: MeaningFrame, roles: Partial<Record<ClaimRole, MeaningTerm>>, details: readonly Pick<MeaningDetail, "hosted">[] = []): ClaimRole | "landmark" | undefined {
  if (frame.family !== "binder" || !frame.key.startsWith("joinSeries:") || frame.hosted?.kind !== "list") return undefined;
  if (frame.party || frame.content || frame.details?.length || frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  // *No K* (`zul godozel`, universals-domains.md#universals-domains-generics) holds its join's own denial, which the
  // join word writes too.
  const list = frame.hosted;
  const ownDenial = (inner: MeaningFrame): boolean =>
    inner.key === `joinSeries:${list.values["series"]}` && !inner.hosted && !inner.party && !inner.content && !inner.inner?.length && !inner.details?.length;
  // A tone mark on the join word (tone-marks.md#showing-your-tone: `?zual godozel`) is the list's own frame, which the
  // join word writes too.
  if (!(frame.inner ?? []).every((inner) => ownTone(inner, list) || (frame.key === "joinSeries:not:kind" && ownDenial(inner)))) return undefined;
  if (details.some((d) => d.hosted === frame.hosted)) return "landmark";
  return CLAIM_ROLES.find((r) => roles[r] === frame.hosted);
}

/**
 * A join on **-r** with no items (joins.md#unspecified-member-r-phrase: `zar`, *something*) brings in a new member
 * (joins.md#everything-ua: "a join in `-r`"): its new-member frame carries the join's own values, and the join word
 * writes it, in a role or as a hook's landmark (`el bar`).
 */
export function unspecifiedMemberOf(frame: MeaningFrame, roles: Partial<Record<ClaimRole, MeaningTerm>>, details: readonly MeaningDetail[] = []): ClaimRole | "landmark" | undefined {
  if (frame.key !== "slot:newMember" || frame.party || frame.content || frame.details?.length) return undefined;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return undefined;
  const list = frame.hosted;
  if (list?.kind !== "list" || list.values["ending"] !== ENDING.resume || list.members.length) return undefined;
  // A tone mark on the join word (tone-marks.md#showing-your-tone: `?zar vowurol.`) is the list's own frame too, which
  // the join word writes; any other inner frame is not the join word's.
  if (!(frame.inner ?? []).every((inner) => ownTone(inner, list))) return undefined;
  const keys = Object.keys(frame.values);
  if (keys.length !== Object.keys(list.values).length || keys.some((k) => frame.values[k] !== list.values[k])) return undefined;
  // A hook's landmark, on the clause or on a role's noun (`zodozel om blar vowurol.`, *someone's dog walks*), which
  // the hook writes with the noun.
  if (details.some((d) => d.hosted === list) || nounDetails(roles).some((d) => d.hosted === list)) return "landmark";
  return CLAIM_ROLES.find((r) => roles[r] === list);
}

/** The details on each role's noun, and on the nouns those details host, each written with the noun it hangs on. */
function nounDetails(roles: Partial<Record<ClaimRole, MeaningTerm>>): MeaningDetail[] {
  const out: MeaningDetail[] = [];
  const walk = (term: MeaningTerm | undefined): void => {
    if (term?.kind !== "thing") return;
    for (const detail of term.details) {
      out.push(detail);
      walk(detail.hosted);
    }
  };
  for (const role of CLAIM_ROLES) walk(roles[role]);
  return out;
}

/**
 * The details of the predicate words and of the role nouns, and each other whole-clause frame as the host of its
 * hosted term: the hosts besides a claim detail of a join word on `-l` a hinge or a relation hosts (`thahum blual`,
 * `zohahal gaen blual`), the list it is in a role (joins.md#everything-ua), which its host writes as its landmark.
 */
function hostDetails(frame: MeaningFrame, slots: FrameSlots): Pick<MeaningDetail, "hosted">[] {
  const { claim, frames } = slots.view;
  const predicate = claim.predicate.flatMap((term) => (term.kind === "thing" ? term.details : []));
  return [...predicate, ...nounDetails(claim.roles), ...frames.filter((f) => f !== frame && f.hosted).map((f) => ({ hosted: f.hosted }))];
}

/** The noun roles in the default order Subject – Direct Object – Verb – Extra noun (clause.md#extra-nouns). */


/**
 * The `binder` family's frame realizer (frames.ts): a join's binder frame is written by the list it closes, in a role
 * or as a hook's landmark (`el bual`, *everywhere*); a new member, by its noun or hosted phrase on the frame's ending
 * (joins.md#new-member-in-a-statement).
 */
export function binderFrame(frame: MeaningFrame, index: number, slots: FrameSlots): boolean {
  const claim = slots.view.claim;
  const binder = binderListOf(frame, claim.roles, [...claim.details, ...hostDetails(frame, slots)]) ?? unspecifiedMemberOf(frame, claim.roles, claim.details);
  if (binder === "landmark") return true;
  if (binder) {
    slots.framed.set(index, binder);
    return true;
  }
  const ending = frame.values["ending"];
  // A hook's landmark or hosted phrase brings in a new member as a role's noun does (joins.md#new-member-in-a-statement).
  // So does a landmark of a stance word's hosted phrase (`thebam blazozon el bubogal`), which the stance word writes.
  // So does the landmark of a list's shared hook (`zual ul banaham`, *everything from a town*), which the list writes.
  const hosted = hostedNewMember(frame, claim.details) ?? hostedNewMember(frame, stanceHostedDetails(slots.view.frames)) ?? hostedNewMember(frame, listSharedDetails(claim.roles));
  if (hosted) {
    if (!isPlainEnding(ending, [ENDING.concrete, ENDING.abstract])) throw noRule(`a new member on -${ending}`);
    slots.hostedEndings.set(hosted, ending);
    return true;
  }
  const role = newMemberOf(frame, claim.roles);
  if (!role) return reachesOver(frame, slots);
  // A new member that is names on -n (joins.md#unspecified-member-r-phrase: `zazozon zalazun zahelan zarx vowurol.`): each name
  // carries its own -n, so the role's words take no ending from the frame.
  const term = claim.roles[role];
  const names = term?.kind === "list" ? term.members.every((m) => m.kind === "thing" && m.named) : term?.kind === "thing" && term.named;
  if (ending === ENDING.named && names) {
    slots.framed.set(index, role);
    return true;
  }
  if (!isPlainEnding(ending, [ENDING.concrete, ENDING.abstract])) throw noRule(`a new member on -${ending}`);
  slots.endings.set(role, ending);
  slots.framed.set(index, role);
  return true;
}

/**
 * An earlier clause-join member's new-member frame, which the scope stage hands on to each later member
 * (joins.md#everything-ua: `zodozel vowurol xam zogozel veruvol.`, the second member's view keeps `zodozel`'s frame):
 * its hosted noun is no role, predicate word or hosted phrase of this member, and the earlier member's noun writes it,
 * so it writes no word here. A join's binder handed on the same way (evidentiality.md#deduced: `zual gwozeduyol veduyol
 * xam zazozon gwozeduyol.`, *every teacher* in the second member's view) keeps no list, since its list is the earlier
 * member's: it is implied there when its row says so (`joinSeries.everythingBut`'s `implied: "carried"`, read for every join's
 * binder).
 */
function reachesOver(frame: MeaningFrame, slots: FrameSlots): boolean {
  const join = frame.key.startsWith("joinSeries:");
  if ((frame.key !== "slot:newMember" && !join) || frame.party || frame.content || frame.inner?.length || frame.details?.length) return false;
  if (frame.member !== undefined || frame.holderHost || frame.occasions) return false;
  const { view } = slots;
  const hosted = frame.hosted;
  if (!/\/m\d+$/.test(view.id)) return false;
  if (join) return !hosted && preferOf("joinSeries.everythingBut").implied === "carried";
  // A join's new member keeps no list here either, since its list is the earlier member's, which writes it
  // (joins.md#unspecified-member-r-phrase: `zar vowurol xam zazozon vezuvel.`).
  if (!hosted && frame.values["series"] !== undefined) return true;
  if (hosted?.kind !== "thing") return false;
  const claim = view.claim;
  const terms: unknown[] = [...Object.values(claim.roles), claim.verb, ...claim.predicate, ...claim.details.map((d) => d.hosted)];
  return !terms.includes(hosted);
}

/** Binder frames: a join's binder, written by the list it closes, or a new member, by its noun. */
export const BINDER_FRAMES = frameEntry(["binder"], binderFrame);
