// Reads Claude Code transcripts for scripts/token-report.mjs: lists them, classifies their tool calls and
// weighs each API call, so a report (or another script) can price and rank a session's spend.
import fs from "node:fs";
import path from "node:path";

import { BACKLOG_ROOT, PLANS_ROOT } from "./plan-paths.ts";

/** The token counts of one API call, as a transcript's `message.usage` records them. */
export type Usage = {
  input_tokens?: number;
  cache_creation?: { ephemeral_1h_input_tokens?: number; ephemeral_5m_input_tokens?: number };
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
  output_tokens?: number;
};

/** A tool call's input: the fields the report reads, and whatever else the tool took. */
export type ToolInput = {
  command?: string;
  file_path?: string;
  pattern?: string;
  skill?: string;
  description?: string;
  path?: string;
  [key: string]: unknown;
};

/** One transcript file: a main session (`sub` false) or one of its subagents, with its lines unparsed. */
export type Transcript = {
  session: string;
  sub: boolean;
  lines: string[];
  start: string;
  /** The subagent's id ("" for a main session). */
  id: string;
  /** The subagent's description ("" for a main session). */
  desc: string;
  /** The subagent's agent type, renamed by AGENT_RENAMES ("" for a main session). */
  type: string;
  /** The id of the subagent that started this one, or null. */
  parent: string | null;
  depth: number;
};

/** One carried item of a transcript's context: a tool input or result, a text, a reminder. */
export type Item = { kind: string; tok: number; at: number; label?: string; carry: number; early: boolean };

/** One tool call of a transcript, as the `--calls` and `--show` sections print it. */
export type ToolCallRow = {
  n: number;
  msgId: string;
  ownCost: number;
  msgCost: number;
  before: string;
  resultChars: number | undefined;
  kind: string;
  name: string;
  input: ToolInput;
  tok: number;
  ctx: number;
  carry: number;
  label: string;
};

/** A transcript's fix-loop counts: checks, failures, and what happened after a failure before the next edit. */
export type FixLoops = { checks: number; failed: number; rerunNoEdit: number; logPeeks: number; srcGreps: number; steps: Record<string, number> };

/** The skill listing a transcript carried. */
export type Listing = { names: string[]; chars: number; syncedChars: number };

/** One transcript analysed: its spend, its context sizes, its carried items and its tool calls. */
export type Analysis = Omit<Transcript, "lines"> & {
  toolCalls: ToolCallRow[];
  n: number;
  cost: number;
  comp: { input: number; cacheWrite: number; cacheRead: number; output: number; above80k: number };
  w5m: number;
  w1h: number;
  gap: number;
  items: Item[];
  loop: FixLoops;
  skills: string[];
  listing: Listing | undefined;
  ctx0: number;
  ctxMax: number;
};

/** One line of `tmp/state/hook-fires.jsonl`. */
export type HookFire = { t?: string; hook: string; kind: string; session: string; agent?: string; agentType?: string };

// ── Reading transcripts ──

/** Older agent types, read as their new names, so a report over old and new runs groups them together. */
const AGENT_RENAMES: Record<string, string> = {
  "phase-executor": "conductor",
  "proposal-worker": "worker",
  "proposal-planner": "planner",
  "plan-reviewer": "plan-checker",
  "run-reviewer": "retro",
};
/** An agent type under its current name. */
export const agentType = (type: string): string => AGENT_RENAMES[type] ?? type;

/** The first timestamp among a transcript's lines, or "" when none has one. */
export function firstTimestamp(lines: string[]): string {
  for (const l of lines) {
    try {
      const o = JSON.parse(l);
      if (o.timestamp) return o.timestamp;
    } catch {
      /* partial line */
    }
  }
  return "";
}

/**
 * The transcripts in `dir` whose first timestamp falls in the window (since inclusive, until exclusive; null for
 * no bound), each followed by its subagents; a session in `skip` is left out. Throws when `dir` does not exist.
 */
export function listTranscripts(dir: string, window: { since: Date | null; until: Date | null; skip: string[] }): Transcript[] {
  const out: Transcript[] = [];
  if (!fs.existsSync(dir)) throw new Error(`No transcripts at ${dir}`);
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".jsonl")) continue;
    const session = f.slice(0, -6);
    if (window.skip.includes(session)) continue;
    const file = path.join(dir, f);
    const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean);
    const start = firstTimestamp(lines);
    if (!start || (window.since && Date.parse(start) < window.since.getTime()) || (window.until && Date.parse(start) >= window.until.getTime())) continue;
    out.push({ session, sub: false, lines, start, id: "", desc: "", type: "", parent: null, depth: 0 });
    const subDir = path.join(dir, session, "subagents");
    if (!fs.existsSync(subDir)) continue;
    for (const g of fs.readdirSync(subDir)) {
      if (!g.endsWith(".jsonl")) continue;
      let meta: { description?: string; agentType?: string; parentAgentId?: string; spawnDepth?: number } = {};
      try {
        meta = JSON.parse(fs.readFileSync(path.join(subDir, g.replace(/\.jsonl$/, ".meta.json")), "utf8"));
      } catch {
        /* no meta */
      }
      const subLines = fs.readFileSync(path.join(subDir, g), "utf8").split("\n").filter(Boolean);
      out.push({ session, sub: true, id: g.replace(/^agent-|\.jsonl$/g, ""), lines: subLines, start: firstTimestamp(subLines), desc: meta.description ?? "", type: agentType(meta.agentType ?? ""), parent: meta.parentAgentId ?? null, depth: meta.spawnDepth ?? 1 });
    }
  }
  return out;
}

/** An API call's weighted tokens: input 1×, 1 h cache write 2×, 5 min cache write 1.25×, cache read 0.1×, output 5×. */
export const weight = (u: Usage = {}): number =>
  (u.input_tokens ?? 0) +
  (u.cache_creation?.ephemeral_1h_input_tokens ?? 0) * 2 +
  (u.cache_creation?.ephemeral_5m_input_tokens ?? 0) * 1.25 +
  (u.cache_read_input_tokens ?? 0) * 0.1 +
  (u.output_tokens ?? 0) * 5;
/** An API call's context size: cache read, cache write and input tokens. */
export const context = (u: Usage = {}): number => (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.input_tokens ?? 0);
/** The characters per token the token estimates use. */
export const CHARS_PER_TOKEN = 3.6;
/** The estimated tokens of repo text. */
export const repoTok = (s: string): number => Math.ceil(s.length / CHARS_PER_TOKEN);
/** The estimated tokens of prose (the same ratio as repo text). */
export const proseTok = repoTok;
/** A tool result's text: its string content, or its text blocks joined. */
export const resultText = (r: { content?: string | { text?: string }[] }): string => (typeof r.content === "string" ? r.content : (r.content ?? []).map((c) => c.text ?? "").join("\n"));

// ── Classifying ──

/** A Bash command that runs a check (build, verify, a lint, a test run). */
export const CHECK = /npm run( -s| --silent)? (build|verify|lint\S*|grammar-check)\b|npm (run )?test\b|scripts\/(build|test)\.mjs|tsx --test/;
/** A Bash command that edits a file. */
export const EDIT_BASH = /sed -i|python3 - <<|--write\b|cat > |tee /;
// This repo's own kinds: scratch files are `tmp/scratch/` or a session's scratchpad.
/** A scratch folder in a path, as RegExp source. */
export const SCRATCH = String.raw`(?:tmp/scratch|/scratchpad)/`;
/** A Bash command that writes a scratch file or runs a scratch `.mjs`. */
export const SCRATCH_EDIT = new RegExp(String.raw`cat >+ \S*${SCRATCH}|tee \S*${SCRATCH}|\bnode \S*${SCRATCH}\S+\.mjs\b`);
/** A Bash command that runs a scratch script under tsx. */
export const ONE_OFF = new RegExp(String.raw`\b(npx( --no-install)? )?tsx \S*${SCRATCH}`);
/** A Bash command that runs a reading probe or solve. */
export const PROBE = /scripts\/reading\.mjs (probe|solve)\b/;
// The carry table keeps the older, coarser kinds so earlier reports stay comparable.
/** A kind under the carry table's coarser name. */
export const coarse = (kind: string): string => ({ "scripted edit": "edit", probe: "bash other", "one-off tool": "bash other" } as Record<string, string>)[kind] ?? kind;
// A read of a plan or a backlog file: the folder prefix, escaped for a RegExp.
const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const NOTE_READS: [RegExp, string][] = [
  [new RegExp(escapeRe(PLANS_ROOT)), "plan read"],
  [new RegExp(escapeRe(BACKLOG_ROOT)), "backlog read"],
];
const noteRead = (text: string, tail = "") => NOTE_READS.find(([re]) => new RegExp(re.source + tail).test(text))?.[1];
/** A check result that failed. */
export const FAIL = /build FAILED|^✗ |✖ failing|^Failing tests|ℹ fail [1-9]|^Exit code [1-9]|verify: FAIL/m;

/** The kind of a tool call (exploration, edit, check, scripted edit, …), from its tool name and input. */
export function kindOf(name: string, input: ToolInput = {}): string {
  if (name === "Read") {
    const p = input.file_path ?? "";
    if (/tool-results|\/tasks\/.*\.output$/.test(p)) return "exploration: saved output";
    const note = noteRead(p);
    if (note) return note;
    return "exploration";
  }
  if (name === "Grep" || name === "Glob") return "exploration";
  if (name === "Edit" || name === "Write" || name === "NotebookEdit") return "edit";
  if (name === "Agent" || name === "SendMessage") return "subagent";
  if (name === "Skill") return "skill";
  if (name !== "Bash") return "other tool";
  const c = (input.command ?? "").replace(/^cd [^;&]+(;|&&)\s*/, "");
  if (CHECK.test(c)) return "check";
  if (SCRATCH_EDIT.test(c)) return "scripted edit";
  if (EDIT_BASH.test(c)) return "edit";
  if (ONE_OFF.test(c)) return "one-off tool";
  if (PROBE.test(c)) return "probe";
  if (/tool-results|\/tasks\/\S+\.output/.test(c)) return "exploration: saved output";
  if (/^\s*(cat|sed -n|head|tail|less)\b/.test(c)) {
    const note = noteRead(c, "\\S+\\.md");
    if (note) return note;
  }
  if (/^\s*(cat|sed -n|head|tail|awk|grep|rg|find|ls|wc|diff)\b|git (diff|show|log|grep)|scripts\/(find|find-english|parse|pegs)\.mjs|page-lines/.test(c)) {
    return "exploration";
  }
  if (/^\s*git /.test(c)) return "git";
  return "bash other";
}

/** One line of what a tool call did. */
export function callLabel(name: string, input: ToolInput): string {
  const what = name === "Bash" ? (input.command ?? "") : (input.file_path ?? input.pattern ?? input.skill ?? input.description ?? "");
  return `${name}: ${what}`.replace(/\s+/g, " ").slice(0, 100);
}

/** The failing step names a check result shows. */
export function failedSteps(text: string): string[] {
  const named = /^failed: (.+)$/m.exec(text);
  if (named) return named[1]!.split(", ").map((s) => s.trim());
  const steps = [...text.matchAll(/^✗ (?!shard)(.+?) \(\d/gm)].map((m) => m[1]!);
  if (steps.length) return steps;
  if (/✖ failing|^Failing tests|ℹ fail [1-9]/m.test(text)) return ["test"];
  return ["(other)"];
}

// ── Per-transcript pass ──

type CallRecord = { n: number; kind: string; name: string; input: ToolInput; msgId: string; before: string; inIt?: Item; outIt?: Item; resultChars?: number };
type LoopEvent = { type: "edit" } | { type: "check"; fail: boolean; steps: string[] } | { type: "log peek" } | { type: "src grep" };

/** One transcript's spend, context sizes, carried items, fix loops, skills and tool-call rows. */
export function analyse(t: Transcript): Analysis {
  const usage = new Map<string, Usage>();
  const order: string[] = [];
  const tools = new Map<string, { name: string; input: ToolInput; kind: string; rec: CallRecord }>();
  const stamps = new Map<string, number>(); // message id -> first timestamp (ms)
  const items: Item[] = []; // { kind, tok, at, label, big }
  const callList: CallRecord[] = []; // { n, kind, name, input, msgId, inIt, outIt }
  const events: LoopEvent[] = []; // check / edit / log-peek / src-grep, in order
  const skills: string[] = [];
  let listing: Listing | undefined;
  let textBefore = ""; // assistant text since the previous tool call
  const item = (it: { kind: string; tok: number; at: number; label?: string }): Item => ({ ...it, carry: 0, early: false });
  for (const l of t.lines) {
    let o;
    try {
      o = JSON.parse(l);
    } catch {
      continue;
    }
    if (o.type === "assistant" && o.message?.id) {
      if (!usage.has(o.message.id)) order.push(o.message.id);
      usage.set(o.message.id, o.message.usage);
      if (!stamps.has(o.message.id) && o.timestamp) stamps.set(o.message.id, Date.parse(o.timestamp));
      for (const c of o.message.content ?? []) {
        if (c.type === "tool_use") {
          const kind = kindOf(c.name, c.input);
          // A tool_use can repeat on later lines of the same message: one call record per id.
          const seen = tools.get(c.id)?.rec;
          const rec: CallRecord = seen ?? { n: callList.length + 1, kind, name: c.name, input: c.input ?? {}, msgId: o.message.id, before: textBefore };
          if (!seen) {
            callList.push(rec);
            textBefore = "";
          }
          tools.set(c.id, { name: c.name, input: c.input ?? {}, kind, rec });
          const inputTok = repoTok(JSON.stringify(c.input ?? {}));
          const inIt = item({ kind: coarse(kind) === "edit" || kind === "subagent" ? coarse(kind) : "tool input", tok: inputTok, at: order.length });
          items.push(inIt);
          rec.inIt ??= inIt;
          if (coarse(kind) === "edit") events.push({ type: "edit" });
          if (c.name === "Skill") skills.push(c.input?.skill ?? "?");
        } else if (c.type === "text") {
          items.push(item({ kind: "assistant text", tok: proseTok(c.text ?? ""), at: order.length }));
          textBefore += (textBefore ? "\n" : "") + (c.text ?? "");
        }
      }
    } else if (o.type === "user" && Array.isArray(o.message?.content)) {
      for (const c of o.message.content) {
        if (c.type === "tool_result") {
          const tool = tools.get(c.tool_use_id);
          const text = resultText(c);
          const kind = tool?.kind ?? "other tool";
          const label = tool?.name === "Bash" ? (tool.input.command ?? "").slice(0, 70) : (tool?.input.file_path ?? tool?.input.pattern ?? tool?.name ?? "?");
          const outIt = item({ kind: coarse(kind), tok: repoTok(text), at: order.length + 1, label: `${tool?.name ?? "?"}: ${label}`.replace(/\s+/g, " ") });
          items.push(outIt);
          if (tool?.rec) {
            tool.rec.outIt = outIt;
            tool.rec.resultChars = text.length;
          }
          if (kind === "check") events.push({ type: "check", fail: FAIL.test(text), steps: FAIL.test(text) ? failedSteps(text) : [] });
          else if (kind.startsWith("exploration")) {
            const cmd = tool?.name === "Bash" ? tool.input.command ?? "" : tool?.input.file_path ?? "";
            if (/tmp\/\S*\.log|tool-results|\/tasks\/\S+\.output/.test(cmd)) events.push({ type: "log peek" });
            else if (/\b(grep|rg)\b/.test(cmd) && /\b(src|scripts)\//.test(cmd)) events.push({ type: "src grep" });
            else if (tool?.name === "Grep" && /\b(src|scripts)\b/.test(tool.input.path ?? "")) events.push({ type: "src grep" });
          }
        } else if (c.type === "text") {
          items.push(item({ kind: o.isMeta ? "reminders" : "user text", tok: proseTok(c.text ?? ""), at: order.length + 1 }));
        }
      }
    } else if (o.type === "user" && typeof o.message?.content === "string") {
      items.push(item({ kind: "user text", tok: proseTok(o.message.content), at: order.length + 1 }));
    } else if (o.type === "attachment") {
      const text = (o.rendered ?? []).map((x: { content?: string }) => x.content ?? "").join("") || (o.attachment?.content ?? "");
      if (o.attachment?.type === "skill_listing") {
        const content = String(o.attachment.content ?? text);
        const syncedChars = content
          .split(/\n(?=- )/)
          .filter((entry) => entry.startsWith("- anthropic-skills:"))
          .reduce((a, entry) => a + entry.length, 0);
        listing = { names: o.attachment.names ?? [], chars: content.length, syncedChars };
        items.push(item({ kind: "skill listing", tok: proseTok(content), at: order.length + 1 }));
      } else if (text) items.push(item({ kind: "reminders", tok: proseTok(text), at: order.length + 1 }));
    }
  }
  const n = order.length;
  const calls = order.map((id) => usage.get(id) ?? {});
  const cost = calls.reduce((a, u) => a + weight(u), 0);
  const comp = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0, above80k: 0 };
  for (const u of calls) {
    comp.input += u.input_tokens ?? 0;
    comp.cacheWrite += (u.cache_creation?.ephemeral_1h_input_tokens ?? 0) * 2 + (u.cache_creation?.ephemeral_5m_input_tokens ?? 0) * 1.25;
    comp.cacheRead += (u.cache_read_input_tokens ?? 0) * 0.1;
    comp.output += (u.output_tokens ?? 0) * 5;
    comp.above80k += Math.max(0, context(u) - 80_000) * 0.1;
  }
  for (const it of items) {
    const later = Math.max(0, n - it.at);
    it.carry = later > 0 ? it.tok * (2 + 0.1 * Math.max(0, later - 1)) : 0;
    it.early = it.at <= n / 4;
  }
  // Fix loops: after a failed check, until the next edit.
  const loop: FixLoops = { checks: 0, failed: 0, rerunNoEdit: 0, logPeeks: 0, srcGreps: 0, steps: {} };
  let failing = false;
  let editedSinceFail = true;
  for (const e of events) {
    if (e.type === "edit") {
      editedSinceFail = true;
      continue;
    }
    if (e.type === "check") {
      loop.checks++;
      if (failing && !editedSinceFail) loop.rerunNoEdit++;
      failing = e.fail;
      editedSinceFail = false;
      if (e.fail) {
        loop.failed++;
        for (const s of e.steps) loop.steps[s] = (loop.steps[s] ?? 0) + 1;
      }
      continue;
    }
    if (failing && !editedSinceFail && e.type === "log peek") loop.logPeeks++;
    if (failing && !editedSinceFail && e.type === "src grep") loop.srcGreps++;
  }
  const w5m = calls.reduce((a, u) => a + (u.cache_creation?.ephemeral_5m_input_tokens ?? 0), 0);
  const w1h = calls.reduce((a, u) => a + (u.cache_creation?.ephemeral_1h_input_tokens ?? 0), 0);
  const times = order.map((id) => stamps.get(id)).filter((x): x is number => Number.isFinite(x));
  let gap = 0;
  for (let i = 1; i < times.length; i++) gap = Math.max(gap, times[i]! - times[i - 1]!);
  const ctxs = calls.map((u) => context(u));
  const firstOfMsg = new Set<string>();
  const toolCalls: ToolCallRow[] = callList.map((r) => ({
    n: r.n,
    msgId: r.msgId,
    // The API call's weighted cost belongs to the first tool call it issued.
    ownCost: firstOfMsg.has(r.msgId) ? 0 : (firstOfMsg.add(r.msgId), weight(usage.get(r.msgId) ?? {})),
    msgCost: weight(usage.get(r.msgId) ?? {}),
    before: r.before ?? "",
    resultChars: r.resultChars,
    kind: r.kind,
    name: r.name,
    input: r.input,
    tok: r.outIt?.tok ?? 0,
    ctx: context(usage.get(r.msgId) ?? {}),
    carry: (r.inIt?.carry ?? 0) + (r.outIt?.carry ?? 0),
    label: callLabel(r.name, r.input),
  }));
  const { lines: _lines, ...rest } = t;
  return { ...rest, toolCalls, n, cost, comp, w5m, w1h, gap, items, loop, skills, listing, ctx0: ctxs[0] ?? 0, ctxMax: Math.max(0, ...ctxs) };
}

// ── Hook fires ──

/** The hook fires (hook-fires.jsonl: { t, hook, kind, session, agent, agentType }) of the sessions whose id starts with a prefix; [] when the file is missing. */
export function hookFires(file: string, prefixes: string[]): HookFire[] {
  if (!fs.existsSync(file)) return [];
  const fires: HookFire[] = [];
  for (const l of fs.readFileSync(file, "utf8").split("\n")) {
    if (!l.trim()) continue;
    try {
      const f = JSON.parse(l);
      if (typeof f.session === "string" && prefixes.some((p) => f.session.startsWith(p))) fires.push(f);
    } catch {}
  }
  return fires;
}
