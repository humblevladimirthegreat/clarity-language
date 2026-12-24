/** The mind map's shapes (docs/meta/mind-map.md): the tree of nodes build.ts makes from a passage's readings, with its badges, brackets and cross-links. */

import type { Link, LinkKind, Reading, ReadingId, Term } from "../interpret/types.js";

/** What the builder takes per topic stretch; `TopicStretch` in src/interpret/topic-stretches.ts has this shape. */
export type MapStretch = { topic: { link: Link; root?: string; label?: string } | null; readings: Reading[]; pronouns: Term[] };
export type Badge = {
  family: string;
  /** `frameLabel(frame, inventory)`, never the map's own wording. */
  text: string;
  /** The family's learner term (FAMILY_TERMS in src/interpret/inspect-notes.ts), for the hover. */
  term?: string;
  /** The words that name this badge as a part of the passage ({@link MapNode.part}): the frame's own, or its clause's when it has none. */
  words: number[];
  /** Frames nested in this one. */
  inner?: Badge[];
};
/** Indexes into the parent's children, inclusive. */
export type Bracket = {
  from: number;
  to: number;
  join: string;
  badges: string[];
  shared: MapNode[];
  /** The frames among `badges`, which come first there, when the list has any. */
  frames?: Badge[];
};
export type CrossLink = {
  kind: LinkKind;
  to: string;
  label: string;
  /** Node ids root → target. */
  path: string[];
  /** Index into the target node's `brackets` when the target is a list. */
  bracket?: number;
};
/** One node of the map tree: its word, gloss and frame badges, its children, and the lists and cross-links drawn on it. */
export type MapNode = {
  id: string;
  kind: "root" | "topic" | "clause" | "role" | "detail" | "unparsed";
  /** The Ageben word or phrase; the raw text on an unparsed leaf. */
  label: string;
  /** The label's English gloss, shown beside it. */
  gloss: string;
  /** The indexes (`LexWord.at`) of the words the label is made of, in text order; empty on a root, a wordless topic or an unparsed leaf. */
  words: number[];
  /**
   * Clause nodes only: the clause's words, without its dependents (`saidWords`), which name it as a part of the
   * passage a reply can point to (docs/meta/argument-map.md#targets). A clause in a quote has those of the clause that
   * holds the quote.
   */
  part?: number[];
  /** A clause that a hinge holds (*because*, *if* …), for a page that opens on its reasons. */
  hinged?: true;
  /** Role letter on the link from the parent. */
  role?: string;
  /** Topic nodes only. */
  emoji?: string;
  /** The frames on this node, by their labels. */
  badges: Badge[];
  /** Index pairs into badges. */
  unordered: [number, number][];
  children: MapNode[];
  /** Lists among the children: each a run of children joined by one join word. */
  brackets: Bracket[];
  /** At the default depth of 2. */
  foldedByDefault: boolean;
  /** Root is 0. */
  depth: number;
  /** Nodes under this one. */
  count: number;
  /** Links from this node to nodes elsewhere in the tree (links.ts's link layer). */
  crossLinks: CrossLink[];
  /** 1 is ①. */
  pairMarker?: number;
};
/** A reading id, a term or a LexWord. */
export type Source = ReadingId | object;
export type BuiltMap = { root: MapNode; nodeOf: Map<Source, string>; bracketOf: Map<object, Bracket> };
