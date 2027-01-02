/** Term readers: the terms a role phrase, pronoun, span, list, `/ɡ/` or verb phrase builds, with their details and links (docs/meta/interpreter.md#reader-rules). */

import { invariant } from "../assert.js";
import type { IToken } from "chevrotain";
import { withLexiconClosedRoots } from "../closed-roots.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { isSoftWe, type ClassifyTables } from "../parse/classify.js";
import { predicateAdjs, isIslandItem, itemVerbs, isKindReference, isNoKindFence } from "../parse/ast-walk.js";
import { tryParseWithTables } from "../parse/parse-core.js";
import { scanChunks, spanInside } from "../forms/span-scan.js";
import { isLexWordPayload, type TokenPayload } from "../parse/tokens.js";
import { tokenizeUtterance } from "../forms/tokenize.js";
import { isParseRejection } from "../parse/try-parse.js";
import { isTopicPronoun, isGenericPronoun } from "../parse/resolve.js";
import { hostedShared, hostedSharedJoin, isHostedNoKind } from "../parse/scope.js";
import { gradesRestrictor } from "../parse/mark-context.js";
import type { AnaphorBind, LexWord, Clause, Hosted, BoundJoin, BoundMember, AdjectivePackage, NpPackage, AdjectiveCoord, Unit, HUnit, CoordShared, SharedRecord, NpCoord, VpCoord, VpItem } from "../parse/types.js";
import { classOf, rowOf } from "./classes.js";
import { recastShared } from "./read-recast.js";
import { type Here, link, valuedLink, thing, termValues, builtValues, stemOf, unread, frameOf, detailOf, wordDetailOf, wordValues, previousSentence, wordKey, restSentence, unpick, takesParty, unpickStandIn, unpickOn, holderHostValues, resumedRelation, resumedDegree } from "./read-context.js";
import { listFrames, noKindBinder, joinModifiers } from "./read-joins.js";
import { noMeaning, readBy, readParts } from "./read-parts.js";
import { keepRelation, relationAgain } from "./read-resumed-frame.js";
import { readParse, readDependent, readIsland } from "./read.js";
import { holderFrame, holderParty, readUnit } from "./read-units.js";
import type { Term, Reading, ReadingId, Detail, Link, Frame, FragmentPart } from "./types.js";
import { CLAIM_ROLES, isClaimRole } from "./claim-roles.js";
import { contentKind, throughAntecedent } from "./steps.js";
import { detailNumber } from "./value.js";
import { isUnitWord } from "../parse/stock-units.js";
import { kinNumber } from "../parse/kin-number.js";
import { isGenitiveHookWord, itemHookJob } from "../parse/hook-jobs.js";
import { personTopicTerm, topicNoun } from "./read-topic-person.js";
import type { ClosedDiscourseHookJob } from "../grammar/sets.generated.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { vowelOfParts } from "../forms/vowel-parts.js";
import type { Pos } from "../parse/types.js";

/**
 * A pronoun term. Its antecedent is the word the resolver's bind names: the term already read from that word, whatever
 * its kind (a pronoun holds its own antecedent, so a chain goes on; a join word names its list), else a term of that
 * word. A `y` turn pointer's antecedent is the remark that turn made, a `clause` term holding that turn's reading
 * (role-parts.md#content-of-the-event: `dwuyer` *that remark*), found once every reading is read (`shareEvents`). Never
 * bound here (reader rule 6). The topic and the generic pronoun carry their `sort`, as the resolve stage tells them apart
 * (topic.md#topic-pronoun, pronouns.md#generic-pronoun).
 */
export function pronoun(word: LexWord, here: Here): Term {
  const bind = here.ctx.anaphors.get(word);
  if (bind) here.reading.links.push(link("anaphor", `anaphor:${bind.kind}`, [word], { bind }));
  if (bind?.kind === "topic" && bind.antecedent) topicDetails(bind.antecedent, here);
  const at = bind?.kind === "topic" ? topicNoun(bind.antecedent, here.ctx) : bind?.antecedent;
  const outer = here.ctx.options.outerTerm;
  // A person topic word's topic is the person it named when it was set (`personTopicTerm`, topic.md#topic).
  const person = at && bind?.kind === "topic" ? personTopicTerm(at, here.ctx) : undefined;
  const given = at && here.ctx.options.loggedNoun?.(at);
  const read = (to: LexWord): Term => (to === at ? given : undefined) ?? here.ctx.terms.get(to) ?? here.ctx.lists.get(to) ?? person ?? (outer ? outerAntecedent(outer(to), to) : thing(to));
  const bound = at ? read(at) : undefined;
  // The topic is one thing for every `zalen` about it, so its term is kept, but for the log's own, which no question may describe (`describeTopic`).
  if (at && !given && bound?.kind === "thing" && at.pos === ROLE.joiner) here.ctx.terms.set(at, bound);
  // A share names the participant's part in the event, "not the participant" (pronouns.md#share): the term the bind
  // names is whose part it is, never the share's antecedent. Its event is found once every reading is read (`shareEvents`).
  const share = (bind?.kind === "pointer" || bind?.kind === "tag") && word.ending === ENDING.abstract && bound ? { of: bound } : undefined;
  const antecedent = share ? undefined : isNewOne(word, bind) && bound ? newOne(bound, word) : bound;
  // A tag pair recalls two at once (tag-pronouns.md#tag-pairs), and keeps the term of each.
  const pair = bind?.kind === "tag" && word.ending !== ENDING.abstract ? bind.antecedents?.map(read) : undefined;
  const sort = isTopicPronoun(word) ? "topic" : isGenericPronoun(word) ? "generic" : undefined;
  // A bound pronoun's ending and pinned sense say which one it names (pronouns.md#a-new-one, resume-sense.md); a role
  // pointer's part and pointer vowel say which earlier part it names, and how far back (pronouns.md#role-pointers), and
  // its reach vowel in what capacity (role-parts.md#reach: `zwuzer` *the latest doer*, `zwozer` *in their practiced role*).
  // A pointer whose part no word fills names that part of the event its antecedent is, and a `g` pointer the state of
  // the participant it is (`names` `part`: pronouns.md#whoever-it-was, "points at whoever filled it, without saying
  // who"; role-parts.md#content-of-the-event, "`dwuher` is the event's own manner").
  const family = word.family;
  const pointerReach: Record<string, string> = family.kind === "x" && family.reachVowel ? { reach: family.reachVowel } : {};
  const pointer: Record<string, string> =
    bind?.kind === "pointer" && bind.part && bind.pointerVowel
      ? { part: bind.part, pointer: bind.pointerVowel, ...pointerReach, ...(bind.namesPart ? { names: "part" } : {}) }
      : {};
  // A pointer with `-x` over a part that held a joined list names the whole list as one group, with no associates
  // (plurality.md#associative: "the pointer with `-x` means the whole list, taken as one group"). So does a name's `-x`
  // bound to a list already named that holds the name, which keeps its own root (collectives.md#associate-set-resolution).
  const listGroup: Record<string, string> =
    (bind?.kind === "pointer" || bind?.kind === "group") && word.plural && antecedent?.kind === "list"
      ? { group: "list", ...(bind.kind === "group" && family.kind === "content" ? { root: family.roots.join("") } : {}) }
      : {};
  // A role compound on -r keeps its part and reach vowel, since they say which party of the event it names and in
  // what capacity (roles.md#role-compounds, role-parts.md#reach).
  const role: Record<string, string> =
    bind?.kind === "role" && family.kind === "x" && family.part && family.reachVowel ? { part: family.part, reach: family.reachVowel } : {};
  // A `-r` that reaches nothing earlier is the one you both already know (pronouns.md#resume-r): its root says which,
  // and a built word's whole stem, beside how it was built (hook-compounds.md#hook-prefixes: `zuoxuvuvur`); so does an
  // unbound role compound (`zwuzoguyor`, roles.md#role-compounds), the party of the event its stem names.
  const known: Record<string, string> = bound
    ? {}
    : family.kind === "content"
      ? { root: family.roots.join("") }
      : (bind?.kind === "content" || bind?.kind === "role") && builtValues(word)["built"]
        ? { root: stemOf(word) }
        : {};
  // A tag pronoun's vowels are the tags it names (tag-pronouns.md#naming-with-a-tag; two stacked, #tag-pairs).
  const tag: Record<string, string> = family.kind === "tag" ? { tag: vowelOfParts(family.vowels), ...(share && bind?.part ? { part: bind.part } : {}) } : {};
  // A resume of a degree word is that degree again, by its job (`resumedDegree`: `delazer` after `welazem`).
  const resumed = resumedDegree(word, here.ctx);
  const degree: Record<string, string> = resumed ? { degree: resumed } : {};
  // A stand-in, bound or not, keeps its vowel (`series`) and ending, which say what it stands in for (stand-in-vowels.md);
  // so does a hosted `-r` join (`thahum blar` / `bler` / `blor` / `blur`), whose vowel says which *something* it is
  // (joins.md#unspecified-member-r-phrase).
  const values: Record<string, string> | undefined =
    (bind || family.kind === "tag" || family.kind === "joinMarker" || word.reading?.startsWith("standIn")) && word.ending
      ? { ...termValues(word), ...(word.resumeSense ? { sense: word.resumeSense } : {}), ...pointer, ...listGroup, ...role, ...known, ...tag, ...degree }
      : undefined;
  const term: Term = {
    kind: "pronoun",
    word,
    ...(sort ? { sort } : {}),
    ...(bind ? { bind } : {}),
    ...(antecedent ? { antecedent } : {}),
    ...(pair ? { antecedents: pair } : {}),
    ...(share ? { share } : {}),
    ...(values ? { values } : {}),
  };
  here.ctx.terms.set(word, term);
  // The event a pointer or a role compound names a part of, or a turn pointer's turn, may be any reading before it, so it waits
  // with the shares for every reading (`shareEvents`).
  if (share || role["part"] || (bind?.kind === "pointer" && (bind.namesPart || bind.part === ROLE.act))) here.ctx.shares.push(term);
  return term;
}

/** Whether a pointer brings in a new one of the kind it is bound to (`dwudel`, pronouns.md#a-new-one). */
export const isNewOne = (word: LexWord, bind: AnaphorBind | undefined): boolean => bind?.kind === "pointer" && word.ending === ENDING.concrete && word.pos !== ROLE.verb;

/**
 * What a pointer on `-l` names (pronouns.md#a-new-one): a new one of the kind the bound term is, a term of its own with
 * none of the words that described that one. A term that is no common noun (a list, a clause, a name) is kept.
 */
function newOne(bound: Term, word: LexWord): Term {
  const of = throughAntecedent(bound);
  if (of.kind !== "thing" || of.named) return bound;
  const { plural: _plural, group: _group, ...values } = of.values ?? {};
  const { plural, group } = termValues(word);
  return { kind: "thing", head: of.head, root: of.root, named: false, values: { ...values, ending: ENDING.concrete, ...(plural ? { plural } : {}), ...(group ? { group } : {}) }, details: [] };
}

/** The words a term is read from: a list by the join word of each part, as the resolver's bind names it. */
function termWords(term: Term | undefined): LexWord[] {
  if (!term || term.kind === "clause") return [];
  if (term.kind === "thing") return [term.head];
  return term.kind === "list" ? term.parts.flatMap((part) => (part.join ? [part.join] : [])) : [term.word];
}

/**
 * What of its event a tag's share is (tag-pronouns.md#naming-with-a-tag, #tag-pairs), each of its people by the word that
 * says them there: `parts`, where a pair's two filled two roles (*A tells O*), and `who`, where others filled a role too.
 * There `who` has each one's place in the role's list, and their tag where one word names them beside another (`zwaor`),
 * never the share's own tag in place of these, since a tag can pass to somebody else who was in the event.
 */
function tagShare(word: LexWord, said: readonly LexWord[], event: Reading): { parts?: Pos[]; who?: string } {
  const both = said.length > 1 && said.every((at) => at === said[0]);
  const people = said.map((at, i) => {
    const filler = isClaimRole(at.pos) ? event.claim.roles[at.pos] : undefined;
    const place = filler?.kind === "list" ? filler.members.findIndex((member) => termWords(member).includes(at)) : -1;
    const tag = !both && at.family.kind === "tag" && at.family.vowels.length > 1 && word.family.kind === "tag" ? word.family.vowels[i] : undefined;
    return { part: at.pos, order: CLAIM_ROLES.findIndex((role) => role === at.pos), who: [...(place < 0 ? [] : [place + 1]), ...(tag ? [tag] : [])].join(".") };
  });
  people.sort((a, b) => a.order - b.order || (a.who < b.who ? -1 : 1));
  const parts = [...new Set(people.flatMap((one) => one.part ?? []))];
  const who = (both ? people.slice(0, 1) : people).map((one) => one.who);
  return { ...(parts.length > 1 ? { parts } : {}), ...(who.some(Boolean) ? { who: who.join("+") } : {}) };
}

/**
 * Each share's event (pronouns.md#share: "the participant's *part* in the event"): the reading whose claim holds the
 * word the share's bind names, as its verb (an unsaid part, pronouns.md#whoever-it-was), in a role, or as a detail
 * (role-parts.md). So does a pointer that names a part of its event (`names` `part`), as `event`, and a role compound on
 * `-r` whose stem is that reading's verb (roles.md#the-extra-b-party-b: `zwuzowuror`, the one who does this walk). A `y` turn pointer
 * that is no share gets the turn its bind names (role-parts.md#content-of-the-event: `y` *the turn that said it*): its
 * antecedent becomes a `clause` term holding the sentence reading that holds the turn's head word (its act word, verb or
 * first word), never the reading the pointer sits in, which is its `event` instead (`dwuyor` *this very turn*). An event
 * that `logged` knows as a reading of a log is that reading. A tag's share (`dwam`, tag-pronouns.md#naming-with-a-tag)
 * may be bound to one word of a list, or to a pair of tags (`zwaor`): there its part is its own, apart from the others'
 * ({@link tagShare}). Run once every reading is read, over all of them (`allReadings`).
 */
export function shareEvents(shares: readonly Term[], readings: readonly Reading[], logged?: (id: ReadingId) => Reading | undefined): void {
  if (!shares.length) return;
  const home = new Map<LexWord, Reading>();
  const turnOf = new Map<LexWord, Reading>();
  const listed = new Map<LexWord, Reading>();
  const sentence = new Map(readings.map((reading) => [reading.id, reading]));
  for (const reading of readings) {
    const claim = reading.claim;
    const words = [claim.verb, ...Object.values(claim.roles)].flatMap(termWords).concat(claim.details.flatMap((d) => d.words));
    for (const word of words) if (!home.has(word)) home.set(word, reading);
    for (const term of Object.values(claim.roles)) if (term.kind === "list") for (const word of term.members.flatMap(termWords)) if (!listed.has(word)) listed.set(word, reading);
    const top = sentence.get(reading.id.split("/")[0]!) ?? reading;
    for (const word of words.concat(reading.frames.flatMap((f) => f.words), reading.links.flatMap((l) => l.words))) {
      if (!turnOf.has(word)) turnOf.set(word, top);
    }
  }
  for (const term of shares) {
    const at = term.kind === "pronoun" ? term.bind?.antecedent : undefined;
    if (term.kind !== "pronoun" || !at) continue;
    if (term.share || term.bind?.part !== ROLE.act) {
      const event = home.get(at) ?? (term.bind?.kind === "tag" ? listed.get(at) : undefined);
      if (event && term.share && term.bind?.kind === "tag") Object.assign(term.share, tagShare(term.word, term.bind.antecedents ?? [at], event));
      if (term.bind?.kind === "role" && !termWords(event?.claim.verb).includes(at)) continue;
      if (event) (term.share ?? term).event = logged?.(event.id) ?? event;
      continue;
    }
    // A reading holding a term that holds that reading would be a cycle, so a pointer into the sentence it sits in keeps
    // the plain term of the head word.
    const turn = turnOf.get(at);
    if (turn && turn !== turnOf.get(term.word)) term.antecedent = { kind: "clause", reading: turn };
    else if (turn) term.event = turn;
  }
}

/**
 * The antecedent an aside's pronoun holds for a word outside the aside (spans.md#asides-th): an outer pronoun keeps its
 * chain, without its details and frames, and any other outer word is a plain term of that word. So the aside never holds
 * the term that hosts it.
 */
function outerAntecedent(term: Term | undefined, at: LexWord): Term {
  if (term?.kind !== "pronoun") return thing(at);
  const { details: _details, frames: _frames, antecedent, ...bare } = term;
  const next = term.bind?.antecedent;
  return { ...bare, ...(antecedent && next ? { antecedent: outerAntecedent(antecedent, next) } : {}) };
}

/** A span's Ageben words, as the morph gloss strips them (spans.md#close). */
function spanText(payload: string): string {
  return spanInside(payload).text;
}

/**
 * A span's words read as their own text; `quiet` leaves a span that does not parse unlogged (a mention's spelling). A
 * cite's words that are no sentence go in `fragment` when it is given, so the cite is read, not unread.
 */
function quoteReadings(word: LexWord, here: Here, quiet = false, fragment?: FragmentPart[]): Reading[] {
  const family = word.family;
  if (family.kind !== "writingSpan") return [];
  const tables = here.ctx.options.tables;
  const text = spanText(family.payload);
  if (!tables || !text) {
    if (text && !quiet) unread(here, "quoteParse", "unit:writingSpan", word);
    return [];
  }
  // A cite's words start with nothing from outside, so a topic pronoun with no `/x/` word in them is the quoted
  // speaker's own, left unresolved (quote-contents.md#topic-quotes); an aside's back references point out of it
  // (spans.md#asides-th), to the terms already read there.
  const aside = family.bracket === "(";
  const passing = aside ? here.ctx.result.resolve?.asides?.get(word) : undefined;
  const sub = tryParseWithTables(text, tables, aside ? (passing ? { aside: passing } : {}) : { cite: true });
  if (!sub) {
    const parts = fragment && !aside ? fragmentParts(text, word, here, tables) : undefined;
    if (parts) fragment!.push(...parts);
    else if (!quiet) unread(here, "quoteParse", "unit:writingSpan", word);
    return [];
  }
  const { outerTerm: _, loggedNoun: _noun, ...options } = here.ctx.options;
  const outerTerm = (at: LexWord): Term | undefined => here.ctx.terms.get(at) ?? here.ctx.options.outerTerm?.(at);
  // An aside's readings sit at `/a<at>`, a cite's at `/q<at>`: the step names the boundary (nestedKinds).
  const step = aside ? "a" : "q";
  return readParse(sub, { ...options, ...(aside ? { outerTerm } : {}), text: `${here.reading.id}/${step}${word.at ?? 0}` });
}

/**
 * A cite's words that are no sentence (spans.md#writing: `d[onuren alazun]`, "Ahelan sang the words “Onuren Alazun.”"),
 * in written order: words that fill no slot, so no sentence holds them (each a bare word with no role letter, a name or
 * a citation form, kept by its spelling), and an aside among them read as its own text, inside the cite's box
 * (span-nesting.md#nesting: `d[ th(hugowul) azozon ]`). Words that are no Ageben word, a bare root (`d[odoze]`) or the
 * wording the parser lets through (`enforceCiteInsides`: under `#`, `d[abez#]`, or with a `>`), are all spellings, as
 * written. `undefined` for any other words the parser rejects (a role letter, a turn word or an end mark makes them a
 * sentence, as `d[xezem zazozon vehohel.]` is, sentence-linkers.md#past-a-period) and for an aside that does not parse,
 * so the cite stays unread.
 */
function fragmentParts(text: string, cite: LexWord, here: Here, tables: ClassifyTables): FragmentPart[] | undefined {
  let tokens: IToken[];
  try {
    tokens = withLexiconClosedRoots(tables.published, () => tokenizeUtterance(text, tables));
    // fallback: user input that is reported: words that are no Ageben are kept as written, as the morph gloss quotes them.
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return scanChunks(text, tables.inventory).map((chunk) => ({ spelling: chunk.text }));
  }
  const words = tokens.flatMap((token) => (isLexWordPayload(token.payload as TokenPayload) ? [token.payload as LexWord] : []));
  if (words.length !== tokens.length) return undefined;
  const parts: FragmentPart[] = [];
  for (const word of words) {
    const family = word.family;
    const aside = family.kind === "writingSpan" && family.bracket === "(" && word.pos;
    if (!aside) {
      if (word.pos || word.gl || word.bl) return undefined;
      parts.push({ spelling: word.raw });
      continue;
    }
    const sub = tryParseWithTables(spanText(family.payload), tables, {});
    if (!sub) return undefined;
    const { outerTerm: _, loggedNoun: _noun, ...options } = here.ctx.options;
    parts.push({ aside, readings: readParse(sub, { ...options, text: `${here.reading.id}/q${cite.at ?? 0}/a${word.at ?? 0}` }) });
  }
  return parts;
}

/** A span: `<…>` a literal, `[…]` a cite (a quote frame with its own readings), `(…)` an aside (a nested comment). */
export function spanTerm(word: LexWord, here: Here): Term {
  const family = word.family;
  if (family.kind !== "writingSpan") return thing(word);
  // An opaque span, an empty one, or a named span (a title, spans-as-words.md) is a literal term.
  if (family.bracket === "<" || !family.payload.trim() || family.marks.includes("@") || family.marks.includes("^@")) {
    return { kind: "literal", word, payload: family.payload, values: wordValues(word) };
  }
  const aside = asideDetail(word, here);
  if (aside) {
    here.reading.claim.details.push(aside);
    return aside.hosted!;
  }
  // The frame keeps the word (rule 5) and hosts the quote term, so the term nests in it: one place for the word
  // wherever else the term sits (a role).
  const fragment: FragmentPart[] = [];
  const readings = quoteReadings(word, here, false, fragment);
  const term: Term = { kind: "quote", word, readings, ...(fragment.length ? { fragment } : {}) };
  here.reading.frames.push({ ...frameOf("unit:writingSpan", word, here), content: readings, hosted: term });
  return term;
}

/**
 * A mention's span (spans-as-words.md#mention): a literal term, about the letters. A cite `[…]` spells Ageben, so its
 * words are also read as their own text, as a quote's are, where they parse as one; a root's bare spelling
 * (`glegol z[odoze]`) and an opaque span have none.
 */
function mentionTerm(word: LexWord, here: Here): Term {
  const family = word.family;
  const payload = family.kind === "writingSpan" ? family.payload : "";
  const content = family.kind === "writingSpan" && family.bracket === "[" ? quoteReadings(word, here, true) : [];
  return { kind: "literal", word, payload, values: wordValues(word), ...(content.length ? { content } : {}) };
}

/** An aside (`th(…)`, `ɡ(…)`, `w(…)`, `h(…)`): a detail whose content is the aside's own readings (spans.md#asides-th). */
export function asideDetail(word: LexWord, here: Here): Detail | undefined {
  const family = word.family;
  if (family.kind !== "writingSpan" || family.bracket !== "(") return undefined;
  const readings = quoteReadings(word, here);
  return { ...detailOf("unit:writingSpan", word, "aside", here.ctx.options.tables), content: readings, hosted: { kind: "quote", word, readings } };
}

/** The term a role phrase's head word builds, kept by its word so a later pronoun that resumes it points at it. */
export function headTerm(word: LexWord, here: Here, clause: Clause): Term {
  const term = buildHeadTerm(word, here, clause);
  if (!here.ctx.terms.has(word)) here.ctx.terms.set(word, term);
  return term;
}

export function buildHeadTerm(word: LexWord, here: Here, clause: Clause): Term {
  const family = word.family;
  const ctx = here.ctx;
  if (ctx.blanks.has(word)) return { kind: "blank", word, values: wordValues(word) };
  // A number resume (`drager`, number-markers.md#number-endings) is a pronoun on the number it resumes. A kin number
  // names a relative, a thing as `zeyel` is (generations.md#kin-nouns), and no amount.
  if (word.pos !== ROLE.adjective && !ctx.anaphors.has(word) && kinNumber(word)) return thing(word);
  if (family.kind === "number" && !ctx.anaphors.has(word)) return { kind: "number", word, stem: family.stem, values: { ...wordValues(word), ...termValues(word) } };
  if (family.kind === "foreign") return { kind: "literal", word, payload: family.payload };
  if (family.kind === "writingSpan") return spanTerm(word, here);
  if (family.kind === "content" && word.ending === ENDING.named && family.roots.length === 1) {
    if (family.roots[0] === pronounRoot("speaker")) {
      // *I* is whoever says the words it is in (here-there.md#deixis): the link finds that reading once every
      // sentence is read (pointBackLinks).
      here.reading.links.push(link("speaker", "slot:speaker", [word]));
      return { kind: "speaker", word, values: termValues(word) };
    }
    if (family.roots[0] === pronounRoot("listener")) {
      // Singular *you* is the one the speaker last called (speech-moves.md#vocative), plural `zawanx` everyone the
      // speaker's calls named (collectives.md#addressing-several-people): the links find those calls once every sentence
      // is read (pointBackLinks).
      if (word.plural) here.reading.links.push(link("addressees", "slot:addressees", [word]));
      else here.reading.links.push(link("listener", "slot:listener", [word]));
      return { kind: "listener", word, values: termValues(word) };
    }
    // `zayan`, the turn's *we* (R4a-7); `zayanx` stays a group thing.
    if (family.roots[0] === pronounRoot("youAndMe") && !word.plural) return { kind: "we", word };
  }
  // Soft `zayam`: the turn's *we*, hedging whether the listener really shares the act (collectives.md#addressing-several-people).
  if (isSoftWe(word)) return { kind: "we", word, values: { ...termValues(word), hedge: "share" } };
  // The generic pronoun (`zeyen`, pronouns.md#generic-pronoun) is a pronoun of its sort, as it is as a holder.
  if (isGenericPronoun(word)) return pronoun(word, here);
  switch (word.reading) {
    case "standIn": {
      const dependent = clause.dependent ? readDependent(clause, here) : undefined;
      // A bare stand-in before a period stands for the next sentence, as a hinge's `blarl` does, through its link
      // (sentence-linkers.md#past-a-period, rule 2); a host that links the word itself (a hinge's grounds) keeps that link.
      const next = !dependent && holdsPlace(word) && !here.reading.links.some((l) => l.words.includes(word)) ? restSentence(here) : undefined;
      here.reading.links.push(valuedLink("standIn", "lexReading:standIn", [word], here.ctx.options.tables, dependent ? { to: dependent.id } : next ? { to: next } : {}));
      return dependent ? { kind: "clause", reading: dependent, ...contentKind(word) } : pronoun(word, here);
    }
    case "standInNamed": {
      // On a noun letter the sentence after it is its content, as after `darl` (stand-in-roles.md#speech-act-verbs), and
      // before a period the next sentence is.
      const dependent = clause.dependent?.orodo === word ? readDependent(clause, here) : undefined;
      const to = dependent?.id ?? restSentence(here);
      here.reading.links.push(valuedLink("standIn", "lexReading:standInNamed", [word], here.ctx.options.tables, to ? { to } : {}));
      invariant(word.family.kind === "joinMarker", `a named stand-in is a join-series word: ${word.raw}`);
      return dependent ? { kind: "clause", reading: dependent, named: word.family.series } : pronoun(word, here);
    }
    case "standInBack":
      here.reading.links.push(valuedLink("standInBack", "lexReading:standInBack", [word], here.ctx.options.tables, prevTo(here)));
      return pronoun(word, here);
    case "greeting":
      here.reading.frames.push(frameOf("lexReading:greeting", word, here));
      return thing(word);
    case "unknown":
      here.reading.frames.push(frameOf("lexReading:unknown", word, here));
      unread(here, "unknownWord", "lexReading:unknown", word);
      return thing(word);
  }
  // A join word on `-r` with no items (`thahum blar`, `hehugom blar`) is the unspecified member, as it is in a role
  // (joins.md#unspecified-member-r-phrase: "the join stands for one member of its list that you are not naming"): the
  // list with one unnamed part that `zar` reads as. Only a content word on `-r` resumes.
  if (family.kind === "joinMarker" && !family.hook && word.ending === ENDING.resume && !ctx.anaphors.has(word)) return listTerm([{ members: [], join: word }], here);
  if (ctx.anaphors.has(word) || family.kind === "tag" || (family.kind === "x" && family.xFamily === "pointer") || word.ending === ENDING.resume) {
    return pronoun(word, here);
  }
  return thing(word);
}

export function prevTo(here: Here): Partial<Link> {
  const to = previousSentence(here);
  return to ? { to } : {};
}

/**
 * The jobs of the discourse hooks (`closed.discourseHook`) that point to the claim before them, besides any `-r` hook
 * (an earlier stretch): *instead* and *never mind* (this claim replaces the last one) and *except* (an exception to
 * what was just said), hooks.md#discourse-hooks.
 */
const PRIOR_CLAIM_HOOK_JOBS: ReadonlySet<ClosedDiscourseHookJob> = new Set(["replace", "replaceOpen", "except", "exceptOpen"]);

/** Whether a discourse hook points to the claim before it ({@link PRIOR_CLAIM_HOOK_JOBS}, or any `-r` hook). */
export function pointsBack(word: LexWord | undefined): boolean {
  if (word?.ending === ENDING.resume) return true;
  const job = word?.family.kind === "hook" ? word.family.members.discourseHook : undefined;
  return job !== undefined && PRIOR_CLAIM_HOOK_JOBS.has(job);
}

export function discourseTo(word: LexWord, here: Here): Partial<Link> {
  return pointsBack(word) ? prevTo(here) : {};
}

/** Adds the details of the words on a term. The words after a list's join are SHARED, so on a list they are its last part's. */
export function addDetails(term: Term, details: Detail[]): void {
  if (details.length === 0) return;
  if (term.kind !== "list") {
    term.details = [...(term.details ?? []), ...details];
    return;
  }
  term.sharedDetails = [...(term.sharedDetails ?? []), ...details];
  const part = term.parts.at(-1);
  if (part) part.shared = [...(part.shared ?? []), ...details];
}

/** A `/w/` word that grades the restrictor right after it (mark-context.ts `gradesRestrictor`), by the read's inventory. */
export function gradesRestrictorHere(word: LexWord, here: Here): boolean {
  const inventory = here.ctx.options.tables?.inventory;
  // fallback: optional data: a read with no tables (ReadOptions.tables) has no inventory to name the degree words by
  return inventory ? gradesRestrictor(word, inventory) : word.pos === ROLE.nextDescriber && word.family.kind === "number";
}

/**
 * A `/w/` restrictor's occasions (restrictors.md#on-the-following-adjective-w: `zazozon werulal wal guzemel.`, sleepy
 * only when it rains): the unbroken run of plain `/w/` words that ends right before it (`before`, its position less one),
 * in text order, as an `/h/` restrictor's are the `/h/` words before it (restrictors.md#listed-occasions-open: "one simple
 * content word with the restrictor's role letter"). A degree word ends the run, and stays the adjective's; an aside, a
 * remark apart from the sentence (spans.md#asides-th), is passed over. A quote is an occasion too (`w[azozon] wal`), as
 * it is on `/h/`: a detail in place of the adjective's frame it is alone. The details stay on the adjective; the frame points at them, as an `/h/` restrictor's do at the claim's (`Frame.occasions`).
 */
function wOccasions(into: Detail, before: number, here: Here): Detail[] {
  const occasions: Detail[] = [];
  const isAt = (at: number) => ({ words }: { words: LexWord[] }): boolean => words.length === 1 && words[0]!.at === at;
  for (let at = before; ; at--) {
    const quote = into.frames?.find((f) => f.key === "unit:writingSpan" && isAt(at)(f));
    if (quote) {
      into.frames = into.frames!.filter((f) => f !== quote);
      if (!into.frames.length) delete into.frames;
      const word = quote.words[0]!;
      // The frame's values hold the span's words (`modifier`), so the detail takes them with the frame's place.
      const said: Detail = { ...detailOf(quote.key, word, "degree", here.ctx.options.tables), values: { ...quote.values }, ...(quote.content && { content: quote.content }) };
      into.details = [...(into.details ?? []), said];
      occasions.unshift(said);
      continue;
    }
    const d = into.details?.find(isAt(at));
    if (d?.kind === "aside") continue;
    const plain = d && d.kind === "degree" && d.key === "slot:nextDescriber" && !d.details?.length && !d.frames?.length && !d.hosted && !d.content;
    if (!plain || gradesRestrictorHere(d.words[0]!, here)) return occasions;
    occasions.unshift(d);
  }
}

/** A `/w/` word: a degree detail, or a frame with adjective reach (rule 2). */
export function modifier(word: LexWord, here: Here, into: Detail): void {
  const aside = asideDetail(word, here);
  if (aside) {
    into.details = [...(into.details ?? []), aside];
    return;
  }
  const key = wordKey(word);
  const row = classOf(key);
  if (row?.cls.startsWith("frame:")) {
    const frame = frameOf(key, word, here);
    // A cite on `/w/` (`w[azozon] wal`) has no readings to hold its words, so it keeps them, as a loan word's frame does (`frameOf`).
    if (word.family.kind === "writingSpan" && word.family.bracket === "[") frame.values["payload"] = spanText(word.family.payload);
    // A plain degree word right before a `/w/` feeling word (a sake word with its emotion tail) grades the feeling, its
    // sake frame, as on `/th/` (read-units.ts `frameDetails`), not the stimulus (feelings.md#feeling-strength, `sake.emotion`).
    // A degree word or a special number right before a `/w/` restrictor grades the restrictor, its occasion frame, not the
    // adjective (very-and-slightly.md#grading-a-quality, `restrictor.degree`); a `/w/` occasion word there is the restrictor's.
    const before = word.at === undefined ? undefined : word.at - 1;
    const grades = (frame.family === "sake" && frame.values["horizon"]) || frame.key === "lexReading:restrictor:nextDescriber";
    const degree = grades && before !== undefined ? into.details?.find((d) => d.kind === "degree" && d.words[0]?.at === before && (frame.family === "sake" ? d.key === "slot:nextDescriber" : gradesRestrictorHere(d.words[0]!, here))) : undefined;
    if (degree) {
      into.details = into.details!.filter((d) => d !== degree);
      if (!into.details.length) delete into.details;
      frame.details = [...(frame.details ?? []), degree];
    } else if (frame.key === "lexReading:restrictor:nextDescriber" && before !== undefined) {
      const occasions = wOccasions(into, before, here);
      if (occasions.length) frame.occasions = occasions;
    }
    into.frames = [...(into.frames ?? []), frame];
    return;
  }
  if (!row) unread(here, "noRow", key, word);
  const again = relationAgain(word, here);
  if (again) {
    into.details = [...(into.details ?? []), again];
    return;
  }
  const detail = wordDetailOf(key, word, row?.cls.startsWith("detail:") ? row.cls.slice(7) : "degree", row, here.ctx.options.tables);
  resumedRelation(word, here, detail.values);
  // A plain `/w/` resume (`welazer`, *very* again) names the earlier degree word it resumes (resume-sense.md#resuming-in-a-different-role):
  // its pronoun, with the resolver's antecedent, is the detail's hosted term, as a `/h/` resume's is.
  if (word.pos === ROLE.nextDescriber && word.family.kind === "content" && here.ctx.anaphors.has(word)) detail.hosted = pronoun(word, here);
  // A digitless `-r` degree number under a question is the blank *how big?* (digitless-exponents.md#how-big), hosted as
  // a count's blank is (`headDetail`).
  else if (here.ctx.blanks.has(word) && word.family.kind === "number") detail.hosted = { kind: "blank", word };
  into.details = [...(into.details ?? []), detail];
}

/** The `/h/` time hinges whose `blarl` before a period links to the next sentence, as a frame hinge's does (dependents.md#time-hinges). */
export const READ_TIME_HINGES: ReadonlySet<string> = new Set(["while", "until", "by", "before", "after"].map((g) => `overlay:clause_hinge:*:${g}`));

/** Whether a stand-in holds the place of a sentence: `-rl` of all that it says, `-rm` of its gist (stand-in-vowels.md#stand-in). */
const holdsPlace = (word: LexWord): boolean => word.ending === ENDING.standInLocked || word.ending === ENDING.standInOpen;

/**
 * The term of a hosted `/b/`, with the words on it. `frame` is the host's frame and `hinge` a time hinge's key, which a
 * stand-in or a grounds clause links to the next sentence.
 */
export function hostedTerm(hosted: Hosted, here: Here, clause: Clause, frame?: Frame, hinge?: string): Term;
export function hostedTerm(hosted: Hosted | undefined, here: Here, clause: Clause, frame?: Frame, hinge?: string): Term | undefined;
export function hostedTerm(hosted: Hosted | undefined, here: Here, clause: Clause, frame?: Frame, hinge?: string): Term | undefined {
  if (!hosted) return undefined;
  const { bound } = hosted;
  // A join word with no items (`thahum blual`, `gaen bluam gazurom`, `gewem blar gelazem`) is the list it is in a role
  // (`zual`, `zuam`, `zar`, joins.md#everything-ua, #unspecified-member-r-phrase): the binder frame of one on `-l` or `-m`
  // (scope.ts) hosts the list, and the count and adjectives after it are its shared words. A lone `-r` join is read as any
  // other word where nothing is shared on it, and an asked one is the blank.
  const lone = hosted.boundJoin || here.ctx.anaphors.has(bound) ? undefined : hostedSharedJoin(hosted);
  const unnamed = lone?.ending === ENDING.resume;
  const join = unnamed && (here.ctx.blanks.has(bound) || !hostedShared(hosted).length) ? undefined : lone;
  // The count and the plain adjectives after a list's join are each item's, as in a role (list-structure.md#a-word-for-the-whole-list).
  const shared = (noKind = false): Detail[] => sharedDetails(hostedShared(hosted), here, clause, undefined, noKind);
  const listed = !!join || !!hosted.boundJoin;
  const item = (member: BoundMember): Term => {
    let out!: Term;
    readParts(member, {
      word: (word) => (out = headTerm(word, here, clause)),
      tag: (tag) => (tagLink(tag, here).tagged = out),
      adjs: (adjs) => addDetails(out, unitAmounts(adjs.map((adj) => adjDetail(adj, here, clause)))),
    });
    return out;
  };
  const itemList = (list: BoundJoin): Term => {
    const first: BoundMember = { word: bound, ...(list.firstAdjs ? { adjs: list.firstAdjs } : {}), ...(list.firstTag ? { tag: list.firstTag } : {}) };
    let members = [item(first)];
    readParts(list, {
      firstAdjs: readBy("the first item"),
      firstTag: readBy("the first item"),
      members: (later) => (members = [...members, ...later.map(item)]),
      join: readBy("the list term"),
    });
    const values = wordValues(list.join);
    const own = shared();
    const out: Term = { kind: "list", join: list.join, members, shared: sharedOf([list.join], here), values, parts: [{ members, join: list.join, values, ...(own.length ? { shared: own } : {}) }], ...(own.length ? { sharedDetails: own } : {}) };
    // The binder frame on an item list's join word (`gaen blazozon blual`) hosts the list, as a hook landmark's does.
    hostOnJoin(out, here);
    here.ctx.lists.set(list.join, out);
    return out;
  };
  let term: Term | undefined;
  const own: Detail[] = [];
  const lists: Detail[] = [];
  const inList = joinedAdjs(hosted);
  let named: Link | undefined;
  readParts(hosted, {
    grounds: frame
      ? (word) => {
          const to = restSentence(here);
          here.reading.links.push(link("grounds", "slot:grounds", [word], { frame, ...(to ? { to } : {}) }));
        }
      : noMeaning(here),
    bound: (word) => {
      const stands = holdsPlace(word) && !clause.dependent;
      if (frame && stands) {
        // `blarl` or `blarm`: the next sentence is the frame's content, through the grounds link (rule 2).
        const to = restSentence(here);
        here.reading.links.push(link("grounds", "slot:grounds", [word], { frame, ...(to ? { to } : {}) }));
      }
      // A time hinge's stand-in (a detail, no frame) points to the next sentence; with none it stays unread (interpreter.md).
      const next = !frame && hinge && READ_TIME_HINGES.has(hinge) && stands ? restSentence(here) : undefined;
      if (next) here.reading.links.push(link("grounds", "slot:grounds", [word], { to: next }));
      if (!listed) term = headTerm(word, here, clause);
    },
    boundJoin: (list) => (term = itemList(list)),
    amount: (word) => (listed ? undefined : own.push(detailOf("slot:hosted", word, "amount", here.ctx.options.tables))),
    adjs: (adjs) => (listed ? undefined : own.push(...adjs.filter((adj) => !inList.has(adj)).map((adj) => adjDetail(adj, here, clause)))),
    adjCoord: (coord) => lists.push(coordDetail(coord, here, clause)),
    tag: (word) => (named = tagLink(word, here)),
    afterJoin: readBy("the stance list of the join before it (readStanceList)"),
  });
  if (join) {
    const noKind = isHostedNoKind(hosted);
    const words = shared(noKind);
    term = listTerm([{ members: [], join, ...(words.length ? { shared: words } : {}) }], here, undefined, words, new Set(noKind ? [join] : []));
    // Whoever the join leaves unnamed can be pointed back to, as from a role (pronouns.md#role-pointers).
    if (unnamed && !here.ctx.terms.has(join)) here.ctx.terms.set(join, term);
  }
  if (term) addDetails(term, [...unpickStandIn(unitAmounts(own), bound, here), ...lists]);
  // A tag after the landmark names it, a list's as one group (tag-pronouns.md#naming-with-a-tag).
  if (named && term) named.tagged = term;
  return term;
}

/**
 * A `/ɡ/` stock unit word on a noun with a number right after it: the number counts the unit, not the noun
 * (`zodozel gozerom g+2`, *a two-meter dog*; measures-and-percent.md#measure-phrases), so it nests as the unit's own
 * detail. The parser lists both as sibling adjectives; a number after any other adjective stays a sibling.
 */
function unitAmounts(details: Detail[]): Detail[] {
  const out: Detail[] = [];
  for (const detail of details) {
    const unit = out.at(-1);
    const word = unit?.words.length === 1 ? unit.words[0]! : undefined;
    if (unit && word && word.pos === ROLE.adjective && isUnitWord(word) && !unit.hosted && !unit.details?.some((d) => detailNumber(d)) && detailNumber(detail)) {
      unit.details = [...(unit.details ?? []), detail];
    } else out.push(detail);
  }
  return out;
}

/**
 * An as-of resume's snapshot (as-of.md#as-of: a resume takes "the snapshot of the latest pair of their letter"): the
 * resume word's pronoun, whose antecedent is the snapshot the resolver bound (`asOf`), is the detail's hosted term, as
 * the pair's own `/b/` is the pair's. The word says no time of its own, so nothing is hosted where the bind names none.
 */
export function resumedSnapshot(word: LexWord, here: Here, detail: Detail): void {
  const bind = here.ctx.anaphors.get(word);
  if (bind?.kind === "asOf" && bind.antecedent && !detail.hosted) detail.hosted = pronoun(word, here);
}

/** A `/ɡ/` on a noun or a clause-level adjective: a detail, or a frame nested under the adjective (rule 2). */
export function adjDetail(pkg: AdjectivePackage, here: Here, clause: Clause): Detail {
  const word = pkg.word;
  // A hook the parser hands over as an adjective (a landmark list member's, `blul(blohahal al blezahol)`) has no unit
  // job; it is read by the job the parser gives an item's hook (`itemHookJob`), as a clause unit's is by `readHook`, and
  // it describes the noun on its left, as an extra-noun hook right after a landmark does (`onLeft`). On a list's item `om`
  // says whose the item is, as it does on a noun of its own (`zodozel zogozel om blahelan zal`).
  const itemHook = word.family.kind === "hook" && itemHookJob(word) === "extraNoun";
  const key = itemHook ? (isGenitiveHookWord(word) ? "hookJob:genitive" : "hookJob:extraNoun") : wordKey(word);
  const aside = asideDetail(word, here);
  const row = aside ? undefined : classOf(key);
  if (!row && !aside) unread(here, "noRow", key, word);
  const detail = aside ?? (pkg.hosted ? undefined : relationAgain(word, here)) ?? wordDetailOf(key, word, row?.cls.startsWith("detail:") ? row.cls.slice(7) : "adjective", row, here.ctx.options.tables);
  if (itemHook) detail.values["onLeft"] = "true";
  if (row?.cls.startsWith("frame:")) detail.frames = [frameOf(key, word, here)];
  // A role word with the ability vowel (`gwuzaruyoxam`, can-and-cant.md#role-ability) names the role, with *can* over it
  // as the ability vowel in a verb is: the `xFamily:ability` frame (`role.ability`).
  if (word.family.kind === "x" && word.family.xFamily === "role" && word.family.stanceVowel) detail.frames = [...(detail.frames ?? []), frameOf("xFamily:ability", word, here)];
  if (!aside) resumedRelation(word, here, detail.values);
  // An as-of resume on a noun (`genar`) hosts the snapshot it takes.
  if (!aside) resumedSnapshot(word, here, detail);
  // A digitless `-r` number under a question is the blank *how many? / how much?* (digitless-exponents.md#how-many): the detail
  // keeps the word and hosts the blank, so a blank on a count or a measure's amount binds like a role's.
  if (here.ctx.blanks.has(word) && word.family.kind === "number") detail.hosted = { kind: "blank", word };
  readParts(pkg, {
    word: readBy("the detail itself"),
    modifiers: (words) => {
      for (const w of words) modifier(w, here, detail);
      unpick(detail);
    },
    asOf: (pair) => {
      // The as-of pair: the `/w/` word and its bound, the time the adjective holds as of (as-of.md#as-of).
      const asOf = detailOf("slot:asOf", pair.word, "time", here.ctx.options.tables);
      if (pair.bound) asOf.hosted = headTerm(pair.bound, here, clause);
      else resumedSnapshot(pair.word, here, asOf);
      detail.details = [...(detail.details ?? []), asOf];
    },
    likeness: (pair) => {
      // The likeness pair: the `/w/` word and its model, the `/b/` the adjective's degree matches (relations.md#likeness).
      const likeness = detailOf("slot:likeness", pair.word, "likeness", here.ctx.options.tables);
      if (pair.bound) likeness.hosted = headTerm(pair.bound, here, clause);
      keepRelation(likeness, here);
      detail.details = [...(detail.details ?? []), likeness];
    },
    hosted: (slot) => {
      const hosted = hostedTerm(slot, here, clause, detail.frames?.[0]);
      if (row?.cls === "frame:sake" && detail.frames?.[0] && takesParty(detail.frames[0])) detail.frames[0].party = hosted;
      else detail.hosted = hosted;
    },
  });
  keepRelation(detail, here);
  return detail;
}

/**
 * The adjectives inside a noun's or a landmark's joined list (joins.md#right-close), which is read as its list, joins and fences
 * included ({@link coordDetail}); `adjs` repeats them flat, so only the ones outside it are read one by one.
 */
function joinedAdjs({ adjCoord }: { adjCoord?: AdjectiveCoord }): ReadonlySet<AdjectivePackage> {
  return adjCoord ? adjectivePackagesOf(adjCoord) : new Set<AdjectivePackage>();
}

/** A joined list of adjectives as one detail of the noun it describes. */
function coordDetail(coord: AdjectiveCoord, here: Here, clause: Clause): Detail {
  const anchor = rowOf("unit:adjectiveCoord").anchor;
  return { kind: "adjective", construction: "unit:adjectiveCoord", key: "unit:adjectiveCoord", anchor, words: [], values: {}, hosted: gTerm(coord, here, clause) };
}

/** What a noun package's adjectives say of its head, a joined list of them as one detail; `predicate`: those the clause says of it instead. */
function packageDetails(pkg: NpPackage, here: Here, clause: Clause, predicate: readonly AdjectivePackage[] = []): Detail[] {
  const inList = joinedAdjs(pkg);
  const read = (adjs: AdjectivePackage[]): Detail[] => adjs.map((adj) => adjDetail(adj, here, clause));
  const words: Detail[] = [];
  const lists: Detail[] = [];
  readParts(pkg, {
    head: readBy("the caller's term"),
    glAdjs: (adjs) => words.push(...read(adjs)),
    adjs: (adjs) => words.push(...read(adjs.filter((adj) => !inList.has(adj) && !predicate.includes(adj)))),
    adjCoord: (coord) => lists.push(coordDetail(coord, here, clause)),
    tag: readBy("itemTerm"),
  });
  return [...unpickStandIn(unitAmounts(words), pkg.head, here), ...lists];
}

/**
 * What the adjectives right after a topic word say of it (`BodyClause.topicAdjs`, topic.md#topic), read once in the word's
 * own sentence, by the topic pronoun or the word's link, whichever comes first. They describe the topic's term: the noun
 * the word introduces, or for a return that noun resumed, as `zodozer gadamul` is.
 */
export function topicDetails(word: LexWord, here: Here): Detail[] {
  const { ctx } = here;
  const known = ctx.topicDetails.get(word);
  const body = ctx.result.utterances[here.utterance]?.bodies[here.body];
  if (known || !body?.topicAdjs || body.linker !== word) return known ?? [];
  const details = packageDetails({ glAdjs: [], head: word, ...body.topicAdjs }, here, body.clause);
  describeTopic(word, details, here);
  return details;
}

/** Puts what describes a topic word on the topic's term, for every pronoun and link that names it. */
function describeTopic(word: LexWord, details: Detail[], { ctx }: Here): void {
  ctx.topicDetails.set(word, [...(ctx.topicDetails.get(word) ?? []), ...details]);
  const noun = topicNoun(word, ctx)!;
  // A question's return goes back to the log's own noun, as its `zalen` does ({@link pronoun}).
  const named = (noun === word ? undefined : ctx.options.loggedNoun?.(noun)) ?? personTopicTerm(noun, ctx) ?? thing(noun);
  const term: Term = ctx.terms.get(word) ?? (noun === word ? named : { kind: "pronoun", word, antecedent: named, values: termValues(word) });
  addDetails(term, details);
  ctx.terms.set(word, term);
}

/**
 * A hook right after a topic word (topic.md#topic: `xodozel om blazozon`, *now, about Azozon's dog*) describes the topic
 * as its adjectives do, on the topic's term and on the word's link.
 */
export function topicHook(word: LexWord, detail: Detail, here: Here): void {
  // The adjectives stand before the hook, so they are read first.
  topicDetails(word, here);
  describeTopic(word, [detail], here);
  const link = here.reading.links.find((l) => l.kind === "linker" && l.words[0] === word);
  if (!link) return;
  link.details = [...(link.details ?? []), detail];
  link.topic = here.ctx.terms.get(word)!;
}

function itemTerm(pkg: NpPackage, here: Here, clause: Clause): Term {
  // A mention marker before a span: the span is a literal term (spans-as-words.md#mention).
  const mention = pkg.glAdjs.some((adj) => adj.word.reading === "mention") && pkg.head.family.kind === "writingSpan";
  const term = mention ? mentionTerm(pkg.head, here) : headTerm(pkg.head, here, clause);
  // The parser's `predicateAdj`, a stacked hinge pair's lead with it: what a verbless clause's noun is (predication.md#property-is-adj).
  const predicate = predicateAdjs(clause, pkg.adjs);
  const details = packageDetails(pkg, here, clause, predicate);
  if (predicate.length) {
    const claim = thing(predicate.at(-1)!.word);
    if (claim.kind === "thing") resumedRelation(predicate.at(-1)!.word, here, claim.values);
    addDetails(claim, predicate.map((adj) => adjDetail(adj, here, clause)));
    here.reading.claim.predicate.push(claim);
  }
  if (pkg.tag) tagLink(pkg.tag, here).tagged = term;
  addDetails(term, details);
  return term;
}

/** The adjectives a `/ɡ/` list holds, its islands' lists included. */
function adjectivePackagesOf(coord: AdjectiveCoord, out = new Set<AdjectivePackage>()): Set<AdjectivePackage> {
  const units = (list: Unit[]): void => {
    for (const unit of list) {
      if (unit.kind === "adjectiveCoord") adjectivePackagesOf(unit.coord, out);
      else if (unit.kind === "predicate") out.add(unit.adj);
      else if (unit.kind === "island") units(unit.island.units);
    }
  };
  for (const part of coord.parts) {
    for (const item of part.items) {
      if (item.kind === "adj") out.add(item.adj);
      else units(item.island.units);
    }
  }
  return out;
}

/** An `/h/` word read as a detail of what holds it (a shared word, a bar): a frame-class word nests in `frames` (rule 2). */
function hDetail(unit: HUnit, here: Here, clause: Clause): Detail {
  const word = unit.word;
  const key = wordKey(word, unit.closes);
  const row = classOf(key);
  if (!row) unread(here, "noRow", key, word);
  const kind = row?.cls.startsWith("detail:") ? row.cls.slice(7) : row?.cls.startsWith("frame:") ? "frame" : "adverb";
  const detail = (unit.hosted ? undefined : relationAgain(word, here)) ?? wordDetailOf(key, word, kind, row, here.ctx.options.tables);
  const frame = row?.cls.startsWith("frame:") ? frameOf(key, word, here) : undefined;
  if (frame) detail.frames = [frame];
  readParts(unit, {
    word: readBy("the detail itself"),
    modifiers: (words) => {
      for (const w of words) modifier(w, here, detail);
      unpick(detail);
    },
    hosted: (slot) => {
      const hosted = hostedTerm(slot, here, clause, frame);
      if (frame && takesParty(frame)) frame.party = hosted;
      else if (frame) frame.hosted = hosted;
      else detail.hosted = hosted;
    },
    closes: readBy("wordKey"),
  });
  keepRelation(detail, here);
  return detail;
}

/** The scale a digitless `/h/` or `/b/` number shared after a rank join ranks on, by its letter (comparative-arity.md#frequency-scale, #time-scale). */
const DIGITLESS_SCALE: Partial<Record<Pos, string>> = { [ROLE.adverb]: "frequency", [ROLE.extraNoun]: "time" };

/**
 * The scale a digitless `/ɡ/` number shared after a rank join ranks on: the number's own kind, by its marker
 * (comparative-arity.md#amount-scale: `gral` by amount, `grol` by placing, `grul` by a negative amount, `grel` by code).
 */
const KIND_SCALE: Record<string, string> = { "+": "amount", "#": "rank", "#-": "rank-from-end", "-": "negative-amount", _: "code" };

/**
 * *The more …, the more …* (comparative-arity.md#covarying): each member clause's digitless number (`words`, in clause
 * order) is that clause's scale, named in its `values.scale` as a rank join's shared scale is, and the `covarying` link
 * on the reading around the join says which way the two scales move: `same` on `oe`, `opposite` on `uo`. It states
 * only that they go together, never that one causes the other.
 */
export function readCovarying(members: Reading[], words: LexWord[], join: LexWord, here: Here): void {
  const scales = words.map((word, i) => {
    const scale = (word.pos === ROLE.adjective ? KIND_SCALE["+"] : word.pos === undefined ? undefined : DIGITLESS_SCALE[word.pos]) ?? "";
    const detail = (d: Detail): void => {
      if (d.words.includes(word)) d.values["scale"] = scale;
      d.details?.forEach(detail);
      term(d.hosted);
    };
    const term = (t: Term | undefined): void => {
      if (!t) return;
      if (t.kind === "number" && t.word === word) t.values = { ...t.values, scale };
      if (t.kind === "list") {
        t.members.forEach(term);
        t.sharedDetails?.forEach(detail);
      }
      if ("details" in t) t.details?.forEach(detail);
    };
    const claim = members[i]?.claim;
    if (claim) {
      [claim.verb, ...Object.values(claim.roles), ...claim.predicate].forEach(term);
      claim.details.forEach(detail);
    }
    return scale;
  });
  const direction = wordValues(join)["series"] === SERIES.rankLess ? "opposite" : "same";
  here.reading.links.push(link("covarying", "reading:covarying", [], { values: { direction, scales: scales.join(",") } }));
}

/** The shared words of one list part (list-structure.md#a-word-for-the-whole-list), each read by its class. */
function sharedDetails(shared: CoordShared[], here: Here, clause: Clause, factor?: LexWord, noKind = false): Detail[] {
  const out = shared.map((item) => {
    const detail = item.word.pos === ROLE.adjective ? adjDetail(item as AdjectivePackage, here, clause) : hDetail(item as HUnit, here, clause);
    const record = here.ctx.sharedItems.get(item);
    if (record) detail.values["role"] = noKind ? "kind" : record.role;
    // A digitless number as a rank fence's shared word names the scale it ranks on: on `/ɡ/` its own kind by its marker,
    // on `/h/` and `/b/` by its letter (comparative-arity.md#amount-scale, #frequency-scale, #time-scale).
    const pos = item.word.pos;
    const scale = pos === ROLE.adjective ? KIND_SCALE[detail.values["marker"] ?? ""] : pos ? DIGITLESS_SCALE[pos] : undefined;
    const ranked = detail.values["role"] === "scale" || detail.values["role"] === "equative";
    if (ranked && scale && item.word.family.kind === "number" && !/\d/.test(detail.values["number"] ?? "")) detail.values["scale"] = scale;
    recastShared(detail, here);
    return detail;
  });
  if (factor) {
    // *Twice as … as*: the factor counts the shared scale (comparatives.md, `npJoinClose.factor`).
    const amount = detailOf(wordKey(factor), factor, "amount", here.ctx.options.tables);
    const scale = out[out.length - 1];
    if (scale) scale.details = [...(scale.details ?? []), amount];
    else out.push(amount);
  }
  return out;
}

/** A whole-clause frame on a list's own join word (a binder, joins.md#everything-ua) keeps the word and hosts the list (rule 5). */
function hostOnJoin(term: Term, here: Here): void {
  if (term.kind !== "list") return;
  const joins = new Set([term.join, ...term.parts.map((p) => p.join)].filter((w): w is LexWord => !!w));
  for (const frame of here.reading.frames) {
    if (!frame.hosted && frame.words[0] && joins.has(frame.words[0])) frame.hosted = term;
  }
}

function sharedOf(joins: (LexWord | undefined)[], here: Here, noKind: ReadonlySet<LexWord> = new Set()): SharedRecord[] {
  const out: SharedRecord[] = [];
  // After a *no K* fence the shared word is the kind, as after `zual` (universals-domains.md#universals-domains-generics).
  for (const join of joins) if (join) out.push(...(here.ctx.shared.get(join) ?? []).map((r) => (noKind.has(join) ? { ...r, role: "kind" as const } : r)));
  for (const record of out) here.reading.links.push(link("shared", `shared:${record.role}`, [record.join], { shared: record }));
  return out;
}

type Part = { members: Term[]; join?: LexWord; values?: Record<string, string>; shared?: Detail[]; details?: Detail[] };

/**
 * A hooked join's bound (hooked-joins.md#hooked-joins): the hook says which members count, the ones in that relation
 * to the landmark, a `bl-` word after the join or, with `r`, the landmark the resolve stage binds.
 */
function boundOf(join: LexWord | undefined, landmark: LexWord | undefined, here: Here, clause: Clause): Detail | undefined {
  if (!join || join.family.kind !== "joinMarker" || !join.family.hook) return undefined;
  const hosted = landmark ? headTerm(landmark, here, clause) : here.ctx.anaphors.has(join) ? pronoun(join, here) : undefined;
  return { ...detailOf("word:hookedJoin", join, "bound", here.ctx.options.tables), construction: "word.hookedJoin", ...(landmark ? { words: [join, landmark] } : {}), ...(hosted ? { hosted } : {}) };
}

/**
 * A tag on **-l** or **-n** after a phrase in the same role, or a plain one on **-l** after a landmark, assigns it (tag-pronouns.md#naming-with-a-tag): its link keeps
 * the tag vowels in `values.tag` and the ending in `values.ending`, since they say which tag names what, and how.
 */
function tagLink(word: LexWord, here: Here): Link {
  const out = link("tag", "slot:tag", [word], { values: wordValues(word) });
  here.reading.links.push(out);
  return out;
}

function listTerm(parts: Part[], here: Here, bound?: Detail, shared: Detail[] = [], noKind: ReadonlySet<LexWord> = new Set()): Term {
  if (parts.length === 1 && parts[0]!.members.length === 1 && !parts[0]!.join && shared.length === 0) return parts[0]!.members[0]!;
  const joins = parts.map((p) => p.join);
  const join = [...joins].reverse().find((j) => j !== undefined);
  const members = parts.flatMap((p) => p.members);
  // A fill-ask join with no items is the blank itself (questions.md#fill-ask; `ask:fillAsk`).
  if (join && members.length === 0 && here.ctx.blanks.has(join)) {
    const blank: Term = { kind: "blank", word: join, values: wordValues(join), details: [...(bound ? [bound] : []), ...shared] };
    // *Who sees themself?* points back at whoever the blank asks for (pronouns.md#themself).
    if (!here.ctx.terms.has(join)) here.ctx.terms.set(join, blank);
    return blank;
  }
  // Each fence's join says what that fence does (joins.md#right-close), so each part keeps its join's values.
  for (const part of parts) if (part.join) part.values = wordValues(part.join);
  for (const part of parts) for (const marker of part.details ?? []) unpickOn(part, marker);
  const frames = listFrames(joins.filter((j) => !j || !noKind.has(j)), here);
  for (const j of noKind) noKindBinder(j, here);
  // A list closed by a `/z/`, `/d/` or `/b/` join on `-n` is one name over its items (set-joins.md#named-phrase-n,
  // proper-names.md#titled-phrases; `reading:namedList`): `values.title` is its role, as `titleLeft` is a titled hook's.
  const title = join?.ending === ENDING.named && members.length && join.family.kind === "joinMarker" && !join.family.hook && (join.pos === ROLE.subject || join.pos === ROLE.object || join.pos === ROLE.extraNoun) ? join.pos : undefined;
  const term: Term = {
    kind: "list",
    ...(join ? { join } : {}),
    members,
    shared: sharedOf(joins, here, noKind),
    values: join ? { ...(parts.find((p) => p.join === join)?.values ?? wordValues(join)), ...(title ? { title } : {}) } : {},
    parts,
    ...(frames.length ? { frames } : {}),
    ...(bound ? { bound } : {}),
    ...(shared.length ? { sharedDetails: shared } : {}),
  };
  hostOnJoin(term, here);
  for (const j of joins) if (j) here.ctx.lists.set(j, term);
  return term;
}

/** A stance word as a rank fence's comparee (comparatives.md § bars): a bar frame, with its hosted `/b/` and modifiers. */
function barTerm(unit: HUnit, here: Here, clause: Clause, holder?: HUnit): Term {
  const bar = thing(unit.word) as Extract<Term, { kind: "thing" }>;
  const frame = frameOf("slot:bar", unit.word, here);
  // The bar's role (`/th/` stance word or `/h/` adverb) and, for an ability word, its family (bars.md#bars,
  // stance-bars.md): the stem alone does not say which word stands there.
  if (unit.word.pos && !frame.values["pos"]) frame.values["pos"] = unit.word.pos;
  if (unit.word.family.kind === "x" && unit.word.family.xFamily === "ability") frame.values["built"] = "ability";
  // A holder seam word as a bar (bars.md#bars, holder.md#naming-a-holder: `thabemalazun`) is its host stance seen by
  // its holder: the host row's gloss, and the holder as the frame's party, as on a holder seam in the clause.
  if (unit.word.family.kind === "x" && unit.word.family.xFamily === "holder") {
    frame.values = { ...holderHostValues(unit.word, here.ctx.options.tables), ...frame.values, built: "holder" };
    const party = holderParty(unit.word, here);
    if (party) frame.party = party;
  }
  bar.frames = [frame];
  const box = detailOf("slot:bar", unit.word, "frame", here.ctx.options.tables);
  for (const w of unit.modifiers) modifier(w, here, box);
  // A holder word right before a PLAN or WANT bar (bars.md#bars: `theyomalazun thalom`) makes the bar that person's
  // and covers only that pair, so its frame is held in the bar's frame and never reaches the clause (rule 2).
  const held: Frame[] = [];
  if (holder) {
    readParts(holder, {
      word: (word) => held.push(holderFrame(word, here)),
      modifiers: noMeaning(here),
      hosted: noMeaning(here),
      closes: noMeaning(here),
    });
  }
  if (held.length || box.frames?.length) frame.inner = [...held, ...(box.frames ?? [])];
  if (box.details?.length) bar.details.push(...box.details);
  readParts(unit, {
    word: readBy("the bar itself"),
    modifiers: readBy("the box, above"),
    hosted: (slot) => (frame.hosted = hostedTerm(slot, here, clause, frame)),
    closes: noMeaning(here),
  });
  return bar;
}

/**
 * The kind itself (universals-domains.md#kind-reference): standalone `zuan` + the kind on shared `/ɡ/` names the kind
 * as one individual, so it reads as a named thing on the kind word, not a list and binding nothing
 * (`reading:kind`, kept in `values.reading`). Further shared words are the kind's own details; a tag after it names it.
 */
function kindReference(coord: NpCoord, here: Here, clause: Clause): Term | undefined {
  const part = coord.parts.length === 1 ? coord.parts[0]! : undefined;
  if (!part || !isKindReference(part) || part.joinModifiers?.length || part.landmark || part.factor) return undefined;
  if (part.join?.family.kind !== "joinMarker" || part.join.family.hook) return undefined;
  let details: Detail[] = [];
  readParts(part, {
    items: readBy("isKindReference, which takes no items"),
    join: readBy("the term's own join"),
    landmark: readBy("npTerm, above"),
    shared: (words) => (details = sharedDetails(words, here, clause)),
    joinModifiers: readBy("npTerm, above"),
    factor: readBy("npTerm, above"),
    tag: readBy("the tag link, below"),
  });
  const at = details.findIndex((d) => d.kind === "adjective" && d.words.length === 1 && d.words[0]!.pos === ROLE.adjective && !d.hosted);
  if (at < 0) return undefined;
  const kind = details[at]!;
  const word = kind.words[0]!;
  const term: Term = {
    ...(thing(word) as Extract<Term, { kind: "thing" }>),
    named: true,
    join: part.join,
    values: { ...termValues(word), reading: "kind" },
    details: [...(kind.details ?? []), ...details.filter((d) => d !== kind)],
    ...(kind.frames?.length ? { frames: kind.frames } : {}),
  };
  if (part.tag) tagLink(part.tag, here).tagged = term;
  here.ctx.lists.set(part.join, term);
  return term;
}

export function npTerm(coord: NpCoord, here: Here, clause: Clause): Term {
  const kind = kindReference(coord, here, clause);
  if (kind) return kind;
  let bound: Detail | undefined;
  const shared: Detail[] = [];
  const noKind = new Set(coord.parts.filter(isNoKindFence).map((part) => part.join!));
  const tags: { link: Link; last: boolean }[] = [];
  const parts = coord.parts.map((part) => {
    let members: Term[] = [];
    let marks: Detail[] = [];
    let own: Detail[] = [];
    readParts(part, {
      items: (items) => {
        members = items.map((item): Term => {
          if (item.kind === "package") return itemTerm(item.package, here, clause);
          if (item.kind === "island") return { kind: "clause", reading: readIsland(item.island, here) };
          return barTerm(item.bar, here, clause, item.holder);
        });
      },
      tag: (tag) => tags.push({ link: tagLink(tag, here), last: part === coord.parts.at(-1) }),
      joinModifiers: (words) => (marks = joinModifiers(words, part.join, here)),
      join: (join) => (bound = boundOf(join, part.landmark, here, clause) ?? bound),
      landmark: part.join ? readBy("the join's bound") : noMeaning(here),
      shared: (words) => (own = sharedDetails(words, here, clause, part.factor, !!part.join && noKind.has(part.join))),
      factor: readBy("sharedDetails, on the scale"),
    });
    shared.push(...own);
    return { members, ...(part.join ? { join: part.join } : {}), ...(own.length ? { shared: own } : {}), ...(marks.length ? { details: marks } : {}) };
  });
  const term = listTerm(parts, here, bound, shared, noKind);
  // A tag after the last fence names the whole list (tag-pronouns.md#naming-with-a-tag); after an inner fence it names
  // the group that fence closes, which is no term of its own.
  for (const tag of tags) if (tag.last) tag.link.tagged = term;
  return term;
}

export function gTerm(coord: AdjectiveCoord, here: Here, clause: Clause): Term {
  const shared: Detail[] = [];
  const parts = coord.parts.map((part) => {
    let marks: Detail[] = [];
    let own: Detail[] = [];
    let members: Term[] = [];
    readParts(part, {
      joinModifiers: (words) => (marks = joinModifiers(words, part.join, here)),
      shared: (words) => (own = sharedDetails(words, here, clause)),
      items: (items) => {
        members = items.map((item): Term => {
          if (item.kind === "island") return { kind: "clause", reading: readIsland(item.island, here) };
          const term = thing(item.adj.word);
          addDetails(term, [adjDetail(item.adj, here, clause)]);
          return term;
        });
      },
      join: readBy("the list term"),
    });
    shared.push(...own);
    return {
      ...(own.length ? { shared: own } : {}),
      members,
      ...(part.join ? { join: part.join } : {}),
      ...(marks.length ? { details: marks } : {}),
    };
  });
  return listTerm(parts, here, undefined, shared);
}

function verbTerm(word: LexWord, here: Here): Term {
  // A cite in the verb slot (`zazozon v[vezohul].`, spans.md#pos) is a quote term with its own readings, hosted by
  // its quote frame, as a cite in a role is ({@link spanTerm}).
  const family = word.family;
  if (family.kind === "writingSpan" && family.bracket === "[" && family.payload.trim() && !family.marks.includes("@") && !family.marks.includes("^@")) return spanTerm(word, here);
  const term = thing(word);
  const key = wordKey(word);
  if (term.kind === "thing" && classOf(key)?.cls.startsWith("frame:")) term.frames = [frameOf(key, word, here)];
  return term;
}

export function vpTerm(coord: VpCoord, here: Here, clause: Clause): Term {
  const shared: Detail[] = [];
  const parts = coord.parts.map((part) => {
    let own: Detail[] = [];
    const labels = new Map<LexWord, Detail>();
    const itemUnits = new Map<VpItem, { verb: VpItem; units: Unit[] }>();
    let marks: Detail[] = [];
    const sharedUnit = (unit: Unit): void => {
      const before = here.reading.claim.details.length;
      const landmark = here.pendingHook !== undefined;
      readUnit(unit, here, clause);
      // The role of the noun the joined verbs share, so the link says which role term it is; a hook's landmark fills none.
      if (unit.kind === "np" && !landmark) here.reading.links.push(link("verbShared", "reading:verbSharedNoun", [], { values: { part: unit.coord.level } }));
      // A shared `/h/` adverb after the join (`val bazozon hahunom`) stays a claim detail; the link names that detail,
      // so the shared word is told from an adverb before the subject, which covers every verb too.
      const adverbs = here.reading.claim.details.slice(before);
      if (unit.kind === ROLE.adverb && adverbs.length) here.reading.links.push(link("verbShared", "reading:verbSharedNoun", [], { values: { part: ROLE.adverb }, details: adverbs }));
    };
    const verbOf = (w: LexWord, at: Here): Term => {
      const term = verbTerm(w, at);
      const label = labels.get(w);
      if (label) addDetails(term, [label]);
      return term;
    };
    // Each item is a verb plus the words before it (verb-and-stance-joins.md#vp-clause-forms): an item with words of
    // its own is a nested reading whose verb is that verb.
    const memberOf = (w: VpItem): Term => {
      const own = itemUnits.get(w);
      // An island's verb is a reading of its own, as an island in a noun list is (scope-islands.md#scope-islands).
      const termOf = (at: Here): Term => (isIslandItem(w) ? { kind: "clause", reading: readIsland(w.island, at) } : verbOf(w, at));
      if (!own) return termOf(here);
      const item = readIsland(own, here, `v${itemVerbs(w)[0]?.at ?? 0}`);
      item.claim.verb = termOf({ ...here, reading: item });
      return { kind: "clause", reading: item };
    };
    let members: Term[] = [];
    readParts(part, {
      shared: (words) => shared.push(...(own = sharedDetails(words, here, clause))),
      sharedUnits: (units) => units.forEach(sharedUnit),
      // A label-reach verb's hosted `/b/` (label-seams.md#reach-vowels) nests on that verb's term: one place for the verb.
      hostedVerbs: (verbs) => {
        for (const { verb, hosted } of verbs) labels.set(verb, { ...detailOf("slot:hosted", verb, "hosted", here.ctx.options.tables), hosted: hostedTerm(hosted, here, clause) });
      },
      joinModifiers: (words) => (marks = joinModifiers(words, part.join, here)),
      itemUnits: (items) => items.forEach((item) => itemUnits.set(item.verb, item)),
      items: (items) => (members = items.map(memberOf)),
      join: readBy("the list term"),
    });
    return { members, ...(part.join ? { join: part.join } : {}), ...(own.length ? { shared: own } : {}), ...(marks.length ? { details: marks } : {}) };
  });
  return listTerm(parts, here, undefined, shared);
}
