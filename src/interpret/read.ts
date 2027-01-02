/**
 * The reader (docs/meta/interpreter.md#reader-rules): a parse → one reading per clause.
 *
 * It copies the tree and the resolve stage's records. It never re-derives a reading, binds a pronoun, defaults a
 * missing field, or orders two frames itself: the order of whole-clause frames is copied from
 * `ParseResult.resolve.scope` (src/parse/scope.ts). A construction with no row in {@link CLASSES} becomes an `unknown`
 * frame and an `unread` entry.
 */
import { pronounRoot } from "../parse/pronoun-parts.js";
import { type ClassifyTables } from "../parse/classify.js";
import { parseWithTables } from "../parse/parse-core.js";
import { crosses, type NestedKind } from "../parse/boundaries.js";
import { endsAt, eventSentenceReads, perSpeaker, reachesQuote, type SlotId } from "../parse/discourse-slots.js";
import { titledPhrases } from "../parse/scope.js";
import { visitClause } from "../parse/ast-walk.js";
import { carriedFrames } from "../parse/carry.js";
import { linkerEnglish } from "../parse/linkers.js";
import { defaultFormInventory, type FormInventory } from "../forms/inventory.js";
import { senseLabel } from "../parse/morph-gloss-labels.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { AdjectivePackage, BodyCarry, CarryKind, Clause, LeftEdge, LexWord, OdoDependent, ParseResult, Series, TurnWordMods, Unit } from "../parse/types.js";
import { reportMisplaced } from "./coverage.js";
import { rowOf } from "./classes.js";
import { readBy, readParts } from "./read-parts.js";
import { rebuildReplies } from "./read-reply.js";
import { replyReader } from "./reply-clause.js";
import { carriedOf } from "./reply-record.js";
import { overTermDenials } from "./read-joins.js";
import { alwaysNotAsNever } from "./read-never.js";
import { pointPastReplaced, recastEvents } from "./read-recast.js";
import { toldSubjects } from "./read-told.js";
import { copyScope, detailOf, link, nestedKinds, firstResumed, recordResumed, restSentence, termValues, thing, valuedLink, wordKey, wordValues, type Ctx, type Here, type ReadOptions } from "./read-context.js";
import { throughAntecedent } from "./steps.js";
import { personTopic } from "./read-topic-person.js";
import { placeTones } from "./tones.js";
import type { Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";
import { denyThenNot, isDenyingLinker } from "./read-clauses.js";
import { modifier, discourseTo, adjDetail, prevTo, shareEvents, topicDetails } from "./read-terms.js";
import { gradeLink, readUnits, isActFrame } from "./read-units.js";
/** The inventory job lookups the realizer goes back from a job with (src/interpret/inventory-jobs.ts). */
export { hookJobGloss, joinRelationGloss } from "./inventory-jobs.js";

// ── Readings ────────────────────────────────────────────────────────────────

/**
 * The frame keys outside the channels whose hosted date dates the event (design-decisions D-10): PLAN, the one stance
 * outside the channels that takes an offset, and MAY and NOTIONAL, whose act is still placed in time. The
 * realizer writes the date on them by the same list (grounds-offset.ts).
 */
export const DATED_STANCE_KEYS: ReadonlySet<string> = new Set(["overlay:plan:stance", "overlay:may:stance", "overlay:notional:stance"]);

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
  readParts(clause, {
    units: (units) => {
      for (const coord of titledPhrases(units)) here.ctx.titled.add(coord);
      readUnits(units, here, clause);
      alwaysNotAsNever(here, clauseFrames);
      overTermDenials(reading, clauseFrames);
    },
    dependent: readBy("readDependent, from its stand-in's word"),
    predicateAdj: readBy("itemTerm (read-terms.ts)"),
  });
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
export function linkerLink(word: LexWord, here: Here): Link {
  personTopic(word, here);
  const out = valuedLink("linker", "unit:linker", [word], here.ctx.options.tables, prevTo(here));
  // A topic word's adjectives stay on its link too, so a sentence that never names the topic still says them.
  const details = topicDetails(word, here);
  if (details.length) {
    out.details = details;
    out.topic = here.ctx.terms.get(word)!;
  }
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
    if (!t || seen.has(t) || t.kind === "clause") return;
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

/** A dependent no stand-in names in a role: an `/h/` stand-in or `Odo` slot; kept as a detail with its reading. */
function unnamedDependent(dependent: OdoDependent, clause: Clause, here: Here): void {
  const { claim, links } = here.reading;
  const detail: Detail = {
    kind: "dependent",
    construction: "slot:dependent",
    key: "slot:dependent",
    anchor: rowOf("slot:dependent").anchor,
    words: [],
    values: {},
  };
  readParts(dependent, {
    clause: () => {
      const reading = readDependent(clause, here)!;
      detail.content = [reading];
      links.push(valuedLink("standIn", "slot:dependent", [dependent.orodo], here.ctx.options.tables, { to: reading.id }));
    },
    orodo: (orodo) => {
      detail.words = [orodo];
      // A verb stand-in (`vaorn`, stand-in-roles.md#speech-act-verbs) is the verb, or the verb a hook hosts (`ul varn`),
      // and the next clause is its content: the dependent nests on that verb's term, one place for the word.
      const verb = [claim.verb, ...claim.details.map((d) => d.hosted)].map((t) => verbHeaded(t, orodo)).find((t) => t);
      if (verb) verb.details.push(detail);
      else claim.details.push(detail);
    },
  });
}

export function readClause(clause: Clause, utterance: number, body: number, id: ReadingId, ctx: Ctx): Reading {
  const reading = emptyReading(id, utterance, body, clause, ctx);
  const clauseFrames = copyScope(reading, ctx.scopes.get(clause), ctx);
  const here: Here = { ctx, reading, utterance, body };
  readParts(clause, {
    units: (units) => {
      for (const coord of titledPhrases(units)) ctx.titled.add(coord);
      readUnits(units, here, clause);
      alwaysNotAsNever(here, clauseFrames);
      overTermDenials(reading, clauseFrames);
      earlierMembers(reading, ctx);
      stackedHinge(reading);
      groundsBinders(reading);
    },
    // A dependent a stand-in names in a role was read there.
    dependent: (dependent) => (ctx.dependents.has(dependent.clause) ? undefined : unnamedDependent(dependent, clause, here)),
    predicateAdj: readBy("itemTerm (read-terms.ts)"),
  });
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

/** The thing term headed by `word` in a verb, alone or joined with others. */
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
      const details: Detail[] = [];
      const describe = (adjs: AdjectivePackage[]): void => void details.push(...adjs.map((adj) => adjDetail(adj, here, clause)));
      readParts(mod, { w: (words) => words.forEach((w) => modifier(w, here, box)), glAdjs: describe, adjs: describe });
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

/** The links of a turn's edge: its polar words, and one per opening hook, in text order (each covers the next, discourse-hooks.md#discourse-placements). */
function edgeLinks(left: LeftEdge, here: Here): void {
  const { tables } = here.ctx.options;
  const { links } = here.reading;
  const details = readBy("edgeDetails, on the word's frame");
  const act = readBy("the scope stage, as the act's frame");
  const hooks: Link[] = [];
  const open = (hook: LexWord): void => void hooks.push(valuedLink("discourse", "edge:hook", [hook], tables, discourseTo(hook, here)));
  readParts(left, {
    vocatives: details,
    vocativeAdjs: details,
    interjections: details,
    interjectionMods: details,
    leadForce: act,
    force: act,
    impliedForce: act,
    polars: (words) => words.forEach((word) => links.push(valuedLink("polar", "edge:polar", [word], tables, prevTo(here)))),
    hook: open,
    moreHooks: (more) => more.forEach(open),
    // One list for all the opening hooks: each word grades the first hook after it (`wur al wamezem er …`).
    hookModifiers: (words) => {
      const graded = (word: LexWord): Link | undefined => hooks.find((hook) => (hook.words[0]!.at ?? 0) > (word.at ?? 0));
      for (const hook of hooks) gradeLink(hook, words.filter((word) => graded(word) === hook), here);
    },
  });
  links.push(...hooks);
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
    topicDetails: new Map(),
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
    relations: new Map(),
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
      edgeDetails(utterance.left, here, reading.source.clause);
      if (asSaid) edgeDetails(utterance.left, asSaid, said.source.clause);
      if (bi === 0) edgeLinks(utterance.left, here);
      const opens: LexWord[] = [];
      // A join right after a linker or a topic word opens the sentence as one on its own does, so it links back too.
      const opening = (word: LexWord): void => {
        opens.push(word);
        reading.links.push(linkerLink(word, here));
      };
      if (body) {
        readParts(body, {
          clause: readBy("readClause, above"),
          wReply: (words) => readWReply(words, asSaid ?? here),
          linker: opening,
          joinAfterLinker: opening,
          topicAdjs: readBy("topicDetails, for the topic word's link and its pronoun"),
          topicMarker: (word) => reading.links.push(topicLink(word)),
          fragment: readBy("the resolve stage, which says what a citation answers or greets"),
          punct: readBy("the replies, which only an ended sentence is"),
        });
      }
      // A linker after a rest keeps the act of the sentence before (sentence-linkers.md#past-a-period): the force frame
      // this later sentence holds is that act's, said once, so it carries `values.carried` = `linker`.
      if (bi > 0 && body?.linker) for (const f of new Set([...reading.frames, ...said.frames])) if (f.key === "edge:force") f.values["carried"] = "linker";
      // A sentence-initial `xun`, `xul` or `xum` denies its clause as `vul` does (sentence-linkers.md#sentence-linkers).
      const denies = opens.find(isDenyingLinker);
      if (denies) denyThenNot(reading, denies, here, true);
      if (asSaid && denies) denyThenNot(said, denies, asSaid, true);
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
  pointPastReplaced(allReadings(out));
  recastEvents(allReadings(out));
  toldSubjects(allReadings(out));
  coAgents(allReadings(out));
  reportMisplaced(result, out);
  return out;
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
    // An aside right before the frame's word is its detail (read-units.ts `frameDetails`).
    frame.details?.forEach(visitDetail);
  };
  const visit = (reading: Reading): void => {
    if (seen.has(reading)) return;
    seen.add(reading);
    out.push(reading);
    reading.frames.forEach(visitFrame);
    const claim = reading.claim;
    [claim.verb, ...Object.values(claim.roles), ...claim.predicate, claim.clauses].forEach(visitTerm);
    claim.details.forEach(visitDetail);
    // What stands on a hook that is a link is the link's detail.
    for (const link of reading.links) link.details?.forEach(visitDetail);
  };
  readings.forEach(visit);
  return out;
}
