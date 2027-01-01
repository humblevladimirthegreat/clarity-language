/**
 * Family profiles: what each frame family is, from which the pair table is derived.
 *
 * Each family that pairs has a profile: where it sits (`seat`), how it orders against the rest of its clause (`order`),
 * what it stays outside of (`escapes`), the extra anchors a text-order row with it cites (`text`), and its members that
 * a row tells apart (`members`). {@link derivePairRows} builds every row of the pair table from the profiles by a fixed
 * rule order; a pair the rules cannot derive is in {@link EXCEPTIONS}, with its reason. {@link explainPair} names the
 * rule that decided a pair. `scope.ts` orders frames by the derived rows; `carry.ts` reads which members a carried
 * frame sits under and which claim nothing.
 *
 * A profile's `seat`, `order`, `remark`, `escapes.holder` and its members' ground cases come from the family row's
 * traits (src/grammar/traits.ts `deriveFamilyRow`): `seat` from `reach` (`sentence` is the edge), `order` from `order`
 * (`free` commutes; `none` is text), `remark` from `layer: remark`, `escapes.holder` from `owner: speaker` on a body
 * word, and a member's own `layer: ground` gives it a commuting case with each remark and an over case with the hinge. A
 * member's own `layer: claim` in a remark family (a prescription) takes back what the remark escapes: `claimCases`.
 * Each anchor is the cite beside the traits (`orderCite`, `layerCite`, `ownerCite`, `caseCites`).
 */
import type { FrameFamily, FrameMember } from "./scope.js";
import { fillProfiles, type FamilyRowIn, type ProfileFromRows } from "./scope-rows.js";
import type { Slot } from "../grammar/types.js";
import { slotMatches } from "./slot-match.js";
import type { LexWord } from "./types.js";

/** The decided rule: the earlier in the text covers the later. */
export const TEXT_ORDER = "clause.md#which-covers-which";
/** MAY right before the `/th/` word it covers. */
export const MAY_BEFORE = "already-still-yet.md#stage-of-change";
/** The holder covers its clause and any dependent sentence inside it. */
export const HOLDER = "holder.md#what-the-holder-covers";
const ACT_EDGE = "speech-moves.md#speech-act-statement-question-command";

type When = Partial<Record<FrameFamily, FrameMember[]>>;

/**
 * One case of a pair row: `over` names the family that covers, `textOrder` the earlier over the later. An `over` case
 * with `seam` holds only where the covering frame is the word the holder seam sits on.
 */
export type PairCase =
  | { order: "textOrder"; anchors: string[]; when?: When }
  | { order: "over"; over: FrameFamily; anchors: string[]; when?: When; seam?: true }
  | { order: "commutes"; anchors: string[]; when?: When; other?: FrameMember }
  | { order: "unsettled"; anchors: string[]; when?: When };

/** One row of the pair table: two families, how their order is fixed, and the cases that order them, first match wins. */
export type PairRow = { pair: [FrameFamily, FrameFamily]; kind: "rule" | "wordShape" | "commutes" | "unsettled"; cases: PairCase[] };

/** `edge`: outside the body, on the turn's left edge; `body`: in the body. */
export type Seat = "edge" | "body";

/** `text`: the earlier covers the later; `covers`: over everything in its clause, wherever it sits; `commutes`: with every frame. */
export type FamilyOrder = "text" | "covers" | "commutes";

/**
 * What a family or member stays outside of because it stays the speaker's: a holder's view (`holder`), a frame carried
 * from an earlier statement (`carried`). A remark's escape from the act is {@link FamilyProfile.remark}.
 */
export type Escape = "holder" | "carried";

/** Extra anchors a text-order row cites: against `with` (default: every family), never against `except`. */
type TextAnchor = { anchors: string[]; with?: FrameFamily[]; except?: FrameFamily[] };

/**
 * A member's own case against one family, before the row's text order: it commutes, or its family covers. With
 * `member`, only against that member of the family.
 */
type MemberCase = { with: FrameFamily; member?: FrameMember; order: "commutes" | "over"; anchors: string[] };

/** A member of a family that a row or a reader tells apart. */
export type MemberProfile = {
  id: string;
  /** The resolve stage's member tag, where pair rows match on it or `word` tells the member. */
  member?: FrameMember;
  /** The classification-table keys that are this member, where a reader matches on the key. */
  keys?: string[];
  /** The words that are this member, where no key tells it from its family (`MemberRow.word`); {@link wordMember} tries it. */
  word?: Slot;
  /** Part of the claim in a family of remarks: the anchor that says a question asks about it (`MemberRow.layerCite`). */
  claimed?: string;
  /** The act under which it is a remark again (`MemberRow.remarkUnder`). */
  remarkUnder?: "command";
  /** The act of the sentence before that a short reply carries it from (`MemberRow.carriedUnder`). */
  carriedUnder?: "question";
  /** What this member stays outside of because it stays the speaker's (`Escape`). */
  escapes?: Escape[];
  /** The carried frames, by carry kind, it stays inside though it escapes `carried` (`MemberRow.insideCarried`). */
  insideCarried?: ("channel" | "holder" | "notional")[];
  /** `false`: its content is not asserted, so the clause claims nothing. */
  claims?: false;
  /** The member's own cases against single families, tried before the row's text order. */
  cases?: MemberCase[];
  /** The anchor of the section that teaches this member. */
  anchor: string;
};

/**
 * What one frame family is, for deriving the pair table: where it sits, how it orders, what it stays outside of, and
 * its members.
 */
export type FamilyProfile = {
  family: FrameFamily;
  seat: Seat;
  order: FamilyOrder;
  /** The anchor of `order` where it is not `text`. */
  orderAnchor?: string;
  /**
   * A remark of the speaker's on the claim: it escapes `force` (it stays yours and outside what is asked) and commutes
   * with another remark. The anchor is the page that says it stays outside a question.
   */
  remark?: string;
  /** What else it stays outside of, each with the anchor that says so. */
  escapes?: Partial<Record<Exclude<Escape, "carried">, string>>;
  /** The anchor a row with the act word over it cites, where its page states the pair (default: the act edge). */
  underForce?: string;
  /** A holder seam sits on its word: the holder over it is fixed by word shape, citing this. */
  holderSeam?: string;
  /**
   * Its word can carry the holder seam: a channel or MAY, NOTIONAL (holder.md#naming-a-holder). The seam word covers
   * every frame its holder owns wherever it sits ({@link holderOwned}): under a holder the rest of the clause is the
   * holder's, and the seam word stays yours (holder.md#what-the-holder-covers).
   */
  seamHost?: true;
  /**
   * The families whose word, right after this family's own word, is its operand (`uom` and the stance after it): the two
   * words are one frame about just that word, so a frame of those families elsewhere in the clause commutes with it.
   */
  operand?: { families: FrameFamily[]; anchor: string };
  /** Extra anchors a text-order row with this family cites. */
  text?: TextAnchor[];
  /** The family's members that a pair row or a reader tells apart. */
  members?: MemberProfile[];
  /** Two frames of the family have a row of their own: by the family's order, or commuting, with its anchor. */
  self?: true | { commutes: string };
};

/**
 * The profiles. Their order is the order a text-order row lists its extra anchors in, and the order of the remarks'
 * anchors on the rows where two remarks commute. A `{ fromRows }` place takes its profile from the family row in
 * `src/grammar/` (scope-rows.ts).
 */
const PROFILE_TABLE: readonly (FamilyProfile | ProfileFromRows)[] = [
  { fromRows: "force" },
  { fromRows: "call" },
  // A channel backs the claim and is not part of it: attitude and mirative commute with it, and it covers a hinge
  // wherever it sits. MAY is part of the claim: text order.
  { fromRows: "stance" },
  { fromRows: "hinge" },
  { fromRows: "polarity" },
  { fromRows: "mirative" },
  { fromRows: "attitude" },
  { fromRows: "sake" },
  { fromRows: "contrary" },
  { fromRows: "say" },
  { fromRows: "holder" },
  { fromRows: "intention" },
  { fromRows: "ability" },
  { fromRows: "phase" },
  { fromRows: "residue" },
  { fromRows: "notional" },
  { fromRows: "occasion" },
  { fromRows: "binder" },
];

/** The profiles, each `{ fromRows }` place filled from its family row. */
export const PROFILES: readonly FamilyProfile[] = fillProfiles(PROFILE_TABLE);

const over = (family: FrameFamily, ...anchors: string[]): PairCase => ({ order: "over", over: family, anchors });
const commutes = (...anchors: string[]): PairCase => ({ order: "commutes", anchors });

/** A pair the rules cannot derive: its row, and why. */
export type PairException = { id: string; pair: [FrameFamily, FrameFamily]; kind: PairRow["kind"]; cases: PairCase[]; reason: string };

/** The pairs the rules cannot derive. */
export const EXCEPTIONS: readonly PairException[] = [
  {
    id: "hinge-occasion",
    pair: ["hinge", "occasion"],
    kind: "rule",
    cases: [over("occasion", "usually-vs-must.md#how-things-work")],
    reason: "the hinge holds for each occasion, wherever it sits",
  },
];

/** One side of a pair: a family, the member the resolve stage tagged, if any, and whether the holder seam sits on it. */
export type PairSide = { family: FrameFamily; member?: string; holderHost?: true };

/**
 * Whether a case's member condition holds for the two frames. With `other`, the side the condition does not match is
 * that member (a case between two members of one family).
 */
export function caseMatches(when: When | undefined, a: PairSide, b: PairSide, other?: FrameMember): boolean {
  if (!when) return true;
  const fits = (side: PairSide, family: string, members: readonly string[]): boolean =>
    side.family === family && side.member !== undefined && members.includes(side.member);
  return Object.entries(when).every(([family, members]) =>
    other === undefined
      ? [a, b].some((side) => fits(side, family, members as string[]))
      : (fits(a, family, members as string[]) && b.member === other) || (fits(b, family, members as string[]) && a.member === other),
  );
}

/** Whether a case holds for the two frames: its member condition, and a seam case's seam word. */
export function caseApplies(c: PairCase, a: PairSide, b: PairSide): boolean {
  if (!caseMatches(c.when, a, b, c.order === "commutes" ? c.other : undefined)) return false;
  return !(c.order === "over" && c.seam) || [a, b].some((side) => side.family === c.over && side.holderHost === true);
}

type Derived = { rule: string; row: PairRow };

const PROFILE = new Map(PROFILES.map((p) => [p.family, p]));

/**
 * The text-order case of a row with `a` and `b`: {@link TEXT_ORDER} first, then each profile's extra anchors in
 * profile order, each once. A profile that cites {@link TEXT_ORDER} in `text` adds nothing, since the case lists it first.
 */
export function textCase(a: FamilyProfile, b: FamilyProfile, profiles: readonly FamilyProfile[] = PROFILES): PairCase {
  return { order: "textOrder", anchors: [TEXT_ORDER, ...textAnchors(a, b, profiles)] };
}

function textAnchors(a: FamilyProfile, b: FamilyProfile, profiles: readonly FamilyProfile[]): string[] {
  const anchors: string[] = [];
  for (const profile of profiles) {
    if (profile !== a && profile !== b) continue;
    const other = profile === a ? b : a;
    for (const t of profile.text ?? []) {
      if (t.with && !t.with.includes(other.family)) continue;
      if (t.except?.includes(other.family)) continue;
      for (const anchor of t.anchors) if (anchor !== TEXT_ORDER && !anchors.includes(anchor)) anchors.push(anchor);
    }
  }
  return anchors;
}

function memberCases(a: FamilyProfile, b: FamilyProfile): PairCase[] {
  const cases: PairCase[] = [];
  for (const [self, other] of [
    [a, b],
    [b, a],
  ] as const) {
    for (const m of self.members ?? []) {
      for (const c of m.cases ?? []) {
        if (c.with !== other.family || !m.member) continue;
        if (c.member && c.order === "over") throw new Error(`family ${self.family} member ${m.id}: a case against one member commutes`);
        const when: When = { [self.family]: [m.member] };
        cases.push(c.order === "over" ? { ...over(self.family, ...c.anchors), when } : { ...commutes(...c.anchors), when, ...(c.member && { other: c.member }) });
      }
    }
    if (a === b) break;
  }
  return cases;
}

/**
 * Whether a holder in the clause owns the family's frames: every body frame but the holder itself and what stays yours
 * under a holder (holder.md#what-the-holder-covers).
 */
export function holderOwned(p: FamilyProfile): boolean {
  return p.seat === "body" && p.family !== "holder" && !p.escapes?.holder;
}

/** The seam word over a family the holder owns, wherever it sits: before the member cases and text order. */
function seamCases(a: FamilyProfile, b: FamilyProfile): PairCase[] {
  const cases: PairCase[] = [];
  for (const [host, other] of [
    [a, b],
    [b, a],
  ] as const) {
    if (host.seamHost && holderOwned(other)) cases.push({ order: "over", over: host.family, anchors: [HOLDER], seam: true });
    if (a === b) break;
  }
  return cases;
}

/**
 * The rule order: operand, call, edge, both escape each other, escape, covers, seam word, member case, text. Exceptions
 * come first.
 */
function derive(a: FamilyProfile, b: FamilyProfile, profiles: readonly FamilyProfile[]): Derived {
  const pair: [FrameFamily, FrameFamily] = [a.family, b.family];
  const exception = EXCEPTIONS.find((e) => (e.pair[0] === a.family && e.pair[1] === b.family) || (e.pair[0] === b.family && e.pair[1] === a.family));
  if (exception) return { rule: `exception:${exception.id}`, row: { pair, kind: exception.kind, cases: exception.cases } };
  // Two frames of one family that its row says commute: neither covers the other.
  if (a === b && typeof a.self === "object") return { rule: `self:${a.family}`, row: { pair, kind: "commutes", cases: [commutes(a.self.commutes)] } };
  // The word right after it is its operand, one frame with it: a frame of the operand's family elsewhere commutes.
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    if (x !== y && x.operand?.families.includes(y.family)) {
      return { rule: `operand:${x.family}`, row: { pair, kind: "commutes", cases: [commutes(x.operand.anchor)] } };
    }
  }
  const commuting = [a, b].find((p) => p.order === "commutes");
  if (commuting) return { rule: commuting.family, row: { pair, kind: "commutes", cases: [commutes(commuting.orderAnchor ?? "")] } };
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    if (x.seat === "edge" && y.seat === "body" && !y.remark) {
      return { rule: "edge", row: { pair, kind: "rule", cases: [over(x.family, y.underForce ?? ACT_EDGE)] } };
    }
  }
  if (a !== b && a.remark && b.remark) {
    const anchors = profiles.flatMap((p) => (p.remark ? [p.remark] : []));
    return { rule: "escape:each-other", row: { pair, kind: "commutes", cases: [commutes(...anchors)] } };
  }
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    const escapes: Partial<Record<"force" | "holder", string | undefined>> = { force: x.remark, holder: x.escapes?.holder };
    for (const escape of ["force", "holder"] as const) {
      const anchor = escapes[escape];
      if (y.family === escape && anchor) return { rule: `escape:${escape}`, row: { pair, kind: "rule", cases: [over(x.family, anchor)] } };
    }
  }
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    if (x.order !== "covers" || x === y) continue;
    if (y.holderSeam) return { rule: `seam:${x.family}`, row: { pair, kind: "wordShape", cases: [over(x.family, y.holderSeam)] } };
    return { rule: `covers:${x.family}`, row: { pair, kind: "rule", cases: [over(x.family, x.orderAnchor ?? "")] } };
  }
  return { rule: "text", row: { pair, kind: "rule", cases: [...seamCases(a, b), ...memberCases(a, b), textCase(a, b, profiles)] } };
}

function pairKey(a: FrameFamily, b: FrameFamily): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/**
 * The cases of the members that are part of the claim though their family is a remark (a prescription among the sake
 * words), before the pair's own: the act word covers one, as it covers the rest of the claim, and beside another remark
 * it keeps text order. Against any other family it orders as its family does.
 */
function claimCases(a: FamilyProfile, b: FamilyProfile, profiles: readonly FamilyProfile[]): PairCase[] {
  const cases: PairCase[] = [];
  for (const [self, other] of [
    [a, b],
    [b, a],
  ] as const) {
    if (!self.remark) continue;
    for (const m of self.members ?? []) {
      if (!m.claimed || !m.member) continue;
      const when: When = { [self.family]: [m.member] };
      if (other.seat === "edge" && other.order !== "commutes") cases.push({ ...over(other.family, m.claimed), when });
      else if (other.remark) cases.push({ ...textCase(a, b, profiles), when });
    }
  }
  return cases;
}

/** A pair's derived row with its {@link claimCases} first; a row that commuted has a rule once one of its cases orders it. */
function deriveWithMembers(a: FamilyProfile, b: FamilyProfile, profiles: readonly FamilyProfile[]): Derived {
  const { rule, row } = derive(a, b, profiles);
  const cases = claimCases(a, b, profiles);
  return cases.length === 0 ? { rule, row } : { rule, row: { ...row, kind: row.kind === "commutes" ? "rule" : row.kind, cases: [...cases, ...row.cases] } };
}

function deriveAll(profiles: readonly FamilyProfile[]): Map<string, Derived> {
  const out = new Map<string, Derived>();
  profiles.forEach((a, i) => {
    for (const b of profiles.slice(i + 1)) out.set(pairKey(a.family, b.family), deriveWithMembers(a, b, profiles));
  });
  for (const p of profiles) if (p.self) out.set(pairKey(p.family, p.family), derive(p, p, profiles));
  return out;
}

const DERIVED = deriveAll(PROFILES);

/**
 * The pair table (interpreter.md#pair-table): one row per pair of families that pair, and per family with a same-family
 * row. With `families` (the impact report's rows with a trait set), the table those rows would derive; else the grammar's.
 */
export function derivePairRows(families?: readonly FamilyRowIn[]): PairRow[] {
  const derived = families ? deriveAll(fillProfiles(PROFILE_TABLE, families)) : DERIVED;
  return [...derived.values()].map((d) => d.row);
}

/**
 * The rule that decided a pair: `operand:<family>` (the family whose operand the other's word is), `call`, `edge`, `escape:each-other`, `escape:force`, `escape:holder`, `seam:holder`,
 * `covers:holder`, `seam-word` (the seam word over a family the holder owns), `member:<id>` (a member case that matches
 * the two sides), `exception:<id>`, `self:<family>` (two frames of one family that commute), `text`, or `never` for a family
 * that never pairs.
 */
export function explainPair(a: FrameFamily | PairSide, b: FrameFamily | PairSide): string {
  const [x, y] = [a, b].map((s) => (typeof s === "string" ? { family: s } : s)) as [PairSide, PairSide];
  if (!PROFILE.has(x.family) || !PROFILE.has(y.family)) return "never";
  const derived = DERIVED.get(pairKey(x.family, y.family));
  if (!derived) return "text";
  if (derived.rule.startsWith("exception:")) return derived.rule;
  const found = derived.row.cases.find((c) => caseApplies(c, x, y));
  if (found?.order === "over" && found.seam) return "seam-word";
  if (found?.when) {
    const [family, members] = Object.entries(found.when)[0] ?? [];
    const member = PROFILE.get(family as FrameFamily)?.members?.find((m) => m.member && members?.includes(m.member));
    return `member:${member?.id ?? "?"}`;
  }
  return derived.rule;
}

/**
 * The member a frame is by its word (`MemberRow.word`), as its tag: a feeling word (`thudathumum`), a prescription
 * (`thawethem`), an attitude about something still open (`theguyom`, *hopefully*). Undefined for a word that makes it none.
 * The scope stage asks it once, for the frame's `member`; a reader takes the tag from the frame.
 */
export function wordMember(family: FrameFamily, key: string, word: LexWord): FrameMember | undefined {
  return memberOfWord(family, key, word)?.member;
}

/** The member a word of the key `key` is, of those told by their word alone. */
const memberOfWord = (family: FrameFamily, key: string, word: LexWord): MemberProfile | undefined =>
  PROFILE.get(family)?.members?.find((m) => m.word && (!m.keys || m.keys.includes(key)) && slotMatches(m.word, word));

/** Whether a short reply carries a word from a question that says it, as the thing the question asks about (`MemberRow.carriedUnder`). */
export const carriedFromQuestion = (family: FrameFamily, key: string, word: LexWord): boolean => memberOfWord(family, key, word)?.carriedUnder === "question";

/** Whether a family's member tag is of a member told by its word: a reading shows none of these (`Frame.wordMember`). */
export const isWordMember = (family: FrameFamily, tag: string | undefined): boolean =>
  tag !== undefined && (PROFILE.get(family)?.members?.some((m) => m.word && m.member === tag) ?? false);

/**
 * A frame's member tag as the pair table reads it: none where the turn's act is the one that leaves the member a remark
 * (`remarkUnder`). Under a command the *should* stays yours, and the command asks only for the act (for-a-sake.md#whose-stake).
 */
export function pairMember(family: FrameFamily, tag: string | undefined, act?: "command"): string | undefined {
  return act && PROFILE.get(family)?.members?.some((m) => m.member === tag && m.remarkUnder === act) ? undefined : tag;
}

/** The members of each family that satisfy `test`. */
export function membersWhere(test: (member: MemberProfile) => boolean): { family: FrameFamily; member: MemberProfile }[] {
  return PROFILES.flatMap((p) => (p.members ?? []).filter(test).map((member) => ({ family: p.family, member })));
}
