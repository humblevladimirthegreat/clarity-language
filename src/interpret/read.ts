/**
 * The reader (docs/meta/interpreter.md#reader-rules): a parse → one reading per clause.
 *
 * It copies the tree and the resolve stage's records. It never re-derives a reading, binds a pronoun, defaults a
 * missing field, or orders two frames itself: the order of whole-clause frames is copied from
 * `ParseResult.resolve.scope` (src/parse/scope.ts). A construction with no row in {@link CLASSES} becomes an `unknown`
 * frame and an `unread` entry.
 */
import { CLOSED } from "../closed-roots.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { type ClassifyTables } from "../parse/classify.js";
import { parseWithTables } from "../parse/parse-core.js";
import { crosses, type NestedKind } from "../parse/boundaries.js";
import { endsAt, eventSentenceReads, perSpeaker, reachesQuote, type SlotId } from "../parse/discourse-slots.js";
import { hostlessAbilityVerb, sharedHookJoin, titledPhrases } from "../parse/scope.js";
import { clauseIslandGroup, SKIP, visitClause, visitUnit } from "../parse/ast-walk.js";
import { covaryingScales } from "../parse/construction-trace.js";
import { carriedFrames } from "../parse/carry.js";
import { isGenericPronoun, landmarkWords } from "../parse/resolve.js";
import { linkerEnglish } from "../parse/linkers.js";
import { defaultFormInventory, type FormInventory } from "../forms/inventory.js";
import { senseLabel } from "../parse/morph-gloss-labels.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { BodyCarry, CarryKind, Clause, AdjectivePackage, HUnit, LeftEdge, LexWord, NpCoord, NpLevel, ParseResult, Pos, Series, TurnWordMods, Unit } from "../parse/types.js";
import { assertNever, invariant } from "../assert.js";
import { coverage } from "./coverage.js";
import { hedgeOf } from "./value.js";
import { classOf, rowOf } from "./classes.js";
import { rebuildReplies } from "./read-reply.js";
import { replyReader } from "./reply-clause.js";
import { carriedOf } from "./reply-record.js";
import { overTermDenials } from "./read-joins.js";
import { alwaysNotAsNever } from "./read-never.js";
import { resumedAbility, resumedHinge } from "./read-resumed-frame.js";
import { recastEvents, recastOf } from "./read-recast.js";
import { constructionFor, copyScope, detailOf, frameOf, framedMember, holderHostValues, hostOnHead, link, memberFrame, nestedKinds, placeFrame, firstResumed, recordResumed, restSentence, resumedRelation, takesParty, termValues, thing, unpick, unread, valuedLink, wordKey, wordValues, type Ctx, type Here, type ReadOptions } from "./read-context.js";
import { throughAntecedent } from "./steps.js";
import { personTopic } from "./read-topic-person.js";
import { placeTones } from "./tones.js";
import type { Detail, Frame, Link, Reading, ReadingId, StanceList, Term } from "./types.js";
import { clauseGroups, clauseListValues, denyThenNot, isDenyingLinker, isThenNot } from "./read-clauses.js";
import { modifier, gradesRestrictorHere, asideDetail, hostedTerm, pronoun, discourseTo, pointsBack, headTerm, buildHeadTerm, adjDetail, resumedSnapshot, addDetails, npTerm, vpTerm, gTerm, prevTo, spanTerm, readCovarying, shareEvents } from "./read-terms.js";
import { hostKey } from "../forms/word-codes.js";
/** The inventory job lookups the realizer goes back from a job with (src/interpret/inventory-jobs.ts). */
export { hookJobGloss, joinRelationGloss } from "./inventory-jobs.js";

// ── Units ───────────────────────────────────────────────────────────────────

const STANCE_JOINS = "verb-and-stance-joins.md#stance-joins";

/** A frame on the reading, or held in one, whose own word is at `at`. */
function frameAt(frames: Frame[] | undefined, at: number): Frame | undefined {
  for (const f of frames ?? []) {
    if (f.words[0]?.at === at) return f;
    const inner = frameAt(f.inner, at);
    if (inner) return inner;
  }
  return undefined;
}

/**
 * The details a `/w/` word before a frame word leaves (read-terms.ts `modifier`): a plain degree word before a sake word
 * is a `slot:nextDescriber` degree detail of its frame, as it is of a `/w/` feeling word's own sake frame (feelings.md#feeling-strength:
 * "right before the feeling word"), and one before a hinge grades that relation (longer-chains.md#complex-chaining: "A
 * `/w/` word that grades the relation goes right before the relation word"), unless it hedges the link; a `w(…)` aside is an aside detail of the frame whose word it comes before, as it is of
 * an `/h/` word (spans.md#asides-th: "the next `/ɡ/`, `/h/`, or `/th/` word"); any other detail no frame holds is unread,
 * not dropped.
 */
function frameDetails(frame: Frame, details: Detail[], here: Here): void {
  for (const d of details) {
    const sakeDegree = frame.family === "sake" && d.key === "slot:nextDescriber" && d.kind === "degree";
    const restrictorDegree = frame.key === "lexReading:restrictor" && d.kind === "degree" && gradesRestrictorHere(d.words[0]!, here);
    const hingeDegree = frame.family === "hinge" && d.key === "slot:nextDescriber" && d.kind === "degree" && !hedgeOf(d);
    const aside = d.key === "unit:writingSpan" && d.kind === "aside";
    if (sakeDegree || restrictorDegree || hingeDegree || aside) frame.details = [...(frame.details ?? []), d];
    else unread(here, "unplaced", d.key, d.words[0]);
  }
}

/**
 * A sentence's act frame: its act word's `edge:force`, or a bare question's `reading:bareQuestion` (a turn with no body,
 * `yel.`; src/parse/scope.ts), which carries the question's type and point-back vowel as an act word does.
 */
function isActFrame(f: Frame): boolean {
  return f.key === "edge:force" || f.key === "reading:bareQuestion";
}

/**
 * A `/th/` join that closes stance words (`thahum blerulal thohem blalazun thul`, `thomam thul`, `thahum thul blarl`):
 * the stance words it closes are one list, whatever the series, and the join's frame, where its row is a frame, reaches
 * that list only, so it nests in the list (rule 2; verb-and-stance-joins.md#stance-joins,
 * verb-and-stance-joins.md#stance-join-reach, verb-and-stance-joins.md#stance-join-before-barl). The members stay
 * frames of the reading; the list points at them.
 */
function readStanceList(unit: HUnit, key: string, here: Here): void {
  const word = unit.word;
  const lists = (here.reading.stanceLists ??= []);
  const members: (Frame | StanceList)[] = [];
  for (const at of unit.closes ?? []) {
    const member = lists.find((l) => l.join.at === at) ?? frameAt(here.reading.frames, at);
    if (member) members.push(member);
    else unread(here, "unplaced", key, word);
  }
  const list: StanceList = { kind: "stanceList", key, construction: constructionFor(key, word), anchor: STANCE_JOINS, join: word, values: wordValues(word), members };
  if (classOf(key)?.cls.startsWith("frame:")) list.inner = [frameOf(key, word, here)];
  if (unit.modifiers.length) {
    const holder: Detail = detailOf(key, word, "frame", here.ctx.options.tables);
    for (const w of unit.modifiers) modifier(w, here, holder);
    if (holder.frames?.length) list.inner = [...(list.inner ?? []), ...holder.frames];
    if (holder.details?.length) list.details = holder.details;
  }
  lists.push(list);
}


function readH(unit: HUnit, here: Here, clause: Clause): void {
  const word = unit.word;
  // A standalone `/th/` join reads under the key the scope stage filed it by: a stance frame, or none when it is an
  // asked `-r` blank (verb-and-stance-joins.md#standalone-stance-joins).
  const standalone = word.family.kind === "joinMarker" ? here.reading.frames.find((f) => f.words[0] === word && f.key.endsWith(":standalone")) : undefined;
  const key = standalone?.key ?? wordKey(word, unit.closes);
  const aside = asideDetail(word, here);
  if (aside) {
    // A `th(…)` or `h(…)` aside comments on the sentence or the action: a detail of the claim, no frame (spans.md#asides-th).
    for (const w of unit.modifiers) modifier(w, here, aside);
    here.reading.claim.details.push(aside);
    return;
  }
  if (word.pos === ROLE.stance && word.family.kind === "joinMarker" && unit.closes?.length) {
    readStanceList(unit, key, here);
    return;
  }
  // An asked standalone `-r` join of any vowel (`yel thar …`, `yel thuar …`) is the fill-ask blank for the grounds, an
  // adverb detail, before its series' row: "Every vowel takes `-r` there" (verb-and-stance-joins.md#standalone-stance-joins).
  if (word.pos === ROLE.stance && word.family.kind === "joinMarker" && word.ending === ENDING.resume && !standalone && here.ctx.blanks.has(word)) {
    here.reading.claim.details.push(detailOf(key, word, "adverb", here.ctx.options.tables));
    return;
  }
  // An asked `har` (`yel har zahelan vowurol.`) is the *when?* blank: a blank in the occasion place, where an `/h/`
  // adverb such as `hanurul` sits, and no restrictor frame (fill-ask-jobs.md#when). One with occasions before it keeps
  // the frame the scope stage filed (scope.ts `clauseFrames`).
  const filed = here.ctx.scopes.get(clause)?.frames.some((f) => f.word === word);
  if (word.pos === ROLE.adverb && word.reading === "restrictor" && here.ctx.blanks.has(word) && !filed) {
    const blank = buildHeadTerm(word, here, clause);
    // *On which day?*: the time after `har` is the kind of time asked for (restrictors.md#time-after-restrictor).
    const period = hostedTerm(unit.hosted, here, clause);
    // A name is no time (`yel har blazozon …`), so it stays unread.
    if (blank.kind === "blank" && (period?.kind === "list" || (period?.kind === "thing" && !period.named))) blank.details = [...(blank.details ?? []), { ...detailOf(key, word, "bound", here.ctx.options.tables), hosted: period }];
    here.reading.claim.details.push({ ...detailOf("unit:adverb", word, "adverb", here.ctx.options.tables), hosted: blank });
    return;
  }
  const restrictor = occasionOf(word, here, clause);
  if (restrictor) {
    // An occasion is an `/h/` word on its restrictor's list (restrictors.md#only-when-never-hal): a detail of the claim the
    // restrictor points at. A frame word or an as-of word is never on the list (scope.ts `restrictorOccasions`).
    const detail = detailOf("unit:adverb", word, "adverb", here.ctx.options.tables);
    for (const w of unit.modifiers) modifier(w, here, detail);
    const hosted = hostedTerm(unit.hosted, here, clause);
    if (hosted) detail.hosted = hosted;
    here.reading.claim.details.push(detail);
    restrictor.occasions!.push(detail);
    return;
  }
  const row = classOf(key);
  if (!row) {
    here.reading.frames.push(frameOf(key, word, here));
    return;
  }
  if (row.cls.startsWith("frame:")) {
    const frame = placeFrame(key, word, here);
    // A `/th/` resume of a hinge (`thoher`) is that hinge again, with its condition.
    resumedHinge(frame, word, here);
    resumedAbility(word, here);
    for (const w of unit.modifiers) {
      const holder: Detail = detailOf(key, word, "frame", here.ctx.options.tables);
      modifier(w, here, holder);
      unpick(holder, [frame]);
      frame.inner = [...(frame.inner ?? []), ...(holder.frames ?? [])];
      frameDetails(frame, holder.details ?? [], here);
    }
    const hosted = hostedTerm(unit.hosted, here, clause, frame);
    // A holder seam word's `bl-` word is its host channel's source, not the holder (holder.md#naming-a-holder: "The
    // seam word keeps its `/b/` source like any channel"); the holder is named by the word's own ending.
    const seamHost = frame.family === "holder" ? here.reading.frames.find((f) => f.words[0] === word && f.holderHost) : undefined;
    if (hosted) {
      if (seamHost) seamHost.hosted = hosted;
      else if (takesParty(frame)) frame.party = hosted;
      else frame.hosted = hosted;
    }
    // A restrictor whose hook points back (`hurxal`, hooked-joins.md#hooked-joins-time) hosts the landmark pronoun of the
    // latest time landmark, which the resolve stage bound, as a hooked join on a noun hosts it (read-terms.ts `boundOf`).
    else if (word.reading === "restrictor" && here.ctx.anaphors.get(word)?.kind === "landmark") frame.hosted = pronoun(word, here);
    if (frame.family === "holder" && !frame.party) {
      const party = holderParty(word, here);
      if (party) frame.party = party;
    }
    sayParty(frame, word);
    channelDate(seamHost ?? frame, here);
    return;
  }
  if (row.cls === "link") {
    here.reading.links.push(valuedLink(key.startsWith("lexReading:standInBack") ? "standInBack" : "standIn", key, [word], here.ctx.options.tables));
    return;
  }
  const kind = row.cls.startsWith("detail:") ? row.cls.slice(7) : word.reading === "number" ? (word.pos === ROLE.nextDescriber ? "degree" : "adverb") : "adverb";
  const detail = detailOf(key, word, kind, here.ctx.options.tables);
  resumedRelation(word, here, detail.values);
  for (const w of unit.modifiers) modifier(w, here, detail);
  const hosted = hostedTerm(unit.hosted, here, clause, undefined, key);
  if (hosted) detail.hosted = hosted;
  // A `/h/` resume (`hazuror`, *on that day*) names the earlier thing it resumes (resume-sense.md#resuming-in-a-different-role):
  // its pronoun, with the resolver's antecedent, is the detail's hosted term.
  else if (key === "unit:adverb" && word.family.kind === "content" && here.ctx.anaphors.has(word)) detail.hosted = pronoun(word, here);
  // An as-of resume (`henar`, `thenar`) hosts the snapshot it takes.
  else resumedSnapshot(word, here, detail);
  here.reading.claim.details.push(detail);
}

/**
 * Whose view a holder seam word gives (holder.md#naming-a-holder). The word ends the way a noun for that person would:
 * the topic pronoun is whoever the talk is about now, so it carries the topic it is bound to (topic.md#topic-pronoun);
 * the generic pronoun is a pronoun of its sort (pronouns.md#generic-pronoun); the microphone is the speaker term, the
 * headphones on `-n` the listener term, as `zuwen` and `zawan` are in a role, and the handshake named the turn's *we*;
 * `-n` is a name, marked named as the same name in a role is; and `-r` is "someone already named", a pronoun with the
 * resolver's antecedent, or, with none at the end of its chain, the name it spells.
 */
export function holderParty(word: LexWord, here: Here): Term | undefined {
  const family = word.family;
  if (family.kind !== "x" || !family.rightRoots?.length) return undefined;
  const bind = here.ctx.anaphors.get(word)?.kind;
  if (bind === "topic" || isGenericPronoun(word)) return pronoun(word, here);
  // A `-r` whose bind reaches no antecedent is the name it spells; its anaphor link stays the resolver's. One that
  // resumes the group `zayanx` (a group thing in a role) is the turn's *we* as a group, as the named handshake is.
  if (word.ending === ENDING.resume && bind === "content") {
    const term = pronoun(word, here);
    const end = throughAntecedent(term);
    if (end.kind === "thing" && end.named && end.root === pronounRoot("youAndMe")) return { kind: "we", word: end.head };
    if (end.kind !== "pronoun" || end.sort === "generic") return term;
  }
  const root = family.rightRoots.length === 1 ? family.rightRoots[0] : undefined;
  if (root === pronounRoot("speaker")) return { kind: "speaker", word, values: termValues(word) };
  if (root === pronounRoot("listener")) return word.ending === ENDING.named ? { kind: "listener", word, values: termValues(word) } : undefined;
  const named = word.ending === ENDING.named || word.ending === ENDING.nameInstance || word.ending === ENDING.resume;
  if (root === pronounRoot("youAndMe") && named) return { kind: "we", word };
  return { kind: "thing", head: word, root: family.rightRoots.join(""), named, values: termValues(word), details: [] };
}

const DATED_CHANNEL = "dated-channel.md#counting-from-now";
/**
 * The frame keys outside the channels whose hosted date dates the event (design-decisions D-10): PLAN, the one stance
 * outside the channels that takes an offset, and MAY and NOTIONAL, whose act is still placed in time. The
 * realizer writes the date on them by the same list (grounds-offset.ts).
 */
export const DATED_STANCE_KEYS: ReadonlySet<string> = new Set(["overlay:plan:stance", "overlay:may:stance", "overlay:notional:stance"]);

/**
 * A date hosted on a channel word dates the event (dated-channel.md#counting-from-now: "`bl_#22,7` dates the event on
 * 22 July, as `h_#22,7` does, and the channel still says how you know it"): the claim gets the detail `h_#22,7` gives,
 * with the label's values and no word of its own, and the channel keeps the label as its hosted term, where the word sits.
 * The detail names the label's word as the one it stands for (`label`), so the solver spells and matches its date as
 * `h_#22,7`'s (`date("22","7")`) while the word keeps its one place. So it is on every channel word, a holder's seam word among them (its host channel holds the label); on PLAN, where the
 * date is the planned act's ("A date goes after any channel word, even after PLAN `thagom`"); and on MAY and NOTIONAL
 * ("After MAY `thomam`, and after NOTIONAL, a date dates the event too").
 */
function channelDate(frame: Frame, here: Here): void {
  const label = frame.hosted;
  // A channel after `uom` is a stance word in the zone's `inner`, with no member of its own (contrary-to.md#channel-zone).
  const channel = frame.member === "channel" || frame.key === "overlay:evidential:stance";
  if ((!channel && !DATED_STANCE_KEYS.has(frame.key)) || label?.kind !== "number" || label.stem.marker !== "_") return;
  const values = { ...(label.values ?? {}) };
  here.reading.claim.details.push({ kind: "adverb", construction: "word.reading.number", key: "lexReading:number", anchor: DATED_CHANNEL, words: [], label: label.word, values });
}

/**
 * Who says a say word on `v` (permission-consent.md#say-words): its hosted `bl-` word, else by its ending the speaker
 * (`-m`), or `values.source`: the rules (`-l`) or no one yet (`-r`). On `z` `d` `b` the hosted word is whom it
 * is said to, and stays `hosted`.
 */
function sayParty(frame: Frame, word: LexWord): void {
  if (frame.key !== "wordFamily:say" || frame.values["part"] !== ROLE.verb) return;
  if (frame.hosted) {
    frame.party = frame.hosted;
    delete frame.hosted;
  } else if (word.ending === ENDING.abstract) frame.party = { kind: "speaker", word };
  else if (word.ending === ENDING.concrete) frame.values["source"] = "rules";
  else if (word.ending === ENDING.resume) frame.values["source"] = "unsaid";
}

/**
 * A holder seam word's frame where no scope record gave one (after `uom`, contrary-to.md#contrary-to-holder; before a
 * PLAN or WANT bar, bars.md#bars): the holder with its party, and its host stance with the stance word's own gloss (holder.md#naming-a-holder). On a clause the two
 * are sibling frames the word-shape order puts the holder over; here no order is kept, so the host nests in the holder
 * (rule 2), one place for the word.
 */
export function holderFrame(word: LexWord, here: Here): Frame {
  const holder = frameOf("xFamily:holder", word, here);
  const party = holderParty(word, here);
  if (party) holder.party = party;
  const family = word.family;
  const tables = here.ctx.options.tables;
  if (family.kind !== "x" || !tables) return holder;
  // Only the channels and MAY take a holder (holder.md#naming-a-holder), so the host is always an overlay row.
  const row = tables.overlays.get(hostKey(family.leftRoots[0]!, family.grade, tables.inventory));
  invariant(row, () => `holder word \`${word.raw}\` has no host overlay row`);
  const host = frameOf(`overlay:${row.kind}:${ROLE.stance}`, word, here);
  host.values = { ...holderHostValues(word, tables), ...host.values };
  const member = row.kind === "evidential" ? "channel" : row.kind === "may" ? "may" : undefined;
  holder.inner = [{ ...host, ...(member ? { member } : {}), holderHost: true }];
  return holder;
}

/** The restrictor frame whose occasion list, in the resolve stage's scope record, holds `word`. */
function occasionOf(word: LexWord, here: Here, clause: Clause): Frame | undefined {
  const scoped = here.ctx.scopes.get(clause)?.frames.find((f) => f.occasions?.includes(word));
  return scoped ? here.reading.frames.find((f) => f.occasions && f.words[0] === scoped.word) : undefined;
}

/**
 * A verb list whose join shares an `/h/` word right before a restrictor in its shared units (`zazozon vowurol veruvol
 * val herulal hal`): that word leads the restrictor's occasion list (scope.ts `restrictorOccasions`), so its shared
 * detail is the list's first occasion too, as an occasion in the clause is both a claim detail and on the list
 * (restrictors.md#only-when-never-hal).
 */
function sharedOccasions(verb: Term, here: Here, clause: Clause): Term {
  if (verb.kind !== "list") return verb;
  for (const detail of verb.sharedDetails ?? []) {
    const word = detail.words[0];
    if (word) occasionOf(word, here, clause)?.occasions!.unshift(detail);
  }
  return verb;
}

/**
 * The noun a hook on its left describes (extra-noun-hooks.md: "It goes right after a noun"; "A hook and its `/b/` right
 * after a landmark … describe that landmark"): the term of the last noun the unit before the hook read, if it has one.
 * The hook is that term's detail, as a hook inside a noun phrase is: this gives the term's details. The adjectives
 * after a noun belong to it (social-ties.md#genitive: `zodozel gelazem om bluwen`), so a genitive after them still
 * describes that noun: the walk skips the adjectives of a noun package. An extra-noun hook is on its left only right
 * after a landmark, a `/ɡ/` word's own `bl-` word too, which it describes (`zalazun gorel blazozon el blohahal.`). A
 * genitive after a kind and its adjectives is the kind's (`zuan godozel om blazozon`): the kind is one individual, named
 * as a person is (universals-domains.md#kind-reference).
 */
function leftDetails(unit: Extract<Unit, { kind: "hook" }>, here: Here, clause: Clause): Detail[] | undefined {
  const before = clause.units[clause.units.indexOf(unit) - 1];
  if (!before) return undefined;
  const join = sharedHookJoin(before, unit.job);
  const kind = join && here.ctx.lists.get(join);
  if (kind?.kind === "thing") return kind.details;
  const words: LexWord[] = [];
  const parents: string[] = [];
  const genitive = unit.job === "genitive";
  visitUnit(before, {
    word: (w) => words.push(w),
    enter: (node) => {
      if (genitive && (node.kind === "adjectivePackage" || node.kind === "g") && parents.at(-1) === "npPackage") return SKIP;
      parents.push(node.kind);
    },
    exit: () => void parents.pop(),
  });
  const last = words.filter((w) => w.pos !== ROLE.nextDescriber).at(-1);
  const term = last ? here.ctx.terms.get(last) : undefined;
  if (!term || !("details" in term)) return undefined;
  const host = term as { details?: Detail[] };
  return (host.details ??= []);
}

/**
 * What a hook on `-n` titles together with its landmark (proper-names.md#titled-phrases: "Put `-n` on the hook … that
 * holds those words together, and that ending names the whole phrase"): the unit right before it, by its role
 * (`subject`, `object`, `extraNoun`), `verb` a verb, `adjective` a predicate, `adverb` a stance or adverb.
 */
function titleLeft(unit: Unit, clause: Clause): Pos | undefined {
  const before = clause.units[clause.units.indexOf(unit) - 1];
  switch (before?.kind) {
    case "vp":
      return ROLE.verb;
    case "predicate":
      return ROLE.adjective;
    case ROLE.adverb:
      return ROLE.adverb;
    case "np": {
      let pos: Pos | undefined;
      visitUnit(before, { word: (w) => void (pos ??= w.pos === ROLE.subject || w.pos === ROLE.object || w.pos === ROLE.extraNoun ? w.pos : undefined) });
      return pos;
    }
    // fallback: no unit before the hook, or one with no role letter (a hook, a join): nothing is titled
    default:
      return undefined;
  }
}

function readHook(unit: Extract<Unit, { kind: "hook" }>, here: Here, clause: Clause): void {
  const word = unit.word;
  switch (unit.job) {
    case "discourse":
      here.reading.links.push(valuedLink("discourse", "hookJob:discourse", [word], here.ctx.options.tables, discourseTo(word, here)));
      return;
    case "resume":
      here.reading.links.push(valuedLink("hookResume", "hookJob:resume", [word], here.ctx.options.tables));
      return;
    case "zone": {
      const frame = placeFrame("hookJob:zone", word, here);
      const inner: Frame[] = [];
      if (unit.zone) {
        const zone = unit.zone.word;
        // The stance's own frame: the stance word's, or the channel a holder seam word sits on (the holder's, where no table names that channel).
        let stance: Frame;
        // A holder on the stance names whose plan or view the event goes against (contrary-to.md#contrary-to-holder).
        if (zone.family.kind === "x" && zone.family.xFamily === "holder") {
          const holder = holderFrame(zone, here);
          inner.push(holder);
          stance = holder.inner?.find((f) => f.holderHost) ?? holder;
        } else {
          stance = frameOf(wordKey(zone, unit.zone.closes), zone, here);
          // Hope (`theguyom`, contrary-to.md#contrary-to-stance) is a stance word on an ordinary root: it keeps its root, as `fromScope` writes one.
          if (stance.key === "slot:stance" && zone.family.kind === "content") stance.values["root"] = zone.family.roots.join("");
          inner.push(stance);
        }
        // Every hosted word of the stance reads as it does in the unit list (`readH`'s frame branch): a grounds channel's
        // `blarl` opens its sentence (contrary-to.md#channel-zone), a say word's `bl-` word is who says it, and a channel's
        // source, offset or date stays its hosted term, the date also dating the event (dated-channel.md#counting-from-now).
        const hosted = hostedTerm(unit.zone.hosted, here, clause, stance);
        if (hosted) stance.hosted = hosted;
        sayParty(stance, zone);
        channelDate(stance, here);
      }
      if (unit.heldIntention) inner.push(frameOf(wordKey(unit.heldIntention), unit.heldIntention, here));
      if (inner.length) frame.inner = inner;
      return;
    }
    case "stray":
      return;
    case undefined:
      unread(here, "unplaced", "unit:hook", word);
      return;
    case "clause":
    case "extraNoun":
    case "genitive":
    case "plainLandmark":
    case "span": {
      // A same-role word stands where an in-clause hook does and is read by its own row (same-role-words.md#same-role-words).
      const key = word.reading === "sameRole" ? sameRoleKey(word) : `hookJob:${unit.job}`;
      const row = rowOf(key);
      const detail = detailOf(key, word, row.cls.startsWith("detail:") ? row.cls.slice(7) : "hook", here.ctx.options.tables);
      if (unit.onLeft) detail.values["onLeft"] = "true";
      if (unit.fromTo) detail.values["fromTo"] = "true";
      const titled = word.ending === ENDING.named ? titleLeft(unit, clause) : undefined;
      if (titled) detail.values["titleLeft"] = titled;
      for (const w of unit.modifiers) modifier(w, here, detail);
      const list = unit.job === "span" ? undefined : sharedHookList(unit, here, clause);
      if (list) {
        detail.values["role"] = "distribute";
        list.sharedDetails = [...(list.sharedDetails ?? []), detail];
        // The hook is right after the last part's join, so it is that part's SHARED word too.
        const part = list.parts.at(-1);
        if (part && list.parts.some((p) => p.shared)) part.shared = [...(part.shared ?? []), detail];
      } else (unit.onLeft ? leftDetails(unit, here, clause) : undefined)?.push(detail) ?? here.reading.claim.details.push(detail);
      here.pendingHook = detail;
      return;
    }
    default:
      return assertNever(unit.job, "hook job");
  }
}

/**
 * A same-role word's key (same-role-words.md#same-role-words): its relation's own key where a row states one for the
 * word with no role letter (`overlay:likeness:cite`, *like*), else the same-role word's (`lexReading:sameRole`: before,
 * after, while).
 */
function sameRoleKey(word: LexWord): string {
  const own = word.overlay ? `overlay:${word.overlay.kind}:${word.overlay.role}` : undefined;
  return own && classOf(own) ? own : wordKey(word);
}

/**
 * The phrase a same-role word hosts (same-role-words.md#same-role-words): "B is a second member of A's role, in the
 * same event: in *Azozon walks ahead of Ahelan*, Ahelan walks too." The detail says so in `values.role` (`member`),
 * beside the role's letter in `values.part`. A SHARED one keeps `distribute`: each item of its list relates to B.
 */
function sameRoleMember(hook: Detail): void {
  if (hook.words[0]?.reading === "sameRole" && !hook.values["role"]) hook.values["role"] = "member";
}

/**
 * The noun list a hook right after its join word belongs to (list-structure.md#a-word-for-the-whole-list): "A hook right
 * after the join word is SHARED, like an adjective there: it belongs to every item." The parser keeps it a clause unit,
 * so the reader puts its detail with the list's SHARED details, each item's (`distribute`). The list fills a role, or a
 * word or an earlier hook hosts it (`el blodozel blogozel bal om blazozon`), where only a hook that describes a noun is
 * its own: the end of a from-to range is the range's. A join with no items names the range it covers, its kind
 * included, so a genitive after the kind and its adjectives is SHARED too (`zal godozel om blazozon`, *no dog of
 * Azozon's*).
 */
function sharedHookList(unit: Extract<Unit, { kind: "hook" }>, here: Here, clause: Clause): Extract<Term, { kind: "list" }> | undefined {
  const before = clause.units[clause.units.indexOf(unit) - 1];
  const join = before && sharedHookJoin(before, unit.job);
  const list = join && here.ctx.lists.get(join);
  if (list?.kind !== "list" || list.join !== join) return undefined;
  const inRole = Object.values(here.reading.claim.roles).includes(list);
  return inRole || unit.job === "genitive" || (unit.job === "extraNoun" && !unit.fromTo) ? list : undefined;
}

/** The hosted relations on `/h/` (relations.md): likeness, exchange and proxy. */
export const H_RELATION_KEYS: ReadonlySet<string> = new Set(["overlay:likeness:adverb", "overlay:exchange:adverb", "overlay:proxy:adverb"]);

/**
 * A hosted relation on `/h/` with no `bl-` word, in a clause whose subject is a joined list (relations.md#likeness):
 * "When the subject is a joined list and no `bl-` word follows, the model is the other members: each one resembles
 * the others." The detail stays the claim's, an adverb, and takes the role a SHARED `/ɡ/` relation word after an `a`
 * join has (`distribute`, resolve.ts `sharedRole`): each member to each other member. A `-r` word is a resume
 * (`unit:adverb`), with the model of the pair it resumes. Root `ewu` on `/h/` (`hewum`, `hewul`) there is *each other*
 * (collectives.md#reciprocal): the act runs between the members, `reciprocal`.
 */
function eachOtherRelations(reading: Reading): void {
  const z = reading.claim.roles.subject;
  if (z?.kind !== "list" || !z.join || z.values["series"] !== SERIES.and) return;
  for (const detail of reading.claim.details) {
    if (H_RELATION_KEYS.has(detail.key) && !detail.hosted) detail.values["role"] = "distribute";
    if (isReciprocal(detail)) detail.values["role"] = "reciprocal";
  }
}

/** `hewum` / `hewul`, root `ewu` on `/h/` in `-m` or `-l` with no `bl-` word (collectives.md#reciprocal). */
function isReciprocal(detail: Detail): boolean {
  const word = detail.words.length === 1 ? detail.words[0]! : undefined;
  if (detail.key !== "unit:adverb" || detail.hosted || !word || word.pos !== ROLE.adverb || word.plural) return false;
  return word.family.kind === "content" && word.family.roots.length === 1 && word.family.roots[0] === CLOSED.lockAndKey && (word.ending === ENDING.abstract || word.ending === ENDING.concrete);
}

function setRole(level: NpLevel, term: Term, here: Here, word?: LexWord): void {
  const role = level;
  if (here.reading.claim.roles[role]) {
    unread(here, "unplaced", "unit:np", word);
    return;
  }
  here.reading.claim.roles[role] = term;
}

function firstWord(coord: NpCoord): LexWord | undefined {
  const item = coord.parts[0]?.items[0];
  return item?.kind === "package" ? item.package.head : undefined;
}

/** A counted noun's number: the noun phrase is one noun whose last `/ɡ/` is a number (numbers.md#counts). */
function countedNumber(unit: Unit | undefined): { level: NpLevel; number: AdjectivePackage } | undefined {
  if (unit?.kind !== "np" || unit.coord.parts.length !== 1) return undefined;
  const part = unit.coord.parts[0]!;
  const item = part.items[0];
  if (part.join || part.items.length !== 1 || item?.kind !== "package") return undefined;
  const number = item.package.adjs.at(-1);
  return number && isNumberAdj(number) ? { level: unit.coord.level, number } : undefined;
}

function isNumberAdj(pkg: AdjectivePackage): boolean {
  return pkg.word.pos === ROLE.adjective && pkg.word.reading === "number" && pkg.word.family.kind === "number";
}

/**
 * A range on a counted noun (ranges.md#number-ranges, open-ranges.md#rays): `zodozel gragel oel grazal` puts both ends on
 * the noun. The span is a `detail:range` of the noun's number detail, the first end that detail's own word and the second
 * the range's hosted number term, as `zragel oel zrazal` hosts its second end (`hookJob:span`).
 */
function countedRange(units: Unit[], i: number, here: Here, clause: Clause): boolean {
  const hook = units[i];
  const end = units[i + 1];
  const counted = countedNumber(units[i - 1]);
  if (hook?.kind !== "hook" || hook.job !== "span" || end?.kind !== "predicate" || !isNumberAdj(end.adj) || !counted) return false;
  const noun = landmark(units[i - 2], here) ?? here.reading.claim.roles[counted.level];
  const number = noun?.kind === "thing" ? noun.details.find((d) => d.key === "lexReading:number" && d.words[0] === counted.number.word) : undefined;
  if (!number) return false;
  const range = detailOf("hookJob:span", hook.word, "range", here.ctx.options.tables);
  for (const w of hook.modifiers) modifier(w, here, range);
  const second = headTerm(end.adj.word, here, clause);
  // A word after the second end describes that end alone (ranges.md#number-ranges).
  const own = adjDetail(end.adj, here, clause);
  addDetails(second, [...(own.details ?? [])]);
  range.hosted = second;
  number.details = [...(number.details ?? []), range];
  return true;
}

/** The landmark a hook right before the counted noun hosts: `al burahal g_3 oel g_5` (ranges.md#number-ranges). */
function landmark(unit: Unit | undefined, here: Here): Term | undefined {
  if (unit?.kind !== "hook") return undefined;
  return here.reading.claim.details.find((d) => d.words[0] === unit.word)?.hosted;
}

function readUnits(units: Unit[], here: Here, clause: Clause): void {
  for (let i = 0; i < units.length; i++) {
    if (countedRange(units, i, here, clause)) i++;
    else readUnit(units[i]!, here, clause);
  }
  eachOtherRelations(here.reading);
}

export function readUnit(unit: Unit, here: Here, clause: Clause): void {
  const hook = here.pendingHook;
  here.pendingHook = undefined;
  if (hook && unit.kind === "np") {
    hook.hosted = npTerm(unit.coord, here, clause);
    // The landmark's head words, as the resolve stage notes them: a point-back hook that resumes one resumes this detail.
    if (hook.key === "hookJob:extraNoun") for (const head of landmarkWords(unit.coord)) here.ctx.hookHosts.set(head, hook);
    // The role of the phrase the hook hosts: a range's two ends share one (ranges.md#ranges).
    hook.values["part"] = unit.coord.level;
    sameRoleMember(hook);
    const under = hook.frames?.filter((f) => f.words.length > 0).at(-1);
    if (under) framedMember(unit.coord, hook.hosted, under, here);
    else memberFrame(unit.coord, hook.hosted, here, true);
    return;
  }
  if (hook && unit.kind === "vp") {
    hook.hosted = vpTerm(unit.coord, here, clause);
    hook.values["part"] = ROLE.verb;
    sameRoleMember(hook);
    return;
  }
  // A same-role hook between two `/ɡ/` words hosts the second (hooks.md#rather: `zazozon gadamul ol guzemel`).
  if (hook && hook.key === "hookJob:clause" && unit.kind === "predicate") {
    hook.hosted = thing(unit.adj.word);
    addDetails(hook.hosted, [adjDetail(unit.adj, here, clause)]);
    hook.values["part"] = ROLE.adjective;
    return;
  }
  switch (unit.kind) {
    case "np": {
      const term = npTerm(unit.coord, here, clause);
      memberFrame(unit.coord, term, here);
      hostOnHead(term, firstWord(unit.coord), here);
      setRole(unit.coord.level, term, here, firstWord(unit.coord));
      return;
    }
    case "vp": {
      // `oda` on `/v/` alone is the hostless ability over the clause, as `hodaxol` is: its frame, and no verb
      // (can-and-cant.md#ability-fallback; scope.ts `hostlessAbilityVerb`).
      const ability = hostlessAbilityVerb(unit.coord);
      if (ability) {
        placeFrame(wordKey(ability), ability, here);
        resumedAbility(ability, here);
      } else if (here.reading.claim.verb) unread(here, "unplaced", "unit:vp", unit.coord.parts[0]?.items[0]);
      else recastOf((here.reading.claim.verb = sharedOccasions(vpTerm(unit.coord, here, clause), here, clause)), here);
      return;
    }
    case "predicate": {
      const term = thing(unit.adj.word);
      if (term.kind === "thing") resumedRelation(unit.adj.word, here, term.values);
      recastOf(term, here);
      addDetails(term, [adjDetail(unit.adj, here, clause)]);
      here.reading.claim.predicate.push(term);
      return;
    }
    case "adjectiveCoord":
      here.reading.claim.predicate.push(gTerm(unit.coord, here, clause));
      return;
    case ROLE.adverb:
      readH(unit.unit, here, clause);
      return;
    case "linker":
      here.reading.links.push(linkerLink(unit.word, here));
      return;
    case "hook":
      readHook(unit, here, clause);
      return;
    case "writingSpan":
      spanTerm(unit.word, here);
      return;
    case "island":
      here.reading.claim.details.push({
        kind: "island",
        construction: "unit:island",
        key: "unit:island",
        anchor: rowOf("unit:island").anchor,
        words: [],
        values: {},
        content: [readIsland(unit.island, here)],
      });
      return;
    case "clauseCoord": {
      const coord = unit.coord;
      const members: Clause[] = [coord.first, ...coord.links.map((l) => l.clause)].filter((c): c is Clause => c !== undefined);
      const readings = members.map((member, i) => readClause(member, here.utterance, here.body, `${here.reading.id}/m${i}`, here.ctx));
      const joins = coord.links.map((l) => l.join);
      const join = joins[joins.length - 1];
      // A clause that is an island of clauses (`A xol { B xel C }`) is that group, a list term, as a left group is
      // (scope-islands.md#clause-groups): its reading holds only the island.
      const terms: Term[] = readings.map((reading, i) => (clauseIslandGroup(members[i]!) ? islandGroupTerm(reading) : { kind: "clause", reading }));
      // A later clause's hook that points back links to the clause before it in the list (discourse-hooks.md#discourse-placements).
      readings.forEach((r, i) => {
        if (i > 0) for (const l of r.links) if (l.key === "hookJob:discourse" && pointsBack(l.words[0])) l.to = readings[i - 1]!.id;
      });
      // `xun` denies the clause after it (clause-sequence.md#clause-sequence).
      for (const l of coord.links) if (l.clause && isThenNot(l.join)) denyThenNot(readings[members.indexOf(l.clause)]!, l.join, here);
      // A standalone join (no first clause) is one part with the join and its members.
      if (!coord.first) {
        here.reading.claim.clauses = { kind: "list", ...(join ? { join } : {}), members: terms, shared: [], values: join ? clauseListValues(join) : {}, parts: [{ members: terms, ...(join ? { join } : {}) }] };
        return;
      }
      here.reading.claim.clauses = clauseGroups(terms[0]!, coord.links.map((l, i) => ({ join: l.join, member: l.clause ? terms[i + 1] : undefined })));
      // *The more …, the more …*: each clause's digitless number is its scale (comparative-arity.md#covarying).
      const scales = covaryingScales(coord);
      if (scales && join) readCovarying(readings, scales, join, here);
      return;
    }
  }
}

/** The clause list a clause-group island's reading holds: the reading of its island's clause join. */
function islandGroupTerm(reading: Reading): Term {
  const [detail, ...rest] = reading.claim.details;
  const group = detail?.kind === "island" && rest.length === 0 ? detail.content?.[0]?.claim.clauses : undefined;
  invariant(group, `a clause-group island reads as one island with a clause list (${reading.id})`);
  return group;
}

// ── Readings ────────────────────────────────────────────────────────────────

/** The first word position in a unit list, for a nested reading's id. */
function firstAt(units: Unit[]): number {
  for (const unit of units) {
    const word = unit.kind === ROLE.adverb ? unit.unit.word : unit.kind === "hook" || unit.kind === "linker" || unit.kind === "writingSpan" ? unit.word : undefined;
    if (word?.at !== undefined) return word.at;
  }
  return 0;
}

/** Which read made a reading, by its `source`, which its normal copy shares: the read's own list of sentences stands for it. */
const READ_IN = new WeakMap<Reading["source"], Ctx["sentences"]>();

/** Whether one read made both readings, so an id names the same sentence in each: two texts read apart give the same ids. */
export function readTogether(a: Reading, b: Reading): boolean {
  const read = READ_IN.get(a.source);
  return read !== undefined && read === READ_IN.get(b.source);
}

function emptyReading(id: ReadingId, utterance: number, body: number, clause: Clause, ctx: Ctx): Reading {
  const source = { utterance, body, clause };
  READ_IN.set(source, ctx.sentences);
  return { id, source, frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [], unread: [] };
}

/**
 * A scope island or a verb-list item: a nested reading of its chunk, with the frames of its own scope record; a stance
 * inside frames that chunk only (rule 2).
 */
export function readIsland(clause: Clause, outer: Here, path = `i${firstAt(clause.units)}`): Reading {
  const reading = emptyReading(`${outer.reading.id}/${path}`, outer.utterance, outer.body, clause, outer.ctx);
  const clauseFrames = copyScope(reading, outer.ctx.scopes.get(clause), outer.ctx);
  const here: Here = { ...outer, reading };
  for (const coord of titledPhrases(clause.units)) here.ctx.titled.add(coord);
  readUnits(clause.units, here, clause);
  alwaysNotAsNever(here, clauseFrames);
  overTermDenials(reading, clauseFrames);
  return reading;
}

export function readDependent(clause: Clause, here: Here): Reading | undefined {
  const dependent = clause.dependent;
  if (!dependent) return undefined;
  let reading = here.ctx.dependents.get(dependent.clause);
  if (!reading) {
    reading = readClause(dependent.clause, here.utterance, here.body, `${here.reading.id}/d`, here.ctx);
    here.ctx.dependents.set(dependent.clause, reading);
  }
  return reading;
}

/**
 * The mention marker before a topic span (spans-as-words.md#mention): its root and ending (`glegol` the spelling,
 * `glegon` the name-string) ride on the `topic` link.
 */
function topicLink(word: LexWord): Link {
  const values = wordValues(word);
  if (word.family.kind === "content") values["root"] = word.family.roots.join("");
  return link("topic", "body:topicMarker", [word], { values });
}

/**
 * A sentence linker's link. A **-r** linker that resumes a published linker (`xahor` after `xahom`) is only that
 * linker again (topic.md#topic, as the resolve stage reads it), so it takes the resumed linker's gloss in place of a
 * topic word's root.
 */
function linkerLink(word: LexWord, here: Here): Link {
  personTopic(word, here);
  const out = valuedLink("linker", "unit:linker", [word], here.ctx.options.tables, prevTo(here));
  const first = word.ending === ENDING.resume ? firstResumed(word, here.ctx) : undefined;
  // fallback: a read given no tables (ReadOptions.tables) reads the default spellings, as every engine does
  const gloss = first && linkerEnglish(first, here.ctx.options.tables?.inventory ?? defaultFormInventory()); // default inventory: no tables given, so the words are the tree's
  if (gloss && out.values) {
    delete out.values["root"];
    out.values["gloss"] = gloss;
  } else if (first && out.values?.["root"] && word.family.kind === "content" && !word.overlay && here.ctx.options.tables) {
    // A topic word on `-r` means the most recent word with its stem (pronouns.md#resume-r), so it carries that word's
    // sense label as the parser glosses the resume (`xelazer` after `welazem`: `very`, not `elephant`), through a resume
    // of a resume to the first word.
    out.values["label"] = senseLabel({ ...first, plural: false }, here.ctx.options.tables);
  }
  return out;
}

/** The `/th/` hinge-family keys a stack may join (`scope.ts`): the clause hinges and CAUSE. */
const STACK_TH = new Set(["overlay:clause_hinge:stance", "overlay:cause:stance"]);
/** The `/ɡ/` hinge-family keys a stack may join among a noun's details. */
const STACK_G = new Set(["overlay:clause_hinge:adjective"]);

/**
 * A stacked hinge, one word-shape rule: a `/th/` hinge-family word with no `/b/` of its own, right before a `/th/` hinge
 * that has one, shares that hinge's `/b/`: the same `hosted` term (one place, the first host's in coverage), and a
 * `grounds` link of its own where the `/b/` is the next sentence (`blarl` before a period). The pages state three
 * stacks: *only because* (because-and-iff.md#choosing-a-hinge, "`thebem` (the outcome needs it), then `thahum` with the
 * condition"), *even if* (because-and-iff.md#unless-and-even-if, "put the *although* hinge `thezem` right before
 * `thohem`"), and CAUSE with a hinge (cause.md#mechanism, "`thewom` right before the hinge, and the trigger in the
 * hinge's `/b/`"). The `/ɡ/` pair on a noun (`gebem gahum`, *depends on*) stacks the same way among the noun's details.
 */
function stackedHinge(reading: Reading): void {
  for (const lead of reading.frames) {
    if (!STACK_TH.has(lead.key) || lead.hosted || lead.words[0]?.at === undefined) continue;
    const after = lead.words[0].at + 1;
    const hinge = reading.frames.find((f) => STACK_TH.has(f.key) && f.words[0]?.at === after);
    if (!hinge?.hosted) continue;
    lead.hosted = hinge.hosted;
    for (const l of reading.links.filter((l) => l.kind === "grounds" && l.frame === hinge)) reading.links.push({ ...l, frame: lead });
  }
  for (const details of detailLists(reading)) stackedNounHinge(details);
}

/**
 * A binder reaches the sentence a stand-in in its reach points to (joins.md#everything-ua): each binder before a `blarl`
 * takes a `grounds` link of its own to that next sentence, where there is one
 * (interpreter.md#boundaries).
 */
function groundsBinders(reading: Reading): void {
  if (!crosses("grounds", "binder", "link")) return;
  const grounds = new Map(reading.links.filter((l) => l.kind === "grounds" && l.to).map((l) => [l.words[0], l]));
  for (const [word, l] of grounds) {
    for (const binder of reading.frames) {
      if (binder.family !== "binder" || (binder.words[0]?.at ?? Infinity) >= (word?.at ?? -Infinity)) continue;
      reading.links.push({ ...l, frame: binder });
    }
  }
}

/** The `/ɡ/` stack among one term's details: a hinge detail with no `/b/`, right before one that has one (no `blarl` on `/ɡ/`). */
function stackedNounHinge(details: Detail[]): void {
  for (const lead of details) {
    if (!STACK_G.has(lead.key) || lead.hosted || lead.words[0]?.at === undefined) continue;
    const after = lead.words[0].at + 1;
    const hinge = details.find((d) => STACK_G.has(d.key) && d.words[0]?.at === after);
    if (hinge?.hosted) lead.hosted = hinge.hosted;
  }
}

/** Every detail list in one reading's own terms and frames, nested readings left to their own pass. */
function detailLists(reading: Reading): Detail[][] {
  const out: Detail[][] = [];
  const seen = new Set<object>();
  const details = (list: Detail[] | undefined): void => {
    if (!list?.length || seen.has(list)) return;
    seen.add(list);
    out.push(list);
    for (const d of list) {
      term(d.hosted);
      details(d.details);
      d.frames?.forEach(frame);
    }
  };
  const frame = (f: Frame): void => {
    term(f.hosted);
    term(f.party);
    details(f.details);
    f.inner?.forEach(frame);
  };
  const term = (t: Term | undefined): void => {
    if (!t || seen.has(t) || t.kind === "clause" || t.kind === "quote") return;
    seen.add(t);
    if (t.kind === "list") {
      t.members.forEach(term);
      details(t.sharedDetails);
      if (t.bound) details([t.bound]);
    }
    if ("details" in t) details(t.details);
    t.frames?.forEach(frame);
  };
  reading.frames.forEach(frame);
  const claim = reading.claim;
  [claim.verb, ...Object.values(claim.roles), ...claim.predicate].forEach(term);
  details(claim.details);
  return out;
}

/**
 * An earlier clause-join member's new member reaches each later member too (joins.md#everything-ua: a binder reaches to
 * the end of its sentence), so the later member's reading holds that frame with no noun of its own: it hosts the term
 * the earlier member read, the same object, so the frame names who it brings in.
 */
function earlierMembers(reading: Reading, ctx: Ctx): void {
  for (const frame of reading.frames) {
    if (frame.key !== "slot:newMember" || frame.hosted || !frame.words[0]) continue;
    const term = ctx.terms.get(frame.words[0]);
    if (term) frame.hosted = term;
  }
}

function readClause(clause: Clause, utterance: number, body: number, id: ReadingId, ctx: Ctx): Reading {
  const reading = emptyReading(id, utterance, body, clause, ctx);
  const clauseFrames = copyScope(reading, ctx.scopes.get(clause), ctx);
  const here: Here = { ctx, reading, utterance, body };
  for (const coord of titledPhrases(clause.units)) ctx.titled.add(coord);
  readUnits(clause.units, here, clause);
  alwaysNotAsNever(here, clauseFrames);
  overTermDenials(reading, clauseFrames);
  earlierMembers(reading, ctx);
  stackedHinge(reading);
  groundsBinders(reading);
  if (clause.dependent && !ctx.dependents.has(clause.dependent.clause)) {
    // A dependent no stand-in names in a role: an `/h/` stand-in or `Odo` slot; kept as a detail with its reading.
    const dependent = readDependent(clause, here)!;
    const detail: Detail = {
      kind: "dependent",
      construction: "slot:dependent",
      key: "slot:dependent",
      anchor: rowOf("slot:dependent").anchor,
      words: [clause.dependent.orodo],
      values: {},
      content: [dependent],
    };
    // A verb stand-in (`vaorn`, stand-in-roles.md#speech-act-verbs) is the verb, and the next clause is its content: the
    // dependent nests on the verb's term, one place for the word.
    const verb = verbHeaded(reading.claim.verb, clause.dependent.orodo);
    if (verb) verb.details.push(detail);
    else reading.claim.details.push(detail);
    reading.links.push(valuedLink("standIn", "slot:dependent", [clause.dependent.orodo], here.ctx.options.tables, { to: dependent.id }));
  }
  verbBeforePeriod(here);
  return reading;
}

/**
 * A speech-act verb that ends its sentence with nothing said as its content (`zuwen vuorn. zalazun vehohel.`) takes the
 * next sentence, as `darl` before a period does (stand-in-roles.md#speech-act-verbs), through a link of its own; with
 * `darth` or another `/d/`, or with a word after it, the verb has its content or closes on none.
 */
function verbBeforePeriod(here: Here): void {
  const { verb, roles } = here.reading.claim;
  if (verb?.kind !== "thing" || verb.head.reading !== "standInNamed" || roles.object || verb.details.some((d) => d.content)) return;
  let last: LexWord = verb.head;
  const note = (w: LexWord): void => void ((w.at ?? 0) > (last.at ?? 0) && (last = w));
  visitClause(here.ctx.result.utterances[here.utterance]!.bodies[here.body]!.clause, { word: note, join: note });
  const to = last === verb.head ? restSentence(here) : undefined;
  if (to) here.reading.links.push(valuedLink("standIn", "lexReading:standInNamed", [verb.head], here.ctx.options.tables, { to }));
}

/** The thing term headed by `word` among a clause's verb and its joined verbs. */
function verbHeaded(verb: Term | undefined, word: LexWord): Extract<Term, { kind: "thing" }> | undefined {
  if (!verb) return undefined;
  if (verb.kind === "thing") return verb.head === word ? verb : undefined;
  if (verb.kind === "list") {
    for (const member of verb.members) {
      const found = verbHeaded(member.kind === "clause" ? member.reading.claim.verb : member, word);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * The words on each call and reaction (`TurnWordMods`): details on that word's frame, one set in each sentence body the
 * frame sits in (speech-moves.md#vocative, more-turn-words.md#describe-turn-word).
 */
function edgeDetails(left: LeftEdge, here: Here, clause: Clause): void {
  const attach = (words: LexWord[], mods: (TurnWordMods | undefined)[] | undefined): void => {
    words.forEach((word, i) => {
      const mod = mods?.[i];
      const frame = here.reading.frames.find((f) => f.words[0] === word);
      if (!mod || !frame) return;
      const box = detailOf(wordKey(word), word, "frame", here.ctx.options.tables);
      for (const w of mod.w ?? []) modifier(w, here, box);
      const details = [...mod.glAdjs, ...mod.adjs].map((adj) => adjDetail(adj, here, clause));
      frame.details = [...(frame.details ?? []), ...details, ...(box.details ?? [])];
      if (box.frames?.length) frame.inner = [...(frame.inner ?? []), ...box.frames];
    });
  };
  attach(left.vocatives, left.vocativeAdjs);
  attach(left.interjections, left.interjectionMods);
  // A greeting with a talk length (`alazuxen`, conversation-length.md#conversation-length) is a bid word on the edge, not
  // a role phrase: its frame hosts the name it greets with, as a plain greeting's frame hosts its role's term (the
  // microphone named is the speaker, the headphones the listener).
  for (const word of left.vocatives) {
    const frame = here.reading.frames.find((f) => f.key === "reading:greeting" && !f.hosted && f.words[0] === word);
    if (!frame) continue;
    const family = word.family;
    const roots = family.kind === "content" ? family.roots : family.kind === "x" && !family.rightRoots?.length ? family.leftRoots : [];
    const root = roots.length === 1 ? roots[0] : undefined;
    if (root === pronounRoot("speaker")) frame.hosted = { kind: "speaker", word, values: termValues(word) };
    else if (root === pronounRoot("listener")) frame.hosted = { kind: "listener", word, values: termValues(word) };
    else frame.hosted = thing(word);
    // The same speaker's later bid, which the resolve stage reads as a goodbye, is a departure on `o`, `e` or `u`
    // (`bid: departure`, the token.greeting row's `reads.values`); `a` has no departure reading.
    const goodbye = here.ctx.sentences.some((s) => s.utterance === here.utterance && s.body === here.body && s.goodbye);
    if (goodbye && DEPARTURE_VOWELS.has(frame.values["stanceVowel"] ?? "")) frame.values["bid"] = "departure";
  }
}

/** The bid vowels that say how soon a goodbye leaves (conversation-length.md#conversation-length). */
const DEPARTURE_VOWELS: ReadonlySet<string> = new Set([VOWEL.back, VOWEL.front, VOWEL.close]);

/**
 * A lone sake word (thanks-and-sorry.md#saying-thanks, #saying-sorry): a plain sake word in a sentence with no claim of
 * its own is about the act before it, which met or hurt that sake, so it links to the sentence before, as a polar word
 * does; with none before it the link has no `to`. A feeling word alone is about nothing you can point to
 * (how-you-feel.md#feeling-no-object), so it takes none.
 */
export function sakeActLink(reading: Reading, here: Here): void {
  const { claim } = reading;
  if (claim.verb || claim.predicate.length || Object.keys(claim.roles).length || claim.details.length || claim.clauses) return;
  for (const f of reading.frames) {
    const word = f.words[0];
    if (f.key === "lexReading:sake" && !f.values["horizon"] && word) reading.links.push(link("sakeAct", "link:sakeAct", [word], prevTo(here)));
  }
}

function edgeLinks(left: LeftEdge, here: Here): void {
  for (const word of left.polars) here.reading.links.push(valuedLink("polar", "edge:polar", [word], here.ctx.options.tables, prevTo(here)));
  // One link per opening hook, in text order; each covers the next (discourse-hooks.md#discourse-placements).
  for (const hook of [left.hook, ...(left.moreHooks ?? [])]) {
    if (hook) here.reading.links.push(valuedLink("discourse", "edge:hook", [hook], here.ctx.options.tables, discourseTo(hook, here)));
  }
}

/**
 * A reply of `/w/` words alone (`wal.`, `welazem.`, fill-ask-jobs.md#short-replies): each word as its lexical reading
 * gives it, a degree detail of the reply's own claim or a frame with adjective reach, since the reply has no clause. The words
 * share one holder, as an adjective's do, so each finds the word before it: `welazem wal` grades the restrictor, and
 * `werulal wal` gives it its occasion.
 */
function readWReply(words: LexWord[], here: Here): void {
  const [first] = words;
  if (!first) return;
  const holder: Detail = detailOf("slot:nextDescriber", first, "degree", here.ctx.options.tables);
  for (const word of words) modifier(word, here, holder);
  here.reading.frames.push(...(holder.frames ?? []));
  here.reading.claim.details.push(...(holder.details ?? []));
}

/**
 * Read a parse: one reading per sentence body, in text order. A clause join's members, a dependent, an island and a
 * quote are nested readings inside it ({@link allReadings} lists them all).
 */
export function readParse(result: ParseResult, options: ReadOptions = {}): Reading[] {
  const info = result.resolve;
  const text = options.text ?? "t";
  const ctx: Ctx = {
    result,
    options,
    text,
    scopes: new Map((info?.scope ?? []).filter((s) => !s.bodiless).map((s) => [s.clause, s])),
    bodiless: new Map((info?.scope ?? []).filter((s) => s.bodiless).map((s) => [s.utteranceIndex, s])),
    anaphors: new Map((info?.anaphors ?? []).map((a) => [a.pronoun, a])),
    terms: new Map(),
    blanks: new Set((info?.asks ?? []).flatMap((a) => [...a.gaps, ...(a.inner ?? [])])),
    titled: new Set(),
    shared: new Map(),
    sharedItems: new Map((info?.shared ?? []).map((record) => [record.shared, record])),
    sentences: [],
    dependents: new Map(),
    lists: new Map(),
    pairings: [],
    shares: [],
    pointBacks: new Map((info?.pointBacks ?? []).map((p) => [p.hook, p.landmark])),
    hookHosts: new Map(),
  };
  for (const record of info?.shared ?? []) ctx.shared.set(record.join, [...(ctx.shared.get(record.join) ?? []), record]);
  const goodbyeAt = new Set((info?.goodbyes ?? []).map((g) => `${g.utteranceIndex}.${g.bodyIndex}`));
  result.utterances.forEach((u, ui) => {
    const count = Math.max(u.bodies.length, 1);
    for (let bi = 0; bi < count; bi++) {
      ctx.sentences.push({ utterance: ui, body: bi, id: `${text}:${ui}.${bi}`, ...(goodbyeAt.has(`${ui}.${bi}`) ? { goodbye: true as const } : {}) });
    }
  });

  const out: Reading[] = [];
  const firstOf = new Map<number, Reading>();
  const replies = replyReader(result, ctx, readClause);
  /** The replies read as their full sentence. */
  const full = new Set<ReadingId>();
  result.utterances.forEach((utterance, ui) => {
    const bodies = utterance.bodies.length ? utterance.bodies : [undefined];
    bodies.forEach((body, bi) => {
      const id = `${text}:${ui}.${bi}`;
      const marks = { pairings: ctx.pairings.length, shares: ctx.shares.length };
      const said = body ? readClause(body.clause, ui, bi, id, ctx) : emptyReading(id, ui, bi, { units: [] }, ctx);
      // A short reply says the sentence before with its words put in: its reading is that full sentence's (fill-ask-jobs.md#short-replies).
      const whole = body ? replies(ui, bi, said, marks) : undefined;
      if (whole) full.add(id);
      const reading = whole ?? said;
      const here: Here = { ctx, reading, utterance: ui, body: bi };
      // The reply's own reading stays in its record (`Said`, reply-record.ts), so it gets what the turn's edge and its `/w/` words add.
      const asSaid: Here | undefined = whole && { ...here, reading: said };
      if (!body) copyScope(reading, ctx.bodiless.get(ui), ctx);
      if (body?.wReply) readWReply(body.wReply, asSaid ?? here);
      edgeDetails(utterance.left, here, reading.source.clause);
      if (asSaid) edgeDetails(utterance.left, asSaid, said.source.clause);
      if (bi === 0) edgeLinks(utterance.left, here);
      // A join right after a linker or a topic word opens the sentence as one on its own does, so it links back too.
      const opens = [body?.linker, body?.joinAfterLinker].filter((word): word is LexWord => !!word);
      for (const word of opens) reading.links.push(linkerLink(word, here));
      // A linker after a rest keeps the act of the sentence before (sentence-linkers.md#past-a-period): the force frame
      // this later sentence holds is that act's, said once, so it carries `values.carried` = `linker`.
      if (bi > 0 && body?.linker) for (const f of new Set([...reading.frames, ...said.frames])) if (f.key === "edge:force") f.values["carried"] = "linker";
      // A sentence-initial `xun`, `xul` or `xum` denies its clause as `vul` does (sentence-linkers.md#sentence-linkers).
      const denies = opens.find(isDenyingLinker);
      if (denies) denyThenNot(reading, denies, here, true);
      if (asSaid && denies) denyThenNot(said, denies, asSaid, true);
      if (body?.topicMarker) reading.links.push(topicLink(body.topicMarker));
      sakeActLink(reading, here);
      if (!firstOf.has(ui)) firstOf.set(ui, reading);
      out.push(reading);
    });
  });
  // The replies not read as their full sentence: the splice of the sentence before (read-reply.ts).
  rebuildReplies(result, out, text, options.tables, full);
  // Every sentence's reading, and each reply's own as said: what a word's question type and tone go on.
  const withSaid = [...out, ...out.flatMap((reading) => carriedOf(reading)?.said.reading ?? [])];

  // A *respectively* link's other end: the partner lists the resolve stage names (list-structure.md#respectively).
  const records = new Map((info?.pairings ?? []).map((record) => [record.marker, record]));
  for (const { link: pairing, marker } of ctx.pairings) {
    const partners = (records.get(marker)?.partners ?? []).flatMap((join) => ctx.lists.get(join) ?? []);
    if (partners.length) pairing.partners = partners;
    // The list whose join *respectively* sits right before (list-structure.md#respectively).
    const join = pairing.words[1];
    const own = join ? ctx.lists.get(join) : undefined;
    if (own) pairing.list = own;
  }

  // Question type: a value of the act word's force frame (interpreter.md#classification-table).
  for (const ask of info?.asks ?? []) {
    if (ask.kind === "none") continue;
    // Every question has an act word (R6b), so its force frame carries the type; a later sentence of the utterance,
    // after a linker, keeps that act and its type (sentence-linkers.md#past-a-period).
    for (const reading of withSaid.filter((r) => r.source.utterance === ask.utteranceIndex)) {
      const act = reading.frames.find(isActFrame);
      if (act) act.values["ask"] = ask.kind;
    }
  }
  // The asked `/w/` restrictor (`yel war guzemel …`, fill-ask-jobs.md#when) is the blank: its frame carries the question
  // type too. An asked `har` is a blank detail, no frame (readH).
  const gaps = new Map((info?.asks ?? []).flatMap((ask) => (ask.kind === "fillAsk" || ask.kind === "rhetorical" ? ask.gaps.map((gap) => [gap, ask.kind] as const) : [])));
  if (gaps.size) markAsked(withSaid, gaps);
  for (const answer of info?.answers ?? []) {
    const reading = firstOf.get(answer.utteranceIndex);
    const asked = info?.asks[answer.askIndex];
    const to = asked ? firstOf.get(asked.utteranceIndex)?.id : undefined;
    if (reading) reading.links.push(link("answer", "answer:answer", answer.blanks, { answer, ...(to ? { to } : {}) }));
  }
  carriedLinks(out, info?.carried ?? []);
  // fallback: a read given no tables (ReadOptions.tables) reads the default spellings, as every engine does
  if (info) carryEnds(result, info, firstOf, options.tables?.inventory ?? defaultFormInventory()); // default inventory: no tables given, so the words are the tree's
  pointBackLinks(out, ctx, info?.speakers, new Set(ctx.sentences.filter((s) => s.goodbye).map((s) => s.id)));
  // A tone on a word, a span or an island sits on what it colors (tone-marks.md#showing-your-tone); a rest-of-sentence tone
  // came in with the scope frames.
  if (info?.tones) placeTones(withSaid, allReadings(withSaid), info.tones);
  recordResumed(ctx);
  shareEvents(ctx.shares, allReadings(out), options.logged);
  recastEvents(allReadings(out));
  coAgents(allReadings(out));
  reportDropped(result, out);
  return out;
}

/**
 * Every word of the text has a place in its readings, or an `unread` entry says it has none (interpreter.md#every-word).
 * The reader's own `unread` entries name the states it knows it can't place; this names the words no code of it met, on
 * the sentence that holds them, so a consumer that refuses an unread reading refuses these too.
 */
function reportDropped(result: ParseResult, sentences: Reading[]): void {
  for (const { word, utterance, body } of coverage(result, sentences).missing) {
    const reading = sentences.find((r) => r.source.utterance === utterance && r.source.body === body);
    invariant(reading, () => `no reading holds sentence ${utterance}.${body}, whose word "${word.raw}" has no place`);
    const key = wordKey(word);
    reading.unread.push({ construction: constructionFor(key, word), key, word, reason: "dropped" });
  }
}

/**
 * The unnamed co-agents of a collective act (collectives.md#verbs-v: "Azozon is the only one named here, and still this
 * is no solo, because unnamed others share the act"): a verb on `-x` whose subject names one keeps
 * `values.coAgents: "unnamed"`, since the others who share the act are named nowhere. A subject that is a set (a word
 * on `-x`, a list, *we*) shares the act among its own, and a kind word may name a group that acts as one unit ("the
 * family walks as one unit"), so neither says there are others (reader rule 4). In a verb list the join's `-x` makes
 * the whole list one shared act, and a member's own `-x` only that member.
 */
function coAgents(readings: Reading[]): void {
  const mark = (verb: Term | undefined): void => {
    if (!verb || (verb.kind !== "thing" && verb.kind !== "pronoun" && verb.kind !== "list")) return;
    if (verb.values?.["plural"] === "x") verb.values = { ...verb.values, coAgents: "unnamed" };
    else if (verb.kind === "list") verb.members.forEach(mark);
  };
  for (const { claim } of readings) if (namesOne(claim.roles.subject)) mark(claim.verb);
}

/**
 * One named: a name, the speaker or one listener, with no `-x`, or a plain resume of one (plurality.md#associative:
 * "Plain `zazozor` is Azozon alone").
 */
function namesOne(term: Term | undefined): boolean {
  if (!term) return false;
  if (term.kind === "thing") return term.named && !term.head.plural;
  if (term.kind === "speaker" || term.kind === "listener") return !term.word.plural;
  if (term.kind !== "pronoun" || term.word.plural || !term.antecedent) return false;
  const end = throughAntecedent(term);
  return end.kind === "thing" ? end.named : (end.kind === "speaker" || end.kind === "listener") && !end.word.plural;
}

/** Put `values.ask` on each restrictor frame `value` holds whose word is an asked blank in `gaps` (never through a pointer field). */
function markAsked(value: unknown, gaps: ReadonlyMap<LexWord, string>, seen = new Set<object>()): void {
  if (value === null || typeof value !== "object" || seen.has(value) || typeof (value as LexWord).raw === "string") return;
  seen.add(value);
  const frame = value as Partial<Frame>;
  const kind = frame.words?.[0] && gaps.get(frame.words[0]);
  if (kind && frame.values && frame.family && frame.key?.startsWith("lexReading:restrictor")) frame.values["ask"] = kind;
  // An asked join word standing as an adverb (`yel thar …`, *why?*, verb-and-stance-joins.md) is the blank too, and
  // keeps its role, since the role says what is asked: `/th/` the reason.
  const word = frame.words?.[0];
  if (kind && word && frame.values && !frame.family && frame.key?.startsWith("joinSeries:")) Object.assign(frame.values, { ask: kind, ...(word.pos ? { pos: word.pos } : {}) });
  for (const [key, child] of Object.entries(value)) if (!["source", "links", "order", "unordered", "people"].includes(key)) markAsked(child, gaps, seen);
}

/** The vowel of a join word (an act word, a stand-in), or `a` for none: a turn with no act word states. */
function seriesOf(word: LexWord | undefined): Series {
  return word?.family.kind === "joinMarker" ? word.family.series : SERIES.and;
}

/**
 * The `to` of each link that points back past a period, once every sentence is read:
 *
 * - A stand-in on `-rth` stands for the most recent content of its vowel's kind (stand-in-vowels.md#stand-in-back:
 *   "the word stands for the most recent content of that kind"). The kinds are the act vowels: `a` a statement, `e` a
 *   question, `o` an instruction, `u` *not* / *lest* content. A content is an earlier sentence, by its act word (none
 *   states), or a dependent a stand-in of that vowel fills in it (`durl …`); the sentence ends after its dependents, so it
 *   is the more recent. With none, the link has no `to`.
 * - A point-back hook (`er`, `aor`) takes the landmark already in play (in-clause-hooks.md#hook-resume), which the
 *   resolve stage finds in the one store a hooked join's point-back reads too (`ResolveInfo.pointBacks`): the latest
 *   landmark, whatever named it, and for stacked vowels the latest an extra-noun hook with the same vowels named ("the
 *   vowels keep the extra they named"). `to` is the sentence that names it and `resumed` the detail whose `hosted`
 *   is the landmark: the extra-noun hook's, or for a landmark no extra-noun hook named (a hooked join's, a hosted `bl-`
 *   word) a detail of the point-back hook itself.
 * - Inside a quote, either one looks only within the quote (stand-in-vowels.md#stand-in-back,
 *   in-clause-hooks.md#hook-resume): the quote's own reading resolved it, and the outer sentences leave it as it is.
 * - A goodbye ends the conversation: either one after a goodbye never looks at the goodbye or anything before it, while
 *   one in the goodbye sentence still looks back (`goodbyes`, the sentences `ResolveInfo.goodbyes` names; for a
 *   point-back hook the resolve stage's store, emptied by the same slot row).
 * - A greeting claims nothing, so a sentence that only greets is no content for `-rth`, unless it answers a question
 *   (a bare name answering *who* also reads as a greeting) (stand-in-vowels.md#stand-in-back).
 * - Singular *you* (`zawan`) is the one the speaker last called (speech-moves.md#vocative): `to` the latest reading with a
 *   call (`edge:vocative`), its own reading or sentence first, then the same speaker's earlier sentences since the last
 *   goodbye, and `frame` that call when the reading calls one person; with none, the link has no `to`, and when two
 *   people have spoken so far its `speakers` names the other one. In an aside it is the *you* of the sentence around it
 *   (spans.md#asides-th); in a quote, whoever the quoted person was talking to.
 * - Plural *you* (`zawanx`) is everyone the speaker's calls named (collectives.md#addressing-several-people): its one link
 *   becomes one per call that names someone, in its own reading or sentence and the same speaker's earlier sentences
 *   since the last goodbye, `to` that reading and `frame` that call; with none, one link with no `to`, whose `speakers`
 *   names everyone else who has spoken so far. Aside and quote as for singular *you*.
 * - A call on the listener root (`yawanx`, collectives.md#vocatives-y) calls the people already addressed and names
 *   no one: its party is a listener term with a link of its own, which resolves as the word's does in a role, and no
 *   *you* resolves to it.
 * - *I* (`zuwen`, `bluwen`) is whoever says the words it is in (here-there.md#deixis): inside a cite span `to` the
 *   reading that tells the innermost quote, whose teller it is ("the quoted person"); anywhere else, after `darl` too,
 *   no `to`: the turn's speaker ("whoever says the whole sentence").
 */
function pointBackLinks(sentences: Reading[], ctx: Ctx, speakers: readonly string[] = [], goodbyes: ReadonlySet<ReadingId> = new Set()): void {
  const byId = new Map(allReadings(sentences).map((r) => [r.id, r]));
  const contents = (sentence: Reading): { vowel: string; id: ReadingId }[] => {
    const act = sentence.frames.find(isActFrame);
    const dependents = sentence.links
      .filter((l) => l.kind === "standIn" && l.to && byId.has(l.to))
      .sort((a, b) => (b.words[0]?.at ?? 0) - (a.words[0]?.at ?? 0))
      .map((l) => ({ vowel: seriesOf(l.words[0]), id: l.to! }));
    const greetsOnly = sentence.frames.some((f) => f.key === "reading:greeting") && !sentence.links.some((l) => l.kind === "answer");
    return [...(greetsOnly ? [] : [{ vowel: seriesOf(act?.words[0]), id: sentence.id }]), ...dependents];
  };
  // The sentence each word is in, built when a point-back hook first asks for one.
  let sentenceOf: Map<LexWord, ReadingId> | undefined;
  const sentenceIds = (): Map<LexWord, ReadingId> => {
    if (sentenceOf) return sentenceOf;
    const ids = new Map<LexWord, ReadingId>();
    for (const s of sentences) {
      const note = (w: LexWord): void => void (ids.has(w) || ids.set(w, s.id));
      visitClause(s.source.clause, { word: note, join: note });
    }
    return (sentenceOf = ids);
  };
  // Whether a slot looks past a speaker change is its discourse slot row (interpreter.md#discourse-slots). Who says each
  // sentence is the parse's `ResolveInfo.speakers`, one per top-level reading; with none, one speaker says them all.
  const speakerById = new Map(sentences.map((s, i) => [s.id, speakers[i] ?? ""]));
  const speakerOf = (sentence: Reading): string => speakerById.get(sentence.id) ?? "";
  // Where the slot's goodbye cell ends it, a point-back looks only at the sentences after the latest goodbye; one in the
  // goodbye sentence looks back as far as the goodbye before it, where its event-sentence cell keeps the value.
  // `earlier` runs latest first.
  const sinceGoodbye = (slot: SlotId, sentence: Reading, earlier: Reading[]): Reading[] => {
    if (!endsAt(slot, "goodbye")) return earlier;
    if (goodbyes.has(sentence.id) && !eventSentenceReads(slot, "goodbye")) return [];
    const at = earlier.findIndex((s) => goodbyes.has(s.id));
    return at < 0 ? earlier : earlier.slice(0, at);
  };
  const earlierFor = (slot: SlotId, sentence: Reading, earlier: Reading[]): Reading[] => {
    const open = sinceGoodbye(slot, sentence, earlier);
    return perSpeaker(slot) ? open.filter((s) => speakerOf(s) === speakerOf(sentence)) : open;
  };
  // A quote's words were read as their own text, which resolved its point-backs within the quote; where the slot's quote
  // cell blocks, the outer sentences do not resolve them again (interpreter.md#discourse-slots).
  const outside = (slot: SlotId, kinds: readonly NestedKind[]): boolean => reachesQuote(slot) || !kinds.includes("quote");
  const calls = (reading: Reading): Frame[] => reading.frames.filter((f) => f.key === "edge:vocative");
  // A call that names someone: `yawanx` calls the people already addressed, so it adds no one.
  const naming = (reading: Reading): Frame[] => calls(reading).filter((f) => f.party && f.party.kind !== "listener");
  // Singular *you*: the latest reading with a call that names someone, its own reading or sentence first; `frame` that
  // call when it names one person, and `speakers` the other one when two people have spoken.
  const listenerLink = (l: Link, reading: Reading, sentence: Reading, before: Reading[], talking: string[], others: string[]): void => {
    const own = reading === sentence ? [sentence] : [reading, sentence];
    const found = [...own, ...earlierFor("listener", sentence, before)].find((s) => naming(s).length);
    const only = found && naming(found).length === 1 ? naming(found)[0] : undefined;
    if (found) l.to = found.id;
    else delete l.to;
    if (only) l.frame = only;
    else delete l.frame;
    if (!found && talking.length === 2 && others.length === 1) l.speakers = others;
    else delete l.speakers;
  };
  // Plural *you*: its links remade in `remade`, one per call that names someone; a later link of the same word adds none.
  const addresseeLinks = (l: Link, reading: Reading, sentence: Reading, before: Reading[], others: string[], remade: Map<Link, Link[]>): void => {
    const word = l.words[0];
    if ([...remade.keys()].some((k) => k.words[0] === word)) {
      remade.set(l, []);
      return;
    }
    const own = reading === sentence ? [sentence] : [reading, sentence];
    const named = [...own, ...earlierFor("addressees", sentence, before)].flatMap((s) => naming(s).map((frame) => ({ s, frame })));
    const base = { kind: l.kind, key: l.key, anchor: l.anchor, words: l.words };
    remade.set(l, named.length ? named.map(({ s, frame }) => ({ ...base, to: s.id, frame })) : [others.length ? { ...base, speakers: others } : base]);
  };
  // *I* in a quote: the reading that holds the innermost quote it is in; anywhere else no `to`, the turn's speaker.
  const speakerLink = (l: Link, reading: Reading): void => {
    const steps = reading.id.split("/");
    let quote = -1;
    steps.forEach((step, at) => void (at > 0 && step.startsWith("q") && (quote = at)));
    if (quote > 0) l.to = steps.slice(0, quote).join("/");
    else delete l.to;
  };
  // A stand-in on `-rth`: the most recent content of its vowel's kind.
  const standInBackLink =(l: Link, sentence: Reading, before: Reading[]): void => {
    const vowel = seriesOf(l.words[0]);
    const found = earlierFor("standInBack", sentence, before).flatMap(contents).find((c) => c.vowel === vowel);
    if (found) l.to = found.id;
    else delete l.to;
  };
  // A point-back hook: the landmark the resolve stage found in play. An aside's landmark may be a word outside the
  // aside, which no sentence here names: the link then has no `to`, and its detail hosts a plain term of that word.
  const hookResumeLink = (l: Link): void => {
    const hook = l.words[0];
    const landmark = hook && ctx.pointBacks.get(hook);
    if (!hook || !landmark) return;
    const to = sentenceIds().get(landmark);
    if (to) l.to = to;
    const row = rowOf("hookJob:extraNoun");
    l.resumed = ctx.hookHosts.get(landmark) ?? {
      ...detailOf("hookJob:extraNoun", hook, row.cls.startsWith("detail:") ? row.cls.slice(7) : "hook", ctx.options.tables),
      hosted: ctx.terms.get(landmark) ?? ctx.lists.get(landmark) ?? thing(landmark),
    };
  };
  // What a sentence looks back at: the sentences before it, latest first, and everyone else who has spoken so far, for
  // *you* with no call (speech-moves.md#vocative, collectives.md#addressing-several-people). With no speakers given, one
  // speaker says it all, so there is no one.
  const around = (i: number): { before: Reading[]; talking: string[]; others: string[] } => {
    const talking = [...new Set(sentences.slice(0, i + 1).map(speakerOf))];
    return { before: sentences.slice(0, i).reverse(), talking, others: talking.filter((s) => s !== speakerOf(sentences[i]!)) };
  };
  // The sentence a word a short reply carries was said in (`Reading.people`): its *you* is whoever it was there.
  const carriedFrom = (sentence: Reading, word: LexWord | undefined): number => {
    const from = [...(sentence.people ?? [])].find(([term, id]) => id !== sentence.id && "word" in term && term.word === word)?.[1];
    return from === undefined ? -1 : sentences.findIndex((s) => s.id === from);
  };
  sentences.forEach((sentence, i) => {
    const { before, talking, others } = around(i);
    const links = [{ reading: sentence, kinds: [] as NestedKind[] }, ...nestedOf(sentence)].flatMap(({ reading, kinds }) => reading.links.map((l) => ({ l, kinds, reading })));
    // Plural *you*'s links, remade per word: one per call that adds to the set (the first link of a word stands for all).
    const remade = new Map<Link, Link[]>();
    for (const { l, kinds, reading } of links) {
      if (l.kind === "listener" && outside("listener", kinds)) {
        const from = carriedFrom(sentence, l.words[0]);
        const home = sentences[from];
        if (home) {
          const then = around(from);
          listenerLink(l, home, home, then.before, then.talking, then.others);
        } else listenerLink(l, reading, sentence, before, talking, others);
      }
      if (l.kind === "speaker") speakerLink(l, reading);
      if (l.kind === "addressees" && outside("addressees", kinds)) addresseeLinks(l, reading, sentence, before, others, remade);
      if (l.kind === "standInBack" && outside("standInBack", kinds)) standInBackLink(l, sentence, before);
      if (l.kind === "hookResume" && outside("hookResume", kinds)) hookResumeLink(l);
    }
    if (!remade.size) return;
    for (const { reading } of [{ reading: sentence }, ...nestedOf(sentence)]) reading.links = reading.links.flatMap((l) => remade.get(l) ?? [l]);
  });
}

/** The frame family each carried kind's frame is read as (interpreter.md#terms). */
const CARRY_FAMILY: Readonly<Record<CarryKind, Frame["family"]>> = { channel: "stance", holder: "holder", notional: "notional" };

/** The section that says each kind carries. */
export const CARRY_ANCHOR: Readonly<Record<CarryKind, string>> = {
  channel: "evidentiality.md#carry-forward",
  holder: "holder.md#naming-a-holder",
  notional: "notional.md#notional-as-if-framing",
};

/** A left edge without its force words: `carriedFrames` reads them only through `actWord` (`leadForce ?? force`). */
function unforced(left: LeftEdge): LeftEdge {
  const { leadForce: _lead, force: _force, ...rest } = left;
  return rest;
}

/**
 * A written `yal` that ends a carried frame (evidentiality.md#carry-forward: "A written `yal` ends the frame without
 * starting a new one"): its `edge:force` frame carries `values.endsCarry` = `yes`. The resolve stage records only the
 * sentences that take a frame, so the turn is one that would have taken one had its statement word not been written.
 */
function carryEnds(result: ParseResult, info: NonNullable<ParseResult["resolve"]>, firstOf: ReadonlyMap<number, Reading>, inventory: FormInventory): void {
  const goodbyes = new Set<object>(
    (info.goodbyes ?? []).flatMap((g): object[] => {
      const utterance = result.utterances[g.utteranceIndex];
      const body = utterance?.bodies[g.bodyIndex];
      return body ? [body] : utterance ? [utterance] : [];
    }),
  );
  result.utterances.forEach((utterance, ui) => {
    const force = firstOf.get(ui)?.frames.find((f) => f.key === "edge:force" && f.values["series"] === SERIES.and && f.words[0] === (utterance.left.leadForce ?? utterance.left.force));
    if (!force || goodbyes.has(utterance) || utterance.bodies.some((b) => goodbyes.has(b))) return;
    const unsaid = result.utterances.map((u, i) => (i === ui ? { ...u, left: unforced(u.left) } : u));
    const { carried } = carriedFrames(unsaid, info.scope ?? [], goodbyes, inventory, info.speakers);
    if (carried.some((c) => c.utteranceIndex === ui)) force.values["endsCarry"] = "yes";
  });
}

/**
 * A `carriedFrame` link on each later bare statement, one per frame the resolve stage says it inherits, to the reading
 * that set it (evidentiality.md#carry-forward). The frame is never copied into the later reading's `frames`. The
 * reading's own attitudes and feeling words that the resolve stage says sit over it go in the link's `coveredBy`.
 */
function carriedLinks(sentences: Reading[], carried: readonly BodyCarry[]): void {
  const at = new Map(sentences.map((r) => [`${r.source.utterance}.${r.source.body}`, r]));
  for (const record of carried) {
    const reading = at.get(`${record.utteranceIndex}.${record.bodyIndex}`);
    if (!reading) continue;
    for (const carry of record.frames) {
      const coveredBy = (record.coveredBy?.[carry.kind] ?? []).flatMap((word) => reading.frames.filter((f) => f.words.includes(word)));
      const source = at.get(`${carry.utteranceIndex}.${carry.bodyIndex}`);
      const frame = source?.frames.find((f) => f.family === CARRY_FAMILY[carry.kind] && f.words.includes(carry.word));
      const words = [carry.word, ...(carry.offset ? [carry.offset.bound, ...(carry.offset.amount ? [carry.offset.amount] : [])] : [])];
      const carried = link("carriedFrame", `carry:${carry.kind}`, words, {
        anchor: carry.offset ? "dated-channel.md#counting-from-now" : CARRY_ANCHOR[carry.kind],
        ...(source ? { to: source.id } : {}),
        ...(frame ? { frame } : {}),
        ...(coveredBy.length > 0 ? { coveredBy } : {}),
      });
      reading.links.push(carried);
      // A nested reading takes a link of its own only where every boundary it sits behind passes the carried frame by
      // link (interpreter.md#boundaries); otherwise the sentence's link covers it through the tree, or nothing does.
      for (const nested of nestedOf(reading)) if (nested.kinds.every((kind) => crosses(kind, "carried", "link"))) nested.reading.links.push({ ...carried });
    }
  }
}

/** A sentence's nested readings, each with the boundary kinds it sits behind (interpreter.md#boundaries). */
function nestedOf(sentence: Reading): { reading: Reading; kinds: NestedKind[] }[] {
  const all = allReadings([sentence]);
  const byId = new Map(all.map((r) => [r.id, r]));
  return all.slice(1).map((reading) => ({ reading, kinds: nestedKinds(reading, byId) }));
}

/** Parse and read one text. */
export function readText(text: string, tables: ClassifyTables, options: Omit<ReadOptions, "tables"> = {}): Reading[] {
  return readParse(parseWithTables(text, tables), { ...options, tables });
}

/** Every reading, nested ones included (clause-join members, dependents, islands, quotes, the clause a frame hosts), depth first in text order. */
export function allReadings(readings: Reading[]): Reading[] {
  const out: Reading[] = [];
  const seen = new Set<Reading>();
  const visitTerm = (term: Term | undefined): void => {
    if (!term) return;
    if (term.kind === "clause") visit(term.reading);
    if (term.kind === "list") {
      term.members.forEach(visitTerm);
      term.sharedDetails?.forEach(visitDetail);
    }
    if (term.kind === "quote") term.readings.forEach(visit);
    if ("details" in term && term.details) term.details.forEach(visitDetail);
  };
  const visitDetail = (detail: Detail): void => {
    detail.content?.forEach(visit);
    visitTerm(detail.hosted);
    detail.details?.forEach(visitDetail);
  };
  const visitFrame = (frame: Frame): void => {
    frame.content?.forEach(visit);
    visitTerm(frame.hosted);
    frame.inner?.forEach(visitFrame);
  };
  const visit = (reading: Reading): void => {
    if (seen.has(reading)) return;
    seen.add(reading);
    out.push(reading);
    reading.frames.forEach(visitFrame);
    const claim = reading.claim;
    [claim.verb, ...Object.values(claim.roles), ...claim.predicate, claim.clauses].forEach(visitTerm);
    claim.details.forEach(visitDetail);
  };
  readings.forEach(visit);
  return out;
}
