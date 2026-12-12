#!/usr/bin/env node
/**
 * Pre-computed context for one checkpoint unit, so a checkpoint subagent reads one short file
 * instead of grepping the lexicon and earlier pages.
 *
 * Writes tmp/scratch/checkpoint-pack/<unit>.md (allowlist rows, baseline errors from tmp/state/verify-baseline.json,
 * settings already in use, and `core-vocabulary --for` output per page) and
 * tmp/scratch/checkpoint-pack/free-roots.tsv (published roots with an empty `core` cell). Rebuild it right
 * before each unit: every unit claims roots and settings.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineCli } from "../src/define-cli.mjs";
import { holdHeavyLock } from "./lib/heavy-lock.mjs";
import { tmpPath } from "../src/tmp-paths.ts";

const ROOT = join(import.meta.dirname, "..");
const OUT = tmpPath("scratch", "checkpoint-pack");

const cli = defineCli({
  summary: "Build the pre-computed context file for one checkpoint unit, so a checkpoint subagent reads one short file.",
  flags: {
    unit: { type: "string", value: "ID", help: "The unit's id, such as I6 (required); the pack is written to tmp/scratch/checkpoint-pack/<ID>.md." },
    band: { type: "string", value: "BAND", choices: ["Beginner", "Intermediate", "Advanced"], help: "The unit's band (required)." },
  },
  args: [{ name: "PAGE", help: "A grammar page's file name, such as in-clause-hooks.md.", variadic: true, check: (v) => v.endsWith(".md") || "a file name ending in .md" }],
  exits: {},
});
const { flags, args } = cli.parse(process.argv.slice(2));
const { unit, band } = flags;
const pages = args.PAGE;
if (!unit || !band) cli.refuse("--unit and --band are both required");
const bandLc = band.toLowerCase();

// Hold the heavy lock shared, so a pack never reads a baseline a running verify is writing.
await holdHeavyLock(ROOT, { shared: true });

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, j) => [h, r[j] ?? ""])));
}

mkdirSync(OUT, { recursive: true });

// Free roots.
const lexicon = parseCsv(readFileSync(join(ROOT, "data", "lexicon-published.csv"), "utf8"));
const free = lexicon.filter((r) => !r.core);
writeFileSync(
  join(OUT, "free-roots.tsv"),
  "# Published roots with an empty core cell (free for New words): concrete, root, kind, other English\n" +
    free.map((r) => [r.concrete, r.root, r.kind, [r.english_by_pos, r.english_aliases].filter(Boolean).join("; ")].join("\t")).join("\n") +
    "\n",
);

// Allowlist rows (each page's `checkpoint` front matter, printed by `npm run allowlist`) and settings in use.
const allowlist = execFileSync("npx", ["--no-install", "tsx", "scripts/allowlist.ts"], { cwd: ROOT, encoding: "utf8" }).split("\n");
const rowFor = (page) => allowlist.find((l) => l.includes(`| \`${page}\` |`));
const settings = new Set();
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (name.startsWith(".")) continue;
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".md")) {
      for (const m of readFileSync(p, "utf8").matchAll(/^\*\*Setting:\*\*\s*(.+)$/gm)) settings.add(m[1].trim().replace(/\.$/, ""));
    }
  }
}
walk(join(ROOT, "docs", "grammar"));

// Baseline errors.
const baselinePath = tmpPath("state", "verify-baseline.json");
const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, "utf8")).keys : [];

// Sidebar order, for the nearest earlier checkpoint of a page that has none yet.
// The sidebar data sits in reading-order.json.
const orderFile = join(ROOT, "docs", "grammar", ".vitepress", "lib", "reading-order.json");
const order = [...readFileSync(orderFile, "utf8").matchAll(/"?link"?: ['"]\/([a-z0-9-]+)['"]/g)].map((m) => `${m[1]}.md`);

function spacing(page) {
  try {
    return execFileSync("npx", ["--no-install", "tsx", "scripts/core-vocabulary.ts", "--for", `${page}:${bandLc}`, "--limit", "25"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    // fallback: optional data: a page with no checkpoint in this band; any other failure throws
    if (String(error?.stderr ?? "").includes("No stage checkpoint")) return undefined;
    throw error;
  }
}

const out = [`# Checkpoint pack: unit ${unit} (${band})`, "", "Built by `scripts/checkpoint-pack.mjs`. New words: grep `tmp/scratch/checkpoint-pack/free-roots.tsv`.", "", "## Allowlist rows (verbatim)", ""];
for (const page of pages) out.push(rowFor(page) ?? `(no allowlist row for ${page})`);
out.push("", "## Baseline errors on these pages (what this unit must clear)", "");
for (const page of pages) for (const k of baseline.filter((k) => k.includes(page))) out.push(`- ${k.replace(/^lint ageben \| /, "")}`);
out.push("", "## Settings already in use (pick a new one that is not a near-synonym)", "", [...settings].sort().join(" · "));
for (const page of pages) {
  out.push("", `## Vocabulary spacing for ${page}`, "", "```");
  let text = spacing(page);
  if (!text) {
    const before = order.slice(0, order.indexOf(page)).reverse();
    for (const prev of before) {
      text = spacing(prev);
      if (text) {
        out.push(`(${page} has no checkpoint yet; this is the nearest earlier ${bandLc} checkpoint, ${prev}. Its Review list is a close proxy; ignore its "May introduce" list.)`);
        break;
      }
    }
  }
  out.push((text ?? `(no earlier ${bandLc} checkpoint)`).trimEnd(), "```");
}
writeFileSync(join(OUT, `${unit}.md`), out.join("\n") + "\n");
console.log(`tmp/scratch/checkpoint-pack/${unit}.md (${out.length} lines); free-roots.tsv (${free.length} roots)`);
