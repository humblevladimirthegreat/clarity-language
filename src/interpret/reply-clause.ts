/**
 * A short reply read as its full sentence (fill-ask-jobs.md#short-replies): the reader rebuilds the sentence before as
 * a clause of the tree, the earlier clause with the reply's words put in, and reads the rebuilt clause as it reads any
 * clause (`replyReader`). The reply's reading is then the full sentence's, with its own frames, order pairs and terms;
 * nothing is copied from the earlier reading. A reply this file does not rebuild keeps the splice of `read-reply.ts`.
 *
 * - Which sentence (D2): the parser's window, `sentenceBeforeReply`; a reply before it already holds the clause it
 *   rebuilt, so a chain keeps building on the same clause.
 * - What carries (D3): every unit of the earlier clause but its `/th/` words (`carries`), except the one a lone `/w/`
 *   reply grades. The earlier turn's edge (its act word, its calls) is no unit of the clause; the reply's own edge
 *   frames the rebuilt clause.
 * - How the words combine (D5, N6): a verb, a noun in a filled role, a `/ɡ/` predicate, a restrictor and an ability
 *   word of the same key replace what the clause holds (`replacedBy`); everything else is added first in the clause,
 *   so the scope table orders it as it orders a word said there.
 * - Which clause (D8): a blank's filler goes where the blank is, inside a dependent or a clause-join member too, and
 *   the whole sentence is rebuilt; with no blank, the reply applies to the last main clause, which is rebuilt alone.
 * - A hook's blank (`el blar`, fill-ask-jobs.md#where) goes with its hook when a reply fills it: the reply's own hook
 *   and `bl-` word stand in its place, the hook with the job the earlier hook had.
 * - A reply of `vul` alone closes the rebuilt clause's verb list, as `vul` after the verb does; a denial the list
 *   already has is the one it replaces, so the reply agrees and never denies twice.
 * - A reply of `/w/` words alone (D6) puts them on its host, the one `wReplyHost` finds, as `/w/` words said before
 *   that word. A degree word replaces the host's degree word, and a restrictor its restrictor.
 * - A citation tied to a `zar`, `dar` or `bar` blank (questions.md#fill-ask) stands in the blank's place at the
 *   blank's letter.
 * - A reply of `om` + `bl-` alone (fill-ask-jobs.md#whose) goes to the one `om` + `bl-` the sentence before holds.
 *
 * The rebuilt clause holds the words of two sentences, so while it is read each word's position (`at`) is its place in
 * the rebuilt clause; the words get their own positions back after. A person word keeps the people of the sentence it
 * was said in (`Reading.people`).
 */
import { invariant } from "../assert.js";
import { sentenceBeforeReply, verblessKind, type VerblessContext } from "../parse/verbless.js";
import { clauseScopes, isWord, restrictorOccasions, wordsUnder } from "../parse/scope.js";
import type { Clause, GPackage, Hosted, HUnit, LexWord, ParseResult, Unit, VpCoord } from "../parse/types.js";
import { classOf } from "./classes.js";
import { wordKey, type Ctx } from "./read-context.js";
import { citedRole, hostOf, loneDenial, personTerms, POINTERS, userReply } from "./read-reply.js";
import type { Reading, ReadingId, Term } from "./types.js";
import { ENDING } from "../parse/ending-jobs.js";
import { SERIES } from "../parse/series-jobs.js";
import { ROLE, roleCode } from "../parse/role-jobs.js";

/** What a reply read as its full sentence carries: the reading of the sentence before, and the parts that sentence's words say. */
export type Carried = { from: ReadingId; parts: ReadonlySet<object> };

const CARRIED = new WeakMap<Reading, Carried>();

/**
 * What a reply read as its full sentence carries from the sentence before, or none for any other reading: its frames,
 * stance lists, details, and role, verb and predicate terms (a list's members too) with no word the reply said. The
 * realizer writes the rest (`saidPart`, src/realize/replies.ts).
 */
export function carriedOf(reading: Reading): Carried | undefined {
  return CARRIED.get(reading);
}

/** Gives a reading's normal copy what the reading carries (`normalize`, normalize.ts), each part as its copy. */
export function setCarried(reading: Reading, carried: Carried): void {
  CARRIED.set(reading, carried);
}

/** Whether a part of a reading holds a word, and none of `own`, along its parts (never through a pointer field). */
function allCarried(part: unknown, own: ReadonlySet<LexWord>): boolean {
  let words = 0;
  const seen = new Set<object>();
  const walk = (value: unknown): boolean => {
    if (value === null || typeof value !== "object" || seen.has(value)) return true;
    seen.add(value);
    if (isWord(value)) {
      words++;
      return !own.has(value);
    }
    if (Array.isArray(value)) return value.every(walk);
    return Object.entries(value).every(([key, child]) => POINTERS.has(key) || walk(child));
  };
  return walk(part) && words > 0;
}

/**
 * What the reader has read by word, while a rebuilt clause is read: a word of the rebuilt clause (`anew`) is read
 * again, so it counts as unread until then; until it is read, and for every other word, a lookup finds what the
 * sentences so far read, as a pronoun's antecedent that the rebuilt clause says later.
 */
class Reread<V> extends Map<LexWord, V> {
  constructor(
    private before: ReadonlyMap<LexWord, V>,
    private anew: ReadonlySet<LexWord>,
  ) {
    super();
  }
  override get(word: LexWord): V | undefined {
    return super.has(word) ? super.get(word) : this.before.get(word);
  }
  override has(word: LexWord): boolean {
    return super.has(word) || (!this.anew.has(word) && this.before.has(word));
  }
  /** What the rebuilt clause itself read from a word. */
  read(word: LexWord): V | undefined {
    return super.get(word);
  }
}

/** Reads one clause of a sentence body (`readClause`, read.ts). */
type ReadClause = (clause: Clause, utterance: number, body: number, id: ReadingId, ctx: Ctx) => Reading;

/** A word with the `/w/` words that grade it: an adjective, an `/h/` or `/th/` word, a hook. */
type Graded = { word: LexWord; modifiers: LexWord[] };

/** Whether a unit of the earlier clause carries into a reply (D3): not a `/th/` word. The turn's edge is no unit of the clause. */
function carries(unit: Unit): boolean {
  return !(unit.kind === ROLE.adverb && unit.unit.word.pos === ROLE.stance);
}

const byAt = (a: LexWord, b: LexWord): number => (a.at ?? 0) - (b.at ?? 0);

/** The words under a part of the tree, in spoken order. */
const spoken = (value: unknown): LexWord[] => [...wordsUnder(value)].sort(byAt);

const isRestrictor = (word: LexWord): boolean => wordKey(word).startsWith("lexReading:restrictor");

/** What a `/w/` word is on its host: a degree word, a restrictor, another frame, or another detail (`modifier`, read-terms.ts). */
function gradeKind(word: LexWord): "degree" | "restrictor" | "frame" | "detail" {
  if (isRestrictor(word)) return "restrictor";
  const cls = classOf(wordKey(word))?.cls;
  if (cls?.startsWith("frame:")) return "frame";
  return !cls || cls === "detail:degree" ? "degree" : "detail";
}

/** A plain `u` / `l` join word (`vul`): a denial, with no hook. */
const isDenial = (word: LexWord | undefined): boolean =>
  word?.family.kind === "joinMarker" && word.family.series === SERIES.not && word.ending === ENDING.concrete && !word.family.hook;

/** The members of a clause's clause join, in order. */
function membersOf(clause: Clause): Clause[] {
  return clause.units.flatMap((unit) => (unit.kind === "clauseCoord" ? [unit.coord.first, ...unit.coord.links.map((link) => link.clause)].flatMap((member) => (member ? [member] : [])) : []));
}

/**
 * The clause a reply with no blank applies to (D8), under the clauses that hold it: the last member of a clause join,
 * through nested joins. A lone `/w/` reply's host word in an earlier member picks that member instead (D6).
 */
function mainChain(clause: Clause, host?: LexWord): Clause[] {
  const members = membersOf(clause);
  const held = host ? members.find((member) => wordsUnder(member).has(host)) : undefined;
  const next = held ?? members.at(-1);
  return next ? [clause, ...mainChain(next, host)] : [clause];
}

/** Where a unit sits: the unit, its unit list, and its place in it. */
type UnitAt = { unit: Unit; units: Unit[]; index: number };

/** The innermost unit under `root` that holds `word`. */
function unitOf(root: unknown, word: LexWord): UnitAt | undefined {
  let found: UnitAt | undefined;
  const walk = (value: unknown, at: UnitAt | undefined): boolean => {
    if (value === null || typeof value !== "object") return false;
    if (isWord(value)) {
      if (value !== word) return false;
      found = at;
      return true;
    }
    if (Array.isArray(value)) return value.some((item) => walk(item, at));
    return Object.entries(value).some(([key, child]) =>
      key === "units" && Array.isArray(child) ? (child as Unit[]).some((unit, index) => walk(unit, { unit, units: child as Unit[], index })) : walk(child, at),
    );
  };
  walk(root, undefined);
  return found;
}

/** Each part of the tree under `value` that passes `test`, never inside a word. */
function nodesWhere<T extends object>(value: unknown, test: (node: object) => node is T, out: T[] = []): T[] {
  if (value === null || typeof value !== "object" || isWord(value)) return out;
  if (!Array.isArray(value) && test(value)) out.push(value);
  for (const child of Array.isArray(value) ? value : Object.values(value)) nodesWhere(child, test, out);
  return out;
}

const isGraded = (node: object): node is Graded => isWord((node as Graded).word ?? {}) && Array.isArray((node as Graded).modifiers);

/**
 * `value` with each part `puts` names swapped for what it names, along the path that reaches it; every branch off that
 * path stays the same object, so the earlier sentence's tree stays as it was parsed. A unit put as a list of units is
 * spliced into its unit list, and an empty list takes it out.
 */
function edit<T>(value: T, puts: ReadonlyMap<object, unknown>): T {
  if (value === null || typeof value !== "object" || isWord(value)) return value;
  if (puts.has(value)) return puts.get(value) as T;
  if (Array.isArray(value)) {
    let changed = false;
    const out: unknown[] = [];
    for (const item of value) {
      const next: unknown = edit(item, puts);
      if (next !== item) changed = true;
      if (Array.isArray(next) && !Array.isArray(item)) out.push(...next);
      else out.push(next);
    }
    return (changed ? out : value) as T;
  }
  let out: Record<string, unknown> | undefined;
  for (const [key, child] of Object.entries(value)) {
    const next: unknown = edit(child, puts);
    if (next !== child) (out ??= { ...(value as Record<string, unknown>) })[key] = next;
  }
  return (out ?? value) as T;
}

/** A reply's units by what they fill: a hook with its `bl-` phrase is one group, on the phrase's letter. */
function groupsOf(units: readonly Unit[]): { units: Unit[]; letter?: string }[] {
  const out: { units: Unit[]; letter?: string }[] = [];
  for (let i = 0; i < units.length; i++) {
    const unit = units[i]!;
    const next = units[i + 1];
    if (unit.kind === "hook" && next?.kind === "np" && spoken(next)[0]?.bl) {
      out.push({ units: [unit, next], letter: roleCode(next.coord.level) });
      i++;
      continue;
    }
    // A group's letter is its role's code, which a blank's role is matched by (forms-job-role-letters-rows removes this).
    const role = unit.kind === "vp" ? ROLE.verb : unit.kind === "predicate" || unit.kind === "gCoord" ? ROLE.adjective : unit.kind === ROLE.adverb ? unit.unit.word.pos : undefined;
    const letter = unit.kind === "np" ? roleCode(unit.coord.level) : role === undefined ? undefined : roleCode(role);
    out.push({ units: [unit], ...(letter ? { letter } : {}) });
  }
  return out;
}

/**
 * The units of `clause` that the reply's added units (`said`) replace (D5): a verb, a noun in a filled role, a `/ɡ/`
 * predicate, a restrictor with its occasion list, and an ability word of the same key. A `bl-` phrase after a hook is
 * no role, so it replaces nothing and is never replaced.
 */
function replacedBy(clause: Clause, said: readonly Unit[]): Unit[] {
  const roles = new Set<string>();
  const ables = new Set<string>();
  let verb = false;
  let predicate = false;
  let restricts = false;
  for (const unit of said) {
    if (unit.kind === "np" && !spoken(unit)[0]?.bl) roles.add(unit.coord.level);
    else if (unit.kind === "vp") verb = true;
    else if (unit.kind === "predicate" || unit.kind === "gCoord") predicate = true;
    else if (unit.kind === ROLE.adverb && isRestrictor(unit.unit.word)) restricts = true;
    else if (unit.kind === ROLE.adverb && unit.unit.word.reading === "ability") ables.add(wordKey(unit.unit.word));
  }
  const occasions = restrictorOccasions(clause.units);
  const listed = new Set<LexWord>();
  const gone = clause.units.filter((unit) => {
    if (unit.kind === "np") return !spoken(unit)[0]?.bl && roles.has(unit.coord.level);
    if (unit.kind === "vp") return verb;
    if (unit.kind === "predicate" || unit.kind === "gCoord") return predicate;
    if (unit.kind !== ROLE.adverb) return false;
    const word = unit.unit.word;
    if (restricts && isRestrictor(word)) {
      for (const occasion of occasions.get(word) ?? []) listed.add(occasion);
      return true;
    }
    return word.reading === "ability" && ables.has(wordKey(word));
  });
  return [...gone, ...clause.units.filter((unit) => unit.kind === ROLE.adverb && listed.has(unit.unit.word))];
}

/** What a rebuild collects: the parts to swap, and the place in the rebuilt clause of each word put in. */
type Build = { puts: Map<object, unknown>; keys: Map<LexWord, number> };

/** Give `words`, in order, places between two positions of the earlier clause. */
function place(build: Build, words: readonly LexWord[], from: number, to: number): void {
  words.forEach((word, i) => build.keys.set(word, from + ((to - from) * (i + 1)) / (words.length + 1)));
}

/**
 * Put a reply's filler units (`group`) where `blank` sits under `root`; false when the tree has no place for them. The
 * blank's own phrase, verb list, predicate or `/h/` word goes whole, as a role's term does; an adjective asked on a
 * noun (`gar`) takes the reply's one adjective, and a hosted `/b/` the reply's one noun.
 */
function fill(build: Build, root: Clause, blank: LexWord, group: readonly Unit[]): boolean {
  const at = unitOf(root, blank);
  if (!at) return false;
  const { unit, units, index } = at;
  const here = blank.at ?? 0;
  const put = (target: object, value: unknown): true => {
    build.puts.set(target, value);
    place(build, spoken(group), here - 0.5, here + 0.5);
    return true;
  };
  if (unit.kind === "np" && unit.coord.parts.some((part) => part.join === blank || part.items.some((item) => item.kind === "package" && item.package.head === blank))) {
    let fillers = [...group];
    const [first] = fillers;
    const before = units[index - 1];
    // A hook's blank goes with its hook: the reply's hook stands where the earlier one stood, with its job.
    if (first?.kind === "hook" && before?.kind === "hook") {
      build.puts.set(before, { ...before, word: first.word, modifiers: first.modifiers });
      fillers = fillers.slice(1);
    }
    const level = unit.coord.level;
    return put(unit, fillers.map((filler) => (filler.kind === "np" && filler.coord.level !== level ? { ...filler, coord: { ...filler.coord, level } } : filler)));
  }
  if (unit.kind === "vp" && blank.pos === ROLE.verb) return put(unit, [...group]);
  if (unit.kind === "gCoord" && blank.pos === ROLE.adjective) return put(unit, [...group]);
  if (unit.kind === "predicate" && unit.adj.word === blank) return put(unit, [...group]);
  if (unit.kind === ROLE.adverb && unit.unit.word === blank) return put(unit, [...group]);
  const [only, ...more] = group;
  if (!only || more.length) return false;
  if (blank.pos === ROLE.adjective && only.kind === "predicate") {
    const [asked] = nodesWhere(unit, (node): node is GPackage => isGraded(node) && node.word === blank);
    return asked ? put(asked, only.adj) : false;
  }
  if (only.kind !== "np") return false;
  const [slot] = nodesWhere(unit, (node): node is Hosted => (node as Hosted).bound === blank);
  const [part, ...parts] = only.coord.parts;
  const [item, ...items] = part?.items ?? [];
  const noun = !parts.length && !items.length && !part?.join && item?.kind === "package" && !item.package.glAdjs.length && !item.package.tag && !item.package.adjCoord ? item.package : undefined;
  if (!slot || !noun) return false;
  return put(slot, { ...slot, bound: noun.head, ...(noun.adjs.length ? { adjs: [...(slot.adjs ?? []), ...noun.adjs] } : {}) });
}

/** A verb list closed by a reply's `vul`, as `vul` after it closes it: a denial it already ends in is the one replaced. */
function denied(build: Build, coord: VpCoord, vul: LexWord): VpCoord {
  const last = coord.parts.at(-1)!;
  const rest = coord.parts.slice(0, -1);
  if (isDenial(last.join)) {
    build.keys.set(vul, last.join?.at ?? 0);
    return { parts: [...rest, { ...last, join: vul }] };
  }
  build.keys.set(vul, (spoken(coord).at(-1)?.at ?? 0) + 0.5);
  // A joined list is denied whole, as written with the denial after its join (`val vul`).
  return last.join ? { parts: [...coord.parts, { items: [], join: vul, shared: [] }] } : { parts: [...rest, { ...last, join: vul }] };
}

/** Each body's words by the sentence that said them: a turn's edge words are its first sentence's. */
function homes(result: ParseResult, text: string): Map<LexWord, ReadingId> {
  const out = new Map<LexWord, ReadingId>();
  result.utterances.forEach((utterance, ui) => {
    for (const word of wordsUnder(utterance.left)) out.set(word, `${text}:${ui}.0`);
    utterance.bodies.forEach((body, bi) => {
      for (const word of wordsUnder(body)) out.set(word, `${text}:${ui}.${bi}`);
    });
  });
  return out;
}

/**
 * Reads a short reply as its full sentence. The returned function takes each sentence body in text order with its
 * reading as said (`reply`), and gives the reading of the rebuilt clause, or none for a sentence that is no short
 * reply and for a reply it leaves to the splice (`rebuildReplies`, read-reply.ts): a lone `vul` after a claim with no
 * verb, a reply after one the splice rebuilt, and a reply whose words have no place in the tree. `marks` are the
 * lengths of `ctx.pairings` and `ctx.shares` before the body was read as said: what that reading added goes, since the
 * rebuilt reading holds those words.
 */
export function replyReader(result: ParseResult, ctx: Ctx, read: ReadClause): (ui: number, bi: number, reply: Reading, marks: { pairings: number; shares: number }) => Reading | undefined {
  const info = result.resolve;
  const context: VerblessContext = { shared: info?.shared ?? [], goodbyes: info?.goodbyes ?? [] };
  const byId = new Map<ReadingId, Reading>();
  /** The clause each reply rebuilt: what a later reply builds on. */
  const rebuilt = new Map<ReadingId, Clause>();
  /** The replies read as said, which the splice may rebuild: no tree holds what they say. */
  const asSaid = new Set<ReadingId>();
  let saidIn: Map<LexWord, ReadingId> | undefined;
  /** Whether the body `clauseFor` last looked at is a reply, rebuilt or not. */
  let isReply = false;

  const clauseFor = (ui: number, bi: number, reply: Reading): { root: Clause; build: Build; base: Reading } | undefined => {
    const body = result.utterances[ui]!.bodies[bi]!;
    if (!body.punct) return undefined;
    const kind = verblessKind(result.utterances, context, ui, bi);
    const answer = bi === 0 ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "sameRole") : undefined;
    const before = sentenceBeforeReply(result.utterances, context.goodbyes, ui, bi);
    const base = before && byId.get(`${ctx.text}:${before.utteranceIndex}.${before.bodyIndex ?? 0}`);
    const citation = bi === 0 && !answer && base ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "citation") : undefined;
    const cited = citation && base && citedRole(base, citation.blanks) ? citation : undefined;
    const vul = kind === undefined && !answer ? loneDenial(reply) : undefined;
    if (!(kind === "shortReply" || (kind === undefined && answer) || vul || cited)) return undefined;
    isReply = true;
    if (!before || !base || asSaid.has(base.id)) return undefined;
    const src = rebuilt.get(base.id) ?? result.utterances[before.utteranceIndex]!.bodies[before.bodyIndex ?? 0]!.clause;
    const build: Build = { puts: new Map(), keys: new Map() };
    const units = body.clause.units;
    const lead: Unit[] = [];
    let chain = [src];
    const host = body.wReply ? hostOf(result, context, ui, bi, body.wReply) : undefined;

    if (vul) {
      chain = mainChain(src);
      const verb = chain.at(-1)!.units.filter((unit) => unit.kind === "vp").at(-1);
      // A claim with no verb: the reply denies its predicate, with a join word the reply never said (the splice).
      if (verb?.kind !== "vp" || !vul.join) return undefined;
      build.puts.set(verb, { ...verb, coord: denied(build, verb.coord, vul.join) });
    } else if (kind === "shortReply" && userReply(reply, ctx.options.tables)) {
      const [hook, noun, ...more] = units;
      const slots = nodesWhere(src, (node): node is { units: Unit[] } => Array.isArray((node as { units?: unknown }).units)).flatMap((list) =>
        list.units.flatMap((unit, i) => (unit.kind === "hook" && unit.job === "genitive" && list.units[i + 1]?.kind === "np" ? [{ hook: unit, noun: list.units[i + 1]! }] : [])),
      );
      // With no single `om` + `bl-` before it (`genitiveHost`), the reply stays as it was read; the reader never picks one.
      const [slot, ...others] = slots;
      if (!slot || others.length || hook?.kind !== "hook" || noun?.kind !== "np" || more.length) return undefined;
      build.puts.set(slot.hook, { ...slot.hook, word: hook.word, modifiers: hook.modifiers });
      build.puts.set(slot.noun, noun);
      const here = slot.hook.word.at ?? 0;
      place(build, spoken(units), here - 0.5, here + 0.5);
    } else {
      const blanks = cited ? cited.blanks : (answer?.blanks ?? []);
      // D-80: a `/w/` reply with no single host stays as it was read; the reader never picks one.
      if (body.wReply && !host) return undefined;
      const hostWord = host?.kind === "word" ? host.word : undefined;
      if (blanks[0] && unitOf(src, blanks[0])) {
        const letters = new Set(blanks.map((blank) => blank.pos));
        const fillers = new Map<LexWord, Unit[]>();
        let last: LexWord | undefined;
        let between: Unit[] = [];
        for (const group of groupsOf(units)) {
          const blank = cited ? blanks[0] : blanks.find((b) => group.letter !== undefined && b.pos !== undefined && roleCode(b.pos) === group.letter && letters.has(b.pos));
          // A word with no letter between two fillers of one blank is part of the answer (`zazozon ewem zahelan.`).
          if (!blank && last && group.letter === undefined) {
            between.push(...group.units);
            continue;
          }
          if (blank) fillers.set(blank, [...(fillers.get(blank) ?? []), ...(blank === last ? between : []), ...group.units]);
          if (!blank || blank !== last) lead.push(...between);
          if (!blank) lead.push(...group.units);
          between = [];
          last = blank;
        }
        lead.push(...between);
        for (const [blank, group] of fillers) if (!fill(build, src, blank, group)) return undefined;
      } else {
        chain = mainChain(src, hostWord);
        lead.push(...units);
      }
      if (body.wReply && host) {
        const main = chain.at(-1)!;
        const asked = [...wordsUnder(src)].find((word) => word.pos === ROLE.nextDescriber && ctx.blanks.has(word));
        const target: Graded | undefined =
          host.kind === "word"
            ? nodesWhere(src, (node): node is Graded => isGraded(node) && node.word === host.word)[0]
            : host.kind === "predicate"
              ? (main.units.flatMap((unit) => (unit.kind === "predicate" ? [unit.adj] : []))[0] ?? main.predicateAdj)
              : asked && nodesWhere(src, (node): node is Graded => isGraded(node) && node.modifiers.includes(asked))[0];
        // A `/w/` word before a `/th/` word has no place in a clause, so that reply keeps the splice.
        const graded = hostWord?.pos === ROLE.stance ? undefined : target;
        if (!graded) return undefined;
        // A degree word replaces the one its host has (very-and-slightly.md), and a restrictor the restrictor, as in a clause.
        const kinds = new Set<string>(body.wReply.map(gradeKind).filter((k) => k === "degree" || k === "restrictor"));
        const modifiers = [...graded.modifiers.filter((word) => word !== asked && !kinds.has(gradeKind(word))), ...body.wReply];
        build.puts.set(graded, { ...graded, modifiers });
        const here = graded.word.at ?? 0;
        place(build, body.wReply, here - 0.5, here - 0.1);
      }
    }

    const main = chain.at(-1)!;
    for (const clause of chain) {
      for (const unit of clause.units) if (!carries(unit) && !(unit.kind === ROLE.adverb && host?.kind === "word" && unit.unit.word === host.word) && !build.puts.has(unit)) build.puts.set(unit, []);
    }
    for (const unit of replacedBy(main, lead)) if (!build.puts.has(unit)) build.puts.set(unit, []);
    // The frames over the whole join carry too: the `/h/` words of the clauses that hold the main clause.
    const above = chain.slice(0, -1).flatMap((clause) => clause.units.filter((unit) => unit.kind === ROLE.adverb));
    const first = spoken(main)[0]?.at ?? 0;
    place(build, lead.flatMap(spoken), first - 0.9, first - 0.1);
    const edited = edit(main, build.puts);
    // The reply's own dependent, the sentence that fills its stand-in, comes with it; a clause holds one.
    const dependent = body.clause.dependent;
    if (dependent && edited.dependent) return undefined;
    if (dependent) place(build, spoken(dependent), 1e9, 1e9 + 1);
    const rootUnits = [...edit(above, build.puts), ...lead, ...edited.units];
    // An `/h/` word right before a restrictor is its occasion (restrictors.md#only-when-never-hal): a reply's word put
    // first must not join the earlier sentence's restrictor, nor an earlier word the reply's, so that reply keeps the splice.
    const added = new Set(lead.flatMap(spoken));
    for (const [restrictor, occasions] of restrictorOccasions(rootUnits)) if (occasions.some((word) => added.has(word) !== added.has(restrictor))) return undefined;
    return { root: { ...edited, units: rootUnits, ...(dependent ? { dependent } : {}) }, build, base };
  };

  return (ui, bi, reply, marks) => {
    isReply = false;
    const found = clauseFor(ui, bi, reply);
    byId.set(reply.id, reply);
    const utterance = result.utterances[ui]!;
    const body = utterance.bodies[bi]!;
    if (!found) {
      if (isReply) asSaid.add(reply.id);
      return undefined;
    }
    const { root, build, base } = found;
    const own = new Set<LexWord>([...wordsUnder(utterance.left), ...wordsUnder(body)]);
    const words = [...wordsUnder(root)];
    for (const word of words) invariant(!own.has(word) || build.keys.has(word), () => `${reply.id}: the reply's word ${word.raw} has no place in the rebuilt clause`);
    const key = (word: LexWord): number => build.keys.get(word) ?? word.at ?? 0;
    words.sort((a, b) => key(a) - key(b));
    const start = Math.min(...[...wordsUnder(body.clause), ...(body.wReply ?? [])].map((word) => word.at ?? 0));
    const was = words.map((word) => word.at);
    const now = new Map(words.map((word, i) => [word.at, start + i]));
    const closers = nodesWhere(root, (node): node is HUnit & { closes: number[] } => Array.isArray((node as HUnit).closes));
    const closed = closers.map((unit) => unit.closes);
    // Only the reply's own tone marks frame it; a carried word's mark colored the sentence that said it.
    const tones = (info?.tones ?? []).filter((tone) => tone.words[0] !== undefined && own.has(tone.words[0]));
    const anew = new Set(words);
    const [terms, lists, hookHosts] = [new Reread(ctx.terms, anew), new Reread(ctx.lists, anew), new Reread(ctx.hookHosts, anew)];
    const inner: Ctx = { ...ctx, dependents: new Map(), terms, lists, hookHosts };
    ctx.pairings.length = marks.pairings;
    ctx.shares.length = marks.shares;
    let reading: Reading;
    try {
      words.forEach((word, i) => (word.at = start + i));
      closers.forEach((unit) => (unit.closes = unit.closes.map((at) => now.get(at) ?? at)));
      const scopes = clauseScopes([{ ...utterance, bodies: [{ ...body, clause: root }] }], ctx.options.tables, ctx.blanks, tones);
      inner.scopes = new Map(scopes.map((scope) => [scope.clause, { ...scope, utteranceIndex: ui }]));
      reading = read(root, ui, bi, reply.id, inner);
    } finally {
      words.forEach((word, i) => {
        const at = was[i];
        if (at === undefined) delete word.at;
        else word.at = at;
      });
      closers.forEach((unit, i) => (unit.closes = closed[i]!));
    }
    // A later sentence's pronoun finds the reply's own words in the rebuilt reading, and a carried word where it was said.
    for (const word of own) {
      const term = terms.read(word);
      if (term) ctx.terms.set(word, term);
      const list = lists.read(word);
      if (list) ctx.lists.set(word, list);
      const hooked = hookHosts.read(word);
      if (hooked) ctx.hookHosts.set(word, hooked);
    }
    // D3: a person term keeps the people of the sentence its word was said in.
    saidIn ??= homes(result, ctx.text);
    const people = new Map<Term, ReadingId>();
    for (const term of personTerms([reading.frames, reading.claim])) people.set(term, ("word" in term && saidIn.get(term.word)) || reply.id);
    if (people.size) reading.people = people;
    // A turn's edge words are its first sentence's: a later sentence of the turn carries their frames, and says its body.
    const said = bi === 0 ? own : wordsUnder(body);
    const claimed = [reading.claim.verb, ...Object.values(reading.claim.roles), ...reading.claim.predicate].flatMap((term) => (!term ? [] : term.kind === "list" ? [term, ...term.members] : [term]));
    const parts = [...reading.frames, ...(reading.stanceLists ?? []), ...reading.claim.details, ...claimed].filter((part) => allCarried(part, said));
    CARRIED.set(reading, { from: base.id, parts: new Set<object>(parts) });
    rebuilt.set(reply.id, root);
    byId.set(reply.id, reading);
    return reading;
  };
}
