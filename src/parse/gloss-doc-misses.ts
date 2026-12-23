/**
 * The doc lines the bare gloss index does not spell (`npm run spell-docs`, docs/meta/round-trip.md#probes): each
 * morph-glossed example in docs/grammar glossed, then spelled back with `buildGlossIndex(tables)` and no doc lines.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { extractMorphPairs } from "../lint/morph-gloss-docs.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../repo-paths.js";
import type { ClassifyTables } from "./classify.js";
import { buildGlossIndex, type GlossIndex, glossToAgeben } from "./gloss-inverse.js";
import { GlossSpellError } from "../forms/gloss-assemble.js";
import { morphGlossLine } from "./morph-gloss.js";
import { isParseRejection } from "./try-parse.js";
import { frontLeaf, splitLeaf } from "../forms/leaf-front.js";

/** One doc line `glossToAgeben` could not spell: where, the line, its gloss, the leaf it stopped on and its family. */
export type SpellMiss = {
  source: string;
  ageben: string;
  gloss: string;
  leaf: string;
  family: string;
};

/** Each distinct morph-glossed doc line under `dir`, with the first file it appears in (repo-relative). */
function docLines(dir: string, into = new Map<string, string>()): Map<string, string> {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) docLines(path, into);
    else if (path.endsWith(".md")) {
      for (const pair of extractMorphPairs(readFileSync(path, "utf8"))) {
        if (!into.has(pair.ageben)) into.set(pair.ageben, relative(REPO_ROOT, path));
      }
    }
  }
  return into;
}

/**
 * A leaf gloss's word family: its PoS letter and first segment, digits collapsed to `_N` (`v-misstate-th-role` →
 * `v-misstate`, `g-12-count` → `g-_N`). A miss with no single leaf (no combination re-glosses) is `(line)`.
 */
export function glossFamily(leaf: string): string {
  if (!leaf) return "(line)";
  const { front, label } = splitLeaf(leaf);
  const first = label.split("-")[0] || label;
  const family = first.replace(/\d+/g, "_N");
  return front === undefined ? family : frontLeaf(front, family);
}

/**
 * Every morph-glossed doc line the bare index does not spell. A line that does not gloss is left out. A caller may
 * pass the bare index it already built as `index`; it must be the bare index (`buildGlossIndex(tables)`, no doc lines).
 */
export function spellDocMisses(tables: ClassifyTables, dir: string = GRAMMAR_DIR, index: GlossIndex = buildGlossIndex(tables)): SpellMiss[] {
  const out: SpellMiss[] = [];
  for (const [ageben, source] of docLines(dir)) {
    let gloss: string;
    try {
      gloss = morphGlossLine(ageben, tables);
    } catch (error) {
      if (isParseRejection(error)) continue;
      throw error;
    }
    try {
      glossToAgeben(gloss, tables, index);
    } catch (error) {
      // A gloss no Ageben form spells, or a spelling the parser rejects, is a miss to report; anything else is a bug.
      if (!(error instanceof GlossSpellError) && !isParseRejection(error)) throw error;
      const leaf = error.message.match(/^no Ageben form glosses as (.*)$/)?.[1] ?? "";
      out.push({ source, ageben, gloss, leaf, family: glossFamily(leaf) });
    }
  }
  return out;
}
