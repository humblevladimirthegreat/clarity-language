#!/usr/bin/env node
// Token spend report for this project's Claude Code transcripts (main sessions and their
// subagents/), so a change to agent rules can be checked against earlier numbers.
//
// Run: npm run token-report -- [--since 2026-11-04] [--until 2026-11-07] [--skip <session id>] [--dir <path>]
//   --since / --until  window on each transcript's first timestamp (default: the last 7 days)
//   --skip             leave out a session (for example the one running the report)
//   --dir              transcript folder (default ~/.claude/projects/<slug of this repo's path>)
//   --agent <id | text>  only the subagent transcripts whose id starts with it, whose description
//                      holds it (case-insensitive; the Subagents table lists each description), or whose
//                      agent type is it, with the subagents they started; the table nests those under
//                      their parent with a subtotal, so a conductor's line plus its workers is that
//                      phase's cost. An older agent type reads as its new name (AGENT_RENAMES), so
//                      `--agent worker` takes in the proposal-worker runs too
//   --agent main       only the main transcripts (no subagent), so --calls ranks a session's own calls
//                      and numbers them as --show main:<from>-<to> does (any case: Main, MAIN)
//   --session <ids>    only those sessions (a comma-separated list of id prefixes, such as a full run's
//                      phase sessions from tmp/state/full-runs.jsonl) and their subagents; with --agent,
//                      their matching subagents, or with --agent main their main transcripts only
//   --calls            one line per tool call of the selected transcripts: number, kind, result tokens,
//                      context at that call, cost, carry cost (weighted, and its share of that transcript),
//                      label. Cost is the weighted cost of the API call that issued the tool call; when one
//                      API call issues several tool calls, the first row shows it and the others show ".
//                      A cache expiry shows as one large cost (the whole context written again).
//                      When the listing would print more than 200 rows, it prints each transcript's header
//                      and its 10 costliest rows (by cost plus carry) and saves the full listing to
//                      tmp/logs/token-report-calls.txt, naming the file.
//   --top N            with --calls: per transcript, only the N rows with the largest cost plus carry,
//                      in call order, and a line saying how many rows were left out
//   --show <t>:<from>-<to>  only this section: tool calls <from> to <to> of transcript <t> (a subagent id
//                      prefix, or main for the session given by --session), each with its number, cost,
//                      the assistant text before it and its tool input (each trimmed to about 300
//                      characters), and its result's size; never the result's body
//   --agent / --session without --since search all dates. The Recurring shapes section counts, over every
//   subagent in the window, the scratch scripts written or run and the greps repeated in 3 or more of them
//   (under --agent / --session only the shapes the selected transcripts used).
//   With --session, the Hook fires section follows it: from tmp/state/hook-fires.jsonl (one line per hook
//   deny or nudge; HOOK_FIRE_LOG names another file), the lines of the selected sessions, counted per
//   hook and kind, then the 20 agents with the most fires, each with its hook counts. It is left out
//   when the file is missing or no line matches.
//
// Costs are weighted by relative price: input 1×, cache write 2× (1 h) or 1.25× (5 min), cache
// read 0.1×, output 5×. Token sizes of carried items are estimated at 3.6 characters per token,
// the ratio the baseline below was measured with (the proposal's text says 2.5 for repo text and
// 4 for prose; at 2.5 every carry share reads about 1.4× higher). An item's carry cost is its
// tokens × (2 for the cache write + 0.1 × each later call). Shares are of the window's total.
//
// Baseline (2026-11-04 to 2026-11-06; 28 sessions, 21 subagents, 3,517 calls, ~73M weighted;
// from `agent-token-spend.md`, Problem):
//   cache reads 66% of spend; context beyond the first 80k tokens of each call 32%
//   main sessions start ~46k, peak median ~205k over a median 74 calls; subagents start ~38k
//   exploration ~15% of main-session spend, ~25% of subagent spend; results over 2k tokens
//     are ~55-59% of exploration cost; duplicate reads ~20k tokens
//   saved outputs read whole: 10 times, ~156k tokens
//   proposal reads: 1.3% (orchestrators of subagent runs), 2.7% (single-session runs), 3.0% (subagents)
//   checks: 333 runs, 91 failed (lint ageben 39, test 15, lint forward links 6, lint cheat sheets 6);
//     47 re-runs with no edit, 15 log reads, 20 source greps after a failure; ~2% of spend
//   skill listing ~19.5k characters per context, ~1.8% of spend for the synced part; 0 skills invoked
//   subagents after the 2026-11-05 proposals.md rewrite: median peak ~64k, median cost ~137k
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { BACKLOG_ROOT, PLANS_ROOT } from "./lib/plan-paths.ts";
import { tmpPath } from "../src/tmp-paths.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const day = (d) => d.toISOString().slice(0, 10);
  const opts = {
    since: day(new Date(Date.now() - 7 * 86400e3)),
    until: "9999",
    skip: undefined,
    agent: undefined,
    session: undefined,
    calls: false,
    top: undefined,
    show: undefined,
    dir: path.join(os.homedir(), ".claude", "projects", root.replace(/[^A-Za-z0-9]/g, "-")),
  };
  let explicitSince = false;
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === "--calls") {
      opts.calls = true;
      continue;
    }
    const key = { "--since": "since", "--until": "until", "--skip": "skip", "--dir": "dir", "--agent": "agent", "--session": "session", "--top": "top", "--show": "show" }[flag];
    if (!key || argv[i + 1] === undefined) {
      console.error(`Unknown or incomplete argument: ${flag}\nUsage: npm run token-report -- [--since DATE] [--until DATE] [--skip SESSION] [--dir PATH] [--agent ID_OR_TEXT|main] [--session ID[,ID…]] [--calls [--top N]] [--show AGENT|main:FROM-TO]`);
      process.exit(2);
    }
    opts[key] = argv[++i];
    if (key === "since") explicitSince = true;
  }
  if ((opts.agent || opts.session || opts.show) && !explicitSince) opts.since = "";
  if (opts.top !== undefined) {
    opts.top = Number(opts.top);
    if (!Number.isInteger(opts.top) || opts.top < 1) {
      console.error("--top takes a whole number of rows, such as --top 15");
      process.exit(2);
    }
  }
  if (opts.show !== undefined) {
    const m = /^([^:]+):(\d+)-(\d+)$/.exec(opts.show);
    if (!m) {
      console.error("--show takes <agent id prefix | main>:<from>-<to>, such as --show a1b2c3:12-18");
      process.exit(2);
    }
    if (m[1] === "main" && !opts.session) {
      console.error("--show main:… needs --session <id>");
      process.exit(2);
    }
    opts.show = { who: m[1], from: Number(m[2]), to: Number(m[3]) };
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));

// ---------- reading transcripts ----------

/** Older agent types, read as their new names, so a report over old and new runs groups them together. */
const AGENT_RENAMES = {
  "phase-executor": "conductor",
  "proposal-worker": "worker",
  "proposal-planner": "planner",
  "plan-reviewer": "plan-checker",
  "run-reviewer": "retro",
};
const agentType = (type) => AGENT_RENAMES[type] ?? type;

function firstTimestamp(lines) {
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

function transcripts() {
  const out = [];
  if (!fs.existsSync(opts.dir)) {
    console.error(`No transcripts at ${opts.dir}`);
    process.exit(1);
  }
  for (const f of fs.readdirSync(opts.dir)) {
    if (!f.endsWith(".jsonl")) continue;
    const session = f.slice(0, -6);
    if (session === opts.skip) continue;
    const file = path.join(opts.dir, f);
    const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean);
    const start = firstTimestamp(lines);
    if (!start || start < opts.since || start >= opts.until) continue;
    out.push({ session, sub: false, lines, start });
    const subDir = path.join(opts.dir, session, "subagents");
    if (!fs.existsSync(subDir)) continue;
    for (const g of fs.readdirSync(subDir)) {
      if (!g.endsWith(".jsonl")) continue;
      let meta = {};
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

const weight = (u = {}) =>
  (u.input_tokens ?? 0) +
  (u.cache_creation?.ephemeral_1h_input_tokens ?? 0) * 2 +
  (u.cache_creation?.ephemeral_5m_input_tokens ?? 0) * 1.25 +
  (u.cache_read_input_tokens ?? 0) * 0.1 +
  (u.output_tokens ?? 0) * 5;
const context = (u = {}) => (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.input_tokens ?? 0);
const CHARS_PER_TOKEN = 3.6;
const repoTok = (s) => Math.ceil(s.length / CHARS_PER_TOKEN);
const proseTok = repoTok;
const resultText = (r) => (typeof r.content === "string" ? r.content : (r.content ?? []).map((c) => c.text ?? "").join("\n"));

// ---------- classifying ----------

const CHECK = /npm run( -s| --silent)? (build|verify|lint\S*|grammar-check)\b|npm (run )?test\b|scripts\/(build|test)\.mjs|tsx --test/;
const EDIT_BASH = /sed -i|python3 - <<|--write\b|cat > |tee /;
// This repo's own kinds: scratch files are `tmp/scratch/` or a session's scratchpad.
const SCRATCH = String.raw`(?:tmp/scratch|/scratchpad)/`;
const SCRATCH_EDIT = new RegExp(String.raw`cat >+ \S*${SCRATCH}|tee \S*${SCRATCH}|\bnode \S*${SCRATCH}\S+\.mjs\b`);
const ONE_OFF = new RegExp(String.raw`\b(npx( --no-install)? )?tsx \S*${SCRATCH}`);
const PROBE = /scripts\/reading\.mjs (probe|solve)\b/;
// The carry table keeps the older, coarser kinds so earlier reports stay comparable.
const coarse = (kind) => ({ "scripted edit": "edit", probe: "bash other", "one-off tool": "bash other" })[kind] ?? kind;
// A read of a plan or a backlog file: the folder prefix, escaped for a RegExp.
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const NOTE_READS = [
  [new RegExp(escapeRe(PLANS_ROOT)), "plan read"],
  [new RegExp(escapeRe(BACKLOG_ROOT)), "backlog read"],
];
const noteRead = (text, tail = "") => NOTE_READS.find(([re]) => new RegExp(re.source + tail).test(text))?.[1];
const FAIL = /build FAILED|^✗ |✖ failing|^Failing tests|ℹ fail [1-9]|^Exit code [1-9]|verify: FAIL/m;

function kindOf(name, input = {}) {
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
function callLabel(name, input) {
  const what = name === "Bash" ? (input.command ?? "") : (input.file_path ?? input.pattern ?? input.skill ?? input.description ?? "");
  return `${name}: ${what}`.replace(/\s+/g, " ").slice(0, 100);
}

/** The failing step names a check result shows. */
function failedSteps(text) {
  const named = /^failed: (.+)$/m.exec(text);
  if (named) return named[1].split(", ").map((s) => s.trim());
  const steps = [...text.matchAll(/^✗ (?!shard)(.+?) \(\d/gm)].map((m) => m[1]);
  if (steps.length) return steps;
  if (/✖ failing|^Failing tests|ℹ fail [1-9]/m.test(text)) return ["test"];
  return ["(other)"];
}

// ---------- per-transcript pass ----------

function analyse(t) {
  const usage = new Map();
  const order = [];
  const tools = new Map();
  const stamps = new Map(); // message id -> first timestamp (ms)
  const items = []; // { kind, tok, at, label, big }
  const callList = []; // { n, kind, name, input, msgId, inIt, outIt }
  const events = []; // check / edit / log-peek / src-grep, in order
  const skills = [];
  let listing;
  let textBefore = ""; // assistant text since the previous tool call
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
          const rec = seen ?? { n: callList.length + 1, kind, name: c.name, input: c.input ?? {}, msgId: o.message.id, before: textBefore };
          if (!seen) {
            callList.push(rec);
            textBefore = "";
          }
          tools.set(c.id, { name: c.name, input: c.input ?? {}, kind, rec });
          const inputTok = repoTok(JSON.stringify(c.input ?? {}));
          const inIt = { kind: coarse(kind) === "edit" || kind === "subagent" ? coarse(kind) : "tool input", tok: inputTok, at: order.length };
          items.push(inIt);
          rec.inIt ??= inIt;
          if (coarse(kind) === "edit") events.push({ type: "edit" });
          if (c.name === "Skill") skills.push(c.input?.skill ?? "?");
        } else if (c.type === "text") {
          items.push({ kind: "assistant text", tok: proseTok(c.text ?? ""), at: order.length });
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
          const outIt = { kind: coarse(kind), tok: repoTok(text), at: order.length + 1, label: `${tool?.name ?? "?"}: ${label}`.replace(/\s+/g, " ") };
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
          items.push({ kind: o.isMeta ? "reminders" : "user text", tok: proseTok(c.text ?? ""), at: order.length + 1 });
        }
      }
    } else if (o.type === "user" && typeof o.message?.content === "string") {
      items.push({ kind: "user text", tok: proseTok(o.message.content), at: order.length + 1 });
    } else if (o.type === "attachment") {
      const text = (o.rendered ?? []).map((x) => x.content ?? "").join("") || (o.attachment?.content ?? "");
      if (o.attachment?.type === "skill_listing") {
        const content = String(o.attachment.content ?? text);
        const syncedChars = content
          .split(/\n(?=- )/)
          .filter((entry) => entry.startsWith("- anthropic-skills:"))
          .reduce((a, entry) => a + entry.length, 0);
        listing = { names: o.attachment.names ?? [], chars: content.length, syncedChars };
        items.push({ kind: "skill listing", tok: proseTok(content), at: order.length + 1 });
      } else if (text) items.push({ kind: "reminders", tok: proseTok(text), at: order.length + 1 });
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
  const loop = { checks: 0, failed: 0, rerunNoEdit: 0, logPeeks: 0, srcGreps: 0, steps: {} };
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
  const times = order.map((id) => stamps.get(id)).filter((x) => Number.isFinite(x));
  let gap = 0;
  for (let i = 1; i < times.length; i++) gap = Math.max(gap, times[i] - times[i - 1]);
  const ctxs = calls.map(context);
  const firstOfMsg = new Set();
  const toolCalls = callList.map((r) => ({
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
  return { ...t, lines: undefined, toolCalls, n, cost, comp, w5m, w1h, gap, items, loop, skills, listing, ctx0: ctxs[0] ?? 0, ctxMax: Math.max(0, ...ctxs) };
}

// ---------- report ----------

const inWindow = transcripts().map(analyse).filter((x) => x.n > 0);
// --agent main picks the main transcripts, and no subagent.
const mainOnly = opts.agent?.toLowerCase() === "main";
const selected = (x) => {
  if (opts.session && !opts.session.split(",").some((p) => p && x.session.startsWith(p.trim()))) return false;
  if (!opts.agent) return !x.sub || !!opts.session;
  if (mainOnly) return !x.sub;
  const want = opts.agent.toLowerCase();
  return x.sub && (x.id.startsWith(opts.agent) || x.desc.toLowerCase().includes(want) || x.type === agentType(want));
};
// A selected subagent brings the subagents it started (a conductor's workers).
const withDescendants = (picked) => {
  const ids = new Set(picked.filter((x) => x.sub).map((x) => x.id));
  for (let grew = true; grew; ) {
    grew = false;
    for (const x of inWindow) if (x.sub && x.parent && ids.has(x.parent) && !ids.has(x.id)) ids.add(x.id), (grew = true);
  }
  return inWindow.filter((x) => picked.includes(x) || (x.sub && ids.has(x.id)));
};
// --session alone keeps the session and its subagents; --agent keeps only subagents, --agent main only mains.
const all = opts.agent || opts.session ? withDescendants(inWindow.filter(selected)) : inWindow;
const total = all.reduce((a, x) => a + x.cost, 0);
if (!total) {
  console.log(opts.agent || opts.session ? `No transcript in ${opts.dir} matches${opts.session ? ` --session ${opts.session}` : ""}${opts.agent ? ` --agent ${opts.agent}` : ""}.` : `No API calls in ${opts.dir} between ${opts.since} and ${opts.until}.`);
  process.exit(0);
}
const pct = (x, of = total) => `${((100 * x) / of).toFixed(1)}%`;
const k = (x) => `${Math.round(x / 1000)}k`;
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[s.length >> 1] : 0;
};
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);

// --show prints only its own section.
if (opts.show) {
  const { who, from, to } = opts.show;
  const found = all.filter((x) => (who === "main" ? !x.sub : x.sub && x.id.startsWith(who)));
  if (found.length !== 1) {
    console.log(`--show ${who}: ${found.length ? `${found.length} transcripts match; give a longer id prefix` : "no transcript matches"}${who === "main" ? "" : " (with --session, among that session's subagents)"}.`);
    process.exit(1);
  }
  const x = found[0];
  const trim = (str, n = 300) => {
    const one = String(str).replace(/\s+/g, " ").trim();
    return one.length > n ? `${one.slice(0, n)}… (${one.length} chars)` : one;
  };
  console.log(`## Tool calls ${from}-${to} of ${x.session.slice(0, 8)} ${x.sub ? `sub ${x.id.slice(0, 8)} ${x.desc || x.type}` : "main"} (${x.toolCalls.length} tool calls)`);
  const picked = x.toolCalls.filter((c) => c.n >= from && c.n <= to);
  if (!picked.length) console.log(`  no tool calls numbered ${from}-${to}`);
  for (const c of picked) {
    console.log(`\n  ${c.n} ${c.kind}  cost ${c.ownCost ? k(c.ownCost) : `" (API call shared with the call before; ${k(c.msgCost)})`}  context ${k(c.ctx)}  carry ${k(c.carry)}`);
    if (c.before.trim()) console.log(`    text: ${trim(c.before)}`);
    console.log(`    input: ${trim(c.name === "Bash" ? c.input.command ?? "" : JSON.stringify(c.input))}`);
    console.log(`    result: ${c.resultChars === undefined ? "none" : `${c.resultChars.toLocaleString("en")} chars, ~${k(c.tok)} tokens`}`);
  }
  process.exit(0);
}

const mains = all.filter((x) => !x.sub);
const subs = all.filter((x) => x.sub);

console.log(`Token report ${opts.since || "the start"} → ${opts.until === "9999" ? "now" : opts.until}${opts.session ? `, session ${opts.session}` : ""}${opts.agent ? `, agent ${opts.agent}` : ""}`);
console.log(
  `${mains.length} sessions, ${subs.length} subagents, ${sum(all, (x) => x.n).toLocaleString("en")} API calls, ${(total / 1e6).toFixed(1)}M weighted tokens`,
);

console.log("\n## Spend by component");
for (const key of ["cacheRead", "cacheWrite", "output", "input"]) console.log(`  ${key.padEnd(12)} ${pct(sum(all, (x) => x.comp[key]))}`);
console.log(`  context beyond the first 80k of each call: ${pct(sum(all, (x) => x.comp.above80k))}`);
for (const [name, group] of [["main sessions", mains], ["subagents", subs]]) {
  if (!group.length) continue;
  console.log(`  ${name}: start ~${k(median(group.map((x) => x.ctx0)))}, median peak ~${k(median(group.map((x) => x.ctxMax)))}, median ${median(group.map((x) => x.n))} calls, ${pct(sum(group, (x) => x.cost))} of spend`);
}

console.log("\n## Carry cost by content kind (share of that group's spend)");
for (const [name, group] of [["main", mains], ["subagent", subs]]) {
  if (!group.length) continue;
  const gcost = sum(group, (x) => x.cost);
  const byKind = {};
  for (const x of group) for (const it of x.items) {
    const b = (byKind[it.kind] ??= { tok: 0, carry: 0, n: 0, early: 0, big: 0 });
    b.tok += it.tok;
    b.carry += it.carry;
    b.n++;
    if (it.early) b.early += it.carry;
    if (it.tok > 2000) b.big += it.carry;
  }
  console.log(`  ${name}: kind, items, tokens, carry, from first quarter, from results over 2k`);
  for (const [kind, b] of Object.entries(byKind).sort((a, b) => b[1].carry - a[1].carry).slice(0, 12)) {
    console.log(`    ${kind.padEnd(28)} ${String(b.n).padStart(6)} ${k(b.tok).padStart(7)} ${pct(b.carry, gcost).padStart(7)} ${pct(b.early, b.carry || 1).padStart(7)} ${pct(b.big, b.carry || 1).padStart(7)}`);
  }
}
const largest = all
  .flatMap((x) => x.items.filter((it) => it.label).map((it) => ({ ...it, who: `${x.session.slice(0, 8)} ${x.sub ? "sub " : "main"}` })))
  .sort((a, b) => b.carry - a.carry)
  .slice(0, 10);
console.log("  largest single items: carry, tokens, transcript, what");
for (const it of largest) console.log(`    ${pct(it.carry).padStart(6)} ${k(it.tok).padStart(6)}  ${it.who}  ${it.kind}: ${it.label}`);

console.log("\n## Fix loops");
const loops = all.map((x) => x.loop);
const steps = {};
for (const l of loops) for (const [s, c] of Object.entries(l.steps)) steps[s] = (steps[s] ?? 0) + c;
console.log(`  check runs ${sum(loops, (l) => l.checks)}, failed ${sum(loops, (l) => l.failed)}`);
console.log(`  failing steps: ${Object.entries(steps).sort((a, b) => b[1] - a[1]).map(([s, c]) => `${s} ${c}`).join(", ") || "none"}`);
console.log(`  after a failure, before the next edit: re-runs ${sum(loops, (l) => l.rerunNoEdit)}, log / saved-output reads ${sum(loops, (l) => l.logPeeks)}, src/ or scripts/ greps ${sum(loops, (l) => l.srcGreps)}`);

console.log("\n## Subagents: start, calls, peak context, weighted cost, description");
// Nested subagents print under the one that started them; a parent with children gets a subtotal.
const subIds = new Set(subs.map((x) => x.id));
const childrenOf = (id) => subs.filter((x) => x.parent === id).sort((a, b) => (a.start < b.start ? -1 : 1));
const treeCost = (x) => x.cost + sum(childrenOf(x.id), treeCost);
const printSub = (s, indent) => {
  console.log(`  ${s.start.slice(0, 16).replace("T", " ")}  ${String(s.n).padStart(4)}  ${k(s.ctxMax).padStart(5)}  ${k(s.cost).padStart(6)}  ${"  ".repeat(indent)}${s.desc || s.type}`);
  const kids = childrenOf(s.id);
  for (const c of kids) printSub(c, indent + 1);
  if (kids.length) console.log(`  ${" ".repeat(30)}${k(treeCost(s)).padStart(6)}  ${"  ".repeat(indent)}└ with the ${kids.length} it started`);
};
for (const s of subs.filter((x) => !x.parent || !subIds.has(x.parent)).sort((a, b) => (a.start < b.start ? -1 : 1))) printSub(s, 0);
if (subs.length) console.log(`  median peak ~${k(median(subs.map((x) => x.ctxMax)))}, median cost ~${k(median(subs.map((x) => x.cost)))}`);
else if (mainOnly) console.log("  none (--agent main selects main transcripts only)");

// ---------- recurring shapes ----------

/** A scratch file name with its unit-specific stem replaced: b4b-sweep.ts → *-sweep.ts, build3.log → build#.log. */
function scratchShape(p) {
  const base = p.replace(/^['"]|['"]$/g, "").replace(/^.*\//, "");
  const m = /^(.*?)(\.[^./]+)?$/.exec(base);
  const stem = m[1];
  const ext = m[2] ?? "";
  const i = stem.lastIndexOf("-");
  return `scratch/${i > 0 ? `*${stem.slice(i)}` : stem.replace(/\d+/g, "#")}${ext}`;
}
const isScratch = (p) => new RegExp(SCRATCH).test(p);

/** A command's simple commands as word lists, split at unquoted | || && ; (quotes removed from words). */
function commandWords(c) {
  const segs = [[]];
  for (const m of c.matchAll(/'([^']*)'|"([^"]*)"|(&&|\|\||[|;])|([^\s'"|;&]+)/g)) {
    if (m[3]) segs.push([]);
    else segs[segs.length - 1].push(m[1] ?? m[2] ?? m[4]);
  }
  return segs.filter((w) => w.length);
}

/** The pattern of a grep / rg command given as words: the first positional word, or the -e argument. */
function grepPattern(words) {
  for (let i = 1; i < words.length; i++) {
    if (words[i] === "-e" || words[i] === "--regexp") return words[i + 1];
    if (!words[i].startsWith("-")) return words[i];
  }
  return undefined;
}

/** The shapes one tool call has: a scratch file written or run, a grep pattern. */
function shapesOf(name, input) {
  const out = [];
  if (name === "Write" || name === "Edit" || name === "NotebookEdit") {
    const p = input.file_path ?? "";
    if (isScratch(p)) out.push({ shape: `write ${scratchShape(p)}`, sample: p });
  } else if (name === "Grep") {
    if (input.pattern) out.push({ shape: `grep ${input.pattern.slice(0, 60)}`, sample: input.pattern });
  } else if (name === "Bash") {
    const c = (input.command ?? "").replace(/^cd [^;&]+(;|&&)\s*/, "");
    for (const m of c.matchAll(/(?:cat >+|tee)\s+(\S+)/g)) if (isScratch(m[1])) out.push({ shape: `write ${scratchShape(m[1])}`, sample: m[1] });
    for (const m of c.matchAll(/\b(?:node|tsx)\s+(\S+)/g)) if (isScratch(m[1])) out.push({ shape: `run ${scratchShape(m[1])}`, sample: m[1] });
    for (const words of commandWords(c)) {
      if (!/^(grep|rg)$/.test(words[0])) continue;
      const pat = grepPattern(words);
      if (pat) out.push({ shape: `grep ${pat.slice(0, 60)}`, sample: pat });
    }
  }
  return out;
}

/** Shapes found in at least `min` distinct subagents, most first. `only` limits them to shapes those transcripts used. */
function recurringShapes(subs, only, min = 3) {
  const byShape = new Map();
  for (const x of subs) {
    for (const call of x.toolCalls) {
      for (const { shape, sample } of shapesOf(call.name, call.input)) {
        const e = byShape.get(shape) ?? { agents: new Set(), calls: 0, sample };
        e.agents.add(x.id);
        e.calls++;
        byShape.set(shape, e);
      }
    }
  }
  const mine = new Set();
  if (only) for (const x of only) for (const call of x.toolCalls) for (const { shape } of shapesOf(call.name, call.input)) mine.add(shape);
  return [...byShape.entries()]
    .filter(([shape, e]) => e.agents.size >= min && (!only || mine.has(shape)))
    .sort((a, b) => b[1].agents.size - a[1].agents.size || b[1].calls - a[1].calls)
    .slice(0, 15);
}

const windowSubs = inWindow.filter((x) => x.sub);
const recurring = recurringShapes(windowSubs, opts.agent || opts.session ? subs : undefined);
console.log(`\n## Recurring shapes (in 3 or more of the window's ${windowSubs.length} subagents${opts.agent || opts.session ? ", used by the selected ones" : ""}): subagents, calls, shape, sample`);
for (const [shape, e] of recurring) console.log(`  ${String(e.agents.size).padStart(4)} ${String(e.calls).padStart(5)}  ${shape.padEnd(34)} ${e.sample.slice(0, 50)}`);
if (!recurring.length) console.log("  none");

// ---------- hook fires ----------

/** The selected sessions' hook fires (hook-fires.jsonl: { t, hook, kind, session, agent, agentType }); [] when the file is missing. */
function hookFires(file, prefixes) {
  if (!fs.existsSync(file)) return [];
  const fires = [];
  for (const l of fs.readFileSync(file, "utf8").split("\n")) {
    if (!l.trim()) continue;
    try {
      const f = JSON.parse(l);
      if (typeof f.session === "string" && prefixes.some((p) => f.session.startsWith(p))) fires.push(f);
    } catch {}
  }
  return fires;
}

if (opts.session) {
  const fires = hookFires(process.env.HOOK_FIRE_LOG || tmpPath("state", "hook-fires.jsonl"), opts.session.split(",").map((p) => p.trim()).filter(Boolean));
  if (fires.length) {
    const tally = (list, key) => [...list.reduce((m, f) => m.set(key(f), (m.get(key(f)) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    console.log(`\n## Hook fires (${fires.length} in the selected sessions): fires, hook, kind`);
    for (const [key, n] of tally(fires, (f) => `${f.hook}\t${f.kind}`)) {
      const [hook, kind] = key.split("\t");
      console.log(`  ${String(n).padStart(5)}  ${hook.padEnd(28)} ${kind}`);
    }
    const byAgent = new Map();
    for (const f of fires) {
      const id = f.agent ?? `main ${f.session}`;
      if (!byAgent.has(id)) byAgent.set(id, { f, list: [] });
      byAgent.get(id).list.push(f);
    }
    const ranked = [...byAgent.entries()].sort((a, b) => b[1].list.length - a[1].list.length || (a[0] < b[0] ? -1 : 1));
    console.log(`\n  agents with the most fires (${Math.min(20, ranked.length)} of ${ranked.length}): fires, agent, hooks`);
    for (const [id, { f, list }] of ranked.slice(0, 20)) {
      const known = inWindow.find((x) => (f.agent ? x.sub && x.id === f.agent : !x.sub && x.session === f.session));
      const name = f.agent ? `${f.agent.slice(0, 8)} ${known?.desc || agentType(f.agentType ?? "") || "?"}` : `main ${f.session.slice(0, 8)}`;
      const hooks = tally(list, (x) => x.hook).map(([h, n]) => `${h} ${n}`).join(", ");
      console.log(`  ${String(list.length).padStart(5)}  ${name.slice(0, 40).padEnd(40)} ${hooks}`);
    }
  }
}

console.log("\n## Skills");
const invoked = {};
for (const x of all) for (const s of x.skills) invoked[s] = (invoked[s] ?? 0) + 1;
console.log(`  invoked: ${Object.entries(invoked).map(([s, c]) => `${s} ${c}`).join(", ") || "none"}`);
const listings = all.filter((x) => x.listing);
if (listings.length) {
  const latest = [...listings].sort((a, b) => (a.start < b.start ? 1 : -1))[0];
  const synced = latest.listing.names.filter((n) => n.startsWith("anthropic-skills:"));
  console.log(`  listing in the latest transcript (${latest.session.slice(0, 8)}): ${latest.listing.names.length} skills, ${latest.listing.chars.toLocaleString("en")} characters, ${synced.length} synced (anthropic-skills:*)`);
  const listingCarry = sum(all, (x) => sum(x.items.filter((it) => it.kind === "skill listing"), (it) => it.carry));
  const syncedShare = sum(listings, (x) => x.listing.syncedChars) / (sum(listings, (x) => x.listing.chars) || 1);
  console.log(`  skill listing carry: ${pct(listingCarry)} of spend, about ${pct(listingCarry * syncedShare)} for the synced part (${pct(syncedShare, 1)} of its characters)`);
}

if (opts.calls) {
  const CALLS_FILE = "tmp/logs/token-report-calls.txt";
  const rank = (c) => c.ownCost + c.carry;
  const costliest = (rows, n) => [...rows].sort((a, b) => rank(b) - rank(a)).slice(0, n).sort((a, b) => a.n - b.n);
  const rowLines = (rows) => {
    let prevMsg;
    return rows.map((c) => {
      // " only when the row above, as printed, came from the same API call.
      const cost = c.msgId === prevMsg ? '"' : k(c.msgCost);
      prevMsg = c.msgId;
      return `    ${String(c.n).padStart(3)} ${c.kind.padEnd(26)} ${k(c.tok).padStart(5)} ${k(c.ctx).padStart(5)} ${cost.padStart(5)} ${k(c.carry).padStart(5)} ${pct(c.carry, x0(c)).padStart(6)}  ${c.label}`;
    });
  };
  const costOf = new Map(all.map((x) => [x, x.cost]));
  const owner = new Map(all.flatMap((x) => x.toolCalls.map((c) => [c, x])));
  const x0 = (c) => costOf.get(owner.get(c));
  const heading = "\n## Tool calls: number, kind, result tokens, context at the call, cost of the API call, carry (weighted, share of that transcript's spend), label";
  const blocks = all.map((x) => {
    const head = `  ${x.session.slice(0, 8)} ${x.sub ? `sub ${x.id.slice(0, 8)} ${x.desc || x.type}` : "main"} (${x.toolCalls.length} tool calls, ${x.n} API calls)`;
    const rows = opts.top ? costliest(x.toolCalls, opts.top) : x.toolCalls;
    const left = x.toolCalls.length - rows.length;
    return { x, head, rows, tail: left ? [`    … ${left} rows left out (--top ${opts.top})`] : [] };
  });
  const full = [heading, ...blocks.flatMap((b) => [b.head, ...rowLines(b.rows), ...b.tail])];
  const rowCount = sum(blocks, (b) => b.rows.length);
  if (rowCount <= 200) console.log(full.join("\n"));
  else {
    fs.mkdirSync(path.join(root, "tmp", "logs"), { recursive: true });
    fs.writeFileSync(path.join(root, CALLS_FILE), full.join("\n").replace(/^\n/, "") + "\n");
    console.log(`${heading} (${rowCount} rows: each transcript's 10 costliest here; the full listing is in ${CALLS_FILE})`);
    for (const b of blocks) {
      const rows = costliest(b.rows, 10);
      console.log([b.head, ...rowLines(rows), ...(b.x.toolCalls.length > rows.length ? [`    … ${b.x.toolCalls.length - rows.length} rows left out (see ${CALLS_FILE})`] : [])].join("\n"));
    }
  }
}

console.log("\n## Cache writes and longest gap between calls, per transcript (a gap over 5 min outlives a 5m cache entry)");
const tok = (x) => (x >= 1000 ? `${(x / 1000).toFixed(1)}k` : String(x));
const gapText = (ms) => `${(ms / 60000).toFixed(1)} min${ms > 300_000 ? " (over 5 min)" : ""}`;
for (const x of [...mains, ...subs.sort((a, b) => (a.start < b.start ? -1 : 1))]) {
  if (!x.w5m && !x.w1h) continue;
  console.log(`  ${x.session.slice(0, 8)} ${x.sub ? "sub " : "main"} ${x.start.slice(0, 16).replace("T", " ")}  w5m ${tok(x.w5m)} / w1h ${tok(x.w1h)}  longest gap ${gapText(x.gap)}${x.sub ? "  " + (x.desc || x.type) : ""}`);
}
