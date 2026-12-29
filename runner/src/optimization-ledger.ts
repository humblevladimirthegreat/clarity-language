#!/usr/bin/env tsx
/**
 * Reads the optimization ledger (`notes.ledger` in the settings), the record of applied optimizations and of the
 * opportunities retros have found (`optimizations.md#ledger`): lists what is open, checks the format, marks idle
 * entries dormant, sets a Status line, and triages a story's run against the entries' probes.
 *
 * The page has an `## Opportunities` and an `## Entries` section; each item is an H3 with one `- **Field:** value`
 * line per field, and an entry's `**Runs:**` field holds one sub-item per observed run. HTML
 * comments (the format templates) are skipped.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { CliRefusal, defineCli, type Parsed } from "./lib/define-cli.mjs";
import { REPO_ROOT } from "./lib/repo-paths.js";
import { clip } from "./lib/clip.ts";
import { mainCheckout } from "./lib/checkouts.ts";
import { git, type GitRun } from "./lib/git-run.ts";
import { matchProbe, parseProbe, storyEvidence, type Probe, type ProbeEvidence } from "./lib/ledger-probe.ts";
import { checkoutRoot, hookFireLogs, mainCheckoutRoot, resolveStory, storyAnalyses } from "./lib/token-report-story.ts";
import { PROJECT } from "./lib/this-project.ts";

/** The ledger page, absolute. */
export const LEDGER_PATH = join(REPO_ROOT, PROJECT.notes.ledger);

export const OPPORTUNITY_STATUSES = ["open", "queued", "dismissed", "done"] as const;
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];
export const ENTRY_STATUSES = ["trial", "kept", "deferred", "reverted", "regressed", "superseded", "dormant"] as const;
export const TIERS = ["unattended", "user-applied"] as const;
export type Tier = (typeof TIERS)[number];

/** Field names, in the order the page writes them. */
export const OPPORTUNITY_FIELDS = ["Cause", "Estimate", "Fix size", "Source", "Notified", "Status"] as const;
export const ENTRY_FIELDS = ["Tier", "Applied", "Cause", "Change", "Expected", "Watch", "Harm", "Probe", "Status", "Runs"] as const;
/** The entry fields a page may leave out. */
export const OPTIONAL_ENTRY_FIELDS = ["Probe"] as const;
/** Trailing `not exercised` runs that make a trial or deferred entry with a probe `dormant`. */
export const DORMANT_AFTER = 10;

/** An entry's status: the keyword, its text after the keyword, and the parts each kind carries. */
export type EntryStatus =
  | { kind: "trial" | "kept" | "regressed"; detail: string }
  | { kind: "deferred"; detail: string; trigger: string }
  | { kind: "reverted"; detail: string; commit: string; date: string; reason: string }
  | { kind: "superseded"; detail: string; by: string }
  | { kind: "dormant"; detail: string; was: EntryStatus; wasText: string };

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
  /** The Probe field as written (empty when missing), the probe, and the message when it is malformed. */
  probeText: string;
  probe: Probe | null;
  probeProblem: string | null;
  statusText: string;
  status: EntryStatus | null;
  /** The Status line's number, or the heading's when the field is missing. */
  statusLine: number;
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

/** Each expected field's text (empty when missing), noting missing (unless optional), empty and unknown fields. */
function fieldTexts(item: RawItem, names: readonly string[], problems: string[], mayBeEmpty: readonly string[] = [], optional: readonly string[] = []) {
  const out: Record<string, string> = {};
  for (const name of names) {
    const f = item.fields.get(name);
    if (!f && optional.includes(name)) out[name] = "";
    else if (!f) problems.push(`line ${item.line}: ${item.heading}: no **${name}:** field`);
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
    case "dormant": {
      const m = /^`?dormant`?\s*\(\s*was\s+(\S[\s\S]*?)\s*\)$/.exec(text.trim());
      if (!m) {
        problems.push(`${where}: dormant needs \`dormant (was <earlier status>)\``);
        return null;
      }
      const was = parseEntryStatus(m[1]!, where, problems);
      if (!was) return null;
      if (was.kind !== "trial" && was.kind !== "deferred") {
        problems.push(`${where}: a dormant entry was trial or deferred, not ${was.kind}`);
        return null;
      }
      return { kind: "dormant", detail, was, wasText: m[1]! };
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
  const source = ticked(f["Source"]!);
  if (f["Source"] && !source.length) problems.push(`${where("Source")}: **Source:** names no tips file in backticks`);
  let notified: Opportunity["notified"] = null;
  if (f["Notified"] && unticked(f["Notified"]) !== "none") {
    const m = new RegExp(`^(${DATE}),\\s*(\\S.*)$`).exec(unticked(f["Notified"]));
    if (m) notified = { date: m[1]!, total: m[2]! };
    else problems.push(`${where("Notified")}: **Notified:** is \`none\` or \`<YYYY-MM-DD>, <total>\``);
  }
  let status: OpportunityStatus | null = null;
  let story: string | null = null;
  if (f["Status"]) {
    const parsed = parseOpportunityStatus(f["Status"]);
    if ("problem" in parsed) problems.push(`${where("Status")}: ${parsed.problem}`);
    else ({ status, story } = parsed);
  }
  return {
    key: item.heading,
    line: item.line,
    cause: f["Cause"]!,
    estimate: f["Estimate"]!,
    fixSize: f["Fix size"]!,
    source,
    notifiedText: f["Notified"]!,
    notified,
    status,
    statusText: f["Status"]!,
    story,
    statusLine: item.fields.get("Status")?.line ?? item.line,
  };
}

function parseEntry(item: RawItem, problems: string[]): Entry {
  const head = ID_HEADING.exec(item.heading);
  if (!head) problems.push(`line ${item.line}: entry heading \`${item.heading}\` is not \`OPT-NNN <short title>\``);
  const f = fieldTexts(item, ENTRY_FIELDS, problems, ["Runs"], OPTIONAL_ENTRY_FIELDS);
  const where = (name: string) => `line ${item.fields.get(name)?.line ?? item.line}: ${item.heading}`;
  let tier: Tier | null = null;
  if (f["Tier"]) {
    if ((TIERS as readonly string[]).includes(unticked(f["Tier"]))) tier = unticked(f["Tier"]) as Tier;
    else problems.push(`${where("Tier")}: unknown tier \`${f["Tier"]}\` (known: ${TIERS.join(", ")})`);
  }
  let applied: Entry["applied"] = null;
  if (f["Applied"]) {
    const m = new RegExp(`^(${DATE}),\\s*(${COMMIT}),\\s*(\\S.*)$`).exec(unticked(f["Applied"]));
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
  const probe = f["Probe"] ? parseProbe(f["Probe"]) : null;
  return {
    id: head ? `OPT-${head[1]}` : item.heading.split(/\s+/)[0]!,
    title: head?.[2]!.trim() ?? "",
    line: item.line,
    tier,
    appliedText: f["Applied"]!,
    applied,
    cause: f["Cause"]!,
    changeText: f["Change"]!,
    change: ticked(f["Change"]!),
    expected: f["Expected"]!,
    watch: f["Watch"]!,
    harm: f["Harm"]!,
    probeText: f["Probe"]!,
    probe: typeof probe === "string" ? null : probe,
    probeProblem: typeof probe === "string" ? probe : null,
    statusText: f["Status"]!,
    status: parseEntryStatus(f["Status"]!, where("Status"), problems),
    statusLine: item.fields.get("Status")?.line ?? item.line,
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
export function gitHasCommit(sha: string, cwd = REPO_ROOT, run: GitRun = git): boolean {
  return run(cwd, "cat-file", "-e", `${sha}^{commit}`).ok;
}

/** Whether the checkout at `cwd` is a shallow clone, which lacks the older commits. */
export function gitIsShallow(cwd = REPO_ROOT, run: GitRun = git): boolean {
  const out = run(cwd, "rev-parse", "--is-shallow-repository");
  return out.ok && out.out === "true";
}

/**
 * Every problem `--check` reports: the format problems, then each malformed probe and each commit
 * git does not know. In a shallow clone (`shallow`) it looks up no commit.
 */
export function checkLedger(ledger: Ledger, commitExists: (sha: string) => boolean = (sha) => gitHasCommit(sha), shallow = false): string[] {
  const problems = [...ledger.problems];
  for (const e of ledger.entries) {
    if (e.probeProblem) problems.push(`line ${e.line}: ${e.id}: bad probe: ${e.probeProblem}`);
    if (shallow) continue;
    const commits: [string, string][] = [];
    if (e.applied) commits.push(["Applied", e.applied.commit]);
    if (e.status?.kind === "reverted" && e.status.commit) commits.push(["reverted", e.status.commit]);
    for (const [where, sha] of commits) {
      if (!commitExists(sha)) problems.push(`line ${e.line}: ${e.id}: ${where} commit ${sha} is not a commit git knows`);
    }
  }
  return problems;
}

/** An entry's status for a printed line, as the page writes it: `deferred: <trigger>`, `dormant (was deferred: <trigger>)`. */
function entryStatusLabel(status: EntryStatus): string {
  if (status.kind === "dormant") return `dormant (was ${status.wasText})`;
  return status.kind === "deferred" ? `deferred: ${status.trigger}` : status.kind;
}

/** One clipped line per open opportunity. */
export function opportunityLines(ledger: Ledger): string[] {
  return ledger.opportunities
    .filter((o) => o.status === "open")
    .map((o) => clip(`${o.key}: ${o.estimate}; fix size: ${o.fixSize}; notified: ${o.notifiedText || "none"}`));
}

/** One clipped line per entry in trial, deferred or regressed (never a dormant one), then per open opportunity. */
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
 * continuation lines it wraps onto). Takes an opportunity key only (`setLedgerStatus` takes an
 * entry id too). Throws on an unknown or repeated key, a missing Status field, or a status
 * `parseOpportunityStatus` refuses. Who may set what: `optimizations.md#ledger-opportunities`.
 */
export function setOpportunityStatus(key: string, status: string, page: string = LEDGER_PATH): void {
  writeFileSync(page, withOpportunityStatus(readFileSync(page, "utf8"), key, status, relative(REPO_ROOT, page) || page));
}

/**
 * The ledger page `text` with opportunity `key`'s **Status:** set to `status`, as `setOpportunityStatus` writes it;
 * `label` names the page in errors. Throws on what `setOpportunityStatus` refuses.
 */
export function withOpportunityStatus(text: string, key: string, status: string, label: string): string {
  const parsed = parseOpportunityStatus(status);
  if ("problem" in parsed) throw new Error(`${key}: ${parsed.problem}`);
  const matches = parseLedger(text).opportunities.filter((o) => o.key === key);
  if (!matches.length) throw new Error(`${label}: no opportunity ${key}`);
  if (matches.length > 1) throw new Error(`${label}: opportunity ${key} appears ${matches.length} times`);
  const lines = text.split("\n");
  if (!replaceStatusLine(lines, matches[0]!.statusLine - 1, status)) throw new Error(`${label}: opportunity ${key} has no **Status:** field`);
  return lines.join("\n");
}

/**
 * The ledger page `text` as story `story`, which names opportunity `key`, closes it on landing: set to `done` while its
 * status is `queued: <story>` (`text`). With any other status it stays as it is, since a story that built nothing for
 * its opportunity has set one that says so (`kept`, for the caller to print; null when it reads `done`). Throws as
 * `withOpportunityStatus` does.
 */
export function withOpportunityClosed(text: string, key: string, story: string, label: string): { text: string | null; kept: string | null } {
  const at = parseLedger(text).opportunities.find((o) => o.key === key);
  if (at?.status === "done") return { text: null, kept: null };
  if (at?.status && !(at.status === "queued" && at.story === story)) return { text: null, kept: `ledger opportunity ${key} stays \`${at.statusText}\`, since only \`queued: ${story}\` is set to done` };
  return { text: withOpportunityStatus(text, key, "done", label), kept: null };
}

/** The entry statuses `--set` takes: every one but `dormant`, which only `--dormant` sets. */
const SETTABLE_ENTRY_STATUSES = ENTRY_STATUSES.filter((s) => s !== "dormant");

/**
 * Sets one entry's **Status:** on the ledger page, rewriting only that line (and any continuation
 * lines it wraps onto). Takes an entry id (`OPT-NNN`) only. Throws, and leaves the page alone, on
 * an unknown or repeated id, a missing Status field, `dormant` (only `--dormant` sets it), or a
 * status `parseEntryStatus` refuses: `reverted` needs `<commit> <YYYY-MM-DD>: <reason>`, and
 * `superseded` needs `by OPT-NNN`, another entry on the page.
 */
export function setEntryStatus(id: string, status: string, page: string = LEDGER_PATH): void {
  const text = readFileSync(page, "utf8");
  const ledger = parseLedger(text);
  const matches = ledger.entries.filter((e) => e.id === id);
  const label = relative(REPO_ROOT, page) || page;
  if (!matches.length) throw new Error(`${label}: no entry ${id}`);
  if (matches.length > 1) throw new Error(`${label}: entry ${id} appears ${matches.length} times`);
  const { word } = splitStatus(status);
  if (word === "dormant") throw new Error(`${id}: only --dormant sets dormant`);
  if (!(SETTABLE_ENTRY_STATUSES as readonly string[]).includes(word)) {
    throw new Error(`${id}: unknown status \`${word || status}\` (known: ${SETTABLE_ENTRY_STATUSES.join(", ")})`);
  }
  const problems: string[] = [];
  const parsed = parseEntryStatus(status, id, problems);
  if (parsed?.kind === "superseded" && parsed.by && (parsed.by === id || !ledger.entries.some((e) => e.id === parsed.by))) {
    problems.push(`${id}: superseded by ${parsed.by}, which is not another entry`);
  }
  if (problems.length) throw new Error(problems.join("; "));
  const lines = text.split("\n");
  if (!replaceStatusLine(lines, matches[0]!.statusLine - 1, status)) throw new Error(`${label}: entry ${id} has no **Status:** field`);
  writeFileSync(page, lines.join("\n"));
}

/**
 * What `--set <key> <status>` runs: looks `key` up among the entry ids and the opportunity keys,
 * then sets an entry's status with `setEntryStatus` or an opportunity's with
 * `setOpportunityStatus`. Throws, and leaves the page alone, on a key found nowhere or more than once.
 */
export function setLedgerStatus(key: string, status: string, page: string = LEDGER_PATH): void {
  const ledger = parseLedger(readFileSync(page, "utf8"));
  const entries = ledger.entries.filter((e) => e.id === key).length;
  const opportunities = ledger.opportunities.filter((o) => o.key === key).length;
  const label = relative(REPO_ROOT, page) || page;
  if (!entries && !opportunities) throw new Error(`${label}: no entry or opportunity ${key}`);
  if (entries + opportunities > 1) throw new Error(`${label}: ${key} appears ${entries + opportunities} times`);
  if (entries) setEntryStatus(key, status, page);
  else setOpportunityStatus(key, status, page);
}

/**
 * Rewrites the **Status:** line at `at` (0-based), and any continuation lines it wraps onto, to
 * `status`. False when that line is no Status field.
 */
function replaceStatusLine(lines: string[], at: number, status: string): boolean {
  const head = /^(- \*\*Status:\*\*)/.exec(lines[at] ?? "");
  if (!head) return false;
  let end = at + 1;
  while (end < lines.length && CONTINUATION.test(lines[end]!) && !SUB_ITEM.test(lines[end]!)) end++;
  lines.splice(at, end - at, `${head[1]} ${status.trim()}`);
  return true;
}

const notExercised = (run: Run) => unticked(run.verdict).toLowerCase() === "not exercised";

/** One Status change `--dormant` makes: the entry, its status as written, and the new one. */
export interface DormantChange {
  id: string;
  from: string;
  to: string;
}

/**
 * The Status changes `--dormant` makes: a `trial` or `deferred` entry with a probe whose last
 * `DORMANT_AFTER` runs are all `not exercised` becomes `dormant (was <its status as written>)`,
 * and a `dormant` entry whose last run has any other verdict goes back to its earlier status.
 * An entry with no probe (or a malformed one) never becomes dormant: nothing could bring it back.
 */
export function dormantChanges(ledger: Ledger): DormantChange[] {
  const changes: DormantChange[] = [];
  for (const e of ledger.entries) {
    const status = e.status;
    if ((status?.kind === "trial" || status?.kind === "deferred") && e.probe) {
      const tail = e.runs.slice(-DORMANT_AFTER);
      if (tail.length === DORMANT_AFTER && tail.every(notExercised)) changes.push({ id: e.id, from: e.statusText, to: `dormant (was ${e.statusText})` });
    } else if (status?.kind === "dormant") {
      const last = e.runs.at(-1);
      if (last && !notExercised(last)) changes.push({ id: e.id, from: e.statusText, to: status.wasText });
    }
  }
  return changes;
}

/**
 * Makes `dormantChanges` on the ledger page, rewriting only those entries' **Status:** lines, and
 * returns them. Throws, and leaves the page alone, when the page has a format problem.
 */
export function setDormantStatuses(page: string = LEDGER_PATH): DormantChange[] {
  const text = readFileSync(page, "utf8");
  const ledger = parseLedger(text);
  const label = relative(REPO_ROOT, page) || page;
  if (ledger.problems.length) throw new Error(`${label}: ${ledger.problems.length} format problem(s); fix them first (--check)`);
  const changes = dormantChanges(ledger);
  if (!changes.length) return changes;
  const lineOf = new Map(ledger.entries.map((e) => [e.id, e.statusLine]));
  const lines = text.split("\n");
  for (const change of [...changes].sort((a, b) => lineOf.get(b.id)! - lineOf.get(a.id)!)) {
    if (!replaceStatusLine(lines, lineOf.get(change.id)! - 1, change.to)) throw new Error(`${label}: ${change.id} has no **Status:** field`);
  }
  writeFileSync(page, lines.join("\n"));
  return changes;
}

/** The statuses whose entries `--triage` runs. */
const TRIAGED = ["trial", "deferred", "regressed", "dormant"];
/** The matched evidence lines `--triage` prints per entry. */
const TRIAGE_EVIDENCE = 5;

/**
 * The `--triage` section: each trial, deferred, regressed or dormant entry the retro must judge
 * (its probe matched the story's evidence, or it has no probe) with its **Watch:** and **Harm:**
 * in full and the evidence matched (5 lines at most) or `no probe`, then a ready watch line per
 * entry its probe ruled out. A probe only rules an entry out; it judges nothing else. When sessions of `story` have no
 * transcript here, a line under the heading names them, since a probe could not see what they did; when `story` resolved
 * to no session at all, a line says every "not exercised" is unverified.
 */
export function triageLines(ledger: Ledger, evidence: ProbeEvidence, story: string): string[] {
  const judge: string[] = [];
  const ruledOut: string[] = [];
  for (const e of ledger.entries) {
    if (!e.status || !TRIAGED.includes(e.status.kind)) continue;
    const matched = e.probe ? matchProbe(e.probe, evidence) : [];
    if (e.probe && !matched.length) {
      ruledOut.push(`${e.id}: not exercised, probe matched nothing`);
      continue;
    }
    const shown = matched.slice(0, TRIAGE_EVIDENCE).map((line) => `  - ${line}`);
    if (matched.length > TRIAGE_EVIDENCE) shown.push(`  - … ${matched.length - TRIAGE_EVIDENCE} more left out`);
    const probe = e.probe
      ? [`- **Probe:** ${e.probeText}`, "- **Matched:**", ...shown]
      : [`- **Probe:** no probe${e.probeProblem ? ` (malformed: ${e.probeProblem})` : ""}`];
    judge.push(`### ${e.id} ${e.title}`, "", `- **Status:** ${entryStatusLabel(e.status)}`, `- **Watch:** ${e.watch}`, `- **Harm:** ${e.harm}`, ...probe, "");
  }
  const missing = evidence.missing ?? [];
  return [
    "## Ledger triage",
    "",
    ...(evidence.sessions === 0 ? [`${story} resolves to no session on this machine: every "not exercised" below is unverified`, ""] : []),
    ...(missing.length ? [`${missing.length} sessions of ${story} have no transcript on this machine (${missing.join(", ")}): a "not exercised" below may be wrong`, ""] : []),
    "Entries to judge (a probe matched, or no probe):",
    "",
    ...(judge.length ? judge : ["none", ""]),
    "Ruled out by their probes:",
    "",
    ...(ruledOut.length ? ruledOut : ["none"]),
  ];
}

/** The command line: the spec drives parsing, refusal and `--help`. */
export const cli = defineCli({
  summary:
    "Reads the optimization ledger (`notes.ledger` in the settings): give --open, --opportunities, --check or\n" +
    "--dormant (they combine, and --dormant runs first), or --set or --triage alone. Every line it prints,\n" +
    "a failure's too, goes to stdout; only a bad argument's goes to stderr.",
  flags: {
    open: { type: "boolean", help: "one line per entry in trial, deferred or regressed, and per open opportunity" },
    opportunities: { type: "boolean", help: "one line per open opportunity" },
    check: {
      type: "boolean",
      help:
        "the format: unique ids, every field, a known status, a well-formed probe, known commits (in a shallow clone,\n" +
        "a note line in place of the commit lookup)",
    },
    dormant: {
      type: "boolean",
      help:
        "sets `dormant` each trial or deferred entry with a probe and 10 trailing `not exercised` runs, and brings a\n" +
        "dormant one whose last run says otherwise back to its earlier status",
    },
    set: {
      type: "string",
      value: "KEY",
      more: () => true,
      help:
        "--set <entry id | opportunity key> <status>: rewrites that entry's or opportunity's Status line; the words\n" +
        "after the key are the status (an entry takes any entry status but `dormant`); stands alone",
    },
    triage: {
      type: "string",
      value: "STORY",
      help:
        "runs each trial, deferred, regressed or dormant entry's probe over that story's run: the entries to judge,\n" +
        "then a ready `not exercised` line per entry its probe ruled out; stands alone",
    },
    ledger: { type: "string", value: "FILE", path: true, help: "reads and writes FILE in place of the ledger page" },
  },
  exits: {
    0: "the lines printed, the Status set, or --check found no problem",
    1: [
      "--check found a problem (one line each)",
      "the ledger file is missing",
      "--set refused: no such entry or opportunity, an unknown status, or one the page lacks",
      "--triage refused: no such story",
      "--dormant refused: the page has a format problem",
    ],
    2: ["a bad argument", "no flag that reads the ledger, or --set or --triage beside another", "--set with no status"],
  },
});

/** What one command line asks for, as `run` takes it. */
export type LedgerLine = Parsed<typeof cli.spec>;

/**
 * The checks the spec cannot express: some flag that reads the ledger, `--set` and `--triage` each alone, and a
 * status after `--set`'s key. Throws each as a `CliRefusal`.
 */
export function checkLine(line: LedgerLine): LedgerLine {
  const { flags, given } = line;
  const modes = given.filter((g) => g.name !== "ledger").map((g) => `--${g.name}`);
  if (!modes.length) throw new CliRefusal("give --open, --opportunities, --check, --dormant, --set or --triage");
  const alone = modes.find((mode) => mode === "--set" || mode === "--triage");
  if (alone && modes.length > 1) throw new CliRefusal(`${alone} stands alone, not with ${modes.filter((m) => m !== alone).join(" ")}`);
  if (flags.set && flags.set.length < 2) throw new CliRefusal("--set wants a status after the key");
  return line;
}

export interface MainOptions {
  file?: string | undefined;
  print?: (line: string) => void;
  commitExists?: (sha: string) => boolean;
  /** Whether the checkout is a shallow clone, where `--check` looks up no commit; by default `gitIsShallow`. */
  isShallow?: () => boolean;
  /** Story `id`'s evidence for `--triage`; by default read from the main checkout's files. */
  storyEvidence?: (id: string) => ProbeEvidence;
}

/**
 * Story `id`'s evidence, read through `resolveStory` and its transcripts from the main checkout (a run worktree finds it)
 * and from the checkout it runs in (a run worktree's own state, before the fold carries it to main), with the run's
 * sessions that have no transcript here and how many it resolved to.
 */
function readStoryEvidence(id: string): ProbeEvidence {
  const mainRoot = mainCheckoutRoot();
  const checkout = checkoutRoot();
  const run = resolveStory(mainCheckout(mainRoot), id, undefined, checkout);
  return { ...storyEvidence(run, storyAnalyses(run), mainRoot, hookFireLogs(mainRoot, checkout)), missing: run.missing, sessions: run.sessions.length };
}

/**
 * The CLI on a command line already read (`checkLine`); returns its exit code. `--set`'s key goes to
 * `setLedgerStatus`, so `queued: <id>` and `reverted <commit> <date>: <reason>` need no quotes; `--ledger FILE`
 * wins over `options.file`.
 */
export function run(line: LedgerLine, options: MainOptions = {}): number {
  const print = options.print ?? ((text: string) => console.log(text));
  const { flags } = line;
  const file = flags.ledger ?? options.file ?? LEDGER_PATH;
  if (flags.set) {
    const [key, ...rest] = flags.set as [string, ...string[]];
    try {
      setLedgerStatus(key, rest.join(" "), file);
    } catch (error) { // fallback: user input that is reported: the error is printed and the command exits 1
      print((error as Error).message);
      return 1;
    }
    print(`${key}: ${rest.join(" ")}`);
    return 0;
  }
  if (flags.triage !== undefined) {
    const id = flags.triage;
    const label = relative(REPO_ROOT, file) || file;
    if (!existsSync(file)) {
      print(`${label}: missing`);
      return 1;
    }
    try {
      const evidence = (options.storyEvidence ?? readStoryEvidence)(id);
      triageLines(parseLedger(readFileSync(file, "utf8")), evidence, id).forEach((text) => print(text));
    } catch (error) { // fallback: user input that is reported: the error is printed and the command exits 1
      print((error as Error).message);
      return 1;
    }
    return 0;
  }
  const label = relative(REPO_ROOT, file) || file;
  if (!existsSync(file)) {
    print(`${label}: missing`);
    return 1;
  }
  if (flags.dormant) {
    try {
      for (const { id, from, to } of setDormantStatuses(file)) print(clip(`${id}: ${from} -> ${to}`));
    } catch (error) { // fallback: user input that is reported: the error is printed and the command exits 1
      print((error as Error).message);
      return 1;
    }
  }
  const ledger = parseLedger(readFileSync(file, "utf8"));
  let code = 0;
  if (flags.open) openLines(ledger).forEach((text) => print(text));
  if (flags.opportunities) opportunityLines(ledger).forEach((text) => print(text));
  if (flags.check) {
    const shallow = (options.isShallow ?? (() => gitIsShallow()))();
    if (shallow) print(`${label}: commits not checked: shallow clone`);
    const problems = checkLedger(ledger, options.commitExists, shallow);
    for (const problem of problems) print(clip(`${label}: ${problem}`));
    if (problems.length) code = 1;
    else print(`OK ${label}: ${ledger.entries.length} entries, ${ledger.opportunities.length} opportunities`);
  }
  return code;
}

/** The CLI on `argv`, for a caller in code: a bad argument throws a `CliRefusal`; returns the exit code. */
export function main(argv: string[], options: MainOptions = {}): number {
  return run(checkLine(cli.read(argv)), options);
}

function entry(): void {
  const line = cli.parse(process.argv.slice(2));
  try {
    checkLine(line);
  } catch (error) {
    if (error instanceof CliRefusal) cli.refuse(error.message);
    throw error;
  }
  process.exitCode = run(line);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) entry();
