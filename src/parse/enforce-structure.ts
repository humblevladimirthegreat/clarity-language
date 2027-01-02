/** Structure checks on the parsed tree: units in a clause, joins and lists, hosted words, offsets, channels and islands. */
import { listHolds } from "../forms/job-lists.js";
import { writtenBeside } from "../forms/word-reads.js";
import { pronounRoot } from "./pronoun-parts.js";
import { joinParts, isKindReference, isSharedAdjectivePackage, isSharedHUnit, isScaleShared, taggedGroup, taggedItems, verbsOf, visitUnit, type Visitor, vpUnitLists, type AstNode, visitClause, islandClauseGroup } from "./ast-walk.js";
import { isStandIn, type ClassifyTables, isGroundsChannel, isAsOfOverlay, isBarStance } from "./classify.js";
import { enforceRetiredHUnit } from "./enforce-retired.js";
import { enforceAfterRow, enforceHosted, enforceWordRow, type Placed, enforceAt, enforceCount, enforcePlacementRow, enforceScope, enforceSidesRow, enforceUnitListHook, enforceUnitsRow, rowPredicate } from "./enforce-rows.js";
import { isRankMarker, isUnpickedJoinHost } from "./enforce-word.js";
import { ConstructionError, firstWord } from "./enforce.js";
import { isGenitiveHookWord, itemHookJob, nextUnit, phraseRole, sameRolePhrases } from "./hook-jobs.js";
import { bodySign } from "../forms/number-body.js";
import { kinNumber } from "./kin-number.js";
import { rolePronounRoots, isTopicPronoun, isGenericPronoun, isQuantifierFence } from "./resolve.js";
import { isLoneTopic, readsSentenceBefore, sentenceBeforeReply, sentenceRightBefore, verblessKind, type VerblessContext } from "./verbless.js";
import { joinHook, actWord } from "./series.js";
import type { Position } from "../grammar/types.js";
import { namedBy } from "./enforce-binding.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { hasVowel } from "../forms/vowel-parts.js";
import type { AnaphorBind, Clause, CoordShared, Hosted, HUnit, IslandUnit, LeftEdge, LexWord, NpCoord, NpPackage, ParseResult, Series, TurnWordMods, Unit } from "./types.js";
import { doubledVerbSlot } from "./verb-items.js";
import { hingeSense, hostedListJoin, hostedShared, isAside, isAskingAct, restrictorOccasions, unitBefore } from "./scope.js";
import { unitWord } from "./slot-match.js";
import { jobOfParts } from "../forms/series-parts.js";
import { actJobOf } from "../forms/word-codes.js";
import { isMemberIn, memberSpelling } from "../forms/set-jobs.js";
import { HOSTED, frontSpelling } from "../forms/leaf-front.js";
import { hookParts } from "../forms/hook-members.js";

/**
 * A hooked join on hook **-l** or **-m** takes its landmark, the `bl-` word right after it (hooked-joins.md#hooked-joins).
 * Code, not `hookedJoinLandmark`'s row: no slot field marks the hosted `bl-` word its partner is.
 */
function enforceHookedJoinLandmark(join: LexWord, landmark: LexWord | undefined): void {
  const hook = joinHook(join);
  if (hook && hookParts(hook).ending !== ENDING.resume && !landmark) throw new ConstructionError("hookedJoinLandmark", join.raw);
}

/**
 * A hosted word and its bound `/b/`: a landmark lateral and an as-of word that introduces need it, an as-of word that
 * resumes takes none (rows `landmarkLateralBound`, `asOfResumeBound`, `asOfIntroduceBound`; viewpoint.md, as-of.md).
 */
function enforceBoundRows(placed: Placed, tables: ClassifyTables): void {
  for (const id of ["landmarkLateralBound", "asOfResumeBound", "asOfIntroduceBound"]) enforceAfterRow(id, placed, tables);
}

/** A join word's series (such as `SERIES.and` or `SERIES.anythingBut`), or undefined for any other word. */
export function series(word: LexWord | undefined): Series | undefined {
  return word?.family.kind === "joinMarker" ? word.family.series : undefined;
}

function isHinge(word: LexWord): boolean {
  return word.overlay?.kind === "clause_hinge";
}

/**
 * The clause's own stance words, which a rule with the scope `clause` reads: each `/h/` unit's word, not the words of a
 * dependent sentence inside it, which has a holder of its own (holder.md#what-the-holder-covers).
 */
function clauseScopeWords(clause: Clause): LexWord[] {
  return clause.units.flatMap((unit) => (unit.kind === ROLE.adverb ? [unit.unit.word] : []));
}

function isRespectively(word: LexWord): boolean {
  return word.overlay?.kind === "pairing";
}

/** A marked list is an and-list paired with another and-list of the same length (list-structure.md#respectively). */
export function enforceRespectively(units: Unit[]): void {
  const lists: { length: number; marker?: string | undefined; raw: string }[] = [];
  for (const part of joinParts(units)) {
    // The unpicked marker `wohevem` before a tie or hooked join on `-m` is `enforceUnpicked`'s, not a list marker.
    const joinModifiers = part.joinModifiers.filter((w) => w.overlay?.kind !== "unpicked" || !isUnpickedJoinHost(part.join));
    for (const w of joinModifiers) {
      if (!isRespectively(w)) throw new ConstructionError("joinDetail", writtenBeside(w, part.join));
    }
    if (series(part.join) !== SERIES.and || part.items < 2) {
      if (joinModifiers.length > 0) throw new ConstructionError("joinDetail", writtenBeside(joinModifiers[0]!, part.join));
      continue;
    }
    if (joinModifiers.length > 0 && !(part.join!.ending && isMemberIn("parser.RESPECTIVELY_ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS", part.join!.ending))) {
      throw new ConstructionError("joinDetail", `${joinModifiers[0]!.raw} ${part.join!.raw}`);
    }
    lists.push({ length: part.items, marker: joinModifiers[0]?.raw, raw: part.join!.raw });
  }
  lists.forEach((list, i) => {
    if (!list.marker) return;
    if (!lists.some((other, j) => j !== i && other.length === list.length)) {
      throw new ConstructionError("respectivePartner", `${list.marker} ${list.raw}`);
    }
  });
}

/** Whether a join word ranks (`zol`, `zoel`; bars.md#sake-bars). */
function isRankJoin(join: LexWord | undefined): boolean {
  const s = series(join);
  return s !== undefined && isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES", s);
}

/** A `/w/` ordinal (`wrodol`) is a place on a scale: it needs the superlative shape, a single name before `zol` / `zuol` (comparatives.md § superlatives). */
function isRankPlace(word: LexWord): boolean {
  return word.pos === ROLE.nextDescriber && word.family.kind === "number" && isRankMarker(word.family.stem.marker);
}

/**
 * The shared items after a list's join (`afterListJoin`), each in text order: the shared word, with the join before it
 * (row `pluralKindAfterUniversal`); `rankJoinNumberManner` as code, which no slot states; then a shared `/ɡ/`'s first
 * modifier, with the join before it (row `tieDegree`: a tie has no gap to size, comparatives.md#equatives).
 */
export function enforceShared(join: LexWord | undefined, shared: CoordShared[], tables: ClassifyTables): void {
  const s = series(join);
  if (!s) return;
  // A further adjective of the kind itself is one of its adjectives, which stay singular ({@link enforceKindSingular}).
  const plural = s === SERIES.everythingBut && join!.ending === ENDING.named ? shared.slice(1).find((item) => item.word.plural) : undefined;
  if (plural) throw new ConstructionError("pluralKindReference", `${join!.raw} ${shared[0]!.word.raw} ${plural.word.raw}`);
  for (const item of shared) {
    enforceAt("afterListJoin", { word: item.word, before: join, detail: `${join!.raw} ${item.word.raw}` }, tables);
    if (isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES", s) && isSharedHUnit(item) && !isScaleShared(item) && item.word.family.kind === "number") {
      throw new ConstructionError("rankJoinNumberManner", `${join!.raw} ${item.word.raw}`);
    }
    const degree = isSharedAdjectivePackage(item) ? item.modifiers[0] : undefined;
    if (degree) enforceAt("afterListJoin", { word: degree, before: join, detail: `${join!.raw} ${degree.raw}` }, tables);
  }
}

/** A list a relation or a hinge hosts reads as it does in a role, so the words its join shares keep that list's rules (`hewem blual godozel`). */
function enforceHostedShared(hosted: Hosted | undefined, tables: ClassifyTables): void {
  const join = hostedListJoin(hosted);
  if (hosted && join) enforceShared(join, hostedShared(hosted), tables);
}

/** The words a unit says of the clause's subject: its adjective or each adjective of its list, or its verbs and their joins. */
function predicateWords(unit: Unit): LexWord[] {
  if (unit.kind === "predicate") return [unit.adj.word];
  if (unit.kind === "adjectiveCoord") return unit.coord.parts.flatMap((part) => [...part.items.flatMap((item) => (item.kind === "adj" ? [item.adj.word] : [])), ...part.shared.map((item) => item.word)]);
  if (unit.kind === "vp") return [...verbsOf(unit.coord), ...unit.coord.parts.flatMap((part) => (part.join ? [part.join] : []))];
  return [];
}

/**
 * The kind itself (`zuan` + the kind on shared `/ɡ/`) is one individual, so in a clause it is the subject of, its verb
 * and its adjectives (the predicate `/ɡ/` words) take no collective `-x` (universals-domains.md#kind-reference).
 */
export function enforceKindSingular(clause: Clause): void {
  const subject = clause.units.find((unit) => unit.kind === "np" && unit.coord.level === ROLE.subject);
  if (subject?.kind !== "np" || subject.coord.parts.length !== 1 || !isKindReference(subject.coord.parts[0]!)) return;
  const kind = `${subject.coord.parts[0]!.join!.raw} ${subject.coord.parts[0]!.shared[0]!.word.raw}`;
  for (const unit of clause.units) {
    const plural = predicateWords(unit).find((word) => word.plural);
    if (plural) throw new ConstructionError("pluralKindReference", `${kind} ${plural.raw}`);
  }
}

/**
 * Checks a stand-in in an `/h/` unit's hosted `/b/` slot: an evidence channel takes `blarl` (evidentiality.md#evidence-clause),
 * a likeness or a hooked join may take `blarl`, and otherwise only a clause hinge hosts one. Throws `standInHost`, or
 * `hingeStack` for a hinge right before the channel; a hinge before a hinge is {@link enforceHingeStack}'s.
 */
export function enforceHostedStandIn(units: Unit[], index: number, unit: HUnit, tables: ClassifyTables): void {
  const hosted = unit.hosted!;
  const host = unit.word;
  const bound = hosted.grounds ?? hosted.bound;
  const s = series(bound);
  if (isGroundsChannel(host, tables)) {
    // Evidence clause (evidentiality.md#evidence-clause): `barl`, alone or after the offset; never a hinge stack.
    if (bound.pos !== ROLE.extraNoun || s !== SERIES.and) throw new ConstructionError("standInHost", `${host.raw} ${bound.raw}`);
    const prev = units[index - 1];
    if (prev?.kind === ROLE.adverb && !prev.unit.hosted && isHinge(prev.unit.word)) {
      throw new ConstructionError("hingeStack", `${prev.unit.word.raw} ${host.raw}`);
    }
    return;
  }
  // A likeness's model may be an event: `humum blarl` + the next sentence (relations.md#likeness). So may the time an
  // `/h/` hooked join bounds (`huxal blarl`, hooked-joins.md#hooked-joins-clause).
  if (!hosted.grounds && (host.overlay?.kind === "likeness" || joinHook(host)) && bound.pos === ROLE.extraNoun && s === SERIES.and) return;
  // A channel that takes no grounds has its own row, on the page that says which three do (`groundsChannel`).
  const channel = host.pos === ROLE.stance && host.overlay?.kind === "evidential";
  if (hosted.grounds || !isHinge(host)) throw new ConstructionError(channel ? "groundsChannel" : "standInHost", `${host.raw} ${bound.raw}`);
  // `blurl` only after the so-that or the if hinge (row `standInHostUndo`); a hinge's stand-in is otherwise `blarl`,
  // and one on another letter or with another vowel (`thovam durl`, `thahum burl`) is no hinge's stand-in at all.
  enforceAfterRow("standInHostUndo", { word: host, after: bound }, tables);
  if (!bound.bl || (s !== SERIES.not && s !== SERIES.and)) throw new ConstructionError("standInHost", `${host.raw} ${bound.raw}`);
}

/**
 * A hinge with no `/b/` of its own right before another hinge is a stack, whatever the second one hosts (a noun, a
 * stand-in, nothing). Two stacks have a reading: *only because* (`thebem thahum`, `gebem gahum`,
 * because-and-iff.md#choosing-a-hinge) and *even if* (`thezem thohem`, because-and-iff.md#unless-and-even-if). Throws
 * `hingeStack` for any other. An as-of word beside a hinge is no stack, since its resume has no `/b/` and its own rows
 * count it (`asOfPerHost`, `asOfResumeUnbound`, as-of.md#as-of), unless the second word opens a stand-in's dependent.
 * CAUSE goes right before a hinge (cause.md#mechanism), so a hinge right before `thewom` is a stack too.
 */
export function enforceHingeStack(lead: { word: LexWord; hosted?: unknown } | undefined, hinge: { word: LexWord; hosted?: Hosted | undefined }): void {
  if (lead && !lead.hosted && isHinge(lead.word) && !isAsOfOverlay(lead.word) && hinge.word.pos === ROLE.stance && hinge.word.overlay?.kind === "cause") throw new ConstructionError("hingeStack", `${lead.word.raw} ${hinge.word.raw}`);
  if (!lead || lead.hosted || !isHinge(lead.word) || !isHinge(hinge.word)) return;
  const dependent = hinge.hosted !== undefined && isStandIn(hinge.hosted.grounds ?? hinge.hosted.bound);
  if (!dependent && (isAsOfOverlay(lead.word) || isAsOfOverlay(hinge.word))) return;
  const stack = `${lead.word.overlay!.gloss} ${hinge.word.overlay!.gloss.replace(/^because\..*/, "because")}`;
  if (stack !== "only-if because" && stack !== "although if") throw new ConstructionError("hingeStack", `${lead.word.raw} ${hinge.word.raw}`);
}

/**
 * `+` / `-` of a signed offset in a hosted `/b/` (digitless `brul`, or a measure amount); zero has no sign (`bodySign`).
 * The offset is a number word: a noun with a numeric prefix (`blrubaxezuyol`) is a noun, and no offset. Nor is a count
 * after a hosted list's join (`herom blual gragel`), which is the list's shared word (`hostedShared`).
 */
export function offsetSign(hosted: Hosted | undefined): "+" | "-" | undefined {
  if (!hosted) return undefined;
  const number = [hosted.bound, hostedListJoin(hosted) ? undefined : hosted.amount].find((w) => w?.family.kind === "number");
  return number?.family.kind === "number" ? bodySign(number.family.stem) : undefined;
}

/** The `/h/` time hinges by gloss sense, for the offset warrant (dated-channel.md#counting-from-now); `scope.ts` and `resolve.ts` keep lists of their own. */
export const ENFORCE_TIME_HINGES: ReadonlySet<string> = new Set(["until", "by", "before", "after", "while"]);

function isTimeHinge(word: LexWord): boolean {
  return word.pos === ROLE.adverb && word.overlay?.kind === "clause_hinge" && ENFORCE_TIME_HINGES.has(hingeSense(word.overlay.gloss));
}

/** A `/th/` channel or PLAN: what licenses an offset from now (design-decisions D-10). */
function isWarrant(word: LexWord): boolean {
  return (word.pos === ROLE.stance && word.overlay?.kind === "evidential") || isPlan(word);
}

function isPlan(word: LexWord): boolean {
  return word.pos === ROLE.stance && word.overlay?.kind === "plan";
}

/** A word and what it hosts, as a partner row reads them: the `/b/` after it and the amount after that. */
function hostedPlaced(word: LexWord, hosted: HUnit["hosted"]): Placed {
  return { word, after: hosted?.bound, amount: hosted?.amount };
}

/** An offset's error text: the word, its `/b/` and the amount after it. */
function offsetDetail(word: LexWord, hosted: NonNullable<HUnit["hosted"]>): string {
  return `${word.raw} ${hosted.bound.raw}${hosted.amount ? ` ${hosted.amount.raw}` : ""}`;
}

/**
 * MEMORY takes only an earlier offset, LIVE none, and PLAN only a later one (dated-channel.md#counting-from-now): one
 * row per host set (`channelOffsetSign`, `.live`, `.plan`).
 */
function enforceChannelSign(word: LexWord, hosted: HUnit["hosted"], tables: ClassifyTables): void {
  if (!hosted) return;
  const placed = { ...hostedPlaced(word, hosted), detail: offsetDetail(word, hosted) };
  for (const id of ["channelOffsetSign", "channelOffsetSign.live", "channelOffsetSign.plan"]) enforceAfterRow(id, placed, tables);
}

/** Offsets from now (D-10): channel sign, stance-only as-of offsets, and time hinges that need a warrant. */
export function enforceOffsets(units: Unit[], directive: boolean, tables: ClassifyTables): void {
  let warranted = directive;
  const hinges: HUnit[] = [];
  for (const unit of units) {
    if (unit.kind !== ROLE.adverb) continue;
    const { word, hosted } = unit.unit;
    const sign = offsetSign(hosted);
    if (isWarrant(word)) warranted = true;
    // A rank number in the `/b/` a channel or PLAN hosts is no offset (dated-channel.md#counting-from-now): one row per host set.
    enforceAfterRow("channelRankOffset", { word, after: hosted?.bound }, tables);
    enforceAfterRow("channelRankOffset.plan", { word, after: hosted?.bound }, tables);
    if (!sign) continue;
    enforceAfterRow("asOfOffset", { ...hostedPlaced(word, hosted), detail: offsetDetail(word, hosted!) }, tables);
    enforceChannelSign(word, hosted, tables);
    if (isTimeHinge(word)) hinges.push(unit.unit);
  }
  if (!warranted && hinges.length > 0) {
    const hinge = hinges[0]!;
    throw new ConstructionError("hingeOffsetWarrant", `${hinge.word.raw} ${hinge.hosted!.bound.raw}`);
  }
}

/** A rank fence's bar: one value-setting stance, ranked against one item (bars.md#bars). */
export function enforceBars(coord: NpCoord, tables: ClassifyTables): void {
  for (const part of coord.parts) {
    const bars = part.items.flatMap((item) => (item.kind === "bar" ? [item.bar] : []));
    if (bars.length === 0) continue;
    // A holder word right before a PLAN or WANT bar is that bar's holder, built onto it, and no bar of its own.
    const words = part.items.flatMap((item) => (item.kind === "bar" ? [...(item.holder ? [item.holder.word.raw] : []), item.bar.word.raw] : []));
    for (const bar of bars) {
      if (!isBarStance(bar.word, tables)) throw new ConstructionError("barKind", writtenBeside(bar.word, part.join));
      enforceChannelSign(bar.word, bar.hosted, tables);
      enforceAfterRow("channelRankOffset", { word: bar.word, after: bar.hosted?.bound }, tables);
      enforceAfterRow("channelRankOffset.plan", { word: bar.word, after: bar.hosted?.bound }, tables);
      if (bar.hosted && (isStandIn(bar.hosted.bound) || (bar.hosted.grounds && isStandIn(bar.hosted.grounds)))) {
        enforceHostedStandIn([], 0, bar, tables);
      }
    }
    if (bars.length > 1 || part.items.length - bars.length > 1) {
      throw new ConstructionError("barCount", [...words, ...(part.join ? [part.join.raw] : [])].join(" "));
    }
  }
}

/** Whose say: a `bl-` word names someone over the act (`v`), or, under pair reach, the one party a participant's say is toward (permission-consent.md#say-words). */
export function enforceSayHost(unit: HUnit): void {
  const family = unit.word.family;
  if (family.kind !== "say") return;
  const bound = unit.hosted?.bound;
  if (bound && family.part !== ROLE.verb && !hasVowel(family.reach, VOWEL.front)) {
    throw new ConstructionError("sayHost", `${unit.word.raw} ${bound.raw}`);
  }
}

/**
 * `v` on **-m**, bare or with `bluwen` after it, is the speaker saying so, so a statement has no reading for it when the
 * speaker has a part in the act: the speaker's say over their own act is that part (`hwazem`). Under a question it asks
 * the listener (*May I sit?*). A word that says the speaker again (`zuwer`, `zwuzer` after `zuwen`) counts as `zuwen` does.
 */
export function enforceSaySpeaker(result: ParseResult): void {
  const anaphors = result.resolve?.anaphors ?? [];
  for (const utterance of result.utterances) {
    if (isAskingAct(actWord(utterance.left))) continue;
    for (const { clause } of utterance.bodies) {
      if (!clause.units.some((unit) => isSpeakerParticipant(unit, anaphors))) continue;
      for (const unit of clause.units) {
        if (unit.kind !== ROLE.adverb) continue;
        const { word, hosted } = unit.unit;
        // *We* in `bluwenx` or `blayan` names someone else beside the speaker, so only `bluwen` alone is the speaker's own say.
        if (hosted && !(!hosted.bound.plural && namedBy(hosted.bound, anaphors).every((named) => namesSpeaker(named) && !named.plural))) continue;
        if (word.family.kind === "say" && word.family.part === ROLE.verb && word.ending === ENDING.abstract) {
          throw new ConstructionError("saySpeaker", hosted ? `${word.raw} ${hosted.bound.raw}` : word.raw);
        }
      }
    }
  }
}

/** The speaker by name (`uwen`). */
function namesSpeaker(word: LexWord): boolean {
  return word.ending === ENDING.named && word.family.kind === "content" && word.family.roots[0] === pronounRoot("speaker");
}

/** The speaker and the listener by name (`ayan`). */
function namesYouAndMe(word: LexWord): boolean {
  return word.ending === ENDING.named && word.family.kind === "content" && word.family.roots[0] === pronounRoot("youAndMe");
}

/**
 * A `/z/` `/d/` `/b/` phrase that gives the speaker a part in the act. A `bl-` phrase is a hook's extra noun, such as an
 * owner (`dodozel om bluwen`), and no part of it.
 */
function isSpeakerParticipant(unit: Unit, anaphors: readonly AnaphorBind[]): boolean {
  if (unit.kind !== "np") return false;
  const heads = unit.coord.parts.flatMap((part) => part.items.flatMap((item) => (item.kind === "package" && !item.package.head.bl ? [item.package.head] : [])));
  return heads.some((head) => namedBy(head, anaphors).some((named) => namesSpeaker(named) || namesYouAndMe(named)));
}

/**
 * `uom` + a stance: the stance must say something the event can go against (the predicate of the row
 * `sentence.hookUnit.zone`). It hosts a stand-in by the unit list's rule ({@link enforceHostedStandIn}): a grounds
 * channel takes `blarl`, and no other stance after `uom` hosts one (contrary-to.md#channel-zone).
 */
function enforceZone(hook: LexWord, zone: HUnit, tables: ClassifyTables): void {
  if (!rowPredicate("sentence.hookUnit.zone")(zone.word, tables)) throw new ConstructionError("zoneKind", `${hook.raw} ${zone.word.raw}`);
  enforceChannelSign(zone.word, zone.hosted, tables);
  const stand = zone.hosted && (zone.hosted.grounds ?? zone.hosted.bound);
  if (stand && isStandIn(stand)) enforceHostedStandIn([], 0, zone, tables);
}

/** A unit's words, in order. */
function unitWords(unit: Unit | undefined): LexWord[] {
  const words: LexWord[] = [];
  if (unit) visitUnit(unit, { word: (w) => words.push(w) });
  return words;
}

/** The words on each side of a unit, skipping `/w/` detail. */
function edgeWord(unit: Unit | undefined, edge: "first" | "last"): LexWord | undefined {
  const words: LexWord[] = [];
  if (unit) visitUnit(unit, { word: (w) => words.push(w) });
  const content = words.filter((w) => w.pos !== ROLE.nextDescriber);
  return edge === "first" ? content[0] : content.at(-1);
}

/** A fill-ask blank as a whole phrase: one join word on **-r** with no items (`zar`, `dar`, `var`). */
function isBlankUnit(unit: Unit | undefined): boolean {
  const parts = unit?.kind === "np" || unit?.kind === "vp" ? unit.coord.parts : undefined;
  return parts?.length === 1 && parts[0]!.items.length === 0 && parts[0]!.join?.ending === ENDING.resume;
}

/**
 * A same-role word relates B, the phrase right after it, to A, the phrase right before it, which has B's role letter
 * (the one A rule of hooks.md#closed-open): `zazozon abam zahelan vowurol.` B keeps A's letter, and a `/b/` after the
 * word is no extra noun. In a chain the phrase right before a later word is the B before it, of the same role, and the
 * reader pairs each word with the role's first phrase. With no phrase of its role before it, a blank B (`yel abam zar
 * zazozon vowurol.`) takes A from the nearest phrase of its role after the pair.
 */
function enforceSameRoleWord(units: Unit[], at: number, position: Position | undefined, tables: ClassifyTables): void {
  const unit = units[at] as Extract<Unit, { kind: "hook" }>;
  const next = units[at + 1];
  const role = phraseRole(next);
  const run = [unit.word.raw, edgeWord(next, "first")?.raw].filter(Boolean).join(" ");
  // Code, not the rows `reserved.sameRoleExtraNoun` and its `.b`: their slot kind `hook` does not pick out a same-role
  // word, whose family is a content word's (run-state E13, Fields).
  if (unit.job === "extraNoun" || unit.job === "genitive" || unit.job === "stray" || role === ROLE.extraNoun) {
    throw new ConstructionError("sameRoleExtraNoun", run);
  }
  // An opening hook opens its clause, so no clause word stands before it.
  if (position) enforceAt(position, { word: unit.word, job: unit.job, detail: run }, tables);
  if (!role) throw new ConstructionError("sameRoleSides", run);
  const before = phraseRole(units[at - 1]) === role;
  const fronted = isBlankUnit(next) && !units.slice(0, at).some((u) => phraseRole(u) === role);
  const after = fronted && units.slice(at + 2).some((u) => phraseRole(u) === role);
  if (!before && !after) throw new ConstructionError("sameRoleSides", run);
}

/** The head of the `/b/` phrase after a hook, the word `hookStandIn` reads (hooks.md#since). */
function bPhraseHead(next: Unit | undefined): LexWord | undefined {
  if (next?.kind !== "np" || next.coord.level !== ROLE.extraNoun) return undefined;
  const first = next.coord.parts[0]?.items[0];
  return first?.kind === "package" ? first.package.head : undefined;
}

/**
 * The sentence after a stand-in names an event or a thing: stance words alone fill no slot, except a lone
 * sake word, which is a whole sentence about the speaker (dependents.md#dependent-clauses, how-you-feel.md#feeling-no-object).
 */
export function enforceDependentContent(clause: Clause): void {
  const dependent = clause.dependent;
  if (!dependent) return;
  // A noun stand-in (`zarl`) runs on into same-role nouns after it, which belong to the next sentence.
  const host = clause.units.at(-1);
  if (host?.kind === "np" && host.coord.parts.some((part) => part.items.length > 1)) return;
  const words = stanceOnly(dependent.clause.units);
  if (words.length > 0) throw new ConstructionError("dependentStanceOnly", [dependent.orodo, ...words].map((word) => word.raw).join(" "));
}

/** The words of a clause of `/h/` and `/th/` words alone, which names no event and no thing; none for any other clause, and for a lone sake word, a whole sentence. */
function stanceOnly(units: readonly Unit[]): LexWord[] {
  const words = units.flatMap((unit) => (unit.kind === ROLE.adverb ? [unit.unit.word] : []));
  return words.length < units.length || (words.length === 1 && words[0]!.reading === "sake") ? [] : words;
}

/**
 * The sentence after a speech-act verb starts right after the verb, where a plain `/b/` would read as the verb's
 * own: the person told goes before the verb, as before any stand-in (stand-in-roles.md#speech-act-verbs; D-100). A
 * `/b/` stand-in right after the verb (`varn barl`) takes that sentence itself, so it is the clause's stand-in and the
 * verb a plain one before it.
 */
export function enforceVerbContent(clause: Clause): void {
  const dependent = clause.dependent;
  if (!dependent) return;
  const before = unitWords(clause.units.at(-2)).at(-1);
  const [verb, after] = dependent.orodo.pos === ROLE.verb ? [dependent.orodo, dependent.clause.units[0]] : [before?.pos === ROLE.verb && before.reading === "standInNamed" ? before : undefined, clause.units.at(-1)];
  if (verb && after?.kind === "np" && after.coord.level === ROLE.extraNoun) throw new ConstructionError("standInVerbRecipient", `${verb.raw} ${firstWord(after)}`);
}

function sameRoleNps(prev: Unit | undefined, next: Unit | undefined): boolean {
  return prev?.kind === "np" && next?.kind === "np" && prev.coord.level === next.coord.level;
}


/**
 * Whether the unit at `at` stands before the verb: no verb before it and one after it. In a clause with no verb, the
 * predicate stands for the verb (in-clause-hooks.md#hook-resume).
 */
function beforeVerb(units: Unit[], at: number): boolean {
  const verb: Unit["kind"] = units.some((u) => u.kind === "vp") ? "vp" : "predicate";
  return !units.slice(0, at).some((u) => u.kind === verb) && units.slice(at + 1).some((u) => u.kind === verb);
}

/**
 * A restrictor that ends a list of occasions needs one before it: only the eight of `TIME_JOINS` (`hal` *never*,
 * `hual` *always*, `har` *sometimes* …) stand bare, on `/h/` and on `/w/` (more-occasions.md#more-occasions; D-98).
 * `listed` says whether the site found an occasion: on `/h/` the reader's list (`restrictorOccasions`, scope.ts), on
 * `/w/` the `/w/` word right before it in its run that is no restrictor. A hooked join's join part is its own row's
 * (`hookedJoinRestrictor`). Code, not `bareRestrictor`'s row: no partner field states a run that a frame word ends.
 */
export function enforceRestrictorOccasion(word: LexWord, listed: boolean): void {
  if (listed || word.reading !== "restrictor" || word.family.kind !== "joinMarker" || joinHook(word)) return;
  if (word.ending === undefined || !jobOfParts(["parser.TIME_JOINS"], word.family.series, word.ending)) throw new ConstructionError("bareRestrictor", word.raw);
}

/** An `/h/` word that can be an occasion where the reader keeps no list: any but a restrictor. */
function isOccasionWord(word: LexWord | undefined): boolean {
  return word?.pos === ROLE.adverb && word.reading !== "restrictor";
}

/** The `/h/` words a list shares after its join (`… val herulal`) are a run too: a restrictor there takes the shared `/h/` word before it. */
function enforceSharedRestrictors(shared: readonly CoordShared[]): void {
  shared.forEach((item, i) => {
    if (isScaleShared(item) || item.word.pos !== ROLE.adverb) return;
    const before = shared[i - 1];
    enforceRestrictorOccasion(item.word, before !== undefined && !isScaleShared(before) && isOccasionWord(before.word));
  });
}

/**
 * Each `/h/` restrictor of a unit list against its occasions: the reader's list, or the `/h/` word a list's join shares
 * right before it (`… val herulal hol`), which the reader's list does not hold. `lead` is that word where it stands
 * before the whole unit list (a verb list's shared units).
 */
function enforceListRestrictors(units: readonly Unit[], lead?: LexWord): void {
  const occasions = restrictorOccasions(units);
  units.forEach((unit, i) => {
    if (unit.kind !== ROLE.adverb || unit.unit.word.pos !== ROLE.adverb) return;
    const prev = units[unitBefore(units, i)];
    const before = !prev ? lead : prev.kind === ROLE.adverb ? undefined : unitWords(prev).at(-1);
    enforceRestrictorOccasion(unit.unit.word, occasions.has(unit.unit.word) || isOccasionWord(before));
  });
}

/**
 * The walk that holds each restrictor to its occasions (row `bareRestrictor`): the `/h/` restrictors of every unit
 * list and of the words a join shares, and the `/w/` restrictors of every run. `enforceResult` runs it last, so a
 * narrower rule names the sentence first. A `citation` (`citesOneWord`) is not held to it.
 */
export function restrictorVisitor(citation: boolean): Visitor {
  // The `/w/` word before, while the walk is inside one run of `/w/` words: it visits a host's run in text order, then the host.
  let run: LexWord | undefined;
  return {
    // A `/w/` restrictor's occasion is the `/w/` word right before it in its run, an earlier restrictor apart.
    word(word, slot) {
      const inRun = slot === "modifier" || slot === "hookModifier";
      if (inRun && isAside(word)) return;
      if (inRun) enforceRestrictorOccasion(word, run !== undefined && run.reading !== "restrictor");
      run = inRun ? word : undefined;
    },
    join(_join, site) {
      if (site.kind !== "clauseCoord") enforceSharedRestrictors(site.coord.parts[site.index]!.shared);
    },
    enter(node) {
      if (node.kind === "clause" && !citation) enforceListRestrictors(node.clause.units);
      if (node.kind === "island" && !islandClauseGroup(node.island.units)) enforceListRestrictors(node.island.units);
      if (node.kind !== "vp") return;
      for (const part of node.coord.parts) {
        for (const item of part.itemUnits ?? []) enforceListRestrictors(item.units);
        const lead = part.shared.at(-1);
        if (part.sharedUnits) enforceListRestrictors(part.sharedUnits, lead && !isScaleShared(lead) ? lead.word : undefined);
      }
    },
  };
}

/**
 * A phrase of one `/h/` word, with no end mark, cites the word (`hol`) and is no sentence, so nothing holds it to a
 * list of occasions.
 */
export function citesOneWord(result: ParseResult): boolean {
  const [turn, ...turns] = result.utterances;
  const [body, ...bodies] = turn?.bodies ?? [];
  if (!turn || !body || turns.length || bodies.length || body.punct || body.linker) return false;
  const { left } = turn;
  if (left.vocatives.length || left.interjections.length || left.polars.length || left.hook || left.leadForce || left.force) return false;
  const [unit, ...units] = body.clause.units;
  return unit?.kind === ROLE.adverb && !units.length && !unit.unit.modifiers.length && !unit.unit.hosted;
}

/**
 * Checks over one unit list (a clause body or an island): hosts, stand-ins, hooks, as-of counts.
 * Throws a `ConstructionError` at the first unit that breaks a rule.
 */
export function enforceUnitList(units: Unit[], tables: ClassifyTables): void {
  const doubled = doubledVerbSlot(units);
  if (doubled) throw new ConstructionError("verbSharedOwn", doubled.slot === ROLE.object ? "two objects for one verb" : "two recipients for one verb");
  enforceRespectively(units);
  let hAsOf = 0;
  let thAsOf = 0;
  units.forEach((unit, i) => {
    // An opening hook of a later clause: hook-jobs.ts finds it from the row that places it (`openingAt`).
    const position = unit.kind === "hook" ? unit.opening : undefined;
    const hosted = unit.kind === ROLE.adverb ? unit.unit.hosted : undefined;
    if (unit.kind === ROLE.adverb && hosted && (isStandIn(hosted.bound) || (hosted.grounds && isStandIn(hosted.grounds)))) {
      enforceHostedStandIn(units, i, unit.unit, tables);
    }
    if (unit.kind === ROLE.adverb) {
      const prev = units[i - 1];
      enforceHingeStack(prev?.kind === ROLE.adverb ? prev.unit : undefined, unit.unit);
    }
    if (unit.kind === ROLE.adverb) enforceSayHost(unit.unit);
    if (unit.kind === ROLE.adverb && isAsOfOverlay(unit.unit.word)) {
      if (unit.unit.word.pos === ROLE.stance) thAsOf += 1;
      else hAsOf += 1;
    }
    if (unit.kind === "hook" && unit.word.reading === "sameRole") {
      enforceSameRoleWord(units, i, position, tables);
      return;
    }
    if (unit.kind === "hook") enforcePlacementRow("genitiveHost", { word: unit.word, job: unit.job }, tables);
    // A landmark is spelled `bl-`; a plain `/b/` after a hook is a recipient, paired with one before it (hooks.md#extra-noun).
    if (unit.kind === "hook") enforcePlacementRow("hookPlainLandmark", { word: unit.word, job: unit.job }, tables);
    // A hook on a noun, or an extra-noun hook, ends its list: the same role after its landmark would be a list going on past the hook (list-structure.md#a-word-for-the-whole-list).
    if (unit.kind === "hook" && (unit.onLeft || unit.job === "extraNoun") && sameRoleNps(units[i - 1], units[i + 2])) throw new ConstructionError("listHookNotLast", unit.word.raw);
    // A clause hook between two phrases of one role (hooks.md#including-am-al): the phrases' roles agree (`zuvayal gelazem
    // ul zazozon`), or the words right beside the hook do (`zodozel gelazem al gonumul`, two adjectives of one noun).
    if (unit.kind === "hook") {
      const sides = {
        before: unitWords(units[i - 1]).reverse(),
        after: unitWords(units[i + 1]),
        afterClauseJoin: units[i - 1]?.kind === "clauseCoord",
        sameRole: sameRolePhrases(units[i - 1], units[i + 1]),
      };
      enforceSidesRow("hookSameRole", { word: unit.word, job: unit.job }, sides, tables);
      // Two number ends of a range share one line (ranges.md#number-ranges).
      if (unit.job === "span") enforceSidesRow("rangeEndpointKind", { word: unit.word, job: unit.job }, sides, tables);
    }
    if (unit.kind === "hook" && unit.zone) enforceZone(unit.word, unit.zone, tables);
    if (unit.kind === "hook" && !unit.zone) enforceAfterRow("hookStandIn", { word: unit.word, job: unit.job, after: bPhraseHead(units[i + 1]) }, tables);
    const next = units[i + 1];
    if (unit.kind === "hook") enforceUnitListHook({ word: unit.word, job: unit.job, next: nextUnit(next) }, tables);
    if (unit.kind === "hook" && position) enforceAt(position, { word: unit.word, job: unit.job }, tables);
    // A hook before the verb, with the last word of the unit before it (a stacked point-back hook, in-clause-hooks.md#hook-resume).
    if (unit.kind === "hook" && beforeVerb(units, i)) enforceAt("beforeVerb", { word: unit.word, job: unit.job, before: unitWords(units[i - 1]).at(-1) }, tables);
  });
  if (hAsOf > 1 || thAsOf > 1) throw new ConstructionError("asOfPerHost", "two as-of pairs");
}

/**
 * Whether the clause's subject names several, so that a likeness or locative word with no landmark compares or places
 * its members with each other (relations.md#likeness): a list, a plural, a counted noun, *you and me*, or a pronoun
 * (**-r**), which may stand for any of them.
 */
function severalSubject(clause: Clause): boolean {
  return clause.units.some((unit) => {
    if (unit.kind !== "np" || unit.coord.level !== ROLE.subject) return false;
    return unit.coord.parts.some((part) => part.join !== undefined || part.items.some((item) => item.kind === "package" && namesSeveral(item.package)));
  });
}

function namesSeveral(pkg: NpPackage): boolean {
  const { head } = pkg;
  if (head.plural || head.ending === ENDING.resume) return true;
  if (head.family.kind === "content" && head.family.roots[0] === pronounRoot("youAndMe")) return true;
  return pkg.adjs.some((adj) => adj.word.family.kind === "number");
}

/**
 * A hinge, a locative or a likeness word takes what completes it right after it, a `bl-` word or a stand-in (rows
 * `missingLandmark`, `missingLandmark.locative`, `missingLandmark.likeness`). The rows hold in a clause with a noun or
 * a verb: a phrase of describing words alone names the word or answers with it (`hedam`, `thebem thahum`). They hold
 * for no as-of word, which has its own rows ({@link enforceBoundRows}), and for no hinge right before the hinge that
 * takes the pair (`thebem thahum blerulal`, {@link enforceHingeStack}). A likeness or a locative stands without a
 * landmark where the members of a list or a plural are each other's ({@link severalSubject}).
 */
function enforceLandmarks(clause: Clause, tables: ClassifyTables): void {
  const units = clause.units.filter((unit) => unit.kind !== "clauseCoord");
  if (!units.some((unit) => unit.kind === "np" || unit.kind === "vp")) return;
  const several = severalSubject(clause);
  const words: LexWord[] = [];
  const bare: LexWord[] = [];
  const mutual = new Set<LexWord>();
  for (const unit of units) {
    visitUnit(unit, {
      word: (word) => void words.push(word),
      join: (_join, site) => {
        if (site.kind === "clauseCoord") return;
        for (const item of site.coord.parts[site.index]!.shared) mutual.add(item.word);
      },
      enter(node) {
        if (node.kind === "npPackage" && namesSeveral(node.pkg)) for (const adj of node.pkg.adjs) mutual.add(adj.word);
        if (node.kind === "adjectivePackage" && !node.pkg.hosted) bare.push(node.pkg.word);
        if (node.kind === "hUnit" && !node.unit.hosted) bare.push(node.unit.word);
      },
    });
  }
  for (const word of bare) {
    if (isAsOfOverlay(word)) continue;
    // A `/w/` word before the second hinge hedges the link (`thebem waburom thahum blerulal`).
    const next = words.slice(words.indexOf(word) + 1).find((later) => later.pos !== ROLE.nextDescriber);
    if (!(next && isHinge(next) && !isAsOfOverlay(next))) enforceAfterRow("missingLandmark", { word }, tables);
    if (several || mutual.has(word)) continue;
    for (const id of ["missingLandmark.locative", "missingLandmark.likeness"]) enforceAfterRow(id, { word }, tables);
  }
}

/** The AST checks as one handler set over the walk ([ast-walk.ts](./ast-walk.ts)). */
export function structureVisitor(tables: ClassifyTables, places: { seen: Set<LexWord>; shaped: Set<LexWord> }): Visitor {
  return {
    // *Respectively* (`wubam`) sits only right before a `/z/` `/d/` `/b/` join word (list-structure.md#respectively).
    word(word, slot) {
      if (isRespectively(word) && slot !== "joinModifier") throw new ConstructionError("joinDetail", word.raw);
      // An `/h/` hooked join is checked with its hosted slot; anywhere else one has no landmark slot.
      if (joinHook(word) && slot !== "head") enforceHookedJoinLandmark(word, undefined);
      if (isRankPlace(word)) places.seen.add(word);
    },
    join(join, site) {
      if (site.kind === "np") {
        const after = site.coord.parts[site.index]!.landmark;
        enforceAfterRow("hookedJoinPointBackLandmark", { word: join, after }, tables);
        enforceHookedJoinLandmark(join, after);
        enforceAfterRow("hookedJoinClause", { word: join, after }, tables);
      }
      if (site.kind === "np") enforceShared(join, site.coord.parts[site.index]!.shared, tables);
      if (site.kind === "vp") enforceShared(join, site.coord.parts[site.index]!.shared, tables);
      if (site.kind === "np") {
        const part = site.coord.parts[site.index]!;
        const lone = part.items.length === 1 && (series(join) === SERIES.rankMore || series(join) === SERIES.rankLess);
        for (const item of part.shared) {
          if (isScaleShared(item)) continue;
          if (lone) for (const mod of item.modifiers) places.shaped.add(mod);
        }
      }
    },
    // As the walk leaves a clause, after each island's own checks: the clause's one island (row `islandPerClause`), and
    // the words with nothing to complete them.
    exit(node) {
      if (node.kind !== "clause") return;
      enforceUnitsRow("islandPerClause", "clause", node.clause.units);
      enforceLandmarks(node.clause, tables);
    },
    enter(node) {
      switch (node.kind) {
        case "utterance":
          // A left-edge hook is discourse glue, with no clause word before it.
          for (const hook of [node.utterance.left.hook, ...(node.utterance.left.moreHooks ?? [])]) {
            if (hook) enforceAt("leftEdge", { word: hook, job: "discourse" }, tables);
          }
          return;
        case "clause":
          enforceUnitsRow("islandClauseWhole", "clause", node.clause.units);
          enforceUnitList(node.clause.units, tables);
          enforceDependentContent(node.clause);
          enforceVerbContent(node.clause);
          enforceKindSingular(node.clause);
          enforceScope("clause", clauseScopeWords(node.clause), tables);
          // At the end of a clause: its last unit, when it is a hook (a clause a join follows meets `beforeJoin` first).
          {
            const end = node.clause.units.at(-1);
            if (end?.kind === "hook") enforceAt("clauseEnd", { word: end.word, job: end.job }, tables);
          }
          return;
        case "island":
          enforceIsland(node.island, tables);
          return;
        case "np":
          enforceBars(node.coord, tables);
          if (!rankedUniversalFence(node.coord) && !deniedUniversalFence(node.coord)) {
            enforceLeadingFence(node.coord.parts as { items: unknown[]; join?: LexWord }[], (part) => part.items.length === 0, tables);
          }
          return;
        case "vp":
          for (const units of vpUnitLists(node.coord)) enforceUnitList(units, tables);
          enforceLeadingFence(node.coord.parts as { items: unknown[]; join?: LexWord }[], (part) => part.items.length === 0, tables);
          return;
        case "g":
          enforceLeadingFence(node.coord.parts as { items: unknown[]; join?: LexWord }[], (part) => part.items.length === 0, tables);
          return;
        case "adjectivePackage":
          enforceBoundRows({ word: node.pkg.word, after: node.pkg.hosted?.bound }, tables);
          enforceHostedShared(node.pkg.hosted, tables);
          if (node.pkg.hosted) enforceHosted({ ...hostedPlaced(node.pkg.word, node.pkg.hosted), detail: offsetDetail(node.pkg.word, node.pkg.hosted) }, tables);
          // A noun's as-of pair takes no offset either: the `/ɡ/` word hosts its snapshot (as-of.md#as-of).
          if (node.pkg.hosted && isAsOfOverlay(node.pkg.word)) {
            enforceAfterRow("asOfOffset", { ...hostedPlaced(node.pkg.word, node.pkg.hosted), detail: offsetDetail(node.pkg.word, node.pkg.hosted) }, tables);
          }
          if (node.pkg.asOf) {
            enforceBoundRows({ word: node.pkg.asOf.word, after: node.pkg.asOf.bound }, tables);
            // In `wenam bazurom grubal` the parse puts the pair on the amount after its measure, the offset's number.
            {
              const { word, bound } = node.pkg.asOf;
              const amount = node.pkg.word.family.kind === "number" ? node.pkg.word : undefined;
              enforceAfterRow("asOfOffset", { word, after: bound, amount, detail: [word, bound, amount].flatMap((part) => (part ? [part.raw] : [])).join(" ") }, tables);
            }
          }
          if (node.pkg.likeness) enforceAfterRow("likenessIntroduceModel", { word: node.pkg.likeness.word, after: node.pkg.likeness.bound }, tables);
          return;
        case "npPackage":
          // A noun takes at most one as-of word, a pair or a resume (as-of.md#as-of).
          if (node.pkg.adjs.filter((adj) => isAsOfOverlay(adj.word)).length > 1) throw new ConstructionError("asOfPerHost", "two as-of pairs on one noun");
          node.pkg.adjs.forEach((adj, i) => enforceHingeStack(node.pkg.adjs[i - 1], adj));
          enforceGenericNumber(node.pkg);
          // A hook + `/b/` before a list's join word rides on the last item as a hosted pair (buildNpCoord). The pair is
          // no unit of the clause's list, so the unit-list hook rows run here: a resume hook takes no landmark.
          for (const adj of node.pkg.adjs) {
            if (adj.word.family.kind !== "hook" || !adj.hosted) continue;
            enforceUnitListHook({ word: adj.word, job: itemHookJob(adj.word), next: { role: adj.hosted.bound.pos, bl: Boolean(adj.hosted.bound.bl) } }, tables);
          }
          return;
        case "hUnit":
          enforceAfterRow("hookedJoinPointBackLandmark", { word: node.unit.word, after: node.unit.hosted?.bound }, tables);
          enforceHookedJoinLandmark(node.unit.word, node.unit.hosted?.bound);
          enforceAfterRow("hookedJoinClause", { word: node.unit.word, after: node.unit.hosted?.bound }, tables);
          enforceBoundRows({ word: node.unit.word, after: node.unit.hosted?.bound }, tables);
          enforceHostedShared(node.unit.hosted, tables);
          if (node.unit.hosted) enforceHosted({ ...hostedPlaced(node.unit.word, node.unit.hosted), detail: offsetDetail(node.unit.word, node.unit.hosted) }, tables);
          // Code, not `retiredDespiteHinge`'s row: its partner kind `standIn` is the forward stand-ins only, where the code
          // also lets a back stand-in (`hezem blarth`) pass (run-state E13, Fields).
          enforceRetiredHUnit(node.unit);
          return;
        case "clauseCoord": {
          const last = node.coord.links.at(-1);
          if (node.coord.first && last && !last.clause) throw new ConstructionError("clauseSingleItem", last.join.raw);
          // A join with a clause after it joins that clause to the one before: `ua`, `ue` and `-r` join none (the
          // row `clauseJoinSeries`). One with no clause after it is a clause of its own (`xual.`, `xam xar`).
          for (const link of node.coord.links) if (link.clause) enforceWordRow("clauseJoinSeries", link.join, tables);
          // Before a join: the last unit of each clause that a clause join follows, when it is a hook (the one kind of
          // word a row places there).
          for (const clause of [node.coord.first, ...node.coord.links.slice(0, -1).map((link) => link.clause)]) {
            const end = clause?.units.at(-1);
            if (end?.kind === "hook") enforceAt("beforeJoin", { word: end.word, job: end.job }, tables);
          }
          return;
        }
      }
    },
  };
}

/**
 * Checks a turn's left edge: a call takes no act or polar series on `-n` (speech-moves.md#vocative), and there are at
 * most two polar words, side by side, none before the act word (questions.md#polar-particle). Throws `polarOrder` for
 * the polar order.
 */
export function enforceForcePair(left: LeftEdge, tables: ClassifyTables): void {
  // Two polar words stand side by side, as two act words do: the same one twice insists, and in two different ones the
  // first is the answer. A third, a word between the two, or a polar word before an act word is not one answer
  // (questions.md#polar-particle). An act or polar series with **-n** names no one to call (speech-moves.md#vocative).
  for (const call of left.vocatives) enforceWordRow("turnSeriesCall", call, tables);
  const act = actWord(left);
  const [first, second] = left.polars;
  const apart = first && second && (second.at ?? 0) - (first.at ?? 0) !== 1;
  if (left.polars.length > 2 || apart || (act && left.polars.some((polar) => (polar.at ?? 0) < (act.at ?? 0)))) {
    throw new ConstructionError("polarOrder", left.polars.map((polar) => polar.raw).join(" "));
  }
}

/**
 * A `/ɡ/` word right after the verb, or after the verb and a point-back hook, has no reading, whatever follows it
 * (predication.md#property-is-adj); nor has one that an `/h/` word or a point-back hook sets off from its noun, on
 * either side of the verb. Read in every clause: a dependent sentence and a joined clause too.
 */
export function enforceVerbPredicate(units: Unit[], tables: ClassifyTables): void {
  if (!units.some((unit) => unit.kind === "vp")) return;
  units.forEach((unit, i) => {
    const next = units[i + 1];
    const word = next && (unitWord(next) ?? unitWords(next)[0]);
    if (!word) return;
    const position = unit.kind === "vp" ? "afterVerb" : isFreeWord(unit) ? "afterFreeWord" : undefined;
    if (position) enforceAt(position, { word, job: next.kind === "hook" ? next.job : undefined, unit: next, later: units.slice(i + 2) }, tables);
  });
}

/** Whether a unit is an `/h/` word (not a `/th/` stance, which may cover the `/ɡ/` word after it) or a hook that points back. */
const isFreeWord = (unit: Unit): boolean => (unit.kind === ROLE.adverb ? unit.unit.word.pos === ROLE.adverb : unit.kind === "hook" && unit.job === "resume");

/**
 * A plain `/ɡ/` describes the noun before it; one ahead of every noun in a clause with a verb has no reading
 * (left-bound-adjectives.md#left-bound-adjectives). A verbless clause may lead with its predicate (`yel war guzemel
 * zazozon.`), and a stand-in clause after it is that predicate's subject (`gunugem zarl …`).
 */
export function enforceLeadingPredicate(units: Unit[], tables: ClassifyTables): void {
  const first = units[0];
  const word = first && (unitWord(first) ?? unitWords(first)[0]);
  if (word) enforceAt("clauseStart", { word, job: first.kind === "hook" ? first.job : undefined, unit: first, later: units.slice(1) }, tables);
}

/**
 * A tag right after a `zual` / `zuam` / `zul` fence binds each member in turn (universals-domains.md#bound-tags): a
 * pseudonym (**-n**) is a constant, so it cannot be bound; and on the `zul` that denies a `zual` fence (not every) the
 * denial leaves no member for the tag to name.
 */
export function enforceFenceTag(node: AstNode): void {
  if (node.kind !== "np") return;
  node.coord.parts.forEach((part, i) => {
    const join = part.join;
    if (!part.tag || join?.family.kind !== "joinMarker" || !isQuantifierFence(join)) return;
    const series = join.family.series;
    if (part.tag.ending === ENDING.named) throw new ConstructionError("tagConstantBound", `${join.raw} ${part.tag.raw}`);
    const before = node.coord.parts[i - 1]?.join;
    if (series === SERIES.not && part.items.length === 0 && before?.family.kind === "joinMarker" && before.family.series === SERIES.everythingBut) {
      throw new ConstructionError("tagNegatedEvery", `${before.raw} ${join.raw} ${part.tag.raw}`);
    }
  });
}

/**
 * A tag names a phrase that is not already a pronoun with one fixed form (tag-pronouns.md#naming-with-a-tag): never a special,
 * generic, or topic pronoun, or another tag. A resume or role pointer may take one. After a phrase, or after a list's join
 * word, a tag **-l** takes no **-x**: the phrase says how many (`zodozelx zwal`), and only a bare `zwalx` brings in a group.
 */
export function enforceTagHost(node: AstNode): void {
  if (node.kind === "np") {
    for (const part of node.coord.parts) if (part.tag && part.join) enforceTagCount(part.tag, `${part.join.raw} ${part.tag.raw}`);
    return;
  }
  if (node.kind === "hUnit" || node.kind === "adjectivePackage") {
    const hosted = node.kind === "hUnit" ? node.unit.hosted : node.pkg.hosted;
    for (const { word, tag } of taggedItems(hosted)) enforceTagged(word, tag);
    const group = taggedGroup(hosted);
    if (group) enforceTagCount(group.tag, `${group.join.raw} ${group.tag.raw}`);
  }
  if (node.kind === "npPackage" && node.pkg.tag) enforceTagged(node.pkg.head, node.pkg.tag);
}

/** One phrase, by its head, and the tag that names it ({@link enforceTagHost}). */
function enforceTagged(head: LexWord, tag: LexWord): void {
  const root = head.family.kind === "content" && head.family.roots.length === 1 ? head.family.roots[0]! : undefined;
  const special = head.ending === ENDING.named && root !== undefined && rolePronounRoots().has(root);
  if (special || isTopicPronoun(head) || isGenericPronoun(head) || head.family.kind === "tag") {
    throw new ConstructionError("tagPronoun", `${head.raw} ${tag.raw}`);
  }
  enforceTagCount(tag, `${head.raw} ${tag.raw}`);
}

/**
 * The generic pronoun takes no number, since it already means people at large (the row `genericNumber`,
 * pronouns.md#generic-pronoun; D-104). A kin number names a relative and counts nobody: `zeyen growubal`.
 */
export function enforceGenericNumber(pkg: NpPackage): void {
  if (!isGenericPronoun(pkg.head)) return;
  const number = [...pkg.glAdjs, ...pkg.adjs].find((adj) => adj.word.family.kind === "number" && kinNumber(adj.word) === undefined);
  if (number) throw new ConstructionError("genericNumber", `${pkg.head.raw} ${number.word.raw}`);
}

/** The `tagPlural` row's phrase case: a tag **-l** with **-x** right after the phrase or list it names. */
function enforceTagCount(tag: LexWord, at: string): void {
  if (tag.ending === ENDING.concrete && tag.plural) throw new ConstructionError("tagPlural", at);
}

/** A command, request or prohibition act word (`yol`, `yom`, `yor`, `yul`, `yum`, `yur`), not an answer word such as `yuol`. */
export function isDirectiveAct(act: LexWord): boolean {
  const found = actJobOf(act);
  return found !== undefined && listHolds("parser.DIRECTIVE_ACTS", found.set, found.job);
}

/**
 * A command, request or prohibition is not a claim or news, so on its own clause MIRATIVE (mirative.md#mirative), MAY
 * (knowing.md#may) and every channel but REPORTED, a relayed order (evidentiality.md#carry-forward), have no reading.
 */
export function enforceDirectiveRemarks(result: ParseResult): void {
  for (const scope of result.resolve?.scope ?? []) {
    const utterance = result.utterances[scope.utteranceIndex];
    const act = utterance && actWord(utterance.left);
    if (!utterance || !act || !isDirectiveAct(act)) continue;
    if (!utterance.bodies.some((body) => body.clause === scope.clause)) continue;
    // A holder's stance is someone else's word on the command (holder.md#what-the-holder-covers), not the speaker's remark.
    for (const { key, word, holderHost } of scope.frames) {
      if (holderHost) continue;
      if (key === "overlay:mirative:stance") throw new ConstructionError("directiveMirative", word.raw);
      if (key === "overlay:may:stance") throw new ConstructionError("directiveMay", word.raw);
      if (key === "overlay:evidential:stance" && word.overlay?.gloss.split(".")[0] !== "REPORTED") {
        throw new ConstructionError("directiveChannel", word.raw);
      }
    }
  }
}

/**
 * `/w/` grades a reaction, never a call; a number cheer or a `/y/` span takes no describing words at all
 * (more-turn-words.md#describe-turn-word). The call's rule is the row `turnWordModifier`, a forbidden partner after the
 * `/w/`: the `/w/` words of a call stand right before it, so the last one is the word before the call. The cheer's and
 * the span's is `turnWordBare`. A mention marker before a `/y/` span is the row `ySpanType`'s, raised first: a mention
 * talks about a word, so it neither calls nor reacts (spans-as-words.md#mention).
 */
export function enforceTurnWordMods(left: LeftEdge, tables: ClassifyTables): void {
  const mentioned = (mods: TurnWordMods, span: LexWord): void => {
    if (mods.glAdjs.some((adj) => adj.word.reading === "mention")) throw new ConstructionError("ySpanType", span.raw);
  };
  left.vocativeAdjs?.forEach((mods, i) => {
    const call = left.vocatives[i]!;
    mentioned(mods, call);
    const w = mods.w?.at(-1);
    if (w) enforceAfterRow("turnWordModifier", { word: w, after: call, detail: call.raw }, tables);
  });
  left.interjectionMods?.forEach((mods, i) => {
    const word = left.interjections[i]!;
    mentioned(mods, word);
    const described = mods.glAdjs.length > 0 || mods.w || mods.adjs.length > 0;
    if (described && (word.family.kind === "number" || word.family.kind === "writingSpan")) {
      throw new ConstructionError("turnWordBare", word.raw);
    }
  });
}

/**
 * An island's rules (scope-islands.md#scope-islands): the binder (`islandBinder`, a named predicate) before the counts
 * (`emptyIsland`, `islandSlotRole`, `islandOneSlot`), so an island with no binder raises `islandBinder` whatever its
 * roles; an empty island skips the binder, and the count raises `emptyIsland`.
 */
function enforceIsland(island: IslandUnit, tables: ClassifyTables): void {
  // A clause group's join is its binder, and each of its clauses is checked as a clause (scope-islands.md#clause-groups).
  if (islandClauseGroup(island.units)) {
    enforceUnitsRow("islandClauseStandIn", "island", island.units);
    enforceUnitsRow("islandClauseNested", "island", island.units);
    return;
  }
  if (island.units.length) enforceUnitsRow("islandBinder", "island", island.units);
  enforceCount("island", island.units, tables);
  enforceUnitList(island.units, tables);
}

/** `zuam gagadul thobam zel …`: a closed `ua` fence is the one item ranked against the bar after it (stance-bars.md#ranking-a-kind). */
function rankedUniversalFence(coord: NpCoord): boolean {
  const [fence, bar] = coord.parts;
  return (
    coord.parts.length === 2 &&
    fence!.items.length === 0 &&
    fence!.join?.family.kind === "joinMarker" &&
    fence!.join.family.series === SERIES.everythingBut &&
    bar!.items.length > 0 &&
    bar!.items.every((item) => item.kind === "bar")
  );
}

/** `zual gagadul zul`: a `ua` fence is the one item a `u` join denies, *not every cat* (universals-domains.md#not-every). */
function deniedUniversalFence(coord: NpCoord): boolean {
  const [fence, denial] = coord.parts;
  return (
    coord.parts.length === 2 &&
    fence!.items.length === 0 &&
    fence!.join?.family.kind === "joinMarker" &&
    fence!.join.family.series === SERIES.everythingBut &&
    denial!.items.length === 0 &&
    denial!.shared.length === 0 &&
    denial!.join?.family.kind === "joinMarker" &&
    denial!.join.family.series === SERIES.not &&
    denial!.join.ending !== ENDING.resume
  );
}

/** The join word of an empty first part of a list of two parts or more, at `listFirst` (row `leftFence`). */
function enforceLeadingFence<T extends { join?: LexWord }>(parts: T[], isEmpty: (part: T) => boolean, tables: ClassifyTables): void {
  const first = parts[0];
  if (parts.length >= 2 && first && isEmpty(first) && first.join) enforceAt("listFirst", { word: first.join }, tables);
}

/**
 * The stand-in a sentence ends on, whose content is the next sentence when that one opens with no act word, call, hook or
 * linker and is said by the same person (dependents.md#hinges), or undefined.
 */
function standInRightBefore(result: ParseResult, context: VerblessContext, utteranceIndex: number, bodyIndex: number): LexWord | undefined {
  const utterance = result.utterances[utteranceIndex]!;
  const { leadForce, force, vocatives, polars, interjections, hook } = utterance.left;
  if (utterance.bodies[bodyIndex]!.linker) return undefined;
  if (bodyIndex === 0 && (leadForce ?? force ?? hook ?? [...vocatives, ...polars, ...interjections][0])) return undefined;
  const before = sentenceRightBefore(result.utterances, context.goodbyes, utteranceIndex, bodyIndex);
  if (before?.bodyIndex === undefined) return undefined;
  const speakers = result.resolve?.speakers;
  if (speakers) {
    const at = result.utterances.slice(0, utteranceIndex).reduce((n, u) => n + Math.max(u.bodies.length, 1), bodyIndex);
    if (speakers[at] !== speakers[at - 1]) return undefined;
  }
  let last: LexWord | undefined;
  visitClause(result.utterances[before.utteranceIndex]!.bodies[before.bodyIndex]!.clause, { word: (word) => void (last = (word.at ?? 0) >= (last?.at ?? 0) ? word : last) });
  return last && isStandIn(last) ? last : undefined;
}

/** A clause's words in text order, each once (a hinge's stand-in is visited as hosted and as the dependent's), for an error's detail. */
function clauseText(clause: Clause): string {
  const words = new Set<LexWord>();
  visitClause(clause, { word: (word) => void words.add(word) });
  return [...words]
    .sort((a, b) => (a.at ?? 0) - (b.at ?? 0))
    .map((word) => word.raw)
    .join(" ");
}

/**
 * Nouns with a feeling word and no verb are no claim and no short reply (fill-ask-jobs.md#short-replies): existence
 * takes `vuzuvem` (predication.md#existence). A short reply rebuilds the sentence before it, so with none it says
 * nothing (fill-ask-jobs.md#short-replies). A phrase (no end mark) is no sentence, so it is never checked. A lone topic
 * word announces a topic and asks nothing, so a question word before it is no question (topic.md#topic, D-31). A reply of
 * `om` + `bl-` alone has no noun for its hook to follow, so it needs the one `om` + `bl-` of the sentence before
 * (fill-ask-jobs.md#whose).
 * A sentence linker, a discourse hook at the front of a sentence and a polar word read the sentence right before
 * theirs, so with none there (a text's first sentence, the sentence after a goodbye) the sentence is not one either
 * (`linkerNoSentence`, sentence-linkers.md#past-a-period); a quote's words are a text of their own to the reader, so its
 * first sentence has none. `afterSentence`: the text is said after a sentence it does not hold
 * (`ParseOptions.afterSentence`), so its first sentence has one.
 */
export function enforceVerbless(result: ParseResult, tables: ClassifyTables, afterSentence = false): void {
  const context = { shared: result.resolve?.shared ?? [], goodbyes: result.resolve?.goodbyes ?? [] };
  result.utterances.forEach((utterance, utteranceIndex) => {
    // A turn with no body (`yaol.`) is one sentence, and the turn's edge words are its first sentence's.
    (utterance.bodies.length > 0 ? utterance.bodies : [undefined]).forEach((body, bodyIndex) => {
      const [reader] = (body ? body.punct : utterance.punct) ? readsSentenceBefore(bodyIndex === 0 ? utterance.left : undefined, body, tables.inventory) : [];
      const said = afterSentence && utteranceIndex === 0 && bodyIndex === 0;
      if (reader && !said && !sentenceRightBefore(result.utterances, context.goodbyes, utteranceIndex, bodyIndex)) throw new ConstructionError("linkerNoSentence", reader.raw);
    });
    utterance.bodies.forEach((body, bodyIndex) => {
      if (body.wReply) wReplyHost(result, context, utteranceIndex, bodyIndex, body.wReply);
      const act = actWord(utterance.left);
      if (body.punct && bodyIndex === 0 && act?.family.kind === "joinMarker" && act.family.series === SERIES.orExactlyOne && isLoneTopic(body))
        throw new ConstructionError("topicOnlyQuestion", `${act.raw} ${body.linker!.raw}`);
      if (!body.punct || verblessKind(result.utterances, context, utteranceIndex, bodyIndex) !== "shortReply") return;
      const { units } = body.clause;
      // The sentence after a stand-in's period is its content, as it is with none (`enforceDependentContent`).
      const stances = stanceOnly(units);
      const standIn = stances.length > 0 ? standInRightBefore(result, context, utteranceIndex, bodyIndex) : undefined;
      if (standIn) throw new ConstructionError("dependentStanceOnly", [standIn, ...stances].map((word) => word.raw).join(" "));
      const feeling = units.some((unit) => unit.kind === ROLE.adverb && unit.unit.word.pos === ROLE.stance && unit.unit.word.family.kind === "x" && unit.unit.word.family.xFamily === "sake");
      if (feeling && units.some((unit) => unit.kind === "np" && unit.coord.parts.some((part) => part.items.length === 0 && isRankJoin(part.join)))) throw new ConstructionError("barNoItem", clauseText(body.clause));
      if (feeling && units.some((unit) => unit.kind === "np")) throw new ConstructionError("feelingNounNoVerb", clauseText(body.clause));
      const before = sentenceBeforeReply(result.utterances, context.goodbyes, utteranceIndex, bodyIndex);
      if (!before) {
        enforcePairPartner(body.clause, tables);
        throw new ConstructionError("shortReplyNoSentence", clauseText(body.clause));
      }
      if (isUserReply(body.clause)) {
        const users = before.bodyIndex === undefined ? [] : rebuiltUsers(result, context, { utteranceIndex: before.utteranceIndex, bodyIndex: before.bodyIndex });
        // The genitive hook and the hosted front as this inventory spells them (hook-jobs.ts `isGenitiveHookWord`), so a trade respells the message.
        const pair = `${memberSpelling("closed.discourseHook", "rewordOpen", tables.inventory)} + ${frontSpelling(HOSTED, tables.inventory)}-`;
        const found = users.length === 0 ? `no ${pair}` : `${users.length} ${pair} pairs`;
        if (users.length !== 1) throw new ConstructionError("genitiveHost", `${clauseText(body.clause)} (${found} in the sentence before)`);
      }
    });
  });
}

/**
 * A label with pair reach names its party in a `bl-` word (row `missingLandmark.pairReach`, label-seams.md#reach-relative),
 * so in a clause with no verb and no sentence to answer, a plain `/b/` right after it is that party written with no `l`
 * (`zazozon gwezeduyol balazun.`). With a verb the `/b/` is its receiver.
 */
function enforcePairPartner(clause: Clause, tables: ClassifyTables): void {
  const words: LexWord[] = [];
  visitClause(clause, { word: (word) => void words.push(word) });
  words.sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  words.forEach((word, i) => enforceAfterRow("missingLandmark.pairReach", { word, after: words[i + 1] }, tables));
}

/** A word a `/w/` word can grade: a restrictor, or a word on `/ɡ/` or `/h/` built from roots (a compound, a sake or label-reach word), or a `/th/` stance. */
function isGradable(word: LexWord): boolean {
  if (word.pos === ROLE.stance) return word.family.kind === "content" || (word.family.kind === "x" && word.family.xFamily === "sake");
  if (word.pos !== ROLE.adjective && word.pos !== ROLE.adverb) return false;
  return word.family.kind === "content" || (word.family.kind === "x" && word.family.xFamily !== "pointer") || word.reading === "restrictor";
}

/** What a reply of `/w/` words alone grades (D6): the blank it answers, the predicate of a verbless claim, or one word. */
export type WReplyHost = { kind: "blank" } | { kind: "predicate" } | { kind: "word"; word: LexWord };

/** What `clauseParts` keeps of a clause: the words to keep, and whether a hook and its landmark are of the part before them. */
type PartWords = { keep: (word: LexWord) => boolean; onHost?: boolean };

/**
 * A clause's words that `kind` keeps, by the part each fills, as a reply rebuilds it (D5): a role (`role:subject`), the
 * predicate, the verb, or a part only this clause has (`<tag>:<i>`), which a later reply adds to and never replaces. In
 * a clause join, a reply with no blank applies to the last main clause (D8), so the last member's parts, through nested
 * joins, are keyed as a plain clause's and a later reply replaces in them; each earlier member is a part of its own,
 * still a candidate. With `onHost`, a hook and its landmark are of the part before them, as `om` + `bl-` describes the
 * noun it follows: a reply that replaces that noun replaces them too.
 */
function clauseParts(clause: Clause, tag: string, kind: PartWords): Map<string, LexWord[]> {
  const parts = new Map<string, LexWord[]>();
  const put = (part: string, words: readonly LexWord[]) => parts.set(part, [...(parts.get(part) ?? []), ...words]);
  const predicate = clause.predicateAdj?.word;
  const add = (key: string) => (word: LexWord) => {
    if (kind.keep(word)) put(word === predicate ? "predicate" : key, [word]);
  };
  let host: string | undefined;
  clause.units.forEach((unit, i) => {
    if (unit.kind === "clauseCoord") {
      const members = [unit.coord.first, ...unit.coord.links.map((link) => link.clause)];
      const last = members.at(-1);
      members.forEach((member, j) => {
        if (member && member !== last) visitClause(member, { word: add(`${tag}:${i}:${j}`) });
      });
      if (last) for (const [key, words] of clauseParts(last, `${tag}:${i}:last`, kind)) put(key, words);
      return;
    }
    const own = unit.kind === "predicate" || unit.kind === "adjectiveCoord" ? "predicate" : unit.kind === "np" ? `role:${unit.coord.level}` : unit.kind === "vp" ? "verb" : `${tag}:${i}`;
    const hooked = kind.onHost && host !== undefined && (unit.kind === "hook" || clause.units[i - 1]?.kind === "hook");
    if (!hooked) host = own;
    visitUnit(unit, { word: add(hooked ? host! : own) });
  });
  if (clause.dependent) visitClause(clause.dependent.clause, { word: add(`${tag}:dependent`) });
  return parts;
}

/** A clause's gradable words by the part each fills (`clauseParts`). */
const GRADABLE: PartWords = { keep: isGradable };

/** A clause's `om` hooks with a noun to follow (job `genitive`, social-ties.md#genitive), through its islands, verb lists, members and dependent. */
function userHooks(clause: Clause): Set<LexWord> {
  const hooks = new Set<LexWord>();
  const take = (units: readonly Unit[]): void => {
    for (const unit of units) if (unit.kind === "hook" && unit.job === "genitive") hooks.add(unit.word);
  };
  visitClause(clause, {
    enter(node) {
      if (node.kind === "clause") take(node.clause.units);
      else if (node.kind === "island") take(node.island.units);
      else if (node.kind === "vp") vpUnitLists(node.coord).forEach(take);
    },
  });
  return hooks;
}

/**
 * A reply of `om` + `bl-` alone (fill-ask-jobs.md#whose): its hook has no noun to follow, so `hookJob` gives it the job
 * `extraNoun`.
 */
function isUserReply(clause: Clause): boolean {
  const [hook, user, ...rest] = clause.units;
  if (rest.length || clause.dependent || hook?.kind !== "hook" || user?.kind !== "np") return false;
  return hook.job === "extraNoun" && isGenitiveHookWord(hook.word);
}

/**
 * The gradable words of the clause a reply reaches back to (D2): the sentence before, or, when that is itself a short
 * reply or a blank answer (a same-role reply or a citation, `yel zar vowurol hadurom. azozon. welazem.`), the clause the
 * chain of replies rebuilt from the sentence it starts at. Each reply's part replaces the same part
 * of the clause (a `/ɡ/` predicate the predicate, a noun its role, a verb the verb) and its other words are added. Whether
 * that clause is a verbless claim is its first sentence's reading, unless a reply put a verb in it.
 */
function rebuiltGradable(result: ParseResult, context: VerblessContext, before: BodyAt): { gradable: LexWord[]; claim: boolean } {
  const chain = replyChain(result, context, before);
  const clauseAt = (at: BodyAt): Clause => result.utterances[at.utteranceIndex]!.bodies[at.bodyIndex]!.clause;
  const parts = clauseParts(clauseAt(chain[0]!), "0", GRADABLE);
  let claim = verblessKind(result.utterances, context, chain[0]!.utteranceIndex, chain[0]!.bodyIndex) === "claim";
  chain.slice(1).forEach((at, i) => {
    const clause = clauseAt(at);
    if (clause.units.some((unit) => unit.kind === "vp")) claim = false;
    replacedParts(clause).forEach((key) => parts.delete(key));
    for (const [key, words] of clauseParts(clause, `${i + 1}`, GRADABLE)) parts.set(key, words);
  });
  return { gradable: [...parts.values()].flat(), claim };
}

/**
 * The `om` + `bl-` pairs of the clause a reply reaches back to (`replyChain`), by their hooks: those of the sentence the
 * chain starts at, less each one on a noun a later reply replaced, plus those a later reply brought. A reply of `om` +
 * `bl-` alone in the chain took the place of the one pair before it, so the count stands.
 */
function rebuiltUsers(result: ParseResult, context: VerblessContext, before: BodyAt): LexWord[] {
  const chain = replyChain(result, context, before);
  const clauseAt = (at: BodyAt): Clause => result.utterances[at.utteranceIndex]!.bodies[at.bodyIndex]!.clause;
  const usersOf = (clause: Clause, tag: string): Map<string, LexWord[]> => {
    const hooks = userHooks(clause);
    return clauseParts(clause, tag, { keep: (word) => hooks.has(word), onHost: true });
  };
  const parts = usersOf(clauseAt(chain[0]!), "0");
  chain.slice(1).forEach((at, i) => {
    const clause = clauseAt(at);
    if (isUserReply(clause)) return;
    replacedParts(clause).forEach((key) => parts.delete(key));
    for (const [key, words] of usersOf(clause, `${i + 1}`)) parts.set(key, words);
  });
  return [...parts.values()].flat();
}

/** A sentence by its utterance and its body. */
type BodyAt = { utteranceIndex: number; bodyIndex: number };

/** The parts of the clause before that a reply's words replace (D5): a `/ɡ/` predicate the predicate, a noun its role, a verb the verb. */
function replacedParts(clause: Clause): string[] {
  const replaced = clause.units.flatMap((unit) => (unit.kind === "predicate" || unit.kind === "adjectiveCoord" ? ["predicate"] : unit.kind === "np" ? [`role:${unit.coord.level}`] : unit.kind === "vp" ? ["verb"] : []));
  if (clause.predicateAdj) replaced.push("predicate");
  return replaced;
}

/**
 * The sentences a reply's clause is rebuilt from (D2), first to last: the sentence before, and, while that is itself a
 * short reply or a blank answer, the sentence it reaches back to.
 */
function replyChain(result: ParseResult, context: VerblessContext, before: BodyAt): BodyAt[] {
  const chain = [before];
  for (;;) {
    const { utteranceIndex: ui, bodyIndex: bi } = chain[0]!;
    const kind = verblessKind(result.utterances, context, ui, bi);
    const fills = kind === undefined && bi === 0 && result.resolve?.answers?.some((a) => a.utteranceIndex === ui && (a.form === "sameRole" || a.form === "citation"));
    if (kind !== "shortReply" && !fills) break;
    const earlier = sentenceBeforeReply(result.utterances, context.goodbyes, ui, bi);
    if (!earlier || earlier.bodyIndex === undefined) break;
    chain.unshift({ utteranceIndex: earlier.utteranceIndex, bodyIndex: earlier.bodyIndex });
  }
  return chain;
}

/**
 * The host of a reply of `/w/` words alone (`wal.`, `welazem.`, fill-ask-jobs.md#short-replies), in the clause it reaches
 * back to (`rebuiltGradable`): the blank it answers, else the predicate adjective of a verbless claim, else the one
 * gradable word in that clause. With nothing before, no gradable word, or two or more, it has no host (`wReplyHostless`).
 * The reader puts the reply's words on this host.
 */
export function wReplyHost(result: ParseResult, context: VerblessContext, utteranceIndex: number, bodyIndex: number, words: readonly LexWord[]): WReplyHost {
  const reply = words.map((word) => word.raw).join(" ");
  const before = sentenceBeforeReply(result.utterances, context.goodbyes, utteranceIndex, bodyIndex);
  if (!before || before.bodyIndex === undefined) throw new ConstructionError("wReplyHostless", `${reply} (no sentence before)`);
  if (result.resolve?.answers?.some((answer) => answer.utteranceIndex === utteranceIndex && bodyIndex === 0)) return { kind: "blank" };
  const { gradable, claim } = rebuiltGradable(result, context, { utteranceIndex: before.utteranceIndex, bodyIndex: before.bodyIndex });
  if (claim && gradable.some((word) => word.pos === ROLE.adjective)) return { kind: "predicate" };
  if (gradable.length === 1) return { kind: "word", word: gradable[0]! };
  const found = gradable.length === 0 ? "no word it can grade" : `${gradable.map((word) => word.raw).join(", ")}`;
  throw new ConstructionError("wReplyHostless", `${reply} (${found} before)`);
}
