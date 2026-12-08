// The printed sections of scripts/token-report.mjs: each takes the analysed transcripts and the options it
// reads and returns its lines, which the script prints one per console.log, in the report's order.
import fs from "node:fs";
import path from "node:path";

import { clipTo } from "./build-output.ts";
import { agentType, SCRATCH } from "./token-report-parse.ts";
import type { Analysis, GapCall, HookFire, ToolCallRow, ToolInput } from "./token-report-parse.ts";

/** `x` as a share of `of`, to one decimal place. */
export const pct = (x: number, of: number): string => `${((100 * x) / of).toFixed(1)}%`;
/** A token count in thousands, such as `12k`. */
export const k = (x: number): string => `${Math.round(x / 1000)}k`;
/** The median of a list (the upper one of an even list), 0 for an empty list. */
export const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[s.length >> 1]! : 0;
};
/** The sum of `f` over a list. */
export const sum = <T>(xs: T[], f: (x: T) => number): number => xs.reduce((a, x) => a + f(x), 0);
/** The total weighted cost of the transcripts. */
export const totalCost = (all: Analysis[]): number => sum(all, (x) => x.cost);

// ── Spend and carry ──

/** The *Spend by component* section: each component's share, and the main sessions' and subagents' sizes. */
export function spendLines(all: Analysis[]): string[] {
  const total = totalCost(all);
  const mains = all.filter((x) => !x.sub);
  const subs = all.filter((x) => x.sub);
  const out = ["\n## Spend by component"];
  for (const key of ["cacheRead", "cacheWrite", "output", "input"] as const) out.push(`  ${key.padEnd(12)} ${pct(sum(all, (x) => x.comp[key]), total)}`);
  out.push(`  context beyond the first 80k of each call: ${pct(sum(all, (x) => x.comp.above80k), total)}`);
  for (const [name, group] of [["main sessions", mains], ["subagents", subs]] as const) {
    if (!group.length) continue;
    out.push(`  ${name}: start ~${k(median(group.map((x) => x.ctx0)))}, median peak ~${k(median(group.map((x) => x.ctxMax)))}, median ${median(group.map((x) => x.n))} calls, ${pct(sum(group, (x) => x.cost), total)} of spend`);
  }
  return out;
}

/** The *Carry cost by content kind* section: per group (main, subagent), the 12 kinds that carry the most. */
export function carryLines(all: Analysis[]): string[] {
  const mains = all.filter((x) => !x.sub);
  const subs = all.filter((x) => x.sub);
  const out = ["\n## Carry cost by content kind (share of that group's spend)"];
  for (const [name, group] of [["main", mains], ["subagent", subs]] as const) {
    if (!group.length) continue;
    const gcost = sum(group, (x) => x.cost);
    const byKind: Record<string, { tok: number; carry: number; n: number; early: number; big: number }> = {};
    for (const x of group) for (const it of x.items) {
      const b = (byKind[it.kind] ??= { tok: 0, carry: 0, n: 0, early: 0, big: 0 });
      b.tok += it.tok;
      b.carry += it.carry;
      b.n++;
      if (it.early) b.early += it.carry;
      if (it.tok > 2000) b.big += it.carry;
    }
    out.push(`  ${name}: kind, items, tokens, carry, from first quarter, from results over 2k`);
    for (const [kind, b] of Object.entries(byKind).sort((a, b) => b[1].carry - a[1].carry).slice(0, 12)) {
      out.push(`    ${kind.padEnd(28)} ${String(b.n).padStart(6)} ${k(b.tok).padStart(7)} ${pct(b.carry, gcost).padStart(7)} ${pct(b.early, b.carry || 1).padStart(7)} ${pct(b.big, b.carry || 1).padStart(7)}`);
    }
  }
  return out;
}

/** The 10 single items that carry the most, over all the transcripts. */
export function largestLines(all: Analysis[]): string[] {
  const total = totalCost(all);
  const largest = all
    .flatMap((x) => x.items.filter((it) => it.label).map((it) => ({ ...it, who: `${x.session.slice(0, 8)} ${x.sub ? "sub " : "main"}` })))
    .sort((a, b) => b.carry - a.carry)
    .slice(0, 10);
  const out = ["  largest single items: carry, tokens, transcript, what"];
  for (const it of largest) out.push(`    ${pct(it.carry, total).padStart(6)} ${k(it.tok).padStart(6)}  ${it.who}  ${it.kind}: ${it.label}`);
  return out;
}

// ── Flags, gaps and subagents ──

/** A transcript as the Flags and gap rows name it: `main <session>`, or `sub <id> <description>`. */
export const transcriptName = (x: Analysis): string => (x.sub ? `sub ${x.id.slice(0, 8)} ${clipTo(x.desc || x.type, 40)}` : `main ${x.session.slice(0, 8)}`);

/** The *Flags* section: one row per waste candidate (kind, transcript, call numbers, weighted tokens, what), in transcript and call order. */
export function flagLines(all: Analysis[]): string[] {
  const rows = all.flatMap((x) => x.flags.map((f) => ({ x, f })));
  const counts: Record<string, number> = {};
  for (const { f } of rows) counts[f.kind] = (counts[f.kind] ?? 0) + 1;
  const out = [`\n## Flags: kind, transcript, calls, weighted tokens, what (${rows.length} candidates${rows.length ? `: ${Object.entries(counts).map(([kind, c]) => `${kind} ${c}`).join(", ")}` : ""})`];
  for (const { x, f } of rows) out.push(`  ${f.kind.padEnd(14)} ${transcriptName(x)}  calls ${f.calls.join(", ")}  ${k(f.cost)}  ${f.note}`);
  if (!rows.length) out.push("  none");
  return out;
}

/** The `--gaps` section: every gap between consecutive API calls longer than `minutes`, with the calls around it and the background work still running. */
export function gapLines(all: Analysis[], minutes: number): string[] {
  const rows = all.flatMap((x) => x.gaps.filter((g) => g.ms > minutes * 60_000).map((g) => ({ x, g })));
  const out = [`\n## Gaps over ${minutes} min between calls (${rows.length}): length, from, transcript; the calls before and after`];
  const call = (c: GapCall | null) => (c ? `${c.n} ${c.kind}  ${c.label}` : "none");
  for (const { x, g } of rows) {
    out.push(`  ${(g.ms / 60_000).toFixed(1)} min  ${g.start.slice(0, 16).replace("T", " ")}  ${transcriptName(x)}${g.running.length ? `  background running: ${g.running.map((r) => `${r.name} ${r.n}`).join(", ")}` : ""}`);
    out.push(`    before: ${call(g.before)}`);
    out.push(`    after:  ${call(g.after)}`);
  }
  if (!rows.length) out.push("  none");
  return out;
}

/** The *Subagents* table, nested subagents under the one that started them; `mainOnly` notes an empty table under `--agent main`. */
export function subagentLines(all: Analysis[], opts: { mainOnly: boolean }): string[] {
  const subs = all.filter((x) => x.sub);
  const out = ["\n## Subagents: start, calls, peak context, weighted cost, description"];
  // Nested subagents print under the one that started them; a parent with children gets a subtotal.
  const subIds = new Set(subs.map((x) => x.id));
  const childrenOf = (id: string) => subs.filter((x) => x.parent === id).sort((a, b) => (a.start < b.start ? -1 : 1));
  const treeCost = (x: Analysis): number => x.cost + sum(childrenOf(x.id), treeCost);
  const printSub = (s: Analysis, indent: number) => {
    out.push(`  ${s.start.slice(0, 16).replace("T", " ")}  ${String(s.n).padStart(4)}  ${k(s.ctxMax).padStart(5)}  ${k(s.cost).padStart(6)}  ${"  ".repeat(indent)}${s.desc || s.type}`);
    const kids = childrenOf(s.id);
    for (const c of kids) printSub(c, indent + 1);
    if (kids.length) out.push(`  ${" ".repeat(30)}${k(treeCost(s)).padStart(6)}  ${"  ".repeat(indent)}└ with the ${kids.length} it started`);
  };
  for (const s of subs.filter((x) => !x.parent || !subIds.has(x.parent)).sort((a, b) => (a.start < b.start ? -1 : 1))) printSub(s, 0);
  if (subs.length) out.push(`  median peak ~${k(median(subs.map((x) => x.ctxMax)))}, median cost ~${k(median(subs.map((x) => x.cost)))}`);
  else if (opts.mainOnly) out.push("  none (--agent main selects main transcripts only)");
  return out;
}

// ── Recurring shapes ──

/** A scratch file name with its unit-specific stem replaced: b4b-sweep.ts → *-sweep.ts, build3.log → build#.log. */
function scratchShape(p: string): string {
  const base = p.replace(/^['"]|['"]$/g, "").replace(/^.*\//, "");
  const m = /^(.*?)(\.[^./]+)?$/.exec(base)!;
  const stem = m[1]!;
  const ext = m[2] ?? "";
  const i = stem.lastIndexOf("-");
  return `scratch/${i > 0 ? `*${stem.slice(i)}` : stem.replace(/\d+/g, "#")}${ext}`;
}
const isScratch = (p: string) => new RegExp(SCRATCH).test(p);

/** A command's simple commands as word lists, split at unquoted | || && ; (quotes removed from words). */
function commandWords(c: string): string[][] {
  const segs: string[][] = [[]];
  for (const m of c.matchAll(/'([^']*)'|"([^"]*)"|(&&|\|\||[|;])|([^\s'"|;&]+)/g)) {
    if (m[3]) segs.push([]);
    else segs[segs.length - 1]!.push((m[1] ?? m[2] ?? m[4])!);
  }
  return segs.filter((w) => w.length);
}

/** The pattern of a grep / rg command given as words: the first positional word, or the -e argument. */
function grepPattern(words: string[]): string | undefined {
  for (let i = 1; i < words.length; i++) {
    if (words[i] === "-e" || words[i] === "--regexp") return words[i + 1];
    if (!words[i]!.startsWith("-")) return words[i];
  }
  return undefined;
}

/** The shapes one tool call has: a scratch file written or run, a grep pattern. */
function shapesOf(name: string, input: ToolInput): { shape: string; sample: string }[] {
  const out: { shape: string; sample: string }[] = [];
  if (name === "Write" || name === "Edit" || name === "NotebookEdit") {
    const p = input.file_path ?? "";
    if (isScratch(p)) out.push({ shape: `write ${scratchShape(p)}`, sample: p });
  } else if (name === "Grep") {
    if (input.pattern) out.push({ shape: `grep ${input.pattern.slice(0, 60)}`, sample: input.pattern });
  } else if (name === "Bash") {
    const c = (input.command ?? "").replace(/^cd [^;&]+(;|&&)\s*/, "");
    for (const m of c.matchAll(/(?:cat >+|tee)\s+(\S+)/g)) if (isScratch(m[1]!)) out.push({ shape: `write ${scratchShape(m[1]!)}`, sample: m[1]! });
    for (const m of c.matchAll(/\b(?:node|tsx)\s+(\S+)/g)) if (isScratch(m[1]!)) out.push({ shape: `run ${scratchShape(m[1]!)}`, sample: m[1]! });
    for (const words of commandWords(c)) {
      if (!/^(grep|rg)$/.test(words[0]!)) continue;
      const pat = grepPattern(words);
      if (pat) out.push({ shape: `grep ${pat.slice(0, 60)}`, sample: pat });
    }
  }
  return out;
}

type ShapeCount = { agents: Set<string>; calls: number; sample: string };

/** Shapes found in at least `min` distinct subagents, most first, all of them. `only` limits them to shapes those transcripts used. */
function recurringShapes(subs: Analysis[], only: Analysis[] | undefined, min = 3): [string, ShapeCount][] {
  const byShape = new Map<string, ShapeCount>();
  for (const x of subs) {
    for (const call of x.toolCalls) {
      for (const { shape, sample } of shapesOf(call.name, call.input)) {
        const e = byShape.get(shape) ?? { agents: new Set<string>(), calls: 0, sample };
        e.agents.add(x.id);
        e.calls++;
        byShape.set(shape, e);
      }
    }
  }
  const mine = new Set<string>();
  if (only) for (const x of only) for (const call of x.toolCalls) for (const { shape } of shapesOf(call.name, call.input)) mine.add(shape);
  return [...byShape.entries()]
    .filter(([shape, e]) => e.agents.size >= min && (!only || mine.has(shape)))
    .sort((a, b) => b[1].agents.size - a[1].agents.size || b[1].calls - a[1].calls);
}

/**
 * The *Recurring shapes* section: scratch scripts and greps in 3 or more of the window's subagents; when
 * `narrowed` (an `--agent` or `--session` selection), only the shapes the selected subagents in `all` used. It keeps
 * the 15 most common; given a `cap`, it keeps that many and ends with how many it left out.
 */
export function shapeLines(inWindow: Analysis[], all: Analysis[], opts: { narrowed: boolean; cap?: number }): string[] {
  const windowSubs = inWindow.filter((x) => x.sub);
  const every = recurringShapes(windowSubs, opts.narrowed ? all.filter((x) => x.sub) : undefined);
  const recurring = every.slice(0, opts.cap ?? 15);
  const out = [`\n## Recurring shapes (in 3 or more of the window's ${windowSubs.length} subagents${opts.narrowed ? ", used by the selected ones" : ""}): subagents, calls, shape, sample`];
  for (const [shape, e] of recurring) out.push(`  ${String(e.agents.size).padStart(4)} ${String(e.calls).padStart(5)}  ${shape.padEnd(34)} ${e.sample.slice(0, 50)}`);
  if (opts.cap !== undefined && every.length > recurring.length) out.push(`  … ${every.length - recurring.length} more left out`);
  if (!recurring.length) out.push("  none");
  return out;
}

// ── Hook fires and skills ──

/** The *Hook fires* section over `fires` (counts per hook and kind, then the 20 agents with the most); [] when there are none. */
export function hookLines(fires: HookFire[], inWindow: Analysis[]): string[] {
  if (!fires.length) return [];
  const out: string[] = [];
  const tally = <T>(list: T[], key: (x: T) => string) => [...list.reduce((m, f) => m.set(key(f), (m.get(key(f)) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  out.push(`\n## Hook fires (${fires.length} in the selected sessions): fires, hook, kind`);
  for (const [key, n] of tally(fires, (f) => `${f.hook}\t${f.kind}`)) {
    const [hook, kind] = key.split("\t");
    out.push(`  ${String(n).padStart(5)}  ${hook!.padEnd(28)} ${kind}`);
  }
  const byAgent = new Map<string, { f: HookFire; list: HookFire[] }>();
  for (const f of fires) {
    const id = f.agent ?? `main ${f.session}`;
    if (!byAgent.has(id)) byAgent.set(id, { f, list: [] });
    byAgent.get(id)!.list.push(f);
  }
  const ranked = [...byAgent.entries()].sort((a, b) => b[1].list.length - a[1].list.length || (a[0] < b[0] ? -1 : 1));
  out.push(`\n  agents with the most fires (${Math.min(20, ranked.length)} of ${ranked.length}): fires, agent, hooks`);
  for (const [, { f, list }] of ranked.slice(0, 20)) {
    const known = inWindow.find((x) => (f.agent ? x.sub && x.id === f.agent : !x.sub && x.session === f.session));
    const name = f.agent ? `${f.agent.slice(0, 8)} ${known?.desc || agentType(f.agentType ?? "") || "?"}` : `main ${f.session.slice(0, 8)}`;
    const hooks = tally(list, (x) => x.hook).map(([h, n]) => `${h} ${n}`).join(", ");
    out.push(`  ${String(list.length).padStart(5)}  ${name.slice(0, 40).padEnd(40)} ${hooks}`);
  }
  return out;
}

/** The *Skills* section: the skills invoked, and the latest transcript's skill listing and what it carries. */
export function skillLines(all: Analysis[]): string[] {
  const total = totalCost(all);
  const out = ["\n## Skills"];
  const invoked: Record<string, number> = {};
  for (const x of all) for (const s of x.skills) invoked[s] = (invoked[s] ?? 0) + 1;
  out.push(`  invoked: ${Object.entries(invoked).map(([s, c]) => `${s} ${c}`).join(", ") || "none"}`);
  const listings = all.filter((x): x is Analysis & { listing: NonNullable<Analysis["listing"]> } => !!x.listing);
  if (listings.length) {
    const latest = [...listings].sort((a, b) => (a.start < b.start ? 1 : -1))[0]!;
    const synced = latest.listing.names.filter((n) => n.startsWith("anthropic-skills:"));
    out.push(`  listing in the latest transcript (${latest.session.slice(0, 8)}): ${latest.listing.names.length} skills, ${latest.listing.chars.toLocaleString("en")} characters, ${synced.length} synced (anthropic-skills:*)`);
    const listingCarry = sum(all, (x) => sum(x.items.filter((it) => it.kind === "skill listing"), (it) => it.carry));
    const syncedShare = sum(listings, (x) => x.listing.syncedChars) / (sum(listings, (x) => x.listing.chars) || 1);
    out.push(`  skill listing carry: ${pct(listingCarry, total)} of spend, about ${pct(listingCarry * syncedShare, total)} for the synced part (${pct(syncedShare, 1)} of its characters)`);
  }
  return out;
}

// ── Tool calls, cache writes, --show ──

/** Where `callLines` saves the full listing when it is over 200 rows, relative to the repo root. */
export const CALLS_FILE = "tmp/logs/token-report-calls.txt";

/**
 * The `--calls` section: each transcript's tool calls (only its `top` costliest with `top`). Over 200 rows it
 * writes the full listing to CALLS_FILE under `root` and returns each transcript's 10 costliest.
 */
export function callLines(all: Analysis[], opts: { top: number | undefined; root: string }): string[] {
  const rank = (c: ToolCallRow) => c.ownCost + c.carry;
  const costliest = (rows: ToolCallRow[], n: number) => [...rows].sort((a, b) => rank(b) - rank(a)).slice(0, n).sort((a, b) => a.n - b.n);
  const costOf = new Map(all.map((x) => [x, x.cost]));
  const owner = new Map(all.flatMap((x) => x.toolCalls.map((c) => [c, x] as const)));
  const x0 = (c: ToolCallRow) => costOf.get(owner.get(c)!)!;
  const rowLines = (rows: ToolCallRow[]) => {
    let prevMsg: string | undefined;
    return rows.map((c) => {
      // " only when the row above, as printed, came from the same API call.
      const cost = c.msgId === prevMsg ? '"' : k(c.msgCost);
      prevMsg = c.msgId;
      return `    ${String(c.n).padStart(3)} ${c.kind.padEnd(26)} ${k(c.tok).padStart(5)} ${k(c.ctx).padStart(5)} ${cost.padStart(5)} ${k(c.carry).padStart(5)} ${pct(c.carry, x0(c)).padStart(6)}  ${c.label}`;
    });
  };
  const heading = "\n## Tool calls: number, kind, result tokens, context at the call, cost of the API call, carry (weighted, share of that transcript's spend), label";
  const blocks = all.map((x) => {
    const head = `  ${x.session.slice(0, 8)} ${x.sub ? `sub ${x.id.slice(0, 8)} ${x.desc || x.type}` : "main"} (${x.toolCalls.length} tool calls, ${x.n} API calls)`;
    const rows = opts.top ? costliest(x.toolCalls, opts.top) : x.toolCalls;
    const left = x.toolCalls.length - rows.length;
    return { x, head, rows, tail: left ? [`    … ${left} rows left out (--top ${opts.top})`] : [] };
  });
  const full = [heading, ...blocks.flatMap((b) => [b.head, ...rowLines(b.rows), ...b.tail])];
  const rowCount = sum(blocks, (b) => b.rows.length);
  if (rowCount <= 200) return full;
  fs.mkdirSync(path.join(opts.root, "tmp", "logs"), { recursive: true });
  fs.writeFileSync(path.join(opts.root, CALLS_FILE), full.join("\n").replace(/^\n/, "") + "\n");
  const out = [`${heading} (${rowCount} rows: each transcript's 10 costliest here; the full listing is in ${CALLS_FILE})`];
  for (const b of blocks) {
    const rows = costliest(b.rows, 10);
    out.push([b.head, ...rowLines(rows), ...(b.x.toolCalls.length > rows.length ? [`    … ${b.x.toolCalls.length - rows.length} rows left out (see ${CALLS_FILE})`] : [])].join("\n"));
  }
  return out;
}

/** The *Cache writes and longest gap* section: one line per transcript that wrote the cache, mains first. */
export function cacheGapLines(all: Analysis[]): string[] {
  const mains = all.filter((x) => !x.sub);
  const subs = all.filter((x) => x.sub);
  const out = ["\n## Cache writes and longest gap between calls, per transcript (a gap over 5 min outlives a 5m cache entry)"];
  const tok = (x: number) => (x >= 1000 ? `${(x / 1000).toFixed(1)}k` : String(x));
  const gapText = (ms: number) => `${(ms / 60000).toFixed(1)} min${ms > 300_000 ? " (over 5 min)" : ""}`;
  for (const x of [...mains, ...subs.sort((a, b) => (a.start < b.start ? -1 : 1))]) {
    if (!x.w5m && !x.w1h) continue;
    out.push(`  ${x.session.slice(0, 8)} ${x.sub ? "sub " : "main"} ${x.start.slice(0, 16).replace("T", " ")}  w5m ${tok(x.w5m)} / w1h ${tok(x.w1h)}  longest gap ${gapText(x.gap)}${x.sub ? "  " + (x.desc || x.type) : ""}`);
  }
  return out;
}

/**
 * The `--show` section: tool calls `from` to `to` of the one transcript `who` names (a subagent id prefix, or
 * `main`), each with its cost, the text before it, its input and its result's size. `found` is false, with a
 * message line, when no transcript or more than one matches.
 */
export function showLines(all: Analysis[], show: { who: string; from: number; to: number }): { lines: string[]; found: boolean } {
  const { who, from, to } = show;
  const found = all.filter((x) => (who === "main" ? !x.sub : x.sub && x.id.startsWith(who)));
  if (found.length !== 1) {
    return { lines: [`--show ${who}: ${found.length ? `${found.length} transcripts match; give a longer id prefix` : "no transcript matches"}${who === "main" ? "" : " (with --session, among that session's subagents)"}.`], found: false };
  }
  const x = found[0]!;
  const trim = (str: unknown, n = 300) => {
    const one = String(str).replace(/\s+/g, " ").trim();
    return one.length > n ? `${one.slice(0, n)}… (${one.length} chars)` : one;
  };
  const out = [`## Tool calls ${from}-${to} of ${x.session.slice(0, 8)} ${x.sub ? `sub ${x.id.slice(0, 8)} ${x.desc || x.type}` : "main"} (${x.toolCalls.length} tool calls)`];
  const picked = x.toolCalls.filter((c) => c.n >= from && c.n <= to);
  if (!picked.length) out.push(`  no tool calls numbered ${from}-${to}`);
  for (const c of picked) {
    out.push(`\n  ${c.n} ${c.kind}  cost ${c.ownCost ? k(c.ownCost) : `" (API call shared with the call before; ${k(c.msgCost)})`}  context ${k(c.ctx)}  carry ${k(c.carry)}`);
    if (c.before.trim()) out.push(`    text: ${trim(c.before)}`);
    out.push(`    input: ${trim(c.name === "Bash" ? c.input.command ?? "" : JSON.stringify(c.input))}`);
    out.push(`    result: ${c.resultChars === undefined ? "none" : `${c.resultChars.toLocaleString("en")} chars, ~${k(c.tok)} tokens`}`);
  }
  return { lines: out, found: true };
}
