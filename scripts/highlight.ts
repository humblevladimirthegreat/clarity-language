#!/usr/bin/env node
/**
 * Prints each passage's structure highlighting annotations (docs/meta/structure-highlighting.md#marks), one line per
 * annotation, for checking the marks by eye.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { assertNever } from "../src/assert.js";
import { defineCli } from "../src/define-cli.mjs";
import { highlight, type Annotation, type Stretch } from "../src/highlight/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.js";

/** Output longer than this many lines goes to a log file. */
const LONG_LINES = 80;

const cli = defineCli({
  summary: `Prints each passage's structure highlighting annotations (docs/meta/structure-highlighting.md#marks), one line
each: the mark, its word indices, the text it covers in quotes, and what it says. Past ${LONG_LINES} lines the list goes
to tmp/logs/highlight-last.txt, with a summary on stdout.`,
  args: [{ name: "text", variadic: true, help: "one Ageben passage each" }],
});

/** A stretch as its word indices and its text. */
function at(text: string, s: Stretch): string {
  return `${s.words[0]}-${s.words[1]} "${text.slice(s.range.start, s.range.end)}"`;
}

/** One annotation as one line. */
function annotationLine(text: string, a: Annotation): string {
  switch (a.mark) {
    case "fence":
      return `fence ${at(text, a)} ${a.list} series ${a.series} ${a.open ? "open" : "closed"} depth ${a.depth}`;
    case "clauseFence":
      return `clauses ${at(text, a)} series ${a.series} ${a.open ? "open" : "closed"} depth ${a.depth}; ${a.segments.map((s) => at(text, s)).join(" | ")}`;
    case "topic":
      return `topic ${at(text, a)} ${a.opening}; ${a.sentences.map((s) => at(text, s)).join(" | ")}`;
    case "pronoun":
      return `pronoun ${at(text, a)} ${a.sort} -> ${a.to.map((s) => at(text, s)).join(" | ")}`;
    default:
      return assertNever(a, "annotation mark");
  }
}

function main(argv: string[]): void {
  const { args } = cli.parse(argv);
  const tables = loadDefaultTables();
  const blocks = args.text.map((text) => {
    const annotations = highlight(text, tables);
    return { text, lines: annotations.length ? annotations.map((a) => annotationLine(text, a)) : ["(no annotations)"] };
  });
  const out = blocks.flatMap((b) => ["---", b.text, ...b.lines]);
  if (out.length <= LONG_LINES) {
    console.log(out.map(clip).join("\n"));
    return;
  }
  const path = tmpPath("logs", "highlight-last.txt");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${out.join("\n")}\n`);
  for (const b of blocks) console.log(clip(`${b.lines.length} annotations: ${b.text}`));
  console.log(`${blocks.length} passages, ${out.length} lines; full list in ${tmpRel("logs", "highlight-last.txt")}`);
}

main(process.argv.slice(2));
