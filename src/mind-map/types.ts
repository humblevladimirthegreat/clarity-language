/** The mind map's shapes (docs/meta/mind-map.md): the tree of nodes build.ts makes from a passage's readings, with its badges, brackets and cross-links. */

import type { Link, LinkKind, Reading, ReadingId, Term } from "../interpret/types.js";

/** What the builder takes per topic stretch; `TopicStretch` in src/interpret/topic-stretches.ts has this shape. */
export type MapStretch = { topic: { link: Link; root?: string; label?: string } | null; readings: Reading[]; pronouns: Term[] };
export type Badge = {
  family: string;
  text: string; // frameLabel(frame), never the map's own wording
  term?: string; // the family's learner term (FAMILY_TERMS in src/interpret/inspect-notes.ts), for the hover
  inner?: Badge[]; // frames nested in this one
};
export type Bracket = { from: number; to: number; join: string; badges: string[]; shared: MapNode[] }; // indexes into the parent's children, inclusive
export type CrossLink = {
  kind: LinkKind;
  to: string;
  label: string;
  path: string[]; // node ids root → target
  bracket?: number; // index into the target node's `brackets` when the target is a list
};
/** One node of the map tree: its word, gloss and frame badges, its children, and the lists and cross-links drawn on it. */
export type MapNode = {
  id: string;
  kind: "root" | "topic" | "clause" | "role" | "detail" | "unparsed";
  label: string; // the Ageben word or phrase; the raw text on an unparsed leaf
  /** The label's English gloss, shown beside it. */
  gloss: string;
  /** The indexes (`LexWord.at`) of the words the label is made of, in text order; empty on a root, a wordless topic or an unparsed leaf. */
  words: number[];
  role?: string; // role letter on the link from the parent
  emoji?: string; // topic nodes only
  /** The frames on this node, by their labels. */
  badges: Badge[];
  unordered: [number, number][]; // index pairs into badges
  children: MapNode[];
  /** Lists among the children: each a run of children joined by one join word. */
  brackets: Bracket[];
  foldedByDefault: boolean; // at the default depth of 2
  depth: number; // root is 0
  count: number; // nodes under this one
  /** Links from this node to nodes elsewhere in the tree (links.ts's link layer). */
  crossLinks: CrossLink[];
  pairMarker?: number; // 1 is ①
};
export type Source = ReadingId | object; // a reading id, a term or a LexWord
export type BuiltMap = { root: MapNode; nodeOf: Map<Source, string>; bracketOf: Map<object, Bracket> };
