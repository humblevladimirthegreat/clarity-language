// The meta reads view of runner/src/token-report.mjs: which meta pages (AGENTS.md, the notes' folder, .runner/rules/, .claude/agents/) each
// agent type read with the Read tool or printed through Bash, what those reads carried, and their share of the
// type's weighted cost. `metaReads` collects the rows and `metaReadLines` prints them.
import fs from "node:fs";
import path from "node:path";

import { pageFile } from "../procedure.ts";
import { RUNNER_DIR } from "./checkout-root.ts";
import { bashSimpleCommands, repoPath, sedPrintPaths } from "./ledger-probe.ts";
import { k, pct } from "./token-report-sections.ts";
import type { Analysis, ToolCallRow } from "./token-report-parse.ts";
import { PROJECT } from "./this-project.ts";

/** What the collector and the lines read beside the transcripts. */
export type MetaReadOptions = {
  /** A transcript's agent type: a subagent's type, a main session's role. */
  typeOf: (a: Analysis) => string;
  /** The main checkout's root: paths are made repo-relative against it, and a page's line count is read under it. */
  mainRoot: string;
  /** Rows per type; default 10. */
  top?: number;
};

/** How much of a page one call read: all of it, some lines of it, the sections the resolver prints for tasks or ids, or its outline. */
export type MetaReadKind = "whole" | "range" | "sections" | "outline";

/** One meta page as one agent type read it: its calls, how many of each kind, and their result tokens and carry. */
export type MetaPageReads = { page: string; calls: number; whole: number; range: number; sections: number; outline: number; tok: number; carry: number };

/** One agent type: its transcripts, their weighted cost, the carry of its meta reads, that carry's share of the cost (0 to 1), and its pages by carry. */
export type MetaTypeReads = { type: string; transcripts: number; cost: number; metaCarry: number; share: number; pages: MetaPageReads[] };

// ── Collecting ──

/** Whether a repo-relative path is a meta page: `AGENTS.md`, or a path under the notes' folder, `runner/docs/`, `.runner/rules/` or `.claude/agents/`. */
export const isMetaPage = (rel: string): boolean => rel === "AGENTS.md" || rel.startsWith(`${PROJECT.folders.notes}/`) || rel.startsWith(`${RUNNER_DIR}/docs/`) || rel.startsWith(".runner/rules/") || rel.startsWith(".claude/agents/");

/**
 * One call of the resolver (runner/src/procedure.ts) as written: a page alone, which prints its task table; a page
 * and tasks, with `noCore` when `--no-core` left the page's core out; or sections by id, each with its page. A page
 * is the argument as written, a bare name or a path.
 */
export type ProcedureCall = { kind: "table"; page: string } | { kind: "tasks"; page: string; tasks: string[]; noCore: boolean } | { kind: "ids"; ids: { page: string; id: string }[] };

/**
 * The resolver call a simple command makes (`npm run [-s] procedure -- …`), or null: for another command, and for
 * a call that names no page (`--edits`, `--runs`, `--help`) or that the resolver refuses as written (another flag, or
 * `--no-core` without PAGE TASK…). A redirect is not among the words (`bashSimpleCommands` drops it).
 */
export function procedureCall(words: string[]): ProcedureCall | null {
  const [head, ...args] = words;
  if (head !== "npm" || args[0] !== "run" || args.filter((a) => !a.startsWith("-"))[1] !== "procedure" || !args.includes("--")) return null;
  const after = args.slice(args.indexOf("--") + 1);
  const noCore = after.includes("--no-core");
  const named = after.filter((a) => a !== "--no-core");
  const [first, ...rest] = named;
  if (first === undefined || named.some((a) => a.startsWith("-"))) return null;
  if (!first.includes("#")) {
    if (rest.length === 0) return noCore ? null : { kind: "table", page: first };
    return { kind: "tasks", page: first, tasks: rest, noCore };
  }
  if (noCore) return null;
  const ids = named.map((word) => ({ page: word.slice(0, word.indexOf("#")), id: word.slice(word.indexOf("#") + 1) }));
  return ids.some(({ page, id }) => page === "" || id === "") ? null : { kind: "ids", ids };
}

/**
 * The files a Bash command prints, as written, each with the kind of its print; a redirect's target is not one.
 * A resolver call prints the page it names, found under `root`: its outline for a page alone, sections for tasks
 * or ids.
 */
export function bashPrints(command: string, root: string): { file: string; kind: MetaReadKind }[] {
  const out: { file: string; kind: MetaReadKind }[] = [];
  for (const words of bashSimpleCommands(command)) {
    const [head, ...args] = words;
    const operands = args.filter((a) => !a.startsWith("-"));
    const add = (files: string[], kind: MetaReadKind) => out.push(...files.filter(Boolean).map((file) => ({ file, kind })));
    if (head === "cat") add(operands, "whole");
    else if (head === "head" || head === "tail") add(operands, "range");
    else if (head === "sed") add(sedPrintPaths(words), "range");
    else if (head === "git" && args[0] === "show") add(operands.slice(1).filter((a) => a.includes(":")).map((a) => a.slice(a.indexOf(":") + 1)), "whole");
    else if (head === "npm" && args[0] === "run" && operands[1] === "outline" && args.includes("--")) add(args.slice(args.indexOf("--") + 1).filter((a) => !a.startsWith("-")), "outline");
    else {
      const call = procedureCall(words);
      if (call?.kind === "ids") add([...new Set(call.ids.map(({ page }) => pageFile(root, page)))], "sections");
      else if (call) add([pageFile(root, call.page)], call.kind === "table" ? "outline" : "sections");
    }
  }
  return out;
}

/** The rank of a kind when one call prints a page more than once: the fullest print names the call. */
const RANK: Record<MetaReadKind, number> = { outline: 0, sections: 1, range: 2, whole: 3 };

/** The meta pages one tool call read, each with its kind; empty for a call that read none. */
function callReads(call: ToolCallRow, mainRoot: string, lineCount: (page: string) => number): Map<string, MetaReadKind> {
  const reads = new Map<string, MetaReadKind>();
  if (call.name === "Read" && typeof call.input.file_path === "string") {
    const page = repoPath(call.input.file_path, mainRoot);
    if (!isMetaPage(page)) return reads;
    const { offset, limit } = call.input;
    const fromStart = offset == null || Number(offset) === 1;
    reads.set(page, fromStart && (limit == null || Number(limit) >= lineCount(page)) ? "whole" : "range");
  } else if (call.name === "Bash" && typeof call.input.command === "string") {
    for (const { file, kind } of bashPrints(call.input.command, mainRoot)) {
      const page = repoPath(file, mainRoot);
      if (!isMetaPage(page)) continue;
      const had = reads.get(page);
      if (had === undefined || RANK[kind] > RANK[had]) reads.set(page, kind);
    }
  }
  return reads;
}

/**
 * The meta pages each agent type read, largest meta carry first: a Read by its `file_path`, a Bash call by
 * each meta page it prints (`cat` and `git show REV:FILE` whole, `sed -n`, `head` and `tail` a range,
 * `npm run outline` and `npm run procedure -- PAGE` an outline, `npm run procedure` with tasks or ids the
 * page's sections; a `procedure` call with `--edits` or `--runs` names no page and is not counted). A Bash call that prints several meta pages counts once for each and splits
 * its result tokens and carry evenly among them; a call whose result was an error is not counted.
 */
export function metaReads(analyses: Analysis[], opts: MetaReadOptions): MetaTypeReads[] {
  const counts = new Map<string, number>();
  // A page's line count under the main checkout; a page that is not there has none, so no `limit` covers it.
  const lineCount = (page: string): number => {
    let n = counts.get(page);
    if (n === undefined) {
      const file = path.join(opts.mainRoot, page);
      const text = fs.existsSync(file) && fs.statSync(file).isFile() ? fs.readFileSync(file, "utf8") : null;
      n = text === null ? Infinity : text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
      counts.set(page, n);
    }
    return n;
  };
  const types = new Map<string, { transcripts: number; cost: number; pages: Map<string, MetaPageReads> }>();
  for (const a of analyses) {
    const type = opts.typeOf(a);
    let t = types.get(type);
    if (!t) types.set(type, (t = { transcripts: 0, cost: 0, pages: new Map() }));
    t.transcripts++;
    t.cost += a.cost;
    for (const call of a.toolCalls) {
      if (call.error) continue;
      const reads = callReads(call, opts.mainRoot, lineCount);
      for (const [page, kind] of reads) {
        let row = t.pages.get(page);
        if (!row) t.pages.set(page, (row = { page, calls: 0, whole: 0, range: 0, sections: 0, outline: 0, tok: 0, carry: 0 }));
        row.calls++;
        row[kind]++;
        row.tok += call.tok / reads.size;
        row.carry += call.carry / reads.size;
      }
    }
  }
  return [...types]
    .map(([type, t]) => {
      const pages = [...t.pages.values()].sort((a, b) => b.carry - a.carry || a.page.localeCompare(b.page));
      const metaCarry = pages.reduce((s, p) => s + p.carry, 0);
      return { type, transcripts: t.transcripts, cost: t.cost, metaCarry, share: t.cost > 0 ? metaCarry / t.cost : 0, pages };
    })
    .sort((a, b) => b.metaCarry - a.metaCarry || b.cost - a.cost || a.type.localeCompare(b.type));
}

// ── Printing ──

/** `x` as a share of `of`, and `0.0%` of nothing. */
const share = (x: number, of: number): string => (of > 0 ? pct(x, of) : "0.0%");

/**
 * The *Meta reads* section: the shares table (one row per agent type, largest meta carry first, then a
 * total), each reading type's pages by carry (the first `top`, then one line for the rest), the ten largest
 * pages over all types with the types that read each, and a closing line on what is counted.
 */
export function metaReadLines(analyses: Analysis[], opts: MetaReadOptions): string[] {
  const top = opts.top ?? 10;
  const types = metaReads(analyses, opts);
  const total = { transcripts: 0, cost: 0, metaCarry: 0 };
  for (const t of types) {
    total.transcripts += t.transcripts;
    total.cost += t.cost;
    total.metaCarry += t.metaCarry;
  }
  const typeWidth = Math.max(5, ...types.map((t) => t.type.length));
  const shareRow = (name: string, t: { transcripts: number; cost: number; metaCarry: number }) => `  ${name.padEnd(typeWidth)} ${String(t.transcripts).padStart(6)} ${k(t.cost).padStart(8)} ${k(t.metaCarry).padStart(7)} ${share(t.metaCarry, t.cost).padStart(7)}`;
  const out = ["\n## Meta reads by agent type: transcripts, weighted cost, meta carry, share of the cost"];
  for (const t of types) out.push(shareRow(t.type, t));
  out.push(shareRow("total", total));

  for (const t of types) {
    if (!t.pages.length) continue;
    const shown = t.pages.slice(0, top);
    const rest = t.pages.slice(top);
    const pageWidth = Math.max(...shown.map((p) => p.page.length));
    out.push(`  ${t.type}: page, calls, whole, range, sections, outline, result tokens, carry`);
    for (const p of shown) out.push(`    ${p.page.padEnd(pageWidth)} ${[p.calls, p.whole, p.range, p.sections, p.outline].map((n) => String(n).padStart(4)).join(" ")} ${k(p.tok).padStart(6)} ${k(p.carry).padStart(6)}`);
    if (rest.length) out.push(`    and ${rest.length} more ${rest.length === 1 ? "page" : "pages"}: carry ${k(rest.reduce((s, p) => s + p.carry, 0))}`);
  }

  const byPage = new Map<string, { page: string; calls: number; tok: number; carry: number; readers: { type: string; carry: number }[] }>();
  for (const t of types) for (const p of t.pages) {
    let row = byPage.get(p.page);
    if (!row) byPage.set(p.page, (row = { page: p.page, calls: 0, tok: 0, carry: 0, readers: [] }));
    row.calls += p.calls;
    row.tok += p.tok;
    row.carry += p.carry;
    row.readers.push({ type: t.type, carry: p.carry });
  }
  const largest = [...byPage.values()].sort((a, b) => b.carry - a.carry || a.page.localeCompare(b.page)).slice(0, 10);
  out.push("  largest meta pages over all types: carry, result tokens, calls, page, read by");
  for (const p of largest) {
    const readers = p.readers.sort((a, b) => b.carry - a.carry || a.type.localeCompare(b.type)).map((r) => r.type);
    out.push(`    ${k(p.carry).padStart(6)} ${k(p.tok).padStart(6)} ${String(p.calls).padStart(5)}  ${p.page}  ${readers.join(", ")}`);
  }
  if (!largest.length) out.push("    none");
  out.push("  counted: tool reads only (a Read, or a Bash cat, sed -n, head, tail, git show, outline or procedure with a page); AGENTS.md as every session loads it and an agent's own definition as its system prompt are not in it");
  return out;
}
