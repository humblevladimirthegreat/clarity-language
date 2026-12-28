// `outline`: what a long file holds, so that a reader opens only the lines it needs, and the size of a cluster of files
// (`--cluster`, lib/cluster-size.ts). A project may have an outline of its own that knows more of its files.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { clusterMain } from "./lib/cluster-size.ts";
import { tokensOf } from "./lib/token-estimate.ts";
import { defineCli } from "./lib/define-cli.mjs";
import { outline } from "./lib/markdown-outline.ts";

export const cli = defineCli({
  summary: "Prints each file's lines, its tokens and, for a Markdown file, its headings with their line ranges; with --cluster, the size of the files together.",
  flags: { cluster: { type: "boolean", help: "size the files, or line ranges of them (PATH:START-END), as one cluster of a story's work" } },
  args: [{ name: "FILE", help: "the files", variadic: true }],
  exits: { 0: "printed" },
});

/** What `file` holds, `text` its content: its size, then its headings when it is Markdown. */
export function outlineLines(file: string, text: string): string[] {
  const head = `${file}: ${text.split("\n").length} lines, ~${tokensOf(text)} tokens`;
  if (!file.endsWith(".md")) return [head];
  return [head, ...outline(text, 4).map((s) => `  ${s.start}-${s.end}  ~${s.tokens}t  ${"#".repeat(s.level)} ${s.title}`)];
}

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const files = args.FILE;
  if (flags.cluster) return clusterMain(files, tokensOf);
  for (const file of files) for (const line of outlineLines(file, readFileSync(file, "utf8"))) console.log(line);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
