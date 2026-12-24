#!/usr/bin/env node
/** The `argument` command: where the two people of an exchange agree and differ (docs/meta/argument-map.md#command). */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { readExchange, type Exchange } from "../src/argument/exchange.js";
import { formatLists } from "../src/argument/format.js";
import { listsOf } from "../src/argument/lists.js";
import { defineCli } from "../src/define-cli.mjs";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.js";

/** A report longer than this many lines goes to a log file. */
const LONG_LINES = 80;

const cli = defineCli({
  summary: `Prints where the two people of an exchange agree and differ (docs/meta/argument-map.md#lists): each list with both
people's words and how each knows it. FILE holds the two names on lines of their own (\`A:\`), then the turns (\`A: …\`),
each with a line \`> TURN WORDS\` before it when it replies to a part. Past ${LONG_LINES} lines the report goes to
tmp/logs/argument-last.txt.`,
  args: [{ name: "file", path: true, help: "the exchange's file" }],
  exits: { 0: "printed", 1: "the file is no exchange, or a turn does not parse (the rest is still compared)" },
});

function main(argv: string[]): void {
  const { args } = cli.parse(argv);
  let exchange: Exchange;
  try {
    exchange = readExchange(readFileSync(args.file, "utf8"));
  } catch (error) {
    console.error(`${args.file}: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
  const lists = listsOf(exchange, loadDefaultTables());
  const out = formatLists(exchange, lists);
  if (out.length <= LONG_LINES) console.log(out.map(clip).join("\n"));
  else {
    const path = tmpPath("logs", "argument-last.txt");
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${out.join("\n")}\n`);
    console.log(`${lists.lines.length} lines on the lists; full report in ${tmpRel("logs", "argument-last.txt")}`);
  }
  if (lists.notRead.length) process.exitCode = 1;
}

main(process.argv.slice(2));
