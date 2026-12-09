/**
 * The mind map's link placement (`mind-map-view.md`, tree, not graph; pronouns and cross-links): the link layer laid
 * onto the built tree, which stays a tree. Each cross-link becomes a marker on the node it starts at, naming its
 * target's id, label and path from the root; a bound pronoun's node takes its antecedent's wording. Each shared item
 * moves onto its join's bracket, with its badge, so it is drawn once; *respectively* members get their pair markers.
 * Nodes come only from `nodeOf` and `bracketOf`: nothing here follows a link or reads the parse tree, and a link whose
 * target has no node is dropped.
 */
import type { LinkKind } from "../interpret/types.js";
import type { LexWord } from "../parse/types.js";
import type { LinkLayer } from "./links.js";
import type { Bracket, BuiltMap, CrossLink, MapNode, Source } from "./types.js";

/** Kinds whose `from` is a pronoun or tag word: its node takes the antecedent's wording. */
const PRONOUN_KINDS: ReadonlySet<LinkKind> = new Set(["anaphor", "tag"]);
/** Kinds whose target is the clause the word opens: drawn as the word's node's child already, the tree holds it. */
const OPENS_KINDS: ReadonlySet<LinkKind> = new Set(["standIn", "standInBack"]);
/** Nodes at this depth and deeper start folded when they hold any (the builder's rule). */
const DEFAULT_DEPTH = 2;

/** A link's target; `bracket` is the list's bracket on `node` when the target is a list's join word. */
type Place = { node: MapNode; label: string; gloss: string; bracket?: Bracket };

/** Whether a source is a word (`LexWord`): it has a spelling and a place in the text. */
function isWord(source: Source): source is LexWord {
  return typeof source === "object" && "raw" in source && typeof (source as { raw: unknown }).raw === "string";
}

class Placer {
  private readonly byId = new Map<string, MapNode>();
  private parent = new Map<MapNode, MapNode | undefined>();
  private readonly owner = new Map<Bracket, MapNode>();
  /** Each list's bracket by its join word: a shared item's `join` and an antecedent that is a join name it. */
  private readonly bracketByJoin = new Map<object, Bracket>();
  /** Each node's text span, from the words `nodeOf` puts in it and under it. */
  private readonly spans = new Map<MapNode, [number, number]>();

  constructor(private readonly built: BuiltMap) {
    for (const [key, bracket] of built.bracketOf) {
      const join = (key as { join?: unknown }).join;
      if (join && typeof join === "object") this.bracketByJoin.set(join, bracket);
      this.bracketByJoin.set(key, bracket);
    }
    this.index();
  }

  /** Ids, parents and bracket owners over the tree as it now stands (shared items under their bracket's owner). */
  index(): void {
    this.byId.clear();
    this.parent = new Map();
    this.owner.clear();
    const visit = (node: MapNode, parent: MapNode | undefined): void => {
      this.byId.set(node.id, node);
      this.parent.set(node, parent);
      for (const bracket of node.brackets) {
        this.owner.set(bracket, node);
        bracket.shared.forEach((s) => visit(s, node));
      }
      node.children.forEach((c) => visit(c, node));
    };
    visit(this.built.root, undefined);
  }

  nodeOf(source: Source): MapNode | undefined {
    const id = this.built.nodeOf.get(source);
    return id === undefined ? undefined : this.byId.get(id);
  }

  /** Node ids from the root to the node, both included. */
  path(node: MapNode): string[] {
    const out: string[] = [];
    for (let n: MapNode | undefined = node; n; n = this.parent.get(n)) out.unshift(n.id);
    return out;
  }

  // ── Shared items ──────────────────────────────────────────────────────────

  /** Moves each shared item's node onto its join's bracket and adds the badge; an item with no bracket stays put. */
  shared(layer: LinkLayer): void {
    for (const { join, items, badge } of layer.shared) {
      const bracket = this.bracketByJoin.get(join);
      const owner = bracket && this.owner.get(bracket);
      if (!bracket || !owner) continue;
      let moved = false;
      for (const item of items) {
        const node = this.nodeOf(item);
        if (node && bracket.shared.includes(node)) moved = true; // the builder put it there: it still takes the badge
        if (!node || bracket.shared.includes(node) || node === owner) continue;
        const from = this.parent.get(node);
        if (!from) continue;
        const i = from.children.indexOf(node);
        if (i < 0 || (from === owner && i >= bracket.from && i <= bracket.to)) continue;
        this.detach(from, i);
        bracket.shared.push(node);
        this.parent.set(node, owner);
        moved = true;
      }
      if (moved && badge && !bracket.badges.includes(badge)) bracket.badges.push(badge);
    }
    this.index();
  }

  /** Takes a child out of its parent and shifts the parent's bracket indexes past it. */
  private detach(parent: MapNode, i: number): void {
    parent.children.splice(i, 1);
    for (const bracket of parent.brackets) {
      if (bracket.from > i) bracket.from--;
      if (bracket.to >= i && bracket.to > bracket.from) bracket.to--;
    }
  }

  // ── Cross-links ───────────────────────────────────────────────────────────

  /** A link's target: its node, or for a list's join word the node holding the list's bracket, worded as the list. */
  target(source: Source): Place | undefined {
    const node = this.nodeOf(source);
    if (node) return { node, label: node.label, gloss: node.gloss };
    const bracket = this.bracketByJoin.get(source as object);
    const owner = bracket && this.owner.get(bracket);
    if (!bracket || !owner) return undefined;
    const members = [...owner.children.slice(bracket.from, bracket.to + 1), ...bracket.shared];
    const join = isWord(source) ? [source.raw] : bracket.join ? [bracket.join] : [];
    return {
      node: owner,
      label: [...members.map((m) => m.label), ...join].join(" "),
      gloss: members.map((m) => m.gloss).filter(Boolean).join(", "),
      bracket,
    };
  }

  /** A link's start: its node, or for a word with none (a stand-in, a frame word) the deepest node whose span holds it. */
  start(source: Source): MapNode | undefined {
    const node = this.nodeOf(source) ?? this.target(source)?.node;
    if (node || !isWord(source) || source.at === undefined) return node;
    const at = source.at;
    let found: MapNode | undefined;
    const visit = (n: MapNode): void => {
      const span = this.spanOf(n);
      if (!span || at < span[0] || at > span[1]) return;
      found = n;
      for (const child of [...n.children, ...n.brackets.flatMap((b) => b.shared)]) visit(child);
    };
    if (this.spans.size === 0) this.measure();
    visit(this.built.root);
    return found;
  }

  private spanOf(node: MapNode): [number, number] | undefined {
    return this.spans.get(node);
  }

  /** Each node's span: the least and greatest place of the words `nodeOf` names it for, over its subtree. */
  private measure(): void {
    const own = new Map<string, number[]>();
    for (const [key, id] of this.built.nodeOf) {
      if (isWord(key) && key.at !== undefined) own.set(id, [...(own.get(id) ?? []), key.at]);
    }
    const visit = (node: MapNode): [number, number] | undefined => {
      const places = [...(own.get(node.id) ?? [])];
      for (const child of [...node.children, ...node.brackets.flatMap((b) => b.shared)]) {
        const span = visit(child);
        if (span) places.push(...span);
      }
      if (!places.length) return undefined;
      const span: [number, number] = [Math.min(...places), Math.max(...places)];
      this.spans.set(node, span);
      return span;
    };
    visit(this.built.root);
  }

  /** Each link as a marker on its start node; a pronoun's node takes its antecedents' wording. */
  links(layer: LinkLayer): void {
    const worded = new Map<MapNode, Place[]>();
    for (const { kind, from, to, orTo } of layer.links) {
      const target = this.target(to) ?? (orTo === undefined ? undefined : this.target(orTo));
      const start = target && this.start(from);
      if (!target || !start || start === target.node) continue;
      if (OPENS_KINDS.has(kind) && this.parent.get(target.node) === start) continue;
      if (start.crossLinks.some((l) => l.kind === kind && l.to === target.node.id)) continue;
      const link: CrossLink = { kind, to: target.node.id, label: target.label, path: this.path(target.node) };
      if (target.bracket) link.bracket = target.node.brackets.indexOf(target.bracket);
      start.crossLinks.push(link);
      const own = worded.has(start) || (start.kind === "role" && isWord(from) && start.label === from.raw);
      if (PRONOUN_KINDS.has(kind) && own) {
        worded.set(start, [...(worded.get(start) ?? []), target]);
        start.label = worded.get(start)!.map((t) => t.label).join(", ");
        start.gloss = worded.get(start)!.map((t) => t.gloss).filter(Boolean).join(", ");
      }
    }
    // A marker names its target's wording as it stands after every pronoun took its antecedent's.
    for (const node of this.byId.values()) {
      for (const link of node.crossLinks) {
        const to = this.byId.get(link.to);
        if (to && worded.has(to)) link.label = to.label;
      }
    }
  }

  // ── Pairs and counts ──────────────────────────────────────────────────────

  pairs(layer: LinkLayer): void {
    for (const { marker, members } of layer.pairs) {
      for (const member of members) {
        const node = this.nodeOf(member);
        if (node) node.pairMarker = marker;
      }
    }
  }

  /** Sets depth, count and the default fold again over the placed tree, shared items included. */
  recount(node: MapNode, depth: number): number {
    node.depth = depth;
    const under = [...node.children, ...node.brackets.flatMap((b) => b.shared)];
    node.count = under.reduce((sum, child) => sum + 1 + this.recount(child, depth + 1), 0);
    node.foldedByDefault = depth >= DEFAULT_DEPTH && node.count > 0;
    return node.count;
  }
}

/**
 * Lays the link layer onto the built tree and returns its root: shared items onto their join's bracket, cross-link
 * markers on their start nodes (a pronoun's node worded as its antecedent), pair markers on both lists' members, then
 * depth, count and fold again. A link whose start or target has no node is dropped.
 */
export function placeLinks(built: BuiltMap, layer: LinkLayer): MapNode {
  const placer = new Placer(built);
  placer.shared(layer);
  placer.links(layer);
  placer.pairs(layer);
  placer.recount(built.root, 0);
  return built.root;
}
