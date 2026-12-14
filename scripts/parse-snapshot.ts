/**
 * Compare this checkout's parser with the parser at a git ref, over every Ageben sentence and
 * phrase span in this checkout's docs/grammar/, or over variants of each span. Both parsers read the same spans, so a
 * difference is a parser change, never a doc change.
 *
 * The ref's src/, data/, package.json and the sidebar order file are extracted to tmp/cache/parse-ref/<sha>/ and bundled once.
 *
 * Each difference is classed: a tree changed, an input now parses or now fails, a named rejection changed, or only a
 * raw parser message changed (those name token types, so they change with any token split). Raw message changes are
 * counted but never fail the run.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { buildSync } from "esbuild";

import { defineCli } from "../src/define-cli.mjs";
import { docSpans, spanVariants } from "../src/grammar-check/corpus.js";
import { parseWithTables } from "../src/parse/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { git, gitRaw, type GitRun } from "./lib/git-run.ts";
import { tmpPath } from "../src/tmp-paths.js";

type Parse = (text: string) => unknown;

const cli = defineCli({
  summary:
    "Compares this checkout's parser with the parser at a git ref, over every Ageben sentence and phrase span in this\n" +
    "checkout's grammar pages (or variants of each span). Each difference is classed: a tree changed, an input now parses\n" +
    "or now fails, a named rejection changed, or only a raw parser message changed (counted, never failing the run).\n" +
    "The ref's sources are extracted to tmp/cache/parse-ref/<sha>/ and bundled once.",
  flags: {
    ref: { type: "string", value: "REF", default: "main", help: "the git ref to compare with" },
    limit: {
      type: "string",
      value: "N",
      default: "40",
      check: (value) => /^\d+$/.test(value) || "a whole number",
      help: "list at most N differences (all are counted)",
    },
    "drop-one": {
      type: "boolean",
      help:
        "compare variants of each span with one word deleted instead of the spans: inputs beyond the docs, where a parser\n" +
        "change can alter a tree or a rejection that no doc sentence shows",
    },
    swap: { type: "boolean", help: "compare variants of each span with two neighboring words swapped (with --drop-one, both kinds)" },
    raw: { type: "boolean", help: "also list the raw parser message changes (they name token types, so they change with any token split)" },
  },
  exits: { 0: "no span parses differently, or only raw messages changed", 1: "a span parses differently (not only a raw message)" },
});
const { flags } = cli.parse(process.argv.slice(2));
const ref = flags.ref;
const limit = Number(flags.limit);
const dropOne = flags["drop-one"];
const swap = flags.swap;
const rawToo = flags.raw;

/** One git command in the repository: its stdout, or a throw with git's message. */
function gitOrThrow(run: GitRun, ...args: string[]): string {
  const r = run(REPO_ROOT, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")} failed: ${r.out}`);
  return r.out;
}

async function refParser(ref: string, run: GitRun = git, runRaw: GitRun = gitRaw): Promise<{ sha: string; parse: Parse }> {
  const sha = gitOrThrow(run, "rev-parse", "--short", ref);
  const dir = tmpPath("cache", "parse-ref", sha);
  const bundle = join(dir, "parse.bundle.mjs");
  if (!existsSync(bundle)) {
    mkdirSync(dir, { recursive: true });
    // src/repo-paths.ts imports the sidebar order from the docs, as in src/find/rev-parser.ts: its functions, and the
    // data they import (an older ref has no reading-order.json, so each path is taken only when the ref has it).
    const order = ["reading-order.ts", "reading-order.json"].map((file) => `docs/grammar/.vitepress/lib/${file}`);
    const wanted = ["src", "data", "package.json", ...order];
    const present = new Set(gitOrThrow(runRaw, "ls-tree", "--name-only", sha, "--", ...wanted).split("\n"));
    const paths = wanted.filter((path) => present.has(path));
    const tar = join(dirname(dir), `${sha}.tar`);
    gitOrThrow(runRaw, "archive", "-o", tar, sha, ...paths);
    execFileSync("tar", ["-x", "-C", dir, "-f", tar]);
    rmSync(tar);
    buildSync({
      entryPoints: [join(dir, "src", "parse", "index.ts")],
      bundle: true,
      platform: "node",
      format: "esm",
      packages: "external",
      outfile: bundle,
      logLevel: "warning",
    });
  }
  const mod = await import(pathToFileURL(bundle).href);
  const tables = mod.loadDefaultTables();
  return { sha, parse: (text) => mod.parseWithTables(text, tables) };
}

function outcome(parse: Parse, text: string): string {
  try {
    return JSON.stringify(parse(text));
  } catch (error) { // fallback: reported: a throw is the recorded outcome, so a changed one shows in the diff
    return `error: ${(error instanceof Error ? error.message : String(error)).split("\n")[0]}`;
  }
}

const base = await refParser(ref);
const tables = loadDefaultTables();
const current: Parse = (text) => parseWithTables(text, tables);

const variantKinds = [...(dropOne ? ["drop" as const] : []), ...(swap ? ["swap" as const] : [])];
const spans = variantKinds.length ? spanVariants(docSpans(), variantKinds) : docSpans();
/** A raw parser message (`Expecting …`) names token types, so it changes with any token split; a named rejection does not. */
const isRaw = (result: string) => result.startsWith("error:") && !/ — \S+\.md#/.test(result);
let changed = 0;
const counts = new Map<string, number>();
for (const { file, text } of spans) {
  const before = outcome(base.parse, text);
  const after = outcome(current, text);
  if (before === after) continue;
  changed += 1;
  const what =
    before.startsWith("error:") && !after.startsWith("error:") ? "now parses"
    : !before.startsWith("error:") && after.startsWith("error:") ? "now fails"
    : !before.startsWith("error:") ? "tree changed"
    : isRaw(before) && isRaw(after) ? "raw message changed"
    : "rejection changed";
  counts.set(what, (counts.get(what) ?? 0) + 1);
  if (changed > limit || (what === "raw message changed" && !rawToo)) continue;
  const detail = what === "now fails" ? ` (${after.slice(7)})` : what === "rejection changed" ? ` (${before.slice(7, 80)} → ${after.slice(7, 80)})` : "";
  console.log(`${file}: \`${text}\` — ${what}${detail}`);
}
console.log(`${spans.length} ${variantKinds.length ? `variants (${variantKinds.join(", ")})` : "doc spans"}: ${changed} parse differently from ${ref} (${base.sha})`);
for (const [what, n] of counts) console.log(`  ${n} ${what}${what === "raw message changed" && !rawToo ? " (listed with --raw)" : ""}`);
if (changed > (counts.get("raw message changed") ?? 0)) process.exit(1);
