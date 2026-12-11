#!/usr/bin/env node
/**
 * The `mind-map` CLI (`mind-map-view.md`): prints each passage's mind map as an indented outline, folded as the
 * collapsed view at a depth shows it. Reads files and loads the lexicon tables, so nothing the browser reaches may
 * import it.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/index.js";
import { parseWithTables } from "../parse/parse-core.js";
import { tmpPath, tmpRel } from "../tmp-paths.js";
import { cli, LONG_LINES } from "./cli-args.js";
import { mindMap, type Badge, type Bracket, type MapNode } from "./map.js";

export type PrintOptions = { depth?: number; all?: boolean };

/** The ids folded at `depth` (the rule `MindMap.vue` uses): at 2 each `foldedByDefault`; else each node at `depth` or below with nodes under it. */
export function foldedIds(root: MapNode, options: PrintOptions = {}): Set<string> {
  const folded = new Set<string>();
  if (options.all) return folded;
  const depth = options.depth ?? 2;
  for (const node of allNodes(root)) {
    if (depth === 2 ? node.foldedByDefault : node.depth >= depth && node.count > 0) folded.add(node.id);
  }
  return folded;
}

/** Every node, shared items on brackets included, depth first. */
function allNodes(node: MapNode): MapNode[] {
  return [node, ...node.children.flatMap(allNodes), ...node.brackets.flatMap((b) => b.shared.flatMap(allNodes))];
}

/** A badge in brackets, the frames nested in it bracketed inside: `[contrary to [plan]]`. */
function badgeText(badge: Badge): string {
  return `[${[badge.text, ...(badge.inner ?? []).map(badgeText)].join(" ")}]`;
}

/** ① for 1, ② for 2, up to ⑳. */
function circled(n: number): string {
  return n >= 1 && n <= 20 ? String.fromCodePoint(0x2460 + n - 1) : `(${n})`;
}

/** The tree as an outline, folded as the view at `options.depth` shows it (or nothing folded with `all`). */
export function printMap(root: MapNode, options: PrintOptions = {}): string[] {
  const folded = foldedIds(root, options);
  const byId = new Map(allNodes(root).map((n) => [n.id, n]));
  const lines: string[] = [];

  const nodeLine = (node: MapNode, indent: string): string => {
    const parts = [`${indent}${node.pairMarker ? `${circled(node.pairMarker)} ` : ""}${node.kind}`];
    if (node.role) parts.push(node.role);
    if (node.emoji) parts.push(node.emoji);
    if (node.label) parts.push(node.label);
    if (node.gloss && node.gloss !== node.label) parts.push(`(${node.gloss})`);
    for (const badge of node.badges) parts.push(badgeText(badge));
    for (const [a, b] of node.unordered) parts.push(`{order not settled: ${node.badges[a]?.text} / ${node.badges[b]?.text}}`);
    for (const link of node.crossLinks) {
      // The target is folded away when a node above it on its path is folded.
      const hidden = link.path.slice(0, -1).some((id) => folded.has(id));
      const where = link.path.slice(1, -1).map((id) => byId.get(id)?.label ?? id);
      parts.push(`-> ${link.kind} ${link.label}${hidden ? ` (also in: ${where.length ? where.join(" > ") : root.label})` : ""}`);
    }
    if (folded.has(node.id)) parts.push(`+${node.count}`);
    return parts.join(" ");
  };

  const bracketLine = (bracket: Bracket, node: MapNode, indent: string): string => {
    const members = node.children.slice(bracket.from, bracket.to + 1).map((c) => c.label);
    const badges = bracket.badges.map((b) => ` [${b}]`).join("");
    return `${indent}bracket ${bracket.join}${badges}: ${members.join(", ")}`;
  };

  // prefix (`shared `) goes before this node's own line only; its children indent with spaces alone
  const walk = (node: MapNode, indent: string, prefix = ""): void => {
    lines.push(nodeLine(node, `${indent}${prefix}`));
    if (folded.has(node.id)) return;
    const inner = `${indent}  `;
    node.children.forEach((child, i) => {
      for (const bracket of node.brackets) {
        if (bracket.from !== i) continue;
        lines.push(bracketLine(bracket, node, inner));
        for (const shared of bracket.shared) walk(shared, `${inner}  `, "shared ");
      }
      walk(child, inner);
    });
  };

  walk(root, "");
  return lines;
}

/** Passages from a file: blocks separated by `---` lines, blank blocks skipped. */
export function splitPassages(source: string): string[] {
  return source
    .split(/^---\s*$/m)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** One passage's map: parsed whole when it parses, else handed to `mindMap` unparsed so each failing sentence is a leaf. */
export function mapPassage(text: string, tables: ClassifyTables): MapNode {
  let parsed;
  try {
    parsed = parseWithTables(text, tables);
  } catch {
    parsed = undefined;
  }
  return mindMap(text, parsed, { tables });
}

function main(argv: string[]): void {
  const { flags, args } = cli.parse(argv);
  const options: PrintOptions = { depth: Number(flags.depth), all: flags.all };
  const texts = [...args.text, ...flags.file.flatMap((file) => splitPassages(readFileSync(file, "utf8")))];
  if (!texts.length) cli.refuse("give a passage, or --file PATH");

  const tables = loadDefaultTables();
  const blocks = texts.map((text) => {
    const map = mapPassage(text, tables);
    return { text, map, lines: printMap(map, options) };
  });
  const out = blocks.flatMap((b) => ["---", b.text, ...b.lines]);
  if (out.length <= LONG_LINES) {
    console.log(out.join("\n"));
    return;
  }
  const path = tmpPath("logs", "mind-map-last.txt");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${out.join("\n")}\n`);
  for (const b of blocks) console.log(`${b.map.count + 1} nodes, ${b.lines.length} lines: ${b.text.slice(0, 60)}`);
  console.log(`${blocks.length} passages, ${out.length} lines; outline in ${tmpRel("logs", "mind-map-last.txt")}`);
}

if (/^(mind-map\.mjs|cli\.bundle\.mjs)$/.test(basename(process.argv[1] ?? ""))) main(process.argv.slice(2));
