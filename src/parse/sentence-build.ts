/** After parsing: post-parse fixes and the CST-to-AST builders. */

import type { CstNode, IToken } from "chevrotain";
import {
  lexWordFromToken,
  Period,
  QMark,
  Hook,
} from "./tokens.js";
import { allowsImpliedSubject, isNamedNounStandIn, isNamedStandIn, isStandIn, type ClassifyTables } from "./classify.js";
import { scopeClause, scopeIsland } from "./verb-items.js";
import { actWord, isScaleStem } from "./series.js";
import { isGenitiveHookWord, isLandmark } from "./hook-jobs.js";
import { isIslandItem, islandSlot } from "./ast-walk.js";
import type {
  BodyClause,
  Clause,
  CoordShared,
  AdjectiveCoord,
  GItem,
  AdjectivePackage,
  TurnWordMods,
  Hosted,
  HUnit,
  ImpliedForce,
  IslandUnit,
  LeftEdge,
  NpCoord,
  NpItem,
  NpPackage,
  OdoDependent,
  PunctKind,
  Unit,
  Utterance,
  VpCoord,
  VpItem,
  BoundJoin,
} from "./types.js";
import type { LexWord } from "./types.js";
import { SentenceParseError, tokenIs } from "./sentence-shapes.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { isMemberIn } from "../forms/set-jobs.js";

function punctFromToken(token: IToken): PunctKind {
  if (token.tokenType === Period) return "period";
  if (token.tokenType === QMark) return "qmark";
  return "bang";
}

function npPackages(coord: NpCoord): NpPackage[] {
  return coord.parts.flatMap((part) =>
    part.items.filter((item): item is { kind: "package"; package: NpPackage } => item.kind === "package").map((item) => item.package),
  );
}

/** The stand-in a host's hosted slot holds: its `/b/`, or the grounds `barl` after an offset. */
function hostedStandIn(hosted: Hosted): LexWord | undefined {
  const stand = hosted.grounds ?? hosted.bound;
  return isStandIn(stand) ? stand : undefined;
}

/** The forward stand-in a unit holds (a noun's head, or the hosted `/b/` of an `/h/` host, a bar or the stance after `uom`): the slot the next sentence fills. */
function standInIn(unit: Unit): LexWord | undefined {
  if (unit.kind === "np") {
    const head = npPackages(unit.coord).find((pkg) => isStandIn(pkg.head))?.head;
    if (head) return head;
    for (const part of unit.coord.parts) {
      for (const item of part.items) if (item.kind === "bar" && item.bar.hosted) return hostedStandIn(item.bar.hosted);
    }
    return undefined;
  }
  if (unit.kind === ROLE.adverb && unit.unit.hosted) return hostedStandIn(unit.unit.hosted);
  if (unit.kind === "hook" && unit.zone?.hosted) return hostedStandIn(unit.zone.hosted);
  return undefined;
}

/**
 * Split a clause after unit `index`, whose stand-in `orodo` is filled by the units that follow. A stand-in inside that
 * sentence opens its own dependent, nested in it: each new dependent belongs to the clause just before it
 * (nested-dependents.md#nested-dependents).
 */
function splitAtStandIn(units: Unit[], index: number, orodo: LexWord, tables: ClassifyTables): Clause {
  const rest = units.slice(index + 1);
  return { units: units.slice(0, index + 1), dependent: rest.length > 0 ? { orodo, clause: splitResolved(rest, tables) } : undefined };
}

/**
 * The speech-act verb (`varn`, `vaorn`) that ends a verb phrase, as the last item of its last part. A part's join word
 * is never one: a word is lexed as a join only under the `join` reading (tokens.ts), which no named stand-in takes
 * (`isFenceJoin`, classify.ts).
 */
function verbalDependentIn(unit: Unit): { word: LexWord; coord: VpCoord } | undefined {
  if (unit.kind !== "vp" || unit.coord.parts.length === 0) return undefined;
  const lastPart = unit.coord.parts.at(-1)!;
  const lastItem = lastPart.items.at(-1);
  if (!lastPart.join && lastItem && !isIslandItem(lastItem) && lastItem.pos === ROLE.verb && isNamedStandIn(lastItem)) return { word: lastItem, coord: unit.coord };
  return undefined;
}

function hasSubjectStart(unit: Unit | undefined): boolean {
  return unit?.kind === "np" && unit.coord.level === ROLE.subject;
}

/**
 * A sentence starts at `next`, the unit after a named stand-in noun `word`: at its subject, or at its verb when the
 * content type needs none. A speech-act verb's sentence starts right after the verb, on any unit (`markContext`
 * settles that one follows, and the build marks the verb a stand-in).
 */
function startsContent(word: LexWord, next: Unit | undefined): boolean {
  return hasSubjectStart(next) || (next?.kind === "vp" && allowsImpliedSubject(word));
}

/**
 * The named stand-in a lone noun phrase holds (`zarn`, `darn`, `baorn`) when the sentence after it is its content
 * (stand-in-roles.md#speech-act-verbs). In a list, or with no sentence after it, it is a plain noun.
 */
function namedStandInIn(unit: Unit, next: Unit | undefined): LexWord | undefined {
  if (unit.kind !== "np" || unit.coord.parts.length !== 1) return undefined;
  const part = unit.coord.parts[0]!;
  const item = !part.join && part.items.length === 1 ? part.items[0]! : undefined;
  if (item?.kind !== "package" || !isNamedNounStandIn(item.package.head)) return undefined;
  return startsContent(item.package.head, next) ? item.package.head : undefined;
}

/**
 * Verbless `zazawan godogol gul` / `zazawan garedel gumuzem gal`: the joined list {@link mergeAdjLists} put on the noun
 * is the predicate (predication.md#property-is-adj). It runs on each clause after the split at a stand-in, so a
 * dependent's clause and a main clause before its dependent read as a bare sentence does. `/h/` and `/th/` words may
 * stand before or after the noun and its list, as around a verb's `vul` (`zazozon godozel gul hual.` /
 * `hual zazozon godozel gul.`, *never a dog*: label-reach.md#how-firmly-a-kind-holds).
 */
function splitPredicateList(clause: Clause): Clause {
  const { units } = clause;
  const hooks = openingHooks(units);
  const npAt = units.findIndex((unit, i) => i >= hooks && unit.kind !== ROLE.adverb);
  const subject = units[npAt];
  if (subject?.kind !== "np" || !units.every((unit, i) => i < hooks || i === npAt || unit.kind === ROLE.adverb)) return clause;
  const coord = subject.coord;
  const part = coord.parts[0];
  const item = coord.parts.length === 1 && part && !part.join && part.items.length === 1 ? part.items[0] : undefined;
  if (item?.kind !== "package" || !item.package.adjCoord) return clause;
  const { adjCoord, ...pkg } = item.package;
  clause.units = [
    ...units.slice(0, npAt),
    { kind: "np", coord: { level: coord.level, parts: [{ items: [{ kind: "package", package: { ...pkg, adjs: [] } }], shared: [] }] } },
    { kind: "adjectiveCoord", coord: adjCoord },
    ...units.slice(npAt + 1),
  ];
  return clause;
}

/**
 * How many hooks open the clause before its subject, as one right after a linker or a clause join does (`xahom al zalazun
 * gebayol.`, discourse-hooks.md#discourse-placements): the subject after them has its `/ɡ/` word said of it as with no hook.
 */
function openingHooks(units: readonly Unit[]): number {
  const at = units.findIndex((unit) => unit.kind !== "hook");
  const subject = units[at];
  return at > 0 && subject?.kind === "np" && subject.coord.level === ROLE.subject ? at : 0;
}

function disambiguateClause(units: Unit[]): Unit[] {
  const hooks = openingHooks(units);
  if (hooks) return [...units.slice(0, hooks), ...disambiguateClause(units.slice(hooks))];
  // A trailing `/ɡ/` join fence (`zazawan godogol gul`) closes the predicate, not a second clause part.
  const rest = units.slice(1);
  const onlyGFences = rest.every((u) => u.kind === "predicate" && u.adj.word.family.kind === "joinMarker");
  if (units[0]?.kind !== "np" || !onlyGFences) return units;

  const coord = units[0].coord;
  const part = coord.parts[0];
  if (!part || part.items.length !== 1 || part.join) return units;

  const item = part.items[0]!;
  if (item.kind !== "package") return units;
  const pkg = item.package;
  // Several `/ɡ/` words stay in the package, so a phrase with no end mark keeps its tree; `markPredicateAdj` marks the last.
  // A joined list stays whole, for `splitPredicateList`.
  if (pkg.adjs.length !== 1 || pkg.adjCoord) return units;
  // A named citation keeps its `/ɡ/` words: `ohun galuden` is a full name, not *Ohu is an Aluden* (proper-names.md#multipart-names).
  if (rest.length === 0 && !pkg.head.pos && pkg.head.ending === ENDING.named) return units;

  const adj = pkg.adjs[0]!;
  return [
    {
      kind: "np",
      coord: {
        level: coord.level,
        parts: [{ items: [{ kind: "package", package: { ...pkg, adjs: [] } }], shared: [] }],
      },
    },
    { kind: "predicate", adj },
    ...rest,
  ];
}

/**
 * An island that holds a noun is one item of the noun list around it (`zazozon { zalazun zal } zam`, scope-islands.md#scope-islands:
 * a join outside looks back "in the ordinary way"): the list's join comes after it, right after it or after more nouns
 * of its role. The closing part stays whole, so the join keeps all that goes with it (its `/w/` words, a landmark, a
 * number, a tag).
 */
function mergeIslandJoins(units: Unit[]): Unit[] {
  const out: Unit[] = [];
  for (let i = 0; i < units.length; i++) {
    const unit = units[i]!;
    const closer = units[i + 1];
    if (unit.kind !== "island" || closer?.kind !== "np" || closer.coord.level !== islandSlot(unit.island) || !closer.coord.parts.some((part) => part.join)) {
      out.push(unit);
      continue;
    }
    const [first, ...rest] = closer.coord.parts;
    const list: NpCoord = { level: closer.coord.level, parts: [{ ...first!, items: [{ kind: "island", island: unit.island }, ...first!.items] }, ...rest] };
    const earlier = out.at(-1);
    const oneList = earlier?.kind === "np" && earlier.coord.level === list.level;
    if (oneList) out.pop();
    out.push({ kind: "np", coord: oneList ? joinCoords(earlier.coord, list) : list });
    i += 1;
  }
  return out;
}

/**
 * An island that holds a verb is one item of the verb list around it (`vowurol { vehohel val } vam`,
 * scope-islands.md#scope-islands: a join outside looks back "in the ordinary way"). The list's `/v/` join comes after it:
 * right after it, or after more verbs. The words between two of the items go with the later one, as they do between two
 * verbs (verb-and-stance-joins.md#vp-clause-forms).
 */
function mergeIslandVerbs(units: Unit[]): Unit[] {
  const at = units.findIndex((unit) => unit.kind === "island" && islandSlot(unit.island) === ROLE.verb);
  if (at < 0) return units;
  let to = at + 1;
  while (isItemUnit(units, to)) to += 1;
  const closer = units[to];
  if (closer?.kind !== "vp" || !closer.coord.parts.some((part) => part.join)) return units;
  const [first, ...rest] = closer.coord.parts;
  const next = first!.items[0];
  const between = units.slice(at + 1, to);
  // Words right before the list's join are no item's, and `enforceOnePerRole` (enforce.ts) refuses them.
  if (!next && between.length > 0) return units;
  let from = at;
  while (isItemUnit(units, from - 1)) from -= 1;
  const earlier = units[from - 1];
  // With no verb before the island, the words before it are the first item's, which `scopeVerbItems` places.
  const own = earlier?.kind === "vp" ? units.slice(from, at) : [];
  const item: VpItem = { kind: "island", island: (units[at] as Extract<Unit, { kind: "island" }>).island };
  const itemUnits = [
    ...(own.length > 0 ? [{ verb: item, units: own }] : []),
    ...(next && between.length > 0 ? [{ verb: next, units: between }] : []),
    ...(first!.itemUnits ?? []),
  ];
  const list: VpCoord = { parts: [{ ...first!, items: [item, ...first!.items], ...(itemUnits.length > 0 ? { itemUnits } : {}) }, ...rest] };
  if (earlier?.kind !== "vp") return [...units.slice(0, at), { kind: "vp", coord: list }, ...units.slice(to + 1)];
  return [...units.slice(0, from - 1), { kind: "vp", coord: joinVerbCoords(earlier.coord, list) }, ...units.slice(to + 1)];
}

/** Whether the unit at `i` may be a word of a verb's item: a `/d/` or `/b/` phrase, an `/h/` or `/th/` word, or a hook with its `/b/`. */
function isItemUnit(units: Unit[], i: number): boolean {
  const unit = units[i];
  if (unit?.kind === "np") return unit.coord.level !== ROLE.subject && !standInIn(unit);
  if (unit?.kind === "hook") return isLandmark(units[i + 1]);
  return unit?.kind === ROLE.adverb && !standInIn(unit);
}

/** Two verb lists as one, as {@link joinCoords} joins two noun lists. */
function joinVerbCoords(earlier: VpCoord, later: VpCoord): VpCoord {
  const last = earlier.parts.at(-1)!;
  if (last.join) return { parts: [...earlier.parts, ...later.parts] };
  const [first, ...rest] = later.parts;
  const itemUnits = [...(last.itemUnits ?? []), ...(first!.itemUnits ?? [])];
  const hostedVerbs = [...(last.hostedVerbs ?? []), ...(first!.hostedVerbs ?? [])];
  const joined = {
    ...first!,
    items: [...last.items, ...first!.items],
    ...(itemUnits.length > 0 ? { itemUnits } : {}),
    ...(hostedVerbs.length > 0 ? { hostedVerbs } : {}),
  };
  return { parts: [...earlier.parts.slice(0, -1), joined, ...rest] };
}

/**
 * A `/z/`, `/d/` or `/b/` list runs across floating `/h/` and `/th/` words: a noun phrase, then only such words, then a
 * list of its role with a join is one list, and the floating words follow it (join-limits.md#constraints). A phrase
 * right after a hook is the hook's, and a word that hosts a stand-in ends the run.
 */
function mergeFloatingJoins(units: Unit[]): Unit[] {
  const out: Unit[] = [];
  for (const unit of units) {
    let current = unit;
    let floats: Unit[] = [];
    // A merged list may reach further back, past the floating words before its first item.
    while (current.kind === "np" && current.coord.parts.some((part) => part.join)) {
      let i = out.length - 1;
      while (i >= 0 && out[i]!.kind === ROLE.adverb && !standInIn(out[i]!)) i -= 1;
      const earlier = out[i];
      if (i === out.length - 1 || earlier?.kind !== "np" || earlier.coord.level !== current.coord.level || out[i - 1]?.kind === "hook") break;
      floats = [...out.splice(i + 1), ...floats];
      out.pop();
      current = { kind: "np", coord: joinCoords(earlier.coord, current.coord) };
    }
    out.push(current, ...floats);
  }
  return out;
}

/** Two lists of one role as one: an earlier part with no join gives its items to the later list's first part. */
function joinCoords(earlier: NpCoord, later: NpCoord): NpCoord {
  const last = earlier.parts.at(-1)!;
  if (last.join) return { level: later.level, parts: [...earlier.parts, ...later.parts] };
  const [first, ...rest] = later.parts;
  return { level: later.level, parts: [...earlier.parts.slice(0, -1), { ...first!, items: [...last.items, ...first!.items] }, ...rest] };
}

function finalizeClause(units: Unit[], tables: ClassifyTables): Clause {
  return scopeClause(splitClause(units, tables), tables);
}

function splitClause(units: Unit[], tables: ClassifyTables): Clause {
  return splitResolved(disambiguateClause(mergeAdjLists(refuseOpenRun(mergeIslandVerbs(mergeIslandJoins(mergeFloatingJoins(units)))))), tables);
}

/**
 * Two nouns side by side that no join closed, with an `/h/` or `/th/` word after them (`FloatRun`, np-rules.ts):
 * the sentence does not parse, and stops at the second noun as it does with a verb there (`diagnoseParseError`,
 * enforce.ts). Before an island, `enforceOnePerRole` (enforce.ts) names the two sides.
 */
function refuseOpenRun(units: Unit[]): Unit[] {
  units.forEach((unit, i) => {
    const last = unit.kind === "np" && units[i + 1]?.kind !== "island" ? unit.coord.parts.at(-1)! : undefined;
    const second = last && !last.join ? last.items[1] : undefined;
    if (second?.kind !== "package") return;
    const { head } = second.package;
    throw new SentenceParseError("two nouns of one role side by side with no join", [{ token: { payload: head } }]);
  });
  return units;
}

/** Split resolved units at the first forward stand-in ({@link splitAtStandIn}). */
function splitResolved(resolved: Unit[], tables: ClassifyTables): Clause {
  return markPredicateAdj(splitPredicateList(foldSharedAdjs(splitUnits(resolved, tables))), tables);
}

/**
 * Every plain `/ɡ/` right after a noun join and the `/ɡ/` it shares describes the same thing that one does, as a second
 * adjective after a plain noun describes the noun (predication.md#property-is-adj: the words before the predicate
 * "describe the noun, as they would in a longer sentence"): `zual godozel gelazem vowurol.` is every big dog,
 * `zodozel zogozel zal gamahum gelazem vowurol.` a dog and a cat, each challenging and big, and `zalazun dar godozer
 * gubulel vayebel.` a black something of the dog kind (resume-sense.md#resuming-in-a-different-role). In a verbless
 * clause the last one stays the predicate (`zual godozel gelazem.`, `zar godozer gelazem.`), as the last after a noun
 * does. After a rank join the shared word is the scale, one per join, so nothing folds there; a run that holds a `/ɡ/`
 * join is left as it is.
 */
function foldSharedAdjs(clause: Clause): Clause {
  const units = clause.units;
  const hasVerb = units.some((unit) => unit.kind === "vp");
  for (let i = 0; i < units.length; i++) {
    const unit = units[i]!;
    const part = unit.kind === "np" ? unit.coord.parts.at(-1)! : undefined;
    const series = part?.join?.family.kind === "joinMarker" ? part.join.family.series : undefined;
    if (!part || series === undefined || part.landmark || isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES", series)) continue;
    if (part.shared.length !== 1 || part.shared[0]!.word.pos !== ROLE.adjective) continue;
    let end = i + 1;
    while (isPlainAdjUnit(units[end])) end += 1;
    if (isGMaterial(units[end])) continue;
    if (!hasVerb) end -= 1;
    const run = units.slice(i + 1, end);
    if (run.length === 0) continue;
    part.shared.push(...run.map((adj) => (adj as Extract<Unit, { kind: "predicate" }>).adj));
    units.splice(i + 1, run.length);
  }
  return clause;
}

function isPlainAdjUnit(unit: Unit | undefined): boolean {
  return unit?.kind === "predicate" && unit.adj.word.pos === ROLE.adjective && unit.adj.word.family.kind !== "joinMarker" && !unit.adj.word.gl;
}

/**
 * Hook and `bl-` landmark pairs from the first unit on, then only `/h/` words: right after a `/ɡ/` word's own `bl-`
 * word, each pair describes the landmark before it, not the clause (locative-relations.md: "right after another landmark
 * it describes that landmark"). A genitive hook pair describes the noun (social-ties.md#genitive).
 */
function landmarkTail(units: readonly Unit[], tables: ClassifyTables): boolean {
  let i = 0;
  while (units[i]?.kind === "hook" && !isGenitiveForm(units[i], tables) && isLandmark(units[i + 1])) i += 2;
  return i > 0 && units.slice(i).every((unit) => unit.kind === ROLE.adverb);
}

const isGenitiveForm = (unit: Unit | undefined, tables: ClassifyTables): boolean => unit?.kind === "hook" && isGenitiveHookWord(unit.word);

/**
 * A verbless clause of one noun with `/ɡ/` words, then only `/h/` words and point-back hooks: the last `/ɡ/` is the clause's predicate (a
 * stacked hinge before it joins it, `predicateAdjs` in ast-walk.ts), as in the bare `zazozon gamahum.`
 * ({@link disambiguateClause}), which splits it off only when nothing follows (predication.md#property-is-adj). That runs before the split at a stand-in, so a dependent's bare clause is marked here too, and a joined list is {@link splitPredicateList}'s.
 * When the last `/ɡ/` has its own `bl-` word (`zalazun gorel blazozon.`), hook and landmark pairs after it describe that
 * word ({@link landmarkTail}), so the `/ɡ/` stays the predicate: `zalazun gorel blazozon el blohahal.` is no place claim.
 */
function markPredicateAdj(clause: Clause, tables: ClassifyTables): Clause {
  const [first, ...rest] = clause.units.slice(openingHooks(clause.units));
  if (first?.kind !== "np") return clause;
  const part = first.coord.parts[0];
  if (first.coord.parts.length !== 1 || !part || part.join || part.items.length !== 1) return clause;
  const item = part.items[0]!;
  if (item.kind !== "package" || item.package.adjCoord || item.package.adjs.length === 0) return clause;
  const ownLandmark = !!item.package.adjs.at(-1)!.hosted?.bound?.bl;
  // A point-back hook after it keeps the `/ɡ/` the predicate: `zazozon guzemel ar.` is a claim (in-clause-hooks.md#hook-resume).
  const pointBack = (unit: Unit): boolean => unit.kind === "hook" && unit.word.ending === ENDING.resume;
  if (!rest.every((unit) => unit.kind === ROLE.adverb || pointBack(unit)) && !(ownLandmark && landmarkTail(rest, tables))) return clause;
  // A named citation keeps its `/ɡ/` words (proper-names.md#multipart-names), as in disambiguateClause.
  if (rest.length === 0 && !item.package.head.pos && item.package.head.ending === ENDING.named) return clause;
  clause.predicateAdj = item.package.adjs.at(-1)!;
  return clause;
}

/** A verbless clause whose first words were taken off, with its predicate split from its noun as when it is built. */
export function leadingClaim(clause: Clause, tables: ClassifyTables): Clause {
  return markPredicateAdj(splitPredicateList({ ...clause, units: disambiguateClause(clause.units) }), tables);
}

function splitUnits(resolved: Unit[], tables: ClassifyTables): Clause {
  // The first stand-in splits: a speech-act verb after an earlier stand-in is in that stand-in's sentence.
  const orodoIdx = resolved.findIndex((unit, i) => standInIn(unit) || namedStandInIn(unit, resolved[i + 1]));
  const verbEnd = orodoIdx < 0 ? resolved.length - 1 : orodoIdx;
  for (let i = 0; i < verbEnd; i++) {
    const host = verbalDependentIn(resolved[i]!);
    const next = resolved[i + 1];
    if (!host || !(host.word.reading === "standIn" || startsContent(host.word, next))) continue;
    const dependentWord = { ...host.word, reading: "standIn" as const };
    const lastPart = host.coord.parts.at(-1)!;
    lastPart.items[lastPart.items.length - 1] = dependentWord;
    return splitAtStandIn(resolved, i, dependentWord, tables);
  }

  if (orodoIdx < 0) return { units: resolved };
  const host = resolved[orodoIdx]!;
  // The stance join between a host and its `barl` stays in the main sentence.
  const splitAt = host.kind === ROLE.adverb && host.unit.hosted?.afterJoin ? orodoIdx + 1 : orodoIdx;
  return splitAtStandIn(resolved, splitAt, standInIn(host) ?? namedStandInIn(host, resolved[orodoIdx + 1])!, tables);
}

function childNodes(parent: CstNode, key: string): CstNode[] {
  return (parent.children[key] ?? []) as CstNode[];
}

/** The adjective packages under `adjectivePackage`, in order, with a trailing run ({@link AgebenSentenceParser.trailingAdjRun}) flattened. */
function adjNodes(parent: CstNode): CstNode[] {
  return childNodes(parent, "adjectivePackage").flatMap((node) => (node.name === "trailingAdjRun" ? adjNodes(node) : [node]));
}
/** The list that fills a hosted `/b/` slot, past its first item: each adjective and tag goes on the item before it. */
function buildBoundJoin(parent: CstNode): BoundJoin | undefined {
  const tail = childNodes(parent, "boundJoinTail")[0];
  if (!tail) return undefined;
  const items = childTokens(tail, "B");
  const adjsFrom = (from: number, to: number) => {
    const adjs = adjNodes(tail).filter((adj) => firstOffset(adj) > from && firstOffset(adj) < to).map(buildAdjectivePackage);
    return adjs.length > 0 ? adjs : undefined;
  };
  const tagFrom = (from: number, to: number) => {
    const tag = childTokens(tail, "tag").find((token) => token.startOffset > from && token.startOffset < to);
    return tag && lexWordFromToken(tag);
  };
  const end = (at: number) => items[at]?.startOffset ?? Infinity;
  const firstAdjs = adjsFrom(-1, end(0));
  const firstTag = tagFrom(-1, end(0));
  const members = items.map((item, at) => {
    const adjs = adjsFrom(item.startOffset, end(at + 1));
    const tag = tagFrom(item.startOffset, end(at + 1));
    return { word: lexWordFromToken(item), ...(adjs ? { adjs } : {}), ...(tag ? { tag } : {}) };
  });
  return { ...(firstAdjs ? { firstAdjs } : {}), ...(firstTag ? { firstTag } : {}), members, join: lexWordFromToken(childToken(tail, "JoinB")!) };
}

function childToken(parent: CstNode, key: string, index = 0): IToken | undefined {
  const tok = parent.children[key]?.[index];
  return tok ? (tok as IToken) : undefined;
}

function childTokens(parent: CstNode, key: string): IToken[] {
  return (parent.children[key] ?? []) as IToken[];
}

/** A `/w/` pair (as-of or likeness) and its `/b/`. */
function buildAsOfPair(cst: CstNode): { word: LexWord; bound?: LexWord | undefined } {
  const wTok = childToken(cst, "W")!;
  const boundTok = childToken(cst, "B") ?? childToken(cst, "Odo");
  return {
    word: lexWordFromToken(wTok),
    bound: boundTok ? lexWordFromToken(boundTok) : undefined,
  };
}

/** The joined list the adjectives on a landmark form, or `undefined` when no `/ɡ/` join closes them (longer-chains.md#complex-chaining). */
function buildLandmarkCoord(cst: CstNode, adjs: readonly AdjectivePackage[]): AdjectiveCoord | undefined {
  const joins = childNodes(cst, "adjectiveJoinClose");
  if (joins.length === 0) return undefined;
  const placed: { at: number; token: GToken }[] = [
    ...adjNodes(cst).map((node, i) => ({ at: firstOffset(node), token: { kind: "adj" as const, adj: adjs[i]! } })),
    ...joins.map((node) => ({ at: firstOffset(node), token: { kind: "join" as const, join: lexWordFromToken(childToken(node, "JoinG")!), shared: [] } })),
  ];
  return adjectiveCoordFromTokens(placed.sort((a, b) => a.at - b.at).map(({ token }) => token));
}

/** The hosted `/b/` slot a host rule parsed (its `/b/`, join, amount, landmark adjectives and tag), or `undefined` with no `/b/`. */
function buildHosted(cst: CstNode, bound: IToken | undefined, amount: IToken | undefined, grounds?: IToken): Hosted | undefined {
  if (!bound) return undefined;
  const standInMark = childToken(cst, "standInMark");
  const adjs = standInMark ? [{ word: lexWordFromToken(standInMark), modifiers: [] }] : adjNodes(cst).map(buildAdjectivePackage);
  const boundJoin = buildBoundJoin(cst);
  const tag = childToken(cst, "tag") ?? childToken(cst, "groupTag");
  const adjCoord = buildLandmarkCoord(cst, adjs);
  return {
    bound: lexWordFromToken(bound),
    ...(boundJoin ? { boundJoin } : {}),
    ...(amount ? { amount: lexWordFromToken(amount) } : {}),
    ...(adjs.length > 0 ? { adjs } : {}),
    ...(adjCoord ? { adjCoord } : {}),
    ...(tag ? { tag: lexWordFromToken(tag) } : {}),
    ...(grounds ? { grounds: lexWordFromToken(grounds) } : {}),
  };
}

function buildAdjectivePackage(cst: CstNode): AdjectivePackage {
  const gTok = childToken(cst, "G")!;
  const asOfCst = childNodes(cst, "asOfWPair")[0];
  const likenessCst = childNodes(cst, "likenessWPair")[0];
  const hosted = buildHosted(cst, childToken(cst, "B"), childToken(cst, "G", 1));
  return {
    word: lexWordFromToken(gTok),
    modifiers: childTokens(cst, "W").map(lexWordFromToken),
    ...(hosted ? { hosted } : {}),
    asOf: asOfCst ? buildAsOfPair(asOfCst) : undefined,
    ...(likenessCst ? { likeness: buildAsOfPair(likenessCst) } : {}),
  };
}

function buildNpPackage(cst: CstNode): NpPackage {
  const adjectivePackages = adjNodes(cst);
  // The `gl-` adjectives open the package, each leaning on its head (left-bound-adjectives.md#left-bound-adjectives).
  const leading = adjectivePackages.findIndex((g) => !(childToken(g, "G")?.payload as LexWord | undefined)?.gl);
  const glCount = leading < 0 ? adjectivePackages.length : leading;
  const glAdjs = adjectivePackages.slice(0, glCount).map(buildAdjectivePackage);
  const trailingAdjs = adjectivePackages.slice(glCount).map(buildAdjectivePackage);
  const headTok =
    childToken(cst, "Z") ??
    childToken(cst, "D") ??
    childToken(cst, "B") ??
    childToken(cst, "Odo") ??
    childToken(cst, "WritingSpan") ??
    childToken(cst, "Citation")!;
  const tag = childToken(cst, "tag");
  return {
    glAdjs,
    head: lexWordFromToken(headTok),
    adjs: trailingAdjs,
    ...(tag ? { tag: lexWordFromToken(tag) } : {}),
  };
}

/** Tag a shared `/ɡ/` / `/h/` digitless `+` right after a rank join as the scale. */
function tagScale(join: LexWord | undefined, item: AdjectivePackage | HUnit, tables: ClassifyTables): CoordShared {
  const series = join?.family.kind === "joinMarker" ? join.family.series : undefined;
  const { family } = item.word;
  return series !== undefined && isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES", series) && family.kind === "number" && isScaleStem(family.stem) ? { ...item, kind: "scale" } : item;
}

function buildShared(cst: CstNode | undefined, join: LexWord | undefined, tables: ClassifyTables): CoordShared[] {
  if (!cst) return [];
  const scale = childToken(cst, "scale");
  if (scale) return [{ kind: "scale", word: lexWordFromToken(scale), modifiers: [] }];
  const g = childNodes(cst, "adjectivePackage");
  if (g.length > 0) return g.map(buildAdjectivePackage).map((item) => tagScale(join, item, tables));
  const h = childNodes(cst, "hUnitRule")[0];
  if (h) return [tagScale(join, buildHUnit(h), tables)];
  return [];
}

/** A part's join close: after its conjuncts, or standing alone (labeled `standaloneJoin`). */
function partJoinClose(part: CstNode, rule: string): CstNode | undefined {
  return childNodes(part, rule)[0] ?? childNodes(part, "standaloneJoin")[0];
}

function joinFromClose(close: CstNode | undefined, tables: ClassifyTables): {
  join?: LexWord;
  landmark?: LexWord;
  shared: CoordShared[];
  joinModifiers?: LexWord[];
  factor?: LexWord;
} {
  if (!close) return { shared: [] };
  const joinTok =
    childToken(close, "JoinZ") ??
    childToken(close, "JoinD") ??
    childToken(close, "JoinB") ??
    childToken(close, "JoinV") ??
    childToken(close, "JoinG") ??
    childToken(close, "JoinH") ??
    childToken(close, "JoinX");
  const sharedCst = childNodes(close, "sharedAfterJoin")[0];
  const modifiers = childTokens(close, "W").map(lexWordFromToken);
  const factorTok = childToken(close, "factor");
  const landmarkTok = childToken(close, "joinLandmark");
  const join = joinTok ? lexWordFromToken(joinTok) : undefined;
  return {
    ...(join ? { join } : {}),
    ...(landmarkTok ? { landmark: lexWordFromToken(landmarkTok) } : {}),
    shared: buildShared(sharedCst, join, tables),
    ...(factorTok ? { factor: lexWordFromToken(factorTok) } : {}),
    ...(modifiers.length > 0 ? { joinModifiers: modifiers } : {}),
  };
}

/**
 * An island's units. A clause group (`{ zalazun veruvol xel zahelan vezuvel }`, scope-islands.md#clause-groups) is one
 * clause join unit: its first clause is the island's unit chain, and the rest are read as a clause's joins.
 */
function buildIsland(cst: CstNode, tables: ClassifyTables): IslandUnit {
  const tail = childNodes(cst, "clauseRest")[0];
  if (tail) {
    const items: CstNode[] = [];
    const joins: IToken[] = [];
    for (let node: CstNode | undefined = tail; node; node = childNodes(node, "clauseRest")[0]) {
      items.push(...childNodes(node, "clauseItem"));
      joins.push(...childTokens(node, "midJoin"));
    }
    // Flat, not `joinClauseItems`: a stand-in's dependent in the group keeps its clause, and `islandClauseStandIn` rejects it.
    const [first, ...rest] = [
      finalizeClause(chainUnits(cst).flatMap((unit) => expandUnits(unit, tables)), tables),
      ...items.map((item) => buildClauseItem(item, tables)),
    ];
    const links = joins.map((join, i) => ({ join: lexWordFromToken(join), clause: rest[i] }));
    return { units: [{ kind: "clauseCoord", coord: { first, links } }] };
  }
  return scopeIsland({ units: refuseOpenRun(mergeFloatingJoins(chainUnits(cst).flatMap((unit) => expandUnits(unit, tables)))) }, tables);
}

/** The unit nodes of a clause or island, in order: each `unit` rule holds one unit and the rest of the chain. */
function chainUnits(parent: CstNode): CstNode[] {
  const units: CstNode[] = [];
  for (let unit = childNodes(parent, "unit")[0]; unit; unit = childNodes(unit, "unit")[0]) units.push(unit);
  return units;
}

/**
 * A list's parts, each closed by its join; a unit with no join (a lone noun, verb, adjective or adverb) is its own
 * single part.
 */
function coordParts(cst: CstNode, coordRule: string, partRule: string): CstNode[] {
  return isCoordRule(cst.name, coordRule) ? childNodes(cst, partRule) : [cst];
}

/** A list rule in any of its forms (`subjectCoord`, `subjectCoordOpen`, `adjectiveCoordLead`, …). */
function isCoordRule(name: string, coordRule: string): boolean {
  return new RegExp(`^${coordRule}(Open|Closed|Shared|Bare|Grounds|Lead|PlainLead|JoinLead)?$`).test(name);
}

function npCoordCst(parent: CstNode): CstNode | undefined {
  return childNodes(parent, "subjectCoord")[0] ?? childNodes(parent, "objectCoord")[0] ?? childNodes(parent, "extraNounCoord")[0];
}

/** A noun list rule, or the rest of a list (`subjectCoordClosed`, `subjectCoordRestBare`, …). */
const NP_LIST_RULE = /^(subject|object|extraNoun)Coord(Rest|Free)?(Grounds)?(Bare|Open|Shared|Closed)$/;

/** Two nouns or more and the island (`subjectRun`) or the `/h/` or `/th/` phrase (`subjectFloatRunOpen`, `subjectFloatRunClosed`) right after them. */
const NP_RUN_RULE = /^(subject|object|extraNoun)(?:Run|FloatRun(?:Open|Closed))$/;

/**
 * A run's units: its nouns, an open list that a later join closes (`mergeIslandJoins`, `mergeFloatingJoins`), then its
 * island or its adverbs.
 */
function buildNpRun(cst: CstNode, tables: ClassifyTables): Unit[] {
  const conjuncts = childNodes(cst, "npConjunct");
  const packages = conjuncts.slice(0, -1).map(buildNpPackage);
  const after = conjuncts.at(-1)!;
  const level = NP_RUN_RULE.exec(cst.name)![1] as NpCoord["level"];
  return [
    { kind: "np", coord: { level, parts: [{ items: packages.map((pkg): NpItem => ({ kind: "package", package: pkg })), shared: [] }] } },
    ...(after.name === "islandUnit" ? [{ kind: "island" as const, island: buildIsland(after, tables) }] : flattenHUnits(after, tables)),
  ];
}

/** A noun list's parts, in order, with its right-recursive rest ({@link AgebenSentenceParser.npRules}) flattened. */
function npPartNodes(parent: CstNode): CstNode[] {
  return childNodes(parent, `${parent.name.match(/^(subject|object|extraNoun)/)![1]}CoordPart`).flatMap((node) => (NP_LIST_RULE.test(node.name) ? npPartNodes(node) : [node]));
}

function npCoordParts(cst: CstNode): CstNode[] {
  return NP_LIST_RULE.test(cst.name) ? npPartNodes(cst) : [cst];
}

/** A part's bars, in order, with the run before `barl` ({@link AgebenSentenceParser.barsGrounds}) flattened. */
function barNodes(parent: CstNode): CstNode[] {
  return childNodes(parent, "bar").flatMap((node) => (node.name === "barsGrounds" ? barNodes(node) : [node]));
}

/**
 * A part's bar items. A bare holder word right before a PLAN or WANT bar (`theyomalazun thalom`) is that bar's holder,
 * not a bar of its own (bars.md#bars); before any other bar it stays a bar, which `barCount` rejects.
 */
function barItems(part: CstNode): NpItem[] {
  const bars = barNodes(part).map(buildHUnit);
  const items: NpItem[] = [];
  for (let i = 0; i < bars.length; i += 1) {
    const bar = bars[i]!;
    const next = bars[i + 1];
    if (next && isBareHolder(bar) && isHeldBar(next)) {
      items.push({ kind: "bar", bar: next, holder: bar });
      i += 1;
    } else items.push({ kind: "bar", bar });
  }
  return items;
}

function isBareHolder(unit: HUnit): boolean {
  const family = unit.word.family;
  return family.kind === "x" && family.xFamily === "holder" && unit.modifiers.length === 0 && !unit.hosted;
}

/** A `/th/` PLAN or WANT word with nothing before it: the two bars someone else's goes through a holder word for. */
function isHeldBar(unit: HUnit): boolean {
  const kind = unit.word.overlay?.kind;
  return unit.word.pos === ROLE.stance && (kind === "plan" || kind === "want") && unit.modifiers.length === 0;
}

function buildNpCoord(cst: CstNode, tables: ClassifyTables): NpCoord {
  const parts = npCoordParts(cst);
  const built: NpCoord["parts"] = parts.map((part) => {
    if (part === cst && !NP_LIST_RULE.test(cst.name)) return { items: [{ kind: "package", package: buildNpPackage(part) }], shared: [] };
    const close = partJoinClose(part, "npJoinClose");
    const { join, landmark, shared, joinModifiers, factor } = joinFromClose(close, tables);
    const packages = childNodes(part, "npConjunct").map(buildNpPackage);
    // A hook + `/b/` before the join word rides on the last item as a hosted pair, like a `/ɡ/` with its own `/b/`.
    const itemHook = childToken(part, "itemHook");
    const itemHookBound = childToken(part, "itemHookBound");
    if (itemHook && itemHookBound) {
      const word = lexWordFromToken(itemHook);
      const bound = lexWordFromToken(itemHookBound);
      packages.at(-1)!.adjs.push({ word, modifiers: [], hosted: { bound } });
    }
    const items: NpItem[] = [
      ...packages.map((pkg): NpItem => ({ kind: "package", package: pkg })),
      ...barItems(part),
    ];
    const tag = childToken(part, "groupTag");
    return {
      items,
      ...(join ? { join } : {}),
      ...(landmark ? { landmark } : {}),
      shared,
      ...(joinModifiers ? { joinModifiers } : {}),
      ...(factor ? { factor } : {}),
      ...(tag ? { tag: lexWordFromToken(tag) } : {}),
    };
  });
  const joinTok = built.find((part) => part.join)?.join;
  let level: NpCoord["level"] = ROLE.subject;
  if (joinTok) {
    const pos = joinTok.pos;
    if (pos === ROLE.object || pos === ROLE.extraNoun) level = pos;
  } else {
    const firstPkg = built.flatMap((p) => p.items).find((i) => i.kind === "package");
    if (firstPkg && firstPkg.kind === "package") {
      const pos = firstPkg.package.head.pos;
      if (pos === ROLE.object || pos === ROLE.extraNoun || pos === ROLE.subject) level = pos;
    }
  }
  return { level, parts: built };
}

/** A verb list's parts, in order, with the right-recursive tail ({@link AgebenSentenceParser.vpCoord}) flattened. */
function vpPartNodes(parent: CstNode): CstNode[] {
  return childNodes(parent, "vpCoordPart").flatMap((node) => (node.name.startsWith("vpTail") ? vpPartNodes(node) : [node]));
}

/** A verb part's item units, in order, with their chain ({@link AgebenSentenceParser.vpItemsStart}) flattened. */
function vpItemNodes(parent: CstNode): CstNode[] {
  return childNodes(parent, "vpItemUnit").flatMap((node) => (node.name.startsWith("vpItems") ? vpItemNodes(node) : [node]));
}

function buildVpCoord(cst: CstNode, tables: ClassifyTables): VpCoord {
  const parts = cst.name === "vpCoord" ? vpPartNodes(cst) : [cst];
  return {
    parts: parts.map((part) => {
      const close = partJoinClose(part, "verbJoinClose");
      const { join, shared, joinModifiers } = joinFromClose(close, tables);
      const verbs = childTokens(part, "V");
      const hostedVerbs = childTokens(part, "B").map((b) => {
        const verb = verbs.filter((v) => v.startOffset < b.startOffset).at(-1)!;
        return { verb: lexWordFromToken(verb), hosted: { bound: lexWordFromToken(b) } };
      });
      // A speech-act verb whose sentence follows is its stand-in (`vpStandIn`), which `splitUnits` splits the clause at.
      const items = verbs.map(lexWordFromToken).map((verb) => (part.name === "vpStandIn" ? { ...verb, reading: "standIn" as const } : verb));
      const itemUnits = groupItemUnits(vpItemNodes(part), verbs, items, tables);
      const built = {
        items,
        ...(join ? { join } : {}),
        shared,
        ...(joinModifiers ? { joinModifiers } : {}),
        ...(itemUnits.length > 0 ? { itemUnits } : {}),
      };
      return hostedVerbs.length > 0 ? { ...built, hostedVerbs } : built;
    }),
  };
}

/** A verb run's units: its verbs, an open list that a later join closes ({@link mergeIslandVerbs}), the island's own words, and the island. */
function buildVpRun(cst: CstNode, tables: ClassifyTables): Unit[] {
  const last = childTokens(cst, "V").at(-1)!.startOffset;
  const all = vpItemNodes(cst);
  const nodes = all.filter((node) => node.name !== "islandUnit");
  const before = nodes.filter((node) => firstOffset(node) < last);
  const run: CstNode = { ...cst, name: "vpCoordPart", children: { ...cst.children, vpItemUnit: before } };
  return [
    { kind: "vp", coord: buildVpCoord(run, tables) },
    ...nodes.filter((node) => firstOffset(node) > last).flatMap((node) => expandUnits(node, tables)),
    { kind: "island", island: buildIsland(all.find((node) => node.name === "islandUnit")!, tables) },
  ];
}

function firstOffset(cst: CstNode): number {
  let min = Infinity;
  for (const kids of Object.values(cst.children)) {
    for (const kid of kids) {
      const offset = "image" in kid ? kid.startOffset : firstOffset(kid);
      if (offset < min) min = offset;
    }
  }
  return min;
}

/** Each item unit goes with the first verb after it, in spoken order. */
function groupItemUnits(cstUnits: CstNode[], verbs: IToken[], items: LexWord[], tables: ClassifyTables): { verb: LexWord; units: Unit[] }[] {
  const out: { verb: LexWord; units: Unit[] }[] = [];
  for (const cst of [...cstUnits].sort((a, b) => firstOffset(a) - firstOffset(b))) {
    const index = verbs.findIndex((v) => v.startOffset > firstOffset(cst));
    const verb = items[index]!;
    let entry = out.find((e) => e.verb === verb);
    if (!entry) out.push((entry = { verb, units: [] }));
    entry.units.push(...expandUnits(cst, tables));
  }
  return out;
}

function buildHUnit(cst: CstNode): HUnit {
  const h = childToken(cst, "H")!;
  const boundTok = childToken(cst, "B");
  const hosted = buildHosted(cst, boundTok ?? childToken(cst, "Odo"), childToken(cst, "G"), boundTok ? childToken(cst, "Odo") : undefined);
  return {
    word: lexWordFromToken(h),
    modifiers: childTokens(cst, "W").map(lexWordFromToken),
    ...(hosted ? { hosted } : {}),
  };
}

function buildHookUnit(cst: CstNode): Extract<Unit, { kind: "hook" }> {
  const zone = childNodes(cst, "zone")[0];
  return {
    kind: "hook",
    word: lexWordFromToken(childToken(cst, "Hook")!),
    modifiers: childTokens(cst, "W").map(lexWordFromToken),
    ...(zone ? { zone: buildHUnit(zone) } : {}),
    ...(zone && childToken(zone, "Held") ? { heldIntention: lexWordFromToken(childToken(zone, "Held")!) } : {}),
  };
}

/** A same-role pair as the two units it stands for: the word, as an in-clause hook, then its blank's phrase. */
function buildSameRolePair(cst: CstNode): Unit[] {
  const hook: Unit = { kind: "hook", word: lexWordFromToken(childToken(cst, "Hook")!), modifiers: [] };
  const blank = lexWordFromToken(childToken(cst, "Blank")!);
  if (blank.pos === ROLE.verb) return [hook, { kind: "vp", coord: { parts: [{ items: [], join: blank, shared: [] }] } }];
  return [hook, { kind: "np", coord: { level: blank.pos === ROLE.object ? ROLE.object : ROLE.subject, parts: [{ items: [], join: blank, shared: [] }] } }];
}

function flattenHUnits(cst: CstNode, tables: ClassifyTables): Unit[] {
  const parts = coordParts(cst, "adverbCoord", "adverbCoordPart");
  const units: Unit[] = [];
  for (const part of parts) {
    const hUnits = childNodes(part, "hUnitRule").map(buildHUnit);
    const close = partJoinClose(part, "adverbJoinClose");
    const { join } = joinFromClose(close, tables);
    const lateBound = childToken(part, "lateBound");
    const last = hUnits.at(-1);
    if (lateBound && last) last.hosted = { bound: lexWordFromToken(lateBound), afterJoin: true };
    for (const unit of hUnits) units.push({ kind: ROLE.adverb, unit });
    // Keep the fence (`/h/` or stance `thul` / `thol` / …) so it is not silently dropped.
    if (join) units.push({ kind: ROLE.adverb, unit: { word: join, modifiers: [] } });
  }
  return units;
}

function buildAdjectiveCoord(cst: CstNode, tables: ClassifyTables): AdjectiveCoord {
  return {
    parts: coordParts(cst, "adjectiveCoord", "adjectiveCoordPart").map((part) => {
      const { join, shared, joinModifiers } = joinFromClose(partJoinClose(part, "adjectiveJoinClose"), tables);
      const items: GItem[] = childNodes(part, "adjectivePackage").map((g) => ({ kind: "adj", adj: buildAdjectivePackage(g) }));
      return { items, ...(join ? { join } : {}), shared, ...(joinModifiers ? { joinModifiers } : {}) };
    }),
  };
}

/** `/ɡ/` material that can continue an adjective list: an adjective, a `/ɡ/` coord, or an island of those. */
function isGMaterial(unit: Unit | undefined): boolean {
  if (unit?.kind === "predicate" || unit?.kind === "adjectiveCoord") return true;
  return unit?.kind === "island" && unit.island.units.length > 0 && unit.island.units.every(isGMaterial);
}

/**
 * A lone `/ɡ/` join word, which closes the adjectives before it. A join-relation (`gan bluwedal`, join-relations.md) is
 * spelled on a join series too, but it is an adjective: it closes nothing and keeps its `/b/`.
 */
export function isLoneGJoin(adj: AdjectivePackage): boolean {
  return adj.word.family.kind === "joinMarker" && adj.word.reading !== "joinRelation";
}

function hasGJoin(unit: Unit): boolean {
  if (unit.kind === "adjectiveCoord") return true;
  if (unit.kind === "predicate") return isLoneGJoin(unit.adj);
  return unit.kind === "island" && unit.island.units.some(hasGJoin);
}

type GToken = GItem | { kind: "join"; join: LexWord; shared: CoordShared[]; joinModifiers?: LexWord[] };

function gTokens(unit: Unit): GToken[] {
  if (unit.kind === "island") return [{ kind: "island", island: unit.island }];
  if (unit.kind === "predicate") {
    return isLoneGJoin(unit.adj)
      ? [{ kind: "join", join: unit.adj.word, shared: [], ...(unit.adj.modifiers.length ? { joinModifiers: unit.adj.modifiers } : {}) }]
      : [{ kind: "adj", adj: unit.adj }];
  }
  if (unit.kind === "adjectiveCoord") {
    return unit.coord.parts.flatMap((part): GToken[] => [
      ...part.items,
      ...(part.join
        ? [{ kind: "join" as const, join: part.join, shared: part.shared, ...(part.joinModifiers ? { joinModifiers: part.joinModifiers } : {}) }]
        : []),
    ]);
  }
  return [];
}

/** Right-close parts from a flat run: each join closes the items since the previous join. */
function adjectiveCoordFromTokens(tokens: GToken[]): AdjectiveCoord {
  const parts: AdjectiveCoord["parts"] = [];
  let items: GItem[] = [];
  for (const token of tokens) {
    if (token.kind === "join") {
      parts.push({ items, join: token.join, shared: token.shared, ...(token.joinModifiers ? { joinModifiers: token.joinModifiers } : {}) });
      items = [];
    } else items.push(token);
  }
  if (items.length > 0) parts.push({ items, shared: [] });
  return { parts };
}

export function adjectiveCoordAdjs(coord: AdjectiveCoord): AdjectivePackage[] {
  return coord.parts.flatMap((part) =>
    part.items.flatMap((item) =>
      item.kind === "adj"
        ? [item.adj]
        : item.island.units.flatMap((u) => (u.kind === "predicate" || u.kind === "adjectiveCoord" ? gTokens(u) : []))
            .flatMap((t) => (t.kind === "adj" ? [t.adj] : [])),
    ),
  );
}

/**
 * Gather a joined `/ɡ/` list into one structure (joins.md § right-close). After a noun whose package already
 * has adjectives, the list is attributive on that package; elsewhere it is one predicate `adjectiveCoord` unit.
 */
function mergeAdjLists(units: Unit[]): Unit[] {
  const out: Unit[] = [];
  let i = 0;
  while (i < units.length) {
    const unit = units[i]!;
    let j = i;
    while (j < units.length && isGMaterial(units[j])) j += 1;
    if (j === i) {
      out.push(unit);
      i += 1;
      continue;
    }
    const run = units.slice(i, j);
    if (!run.some(hasGJoin)) {
      out.push(...run);
      i = j;
      continue;
    }
    const prev = out.at(-1);
    const lastPart = prev?.kind === "np" ? prev.coord.parts.at(-1) : undefined;
    const lastItem = lastPart && !lastPart.join ? lastPart.items.at(-1) : undefined;
    // `/ɡ/` right after a noun describes it (as `npPackage` does); a bare leading join (`zodogol gal`) stays apart.
    const first = run[0]!;
    const leadingJoin = first.kind === "adjectiveCoord" && first.coord.parts[0]!.items.length === 0;
    const attributive =
      lastItem?.kind === "package" &&
      !lastItem.package.adjCoord &&
      (lastItem.package.adjs.length > 0 || !leadingJoin);
    if (!attributive && run.length === 1 && run[0]!.kind === "adjectiveCoord") {
      out.push(run[0]!);
      i = j;
      continue;
    }
    if (attributive && lastItem.kind === "package") {
      const pkg = lastItem.package;
      const tokens: GToken[] = [...pkg.adjs.map((adj): GItem => ({ kind: "adj", adj })), ...run.flatMap(gTokens)];
      const adjCoord = adjectiveCoordFromTokens(tokens);
      lastItem.package = { ...pkg, adjs: adjectiveCoordAdjs(adjCoord), adjCoord };
    } else {
      out.push({ kind: "adjectiveCoord", coord: adjectiveCoordFromTokens(run.flatMap(gTokens)) });
    }
    i = j;
  }
  return out;
}

function flattenAdjectiveCoord(cst: CstNode, tables: ClassifyTables): Unit[] {
  const parts = coordParts(cst, "adjectiveCoord", "adjectiveCoordPart");
  const units: Unit[] = [];
  for (const part of parts) {
    for (const g of childNodes(part, "adjectivePackage")) {
      units.push({ kind: "predicate", adj: buildAdjectivePackage(g) });
    }
    // Keep the fence (`gul`, `gel`, …) and its shared word so neither is silently dropped.
    const { join, shared } = joinFromClose(partJoinClose(part, "adjectiveJoinClose"), tables);
    if (join) units.push({ kind: "predicate", adj: { word: join, modifiers: [] } });
    for (const item of shared) {
      if (item.word.pos === ROLE.adjective) units.push({ kind: "predicate", adj: item as AdjectivePackage });
      else if (item.word.pos === ROLE.adverb) units.push({ kind: ROLE.adverb, unit: item as HUnit });
    }
  }
  return units;
}

function buildUnit(cst: CstNode, tables: ClassifyTables): Unit {
  const island = childNodes(cst, "islandUnit")[0];
  if (island) return { kind: "island", island: buildIsland(island, tables) };
  const np = npCoordCst(cst);
  if (np) return { kind: "np", coord: buildNpCoord(np, tables) };
  const vp = childNodes(cst, "vpCoord")[0];
  if (vp) return { kind: "vp", coord: buildVpCoord(vp, tables) };
  const g = childNodes(cst, "adjectiveCoord")[0];
  if (g) {
    const preds = flattenAdjectiveCoord(g, tables);
    return preds[0] ?? { kind: "predicate", adj: { word: lexWordFromToken(childToken(g, "G")!), modifiers: [] } };
  }
  const h = childNodes(cst, "adverbCoord")[0];
  if (h) {
    const hs = flattenHUnits(h, tables);
    return hs[0] ?? { kind: ROLE.adverb, unit: { word: lexWordFromToken(childToken(h, "H")!), modifiers: [] } };
  }
  const hook = childNodes(cst, "hookUnit")[0];
  if (hook) return buildHookUnit(hook);
  const pair = childNodes(cst, "sameRolePair")[0];
  if (pair) return buildSameRolePair(pair)[0]!;
  throw new SentenceParseError(`Unhandled unit: ${Object.keys(cst.children).join(",")}`);
}

function expandUnits(cst: CstNode, tables: ClassifyTables): Unit[] {
  const island = childNodes(cst, "islandUnit")[0];
  if (island) return [{ kind: "island", island: buildIsland(island, tables) }];
  const np = npCoordCst(cst);
  if (np && NP_RUN_RULE.test(np.name)) return buildNpRun(np, tables);
  if (np) return [{ kind: "np", coord: buildNpCoord(np, tables) }];
  const vp = childNodes(cst, "vpCoord")[0];
  if (vp?.name === "vpRun") return buildVpRun(vp, tables);
  if (vp) return [{ kind: "vp", coord: buildVpCoord(vp, tables) }];
  const g = childNodes(cst, "adjectiveCoord")[0];
  if (g) {
    const coord = buildAdjectiveCoord(g, tables);
    return coord.parts.some((part) => part.join) ? [{ kind: "adjectiveCoord", coord }] : flattenAdjectiveCoord(g, tables);
  }
  const h = childNodes(cst, "adverbCoord")[0];
  if (h) return flattenHUnits(h, tables);
  const hook = childNodes(cst, "hookUnit")[0];
  if (hook) return [buildHookUnit(hook)];
  const pair = childNodes(cst, "sameRolePair")[0];
  if (pair) return buildSameRolePair(pair);
  return [buildUnit(cst, tables)];
}

function buildClauseItem(cst: CstNode, tables: ClassifyTables): Clause {
  const standInTok = childToken(cst, "standIn");
  const units = chainUnits(cst).flatMap((unit) => expandUnits(unit, tables));
  if (!standInTok) return finalizeClause(units, tables);
  const standIn: Unit = { kind: "clauseCoord", coord: { links: [{ join: lexWordFromToken(standInTok) }] } };
  if (units.length === 0) return { units: [standIn] };
  const rest = finalizeClause(units, tables);
  return { ...rest, units: [standIn, ...rest.units] };
}

/** The innermost forward dependent a clause opens: its stand-in's sentence, or that sentence's own. */
function innermostDependent(clause: Clause | undefined): OdoDependent | undefined {
  let dep = clause?.dependent;
  while (dep?.clause.dependent) dep = dep.clause.dependent;
  return dep;
}

/**
 * Join clause items. The sentence after a forward stand-in runs to the end of the written sentence,
 * so clause joins after it stay inside that dependent (dependents.md#dependent-clauses).
 */
function joinClauseItems(items: (Clause | undefined)[], joins: LexWord[]): Clause {
  if (joins.length === 0) return items[0]!;
  const at = items.findIndex((item, i) => i < joins.length && innermostDependent(item));
  if (at >= 0) {
    const dep = innermostDependent(items[at])!;
    dep.clause = joinClauseItems([dep.clause, ...items.slice(at + 1)], joins.slice(at));
    return joinClauseItems(items.slice(0, at + 1), joins.slice(0, at));
  }
  return {
    units: [
      {
        kind: "clauseCoord",
        coord: { first: items[0], links: joins.map((join, i) => ({ join, clause: items[i + 1] })) },
      },
    ],
  };
}

function buildClause(cst: CstNode, tables: ClassifyTables): Clause {
  const items: CstNode[] = [];
  const joins: IToken[] = [];
  for (let node: CstNode | undefined = cst; node; node = childNodes(node, "clauseRest")[0]) {
    items.push(...childNodes(node, "clauseItem"));
    joins.push(...childTokens(node, "midJoin"));
  }
  return joinClauseItems(items.map((item) => buildClauseItem(item, tables)), joins.map(lexWordFromToken));
}

/** The turn's implied act from its answer: the first polar word of a pair (questions.md#polar-particle). */
function impliedForceFromPolars(polars: LexWord[]): ImpliedForce | undefined {
  const answer = polars[0];
  if (!answer) return undefined;
  return answer.ending === ENDING.abstract ? "forWhatItsWorth" : "statement";
}

/** One left-edge node with its right-recursive rest ({@link AgebenSentenceParser.leftEdgeForce}) merged in, in order. */
function flattenEdge(cst: CstNode): CstNode {
  const rest = childNodes(cst, "leftEdgeRest")[0];
  if (!rest) return cst;
  const inner = flattenEdge(rest);
  const children: CstNode["children"] = {};
  for (const [key, kids] of [...Object.entries(cst.children), ...Object.entries(inner.children)]) {
    if (key !== "leftEdgeRest") children[key] = [...(children[key] ?? []), ...kids] as CstNode["children"][string];
  }
  return { ...cst, children };
}

function buildLeftEdge(edge: CstNode | undefined): LeftEdge {
  if (!edge) {
    return { vocatives: [], interjections: [], polars: [], impliedForce: "statement" };
  }
  const cst = flattenEdge(edge);

  const words = childNodes(cst, "turnWord");
  const mods = (word: CstNode): TurnWordMods => {
    const w = childTokens(word, "W").map(lexWordFromToken);
    return { glAdjs: childNodes(word, "glAdj").map(buildAdjectivePackage), ...(w.length > 0 ? { w } : {}), adjs: adjNodes(word).map(buildAdjectivePackage) };
  };
  const described = (list: TurnWordMods[]) => list.some((m) => m.glAdjs.length > 0 || m.w || m.adjs.length > 0);
  const calls = words.filter((word) => childToken(word, "Vocative"));
  const reactions = words.filter((word) => childToken(word, "Interjection"));
  const vocatives = calls.map((call) => lexWordFromToken(childToken(call, "Vocative")!));
  const vocativeAdjs = calls.map(mods);
  const interjections = reactions.map((reaction) => lexWordFromToken(childToken(reaction, "Interjection")!));
  const interjectionMods = reactions.map(mods);
  const polars = childTokens(cst, "Polar").map(lexWordFromToken);
  const hookToks = childTokens(cst, "Hook").sort((a, b) => a.startOffset - b.startOffset);
  const forceTok = childToken(cst, "Force");
  const force = forceTok ? lexWordFromToken(forceTok) : undefined;
  const leadTok = childToken(cst, "LeadForce");
  const impliedForce = force ? undefined : impliedForceFromPolars(polars) ?? "statement";
  const hookModifiers = childTokens(cst, "W").map(lexWordFromToken);

  return {
    vocatives,
    ...(described(vocativeAdjs) ? { vocativeAdjs } : {}),
    interjections,
    ...(described(interjectionMods) ? { interjectionMods } : {}),
    polars,
    hook: hookToks[0] ? lexWordFromToken(hookToks[0]) : undefined,
    ...(hookToks.length > 1 ? { moreHooks: hookToks.slice(1).map(lexWordFromToken) } : {}),
    hookModifiers: hookModifiers.length > 0 ? hookModifiers : undefined,
    ...(leadTok ? { leadForce: lexWordFromToken(leadTok) } : {}),
    ...(force ? { force } : {}),
    impliedForce,
  };
}

function buildBodyClause(cst: CstNode, tables: ClassifyTables, trailingPunct?: IToken): BodyClause {
  const join = childToken(cst, "crossJoin");
  const linkerTok = childToken(cst, "Linker") ?? join;
  const clauseCst = childNodes(cst, "clause")[0];
  const marker = childToken(cst, "topicMarker");
  // A run of `/w/` words after the linker is a short reply (`xezem wamezem.`), as one alone is ({@link buildWReply}).
  const wRun = (cst.children["wReply"] ?? []).filter((kid): kid is IToken => "image" in kid);
  return {
    ...(marker ? { topicMarker: lexWordFromToken(marker) } : {}),
    ...(wRun.length > 0 ? { wReply: wRun.map(lexWordFromToken) } : {}),
    linker: linkerTok ? lexWordFromToken(linkerTok) : undefined,
    ...(join && join !== linkerTok ? { joinAfterLinker: lexWordFromToken(join) } : {}),
    clause: clauseCst ? buildClause(clauseCst, tables) : { units: [] },
    punct: trailingPunct ? punctFromToken(trailingPunct) : undefined,
  };
}

/** A one-citation sentence: its phrase is the body's only unit, a noun list with no join ({@link BodyClause.fragment}). */
function buildFragment(cst: CstNode, tables: ClassifyTables, trailingPunct?: IToken): BodyClause {
  return {
    fragment: true,
    clause: { units: [{ kind: "np", coord: buildNpCoord(cst, tables) }] },
    punct: trailingPunct ? punctFromToken(trailingPunct) : undefined,
  };
}

/** A sentence of `/w/` words alone, a short reply: the words, and no clause ({@link BodyClause.wReply}). */
function buildWReply(tokens: IToken[], trailingPunct?: IToken): BodyClause {
  return {
    wReply: tokens.map(lexWordFromToken),
    clause: { units: [] },
    punct: trailingPunct ? punctFromToken(trailingPunct) : undefined,
  };
}

/** Widens `range` to the places (`position`) of the first and last token under a CST node, whose children are in no particular order. */
function widen(range: { start: number; end: number }, cst: CstNode, position: ReadonlyMap<IToken, number>): void {
  for (const key in cst.children) {
    for (const kid of cst.children[key]!) {
      if (!("image" in kid)) {
        widen(range, kid, position);
        continue;
      }
      const at = position.get(kid)!;
      if (at < range.start) range.start = at;
      if (at > range.end) range.end = at;
    }
  }
}

/**
 * Group the document's sentences into utterances. A sentence with a left edge opens a new utterance, and so does one
 * that starts with a hook (an extra-noun hook after a sentence end starts a new turn). A bare body (no `/x/` word in
 * front) after a question, command, request or prohibition opens one too: it is a statement, implied `yal`; only a
 * sentence linker keeps the prior act (sentence-linkers.md#past-a-period). So does any sentence after a bodiless turn of a
 * call, *yes* / *no*, or an interjection ({@link afterTurnWord}). Any other sentence continues the utterance
 * before it. Each body takes the period right after its sentence, and a bodiless turn its own. Closed forms read as
 * `tables.inventory` spells them.
 */
export function buildUtterances(cst: CstNode, tokens: IToken[], tables: ClassifyTables): Utterance[] {
  const position = new Map(tokens.map((token, i) => [token, i]));
  const sentences = childNodes(cst, "sentence").map((sentence) => {
    const range = { start: Infinity, end: -Infinity };
    widen(range, sentence, position);
    return { cst: sentence, ...range };
  });
  const utterances: Utterance[] = [];
  for (const sentence of sentences) {
    const edge = childNodes(sentence.cst, "leftEdge")[0];
    const body = childNodes(sentence.cst, "edgeBody")[0] ?? childNodes(sentence.cst, "bodyClause")[0];
    // The `fragment` label holds a citation phrase (a node) or a run of `/w/` words (tokens).
    const fragments = sentence.cst.children["fragment"] ?? [];
    const fragment = fragments.find((kid): kid is CstNode => !("image" in kid));
    const wRun = fragments.filter((kid): kid is IToken => "image" in kid);
    const prior = utterances.at(-1);
    if (!prior || edge || tokenIs(tokens[sentence.start]!, Hook) || afterNonStatement(prior, body) || afterTurnWord(prior, body)) {
      utterances.push({ left: buildLeftEdge(edge), bodies: [] });
    }
    const next = tokens[sentence.end + 1];
    const punct = next && tokenIs(next, Period) ? next : undefined;
    if (body) utterances.at(-1)!.bodies.push(buildBodyClause(body, tables, punct));
    if (fragment) utterances.at(-1)!.bodies.push(buildFragment(fragment, tables, punct));
    if (wRun.length > 0) utterances.at(-1)!.bodies.push(buildWReply(wRun, punct));
    if (!body && !fragment && wRun.length === 0 && punct) utterances.at(-1)!.punct = punctFromToken(punct);
  }
  return utterances;
}

/**
 * A bare body after an utterance whose real act is not a statement: no sentence linker, topic word or cross-period join
 * in front, so it starts its own implied statement (sentence-linkers.md#past-a-period).
 */
function afterNonStatement(prior: Utterance, body: CstNode | undefined): boolean {
  const act = actWord(prior.left);
  if (!act || (act.family.kind === "joinMarker" && act.family.series === SERIES.and)) return false;
  return !body || !(childToken(body, "Linker") ?? childToken(body, "crossJoin") ?? childToken(body, "topicMarker"));
}

/**
 * A sentence after a turn word closed by a period with no body: a call, *yes* / *no*, or an interjection is a whole move
 * of its own, so the next sentence starts its own utterance; it is not said to that person by the call and carries no
 * polar link or interjection frame (sentence-linkers.md#past-a-period). When the turn also wrote an act word, only a bare
 * body leaves it; a sentence linker keeps that act ({@link afterNonStatement}).
 */
function afterTurnWord(prior: Utterance, body: CstNode | undefined): boolean {
  const { vocatives, polars, interjections } = prior.left;
  if (prior.bodies.length > 0 || vocatives.length + polars.length + interjections.length === 0) return false;
  if (!actWord(prior.left)) return true;
  return !body || !(childToken(body, "Linker") ?? childToken(body, "crossJoin") ?? childToken(body, "topicMarker"));
}
