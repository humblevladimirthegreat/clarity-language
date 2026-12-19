/**
 * The mind map's tree builder (`mind-map.md#drawing-rules`): a passage's readings,
 * by topic stretch, as one tree. It classifies nothing: each frame is a badge on the node of the reading or term it
 * sits on, details and nested readings are children, a list term is a bracket over its members, and a label is the
 * node's own wording. Cross-links and shared items are placed later (`placeLinks`).
 */
import { assertNever } from "../assert.js";
import { codeInventory } from "../parse/word-codes.js";
import { FAMILY_TERMS } from "../interpret/inspect-notes.js";
import { frameLabel } from "../interpret/labels.js";
import { readingTree } from "../interpret/match.js";
import { carriedOf } from "../interpret/reply-clause.js";
import type { Detail, Frame, Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { morphGlossFor } from "../parse/morph-gloss.js";
import { senseLabel } from "../parse/morph-gloss-labels.js";
import { UnknownWordError, type MorphGlossContext } from "../parse/morph-gloss-tables.js";
import { rankSeries } from "../parse/series.js";
import { defaultFormInventory, type FormInventory } from "../forms/inventory.js";
import type { LexWord } from "../parse/types.js";
import type { Badge, Bracket, BuiltMap, MapNode, MapStretch, Source } from "./types.js";

/** Nodes at this depth and deeper start folded: the default view shows two layers below the root. */
const DEFAULT_DEPTH = 2;
const UNPARSED_GLOSS = "doesn't parse";
const PASSAGE = "passage";

type ListTerm = Extract<Term, { kind: "list" }>;

/** A node's children while it is built: each with its text position, and the brackets over some of them. */
type Sink = {
  node: MapNode;
  items: { node: MapNode; at: number }[];
  brackets: { bracket: Bracket; members: MapNode[] }[];
};

// ── Text positions ──────────────────────────────────────────────────────────

const wordAt = (word: LexWord | undefined): number => word?.at ?? Infinity;
const minOf = (values: number[]): number => values.reduce((a, b) => Math.min(a, b), Infinity);

function termAt(term: Term): number {
  switch (term.kind) {
    case "thing":
      return wordAt(term.head);
    case "list":
      return minOf([...term.members.map(termAt), wordAt(term.join)]);
    case "clause":
      return readingAt(term.reading);
    case "speaker":
    case "listener":
    case "we":
    case "pronoun":
    case "blank":
    case "literal":
    case "number":
    case "quote":
      return wordAt(term.word);
    default:
      return assertNever(term, "term kind");
  }
}

function frameAt(frame: Frame): number {
  return minOf(frame.words.map(wordAt));
}

function detailAt(detail: Detail): number {
  if (detail.words.length) return minOf(detail.words.map(wordAt));
  if (detail.hosted) return termAt(detail.hosted);
  return minOf((detail.content ?? []).map(readingAt));
}

function readingAt(reading: Reading): number {
  const claim = reading.claim;
  const terms = [claim.verb, ...Object.values(claim.roles), ...claim.predicate, claim.clauses].filter((t): t is Term => !!t);
  return minOf([...reading.frames.map(frameAt), ...terms.map(termAt), ...claim.details.map(detailAt)]);
}

// ── Wording ─────────────────────────────────────────────────────────────────

/** The words that make a term's own wording, in text order. */
function termWords(term: Term): LexWord[] {
  let words: (LexWord | undefined)[];
  switch (term.kind) {
    case "thing":
      words = [term.head, term.join];
      break;
    case "list":
      words = [...term.members.flatMap(termWords), term.join];
      break;
    case "clause":
      words = term.reading.claim.verb ? termWords(term.reading.claim.verb) : term.reading.claim.predicate.flatMap(termWords);
      break;
    case "speaker":
    case "listener":
    case "we":
    case "pronoun":
    case "blank":
    case "literal":
    case "number":
    case "quote":
      words = [term.word];
      break;
    default:
      return assertNever(term, "term kind");
  }
  return words.filter((w): w is LexWord => !!w).sort((a, b) => wordAt(a) - wordAt(b));
}

/** Whether a word is built rather than listed, so only its full morph gloss can say whether it is known. */
function isBuilt(word: LexWord): boolean {
  return word.reading === "unknown" || (word.family.kind === "content" && word.family.roots.length > 1);
}

/**
 * A word's gloss: `senseLabel` read with the word's morph-line context (`ctx`, the label the morph line prints for it in
 * its sentence), or with none when it has none; a built word is checked with `morphGlossFor` first. Empty without
 * tables or for an unknown word.
 */
function glossOf(word: LexWord, tables: ClassifyTables | undefined, ctx: MorphGlossContext | undefined): string {
  if (!tables) return "";
  try {
    if (isBuilt(word)) morphGlossFor(word, tables);
    return ctx ? senseLabel(word, tables, ctx) : senseLabel(word, tables);
  } catch (error) {
    if (error instanceof UnknownWordError) return "";
    throw error;
  }
}

/**
 * A clause's wording when it has no verb and no predicate: the words of the details its role lists share (*the dog and
 * the cat are heavy together* reads the adjective as the list's shared detail). They stay on the bracket too.
 */
function sharedWords(reading: Reading): LexWord[] {
  const lists = Object.values(reading.claim.roles).filter((t): t is ListTerm => t?.kind === "list");
  const words = lists.flatMap((l) => (l.sharedDetails ?? []).flatMap((d) => d.words));
  return words.sort((a, b) => wordAt(a) - wordAt(b));
}

/** A frame's badge, with the frames it holds nested in `inner`, recursively. */
function frameBadge(frame: Frame, inventory: FormInventory): Badge {
  const inner = frame.inner?.map((held) => frameBadge(held, inventory)) ?? [];
  const term = FAMILY_TERMS[frame.family]?.term;
  return { family: frame.family, text: frameLabel(frame, inventory), ...(term ? { term } : {}), ...(inner.length ? { inner } : {}) };
}

/** A list's bracket badges besides its frames: set or rank, from the join's series. */
function seriesBadge(series: string | undefined, inventory: FormInventory): string[] {
  if (!series) return [];
  return [rankSeries(codeInventory()).has(series) ? "rank" : "set"];
}

/**
 * A list's bracket badges: its frames' labels, then *open list* when the join ends in -m (drawn from the list's own
 * values, once even when a binder frame already gives it), then its series badge.
 */
function listBadges(list: ListTerm, frameBadges: string[], inventory: FormInventory): string[] {
  const open = list.values["series"] && list.values["ending"] === "m" && !frameBadges.includes("open list");
  return [...frameBadges, ...(open ? ["open list"] : []), ...seriesBadge(list.values["series"], inventory)];
}

// ── The builder ─────────────────────────────────────────────────────────────

class Builder {
  private next = 0;
  readonly nodeOf = new Map<Source, string>();
  readonly bracketOf = new Map<object, Bracket>();
  readonly sinks = new Map<MapNode, Sink>();
  /** Each drawn reading's node, or for a clause join (which has none) the node that holds its bracket. */
  readonly readingNode = new Map<Reading, MapNode>();
  private readonly drawnTerms = new Set<Term>();
  private readonly drawnDetails = new Set<Detail>();

  constructor(
    private readonly tables: ClassifyTables | undefined,
    private readonly contexts: MorphGlossContext[] = [],
  ) {}

  node(kind: MapNode["kind"], label: string, gloss: string, role?: string, words: number[] = []): MapNode {
    const node: MapNode = {
      id: `n${this.next++}`,
      kind,
      label,
      gloss,
      words,
      ...(role ? { role } : {}),
      badges: [],
      unordered: [],
      children: [],
      brackets: [],
      foldedByDefault: false,
      depth: 0,
      count: 0,
      crossLinks: [],
    };
    this.sinks.set(node, { node, items: [], brackets: [] });
    return node;
  }

  sink(node: MapNode): Sink {
    return this.sinks.get(node)!;
  }

  wording(words: LexWord[]): { label: string; gloss: string; words: number[] } {
    return {
      words: words.flatMap((w) => (w.at === undefined ? [] : [w.at])),
      label: words.map((w) => w.raw).join(" "),
      gloss: words.map((w) => glossOf(w, this.tables, w.at === undefined ? undefined : this.contexts[w.at])).filter(Boolean).join(" "),
    };
  }

  /** A topic stretch's node: its topic word, gloss and emoji, or *passage* when it has none. */
  topic(stretch: MapStretch): MapNode {
    if (!stretch.topic) return this.node("topic", PASSAGE, "");
    const { link, root, label } = stretch.topic;
    const wording = this.wording(link.words);
    const node = this.node("topic", wording.label, wording.gloss || (label ?? ""), undefined, wording.words);
    const emoji = root ? this.tables?.published.get(root)?.emoji : undefined;
    if (emoji) node.emoji = emoji;
    for (const word of link.words) this.nodeOf.set(word, node.id);
    return node;
  }

  /** A reading into the sink: its clause node, or for a clause join its members under a bracket. Returns the nodes drawn. */
  reading(sink: Sink, reading: Reading, at: number, role?: string): MapNode[] {
    if (this.readingNode.has(reading)) return [];
    // What a short reply carries is drawn under the sentence that said it, once (fill-ask-jobs.md#short-replies).
    for (const part of carriedOf(reading)?.parts ?? []) {
      this.drawnTerms.add(part as Term);
      this.drawnDetails.add(part as Detail);
    }
    const claim = reading.claim;
    if (claim.clauses?.kind === "list" && !claim.verb && !claim.predicate.length) {
      this.readingNode.set(reading, sink.node);
      this.nodeOf.set(reading.id, sink.node.id);
      const nodes = this.list(sink, claim.clauses, role, reading.frames);
      this.claimParts(sink, reading, undefined);
      return nodes;
    }
    const labelTerms = claim.verb ? [claim.verb] : claim.predicate;
    const wording = this.wording(labelTerms.length ? labelTerms.flatMap(termWords) : sharedWords(reading));
    const node = this.node("clause", wording.label, wording.gloss, role, wording.words);
    this.readingNode.set(reading, node);
    this.nodeOf.set(reading.id, node.id);
    sink.items.push({ node, at });
    const own = this.sink(node);
    for (const frame of reading.frames) this.badges(node, frame);
    for (const list of reading.stanceLists ?? []) list.inner?.forEach((f) => this.badges(node, f));
    this.carriedBadges(node, reading);
    for (const [a, b] of reading.unordered) {
      const i = this.badgeIndex(node, a);
      const j = this.badgeIndex(node, b);
      if (i >= 0 && j >= 0) node.unordered.push([i, j]);
    }
    for (const term of labelTerms) {
      if (term.kind === "list" && term === claim.verb && term.members.length > 1) this.verbs(own, term);
      else this.absorb(node, term);
    }
    this.claimParts(own, reading, labelTerms);
    for (const list of reading.stanceLists ?? []) list.details?.forEach((d) => this.detail(own, d));
    return [node];
  }

  /** The claim's roles, predicate, clause join and details, then what its frames host, into the sink. */
  private claimParts(sink: Sink, reading: Reading, labelTerms: Term[] | undefined): void {
    const claim = reading.claim;
    for (const [letter, term] of Object.entries(claim.roles)) if (term) this.term(sink, term, letter);
    if (labelTerms !== claim.predicate) for (const term of claim.predicate) this.term(sink, term, "g");
    if (claim.clauses && labelTerms) this.term(sink, claim.clauses, undefined);
    for (const detail of claim.details) this.detail(sink, detail);
    for (const frame of reading.frames) this.frameParts(sink, frame);
    for (const list of reading.stanceLists ?? []) list.inner?.forEach((f) => this.frameParts(sink, f));
  }

  /**
   * A frame carried to this sentence from an earlier one (a stance or a holder that goes on: the reading's
   * `carriedFrame` links) is a badge here too, keyed on the link's kind, so the clause says whose claim it is. Its
   * cross-link to the sentence it came from is the link layer's.
   */
  private carriedBadges(node: MapNode, reading: Reading): void {
    for (const link of reading.links) if (link.kind === "carriedFrame" && link.frame) this.badges(node, link.frame);
  }

  private frameBadges = new Map<MapNode, Frame[]>();

  /** A frame as a badge on the node, the frames it holds nested in that badge's `inner`. */
  private badges(node: MapNode, frame: Frame): void {
    const frames = this.frameBadges.get(node) ?? [];
    this.frameBadges.set(node, frames);
    frames.push(frame);
    // fallback: a map given no tables reads the default spellings, as every engine does
    node.badges.push(frameBadge(frame, this.tables?.inventory ?? defaultFormInventory()));
  }

  /** A top-level frame's index in the node's badges, or -1 (a frame nested in another has no index of its own). */
  private badgeIndex(node: MapNode, frame: Frame): number {
    return this.frameBadges.get(node)?.indexOf(frame) ?? -1;
  }

  /** What a frame holds besides its own word: its content, hosted term, party and details, as children. */
  private frameParts(sink: Sink, frame: Frame): void {
    for (const reading of frame.content ?? []) this.reading(sink, reading, readingAt(reading));
    if (frame.hosted) this.term(sink, frame.hosted, "b");
    if (frame.party) this.term(sink, frame.party, undefined);
    frame.details?.forEach((d) => this.detail(sink, d));
    frame.inner?.forEach((f) => this.frameParts(sink, f));
  }

  /** A term that is part of a node's own wording (the verb, a predicate): its frames and details go to that node. */
  private absorb(node: MapNode, term: Term): void {
    if (this.drawnTerms.has(term)) return;
    this.drawnTerms.add(term);
    this.nodeOf.set(term, node.id);
    for (const word of termWords(term)) this.nodeOf.set(word, node.id);
    const sink = this.sink(node);
    if (term.kind === "list") {
      term.members.forEach((m) => this.absorb(node, m));
      term.frames?.forEach((f) => this.badges(node, f));
      term.frames?.forEach((f) => this.frameParts(sink, f));
      term.sharedDetails?.forEach((d) => this.detail(sink, d));
      if (term.bound) this.detail(sink, term.bound);
      return;
    }
    if (term.kind === "clause") return;
    if ("frames" in term) term.frames?.forEach((f) => this.badges(node, f));
    if ("frames" in term) term.frames?.forEach((f) => this.frameParts(sink, f));
    if ("details" in term) term.details?.forEach((d) => this.detail(sink, d));
  }

  /**
   * Joined verbs: the clause keeps their wording as its label, and each verb is also a `v` child under the join's
   * bracket, so what one verb holds (a frame, a pair marker) and what they share have a place of their own.
   */
  private verbs(sink: Sink, list: ListTerm): void {
    this.drawnTerms.add(list);
    this.nodeOf.set(list, sink.node.id);
    if (list.join) this.nodeOf.set(list.join, sink.node.id);
    this.list(sink, list, "v", []);
  }

  /** A term as a role node (a list: its members under a bracket; a clause: its reading). Returns the nodes drawn. */
  term(sink: Sink, term: Term, role: string | undefined): MapNode[] {
    if (this.drawnTerms.has(term)) return [];
    if (term.kind === "list" && term.members.length) {
      this.drawnTerms.add(term);
      return this.list(sink, term, role, []);
    }
    if (term.kind === "clause") {
      this.drawnTerms.add(term);
      const nodes = this.reading(sink, term.reading, termAt(term), role);
      if (nodes[0]) this.nodeOf.set(term, nodes[0].id);
      return nodes;
    }
    const wording = this.wording(termWords(term));
    const node = this.node("role", wording.label, wording.gloss, role, wording.words);
    sink.items.push({ node, at: termAt(term) });
    this.absorb(node, term);
    const own = this.sink(node);
    if (term.kind === "quote") term.readings.forEach((r) => this.reading(own, r, readingAt(r)));
    if (term.kind === "literal") term.content?.forEach((r) => this.reading(own, r, readingAt(r)));
    return [node];
  }

  /** A list's members as siblings in the sink, under one bracket with the join word and its badges. */
  private list(sink: Sink, list: ListTerm, role: string | undefined, frames: Frame[]): MapNode[] {
    const members = list.members.flatMap((m) => this.term(sink, m, role));
    // fallback: a map given no tables reads the default spellings, as the engines do
    const inventory = this.tables?.inventory ?? defaultFormInventory();
    const bracket: Bracket = {
      from: 0,
      to: 0,
      join: list.join?.raw ?? "",
      badges: listBadges(list, [...frames, ...(list.frames ?? [])].map((frame) => frameLabel(frame, inventory)), inventory),
      shared: [],
    };
    this.bracketOf.set(list, bracket);
    sink.brackets.push({ bracket, members });
    list.frames?.forEach((f) => this.frameParts(sink, f));
    for (const part of list.parts) part.details?.forEach((d) => this.detail(sink, d));
    // A detail every member shares is drawn once, on the bracket, with the role the reading gives it as a badge.
    for (const shared of list.sharedDetails ?? []) {
      const node = this.detail(sink, shared, bracket.shared);
      const role = shared.values["role"];
      if (node && role && !bracket.badges.includes(role)) bracket.badges.push(role);
    }
    if (list.bound) this.detail(sink, list.bound);
    return members;
  }

  /**
   * A detail as a child node (or, given `onBracket`, as a shared item there): its frames as badges; its own details,
   * hosted term and content below it. Returns the node, or nothing when the detail was drawn already.
   */
  detail(sink: Sink, detail: Detail, onBracket?: MapNode[]): MapNode | undefined {
    if (this.drawnDetails.has(detail)) return undefined;
    this.drawnDetails.add(detail);
    const wording = this.wording([...detail.words].sort((a, b) => wordAt(a) - wordAt(b)));
    const node = this.node("detail", wording.label, wording.gloss, undefined, wording.words);
    if (onBracket) onBracket.push(node);
    else sink.items.push({ node, at: detailAt(detail) });
    this.nodeOf.set(detail, node.id);
    for (const word of detail.words) this.nodeOf.set(word, node.id);
    const own = this.sink(node);
    detail.frames?.forEach((f) => this.badges(node, f));
    detail.details?.forEach((d) => this.detail(own, d));
    // A blank on the detail's own word (an asked bare `har`, *when?*: fill-ask-jobs.md#when) is that node, as a `gar`
    // blank is its role node: nothing is drawn under it, and an answer's cross-link names it.
    const hosted = detail.hosted;
    if (hosted?.kind === "blank" && detail.words.includes(hosted.word)) {
      this.drawnTerms.add(hosted);
      this.nodeOf.set(hosted, node.id);
    } else if (hosted) this.term(own, hosted, "b");
    for (const reading of detail.content ?? []) this.reading(own, reading, readingAt(reading));
    detail.frames?.forEach((f) => this.frameParts(own, f));
    return node;
  }

  /** Sorts each node's children into text order, places its brackets, and sets depth, fold and count below it. */
  finish(node: MapNode, depth: number): number {
    const sink = this.sink(node);
    node.children = sink.items
      .map((item, i) => ({ ...item, i }))
      .sort((a, b) => a.at - b.at || a.i - b.i)
      .map((item) => item.node);
    node.depth = depth;
    const under = [...node.children, ...sink.brackets.flatMap((b) => b.bracket.shared)];
    node.count = under.reduce((sum, child) => sum + 1 + this.finish(child, depth + 1), 0);
    node.foldedByDefault = depth >= DEFAULT_DEPTH && node.count > 0;
    for (const { bracket, members } of sink.brackets) {
      const at = members.map((m) => node.children.indexOf(m)).filter((i) => i >= 0);
      if (!at.length) continue;
      bracket.from = Math.min(...at);
      bracket.to = Math.max(...at);
      node.brackets.push(bracket);
    }
    node.brackets.sort((a, b) => a.from - b.from || b.to - a.to);
    return node.count;
  }
}

/**
 * The map's tree for a passage: a topic node per stretch (merged into the root when there is one), a clause node per
 * top-level reading, role nodes below, then details and nested readings. an `unparsed` leaf goes before the top-level
 * reading with sentence index `at` (top-level readings counted from 0 in text order, over every stretch), or last. Without `tables`, glosses are empty and topic nodes have no emoji.
 * `contexts` are the morph line's word contexts by word index (`morphGlossContexts`), so a node's gloss is the morph
 * line's label for its word; a word with none is glossed alone.
 */
export function buildMap(
  stretches: MapStretch[],
  unparsed: { at: number; text: string }[],
  tables?: ClassifyTables,
  contexts: MorphGlossContext[] = [],
): BuiltMap {
  const b = new Builder(tables, contexts);
  const stretchNodes = stretches.map((s) => b.topic(s));
  const stretchSinks = stretchNodes.map((n) => b.sink(n));
  const tops = stretches.map((s) => {
    const tree = readingTree(s.readings);
    return s.readings.filter((r) => tree.get(r) === undefined);
  });

  // Text order at the stretch level: reading k sorts at 2k + 1, a leaf before it at 2k.
  const leaves = [...unparsed].sort((x, y) => x.at - y.at);
  let order = 0;
  const leafAt = new Map<(typeof leaves)[number], { si: number; at: number }>();
  tops.forEach((readings, si) =>
    readings.forEach((reading) => {
      const k = order++;
      for (const leaf of leaves) if (!leafAt.has(leaf) && leaf.at <= k) leafAt.set(leaf, { si, at: 2 * k });
      // A clause join puts several nodes here, keyed by word position: keep their text order inside this reading's slot.
      const items = stretchSinks[si]!.items;
      const before = items.length;
      b.reading(stretchSinks[si]!, reading, 2 * k + 1);
      const added = items.slice(before).sort((x, y) => x.at - y.at);
      added.forEach((item, i) => (item.at = 2 * k + 1 + i / (added.length + 1)));
    }),
  );

  const root = stretchNodes.length === 1 ? stretchNodes[0]! : b.node("root", PASSAGE, "");
  if (root.kind === "topic" && !stretches[0]!.topic) root.kind = "root";
  if (stretchNodes.length > 1) stretchNodes.forEach((node, i) => b.sink(root).items.push({ node, at: i }));
  for (const leaf of leaves) {
    const node = b.node("unparsed", leaf.text, UNPARSED_GLOSS);
    const place = leafAt.get(leaf);
    const sink = place ? stretchSinks[place.si]! : (stretchSinks.at(-1) ?? b.sink(root));
    sink.items.push({ node, at: place ? place.at : 2 * order });
  }

  // A nested reading the walk above did not reach goes under the nearest drawn reading that holds it.
  stretches.forEach((s) => {
    for (const [reading, parent] of readingTree(s.readings)) {
      if (b.readingNode.has(reading) || !parent) continue;
      let holder: Reading | undefined = parent.reading;
      while (holder && !b.readingNode.has(holder)) holder = readingTree(s.readings).get(holder)?.reading;
      const node = holder ? b.readingNode.get(holder)! : stretchNodes[stretches.indexOf(s)]!;
      b.reading(b.sink(node), reading, readingAt(reading));
    }
  });

  b.finish(root, 0);
  return { root, nodeOf: b.nodeOf, bracketOf: b.bracketOf };
}
