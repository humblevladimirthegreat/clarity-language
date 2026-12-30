/**
 * One walk over the sentence AST, in surface order. Resolve, enforce and inspect are
 * handler sets over it, so a new AST field is added here once (proposals: parser-rule-consolidation B2).
 *
 * `word` fires for every word a node holds, with the slot it fills. `join` fires where a
 * join word sits (before its shared items). `enter` / `exit` bracket every node; `enter` may
 * return {@link SKIP} to leave the node's children unvisited.
 */
import type {
  BodyClause,
  Clause,
  ClauseCoord,
  CoordShared,
  AdjectiveCoord,
  AdjectivePackage,
  Hosted,
  HUnit,
  IslandUnit,
  LeftEdge,
  LexWord,
  NpCoord,
  NpItem,
  NpPackage,
  ParseResult,
  ScaleShared,
  TurnWordMods,
  Unit,
  Utterance,
  VpCoord,
  VpItem,
} from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";

/** What a visitor's `enter` returns to leave the node's children unvisited (its `exit` is not called either). */
export const SKIP = "skip";
type Skip = typeof SKIP;

/** The slot a word fills where the walk meets it, passed to a visitor's `word` handler. */
export type WordSlot =
  | "vocative"
  | "interjection"
  | "polar"
  | "hook"
  | "hookModifier"
  | "force"
  | "leadForce"
  | "linker"
  | "joinAfterLinker"
  | "wReply"
  | "modifier"
  | "asOf"
  | "asOfBound"
  | "likeness"
  | "likenessModel"
  | "head"
  | "bound"
  | "boundMember"
  | "boundJoinClose"
  | "boundAmount"
  | "boundGrounds"
  | "hostedBound"
  | "joinLandmark"
  | "item"
  | "joinModifier"
  | "factor"
  | "orodo"
  | "tag"
  | "groupTag"
  | "unit";

/** Where a join word sits: its coord, part index, and (for a clause chain) the link. */
export type JoinSite =
  | { kind: "np"; coord: NpCoord; index: number }
  | { kind: "g"; coord: AdjectiveCoord; index: number }
  | { kind: "vp"; coord: VpCoord; index: number }
  | { kind: "clauseCoord"; coord: ClauseCoord; index: number };

/** A node the walk enters and exits, tagged by kind, with the AST value it wraps. */
export type AstNode =
  | { kind: "utterance"; utterance: Utterance; index: number }
  | { kind: "body"; body: BodyClause }
  | { kind: "clause"; clause: Clause }
  | { kind: "np"; coord: NpCoord }
  | { kind: "g"; coord: AdjectiveCoord }
  | { kind: "vp"; coord: VpCoord }
  | { kind: "clauseCoord"; coord: ClauseCoord }
  | { kind: "adjectivePackage"; pkg: AdjectivePackage }
  | { kind: "hUnit"; unit: HUnit }
  | { kind: "npPackage"; pkg: NpPackage }
  | { kind: "shared"; join: LexWord | undefined; item: CoordShared }
  | { kind: "island"; island: IslandUnit };

/** A handler set over the walk; every handler is optional. */
export type Visitor = {
  word?(word: LexWord, slot: WordSlot): void;
  join?(join: LexWord, site: JoinSite): void;
  enter?(node: AstNode): Skip | void;
  exit?(node: AstNode): void;
};

/**
 * True when a coord's shared item is a rank join's scale (a digitless number after the join), not a plain shared word.
 */
export function isScaleShared(item: CoordShared): item is ScaleShared {
  return "kind" in item;
}

/** A shared `/ɡ/` package (adjective shared by every conjunct). */
export function isSharedAdjectivePackage(item: CoordShared): item is AdjectivePackage {
  return item.word.pos === ROLE.adjective;
}

/** Kind reference: standalone `zuan` + the kind on shared `/ɡ/` names the kind itself (joins.md § kind reference). */
export function isKindReference(part: NpCoord["parts"][number]): boolean {
  const join = part.join;
  return (
    part.items.length === 0 &&
    join?.family.kind === "joinMarker" &&
    join.family.series === SERIES.everythingBut &&
    join.ending === ENDING.named &&
    part.shared.some(isSharedAdjectivePackage)
  );
}

/**
 * A `/ɡ/` clause hinge with no `/b/` of its own right before one that has one: one hinge, sharing that `/b/`
 * (`gebem gahum blugalal`, because-and-iff.md#choosing-a-hinge).
 */
function stacksGHinge(lead: AdjectivePackage | undefined, hinge: AdjectivePackage | undefined): boolean {
  const isHinge = (adj: AdjectivePackage | undefined) => adj?.word.pos === ROLE.adjective && adj.word.reading === "overlay" && adj.word.overlay?.kind === "clause_hinge";
  return isHinge(lead) && !lead!.hosted && isHinge(hinge) && !!hinge!.hosted;
}

/**
 * The `/ɡ/` words a verbless clause's predicate holds among a noun's adjectives: its `predicateAdj`, with a stacked hinge
 * right before it ({@link stacksGHinge}); none when the noun does not hold it (predication.md#property-is-adj).
 */
export function predicateAdjs(clause: Clause, adjs: readonly AdjectivePackage[]): AdjectivePackage[] {
  const at = clause.predicateAdj ? adjs.indexOf(clause.predicateAdj) : -1;
  if (at < 0) return [];
  return stacksGHinge(adjs[at - 1], adjs[at]) ? [adjs[at - 1]!, adjs[at]!] : [adjs[at]!];
}

/**
 * *No K*: a `zul` fence with no items + the kind on shared `/ɡ/` (universals-domains.md#universals-domains-generics): the
 * same shape as *every K*, so its kind is the shared kind and its fence a binder (`joinSeries:not:kind`).
 */
export function isNoKindFence(part: NpCoord["parts"][number]): boolean {
  const join = part.join;
  return (
    part.items.length === 0 &&
    join?.family.kind === "joinMarker" &&
    join.reading === "join" &&
    join.family.series === SERIES.not &&
    join.ending === ENDING.concrete &&
    part.shared.some(isSharedAdjectivePackage)
  );
}

/** Greeting: a prefix-less named citation said alone, with any family name (`azawan.`, word-endings.md § greeting). */
export function isGreeting(clause: Clause): boolean {
  const [only, ...rest] = clause.units;
  if (rest.length > 0 || only?.kind !== "np" || only.coord.parts.length !== 1) return false;
  const [part] = only.coord.parts;
  const [item, ...more] = part!.items;
  if (more.length > 0 || part!.join || item?.kind !== "package") return false;
  const { head, adjs, glAdjs, adjCoord } = item.package;
  // A full name greets too (`SELFn galuden.`): only family-name `/ɡ/` words on **-n** (proper-names.md#multipart-names).
  const familyName = (adj: AdjectivePackage) => adj.word.ending === ENDING.named && !adj.hosted && adj.modifiers.length === 0;
  return !head.pos && head.ending === ENDING.named && !adjCoord && adjs.every(familyName) && glAdjs.every(familyName);
}

/** A shared `/h/` or `/th/` unit. */
export function isSharedHUnit(item: CoordShared): item is HUnit {
  return item.word.pos === ROLE.adverb || item.word.pos === ROLE.stance;
}

/**
 * The clause group an island holds (`{ zalazun veruvol xel zahelan vezuvel }`, scope-islands.md#clause-groups): its one
 * unit, a clause join whose first clause is the island's opening chain. A phrase island never holds a clause join.
 */
export function islandClauseGroup(units: readonly Unit[]): ClauseCoord | undefined {
  const [unit, ...rest] = units;
  return unit?.kind === "clauseCoord" && unit.coord.first && rest.length === 0 ? unit.coord : undefined;
}

/** The slot an island fills: its one phrase's (`{ hogugem dodozel }` fills `/d/`), or none for a `/ɡ/` stack and a clause group. */
export function islandSlot(island: IslandUnit): NpCoord["level"] | typeof ROLE.verb | undefined {
  for (const unit of island.units) {
    if (unit.kind === "np") return unit.coord.level;
    if (unit.kind === "vp") return ROLE.verb;
  }
  return undefined;
}

/** The clause group a clause is, when its one unit is an island that holds one (`… xol { B xel C }`): a right group. */
export function clauseIslandGroup(clause: Clause): ClauseCoord | undefined {
  const [unit, ...rest] = clause.units;
  return unit?.kind === "island" && rest.length === 0 && !clause.dependent ? islandClauseGroup(unit.island.units) : undefined;
}

/** Walks every utterance of a parse in surface order. */
export function visitResult(result: ParseResult, v: Visitor): void {
  result.utterances.forEach((utterance, index) => visitUtterance(utterance, index, v));
}

/** Walks one utterance: its left edge (calls, reactions, polar words, hooks, force), then each body clause. */
export function visitUtterance(utterance: Utterance, index: number, v: Visitor): void {
  const node: AstNode = { kind: "utterance", utterance, index };
  if (v.enter?.(node) === SKIP) return;
  visitLeftEdge(utterance.left, v);
  for (const body of utterance.bodies) visitBody(body, v);
  v.exit?.(node);
}

/** A turn word (a call or a reaction) with its modifiers: a `/ɡ/` before it, its `w` words, then its `/ɡ/` words after it. */
export function turnWord(word: LexWord, mods: TurnWordMods | undefined, slot: WordSlot, v: Visitor): void {
  for (const adj of mods?.glAdjs ?? []) visitAdjectivePackage(adj, v);
  for (const x of mods?.w ?? []) v.word?.(x, "modifier");
  v.word?.(word, slot);
  for (const adj of mods?.adjs ?? []) visitAdjectivePackage(adj, v);
}

function visitLeftEdge(left: LeftEdge, v: Visitor): void {
  const w = (words: LexWord[] | LexWord | undefined, slot: WordSlot) => words && [words].flat().forEach((x) => v.word?.(x, slot));
  left.vocatives.forEach((call, i) => turnWord(call, left.vocativeAdjs?.[i], "vocative", v));
  left.interjections.forEach((reaction, i) => turnWord(reaction, left.interjectionMods?.[i], "interjection", v));
  w(left.polars, "polar");
  w(left.hook, "hook");
  w(left.moreHooks, "hook");
  w(left.hookModifiers, "hookModifier");
  w(left.leadForce, "leadForce");
  w(left.force, "force");
}

function visitBody(body: BodyClause, v: Visitor): void {
  const node: AstNode = { kind: "body", body };
  if (v.enter?.(node) === SKIP) return;
  if (body.topicMarker) v.word?.(body.topicMarker, "unit");
  if (body.linker) v.word?.(body.linker, "linker");
  // Read after the linker's visit: the resolver gives them back to the clause when that word is no topic (`returnTopicAdjs`).
  if (body.linker && body.topicAdjs) visitDescribed({ glAdjs: [], head: body.linker, ...body.topicAdjs }, v, () => {});
  if (body.joinAfterLinker) v.word?.(body.joinAfterLinker, "joinAfterLinker");
  for (const word of body.wReply ?? []) v.word?.(word, "wReply");
  visitClause(body.clause, v);
  v.exit?.(node);
}

/** Walks a clause's units in order, then its dependent clause (its linking word, then the clause). */
export function visitClause(clause: Clause, v: Visitor): void {
  const node: AstNode = { kind: "clause", clause };
  if (v.enter?.(node) === SKIP) return;
  for (const unit of clause.units) visitUnit(unit, v);
  if (clause.dependent) {
    v.word?.(clause.dependent.orodo, "orodo");
    visitClause(clause.dependent.clause, v);
  }
  v.exit?.(node);
}

function visitIsland(island: IslandUnit, v: Visitor): void {
  const node: AstNode = { kind: "island", island };
  if (v.enter?.(node) === SKIP) return;
  for (const unit of island.units) visitUnit(unit, v);
  v.exit?.(node);
}

/** Walks one clause unit, dispatching on its kind. */
export function visitUnit(unit: Unit, v: Visitor): void {
  switch (unit.kind) {
    case "np":
      visitNp(unit.coord, v);
      return;
    case "vp":
      visitVp(unit.coord, v);
      return;
    case "predicate":
      visitAdjectivePackage(unit.adj, v);
      return;
    case "adjectiveCoord":
      visitAdjectiveCoord(unit.coord, v);
      return;
    case ROLE.adverb:
      visitHUnit(unit.unit, v);
      return;
    case "linker":
    case "writingSpan":
      v.word?.(unit.word, "unit");
      return;
    case "hook":
      for (const mod of unit.modifiers) v.word?.(mod, "hookModifier");
      v.word?.(unit.word, "hook");
      if (unit.zone) visitHUnit(unit.zone, v);
      if (unit.heldIntention) v.word?.(unit.heldIntention, "unit");
      return;
    case "island":
      visitIsland(unit.island, v);
      return;
    case "clauseCoord":
      visitClauseCoord(unit.coord, v);
      return;
  }
}

/** The join of the list a hosted `/b/` slot holds: the one that closes its items, or a join word that stands there alone (`gorel blual`). */
function hostedListJoin(hosted: Hosted): LexWord | undefined {
  const { bound, boundJoin } = hosted;
  return boundJoin?.join ?? (bound.family.kind === "joinMarker" && !bound.family.hook ? bound : undefined);
}

/** The group a tag names after a hosted list (`gedam blodozel blogozel bal bwol`): the tag, the list's join, and its items. */
export function taggedGroup(hosted: Hosted | undefined): { tag: LexWord; join: LexWord; words: LexWord[] } | undefined {
  const join = hosted?.tag && hostedListJoin(hosted);
  if (!join) return undefined;
  return { tag: hosted!.tag!, join, words: hosted!.boundJoin ? [hosted!.bound, ...hosted!.boundJoin.members.map((member) => member.word)] : [] };
}

/** The words of a hosted `/b/` slot that a tag names, each with its tag: a lone landmark, or the items of a list. */
export function taggedItems(hosted: Hosted | undefined): { word: LexWord; tag: LexWord }[] {
  if (!hosted) return [];
  const { bound, boundJoin } = hosted;
  const own = boundJoin ? boundJoin.firstTag : taggedGroup(hosted) ? undefined : hosted.tag;
  return [{ word: bound, tag: own }, ...(boundJoin?.members ?? [])].flatMap(({ word, tag }) => (tag ? [{ word, tag }] : []));
}

/** A host's hosted `/b/` slot: the `/b/`, a join filling it, a measure amount, then the landmark's adjectives and its tag. */
function visitHosted(hosted: Hosted | undefined, v: Visitor): void {
  if (!hosted) return;
  v.word?.(hosted.bound, "bound");
  for (const adj of hosted.boundJoin?.firstAdjs ?? []) visitAdjectivePackage(adj, v);
  if (hosted.boundJoin?.firstTag) v.word?.(hosted.boundJoin.firstTag, "tag");
  for (const member of hosted.boundJoin?.members ?? []) {
    v.word?.(member.word, "boundMember");
    for (const adj of member.adjs ?? []) visitAdjectivePackage(adj, v);
    if (member.tag) v.word?.(member.tag, "tag");
  }
  if (hosted.boundJoin) v.word?.(hosted.boundJoin.join, "boundJoinClose");
  if (hosted.amount) v.word?.(hosted.amount, "boundAmount");
  if (hosted.grounds) v.word?.(hosted.grounds, "boundGrounds");
  if (hosted.adjCoord) visitAdjectiveCoord(hosted.adjCoord, v);
  else for (const adj of hosted.adjs ?? []) visitAdjectivePackage(adj, v);
  if (hosted.tag) v.word?.(hosted.tag, taggedGroup(hosted) ? "groupTag" : "tag");
}

/** Walks a `/ɡ/` package: its modifiers, any as-of and likeness words, the head, then its hosted `/b/` slot. */
export function visitAdjectivePackage(pkg: AdjectivePackage, v: Visitor): void {
  const node: AstNode = { kind: "adjectivePackage", pkg };
  if (v.enter?.(node) === SKIP) return;
  for (const mod of pkg.modifiers) v.word?.(mod, "modifier");
  if (pkg.asOf) {
    v.word?.(pkg.asOf.word, "asOf");
    if (pkg.asOf.bound) v.word?.(pkg.asOf.bound, "asOfBound");
  }
  if (pkg.likeness) {
    v.word?.(pkg.likeness.word, "likeness");
    if (pkg.likeness.bound) v.word?.(pkg.likeness.bound, "likenessModel");
  }
  v.word?.(pkg.word, "head");
  visitHosted(pkg.hosted, v);
  v.exit?.(node);
}

/** Walks an `/h/` unit: its modifiers, the head, then its hosted `/b/` slot. */
export function visitHUnit(unit: HUnit, v: Visitor): void {
  const node: AstNode = { kind: "hUnit", unit };
  if (v.enter?.(node) === SKIP) return;
  for (const mod of unit.modifiers) v.word?.(mod, "modifier");
  v.word?.(unit.word, "head");
  visitHosted(unit.hosted, v);
  v.exit?.(node);
}

function visitNpPackage(pkg: NpPackage, v: Visitor): void {
  visitDescribed(pkg, v, () => v.word?.(pkg.head, "head"));
}

/** A noun package, its head visited by `head`: a described topic word is one too, and its head is the body's linker, visited before. */
function visitDescribed(pkg: NpPackage, v: Visitor, head: () => void): void {
  const node: AstNode = { kind: "npPackage", pkg };
  if (v.enter?.(node) === SKIP) return;
  for (const adj of pkg.glAdjs) visitAdjectivePackage(adj, v);
  head();
  if (pkg.adjCoord) visitAdjectiveCoord(pkg.adjCoord, v);
  else for (const adj of pkg.adjs) visitAdjectivePackage(adj, v);
  if (pkg.tag) v.word?.(pkg.tag, "tag");
  v.exit?.(node);
}

function visitNpItem(item: NpItem, v: Visitor): void {
  if (item.kind === "package") visitNpPackage(item.package, v);
  else if (item.kind === "bar") {
    if (item.holder) visitHUnit(item.holder, v);
    visitHUnit(item.bar, v);
  } else visitIsland(item.island, v);
}

function visitShared(join: LexWord | undefined, shared: CoordShared[], v: Visitor): void {
  for (const item of shared) {
    const node: AstNode = { kind: "shared", join, item };
    if (v.enter?.(node) === SKIP) continue;
    if (item.word.pos === ROLE.adjective) visitAdjectivePackage(item as AdjectivePackage, v);
    else visitHUnit(item as HUnit, v);
    v.exit?.(node);
  }
}

function visitNp(coord: NpCoord, v: Visitor): void {
  const node: AstNode = { kind: "np", coord };
  if (v.enter?.(node) === SKIP) return;
  coord.parts.forEach((part, index) => {
    for (const item of part.items) visitNpItem(item, v);
    for (const mod of part.joinModifiers ?? []) v.word?.(mod, "joinModifier");
    if (part.join) v.join?.(part.join, { kind: "np", coord, index });
    if (part.landmark) v.word?.(part.landmark, "joinLandmark");
    visitShared(part.join, part.shared, v);
    if (part.factor) v.word?.(part.factor, "factor");
    if (part.tag) v.word?.(part.tag, "groupTag");
  });
  v.exit?.(node);
}

function visitAdjectiveCoord(coord: AdjectiveCoord, v: Visitor): void {
  const node: AstNode = { kind: "g", coord };
  if (v.enter?.(node) === SKIP) return;
  coord.parts.forEach((part, index) => {
    for (const item of part.items) {
      if (item.kind === "adj") visitAdjectivePackage(item.adj, v);
      else visitIsland(item.island, v);
    }
    for (const mod of part.joinModifiers ?? []) v.word?.(mod, "joinModifier");
    if (part.join) v.join?.(part.join, { kind: "g", coord, index });
    visitShared(part.join, part.shared, v);
  });
  v.exit?.(node);
}

/**
 * Every list part in one unit list that a *respectively* `/w/` could mark: noun lists (and the `/ɡ/` lists on their
 * packages), verb lists and `/ɡ/` lists, each part with its items' count, join and the `/w/` words before that join
 * (list-structure.md#respectively).
 */
export function joinParts(units: Unit[]): { items: number; join?: LexWord; joinModifiers: LexWord[] }[] {
  const coords: { parts: { items: unknown[]; join?: LexWord; joinModifiers?: LexWord[] }[] }[] = [];
  for (const unit of units) {
    if (unit.kind === "np") {
      coords.push(unit.coord);
      for (const part of unit.coord.parts) {
        for (const item of part.items) if (item.kind === "package" && item.package.adjCoord) coords.push(item.package.adjCoord);
      }
    } else if (unit.kind === "vp" || unit.kind === "adjectiveCoord") coords.push(unit.coord);
  }
  return coords.flatMap((coord) =>
    coord.parts.map((part) => ({ items: part.items.length, ...(part.join ? { join: part.join } : {}), joinModifiers: "joinModifiers" in part ? (part.joinModifiers ?? []) : [] })),
  );
}

/** An item of a verb list that is a scope island, and no verb of its own. */
export function isIslandItem(item: VpItem): item is Exclude<VpItem, LexWord> {
  return "island" in item;
}

/** The verbs one item of a verb list names: its own, or the ones inside its island. */
export function itemVerbs(item: VpItem): LexWord[] {
  return isIslandItem(item) ? item.island.units.flatMap((unit) => (unit.kind === "vp" ? verbsOf(unit.coord) : [])) : [item];
}

/** The verbs a verb list names, in spoken order, the ones inside an island among them. */
export function verbsOf(coord: VpCoord): LexWord[] {
  return coord.parts.flatMap((part) => part.items.flatMap(itemVerbs));
}

/** A verb list's own unit lists: each item's words before its verb, and the words every verb shares after the join. */
export function vpUnitLists(coord: VpCoord): Unit[][] {
  return coord.parts.flatMap((part) => [...(part.itemUnits ?? []).map((e) => e.units), ...(part.sharedUnits ? [part.sharedUnits] : [])]);
}

/** Every unit list under a clause: its own, those of its islands and verb lists, and those of the clauses it holds. */
export function clauseUnitLists(clause: Clause): Unit[][] {
  const lists: Unit[][] = [];
  visitClause(clause, {
    enter: (node) => {
      if (node.kind === "clause") lists.push(node.clause.units);
      if (node.kind === "island") lists.push(node.island.units);
      if (node.kind === "vp") lists.push(...vpUnitLists(node.coord));
    },
  });
  return lists;
}

function visitVp(coord: VpCoord, v: Visitor): void {
  const node: AstNode = { kind: "vp", coord };
  if (v.enter?.(node) === SKIP) return;
  coord.parts.forEach((part, index) => {
    for (const item of part.items) {
      for (const unit of part.itemUnits?.find((e) => e.verb === item)?.units ?? []) visitUnit(unit, v);
      if (isIslandItem(item)) visitIsland(item.island, v);
      else v.word?.(item, "item");
    }
    for (const verb of part.hostedVerbs ?? []) v.word?.(verb.hosted.bound, "hostedBound");
    for (const mod of part.joinModifiers ?? []) v.word?.(mod, "joinModifier");
    if (part.join) v.join?.(part.join, { kind: "vp", coord, index });
    visitShared(part.join, part.shared, v);
    for (const unit of part.sharedUnits ?? []) visitUnit(unit, v);
  });
  v.exit?.(node);
}

function visitClauseCoord(coord: ClauseCoord, v: Visitor): void {
  const node: AstNode = { kind: "clauseCoord", coord };
  if (v.enter?.(node) === SKIP) return;
  if (coord.first) visitClause(coord.first, v);
  coord.links.forEach((link, index) => {
    v.join?.(link.join, { kind: "clauseCoord", coord, index });
    if (link.clause) visitClause(link.clause, v);
  });
  v.exit?.(node);
}
