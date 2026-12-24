/**
 * The taxonomy pack (docs/meta/knowledge-store.md#taxonomy): which published root is a kind of which other one, by
 * WordNet. A root's senses are those the English helper's link gives its sense word (`broaderSenses`), so nothing here
 * maps a root to WordNet. `npm run taxonomy-pack` writes the files.
 */
import { createHash } from "node:crypto";

import { invariant } from "../assert.js";
import { broaderSenses, graftedHyponyms, type WordnetLookup } from "../english-helper/wordnet-index.js";
import type { PublishedRow } from "../lexicon-search.js";
import type { Synset } from "../wordnet.js";
import type { PackDeclaration, PackFiles } from "./pack.js";

/** The pack's name, and its folder under data/packs/. */
export const TAXONOMY_PACK = "taxonomy";

type Row = Pick<PublishedRow, "concrete" | "kind">;

/** One root is a kind of another, each named by its concrete sense. */
export type KindOf = { sense: string; above: string };

/**
 * Pairs the rule finds and the pack leaves out, since WordNet means another thing than the root: its *police* and *deaf*
 * are groups, where the root names one person, its *galaxy* with a root above it of the same `kind` is a plant, its
 * *dragon* a lizard that glides, and its *softball* a game with its own rules.
 */
export const WRONG_KINDS: readonly KindOf[] = [
  { sense: "deaf", above: "group" },
  { sense: "dragon", above: "lizard" },
  { sense: "galaxy", above: "herb" },
  { sense: "police", above: "group" },
  { sense: "softball", above: "baseball" },
];

/** The lexicon `kind` of the animals. */
const CREATURE = "creature";

/** The kinds the pack states, and why each other root has no sentence. */
export type Taxonomy = {
  kinds: KindOf[];
  /** Its sense word is no WordNet noun. */
  noSynset: string[];
  /** No sense of it has a hypernym among the roots. */
  noHypernym: string[];
  /** The senses its `kind` leaves do not all reach the same one root: `reaches` is what each of its senses reaches, nearest only. */
  disagree: { sense: string; reaches: string[][] }[];
  /** Its senses agree, on a root of another `kind` in the lexicon, so WordNet means another sense of one of the words. */
  otherKind: KindOf[];
  /** Its pair is one of {@link WRONG_KINDS}. */
  wrong: KindOf[];
};

export function taxonomy(rows: readonly Row[], wn: WordnetLookup): Taxonomy {
  const rowOf = new Map(rows.map((row) => [row.concrete, row]));
  const senses = new Map(rows.map(({ concrete }) => [concrete, broaderSenses(wn, concrete, "n")]));
  // A hypernym is a root only by the first sense of the root's word: *instrument* is the ninth sense of *wind*.
  const roots = new Map<number, string[]>();
  for (const [sense, [first]] of senses) if (first) roots.set(first.offset, [...(roots.get(first.offset) ?? []), sense]);
  const grafted = new Map<number, number[]>();
  for (const [parent, children] of graftedHyponyms(wn)) for (const { offset } of children) grafted.set(offset, [...(grafted.get(offset) ?? []), parent]);

  /** The roots at the first level above `synset` that has any, but `self`. */
  const nearest = (synset: Synset, self: string): string[] => {
    const seen = new Set([synset.offset]);
    for (let level = [synset]; level.length; ) {
      const above = [...new Set(level.flatMap((s) => [...s.hypernyms, ...(grafted.get(s.offset) ?? [])]))].filter((offset) => !seen.has(offset));
      const found = above.flatMap((offset) => roots.get(offset) ?? []).filter((sense) => sense !== self);
      if (found.length) return found.sort();
      for (const offset of above) seen.add(offset);
      level = above.map((offset) => wn.synset(offset, "n"));
    }
    return [];
  };

  /**
   * Whether the root can mean a sense that reaches `above`, by the root's own `kind`: *dog* is no person. An animal's
   * other senses often reach no root (*cat*, a whip), and its `kind` says already that it is an animal, so those go too.
   */
  const canMean = (kind: string | undefined, above: readonly string[]): boolean =>
    kind === undefined || (above.length ? above.some((sense) => rowOf.get(sense)!.kind === kind) : kind !== CREATURE);

  const out: Taxonomy = { kinds: [], noSynset: [], noHypernym: [], disagree: [], otherKind: [], wrong: [] };
  for (const [sense, synsets] of [...senses].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const { kind } = rowOf.get(sense)!;
    const reaches = synsets.map((synset) => nearest(synset, sense));
    const left = reaches.filter((r) => canMean(kind, r));
    const meant = left.some((r) => r.length) ? left : reaches;
    const [above] = meant.flat();
    if (!synsets.length) out.noSynset.push(sense);
    else if (above === undefined) out.noHypernym.push(sense);
    else if (meant.some((r) => r.length !== 1 || r[0] !== above)) out.disagree.push({ sense, reaches });
    else if (WRONG_KINDS.some((w) => w.sense === sense && w.above === above)) out.wrong.push({ sense, above });
    else (kind !== undefined && kind === rowOf.get(above)!.kind ? out.kinds : out.otherKind).push({ sense, above });
  }
  return out;
}

/** What the pack depends on in the lexicon, hashed: a test compares it with the pack's, with no WordNet needed. */
export const taxonomyInputs = (rows: readonly Row[]): string =>
  createHash("sha256")
    .update(JSON.stringify(rows.map(({ concrete, kind }) => `${concrete}:${kind ?? ""}`).sort()))
    .digest("hex");

const INPUTS = "# Lexicon: ";
const capital = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

export function taxonomyPack(kinds: readonly KindOf[], rows: readonly Row[]): PackFiles {
  const declaration: PackDeclaration = { name: TAXONOMY_PACK, layer: "core", roots: kinds.map((k) => k.sense), closed: false };
  const entries = kinds.map(({ sense, above }) => `@ ${sense}.kind\nz-${sense} | g-${above}\n= ${capital(sense)} is a kind of ${above}.\n`);
  return {
    "kinds.gloss": `# Written by \`npm run taxonomy-pack -- --write\` from WordNet; do not edit.\n${INPUTS}${taxonomyInputs(rows)}\n\n${entries.join("\n")}`,
    "pack.json": `${JSON.stringify(declaration, null, 2)}\n`,
  };
}

/** The lexicon hash a written pack names. */
export function packInputs(files: PackFiles): string {
  const line = files["kinds.gloss"]?.split("\n").find((l) => l.startsWith(INPUTS));
  invariant(line, () => `the taxonomy pack has no \`${INPUTS.trim()}\` line`);
  return line.slice(INPUTS.length);
}
