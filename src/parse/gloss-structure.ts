/**
 * Phrase-bracket structure for morph glosses —
 * [docs/meta/glosses.md § Phrase brackets](../../docs/meta/glosses.md#phrase-brackets).
 *
 * Builds a tree over the flat word list of one Ageben line from the stage-3 AST.
 * Leaves are word indexes; groups are `[ … ]` units, optionally labeled
 * (`NAME`, `CITE.multi`, `SCOPE`, …). Words the AST does not place in a unit
 * (vocatives, force, linkers, …) stay flat at clause level.
 */

import { isIslandItem, isKindReference, predicateAdjs } from "./ast-walk.js";
import { assertNever } from "../assert.js";
import { isClauseAdverb } from "./classify.js";
import type { HookUnit } from "./hook-host.js";
import type {
  Clause,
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
  Unit,
  VpCoord,
  Utterance,
} from "./types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";

/** One node of a line's phrase-bracket tree: a word (`i` is its index in the line), a `[ … ]` group, or sentence punctuation. */
export type GlossNode =
  /** `named`: the word's own `.named` is carried by an enclosing `NAME[…]`. */
  | { t: "leaf"; i: number; named?: boolean }
  /** `tone`: a tone mark on the whole group (an island's `!{`). */
  | { t: "group"; label?: string | undefined; kids: GlossNode[]; tone?: string }
  /** Top-level sentence punctuation boundary (kept so groups never straddle it). */
  | { t: "raw"; text: string; at: number };

class Cursor {
  used: boolean[];
  /** The hook pairs still to place, by the position of the word that heads the noun or list each describes (hook-host.ts). */
  private pairs = new Map<number, () => GlossNode | undefined>();
  constructor(words: LexWord[]) {
    this.used = words.map(() => false);
  }
  /** Leaf for a word the AST places, keyed by its word position. */
  take(word: LexWord | undefined): GlossNode | undefined {
    const i = word?.at;
    if (i === undefined || i >= this.used.length || this.used[i]) return undefined;
    this.used[i] = true;
    return { t: "leaf", i };
  }
  /** Keeps a hook pair for the bracket of the phrase whose head stands at `at`. */
  keep(at: number, pair: () => GlossNode | undefined): void {
    this.pairs.set(at, pair);
  }
  /** The hook pair that describes the phrase `head` heads, last in that phrase's bracket; its own landmark takes the pair after it. */
  pairOn(head: LexWord | undefined): GlossNode | undefined {
    const pair = head?.at === undefined ? undefined : this.pairs.get(head.at);
    if (pair) this.pairs.delete(head!.at!);
    return pair?.();
  }
  /** Builds a scope island, whose bracket holds no hook pair from outside its braces. */
  inside<T>(build: () => T): T {
    const outer = this.pairs;
    this.pairs = new Map();
    const built = build();
    this.pairs = outer;
    return built;
  }
}

function group(kids: (GlossNode | undefined)[], label?: string): GlossNode | undefined {
  const present = kids.filter((k): k is GlossNode => k !== undefined);
  if (present.length === 0) return label ? { t: "group", label, kids: [] } : undefined;
  if (present.length === 1 && !label) return present[0];
  return { t: "group", label, kids: present };
}

/** `/w/` + host + hosted `/b/`: `[[w | g] | b]`; as-of or likeness pair `[[w | b] | g]`; adjectives on `/b/` nest with it. */
function adjectivePackage(cur: Cursor, pack: AdjectivePackage): GlossNode | undefined {
  const mods = pack.modifiers.map((m) => cur.take(m));
  const asOf = pack.asOf ? group([cur.take(pack.asOf.word), cur.take(pack.asOf.bound)]) : undefined;
  const likeness = pack.likeness ? group([cur.take(pack.likeness.word), cur.take(pack.likeness.bound)]) : undefined;
  const host = group([...mods, asOf, likeness, cur.take(pack.word)]);
  if (!pack.hosted) return host;
  return group([host, hostedSlot(cur, pack.hosted)]);
}

function hUnit(cur: Cursor, unit: HUnit): GlossNode | undefined {
  const host = group([...unit.modifiers.map((m) => cur.take(m)), cur.take(unit.word)]);
  // `thoyem thul blarl`: the join sits between, so `barl` stays flat after it, as the dependent's stand-in.
  if (unit.hosted?.afterJoin) return host;
  return unit.hosted ? group([host, hostedSlot(cur, unit.hosted)]) : host;
}

/**
 * One hosted `/b/` slot: a single noun, or a join's members, each with its own adjectives and tag, plus its join word;
 * then its amount, its grounds and the adjectives after it. A list's join shares its count and its adjectives, so they
 * stand in the list's own bracket, as a role's do. A tag after a lone landmark stands in that landmark's bracket, and one
 * after a list beside the list it names, a hook pair after it with it: `[[bl-dog | bl-cat | b-and] | b-tag.O]`.
 */
function hostedSlot(cur: Cursor, { bound, boundJoin: join, amount, grounds, adjs = [], adjCoord, tag }: Hosted): GlossNode | undefined {
  const item = (word: LexWord, own: AdjectivePackage[] = [], tag?: LexWord) =>
    group([cur.take(word), ...own.map((adj) => adjectivePackage(cur, adj)), cur.take(tag)]);
  const closing = join ? join.join : bound;
  const items = join ? [item(bound, join.firstAdjs, join.firstTag), ...join.members.map((m) => item(m.word, m.adjs, m.tag)), cur.take(join.join)] : [cur.take(bound)];
  const described = [cur.take(amount), ...(adjCoord ? adjectiveCoordNodes(cur, adjCoord) : adjs.map((adj) => adjectivePackage(cur, adj)))];
  if (tag) return join ? group([group([...items, ...described]), cur.take(tag), cur.pairOn(closing)]) : group([...items, ...described, cur.take(tag), cur.pairOn(closing)]);
  const shared = [...described, cur.pairOn(closing)];
  const ground = cur.take(grounds);
  return ground ? group([group([...items, shared[0]]), ground, ...shared.slice(1)]) : group([...items, ...shared]);
}

function shared(cur: Cursor, item: CoordShared): GlossNode | undefined {
  return item.word.pos === ROLE.adjective ? adjectivePackage(cur, item as AdjectivePackage) : hUnit(cur, item as HUnit);
}

/**
 * A noun with its describing words, its tag and the hook pair on it, in word order. A hook pair before a list's join word
 * is the last of the noun's `adjs`, and the noun's tag may stand before it (`zogozel zwol om blahelan zal`).
 */
function npPackage(cur: Cursor, pack: NpPackage): GlossNode | undefined {
  const gl = pack.glAdjs.map((adj) => adjectivePackage(cur, adj));
  const head = cur.take(pack.head);
  const afterTag = (adj: AdjectivePackage): boolean => pack.tag?.at !== undefined && adj.word.at !== undefined && adj.word.at > pack.tag.at;
  const own = (adjs: AdjectivePackage[]) => adjs.map((adj) => adjectivePackage(cur, adj));
  const before = pack.adjCoord ? adjectiveCoordNodes(cur, pack.adjCoord) : own(pack.adjs.filter((adj) => !afterTag(adj)));
  return group([...gl, head, ...before, cur.take(pack.tag), ...own(pack.adjs.filter(afterTag)), cur.pairOn(pack.head)]);
}

function npItem(cur: Cursor, item: NpItem): GlossNode | undefined | (GlossNode | undefined)[] {
  if (item.kind === "package") return npPackage(cur, item.package);
  // A bar's holder word stands before it, flat in the fence: `[z-book | th-CLUES-Alazun | th-WANT | z-rank/less | …]`.
  if (item.kind === "bar") return item.holder ? [hUnit(cur, item.holder), hUnit(cur, item.bar)] : hUnit(cur, item.bar);
  return island(cur, item.island);
}

/** Right-close fences nest: each later part wraps the fence before it. Joinless items stay flat. */
function fences<T>(
  cur: Cursor,
  parts: { items: T[]; join?: LexWord; landmark?: LexWord; shared: CoordShared[]; joinModifiers?: LexWord[]; factor?: LexWord; tag?: LexWord }[],
  item: (x: T) => GlossNode | undefined | (GlossNode | undefined)[],
  /** Kind reference (`zuan` + kind) is not a named package; only a noun list can hold one. */
  isKind: (part: (typeof parts)[number]) => boolean = () => false,
  /** Shared words after the join that are whole units (a verb list's shared `/d/` / `/b/`). */
  sharedAfter: (part: (typeof parts)[number]) => GlossNode[] = () => [],
): GlossNode[] {
  let acc: GlossNode[] = [];
  for (const part of parts) {
    const items = part.items.flatMap((x) => item(x));
    const sharedNodes = [...part.shared.map((s) => shared(cur, s)), ...sharedAfter(part)];
    if (!part.join) {
      acc = [...acc, ...items, ...sharedNodes].filter((n): n is GlossNode => n !== undefined);
      continue;
    }
    const joinModifiers = (part.joinModifiers ?? []).map((w) => cur.take(w));
    const join = cur.take(part.join);
    const named = part.join.ending === ENDING.named && join?.t === "leaf" && !isKind(part);
    if (named) join.named = true;
    // A hooked join's landmark sits right after it, inside the fence: `[z-at-x-everything | bl-house]`.
    const landmark = group([cur.take(part.landmark), cur.pairOn(part.landmark)]);
    const factor = cur.take(part.factor);
    const pair = cur.pairOn(part.join);
    // A tag after the fence names the whole group: `[[z-dog | z-cat | z-and.open] | z-tag.A]`. A hook pair after a name or
    // a tagged group stands beside it: `[NAME[z-everything] | [used-by | bl-Azozon]]`.
    const beside = named || part.tag !== undefined;
    const node = group([...acc, ...items, ...joinModifiers, join, landmark, ...sharedNodes, factor, beside ? undefined : pair], named ? "NAME" : undefined);
    const tagged = beside ? group([node, cur.take(part.tag), pair]) : node;
    acc = tagged ? [tagged] : [];
  }
  return acc;
}

function adjectiveCoordNodes(cur: Cursor, coord: AdjectiveCoord): GlossNode[] {
  return fences(cur, coord.parts, (item) => (item.kind === "adj" ? adjectivePackage(cur, item.adj) : island(cur, item.island)));
}

function np(cur: Cursor, coord: NpCoord): GlossNode[] {
  return fences(cur, coord.parts, (item) => npItem(cur, item), isKindReference);
}

function island(cur: Cursor, isl: IslandUnit): GlossNode {
  const kids = cur.inside(() => isl.units.flatMap((u) => unitNodes(cur, u)));
  return { t: "group", label: "SCOPE", kids };
}

function unitNodes(cur: Cursor, unit: Unit): GlossNode[] {
  const one = (n: GlossNode | undefined) => (n ? [n] : []);
  switch (unit.kind) {
    case "np":
      return np(cur, unit.coord);
    case "vp":
      return fences(cur, unit.coord.parts, (w) => {
        // Words before a verb of the list are that verb's item: `[v-walk | [h-haste | v-run] | v-and]`.
        const pre = unit.coord.parts.flatMap((p) => p.itemUnits ?? []).find((e) => e.verb === w);
        const preNodes = pre ? unitListNodes(cur, pre.units) : [];
        const hosted = isIslandItem(w) ? undefined : unit.coord.parts.flatMap((p) => p.hostedVerbs ?? []).find((h) => h.verb.raw === w.raw);
        const verb = isIslandItem(w) ? island(cur, w.island) : hosted ? group([cur.take(w), group([cur.take(hosted.hosted.bound), cur.pairOn(hosted.hosted.bound)])]) : cur.take(w);
        return preNodes.length > 0 ? group([...preNodes, verb]) : verb;
      }, undefined, (part) => unitListNodes(cur, (part as VpCoord["parts"][number]).sharedUnits ?? []));
    case "adjectiveCoord":
      return adjectiveCoordNodes(cur, unit.coord);
    case "predicate":
      return one(adjectivePackage(cur, unit.adj));
    case ROLE.adverb:
      return one(hUnit(cur, unit.unit));
    case "linker":
      return one(cur.take(unit.word));
    case "writingSpan":
      return one(group([cur.take(unit.word), cur.pairOn(unit.word)]));
    case "hook": {
      const hook = group([...unit.modifiers.map((m) => cur.take(m)), cur.take(unit.word)]);
      // `uom` + its stance zone: `[contrary-to | th-WANT-these-days]` (contrary-to.md#contrary-to-stance).
      return one(unit.zone ? group([hook, hUnit(cur, unit.zone), cur.take(unit.heldIntention)]) : hook);
    }
    case "island":
      return [island(cur, unit.island)];
    case "clauseCoord": {
      // Mid joins: a repeated join word extends the flat list; a new join word closes it as one group.
      const { first, links } = unit.coord;
      let kids: (GlossNode | undefined)[] = first ? clauseNodes(cur, first) : [];
      let prev: LexWord | undefined;
      for (const link of links) {
        if (prev !== undefined && link.join.raw !== prev.raw) kids = [group(kids)];
        kids.push(cur.take(link.join));
        if (link.clause) kids.push(...clauseNodes(cur, link.clause));
        prev = link.join;
      }
      return one(group(kids));
    }
    default:
      return assertNever(unit, "unit");
  }
}

function isHookUnit(unit: Unit | undefined): unit is HookUnit {
  return unit?.kind === "hook";
}

/** Whether a hook names the unit before it with its landmark (`NAME[a | on | b]`, proper-names.md#titled-phrases). */
function titles(units: readonly Unit[], k: number): boolean {
  const unit = units[k];
  return k > 0 && isHookUnit(unit) && unit.word.ending === ENDING.named && units[k + 1] !== undefined;
}

/** Whether a hook and the `/b/` phrase right after it stand in one bracket. */
function isPair(units: readonly Unit[], k: number): boolean {
  const unit = units[k];
  const next = units[k + 1];
  return isHookUnit(unit) && (unit.job === "extraNoun" || unit.job === "genitive" || unit.job === "resume") && next?.kind === "np" && next.coord.level === ROLE.extraNoun;
}

/**
 * Keeps each hook pair that describes what is on its left for the bracket of that noun or list (`describes`): a noun's
 * own (`[z-dog | g-big | [used-by | bl-speaker]]`), a landmark's (`[in | [bl-village | [near | bl-speaker]]]`), so that
 * a chain nests, each hook on the nearest noun before it (`[z-dog | [used-by | [bl-Azozon | [used-by | bl-Alazun]]]]`,
 * social-ties.md#genitive). A pair after a titled phrase stands beside the name, whose bracket is closed.
 */
function keepPairs(cur: Cursor, units: Unit[]): void {
  units.forEach((unit, k) => {
    if (!isHookUnit(unit) || !unit.onLeft || !unit.describes || !isPair(units, k) || titles(units, k) || titles(units, k - 2)) return;
    cur.keep(unit.describes.at, () => group([...unitNodes(cur, unit), ...unitNodes(cur, units[k + 1]!)]));
  });
}

/** Puts a pair in the bracket of the node before it: last in the bracket, or beside a single word or a labeled group. */
function withPair(node: GlossNode, pair: GlossNode): GlossNode {
  return node.t === "group" && !node.label ? { ...node, kids: [...node.kids, pair] } : { t: "group", kids: [node, pair] };
}

/**
 * How many units right before `units[k]` its stance join closes: its {@link HUnit.closes}, when they are those units
 * in this list. 0 for any other unit, a standalone join, or a run split across lists.
 */
function stanceJoinItems(units: Unit[], k: number): number {
  const unit = units[k]!;
  const closes = unit.kind === ROLE.adverb ? unit.unit.closes : undefined;
  if (!closes?.length || k < closes.length) return 0;
  const same = closes.every((item, j) => {
    const before = units[k - closes.length + j]!;
    return before.kind === ROLE.adverb && before.unit.word.at === item;
  });
  return same ? closes.length : 0;
}

/**
 * A verbless clause's subject and predicate, as clause-level sisters, though the tree keeps the predicate in the noun's
 * package: `z-Azozon | g-dog | h-always`, a stacked hinge pair as one predicate `z-rain | [g-only-if | [g-because | bl-cloud]]`
 * (glosses.md#phrase-brackets). Undefined when the clause has no such predicate.
 */
function subjectAndPredicate(cur: Cursor, clause: Clause): GlossNode[] | undefined {
  const unit = clause.units[0];
  if (!clause.predicateAdj || unit?.kind !== "np") return undefined;
  const item = unit.coord.parts[0]?.items[0];
  if (item?.kind !== "package" || item.package.tag || item.package.adjCoord) return undefined;
  const pack = item.package;
  const preds = predicateAdjs(clause, pack.adjs);
  if (preds.length === 0) return undefined;
  const gl = pack.glAdjs.map((adj) => adjectivePackage(cur, adj));
  const own = pack.adjs.filter((adj) => !preds.includes(adj)).map((adj) => adjectivePackage(cur, adj));
  const subject = group([...gl, cur.take(pack.head), ...own]);
  const predicate = group(preds.map((adj) => adjectivePackage(cur, adj)));
  return [subject, predicate].filter((n): n is GlossNode => n !== undefined);
}

/** Clause units, then the sentence a stand-in opens. */
function clauseNodes(cur: Cursor, clause: Clause): GlossNode[] {
  const out = unitListNodes(cur, clause.units, () => subjectAndPredicate(cur, clause));
  if (clause.dependent) {
    const orodo = cur.take(clause.dependent.orodo);
    if (orodo) out.push(orodo);
    out.push(...clauseNodes(cur, clause.dependent.clause));
  }
  return out;
}

/** One unit list, with hook packages: extra noun `[in | bl-house]`, from–to `[from | bl-_9 | toward | bl-_17]`, named hook `NAME[a | on | b]`. */
function unitListNodes(cur: Cursor, units: Unit[], split?: () => GlossNode[] | undefined): GlossNode[] {
  keepPairs(cur, units);
  const first = split?.();
  const out: GlossNode[] = [];
  const nodes = units.map((u, k) => (k === 0 && first ? first : unitNodes(cur, u)));
  // Where each unit's nodes start in `out`; a stance join's fence starts where its first item did.
  const starts: number[] = [];
  for (let k = 0; k < units.length; k++) {
    const unit = units[k]!;
    const here = nodes[k]!;
    starts[k] = out.length;
    const items = unit.kind === ROLE.adverb ? stanceJoinItems(units, k) : 0;
    if (items > 0) {
      // The stance join node: `[[th-because | bl-rain] | th-not]` (verb-and-stance-joins.md#stance-join-reach).
      starts[k] = starts[k - items]!;
      const fence = group([...out.splice(starts[k]!), ...here]);
      if (fence) out.push(fence);
      continue;
    }
    if (titles(units, k) && out.length > 0 && nodes[k + 1]!.length) {
      const prev = out.pop()!;
      for (const n of here) if (n.t === "leaf") n.named = true;
      out.push({ t: "group", label: "NAME", kids: [prev, ...here, ...nodes[k + 1]!] });
      k += 1;
      continue;
    }
    if (isHookUnit(unit) && isPair(units, k)) {
      const last = out.at(-1);
      // The end of a from–to joins the `ul` pair's bracket: `[from | bl-_9 | toward | bl-_17]`.
      if (unit.fromTo && last?.t === "group" && !last.label) {
        out[out.length - 1] = { ...last, kids: [...last.kids, ...here, ...nodes[k + 1]!] };
        k += 1;
        continue;
      }
      // Nothing is left of a pair that stands in the bracket of what it describes.
      const pair = group([...here, ...nodes[k + 1]!]);
      if (pair) out.push(unit.onLeft && last ? withPair(out.pop()!, pair) : pair);
      k += 1;
      continue;
    }
    out.push(...here);
  }
  return out;
}

function leftEdgeNodes(cur: Cursor, left: LeftEdge): GlossNode[] {
  // Each node keeps its first word's position, so the edge glosses in text order (`yal al …`, `al yal …`).
  const placed: { at: number; node: GlossNode }[] = [];
  const out = { push: (node: GlossNode, at: number | undefined) => placed.push({ at: at ?? 0, node }) };
  const edge = [...left.vocatives, ...left.interjections, ...left.polars].sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  for (const word of edge) {
    // A call or reaction groups with what describes it (`[gl-Aluden | y-Ohu]`, `[y-Ohu | g-Aluden]`, `[w-very | y-amazement]`).
    const call = left.vocatives.indexOf(word);
    const mods = call >= 0 ? left.vocativeAdjs?.[call] : left.interjectionMods?.[left.interjections.indexOf(word)];
    const gl = (mods?.glAdjs ?? []).map((adj) => adjectivePackage(cur, adj));
    const n = group([...gl, ...(mods?.w ?? []).map((m) => cur.take(m)), cur.take(word), ...(mods?.adjs ?? []).map((adj) => adjectivePackage(cur, adj))]);
    if (n) out.push(n, word.at);
  }
  // Each hook groups with the `/w/` words right before it.
  let lastAt = -1;
  for (const word of [left.hook, ...(left.moreHooks ?? [])]) {
    if (!word) continue;
    const mods = (left.hookModifiers ?? []).filter((m) => (m.at ?? 0) > lastAt && (m.at ?? 0) < (word.at ?? 0));
    const hook = group([...mods.map((m) => cur.take(m)), cur.take(word)]);
    if (hook) out.push(hook, mods[0]?.at ?? word.at);
    lastAt = word.at ?? lastAt;
  }
  for (const w of [left.leadForce, left.force]) {
    const n = cur.take(w);
    if (n) out.push(n, w?.at);
  }
  return placed.sort((a, b) => a.at - b.at).map((p) => p.node);
}

function utteranceNodes(cur: Cursor, utt: Utterance): GlossNode[] {
  const out: GlossNode[] = [...leftEdgeNodes(cur, utt.left)];
  for (const body of utt.bodies) {
    const marker = cur.take(body.topicMarker);
    const linker = cur.take(body.linker);
    const { adjs = [], adjCoord } = body.topicAdjs ?? {};
    const topic = group([marker, linker, ...(adjCoord ? adjectiveCoordNodes(cur, adjCoord) : adjs.map((adj) => adjectivePackage(cur, adj)))]);
    if (topic) out.push(topic);
    out.push(...clauseNodes(cur, body.clause));
  }
  return out;
}

function minIndex(node: GlossNode): number {
  if (node.t === "leaf") return node.i;
  if (node.t === "raw") return node.at;
  let min = Number.POSITIVE_INFINITY;
  for (const kid of node.kids) min = Math.min(min, minIndex(kid));
  return min;
}

function leaves(node: GlossNode, into: number[] = []): number[] {
  if (node.t === "leaf") into.push(node.i);
  else if (node.t === "group") node.kids.forEach((k) => leaves(k, into));
  return into;
}

/** Every group covers a contiguous run of word indexes, in order. */
function wellFormed(nodes: GlossNode[]): boolean {
  const order = nodes.flatMap((n) => leaves(n));
  for (let k = 1; k < order.length; k++) if (order[k]! <= order[k - 1]!) return false;
  const check = (node: GlossNode): boolean => {
    if (node.t !== "group") return true;
    const idx = leaves(node);
    if (idx.length && idx[idx.length - 1]! - idx[0]! !== idx.length - 1) return false;
    return node.kids.every(check);
  };
  return nodes.every(check);
}

/**
 * Tree for one line, or `undefined` when the AST does not cover the words
 * cleanly (caller falls back to token-level structure).
 */
export function buildGlossTree(parsed: ParseResult, words: LexWord[]): GlossNode[] | undefined {
  const cur = new Cursor(words);
  const nodes = parsed.utterances.flatMap((utt) => utteranceNodes(cur, utt));
  // Words the AST did not place (should be rare) stay flat at their index.
  words.forEach((_, i) => {
    if (!cur.used[i]) nodes.push({ t: "leaf", i });
  });
  nodes.sort((a, b) => minIndex(a) - minIndex(b));
  tuckClaimWords(nodes, words);
  return wellFormed(nodes) ? nodes : undefined;
}

/**
 * A `/th/` stance word or intention adverb between two joined verbs is the clause's, not an item's
 * (verb-and-stance-joins.md#vp-clause-forms), and so is an `/h/` or `/th/` word, with its `bl-` word, between the
 * items of a noun list (join-limits.md#constraints): it stands outside the list in the tree while its words sit inside
 * the list's span. Put its node back into the list's bracket between the two items it sits between, never inside an
 * item: `[v-walk | th-doubt | v-run | v-and]`, `[z-Azozon | h-haste | z-Alazun | z-and]`.
 */
function tuckClaimWords(nodes: GlossNode[], words: LexWord[]): void {
  const claim = (node: GlossNode): boolean => {
    const idx = leaves(node);
    if (idx.length === 0) return false;
    if (idx.every((i) => words[i]!.pos === ROLE.stance || isClauseAdverb(words[i]!))) return true;
    // A floating `/h/` unit: the `/h/` word first, then only its own `/w/`, `/h/` and `bl-` words.
    const head = words[Math.min(...idx)]!;
    return head.pos === ROLE.adverb && idx.every((i) => words[i]!.pos !== ROLE.verb && words[i]!.pos !== ROLE.subject && words[i]!.pos !== ROLE.object);
  };
  const span = (node: GlossNode): [number, number] => {
    const idx = leaves(node);
    return [Math.min(...idx), Math.max(...idx)];
  };
  for (const node of nodes) if (node.t === "group") tuckClaimWords(node.kids, words);
  for (let k = nodes.length - 1; k >= 0; k--) {
    const node = nodes[k]!;
    if (node.t === "raw" || !claim(node)) continue;
    const [lo, hi] = span(node);
    const host = nodes.find((g) => g !== node && g.t === "group" && span(g)[0] < lo && span(g)[1] > hi);
    if (host?.t !== "group") continue;
    // Only between two of the list's kids: inside a kid's span it would read as that item's word.
    const inside = host.kids.some((kid) => kid.t !== "raw" && leaves(kid).length > 0 && span(kid)[0] < lo && span(kid)[1] > hi);
    if (inside) continue;
    nodes.splice(k, 1);
    const at = host.kids.findIndex((kid) => minIndex(kid) > hi);
    host.kids.splice(at, 0, node);
  }
}

/**
 * Token-level fallback when the sentence does not parse: scope islands still
 * bracket; everything else stays flat.
 */
export function tokenGlossTree(words: LexWord[], braces: number[]): GlossNode[] {
  const root: GlossNode[] = [];
  let open: { kids: GlossNode[] } | undefined;
  const braceSet = new Set(braces);
  for (let i = 0; i <= words.length; i++) {
    if (braceSet.has(i)) {
      if (open) {
        root.push({ t: "group", label: "SCOPE", kids: open.kids });
        open = undefined;
      } else {
        open = { kids: [] };
      }
    }
    if (i === words.length) break;
    (open ? open.kids : root).push({ t: "leaf", i });
  }
  if (open) root.push(...open.kids);
  return root;
}

/** Renders one word leaf of the tree as gloss text. */
export type RenderLeaf = (node: Extract<GlossNode, { t: "leaf" }>) => string;

/** Gloss text for a list of nodes: leaves through `leaf`, groups as `label[ … ]`, joined by ` | `. */
export function renderGlossNodes(nodes: GlossNode[], leaf: RenderLeaf): string {
  return nodes.map((n) => renderNode(n, leaf)).join(" | ");
}

function renderNode(node: GlossNode, leaf: RenderLeaf): string {
  if (node.t === "leaf") return leaf(node);
  if (node.t === "raw") return node.text;
  // A package label on a lone unlabeled unit wraps that unit's words directly.
  const only = node.kids.length === 1 ? node.kids[0]! : undefined;
  const kids = node.label && only?.t === "group" && !only.label ? only.kids : node.kids;
  const inner = renderGlossNodes(kids, leaf);
  return `${node.tone ?? ""}${node.label ?? ""}[${inner}]`;
}

/** Strip one outer `[ … ]` when it spans the whole string (a lone unlabeled unit). */
export function unwrapLoneBracket(line: string): string {
  if (!line.startsWith("[") || !line.endsWith("]")) return line;
  let depth = 0;
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === '"') quoted = !quoted;
    if (quoted) continue;
    if (ch === "[") depth += 1;
    if (ch === "]") {
      depth -= 1;
      if (depth === 0 && i !== line.length - 1) return line;
    }
  }
  return line.slice(1, -1);
}

/** The bracket marks shown before (`open`) and after (`close`) one word. */
export type WordBrackets = { open: string[]; close: string[] };

/**
 * Per-word bracket marks for display: `open` labels (`[`, `NAME[`, `d-CITE.multi[`)
 * before a word and `close` marks (`]`, `]#`) after it, outermost first / innermost first.
 */
export function bracketsByWord(nodes: GlossNode[], wordCount: number): WordBrackets[] {
  const out: WordBrackets[] = Array.from({ length: wordCount }, () => ({ open: [], close: [] }));
  const extent = (node: GlossNode): [number, number] | undefined => {
    if (node.t === "leaf") return [node.i, node.i];
    if (node.t === "raw") return undefined;
    let lo = Number.POSITIVE_INFINITY;
    let hi = Number.NEGATIVE_INFINITY;
    for (const kid of node.kids) {
      const e = extent(kid);
      if (!e) continue;
      lo = Math.min(lo, e[0]);
      hi = Math.max(hi, e[1]);
    }
    return Number.isFinite(lo) && Number.isFinite(hi) ? [lo, hi] : undefined;
  };
  const visit = (node: GlossNode, hoisted = false) => {
    if (node.t !== "group") return;
    const e = extent(node);
    if (e && !hoisted) {
      out[e[0]]!.open.push(`${node.label ?? ""}[`);
      out[e[1]]!.close.unshift("]");
    }
    // Same hoist as the rendered line: a label on a lone unlabeled unit draws one bracket.
    const only = node.kids.length === 1 ? node.kids[0]! : undefined;
    const hoist = Boolean(node.label) && only?.t === "group" && !only.label;
    node.kids.forEach((kid) => visit(kid, hoist));
  };
  nodes.forEach((node) => visit(node));
  return out;
}
