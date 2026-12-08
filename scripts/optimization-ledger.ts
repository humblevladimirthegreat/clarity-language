#!/usr/bin/env tsx
/**
 * Reads docs/meta/optimization-ledger.md, the record of applied optimizations and of the
 * opportunities retros have found (`optimization-ledger.md#ledger`).
 *
 *   npm run -s optimization-ledger -- --open           one line per entry in trial, deferred or regressed, and per open opportunity
 *   npm run -s optimization-ledger -- --opportunities  one line per open opportunity
 *   npm run -s optimization-ledger -- --check          the format: unique ids, every field, a known status, known commits
 *   npm run -s optimization-ledger -- --set <key> <status>  rewrites that opportunity's Status line
 *
 * `--check` prints one line per problem and exits 1 when there is any. The page has an
 * `## Opportunities` and an `## Entries` section; each item is an H3 with one `- **Field:** value`
 * line per field, and an entry's `**Runs:**` field holds one sub-item per observed run. HTML
 * comments (the format templates) are skipped.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { clip } from "./lib/build-output.ts";

/** The ledger page, absolute. */
export const LEDGER_PATH = join(REPO_ROOT, "docs", "meta", "optimization-ledger.md");

export const OPPORTUNITY_STATUSES = ["open", "queued", "dismissed", "done"] as const;
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];
export const ENTRY_STATUSES = ["trial", "kept", "deferred", "reverted", "regressed", "superseded"] as const;
export type EntryStatusKind = (typeof ENTRY_STATUSES)[number];
export const TIERS = ["unattended", "user-applied"] as const;
export type Tier = (typeof TIERS)[number];

/** Field names, in the order the page writes them. */
export const OPPORTUNITY_FIELDS = ["Cause", "Estimate", "Fix size", "Source", "Notified", "Status"] as const;
export const ENTRY_FIELDS = ["Tier", "Applied", "Cause", "Change", "Expected", "Watch", "Harm", "Status", "Runs"] as const;

/** An entry's status: the keyword, its text after the keyword, and the parts each kind carries. */
export type EntryStatus =
  | { kind: "trial" | "kept" | "regressed"; detail: string }
  | { kind: "deferred"; detail: string; trigger: string }
  | { kind: "reverted"; detail: string; commit: string; date: string; reason: string }
  | { kind: "superseded"; detail: string; by: string };

/** One observed run: `<plan> <date>: <verdict>, <evidence>`. */
export interface Run {
  plan: string;
  date: string;
  verdict: string;
  evidence: string;
  line: number;
}

export interface Opportunity {
  /** The H3's text: the cause key. */
  key: string;
  line: number;
  cause: string;
  estimate: string;
  fixSize: string;
  /** The tips files the Source field names in backticks. */
  source: string[];
  /** The Notified field as written; `none` before the first notice. */
  notifiedText: string;
  notified: { date: string; total: string } | null;
  /** The Status keyword; `null` when the field is missing or unknown. */
  status: OpportunityStatus | null;
  statusText: string;
  /** The story id of `queued: <story id>`; `null` for any other status, and for a bare `queued`. */
  story: string | null;
  /** The Status line's number, or the heading's when the field is missing. */
  statusLine: number;
}

export interface Entry {
  /** `OPT-NNN`. */
  id: string;
  title: string;
  line: number;
  tier: Tier | null;
  /** The Applied field as written, and its parts when it parses. */
  appliedText: string;
  applied: { date: string; commit: string; source: string } | null;
  cause: string;
  /** The Change field as written, and the files it names in backticks. */
  changeText: string;
  change: string[];
  expected: string;
  watch: string;
  harm: string;
  statusText: string;
  status: EntryStatus | null;
  runs: Run[];
}

export interface Ledger {
  entries: Entry[];
  opportunities: Opportunity[];
  /** Format problems found while parsing, each `line N: message`. */
  problems: string[];
}

const DATE = String.raw`\d{4}-\d{2}-\d{2}`;
const COMMIT = "[0-9a-f]{7,40}";
const ID_HEADING = /^OPT-(\d{3,})\s+(\S.*)$/;
const FIELD_LINE = /^- \*\*([^*]+?):\*\*\s*(.*)$/;
const SUB_ITEM = /^\s{2,}- (.*)$/;
const CONTINUATION = /^\s{2,}(\S.*)$/;

interface RawItem {
  heading: string;
  line: number;
  fields: Map<string, { text: string; line: number; items: { text: string; line: number }[] }>;
}

/** Blanks out HTML comments, keeping their newlines so line numbers hold. */
function stripComments(text: string): string {
  return text.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ""));
}

const unticked = (text: string) => text.replace(/`/g, "").trim();
const ticked = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);

/** Splits the page into its two sections' raw items, noting stray lines and unknown sections. */
function rawSections(text: string, problems: string[]): { opportunities: RawItem[]; entries: RawItem[] } {
  const sections = { opportunities: [] as RawItem[], entries: [] as RawItem[] };
  const seen = new Set<string>();
  let section: RawItem[] | null = null;
  let item: RawItem | null = null;
  let field: { items: { text: string; line: number }[]; text: string } | null = null;
  const lines = stripComments(text).split("\n");
  lines.forEach((raw, i) => {
    const line = i + 1;
    const h2 = /^## (.*)$/.exec(raw);
    if (h2) {
      const name = h2[1]!.trim();
      item = null;
      field = null;
      if (name === "Opportunities" || name === "Entries") {
        const key = name === "Opportunities" ? "opportunities" : "entries";
        if (seen.has(key)) problems.push(`line ${line}: a second ## ${name} section`);
        seen.add(key);
        section = sections[key];
      } else {
        problems.push(`line ${line}: unknown section ## ${name}`);
        section = null;
      }
      return;
    }
    const h3 = /^### (.*)$/.exec(raw);
    if (h3) {
      field = null;
      if (!section) {
        problems.push(`line ${line}: ### ${h3[1]} outside ## Opportunities and ## Entries`);
        item = null;
        return;
      }
      item = { heading: h3[1]!.trim(), line, fields: new Map() };
      section.push(item);
      return;
    }
    if (!raw.trim() || !section) return;
    if (!item) {
      problems.push(`line ${line}: text before the section's first item`);
      return;
    }
    const f = FIELD_LINE.exec(raw);
    if (f) {
      const name = f[1]!.trim();
      if (item.fields.has(name)) problems.push(`line ${line}: ${item.heading}: a second **${name}:** field`);
      const entry = { text: f[2]!.trim(), line, items: [] as { text: string; line: number }[] };
      item.fields.set(name, entry);
      field = entry;
      return;
    }
    const sub = SUB_ITEM.exec(raw);
    if (sub && field) {
      field.items.push({ text: sub[1]!.trim(), line });
      return;
    }
    const more = CONTINUATION.exec(raw);
    if (more && field && !field.items.length) {
      field.text = `${field.text} ${more[1]!.trim()}`.trim();
      return;
    }
    problems.push(`line ${line}: ${item.heading}: a line that is not a **Field:** item`);
  });
  if (!seen.has("opportunities")) problems.push("no ## Opportunities section");
  if (!seen.has("entries")) problems.push("no ## Entries section");
  return sections;
}

/** Each expected field's text (empty when missing), noting missing, empty and unknown fields. */
function fieldTexts(item: RawItem, names: readonly string[], problems: string[], mayBeEmpty: readonly string[] = []) {
  const out: Record<string, string> = {};
  for (const name of names) {
    const f = item.fields.get(name);
    if (!f) problems.push(`line ${item.line}: ${item.heading}: no **${name}:** field`);
    else if (!f.text && !f.items.length && !mayBeEmpty.includes(name)) problems.push(`line ${f.line}: ${item.heading}: **${name}:** is empty`);
    out[name] = f?.text ?? "";
  }
  for (const [name, f] of item.fields) {
    if (!names.includes(name)) problems.push(`line ${f.line}: ${item.heading}: unknown field **${name}:**`);
    else if (f.items.length && name !== "Runs") problems.push(`line ${f.items[0]!.line}: ${item.heading}: only **Runs:** takes sub-items`);
  }
  return out;
}

/** The status keyword and the text after it, with a leading `:`, `,`, `—` or `(` (and its `)`) dropped. */
function splitStatus(text: string): { word: string; detail: string } {
  const m = /^([a-z-]+)\s*(.*)$/.exec(unticked(text));
  if (!m) return { word: "", detail: "" };
  let detail = m[2]!.trim();
  if (detail.startsWith("(") && detail.endsWith(")")) detail = detail.slice(1, -1).trim();
  else detail = detail.replace(/^[:,—–]\s*/, "").trim();
  return { word: m[1]!, detail };
}

function parseEntryStatus(text: string, where: string, problems: string[]): EntryStatus | null {
  if (!text) return null;
  const { word, detail } = splitStatus(text);
  switch (word) {
    case "trial":
    case "kept":
    case "regressed":
      return { kind: word, detail };
    case "deferred":
      if (!detail) problems.push(`${where}: deferred needs its trigger`);
      return { kind: "deferred", detail, trigger: detail };
    case "reverted": {
      const m = new RegExp(`^(${COMMIT}),?\\s+(${DATE})\\s*[:,—–]\\s*(\\S.*)$`).exec(detail);
      if (!m) {
        problems.push(`${where}: reverted needs \`reverted <commit> <YYYY-MM-DD>: <reason>\``);
        return { kind: "reverted", detail, commit: "", date: "", reason: "" };
      }
      return { kind: "reverted", detail, commit: m[1]!, date: m[2]!, reason: m[3]! };
    }
    case "superseded": {
      const m = /^by\s+(OPT-\d{3,})$/.exec(detail);
      if (!m) problems.push(`${where}: superseded needs \`superseded by OPT-NNN\``);
      return { kind: "superseded", detail, by: m?.[1] ?? "" };
    }
    default:
      problems.push(`${where}: unknown status \`${word || text}\` (known: ${ENTRY_STATUSES.join(", ")})`);
      return null;
  }
}

const STORY_ID = /^[a-z0-9][a-z0-9._-]*$/;

/**
 * An opportunity's status: `open`, `queued`, `queued: <story id>`, `dismissed` or `done`
 * (`optimizations.md#ledger-opportunities`), or the problem with it.
 */
export function parseOpportunityStatus(text: string): { status: OpportunityStatus; story: string | null } | { problem: string } {
  const { word, detail } = splitStatus(text);
  if (!(OPPORTUNITY_STATUSES as readonly string[]).includes(word)) {
    return { problem: `unknown status \`${word || text}\` (known: ${OPPORTUNITY_STATUSES.join(", ")})` };
  }
  if (word !== "queued" || !detail) return { status: word as OpportunityStatus, story: null };
  if (!STORY_ID.test(detail)) return { problem: `queued names a story as \`queued: <story id>\`, not \`${detail}\`` };
  return { status: "queued", story: detail };
}

function parseOpportunity(item: RawItem, problems: string[]): Opportunity {
  const f = fieldTexts(item, OPPORTUNITY_FIELDS, problems);
  const where = (name: string) => `line ${item.fields.get(name)?.line ?? item.line}: ${item.heading}`;
  const source = ticked(f.Source!);
  if (f.Source && !source.length) problems.push(`${where("Source")}: **Source:** names no tips file in backticks`);
  let notified: Opportunity["notified"] = null;
  if (f.Notified && unticked(f.Notified) !== "none") {
    const m = new RegExp(`^(${DATE}),\\s*(\\S.*)$`).exec(unticked(f.Notified));
    if (m) notified = { date: m[1]!, total: m[2]! };
    else problems.push(`${where("Notified")}: **Notified:** is \`none\` or \`<YYYY-MM-DD>, <total>\``);
  }
  let status: OpportunityStatus | null = null;
  let story: string | null = null;
  if (f.Status) {
    const parsed = parseOpportunityStatus(f.Status);
    if ("problem" in parsed) problems.push(`${where("Status")}: ${parsed.problem}`);
    else ({ status, story } = parsed);
  }
  return {
    key: item.heading,
    line: item.line,
    cause: f.Cause!,
    estimate: f.Estimate!,
    fixSize: f["Fix size"]!,
    source,
    notifiedText: f.Notified!,
    notified,
    status,
    statusText: f.Status!,
    story,
    statusLine: item.fields.get("Status")?.line ?? item.line,
  };
}

function parseEntry(item: RawItem, problems: string[]): Entry {
  const head = ID_HEADING.exec(item.heading);
  if (!head) problems.push(`line ${item.line}: entry heading \`${item.heading}\` is not \`OPT-NNN <short title>\``);
  const f = fieldTexts(item, ENTRY_FIELDS, problems, ["Runs"]);
  const where = (name: string) => `line ${item.fields.get(name)?.line ?? item.line}: ${item.heading}`;
  let tier: Tier | null = null;
  if (f.Tier) {
    if ((TIERS as readonly string[]).includes(unticked(f.Tier))) tier = unticked(f.Tier) as Tier;
    else problems.push(`${where("Tier")}: unknown tier \`${f.Tier}\` (known: ${TIERS.join(", ")})`);
  }
  let applied: Entry["applied"] = null;
  if (f.Applied) {
    const m = new RegExp(`^(${DATE}),\\s*(${COMMIT}),\\s*(\\S.*)$`).exec(unticked(f.Applied));
    if (m) applied = { date: m[1]!, commit: m[2]!, source: m[3]! };
    else problems.push(`${where("Applied")}: **Applied:** is \`<YYYY-MM-DD>, <commit>, <source>\``);
  }
  const runsField = item.fields.get("Runs");
  if (runsField?.text && unticked(runsField.text) !== "none") {
    problems.push(`line ${runsField.line}: ${item.heading}: **Runs:** is \`none\` or empty, with one sub-item per run`);
  }
  const runs: Run[] = [];
  for (const sub of runsField?.items ?? []) {
    const m = new RegExp(`^(\\S+)\\s+(${DATE}):\\s*([^,]+?),\\s*(\\S.*)$`).exec(sub.text);
    if (m) runs.push({ plan: m[1]!, date: m[2]!, verdict: m[3]!, evidence: m[4]!, line: sub.line });
    else problems.push(`line ${sub.line}: ${item.heading}: a run is \`<plan> <YYYY-MM-DD>: <verdict>, <evidence>\``);
  }
  return {
    id: head ? `OPT-${head[1]}` : item.heading.split(/\s+/)[0]!,
    title: head?.[2]!.trim() ?? "",
    line: item.line,
    tier,
    appliedText: f.Applied!,
    applied,
    cause: f.Cause!,
    changeText: f.Change!,
    change: ticked(f.Change!),
    expected: f.Expected!,
    watch: f.Watch!,
    harm: f.Harm!,
    statusText: f.Status!,
    status: parseEntryStatus(f.Status!, where("Status"), problems),
    runs,
  };
}

/** Parses the ledger page: its entries and opportunities with every field, and the format problems found. */
export function parseLedger(text: string): Ledger {
  const problems: string[] = [];
  const raw = rawSections(text, problems);
  const opportunities = raw.opportunities.map((item) => parseOpportunity(item, problems));
  const entries = raw.entries.map((item) => parseEntry(item, problems));
  const dupes = (keys: { key: string; line: number }[], what: string) => {
    const first = new Map<string, number>();
    for (const { key, line } of keys) {
      if (first.has(key)) problems.push(`line ${line}: duplicate ${what} ${key} (first at line ${first.get(key)})`);
      else first.set(key, line);
    }
  };
  dupes(entries.map((e) => ({ key: e.id, line: e.line })), "id");
  dupes(opportunities.map((o) => ({ key: o.key, line: o.line })), "opportunity");
  const ids = new Set(entries.map((e) => e.id));
  for (const e of entries) {
    if (e.status?.kind === "superseded" && e.status.by && (!ids.has(e.status.by) || e.status.by === e.id)) {
      problems.push(`line ${e.line}: ${e.id}: superseded by ${e.status.by}, which is not another entry`);
    }
  }
  return { entries, opportunities, problems };
}

/** Whether git knows the commit, in the checkout at `cwd`. */
export function gitHasCommit(sha: string, cwd = REPO_ROOT): boolean {
  return spawnSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd, stdio: "ignore" }).status === 0;
}

/** Every problem `--check` reports: the format problems, then each commit git does not know. */
export function checkLedger(ledger: Ledger, commitExists: (sha: string) => boolean = (sha) => gitHasCommit(sha)): string[] {
  const problems = [...ledger.problems];
  for (const e of ledger.entries) {
    const commits: [string, string][] = [];
    if (e.applied) commits.push(["Applied", e.applied.commit]);
    if (e.status?.kind === "reverted" && e.status.commit) commits.push(["reverted", e.status.commit]);
    for (const [where, sha] of commits) {
      if (!commitExists(sha)) problems.push(`line ${e.line}: ${e.id}: ${where} commit ${sha} is not a commit git knows`);
    }
  }
  return problems;
}

function entryStatusLabel(status: EntryStatus): string {
  return status.kind === "deferred" ? `deferred (${status.trigger})` : status.kind;
}

/** One clipped line per open opportunity. */
export function opportunityLines(ledger: Ledger): string[] {
  return ledger.opportunities
    .filter((o) => o.status === "open")
    .map((o) => clip(`${o.key}: ${o.estimate}; fix size: ${o.fixSize}; notified: ${o.notifiedText || "none"}`));
}

/** One clipped line per entry in trial, deferred or regressed, then per open opportunity. */
export function openLines(ledger: Ledger): string[] {
  const entries = ledger.entries
    .filter((e) => e.status && ["trial", "deferred", "regressed"].includes(e.status.kind))
    .map((e) => clip(`${e.id} ${entryStatusLabel(e.status!)}: ${e.title}; watch: ${e.watch}`));
  const opportunities = ledger.opportunities
    .filter((o) => o.status === "open")
    .map((o) => clip(`opportunity ${o.key}: ${o.estimate}; fix size: ${o.fixSize}`));
  return [...entries, ...opportunities];
}

/**
 * Sets one opportunity's **Status:** on the ledger page, rewriting only that line (and any
 * continuation lines it wraps onto). Throws on an unknown or repeated key, a missing Status
 * field, or a status `parseOpportunityStatus` refuses. Who may set what: `optimizations.md#ledger-opportunities`.
 */
export function setOpportunityStatus(key: string, status: string, page: string = LEDGER_PATH): void {
  const parsed = parseOpportunityStatus(status);
  if ("problem" in parsed) throw new Error(`${key}: ${parsed.problem}`);
  const text = readFileSync(page, "utf8");
  const matches = parseLedger(text).opportunities.filter((o) => o.key === key);
  const label = relative(REPO_ROOT, page) || page;
  if (!matches.length) throw new Error(`${label}: no opportunity ${key}`);
  if (matches.length > 1) throw new Error(`${label}: opportunity ${key} appears ${matches.length} times`);
  const lines = text.split("\n");
  const at = matches[0]!.statusLine - 1;
  const head = /^(- \*\*Status:\*\*)/.exec(lines[at] ?? "");
  if (!head) throw new Error(`${label}: opportunity ${key} has no **Status:** field`);
  let end = at + 1;
  while (end < lines.length && CONTINUATION.test(lines[end]!) && !SUB_ITEM.test(lines[end]!)) end++;
  lines.splice(at, end - at, `${head[1]} ${status.trim()}`);
  writeFileSync(page, lines.join("\n"));
}

const USAGE = "usage: npm run -s optimization-ledger -- --open | --opportunities | --check | --set <key> <status>";

export interface MainOptions {
  file?: string | undefined;
  print?: (line: string) => void;
  commitExists?: (sha: string) => boolean;
}

/**
 * Runs the CLI: prints each flag's lines, and returns 1 when `--check` finds a problem, 2 on bad usage.
 * `--set <key> <status>` stands alone; the words after the key are the status, so `queued: <id>` needs no quotes.
 */
export function main(argv: string[], options: MainOptions = {}): number {
  const file = options.file ?? LEDGER_PATH;
  const print = options.print ?? ((line: string) => console.log(line));
  if (argv[0] === "--set") {
    const [, key, ...rest] = argv;
    if (!key || !rest.length) {
      print(USAGE);
      return 2;
    }
    try {
      setOpportunityStatus(key, rest.join(" "), file);
    } catch (error) {
      print((error as Error).message);
      return 1;
    }
    print(`${key}: ${rest.join(" ")}`);
    return 0;
  }
  const flags = new Set(argv);
  const known = ["--open", "--opportunities", "--check"];
  const unknown = argv.filter((a) => !known.includes(a));
  if (!argv.length || unknown.length) {
    if (unknown.length) print(`unknown argument: ${unknown.join(" ")}`);
    print(USAGE);
    return 2;
  }
  const label = relative(REPO_ROOT, file) || file;
  if (!existsSync(file)) {
    print(`${label}: missing`);
    return 1;
  }
  const ledger = parseLedger(readFileSync(file, "utf8"));
  let code = 0;
  if (flags.has("--open")) openLines(ledger).forEach((line) => print(line));
  if (flags.has("--opportunities")) opportunityLines(ledger).forEach((line) => print(line));
  if (flags.has("--check")) {
    const problems = checkLedger(ledger, options.commitExists);
    for (const problem of problems) print(clip(`${label}: ${problem}`));
    if (problems.length) code = 1;
    else print(`OK ${label}: ${ledger.entries.length} entries, ${ledger.opportunities.length} opportunities`);
  }
  return code;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
