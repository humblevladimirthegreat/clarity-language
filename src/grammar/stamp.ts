// The section stamp (docs/meta/grammar-tables.md#stamps): one line in each generated row block, right after its first
// line, that holds a hash of the rule-bearing content of the block's rows (`rowsDump`) and a hash of its section's
// prose and agent summary as they stood at the last stamp. `grammar-rows --render` fails a block whose rows hash to
// something else (`staleStamps`, `stampReport`); `grammar-rows --confirm PAGE#ID` writes a new stamp (`stampBlocks`).
//
// On a page whose summaries are rendered (summary-text.ts) the summary is row content: `prose` leaves its line out, as
// it leaves out the blocks, and `rows` takes in the sentences the block's rows own.
//
// Stamp line, one of:
//   stamp: #ID | rows HASH | prose HASH | first stamp by WHO DATE
//   stamp: #ID | rows HASH | prose HASH | confirmed by WHO DATE, prose changed
//   stamp: #ID | rows HASH | prose HASH | confirmed by WHO DATE, prose unchanged
// ID is the block's anchor id, WHO `agent` or `user`, DATE `YYYY-MM-DD`. A block is known by its anchor id and its
// grammar file (the block's `rows: N (FILE)` line), so a stamp follows its block when the page moves it.
//
// Pure apart from the hash: scripts/grammar-rows.ts reads the pages, finds a stamp's block in git and writes.
import { createHash } from "node:crypto";

import { citesOf, witnessText } from "./expand.js";
import { BLOCK_END, BLOCK_START, blockSite, headingLines, stripBlocks, SUMMARY_LINE, type Block } from "./render.js";
import { stripBadges } from "./trait-badge.js";
import { stripFormTags } from "../forms/form-tag.js";
import type { Accept } from "./types.js";

/**
 * Keys whose values are only words about a row, at any depth, which the dump leaves out: cites and their quotes and
 * anchors, notes, decisions, advice, the registry's lines, a gap's reason, a translation table row's title. Every
 * other field changes what the engine accepts, rejects or reads, or is a witness.
 */
export const WORDS_ONLY: ReadonlySet<string> = new Set([
  "cite",
  "cites",
  "quote",
  "anchor",
  "anchors",
  "orderCite",
  "layerCite",
  "ownerCite",
  "caseCites",
  "carryCite",
  "remark",
  "note",
  "decision",
  "advice",
  "summary",
  "reader",
  "choose",
  "taughtAt",
  "memberEntries",
  "message",
  "messageAt",
  "classNote",
  "classAnchor",
  "why",
  "title",
  "noTeaching",
  "agentText",
  // Written from the page's sentence, which it quotes whole: the row check fails it when the prose changes.
  "truth",
  "noTruth",
]);

/** The block lines whose fact is only words (`note: …`), which a comparison leaves out (see {@link WORDS_ONLY}). */
const WORDS_ONLY_FACTS: ReadonlySet<string> = new Set(["note", "decision", "advice", "also cites", "exception to", "teach"]);

function canon(value: unknown, key?: string): unknown {
  // A teaching witness's mark says what the page shows, not what the engine accepts: the dump reads it as its text.
  if (key === "accept" && Array.isArray(value)) return value.map((w: Accept) => witnessText(w));
  if (Array.isArray(value)) return value.map((v) => canon(v));
  if (value === null || typeof value !== "object") return value;
  const out: Record<string, unknown> = {};
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record).sort()) if (!WORDS_ONLY.has(key) && record[key] !== undefined) out[key] = canon(record[key], key);
  return out;
}

/**
 * The canonical dump of a block's rows: each row, family and pair exception in file order, every field but the
 * {@link WORDS_ONLY} ones, keys sorted, as one JSON string. It reads the rows, never the rendered block, so a change to
 * the block's format changes no dump. On a page whose summaries are rendered, the sentences the rows own come after it.
 */
export function rowsDump(content: Block["content"]): string {
  const rows = JSON.stringify(canon({ rows: content.rows, families: content.families, pairs: content.pairs }));
  return content.texts?.length ? `${rows}\n${JSON.stringify(content.texts)}` : rows;
}

const hash = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 12);

/** The stamp hash of a block's rows: the first 12 hex digits of the SHA-256 of {@link rowsDump}. */
export const rowsHash = (content: Block["content"]): string => hash(rowsDump(content));

// ---------------------------------------------------------------- the stamp line

export type StampBy = "agent" | "user";
/** How a stamp was written: by `--render --write` for a block that had none, or by a confirm that did or did not find its section's prose changed. */
export type StampKind = "first" | "proseChanged" | "proseUnchanged";
export type Stamp = { id: string; rows: string; prose: string; kind: StampKind; by: StampBy; date: string };

const STAMP_RE = /^stamp: #(\S+) \| rows ([0-9a-f]+) \| prose ([0-9a-f]+) \| (?:first stamp by (agent|user) (\S+)|confirmed by (agent|user) (\S+), prose (changed|unchanged))$/;

export function stampLine(s: Stamp): string {
  const how = s.kind === "first" ? `first stamp by ${s.by} ${s.date}` : `confirmed by ${s.by} ${s.date}, prose ${s.kind === "proseChanged" ? "changed" : "unchanged"}`;
  return `stamp: #${s.id} | rows ${s.rows} | prose ${s.prose} | ${how}`;
}

/** A stamp line's fields, or undefined for a line that is no stamp line. */
export function parseStamp(line: string): Stamp | undefined {
  const m = STAMP_RE.exec(line);
  if (!m) return undefined;
  const [, id, rows, prose, firstBy, firstDate, by, date, changed] = m;
  if (firstBy) return { id: id!, rows: rows!, prose: prose!, kind: "first", by: firstBy as StampBy, date: firstDate! };
  return { id: id!, rows: rows!, prose: prose!, kind: changed === "changed" ? "proseChanged" : "proseUnchanged", by: by as StampBy, date: date! };
}

/** Who a stamp is written by: `agent` in a Claude Code session (`CLAUDECODE` set), `user` otherwise, as the backlog's `--by` decides it. */
export const stampWriter = (env: NodeJS.ProcessEnv): StampBy => (env["CLAUDECODE"] ? "agent" : "user");

// ---------------------------------------------------------------- the page

/** A block as it stands on a page: its lines, its file (from its `rows:` line) and its stamp line, if it has one. */
export type PageBlock = { lines: string[]; file: string; stampLine?: string; stamp?: Stamp };

const ROWS_LINE = /^rows: \d+ \((.+)\)$/;
const key = (id: string, file: string) => `${id}\0${file}`;
const blockKey = (b: Block) => key(blockSite(b.anchor).id, b.file);

/** The generated row blocks of a page's Markdown, in page order. */
export function pageBlocksOf(markdown: string): PageBlock[] {
  const out: PageBlock[] = [];
  let current: PageBlock | undefined;
  for (const line of markdown.split("\n")) {
    if (!current) {
      if (line === BLOCK_START) current = { lines: [line], file: "" };
      continue;
    }
    current.lines.push(line);
    const rows = ROWS_LINE.exec(line);
    if (rows && !current.file) current.file = rows[1]!;
    if (line.startsWith("stamp:") && current.stampLine === undefined) {
      current.stampLine = line;
      const stamp = parseStamp(line);
      if (stamp) current.stamp = stamp;
    }
    if (line === BLOCK_END) {
      out.push(current);
      current = undefined;
    }
  }
  return out;
}

/** A page's stamped blocks by block key (anchor id and file); the first wins where two share a key. */
function stampsByKey(markdown: string): Map<string, PageBlock> {
  const out = new Map<string, PageBlock>();
  for (const b of pageBlocksOf(markdown)) if (b.stamp && !out.has(key(b.stamp.id, b.file))) out.set(key(b.stamp.id, b.file), b);
  return out;
}

/** The lines of a page's stamp lines that do not parse, each a finding: a stamp is written only by the tool. */
export function badStampLines(markdown: string): string[] {
  return pageBlocksOf(markdown).flatMap((b) => (b.stampLine !== undefined && !b.stamp ? [b.stampLine] : []));
}

/** The lines of a heading's section (the heading to the next heading of any level), with every block and badge taken out. */
export function sectionLines(markdown: string, id: string): string[] | undefined {
  const clean = stripBadges(stripBlocks(markdown));
  const headingLine = headingLines(clean);
  const at = headingLine.get(id);
  if (at === undefined) return undefined;
  const lines = clean.split("\n");
  const next = [...new Set(headingLine.values())].filter((l) => l > at).sort((a, b) => a - b)[0] ?? lines.length;
  return lines.slice(at, next);
}

/** The hash of a section's prose and agent summary: its lines, blocks and badges out, each trimmed, blank ones dropped. `rendered`: the page's summaries are, so the summary line is out too. */
export function proseHash(markdown: string, id: string, rendered = false): string {
  // fallback: a block under no heading is reported as unplaced by the render; its section is empty
  const lines = (sectionLines(markdown, id) ?? []).filter((l) => !(rendered && SUMMARY_LINE.test(l)));
  return hash(lines.map((l) => stripFormTags(l).trim()).filter(Boolean).join("\n"));
}

/** The agent summary lines of the section that holds `id`. */
export function sectionSummary(markdown: string, id: string): string[] {
  // fallback: a block under no heading is reported as unplaced by the render; its section has no summary
  return (sectionLines(markdown, id) ?? []).filter((l) => SUMMARY_LINE.test(l));
}

/** Who writes a stamp, and on what date (`YYYY-MM-DD`). */
export type StampContext = { by: StampBy; date: string };

/**
 * Blocks with their stamp line in place, after their first line. A block the page already stamps keeps that line as
 * the page has it; a block with none gets a first stamp. A block `confirm` picks gets a confirm stamp: its rows'
 * hash, its section's prose hash now, and whether that differs from the prose hash of the stamp it replaces.
 */
export function stampBlocks(markdown: string, blocks: readonly Block[], ctx: StampContext, confirm: (b: Block) => boolean = () => false): Block[] {
  const have = stampsByKey(markdown);
  return blocks.map((b) => {
    const prior = have.get(blockKey(b));
    const { id } = blockSite(b.anchor);
    let line: string;
    if (prior?.stampLine && !confirm(b)) line = prior.stampLine;
    else {
      const prose = proseHash(markdown, id, b.content.texts !== undefined);
      const kind: StampKind = !prior?.stamp ? "first" : prior.stamp.prose === prose ? "proseUnchanged" : "proseChanged";
      line = stampLine({ id, rows: rowsHash(b.content), prose, kind, ...ctx });
    }
    return { ...b, lines: [b.lines[0]!, line, ...b.lines.slice(1)] };
  });
}

/** A block whose page stamp names other rows than the block's rows hash to now. */
export type StaleStamp = { block: Block; stamp: Stamp; stampLine: string; now: string };

/** The blocks of a page whose stamp no longer matches their rows; a block with no stamp is not one (`--render --write` gives it its first). */
export function staleStamps(markdown: string, blocks: readonly Block[]): StaleStamp[] {
  const have = stampsByKey(markdown);
  const out: StaleStamp[] = [];
  for (const block of blocks) {
    const prior = have.get(blockKey(block));
    const now = rowsHash(block.content);
    if (prior?.stamp && prior.stampLine && prior.stamp.rows !== now) out.push({ block, stamp: prior.stamp, stampLine: prior.stampLine, now });
  }
  return out;
}

/** The lines of the block in `markdown` that holds `stampLine`, or undefined when no block does. */
export function blockWithStamp(markdown: string, stampLine: string): string[] | undefined {
  return pageBlocksOf(markdown).find((b) => b.stampLine === stampLine)?.lines;
}

// ---------------------------------------------------------------- the comparison

/** Each row, family, pair and the forms of a block's lines, by its head (`row ID`), with its facts by name. */
function entities(lines: readonly string[]): Map<string, Map<string, string>> {
  const out = new Map<string, Map<string, string>>();
  let current: Map<string, string> | undefined;
  const add = (facts: Map<string, string>, name: string, value: string) => facts.set(name, facts.has(name) ? `${facts.get(name)}\n${value}` : value);
  for (const line of lines) {
    if (line === BLOCK_START || line === BLOCK_END || line.startsWith("stamp:") || ROWS_LINE.test(line)) continue;
    const fact = /^ {2}([a-z -]+): (.*)$/.exec(line);
    if (fact && current) {
      add(current, fact[1]!, fact[2]!);
      continue;
    }
    if (line.startsWith("form ")) {
      const forms = out.get("forms") ?? new Map<string, string>();
      out.set("forms", forms);
      add(forms, "form", line);
      current = undefined;
      continue;
    }
    const pair = /^(pair .*?): (.*)$/.exec(line);
    const head = pair ? pair[1]! : line.split(" | ")[0]!;
    current = new Map([["head", pair ? pair[2]! : line.slice(head.length)]]);
    out.set(head, current);
  }
  return out;
}

/** What differs between a block's lines at its stamp and now: each new, gone and changed row with the fields that differ. */
export function blockChanges(old: readonly string[], now: readonly string[]): { changed: string[]; lines: string[] } {
  const before = entities(old);
  const after = entities(now);
  const changed: string[] = [];
  const lines: string[] = [];
  for (const [head, facts] of after) {
    const prior = before.get(head);
    if (!prior) {
      changed.push(head);
      lines.push(`new ${head}`);
      continue;
    }
    const names = [...new Set([...facts.keys(), ...prior.keys()])].filter((n) => !WORDS_ONLY_FACTS.has(n) && facts.get(n) !== prior.get(n));
    if (names.length) {
      changed.push(head);
      lines.push(`changed ${head}: ${names.join(", ")}`);
    }
  }
  for (const head of before.keys()) if (!after.has(head)) lines.push(`gone ${head}`);
  return { changed, lines };
}

/** Whether two blocks' lines name their rows, families and pairs in different orders. */
const reordered = (old: readonly string[], now: readonly string[]): boolean => [...entities(old).keys()].join("\n") !== [...entities(now).keys()].join("\n");

/**
 * The comparison a failing block and a confirm print: the page and section, each row that changed with the fields that
 * differ (from `old`, the block's lines at its stamp, when git has them), the sentences those rows quote, and the
 * section's agent summary. With no `old`, every row counts as changed.
 */
export function stampReport(page: string, markdown: string, stale: Pick<StaleStamp, "block" | "stamp">, old: readonly string[] | undefined): string[] {
  const { block, stamp } = stale;
  const { id } = blockSite(block.anchor);
  const how = stamp.kind === "first" ? `first stamp by ${stamp.by} ${stamp.date}` : `confirmed by ${stamp.by} ${stamp.date}`;
  const out = [`${page}#${id} (${block.file}): the rows changed since the stamp (${how})`];
  const ids = new Set<string>();
  if (old) {
    const { changed, lines } = blockChanges(old, block.lines);
    out.push(...lines.map((l) => `  ${l}`));
    if (!lines.length) {
      out.push(
        reordered(old, block.lines)
          ? "  the same rows in another order: a fold or a move changed their place"
          : `  no field the block shows differs: a field it leaves out changed (a later witness, a same or differ pair${block.content.texts ? ", or a summary sentence a row owns" : ""})`,
      );
    }
    for (const head of changed) if (head.startsWith("row ")) ids.add(head.slice(4));
    if (!lines.length) for (const r of block.content.rows) ids.add(r.id);
  } else {
    out.push("  (git holds no page with this stamp, so every row is listed)");
    for (const r of block.content.rows) ids.add(r.id);
  }
  const quotes = block.content.rows
    .filter((r) => ids.has(r.id))
    .flatMap((r) => citesOf(r.cite).flatMap((c) => (c.quote && blockSite(c.anchor).page === page.split("/").pop() ? [`  ${r.id}: "${c.quote}" (#${blockSite(c.anchor).id})`] : [])));
  if (quotes.length) out.push(" sentences those rows quote:", ...quotes);
  const summary = sectionSummary(markdown, id);
  out.push(...(summary.length ? [" agent summary:", ...summary.map((l) => `  ${l}`)] : [" agent summary: none"]));
  return out;
}
