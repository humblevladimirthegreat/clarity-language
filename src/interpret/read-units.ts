/**
 * The reader's units (read.ts): what each unit of a clause (an `/h/` or `/th/` word, a hook, an island) adds to its
 * reading, and whose view a holder word gives.
 */
import { invariant, assertNever } from "../assert.js";
import { CLOSED } from "../closed-roots.js";
import { hostKey } from "../forms/word-codes.js";
import { senseKey } from "../forms/word-reads.js";
import { ROLE, ENDING, SERIES } from "../grammar/jobs.generated.js";
import { visitUnit, SKIP, clauseIslandGroup, verbsOf } from "../parse/ast-walk.js";
import { covaryingScales } from "../parse/construction-trace.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { isGenericPronoun, landmarkWords } from "../parse/resolve.js";
import { sharedHookJoin, hostlessAbilityVerb } from "../parse/scope.js";
import type { HUnit, Clause, ClauseCoord, LexWord, Unit, Pos, NpLevel, NpCoord, AdjectivePackage } from "../parse/types.js";
import { classOf, overlayClassKey, rowOf } from "./classes.js";
import { isThenNot, denyThenNot, clauseListValues, clauseGroups } from "./read-clauses.js";
import { type Here, unread, constructionFor, wordValues, frameOf, detailOf, wordKey, placeFrame, unpick, takesParty, valuedLink, resumedRelation, termValues, holderHostValues, framedMember, memberFrame, thing, hostOnHead } from "./read-context.js";
import { noMeaning, readBy, readParts } from "./read-parts.js";
import { recastOf } from "./read-recast.js";
import { resumedHinge, resumedAbility, resumedTimeHinge } from "./read-resumed-frame.js";
import { modifier, asideDetail, buildHeadTerm, hostedTerm, pronoun, resumedSnapshot, discourseTo, headTerm, adjDetail, addDetails, npTerm, vpTerm, gTerm, spanTerm, pointsBack, readCovarying } from "./read-terms.js";
import { DATED_STANCE_KEYS, linkerLink, readIsland, readClause } from "./read.js";
import { throughAntecedent } from "./steps.js";
import type { Frame, Detail, Link, StanceList, Term, Reading } from "./types.js";

// ── Units ───────────────────────────────────────────────────────────────────

const STANCE_JOINS = "verb-and-stance-joins.md#stance-joins";

/** A hook among a clause's units. */
type HookUnit = Extract<Unit, { kind: "hook" }>;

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
 * The details a `/w/` word before a frame word leaves (read-terms.ts `modifier`). A degree word grades the word right
 * after it (very-and-slightly.md#grading-a-quality), so it is a degree detail of that word's frame, whichever frame it
 * is; one that takes something back of the frame is kept the same way, and `hedgedFrames` (value.ts) finds it for a
 * caller that may not take the frame as said. A `w(…)` aside is an aside detail of the frame whose word it comes before,
 * as it is of an `/h/` word (spans.md#asides-th: "the next `/ɡ/`, `/h/`, or `/th/` word"). Any other detail no frame
 * holds is unread, not dropped.
 */
function frameDetails(frame: Frame, details: Detail[], here: Here): void {
  for (const d of details) {
    const aside = d.key === "unit:writingSpan" && d.kind === "aside";
    if (d.kind === "degree" || aside) frame.details = [...(frame.details ?? []), d];
    else unread(here, "unplaced", d.key, d.words[0]);
  }
}

/** A reader of the `/w/` words on a unit as details of `into`. */
const grading = (here: Here, into: Detail) => (words: LexWord[]): void => words.forEach((word) => modifier(word, here, into));

/** Reads the `/w/` words on a frame's word: a frame they leave goes inside the frame, a detail where {@link frameDetails} puts it. */
function gradeFrame(frame: Frame, key: string, words: LexWord[], here: Here): void {
  for (const word of words) {
    const holder: Detail = detailOf(key, frame.words[0]!, "frame", here.ctx.options.tables);
    modifier(word, here, holder);
    unpick(holder, [frame]);
    frame.inner = [...(frame.inner ?? []), ...(holder.frames ?? [])];
    frameDetails(frame, holder.details ?? [], here);
  }
}

/**
 * Reads the `/w/` words on a hook that is a link, one that opens a sentence or points back: "a hook takes one the same
 * way a `/ɡ/` or `/h/` word does" (in-clause-hooks.md#hook-w), so they are the link's details and frames. No page says what
 * the graded hook claims, so no row of the solver takes them (`linkGrades`, translate-steps.ts).
 */
export function gradeLink(hook: Link, words: LexWord[], here: Here): void {
  const [word] = hook.words;
  if (!word || !words.length) return;
  const holder: Detail = detailOf(hook.key, word, "hook", here.ctx.options.tables);
  grading(here, holder)(words);
  if (holder.details?.length) hook.details = holder.details;
  if (holder.frames?.length) hook.frames = holder.frames;
}

/**
 * A sentence's act frame: its act word's `edge:force`, or a bare question's `reading:bareQuestion` (a turn with no body,
 * `yel.`; src/parse/scope.ts), which carries the question's type and point-back vowel as an act word does.
 */
export function isActFrame(f: Frame): boolean {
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
  const list: StanceList = { kind: "stanceList", key, construction: constructionFor(key, word), anchor: STANCE_JOINS, join: word, values: wordValues(word), members };
  readParts(unit, {
    word: readBy("the list's join"),
    closes: (closed) => {
      for (const at of closed) {
        const member = lists.find((l) => l.join.at === at) ?? frameAt(here.reading.frames, at);
        if (member) members.push(member);
        else unread(here, "unplaced", key, word);
      }
      if (classOf(key)?.cls.startsWith("frame:")) list.inner = [frameOf(key, word, here)];
    },
    modifiers: (words) => {
      const holder: Detail = detailOf(key, word, "frame", here.ctx.options.tables);
      grading(here, holder)(words);
      if (holder.frames?.length) list.inner = [...(list.inner ?? []), ...holder.frames];
      if (holder.details?.length) list.details = holder.details;
    },
    hosted: noMeaning(here),
  });
  lists.push(list);
}

function readH(unit: HUnit, here: Here, clause: Clause): void {
  const word = unit.word;
  // A standalone `/th/` join reads under the key the scope stage filed it by: a stance frame, or none when it is an
  // asked `-r` blank (verb-and-stance-joins.md#standalone-stance-joins).
  const standalone = word.family.kind === "joinMarker" ? here.reading.frames.find((f) => f.words[0] === word && f.key.endsWith(":standalone")) : undefined;
  const relation = reachedRelation(word, here);
  const key = standalone?.key ?? relation?.key ?? wordKey(word, unit.closes);
  const aside = asideDetail(word, here);
  // The parts that say which word it is, the same for each place an `/h/` or `/th/` word stands in.
  const named = { word: readBy("the detail, frame or link of the word itself"), closes: readBy("wordKey") };
  if (aside) {
    // A `th(…)` or `h(…)` aside comments on the sentence or the action: a detail of the claim, no frame (spans.md#asides-th).
    readParts(unit, { ...named, modifiers: grading(here, aside), hosted: noMeaning(here) });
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
    readParts(unit, { ...named, modifiers: noMeaning(here), hosted: noMeaning(here) });
    return;
  }
  // An asked `har` (`yel har zahelan vowurol.`) is the *when?* blank: a blank in the occasion place, where an `/h/`
  // adverb such as `hanurul` sits, and no restrictor frame (fill-ask-jobs.md#when). One with occasions before it keeps
  // the frame the scope stage filed (scope.ts `clauseFrames`).
  const filed = here.ctx.scopes.get(clause)?.frames.some((f) => f.word === word);
  if (word.pos === ROLE.adverb && word.reading === "restrictor" && here.ctx.blanks.has(word) && !filed) {
    const blank = buildHeadTerm(word, here, clause);
    const adverb: Detail = { ...detailOf("unit:adverb", word, "adverb", here.ctx.options.tables), hosted: blank };
    readParts(unit, {
      ...named,
      modifiers: grading(here, adverb),
      // *On which day?*: the time after `har` is the kind of time asked for (restrictors.md#time-after-restrictor).
      hosted: (slot) => {
        const period = hostedTerm(slot, here, clause);
        if (blank.kind === "blank" && period && namesTime(period)) blank.details = [...(blank.details ?? []), { ...detailOf(key, word, "bound", here.ctx.options.tables), hosted: period }];
        else noMeaning(here)(slot);
      },
    });
    here.reading.claim.details.push(adverb);
    return;
  }
  const restrictor = occasionOf(word, here, clause);
  if (restrictor) {
    // An occasion is an `/h/` word on its restrictor's list (restrictors.md#only-when-never-hal): a detail of the claim the
    // restrictor points at. A frame word or an as-of word is never on the list (scope.ts `restrictorOccasions`).
    const detail = detailOf("unit:adverb", word, "adverb", here.ctx.options.tables);
    readParts(unit, {
      ...named,
      modifiers: grading(here, detail),
      hosted: (slot) => (detail.hosted = hostedTerm(slot, here, clause)),
    });
    here.reading.claim.details.push(detail);
    restrictor.occasions!.push(detail);
    return;
  }
  const row = classOf(key);
  if (!row) {
    here.reading.frames.push(frameOf(key, word, here));
    readParts(unit, { ...named, modifiers: noMeaning(here), hosted: noMeaning(here) });
    return;
  }
  if (row.cls.startsWith("frame:")) {
    const frame = placeFrame(key, word, here);
    // A `/th/` resume of a hinge (`thoher`) is that hinge again, with its condition.
    resumedHinge(frame, word, here);
    resumedAbility(word, here);
    // A holder seam word's `bl-` word is its host channel's source, not the holder (holder.md#naming-a-holder: "The
    // seam word keeps its `/b/` source like any channel"); the holder is named by the word's own ending.
    const seamHost = frame.family === "holder" ? here.reading.frames.find((f) => f.words[0] === word && f.holderHost) : undefined;
    // A restrictor whose hook points back (`hurxal`, hooked-joins.md#hooked-joins-time) hosts the landmark pronoun of the
    // latest time landmark, which the resolve stage bound, as a hooked join on a noun hosts it (read-terms.ts `boundOf`).
    if (!unit.hosted && word.reading === "restrictor" && here.ctx.anaphors.get(word)?.kind === "landmark") frame.hosted = pronoun(word, here);
    readParts(unit, {
      ...named,
      modifiers: (words) => gradeFrame(frame, key, words, here),
      hosted: (slot) => {
        const hosted = hostedTerm(slot, here, clause, frame);
        if (seamHost) seamHost.hosted = hosted;
        else if (takesParty(frame)) frame.party = hosted;
        else frame.hosted = hosted;
      },
    });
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
    readParts(unit, { ...named, modifiers: noMeaning(here), hosted: noMeaning(here) });
    return;
  }
  const kind = row.cls.startsWith("detail:") ? row.cls.slice(7) : word.reading === "number" ? (word.pos === ROLE.nextDescriber ? "degree" : "adverb") : "adverb";
  // A resume of a time hinge (`habar`) is that hinge again, with its time; with a `bl-` word of its own it is read as one.
  const again = unit.hosted ? undefined : resumedTimeHinge(word, here);
  if (again) {
    readParts(unit, { ...named, modifiers: grading(here, again), hosted: noMeaning(here) });
    here.reading.claim.details.push(again);
    return;
  }
  const detail = detailOf(key, word, kind, here.ctx.options.tables);
  if (relation) {
    detail.values["gloss"] = relation.gloss;
    delete detail.values["root"];
  }
  resumedRelation(word, here, detail.values);
  readParts(unit, {
    ...named,
    modifiers: grading(here, detail),
    hosted: (slot) => (detail.hosted = hostedTerm(slot, here, clause, undefined, key)),
  });
  const { hosted } = detail;
  if (!hosted) {
    // A `/h/` resume (`hazuror`, *on that day*) names the earlier thing it resumes (resume-sense.md#resuming-in-a-different-role):
    // its pronoun, with the resolver's antecedent, is the detail's hosted term.
    if (key === "unit:adverb" && word.family.kind === "content" && here.ctx.anaphors.has(word)) detail.hosted = pronoun(word, here);
    // An as-of resume (`henar`, `thenar`) hosts the snapshot it takes.
    else resumedSnapshot(word, here, detail);
  }
  if (kind === "time" && word.pos === ROLE.adverb && hosted) here.ctx.timeHinges.set(word, detail);
  here.reading.claim.details.push(detail);
}

/**
 * Whether a term after a restrictor names a time to count over: "Any noun for a time or an event works"
 * (restrictors.md#time-after-restrictor), a resume of one too. A name or a person is no time (`yel har blazozon …`).
 */
function namesTime(term: Term): boolean {
  const end = throughAntecedent(term);
  return end.kind === "list" || (end.kind === "thing" && !end.named);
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
  return { kind: "thing", head: word, root: family.rightRoots.join("x"), named, values: termValues(word), details: [] };
}

const DATED_CHANNEL = "dated-channel.md#counting-from-now";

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
function leftDetails(unit: HookUnit, here: Here, clause: Clause): Detail[] | undefined {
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

/**
 * The frame of the stance word a contrary-to zone holds (contrary-to.md#contrary-to-stance), with its hosted word: the
 * holder's, on a holder seam word, whose plan or view the event goes against (contrary-to.md#contrary-to-holder).
 */
function zoneStance(unit: HUnit, here: Here, clause: Clause): Frame {
  const { word } = unit;
  const seam = word.family.kind === "x" && word.family.xFamily === "holder";
  const outer = seam ? holderFrame(word, here) : frameOf(wordKey(word, unit.closes), word, here);
  // The stance's own frame: the stance word's, or the channel a holder seam word sits on (the holder's, where no table names that channel).
  const stance = (seam && outer.inner?.find((f) => f.holderHost)) || outer;
  // Hope (`theguyom`, contrary-to.md#contrary-to-stance) is a stance word on an ordinary root: it keeps its root, as `fromScope` writes one.
  if (!seam && stance.key === "slot:stance" && word.family.kind === "content") stance.values["root"] = word.family.roots.join("");
  readParts(unit, {
    word: readBy("the frame itself"),
    closes: readBy("wordKey"),
    modifiers: noMeaning(here),
    // Every hosted word of the stance reads as it does in the unit list (`readH`'s frame branch): a grounds channel's
    // `blarl` opens its sentence (contrary-to.md#channel-zone), a say word's `bl-` word is who says it, and a channel's
    // source, offset or date stays its hosted term, the date also dating the event (dated-channel.md#counting-from-now).
    hosted: (slot) => (stance.hosted = hostedTerm(slot, here, clause, stance)),
  });
  sayParty(stance, word);
  channelDate(stance, here);
  return outer;
}

function readHook(unit: HookUnit, here: Here, clause: Clause): void {
  const word = unit.word;
  const none = noMeaning(here);
  // The parts that say which hook it is, the same for each job; `own` are the parts of one job, which the others lack.
  const named = { kind: readBy("readUnit"), word: readBy("the job's own link, frame or detail"), job: readBy("the switch below"), opening: readBy("enforce-structure.ts") };
  const own = { onLeft: none, zone: none, heldIntention: none, fromTo: none };
  switch (unit.job) {
    case "discourse":
    case "resume": {
      const tables = here.ctx.options.tables;
      const hook = unit.job === "discourse" ? valuedLink("discourse", "hookJob:discourse", [word], tables, discourseTo(word, here)) : valuedLink("hookResume", "hookJob:resume", [word], tables);
      here.reading.links.push(hook);
      readParts(unit, { ...named, ...own, modifiers: (words) => gradeLink(hook, words, here) });
      return;
    }
    case "zone": {
      const frame = placeFrame("hookJob:zone", word, here);
      const hold = (inner: Frame): void => void (frame.inner = [...(frame.inner ?? []), inner]);
      readParts(unit, {
        ...named,
        ...own,
        zone: (stance) => hold(zoneStance(stance, here, clause)),
        heldIntention: (intention) => hold(frameOf(wordKey(intention), intention, here)),
        modifiers: (words) => gradeFrame(frame, "hookJob:zone", words, here),
      });
      return;
    }
    // The parser refuses a stray hook (hook-jobs.ts).
    case "stray":
      return;
    case undefined:
      unread(here, "unplaced", "unit:hook", word);
      readParts(unit, { ...named, ...own, modifiers: none });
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
      readParts(unit, {
        ...named,
        ...own,
        onLeft: () => (detail.values["onLeft"] = "true"),
        fromTo: () => (detail.values["fromTo"] = "true"),
        modifiers: grading(here, detail),
      });
      const titled = word.ending === ENDING.named ? titleLeft(unit, clause) : undefined;
      if (titled) detail.values["titleLeft"] = titled;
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
function sharedHookList(unit: HookUnit, here: Here, clause: Clause): Extract<Term, { kind: "list" }> | undefined {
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
 * The hosted relation a `/h/` word with a label reach says (label-seams.md#reach-vowels): `hewethum` is `hewem` *like*,
 * held as far as its vowel reaches, so it reads by the relation's own key and gloss, and the reach stays in its values.
 * A word whose ending lists no relation (`hewethur`, `hewethun`) is none.
 */
function reachedRelation(word: LexWord, here: Here): { key: string; gloss: string } | undefined {
  const { family, pos, ending } = word;
  const tables = here.ctx.options.tables;
  if (!tables || pos !== ROLE.adverb || !ending || family.kind !== "x" || family.xFamily !== "scope" || family.leftRoots.length !== 1) return undefined;
  const overlay = tables.overlays.get(senseKey(pos, family.leftRoots[0]!, ending, tables.inventory));
  const key = overlay && overlayClassKey(overlay);
  return key && H_RELATION_KEYS.has(key) ? { key, gloss: overlay.gloss } : undefined;
}

/**
 * A hosted relation on `/h/` with no `bl-` word, in a clause whose subject is a joined list (relations.md#likeness):
 * "When the subject is a joined list or a plural and no `bl-` word follows, the model is the other members: each one resembles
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
  const none = noMeaning(here);
  const named = { kind: readBy("the test above"), word: readBy("the range or its end"), job: readBy("the test above"), opening: readBy("enforce-structure.ts") };
  readParts(hook, { ...named, modifiers: grading(here, range), onLeft: none, zone: none, heldIntention: none, fromTo: none });
  range.hosted = headTerm(end.adj.word, here, clause);
  // The second end is a number alone: a word after it is a unit of its own, and no page gives it a `bl-` word (ranges.md#number-ranges).
  readParts(end.adj, { word: named.word, hosted: none, modifiers: none, asOf: none, likeness: none });
  number.details = [...(number.details ?? []), range];
  return true;
}

/** The landmark a hook right before the counted noun hosts: `al burahal g_3 oel g_5` (ranges.md#number-ranges). */
function landmark(unit: Unit | undefined, here: Here): Term | undefined {
  if (unit?.kind !== "hook") return undefined;
  return here.reading.claim.details.find((d) => d.words[0] === unit.word)?.hosted;
}

export function readUnits(units: Unit[], here: Here, clause: Clause): void {
  for (let i = 0; i < units.length; i++) {
    if (countedRange(units, i, here, clause)) i++;
    else readUnit(units[i]!, here, clause);
  }
  eachOtherRelations(here.reading);
}

/** The unit right after a hook, read as what the hook's detail hosts; false for a unit no hook hosts. */
function readHookHost(unit: Unit, hook: Detail, here: Here, clause: Clause): boolean {
  const kind = readBy("the tests below");
  if (unit.kind === "np") {
    readParts(unit, {
      kind,
      coord: (coord) => {
        const hosted = npTerm(coord, here, clause);
        hook.hosted = hosted;
        // The landmark's head words, as the resolve stage notes them: a point-back hook that resumes one resumes this detail.
        if (hook.key === "hookJob:extraNoun") for (const head of landmarkWords(coord)) here.ctx.hookHosts.set(head, hook);
        // The role of the phrase the hook hosts: a range's two ends share one (ranges.md#ranges).
        hook.values["part"] = coord.level;
        sameRoleMember(hook);
        // An unknown word's frame only marks the word, so the landmark binds over the clause as with no word on the hook.
        const under = hook.frames?.filter((f) => f.words.length > 0 && f.family !== "unknown").at(-1);
        if (under) framedMember(coord, hosted, under, here);
        else memberFrame(coord, hosted, here, true);
      },
    });
    return true;
  }
  if (unit.kind === "vp") {
    readParts(unit, { kind, coord: (coord) => (hook.hosted = vpTerm(coord, here, clause)) });
    hook.values["part"] = ROLE.verb;
    sameRoleMember(hook);
    return true;
  }
  // A same-role hook between two `/ɡ/` words hosts the second (hooks.md#rather: `zazozon gadamul ol guzemel`).
  if (hook.key === "hookJob:clause" && unit.kind === "predicate") {
    readParts(unit, {
      kind,
      adj: (adj) => {
        hook.hosted = thing(adj.word);
        addDetails(hook.hosted, [adjDetail(adj, here, clause)]);
      },
    });
    hook.values["part"] = ROLE.adjective;
    return true;
  }
  return false;
}

export function readUnit(unit: Unit, here: Here, clause: Clause): void {
  const hook = here.pendingHook;
  here.pendingHook = undefined;
  if (hook && readHookHost(unit, hook, here, clause)) return;
  const kind = readBy("the switch below");
  const { claim, links } = here.reading;
  switch (unit.kind) {
    case "np":
      return readParts(unit, {
        kind,
        coord: (coord) => {
          const term = npTerm(coord, here, clause);
          memberFrame(coord, term, here);
          hostOnHead(term, firstWord(coord), here);
          setRole(coord.level, term, here, firstWord(coord));
        },
      });
    case "vp":
      return readParts(unit, {
        kind,
        coord: (coord) => {
          // `oda` on `/v/` alone is the hostless ability over the clause, as `hodaxol` is: its frame, and no verb
          // (can-and-cant.md#ability-fallback; scope.ts `hostlessAbilityVerb`).
          const ability = hostlessAbilityVerb(coord);
          if (ability) {
            placeFrame(wordKey(ability), ability, here);
            resumedAbility(ability, here);
          } else if (claim.verb) unread(here, "unplaced", "unit:vp", verbsOf(coord)[0]);
          else recastOf((claim.verb = sharedOccasions(vpTerm(coord, here, clause), here, clause)), here);
        },
      });
    case "predicate":
      return readParts(unit, {
        kind,
        adj: (adj) => {
          const term = thing(adj.word);
          if (term.kind === "thing") resumedRelation(adj.word, here, term.values);
          recastOf(term, here);
          addDetails(term, [adjDetail(adj, here, clause)]);
          claim.predicate.push(term);
        },
      });
    case "adjectiveCoord":
      return readParts(unit, { kind, coord: (coord) => claim.predicate.push(gTerm(coord, here, clause)) });
    case ROLE.adverb:
      return readParts(unit, { kind, unit: (word) => readH(word, here, clause) });
    case "linker":
      return readParts(unit, { kind, word: (word) => links.push(linkerLink(word, here)) });
    case "hook":
      return readHook(unit, here, clause);
    case "writingSpan":
      return readParts(unit, { kind, word: (word) => spanTerm(word, here) });
    case "island":
      return readParts(unit, {
        kind,
        island: (island) =>
          claim.details.push({
            kind: "island",
            construction: "unit:island",
            key: "unit:island",
            anchor: rowOf("unit:island").anchor,
            words: [],
            values: {},
            content: [readIsland(island, here)],
          }),
      });
    case "clauseCoord":
      return readParts(unit, { kind, coord: (coord) => readClauseCoord(coord, here) });
    default:
      return assertNever(unit, "unit kind");
  }
}

/** A clause join: each member's reading, in the clause list of the reading around them. */
function readClauseCoord(coord: ClauseCoord, here: Here): void {
  const members: Clause[] = [];
  const parts: { join: LexWord; clause?: Clause }[] = [];
  readParts(coord, {
    first: (first) => members.push(first),
    links: (links) => {
      for (const link of links) {
        const part = { join: link.join } as (typeof parts)[number];
        readParts(link, { join: (join) => (part.join = join), clause: (clause) => void members.push((part.clause = clause)) });
        parts.push(part);
      }
    },
  });
  const readings = members.map((member, i) => readClause(member, here.utterance, here.body, `${here.reading.id}/m${i}`, here.ctx));
  const join = parts.at(-1)?.join;
  // A clause that is an island of clauses (`A xol { B xel C }`) is that group, a list term, as a left group is
  // (scope-islands.md#clause-groups): its reading holds only the island.
  const terms: Term[] = readings.map((reading, i) => (clauseIslandGroup(members[i]!) ? islandGroupTerm(reading) : { kind: "clause", reading }));
  // A later clause's hook that points back links to the clause before it in the list (discourse-hooks.md#discourse-placements).
  readings.forEach((r, i) => {
    if (i > 0) for (const l of r.links) if (l.key === "hookJob:discourse" && pointsBack(l.words[0])) l.to = readings[i - 1]!.id;
  });
  // `xun` denies the clause after it (clause-sequence.md#clause-sequence).
  for (const part of parts) if (part.clause && isThenNot(part.join)) denyThenNot(readings[members.indexOf(part.clause)]!, part.join, here);
  // A standalone join (no first clause) is one part with the join and its members.
  if (!coord.first) {
    here.reading.claim.clauses = { kind: "list", ...(join ? { join } : {}), members: terms, shared: [], values: join ? clauseListValues(join) : {}, parts: [{ members: terms, ...(join ? { join } : {}) }] };
    return;
  }
  here.reading.claim.clauses = clauseGroups(terms[0]!, parts.map((part, i) => ({ join: part.join, member: part.clause ? terms[i + 1] : undefined })));
  // *The more …, the more …*: each clause's digitless number is its scale (comparative-arity.md#covarying).
  const scales = covaryingScales(coord);
  if (scales && join) readCovarying(readings, scales, join, here);
}

/** The clause list a clause-group island's reading holds: the reading of its island's clause join. */
function islandGroupTerm(reading: Reading): Term {
  const [detail, ...rest] = reading.claim.details;
  const group = detail?.kind === "island" && rest.length === 0 ? detail.content?.[0]?.claim.clauses : undefined;
  invariant(group, `a clause-group island reads as one island with a clause list (${reading.id})`);
  return group;
}
