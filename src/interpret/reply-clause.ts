/**
 * A short reply read as its full sentence (fill-ask-jobs.md#short-replies): the reader rebuilds the sentence before as
 * a clause of the tree, the earlier clause with the reply's words put in, and reads the rebuilt clause as it reads any
 * clause (`replyReader`). The reply's reading is then the full sentence's, with its own frames, order pairs and terms;
 * nothing is copied from the earlier reading. A reply this file does not rebuild keeps the splice of `read-reply.ts`.
 *
 * - Which sentence (D2): the parser's window, `sentenceBeforeReply`; a reply before it already holds the clause it
 *   rebuilt, so a chain keeps building on the same clause.
 * - What carries (D3): every unit of the earlier clause but its `/th/` words (`carries`), except the one a lone `/w/`
 *   reply grades and a *should* that a question asks about (`askedShoulds`, read-reply.ts), which stays the asker's. The earlier turn's edge (its act word, its calls) is no unit of the clause; the reply's own edge
 *   frames the rebuilt clause.
 * - How the words combine (D5, N6): a verb, a noun in a filled role, a `/ɡ/` predicate, a restrictor, an ability word of
 *   the same key and a *should* replace what the clause holds (`replacedBy`); everything else is added first in the clause,
 *   so the scope table orders it as it orders a word said there.
 * - Which clause (D8): a blank's filler goes where the blank is, inside a dependent or a clause-join member too, and
 *   the whole sentence is rebuilt; with no blank, the reply applies to the last main clause, which is rebuilt alone.
 * - A hook's blank (`el blar`, fill-ask-jobs.md#where) goes with its hook when a reply fills it: the reply's own hook
 *   and `bl-` word stand in its place, the hook with the job the earlier hook had.
 * - A `vul` in a reply closes the rebuilt clause's verb list, as `vul` after the verb does; a denial the list already has
 *   is the one it replaces, so the reply agrees and never denies twice. The words beside it (`zalazun vul.`, *Alazun
 *   doesn't*; `vul hanurul.`, *not at night*) go in as any reply's do (`besideVul`). After a claim with no verb, the
 *   reply with its words is rebuilt first, and then its predicate is denied in the reading (`denyRebuilt`, read-reply.ts).
 * - A reply of `/w/` words alone (D6) puts them on its host, the one `wReplyHost` finds, as `/w/` words said before
 *   that word. A degree word replaces the host's degree word, and a restrictor its restrictor.
 * - A citation tied to a `zar`, `dar` or `bar` blank (questions.md#fill-ask) stands in the blank's place at the
 *   blank's role.
 * - A citation that answers *how many* (digitless-exponents.md#how-many) or *how many times*: its number stands in the
 *   blank's place, or its counted noun in the asked noun's (`fillCount`).
 * - A reply of `om` + `bl-` alone (fill-ask-jobs.md#whose) goes to the one `om` + `bl-` the sentence before holds.
 *
 * The rebuilt clause holds the words of two sentences, so while it is read each word's position (`at`) is its place in
 * the rebuilt clause; the words get their own positions back after. A person word keeps the people of the sentence it
 * was said in (`Reading.people`). Where each unit of the reply went is recorded as it is placed (`Build.units`,
 * reply-record.ts).
 */
import { invariant } from "../assert.js";
import { clauseUnitLists, isScaleShared, isSharedHUnit } from "../parse/ast-walk.js";
import { markClauseHookHosts, type HookUnit } from "../parse/hook-host.js";
import { actWord, isCommandAct } from "../parse/series.js";
import { sentenceBeforeReply, verblessKind, type VerblessContext } from "../parse/verbless.js";
import { clauseScopes, isWord, restrictorOccasions, wordsUnder } from "../parse/scope.js";
import { isDigitlessNumberBlank } from "../parse/resolve.js";
import type { Clause, AdjectivePackage, Hosted, HUnit, LexWord, NpPackage, ParseResult, Unit, VpCoord } from "../parse/types.js";
import { classOf } from "./classes.js";
import { stemOf, wordKey, type Ctx } from "./read-context.js";
import { aboutOwnNo, askedShoulds, citedRole, deniable, denyRebuilt, hostOf, isShould, loneDenial, personTerms, underNo, userReply } from "./read-reply.js";
import { groupsOf, recordReply, spoken, type SaidUnit } from "./reply-record.js";
import type { Claim, Reading, ReadingId, Term } from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";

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
type Graded = { word: LexWord; modifiers: LexWord[]; hosted?: Hosted | undefined };

/** Whether a unit of the earlier clause carries into a reply (D3): of its `/th/` words only an asked *should* (`shoulds`). The turn's edge is no unit of the clause. */
function carries(unit: Unit, shoulds: ReadonlySet<LexWord>): boolean {
  return !(unit.kind === ROLE.adverb && unit.unit.word.pos === ROLE.stance) || shoulds.has(unit.unit.word);
}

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

/**
 * The units of `clause` that the reply's added units (`said`) replace (D5): a verb, a noun in a filled role, a `/ɡ/`
 * predicate, a restrictor with its occasion list, an ability word of the same key, and for a *should* the ones that carry
 * (`shoulds`). A `bl-` phrase after a hook is no role, so it replaces nothing and is never replaced.
 */
function replacedBy(clause: Clause, said: readonly Unit[], shoulds: ReadonlySet<LexWord>): Unit[] {
  const roles = new Set<string>();
  const ables = new Set<string>();
  let verb = false;
  let predicate = false;
  let restricts = false;
  let advises = false;
  for (const unit of said) {
    if (unit.kind === "np" && !spoken(unit)[0]?.bl) roles.add(unit.coord.level);
    else if (unit.kind === "vp") verb = true;
    else if (unit.kind === "predicate" || unit.kind === "adjectiveCoord") predicate = true;
    else if (unit.kind === ROLE.adverb && isRestrictor(unit.unit.word)) restricts = true;
    else if (unit.kind === ROLE.adverb && unit.unit.word.reading === "ability") ables.add(wordKey(unit.unit.word));
    else if (unit.kind === ROLE.adverb && isShould(unit.unit.word)) advises = true;
  }
  const occasions = restrictorOccasions(clause.units);
  const listed = new Set<LexWord>();
  const gone = clause.units.filter((unit) => {
    if (unit.kind === "np") return !spoken(unit)[0]?.bl && roles.has(unit.coord.level);
    if (unit.kind === "vp") return verb;
    if (unit.kind === "predicate" || unit.kind === "adjectiveCoord") return predicate;
    if (unit.kind !== ROLE.adverb) return false;
    const word = unit.unit.word;
    if (restricts && isRestrictor(word)) {
      for (const occasion of occasions.get(word) ?? []) listed.add(occasion);
      return true;
    }
    if (advises && shoulds.has(word)) return true;
    return word.reading === "ability" && ables.has(wordKey(word));
  });
  return [...gone, ...clause.units.filter((unit) => unit.kind === ROLE.adverb && listed.has(unit.unit.word))];
}

/** What a rebuild collects: the parts to swap, the place in the rebuilt clause of each word put in, and where each unit of the reply went. */
type Build = { puts: Map<object, unknown>; keys: Map<LexWord, number>; units: SaidUnit[] };

/** Give `words`, in order, places between two positions of the earlier clause. */
function place(build: Build, words: readonly LexWord[], from: number, to: number): void {
  words.forEach((word, i) => build.keys.set(word, from + ((to - from) * (i + 1)) / (words.length + 1)));
}

/** A `/h/` unit's word and what it hosts, or a predicate's; none for any other unit. */
function hostIn(unit: Unit | undefined): Graded | undefined {
  if (unit?.kind === ROLE.adverb) return unit.unit;
  return unit?.kind === "predicate" ? unit.adj : undefined;
}

/** Whether a reply's one unit says again the word `blank` completes, with a noun of its own (`hewem bladozal` after `hewem blar`; fill-ask-jobs.md#how). */
function saysHostAgain(root: Clause, blank: LexWord, group: readonly Unit[]): boolean {
  const said = group.length === 1 ? hostIn(group[0]) : undefined;
  const [asked] = nodesWhere(root, (node): node is Graded => isGraded(node) && node.hosted?.bound === blank);
  return !!said?.hosted?.bound.bl && !!asked && asked.word.pos === said.word.pos && wordKey(asked.word) === wordKey(said.word);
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
  if (unit.kind === "adjectiveCoord" && blank.pos === ROLE.adjective) return put(unit, [...group]);
  if (unit.kind === "predicate" && unit.adj.word === blank) return put(unit, [...group]);
  if (unit.kind === ROLE.adverb && unit.unit.word === blank) return put(unit, [...group]);
  const [only, ...more] = group;
  if (!only || more.length) return false;
  // The word the blank completes, said again with its own noun, takes the place of the two.
  if (saysHostAgain(root, blank, group)) {
    if (hostIn(unit)?.hosted?.bound === blank) return put(unit, [only]);
    const [asked] = nodesWhere(unit, (node): node is Graded => isGraded(node) && node.hosted?.bound === blank);
    return asked ? put(asked, hostIn(only)) : false;
  }
  if (blank.pos === ROLE.adjective && only.kind === "predicate") {
    const [asked] = nodesWhere(unit, (node): node is AdjectivePackage => isGraded(node) && node.word === blank);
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

/**
 * The word that asks *how many* or *how many times* (`grar`, digitless-exponents.md#how-many; `hrar`), where `blank` is one:
 * a number with no digits on `/ɡ/` or `/h/`.
 */
function countAsked(root: Clause, blank: LexWord | undefined): Graded | undefined {
  if (!blank || (blank.pos !== ROLE.adjective && blank.pos !== ROLE.adverb) || !isDigitlessNumberBlank(blank)) return undefined;
  return nodesWhere(root, (node): node is Graded => isGraded(node) && node.word === blank)[0];
}

const isNounPhrase = (node: object): node is NpPackage => isWord((node as NpPackage).head ?? {}) && Array.isArray((node as NpPackage).glAdjs);

/**
 * Put a citation that answers *how many* (`asked`) in its place. A number alone stands where the blank does (`yal ragel.`).
 * So does the number of a reply that says the asked noun again with nothing else on it, and its noun stands for the asked
 * one (*one dog* after *how many dogs*): what the question says of that noun stays. Any other counted noun takes the place
 * of the whole phrase that holds the blank: *three cats* says nothing of the dogs asked about. False for a reply that is
 * no one plain phrase, and for a noun with no asked phrase to stand for.
 */
function fillCount(build: Build, root: Clause, asked: Graded, group: readonly Unit[]): boolean {
  const [only, ...more] = group;
  const [part, ...parts] = only?.kind === "np" ? only.coord.parts : [];
  const [item, ...items] = part?.items ?? [];
  if (more.length || parts.length || items.length || part?.join || part?.shared.length || item?.kind !== "package") return false;
  const said = item.package;
  const plain = !said.glAdjs.length && !said.tag;
  const here = asked.word.at ?? 0;
  if (said.head.family.kind === "number") {
    if (!plain || said.adjs.length) return false;
    build.puts.set(asked, { ...asked, word: said.head });
    place(build, [said.head], here - 0.5, here + 0.5);
    return true;
  }
  // *Three dogs* says nothing of how many times.
  if (asked.word.pos !== ROLE.adjective) return false;
  const again = (phrase: NpPackage): boolean => stemOf(phrase.head) === stemOf(said.head);
  const phrases = nodesWhere(root, isNounPhrase);
  const held = phrases.find((phrase) => phrase.adjs.some((adj) => adj === asked));
  // A count that is what the sentence says (`yel zodozelx grar.`) sits on no phrase: its noun is the one the reply says again.
  const [noun, ...others] = held ? [held] : phrases.filter(again);
  if (!noun || others.length) return false;
  const at = noun.head.at ?? 0;
  const [count, ...rest] = said.adjs;
  if (count && !rest.length && plain && again(noun)) {
    if (!held) build.puts.set(asked, count);
    build.puts.set(noun, { ...edit(noun, new Map([[asked, count]])), head: said.head });
    place(build, [said.head], at - 0.5, at + 0.5);
    place(build, spoken(count), here - 0.5, here + 0.5);
    return true;
  }
  if (!held) return false;
  build.puts.set(held, said);
  place(build, spoken(only), at - 0.5, at + 0.5);
  return true;
}

/** A verb list closed by a reply's `vul`, as `vul` after it closes it: a denial it already ends in is the one replaced. */
function denied(build: Build, coord: VpCoord, vul: LexWord): VpCoord {
  const last = coord.parts.at(-1)!;
  const rest = coord.parts.slice(0, -1);
  if (isDenial(last.join)) {
    build.keys.set(vul, last.join?.at ?? 0);
    build.units.push({ words: [vul], how: "replaced", into: last.join ? [last.join] : [] });
    return { parts: [...rest, { ...last, join: vul }] };
  }
  build.keys.set(vul, (spoken(coord).at(-1)?.at ?? 0) + 0.5);
  build.units.push({ words: [vul], how: "added", into: spoken(coord) });
  // A joined list is denied whole, as written with the denial after its join (`val vul`).
  return last.join ? { parts: [...coord.parts, { items: [], join: vul, shared: [] }] } : { parts: [...rest, { ...last, join: vul }] };
}

/** What a lone `/w/` reply grades (`hostOf`, read-reply.ts). */
type Host = NonNullable<ReturnType<typeof hostOf>>;

/**
 * What a sentence says beside its one lone `vul` (`zalazun vul.`, `vul hanurul.`), in spoken order, with that `vul`: nouns,
 * `/h/` and `/th/` words, and hooks with their `bl-` words, in a reply that denies the sentence before. The `vul` closes no
 * verbs here, so the `/h/` word right after it, which the verbs it closes would share, is one of them. Undefined for
 * `vul` alone and for any other clause.
 */
function besideVul(clause: Clause): { vul: LexWord; said: Unit[] } | undefined {
  const [verb, ...verbs] = clause.units.filter((unit) => unit.kind === "vp");
  if (verb?.kind !== "vp" || verbs.length || clause.dependent || verb.coord.parts.length !== 1) return undefined;
  const { items, join, shared } = verb.coord.parts[0]!;
  if (items.length || !join || !isDenial(join)) return undefined;
  const after = shared.flatMap((item): Unit[] => (!isScaleShared(item) && isSharedHUnit(item) ? [{ kind: ROLE.adverb, unit: item }] : []));
  const said = clause.units.flatMap((unit) => (unit === verb ? after : [unit]));
  const added = said.every((unit) => unit.kind === "np" || unit.kind === ROLE.adverb || unit.kind === "hook");
  return said.length && added && after.length === shared.length ? { vul: join, said } : undefined;
}

/**
 * A reply's `vul`, put on the verb list of the last main clause of `src`, after any blank in it is filled: the chain to
 * that clause, or undefined for a claim with no verb, where the reply denies its predicate (`denyRebuilt`, read-reply.ts).
 */
function denyVerb(build: Build, src: Clause, vul: LexWord): Clause[] | undefined {
  const chain = mainChain(src);
  const verb = chain.at(-1)!.units.filter((unit) => unit.kind === "vp").at(-1);
  if (verb?.kind !== "vp") return undefined;
  build.puts.set(verb, { ...verb, coord: edit(denied(build, verb.coord, vul), build.puts) });
  return chain;
}

/**
 * The denial of a clause's one denied noun taken off it, `zazozon zul vowurol` as `zazozon vowurol`: "your *no* takes that
 * denial away" (fill-ask-jobs.md#short-replies). It comes off in the tree, so the noun is read as one never denied is. False,
 * with nothing put, where the *no* takes back no one denial of a noun (`underNo`, read-reply.ts): a second denial in the
 * clause, a denied list of nouns, or a blank.
 */
function affirmNoun(build: Build, clause: Clause, blanks: Ctx["blanks"]): boolean {
  const words = clause.units.flatMap((unit) => spoken(unit));
  const found = clause.units.flatMap((unit) => (unit.kind === "np" && isDenial(unit.coord.parts.at(-1)?.join) ? [unit] : []));
  const [noun] = found;
  if (!noun || words.filter(isDenial).length !== 1 || words.some((word) => blanks.has(word))) return false;
  const { join, ...part } = noun.coord.parts[0]!;
  if (noun.coord.parts.length !== 1 || part.items.length !== 1 || part.shared.length || join?.ending !== ENDING.concrete) return false;
  build.puts.set(noun, { ...noun, coord: { ...noun.coord, parts: [part] } });
  return true;
}

/**
 * A reply of `om` + `bl-` alone (fill-ask-jobs.md#whose), put on the one `om` + `bl-` of `src`; false with no single one
 * (`genitiveHost`), since the reader never picks one.
 */
function replaceWhose(build: Build, src: Clause, units: readonly Unit[]): boolean {
  const [hook, noun, ...more] = units;
  const slots = clauseUnitLists(src).flatMap((list) =>
    list.flatMap((unit, i) => (unit.kind === "hook" && unit.job === "genitive" && list[i + 1]?.kind === "np" ? [{ hook: unit, noun: list[i + 1]! }] : [])),
  );
  const [slot, ...others] = slots;
  if (!slot || others.length || hook?.kind !== "hook" || noun?.kind !== "np" || more.length) return false;
  build.puts.set(slot.hook, { ...slot.hook, word: hook.word, modifiers: hook.modifiers });
  build.puts.set(slot.noun, noun);
  const here = slot.hook.word.at ?? 0;
  place(build, spoken(units), here - 0.5, here + 0.5);
  build.units.push({ words: spoken(units), how: "replaced", into: spoken([slot.hook, slot.noun]) });
  return true;
}

/**
 * Put each of a reply's `units` that fills one of `blanks` in its place under `src` (D8), all of them in the one blank a
 * citation answers (`cited`): the units left over, which are added first in the clause, or undefined when a filler has
 * no place.
 */
function fillBlanks(build: Build, src: Clause, units: readonly Unit[], blanks: readonly LexWord[], cited: boolean): Unit[] | undefined {
  const lead: Unit[] = [];
  const fillers = new Map<LexWord, Unit[]>();
  let last: LexWord | undefined;
  let between: Unit[] = [];
  for (const group of groupsOf(units)) {
    const blank = cited ? blanks[0] : blanks.find((b) => (group.role !== undefined && b.pos === group.role) || saysHostAgain(src, b, group.units));
    // A word with no role between two fillers of one blank is part of the answer (`zazozon ewem zahelan.`).
    if (!blank && last && group.role === undefined) {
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
  for (const [blank, group] of fillers) {
    const count = cited ? countAsked(src, blank) : undefined;
    if (!(count ? fillCount(build, src, count, group) : fill(build, src, blank, group))) return undefined;
    build.units.push({ words: spoken(group), how: "filled", into: [blank] });
  }
  return lead;
}

/**
 * Put a reply's `/w/` words (`said`) on their host (D6), a word or predicate of `src` or the host of the `/w/` blank it
 * asks: a degree word replaces the one its host has (very-and-slightly.md), and a restrictor the restrictor, as in a
 * clause. False when the host has no place for them.
 */
function gradeHost(build: Build, blanks: Ctx["blanks"], src: Clause, main: Clause, host: Host, said: LexWord[]): boolean {
  const asked = [...wordsUnder(src)].find((word) => word.pos === ROLE.nextDescriber && blanks.has(word));
  const target: Graded | undefined =
    host.kind === "word"
      ? nodesWhere(src, (node): node is Graded => isGraded(node) && node.word === host.word)[0]
      : host.kind === "predicate"
        ? (main.units.flatMap((unit) => (unit.kind === "predicate" ? [unit.adj] : []))[0] ?? main.predicateAdj)
        : asked && nodesWhere(src, (node): node is Graded => isGraded(node) && node.modifiers.includes(asked))[0];
  // The clause leaves out a `/th/` word, so a reply that grades one, or fills the `/w/` blank on one, keeps the splice.
  const graded = target?.word.pos === ROLE.stance ? undefined : target;
  if (!graded) return false;
  const kinds = new Set<string>(said.map(gradeKind).filter((k) => k === "degree" || k === "restrictor"));
  const modifiers = [...graded.modifiers.filter((word) => word !== asked && !kinds.has(gradeKind(word))), ...said];
  const gone = graded.modifiers.filter((word) => word !== asked && kinds.has(gradeKind(word)));
  const fills = asked !== undefined && graded.modifiers.includes(asked);
  build.units.push({ words: said, how: fills ? "filled" : gone.length ? "replaced" : "added", into: fills ? [asked] : gone.length ? gone : [graded.word] });
  build.puts.set(graded, { ...graded, modifiers });
  const here = graded.word.at ?? 0;
  place(build, said, here - 0.5, here - 0.1);
  return true;
}

/**
 * The clause rebuilt from the last clause of `chain`: what does not carry (D3) and what the reply's `lead` units replace
 * (D5) taken out, `lead` put first, and the reply's own `dependent` with it. Undefined for a reply that keeps the splice.
 */
function rebuiltClause(build: Build, chain: readonly Clause[], lead: readonly Unit[], dependent: Clause["dependent"], hostWord: LexWord | undefined, shoulds: ReadonlySet<LexWord>): Clause | undefined {
  const main = chain.at(-1)!;
  for (const clause of chain) {
    for (const unit of clause.units) if (!carries(unit, shoulds) && !(unit.kind === ROLE.adverb && hostWord && unit.unit.word === hostWord) && !build.puts.has(unit)) build.puts.set(unit, []);
  }
  for (const unit of replacedBy(main, lead, shoulds)) if (!build.puts.has(unit)) build.puts.set(unit, []);
  for (const { units: group } of groupsOf(lead)) {
    const into = replacedBy(main, group, shoulds).flatMap(spoken);
    build.units.push({ words: spoken(group), how: into.length ? "replaced" : "added", into });
  }
  // The frames over the whole join carry too: the `/h/` words of the clauses that hold the main clause.
  const above = chain.slice(0, -1).flatMap((clause) => clause.units.filter((unit) => unit.kind === ROLE.adverb));
  const first = spoken(main)[0]?.at ?? 0;
  place(build, lead.flatMap(spoken), first - 0.9, first - 0.1);
  const edited = edit(main, build.puts);
  // The reply's own dependent, the sentence that fills its stand-in, comes with it; a clause holds one.
  if (dependent && edited.dependent) return undefined;
  if (dependent) place(build, spoken(dependent), 1e9, 1e9 + 1);
  const units = [...edit(above, build.puts), ...lead, ...edited.units];
  // An `/h/` word right before a restrictor is its occasion (restrictors.md#only-when-never-hal): a reply's word put
  // first must not join the earlier sentence's restrictor, nor an earlier word the reply's, so that reply keeps the splice.
  const added = new Set(lead.flatMap(spoken));
  for (const [restrictor, occasions] of restrictorOccasions(units)) if (occasions.some((word) => added.has(word) !== added.has(restrictor))) return undefined;
  return { ...edited, units, ...(dependent ? { dependent } : {}) };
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
 * reply and for a reply it leaves to the splice (`rebuildReplies`, read-reply.ts): `vul` alone after a claim with no
 * verb, a reply after one the splice rebuilt, and a reply whose words have no place in the tree. `marks` are the
 * lengths of `ctx.pairings` and `ctx.shares` before the body was read as said: what that reading added goes, since the
 * rebuilt reading holds those words.
 */
export function replyReader(result: ParseResult, ctx: Ctx, read: ReadClause): (ui: number, bi: number, reply: Reading, marks: { pairings: number; shares: number }) => Reading | undefined {
  const info = result.resolve;
  const context: VerblessContext = { shared: info?.shared ?? [], goodbyes: info?.goodbyes ?? [] };
  const byId = new Map<ReadingId, Reading>();
  const shoulds = askedShoulds(result);
  /** The clause each reply rebuilt: what a later reply builds on. */
  const rebuilt = new Map<ReadingId, Clause>();
  /** The replies no tree holds the claim of: read as said, which the splice may rebuild, or turned over by their own *no*. */
  const noTree = new Set<ReadingId>();
  let saidIn: Map<LexWord, ReadingId> | undefined;
  /** Whether the body `clauseFor` last looked at is a reply, rebuilt or not. */
  let isReply = false;

  /** Whether a sentence is a command right after none, which "adds nothing to that sentence and is a command of its own" (fill-ask-jobs.md#short-replies). */
  const ownCommand = (ui: number, before: number): boolean => isCommandAct(actWord(result.utterances[ui]!.left)) && !isCommandAct(actWord(result.utterances[before]!.left));

  const clauseFor = (ui: number, bi: number, reply: Reading): { root: Clause; build: Build; base: Reading; affirmed: boolean; vul?: LexWord | undefined; denies?: Claim | undefined } | undefined => {
    const body = result.utterances[ui]!.bodies[bi]!;
    if (!body.punct) return undefined;
    const kind = verblessKind(result.utterances, context, ui, bi);
    const answer = bi === 0 ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "sameRole") : undefined;
    const before = sentenceBeforeReply(result.utterances, context.goodbyes, ui, bi);
    const base = before && byId.get(`${ctx.text}:${before.utteranceIndex}.${before.bodyIndex ?? 0}`);
    const citation = bi === 0 && !answer && base ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "citation") : undefined;
    const src = (base && rebuilt.get(base.id)) ?? (before && result.utterances[before.utteranceIndex]!.bodies[before.bodyIndex ?? 0]!.clause);
    const cited = citation && base && src && (citedRole(base, citation.blanks) ?? countAsked(src, citation.blanks[0])) ? citation : undefined;
    const vul = kind === undefined && !answer ? loneDenial(reply) : undefined;
    // Words beside the `vul` make a sentence that is read as said where the one before has nothing for it to deny, and,
    // with a word that is no noun, where it is a command of its own.
    const words = kind === undefined && !answer ? besideVul(body.clause) : undefined;
    const nouns = words?.said.every((unit) => unit.kind === "np");
    const beside = before && !nouns && ownCommand(ui, before.utteranceIndex) ? undefined : words;
    if (!(kind === "shortReply" || (kind === undefined && answer) || vul || cited || beside)) return undefined;
    isReply = !beside || !!vul;
    // A reply with a `vul` of its own says the denial that a tree before it may lack.
    if (!src || !base || (noTree.has(base.id) && !(beside && rebuilt.has(base.id)))) return undefined;
    const build: Build = { puts: new Map(), keys: new Map(), units: [] };
    const units = body.clause.units;
    const host = body.wReply ? hostOf(result, context, ui, bi, body.wReply) : undefined;
    const hostWord = host?.kind === "word" ? host.word : undefined;
    let lead: readonly Unit[] = [];
    let chain: Clause[] = [src];
    let affirmed = false;
    let denies: Claim | undefined;
    if (vul || beside) {
      const main = mainChain(src).at(-1)!;
      // A noun takes the place of the one in its role, a blank or not, so a reply of nouns looks for no blank.
      const gaps = (info?.asks ?? []).flatMap((ask) => (!nouns && ask.utteranceIndex === before?.utteranceIndex ? ask.gaps : []));
      const asked = gaps.filter((gap) => !isDigitlessNumberBlank(gap) && unitOf(main, gap));
      const left = beside ? fillBlanks(build, src, beside.said, asked, false) : [];
      const word = beside?.vul ?? vul?.join;
      if (!left || !word) return undefined;
      const verbChain = denyVerb(build, src, word);
      if (!verbChain) {
        denies = beside && deniable(base, beside.said);
        if (!denies) return undefined;
      }
      chain = verbChain ?? mainChain(src);
      lead = left;
    } else if (kind === "shortReply" && userReply(reply)) {
      if (!replaceWhose(build, src, units)) return undefined;
    } else {
      // D-80: a `/w/` reply with no single host stays as it was read; the reader never picks one.
      if (body.wReply && !host) return undefined;
      const blanks = cited ? cited.blanks : (answer?.blanks ?? []);
      if (blanks[0] && unitOf(src, blanks[0])) {
        const left = fillBlanks(build, src, units, blanks, !!cited);
        if (!left) return undefined;
        lead = left;
      } else {
        chain = mainChain(src, hostWord);
        lead = units;
        affirmed = aboutOwnNo(result, ui, bi, reply) && affirmNoun(build, chain.at(-1)!, ctx.blanks);
      }
      if (body.wReply && host && !gradeHost(build, ctx.blanks, src, chain.at(-1)!, host, body.wReply)) return undefined;
    }
    const root = rebuiltClause(build, chain, lead, body.clause.dependent, hostWord, shoulds);
    return root && { root, build, base, affirmed, vul: beside?.vul, denies };
  };

  return (ui, bi, reply, marks) => {
    isReply = false;
    const found = clauseFor(ui, bi, reply);
    byId.set(reply.id, reply);
    const utterance = result.utterances[ui]!;
    const body = utterance.bodies[bi]!;
    if (!found) {
      if (isReply) noTree.add(reply.id);
      return undefined;
    }
    const { root, build, base, affirmed, vul, denies } = found;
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
    const hooks = nodesWhere(root, (node): node is HookUnit => (node as Unit).kind === "hook");
    const described = hooks.map((unit) => unit.describes);
    // Only the reply's own tone marks frame it; a carried word's mark colored the sentence that said it.
    const tones = (info?.tones ?? []).filter((tone) => tone.words[0] !== undefined && own.has(tone.words[0]));
    const anew = new Set(words);
    const [terms, lists, hookHosts, relations] = [new Reread(ctx.terms, anew), new Reread(ctx.lists, anew), new Reread(ctx.hookHosts, anew), new Reread(ctx.relations, anew)];
    // A word right after the reply's `vul` is the clause's now (`besideVul`), so the join shares none.
    const shared = new Map([...ctx.shared].filter(([join]) => join !== vul));
    const inner: Ctx = { ...ctx, dependents: new Map(), terms, lists, hookHosts, relations, shared };
    ctx.pairings.length = marks.pairings;
    ctx.shares.length = marks.shares;
    let reading: Reading;
    try {
      words.forEach((word, i) => (word.at = start + i));
      closers.forEach((unit) => (unit.closes = unit.closes.map((at) => now.get(at) ?? at)));
      // A swapped noun, or a list that is one noun now, takes the hook that described the one before.
      markClauseHookHosts(root);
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
      hooks.forEach((unit, i) => {
        const at = described[i];
        if (at) unit.describes = at;
        else delete unit.describes;
      });
    }
    // A later sentence's pronoun finds the reply's own words in the rebuilt reading, and a carried word where it was said.
    for (const word of own) {
      const term = terms.read(word);
      if (term) ctx.terms.set(word, term);
      const list = lists.read(word);
      if (list) ctx.lists.set(word, list);
      const hooked = hookHosts.read(word);
      if (hooked) ctx.hookHosts.set(word, hooked);
      const relation = relations.read(word);
      if (relation) ctx.relations.set(word, relation);
    }
    // D3: a person term keeps the people of the sentence its word was said in.
    saidIn ??= homes(result, ctx.text);
    const people = new Map<Term, ReadingId>();
    for (const term of personTerms([reading.frames, reading.claim])) people.set(term, ("word" in term && saidIn.get(term.word)) || reply.id);
    if (people.size) reading.people = people;
    if (denies) {
      build.units.push(...denyRebuilt(reading, reply, denies));
      noTree.add(reply.id);
    }
    // A turn's edge words are its first sentence's: a later sentence of the turn carries their frames, and says its body.
    const said = bi === 0 ? own : wordsUnder(body);
    const units = build.units.sort((a, b) => (a.words[0]?.at ?? 0) - (b.words[0]?.at ?? 0));
    const turned = affirmed ? undefined : underNo(result, ui, bi, reading, reply, shoulds);
    if (turned) noTree.add(reply.id);
    const no = affirmed ? {} : turned;
    recordReply(reading, base.id, said, { reading: reply, units }, no);
    rebuilt.set(reply.id, root);
    byId.set(reply.id, reading);
    return reading;
  };
}
