// Reads Claude Code transcripts for runner/src/token-report.mjs: lists them, classifies their tool calls and
// weighs each API call, so a report (or another script) can price and rank a session's spend.
import fs from "node:fs";
import path from "node:path";

import { readRequired } from "./fs-required.ts";
import { clipTo } from "./clip.ts";
import { jsonlEntries, readJsonl } from "./jsonl.ts";
import { BACKLOG_ROOT, PLANS_ROOT } from "./plan-paths.ts";
import type { StoryRun } from "./token-report-story.ts";
import { CHECKS, PROBES, QUERIES, RERUNS } from "./report-commands.ts";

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
  /** True when its result was an error (`is_error`); absent otherwise. */
  error?: boolean;
  /** When it ran (ms): from its message's time to its result's; absent when either is unknown. */
  ran?: { from: number; to: number };
};

/** A tool call as a gap names it: its number, kind and label (clipped to 120 characters). */
export type GapCall = { n: number; kind: string; label: string };

/**
 * The time between two consecutive API calls of a transcript: when each started, the last tool call before
 * the gap and the first after it (null when there is none), and the background Bash runs and the Agent
 * calls launched before the gap that had not finished when it began.
 */
export type Gap = { start: string; end: string; ms: number; before: GapCall | null; after: GapCall | null; running: { n: number; name: string }[] };

/** The kinds of waste the Flags section lists, each named by a fixed word. */
export type FlagKind = "rerun" | "heavy-in-unit" | "big-read" | "saved-output" | "timeout" | "continuation" | "edit-fail" | "chain";

/** One waste candidate of a transcript: its kind, the tool calls it names, the weighted tokens of its costly call, and what it was. */
export type Flag = { kind: FlagKind; calls: number[]; cost: number; note: string };

/** The skill listing a transcript carried. */
export type Listing = { names: string[]; chars: number; syncedChars: number };

/** One transcript analysed: its spend, its context sizes, its carried items and its tool calls. */
export type Analysis = Omit<Transcript, "lines"> & {
  toolCalls: ToolCallRow[];
  n: number;
  cost: number;
  /** The API calls left out of `cost` and the token counts: no `usage`, or one without its token fields (`isPriced`). */
  unpriced: number;
  comp: { input: number; cacheWrite: number; cacheRead: number; output: number; above80k: number };
  w5m: number;
  w1h: number;
  /** The longest gap between consecutive API calls, in milliseconds. */
  gap: number;
  /** Every gap between consecutive API calls, in order. */
  gaps: Gap[];
  items: Item[];
  /** The waste candidates, in call order. */
  flags: Flag[];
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

/**
 * The lines of the transcript file `file`, each a JSON record's text (`jsonlEntries`): what a writer or a crash cut off
 * is dropped; any other line that does not parse throws naming the file and the line.
 */
export function readTranscriptLines(file: string): string[] {
  return jsonlEntries(readRequired(file), file).map((e) => e.line);
}

/** The first timestamp among a transcript's lines (each a JSON record), or "" when none has one. */
export function firstTimestamp(lines: string[]): string {
  for (const l of lines) {
    const o = JSON.parse(l);
    if (o.timestamp) return o.timestamp;
  }
  return "";
}

/**
 * The first timestamp among a transcript's lines that is not on an `attachment` line (a driver session's subagent opens
 * with one carrying the driver's start); `firstTimestamp` when every timestamped line is an attachment.
 */
export function firstOwnTimestamp(lines: string[]): string {
  for (const l of lines) {
    const o = JSON.parse(l);
    if (o.timestamp && o.type !== "attachment") return o.timestamp;
  }
  return firstTimestamp(lines);
}

/** The last timestamp among a transcript's lines (each a JSON record), or "" when none has one. */
export function lastTimestamp(lines: string[]): string {
  for (let i = lines.length - 1; i >= 0; i--) {
    const o = JSON.parse(lines[i]!);
    if (o.timestamp) return o.timestamp;
  }
  return "";
}

/** A subagent's `.meta.json` beside its transcript. */
type SubagentMeta = { description?: string; agentType?: string; parentAgentId?: string; spawnDepth?: number; toolUseId?: string };

/** The meta file of the subagent transcript `file`; null when there is none, as for a transcript older than meta files. */
function subagentMeta(file: string): SubagentMeta | null {
  const metaFile = file.replace(/\.jsonl$/, ".meta.json");
  let text: string;
  try {
    text = fs.readFileSync(metaFile, "utf8");
  } catch (error) {
    // fallback: optional data, a transcript older than meta files has none and reads with no description
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw new Error(`cannot read ${metaFile}: ${(error as Error).message}`, { cause: error });
  }
  try {
    return JSON.parse(text) as SubagentMeta;
  } catch (error) {
    throw new Error(`${metaFile}: not JSON: ${(error as Error).message}`, { cause: error });
  }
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
    const lines = readTranscriptLines(file);
    // A session just started may have written no whole line yet: it has nothing to report.
    if (!lines.length) continue;
    const start = firstTimestamp(lines);
    if (!start) throw new Error(`${file}: no line has a timestamp`);
    if ((window.since && Date.parse(start) < window.since.getTime()) || (window.until && Date.parse(start) >= window.until.getTime())) continue;
    out.push({ session, sub: false, lines, start, id: "", desc: "", type: "", parent: null, depth: 0 });
    const subDir = path.join(dir, session, "subagents");
    if (!fs.existsSync(subDir)) continue;
    const subs: { id: string; meta: SubagentMeta; lines: string[] }[] = [];
    for (const g of fs.readdirSync(subDir)) {
      if (!g.endsWith(".jsonl")) continue;
      subs.push({ id: g.replace(/^agent-|\.jsonl$/g, ""), meta: subagentMeta(path.join(subDir, g)) ?? {}, lines: readTranscriptLines(path.join(subDir, g)) });
    }
    const calls = new Map<string, AgentCalls>();
    const callsOf = (parent: string | undefined): AgentCalls | undefined => {
      const key = parent ?? "";
      if (!calls.has(key)) {
        const parentLines = parent === undefined ? lines : subs.find((s) => s.id === parent)?.lines;
        if (!parentLines) return undefined;
        calls.set(key, agentCalls(parentLines));
      }
      return calls.get(key);
    };
    for (const { id, meta, lines: subLines } of subs) {
      // A subagent's first lines are its parent's, copied with their times: it starts at its Agent call in the parent.
      // fallback: optional data, an older transcript or an unread parent has no call naming it: its first timestamp
      const start = agentCallTime(callsOf(meta.parentAgentId), id, meta.toolUseId) || firstOwnTimestamp(subLines);
      out.push({ session, sub: true, id, lines: subLines, start, desc: meta.description ?? "", type: agentType(meta.agentType ?? ""), parent: meta.parentAgentId ?? null, depth: meta.spawnDepth ?? 1 });
    }
  }
  return out;
}

/** The Agent calls of one transcript: each call's time by its tool_use id, and the tool_use id each started agent's result names. */
type AgentCalls = { useTime: Map<string, string>; useOfAgent: Map<string, string> };

/**
 * The Agent calls among a transcript's lines: the time of each Agent `tool_use`, and for each `tool_result` that names
 * an agent (`toolUseResult.agentId` for an async launch, an `agentId: <id>` line in a finished call's text) the call it answers.
 */
export function agentCalls(lines: string[]): AgentCalls {
  const useTime = new Map<string, string>();
  const useOfAgent = new Map<string, string>();
  for (const l of lines) {
    const o = JSON.parse(l);
    const content = o.message?.content;
    if (!Array.isArray(content)) continue;
    for (const b of content) {
      if (b?.type === "tool_use" && (b.name === "Agent" || b.name === "Task") && o.timestamp) useTime.set(b.id, o.timestamp);
      if (b?.type !== "tool_result") continue;
      const agent = o.toolUseResult?.agentId ?? /agentId: (\w+)/.exec(resultText(b))?.[1];
      if (agent) useOfAgent.set(agent, b.tool_use_id);
    }
  }
  return { useTime, useOfAgent };
}

/** The time of the Agent call that started agent `id` (found by its meta's `toolUseId`, or by the result naming it); "" when none. */
export function agentCallTime(calls: AgentCalls | undefined, id: string, toolUseId?: string): string {
  if (!calls) return "";
  const use = (toolUseId && calls.useTime.has(toolUseId) ? toolUseId : undefined) ?? calls.useOfAgent.get(id);
  return (use && calls.useTime.get(use)) || "";
}

/** An API call's weighted tokens: input 1×, 1 h cache write 2×, 5 min cache write 1.25×, cache read 0.1×, output 5×. */
export const weight = (u: Usage = {}): number =>
  (u.input_tokens ?? 0) +
  (u.cache_creation?.ephemeral_1h_input_tokens ?? 0) * 2 +
  (u.cache_creation?.ephemeral_5m_input_tokens ?? 0) * 1.25 +
  (u.cache_read_input_tokens ?? 0) * 0.1 +
  (u.output_tokens ?? 0) * 5;
/**
 * Whether an API call's `usage` can be priced: an object with a number in one of the token fields `weight` reads. A
 * message with no `usage`, or one whose field names changed, is unpriced: counted apart, never weighed as 0.
 */
export const isPriced = (u: unknown): u is Usage =>
  typeof u === "object" &&
  u !== null &&
  (["input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"] as const).some((k) => typeof (u as Usage)[k] === "number");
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
export const CHECK = new RegExp(String.raw`npm run( -s| --silent)? (build|verify|lint\S*)\b|npm (run )?test\b|scripts\/(build|test)\.mjs|tsx --test|${CHECKS}`);
/** A Bash command that edits a file. */
export const EDIT_BASH = /sed -i|python3 - <<|--write\b|cat > |tee /;
/** A Bash command that may edit a file beside a check it runs: an edit (a `tee` only keeps the check's output), or a script in a heredoc. */
const EDITS_TOO = /sed -i|--write\b|cat > |\b(?:python3?|node|tsx)(?: -)? <</;
// Scratch files are `tmp/scratch/` or a session's scratchpad.
/** A scratch folder in a path, as RegExp source. */
export const SCRATCH = String.raw`(?:tmp/scratch|/scratchpad)/`;
/** A Bash command that writes a scratch file or runs a scratch `.mjs`. */
export const SCRATCH_EDIT = new RegExp(String.raw`cat >+ \S*${SCRATCH}|tee \S*${SCRATCH}|\bnode \S*${SCRATCH}\S+\.mjs\b`);
/** A Bash command that runs a scratch script under tsx. */
export const ONE_OFF = new RegExp(String.raw`\b(npx( --no-install)? )?tsx \S*${SCRATCH}`);
/** A Bash command that tries one case, by the project's settings. */
export const PROBE = new RegExp(PROBES);
/**
 * A Bash command without what leads into its work: a `(`, then `cd …`, `VAR=…` (a `$(…)` or quoted value
 * included) and `timeout N`, each `cd` or assignment ending in `&&` or `;`; and `git -C <dir>` read as `git`.
 */
export const commandBody = (command: string): string =>
  command
    .replace(/^\s*\(?\s*((cd\s+[^;&()]+|[A-Za-z_]\w*=(\$\([^)]*\)|"[^"]*"|'[^']*'|[^\s;&]*))\s*(&&|;)\s*)*/, "")
    .replace(/^timeout \d+[smh]? /, "")
    .replace(/\bgit -C \S+ /g, "git ");
/** The read-only query tools, the runner's and the project's (their `--write` forms are edits, found first), and the backlog's read commands. */
const QUERY_TOOL = String.raw`^npm run( -s| --silent)? ((outline|procedure|token-report)(?![\w:-])|backlog -- (next|ready|show|graph)\b)|^${QUERIES}`;
/** The commands that only read or print: files, listings, text filters, shell plumbing. */
const READ_WORDS = new Set(["cat", "sed", "head", "tail", "awk", "grep", "rg", "find", "ls", "wc", "diff", "echo", "printf", "date", "nproc", "cut", "sort", "uniq", "tr", "jq", "column", "nl", "comm", "basename", "dirname", "realpath", "stat", "du", "pwd", "which", "test", "[", "[[", "true", "read", "cd", "uptime", "ps"]);
/** One part of a command that reads: a read word, a git read, a query tool, a `--help`. */
const READ_PART = new RegExp(String.raw`^git (diff|show|log|grep|status|ls-files|rev-parse|merge-base|blame|cat-file|worktree list|stash list|branch( --show-current| -[av]+| --list)?$)\b|${QUERY_TOOL}|\s--help\b`);
/**
 * Whether a Bash command only looks something up: with its quoted text set aside, it writes no file (no `>` but to
 * /dev/null or a descriptor) and each of its parts (split at `&&`, `||`, `;`, `|`, `$(…)`, and a loop's or an if's
 * keywords; a `VAR=` or `timeout N` before it dropped) is a read word or a read part.
 */
export function readsOnly(command: string): boolean {
  const bare = command.replace(/'[^']*'|"(\\.|[^"\\])*"/g, "Q");
  if (/(^|[^0-9&>])>>?(?!&)(?!\s*\/dev\/null)/.test(bare.replace(/\d?>>?\s*\/dev\/null|\d?>&\d/g, ""))) return false;
  const parts = bare
    .replace(/\$\(|`|[(){}]/g, ";")
    .split(/&&|\|\||[;|\n]|\b(?:do|then|else)\b/)
    .map((p) =>
      p
        .trim()
        .replace(/^((if|while|until|elif|command|!)\s+)+/, "")
        .replace(/^([A-Za-z_]\w*=\S*\s*)+/, "")
        .replace(/^timeout \d+[smh]?\s+/, "")
        .replace(/^git -C \S+ /, "git "),
    )
    .filter((p) => p && !/^(done|fi|esac)$/.test(p));
  return parts.length > 0 && parts.every((p) => /^for \w+ in\b/.test(p) || READ_WORDS.has(p.split(/\s+/)[0]!) || READ_PART.test(p));
}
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
/** A check result that failed; a scoped check names its scope (`verify --changed: FAIL, 1 new`). */
export const FAIL = /build FAILED|^✗ |✖ failing|^Failing tests|ℹ fail [1-9]|^Exit code [1-9]|\bverify(?: --[^\n:]+)?: FAIL/m;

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
  const c = commandBody(input.command ?? "");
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
  if (readsOnly(c)) return "exploration";
  if (/^\s*git /.test(c)) return "git";
  return "bash other";
}

/** One line of what a tool call did. */
export function callLabel(name: string, input: ToolInput): string {
  const what = name === "Bash" ? (input.command ?? "") : (input.file_path ?? input.pattern ?? input.skill ?? input.description ?? "");
  return `${name}: ${what}`.replace(/\s+/g, " ").slice(0, 100);
}

// ── Flags ──

/** A Bash command as the flags compare it: without a leading `cd …&&`, a `timeout N`, a trailing pipe or `2>&1`, and with its spaces collapsed. */
export const bareCommand = (command: string): string =>
  command
    .replace(/^\s*cd [^;&]+(;|&&)\s*/, "")
    .replace(/^timeout \d+[smh]? /, "")
    .replace(/\s*(2>&1)?\s*(\|[\s\S]*)?$/, "")
    .replace(/\s+/g, " ")
    .trim();
/** A check whose second run with no edit between is a `rerun`: verify, npm test, build, or one the settings name. */
export const RERUN_CHECK = new RegExp(String.raw`\bnpm run( -s| --silent)? (verify|build)(?![\w:-])|\bnpm (run )?test(?![\w:-])|${RERUNS}`);
/** A heavy run a worker should scope: a full verify, a bare npm test, or a build. */
export const isHeavy = (command: string): boolean =>
  (/\bnpm run( -s| --silent)? verify(?![\w:-])/.test(command) && !/--changed|--since|--last/.test(command)) ||
  /\bnpm (run )?test$/.test(command) ||
  /\bnpm run( -s| --silent)? build(?![\w:-])/.test(command);
/** The tokens over which a Read or `cat` result is a `big-read`. */
export const BIG_READ_TOKENS = 20_000;
/** A result that saved its output to a file: the path it names. */
const SAVED_TO = /Output too large[^\n]*?saved to:?\s*(\S+)/;
/** A Bash result that says the command timed out (Claude Code's limit, whose call may go on in the background, or `timeout`'s exit code 124). */
export const TIMED_OUT = /\bCommand timed out\b|\bCommand did not complete within its \S+ timeout\b|^Exit code 124\b/m;
/** The width a gap's call label is clipped to. */
const GAP_LABEL_WIDTH = 120;
/** The tools whose refused call is an `edit-fail`. */
const EDIT_TOOLS = new Set(["Edit", "MultiEdit", "Write", "NotebookEdit"]);
/** An edit tool's error, named by one word: why the tool refused the call. */
export function editFailReason(text: string): string {
  if (/has not been read yet/.test(text)) return "unread";
  if (/modified since read/.test(text)) return "stale";
  if (/String to replace not found/.test(text)) return "no-match";
  if (/Found \d+ matches of the string/.test(text)) return "not-unique";
  if (/No changes to make/.test(text)) return "no-change";
  if (/InputValidationError/.test(text)) return "bad-input";
  if (/user doesn't want|rejected|denied|Blocked/i.test(text)) return "denied";
  return "other";
}
/** The fewest turns (API calls) a `chain` flag names. */
export const CHAIN_MIN_TURNS = 3;
/** The result tokens under which an exploration call can join a chain. */
export const CHAIN_RESULT_TOKENS = 2_000;
/** How near a line an input names must be to a line number an earlier result showed to read as taken from it (a range around a grep hit). */
const CHAIN_LINE_SLACK = 50;
/** The words a chain compares: file names (`doc-reads.ts`), whose parts are common words, and identifiers of 4 or more characters. */
export const chainWords = (text: string): string[] => text.match(/[A-Za-z_][\w-]*\.[A-Za-z]{1,5}\b|[A-Za-z_][A-Za-z0-9_]{3,}/g) ?? [];
/** The line numbers a call's input names: a Read's offset, a `sed -n` start, an awk `NR` bound. */
function inputLines(name: string, input: ToolInput): number[] {
  if (name === "Read") return typeof input["offset"] === "number" ? [input["offset"]] : [];
  if (name !== "Bash") return [];
  const cmd = input.command ?? "";
  return [...cmd.matchAll(/sed -n ['"]?(\d+)|\bNR\s*[=<>]=?\s*(\d+)/g)].map((m) => Number(m[1] ?? m[2]));
}
/** The line numbers a result shows: grep -n hits (`file:12:`, `12:`, `12-`), Read's numbered lines, wc -l counts. */
const resultLines = (text: string): number[] => [...text.matchAll(/^\s*(\d+)(?:[:\t→-]|\s+\S)|:(\d+)[:-]/gm)].map((m) => Number(m[1] ?? m[2]));
/** A chain turn's first call, in 48 characters: a Bash command without its tool name or leading `cd …&&`, or `Read <path>`. */
const chainLabel = (r: { name: string; input: ToolInput }): string => {
  const text = r.name === "Bash" ? (r.input.command ?? "").replace(/^\s*cd [^;&]+(;|&&)\s*/, "") : callLabel(r.name, r.input).replace(/^(\w+): /, "$1 ");
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > 48 ? `${flat.slice(0, 47)}…` : flat;
};
/** The text of a tool input a chain compares: its string and number values, without the Bash `description` (written after reading). */
const inputText = (input: ToolInput): string =>
  Object.entries(input)
    .filter(([key, v]) => key !== "description" && (typeof v === "string" || typeof v === "number"))
    .map(([, v]) => String(v))
    .join(" ");

// ── Per-transcript pass ──

type CallRecord = {
  n: number;
  kind: string;
  name: string;
  input: ToolInput;
  msgId: string;
  /** The index of its API call in the transcript's order. */
  msgAt: number;
  before: string;
  inIt?: Item;
  outIt?: Item;
  resultChars?: number;
  /** Whether it runs in the background (a Bash or Agent with `run_in_background`). */
  bg: boolean;
  /** When its message was logged (ms). */
  from?: number;
  /** When it finished (ms): its result, or for a background run its task notification. */
  end?: number;
  /** Whether its result showed a failure. */
  failed?: boolean;
  /** Whether its result was an error (`is_error`). */
  error?: boolean;
  /** The words of its input that no earlier input and no user or reminder text held: what it may have taken from a result. */
  newWords: string[];
  /** Its result's text, kept only for an exploration call whose result is under `CHAIN_RESULT_TOKENS`: the calls a chain can hold. */
  smallResult?: string;
};
/** A flag found during the pass; its cost is the weighted tokens of call `costN`, read once the rows exist. */
type PendingFlag = { kind: FlagKind; calls: number[]; costN: number; note: () => string };

/** One part of a message's content, with the fields the pass reads. */
type LinePart = { type?: string; id: string; name: string; input?: ToolInput; text?: string; tool_use_id: string; content?: string | { text?: string }[]; is_error?: boolean };
/** One line of a transcript, with the fields the pass reads. */
type TranscriptLine = {
  type?: string;
  timestamp?: string;
  isMeta?: boolean;
  message?: { id?: string; usage?: unknown; content?: string | LinePart[] };
  rendered?: { content?: string }[];
  attachment?: { type?: string; content?: string; names?: string[] };
};

/** What the pass over one transcript's lines gathers: the state its steps share. */
type Pass = {
  /** The transcript's agent type ("" for a main session). */
  agentType: string;
  /** Message id -> its usage, when it can be priced. */
  usage: Map<string, Usage>;
  /** The messages whose usage cannot be priced. */
  unpricedIds: Set<string>;
  /** The message ids, one per API call, in order. */
  order: string[];
  /** Message id -> its index in `order`. */
  msgIndex: Map<string, number>;
  /** Message id -> its first timestamp (ms). */
  stamps: Map<string, number>;
  /** Tool use id -> its call. */
  tools: Map<string, { name: string; input: ToolInput; kind: string; rec: CallRecord }>;
  callList: CallRecord[];
  items: Item[];
  pending: PendingFlag[];
  /** A check's bare command -> its last run since the last edit. */
  lastRun: Map<string, CallRecord>;
  /** A saved output's path -> the call whose result named it. */
  savedPaths: Map<string, number>;
  /** The words of every tool input, user text and reminder so far. */
  known: Set<string>;
  /** The API call indexes a user's own message came before. */
  userTurns: Set<number>;
  skills: string[];
  listing: Listing | undefined;
  /** The assistant text since the previous tool call. */
  textBefore: string;
};

const newPass = (agentType: string): Pass => ({
  agentType,
  usage: new Map(),
  unpricedIds: new Set(),
  order: [],
  msgIndex: new Map(),
  stamps: new Map(),
  tools: new Map(),
  callList: [],
  items: [],
  pending: [],
  lastRun: new Map(),
  savedPaths: new Map(),
  known: new Set(),
  userTurns: new Set(),
  skills: [],
  listing: undefined,
  textBefore: "",
});

/** Adds a text's words to those the transcript has held. */
function learn(pass: Pass, text: string): void {
  for (const w of chainWords(text)) pass.known.add(w);
}

/** Adds a carried item, its carry still to be set. */
function addItem(pass: Pass, it: { kind: string; tok: number; at: number; label?: string }): Item {
  const item: Item = { ...it, carry: 0, early: false };
  pass.items.push(item);
  return item;
}

/** The flags a Bash call shows when it is issued: a check run again with no edit between, a heavy run in a worker. */
function flagBashCall(pass: Pass, rec: CallRecord): void {
  const { pending, lastRun } = pass;
  const cmd = bareCommand(rec.input.command ?? "");
  if (RERUN_CHECK.test(cmd) && !/--last\b/.test(cmd)) {
    const prev = lastRun.get(cmd);
    if (prev) pending.push({ kind: "rerun", calls: [prev.n, rec.n], costN: rec.n, note: () => `${cmd}, after a ${prev.failed === undefined ? "run with no result" : prev.failed ? "failure" : "pass"}` });
    lastRun.set(cmd, rec);
  }
  if (pass.agentType === "worker" && isHeavy(cmd)) pending.push({ kind: "heavy-in-unit", calls: [rec.n], costN: rec.n, note: () => cmd });
}

/** The flags a tool call shows when it is issued: a rerun, a heavy run in a worker, a saved output read whole, a continuation. */
function flagCall(pass: Pass, rec: CallRecord): void {
  const { pending } = pass;
  if (coarse(rec.kind) === "edit" || (rec.name === "Bash" && EDITS_TOO.test(rec.input.command ?? ""))) pass.lastRun.clear();
  if (rec.name === "Bash") flagBashCall(pass, rec);
  if (rec.name === "Read" && rec.input["offset"] === undefined && rec.input["limit"] === undefined) {
    const savedBy = pass.savedPaths.get(rec.input.file_path ?? "");
    if (savedBy !== undefined) pending.push({ kind: "saved-output", calls: [savedBy, rec.n], costN: rec.n, note: () => `read whole: ${rec.input.file_path}` });
  }
  if (rec.name === "Agent") {
    const said = [rec.input.description, rec.input["prompt"]].find((s) => typeof s === "string" && /\bcontinuation\b/i.test(s));
    if (said !== undefined) pending.push({ kind: "continuation", calls: [rec.n], costN: rec.n, note: () => clipTo(String(rec.input.description ?? said).replace(/\s+/g, " "), GAP_LABEL_WIDTH) });
  }
}

/** The flags a tool call shows by its result: its failure, a big read, a saved output, a timeout, a refused edit. */
function flagResult(pass: Pass, rec: CallRecord, text: string, tok: number, isError: boolean): void {
  const { pending } = pass;
  rec.failed ??= FAIL.test(text);
  if (isError && EDIT_TOOLS.has(rec.name)) pending.push({ kind: "edit-fail", calls: [rec.n], costN: rec.n, note: () => `${editFailReason(text)}: ${rec.input.file_path ?? rec.input["notebook_path"] ?? "?"}` });
  const cmd = rec.name === "Bash" ? bareCommand(rec.input.command ?? "") : "";
  if ((rec.name === "Read" || /^cat\s+(?!>)/.test(cmd)) && tok > BIG_READ_TOKENS) {
    pending.push({ kind: "big-read", calls: [rec.n], costN: rec.n, note: () => `${Math.round(tok / 1000)}k tokens: ${rec.name === "Read" ? rec.input.file_path : cmd}` });
  }
  const saved = SAVED_TO.exec(text);
  if (saved) pass.savedPaths.set(saved[1]!.replace(/[.,;:)]+$/, ""), rec.n);
  if (rec.name === "Bash" && TIMED_OUT.test(text)) pending.push({ kind: "timeout", calls: [rec.n], costN: rec.n, note: () => clipTo(cmd, GAP_LABEL_WIDTH) });
}

/** A background run's task notification marks when it finished. */
function readNotification(pass: Pass, line: string, timestamp: string): void {
  for (const m of line.matchAll(/<tool-use-id>(\w+)<\/tool-use-id>/g)) {
    const rec = pass.tools.get(m[1]!)?.rec;
    if (rec?.bg && rec.end === undefined) rec.end = Date.parse(timestamp);
  }
}

/** A message's place in the order, its usage and its first timestamp, from one of its lines. */
function readUsage(pass: Pass, id: string, usage: unknown, timestamp: string | undefined): void {
  if (!pass.usage.has(id)) pass.msgIndex.set(id, pass.order.push(id) - 1);
  // A message's last line holds its usage; one that cannot be priced is counted, not weighed as 0.
  if (isPriced(usage)) {
    pass.usage.set(id, usage);
    pass.unpricedIds.delete(id);
  } else {
    pass.usage.delete(id);
    pass.unpricedIds.add(id);
  }
  if (!pass.stamps.has(id) && timestamp) pass.stamps.set(id, Date.parse(timestamp));
}

/** One tool call: its record, the flags it shows when issued, and its input as a carried item. */
function readToolUse(pass: Pass, msgId: string, c: LinePart, timestamp: string | undefined): void {
  const { callList } = pass;
  const kind = kindOf(c.name, c.input);
  // A tool_use can repeat on later lines of the same message: one call record per id.
  const seen = pass.tools.get(c.id)?.rec;
  const input: ToolInput = c.input ?? {};
  const bg = (c.name === "Bash" || c.name === "Agent") && input["run_in_background"] === true;
  const rec: CallRecord = seen ?? { n: callList.length + 1, kind, name: c.name, input, msgId, msgAt: pass.msgIndex.get(msgId)!, before: pass.textBefore, bg, newWords: [] };
  if (!seen) {
    const text = inputText(input);
    rec.newWords = [...new Set(chainWords(text))].filter((w) => !pass.known.has(w));
    learn(pass, text);
    if (timestamp) rec.from = Date.parse(timestamp);
    callList.push(rec);
    pass.textBefore = "";
    flagCall(pass, rec);
  }
  pass.tools.set(c.id, { name: c.name, input, kind, rec });
  const inIt = addItem(pass, { kind: coarse(kind) === "edit" || kind === "subagent" ? coarse(kind) : "tool input", tok: repoTok(JSON.stringify(input)), at: pass.order.length });
  rec.inIt ??= inIt;
  if (c.name === "Skill") pass.skills.push(c.input?.skill ?? "?");
}

/** An assistant line: its message's usage, its tool calls and its text. */
function readAssistant(pass: Pass, o: TranscriptLine, id: string): void {
  readUsage(pass, id, o.message?.usage, o.timestamp);
  for (const c of (o.message?.content ?? []) as LinePart[]) {
    if (c.type === "tool_use") readToolUse(pass, id, c, o.timestamp);
    else if (c.type === "text") {
      addItem(pass, { kind: "assistant text", tok: proseTok(c.text ?? ""), at: pass.order.length });
      pass.textBefore += (pass.textBefore ? "\n" : "") + (c.text ?? "");
    }
  }
}

/** One tool result: a carried item, and on its call's record its size, its end, its error and the flags it shows. */
function readToolResult(pass: Pass, c: LinePart, timestamp: string | undefined): void {
  const tool = pass.tools.get(c.tool_use_id);
  const text = resultText(c);
  const label = tool?.name === "Bash" ? (tool.input.command ?? "").slice(0, 70) : (tool?.input.file_path ?? tool?.input.pattern ?? tool?.name ?? "?");
  const outIt = addItem(pass, { kind: coarse(tool?.kind ?? "other tool"), tok: repoTok(text), at: pass.order.length + 1, label: `${tool?.name ?? "?"}: ${label}`.replace(/\s+/g, " ") });
  if (!tool) return;
  const { rec } = tool;
  rec.outIt = outIt;
  rec.resultChars = text.length;
  if (!rec.bg && timestamp) rec.end ??= Date.parse(timestamp);
  if (c.is_error === true) rec.error = true;
  if (rec.kind === "exploration" && outIt.tok < CHAIN_RESULT_TOKENS) rec.smallResult = text;
  flagResult(pass, rec, text, outIt.tok, c.is_error === true);
}

/** A user line's text: a carried item, `kind` its name, and a turn of the user's own unless the harness wrote it (`isMeta`). */
function readUserText(pass: Pass, text: string, kind: string, isMeta: boolean | undefined): void {
  addItem(pass, { kind, tok: proseTok(text), at: pass.order.length + 1 });
  learn(pass, text);
  if (!isMeta) pass.userTurns.add(pass.order.length);
}

/** A user line: the tool results and texts its content holds, or its content as one text. */
function readUser(pass: Pass, o: TranscriptLine): void {
  const content = o.message?.content;
  if (typeof content === "string") readUserText(pass, content, "user text", o.isMeta);
  else if (Array.isArray(content)) {
    for (const c of content) {
      if (c.type === "tool_result") readToolResult(pass, c, o.timestamp);
      else if (c.type === "text") readUserText(pass, c.text ?? "", o.isMeta ? "reminders" : "user text", o.isMeta);
    }
  }
}

/** An attachment line: the skill listing, or a reminder. */
function readAttachment(pass: Pass, o: TranscriptLine): void {
  const text = (o.rendered ?? []).map((x) => x.content ?? "").join("") || (o.attachment?.content ?? "");
  const at = pass.order.length + 1;
  learn(pass, String(text));
  if (o.attachment?.type === "skill_listing") {
    const content = String(o.attachment.content ?? text);
    const syncedChars = content
      .split(/\n(?=- )/)
      .filter((entry) => entry.startsWith("- anthropic-skills:"))
      .reduce((a, entry) => a + entry.length, 0);
    pass.listing = { names: o.attachment.names ?? [], chars: content.length, syncedChars };
    addItem(pass, { kind: "skill listing", tok: proseTok(content), at });
  } else if (text) addItem(pass, { kind: "reminders", tok: proseTok(text), at });
}

/** One line of the transcript, read by its type. */
function readLine(pass: Pass, line: string): void {
  // Each line is a JSON record: `readTranscriptLines` dropped a cut-off last line and threw on any other bad one.
  const o: TranscriptLine = JSON.parse(line);
  if (line.includes("<task-notification>") && o.timestamp) readNotification(pass, line, o.timestamp);
  if (o.type === "assistant" && o.message?.id) readAssistant(pass, o, o.message.id);
  else if (o.type === "user") readUser(pass, o);
  else if (o.type === "attachment") readAttachment(pass, o);
}

/** The weighted tokens of the calls by component, and what each call's context holds beyond its first 80k tokens. */
function spendByComponent(calls: readonly Usage[]): Analysis["comp"] {
  const comp = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0, above80k: 0 };
  for (const u of calls) {
    comp.input += u.input_tokens ?? 0;
    comp.cacheWrite += (u.cache_creation?.ephemeral_1h_input_tokens ?? 0) * 2 + (u.cache_creation?.ephemeral_5m_input_tokens ?? 0) * 1.25;
    comp.cacheRead += (u.cache_read_input_tokens ?? 0) * 0.1;
    comp.output += (u.output_tokens ?? 0) * 5;
    comp.above80k += Math.max(0, context(u) - 80_000) * 0.1;
  }
  return comp;
}

/** Sets each item's carry over the later of the transcript's `n` calls, and whether it came in their first quarter. */
function setCarry(items: Item[], n: number): void {
  for (const it of items) {
    const later = Math.max(0, n - it.at);
    it.carry = later > 0 ? it.tok * (2 + 0.1 * Math.max(0, later - 1)) : 0;
    it.early = it.at <= n / 4;
  }
}

/** The longest gap between consecutive API calls, in milliseconds. */
function longestGap({ order, stamps }: Pass): number {
  const times = order.map((id) => stamps.get(id)).filter((x): x is number => Number.isFinite(x));
  let gap = 0;
  for (let i = 1; i < times.length; i++) gap = Math.max(gap, times[i]! - times[i - 1]!);
  return gap;
}

/** The pass's tool calls as rows, once the items' carry is set. */
function toolCallRows({ callList, usage }: Pass): ToolCallRow[] {
  const firstOfMsg = new Set<string>();
  return callList.map((r) => ({
    n: r.n,
    msgId: r.msgId,
    // The API call's weighted cost belongs to the first tool call it issued.
    ownCost: firstOfMsg.has(r.msgId) ? 0 : (firstOfMsg.add(r.msgId), weight(usage.get(r.msgId) ?? {})),
    msgCost: weight(usage.get(r.msgId) ?? {}),
    before: r.before ?? "",
    resultChars: r.resultChars,
    ...(r.from !== undefined && r.end !== undefined ? { ran: { from: r.from, to: r.end } } : {}),
    kind: r.kind,
    name: r.name,
    input: r.input,
    tok: r.outIt?.tok ?? 0,
    ctx: context(usage.get(r.msgId) ?? {}),
    carry: (r.inIt?.carry ?? 0) + (r.outIt?.carry ?? 0),
    label: callLabel(r.name, r.input),
    ...(r.error ? { error: true } : {}),
  }));
}

/** One transcript's spend, context sizes, carried items, gaps, flags, skills and tool-call rows. */
export function analyse(t: Transcript): Analysis {
  const pass = newPass(t.type);
  for (const l of t.lines) readLine(pass, l);
  const { order, usage, items } = pass;
  const n = order.length;
  // An unpriced call counts as an API call and in `unpriced`, but adds nothing to the token counts.
  const calls = order.map((id) => usage.get(id) ?? {});
  const unpriced = pass.unpricedIds.size;
  const cost = calls.reduce((a, u) => a + weight(u), 0);
  const comp = spendByComponent(calls);
  setCarry(items, n);
  const w5m = calls.reduce((a, u) => a + (u.cache_creation?.ephemeral_5m_input_tokens ?? 0), 0);
  const w1h = calls.reduce((a, u) => a + (u.cache_creation?.ephemeral_1h_input_tokens ?? 0), 0);
  const ctxs = calls.map((u) => context(u));
  const toolCalls = toolCallRows(pass);
  const flags: Flag[] = pass.pending.map((p) => {
    const row = toolCalls[p.costN - 1];
    return { kind: p.kind, calls: p.calls, cost: (row?.ownCost ?? 0) + (row?.carry ?? 0), note: p.note() };
  });
  // A chain is found once every call has its result; the flags stay in call order, by the last call each names.
  flags.push(...chainFlags(pass.callList, toolCalls, pass.userTurns));
  flags.sort((a, b) => a.calls.at(-1)! - b.calls.at(-1)!);
  const { lines: _lines, ...rest } = t;
  return {
    ...rest,
    toolCalls,
    n,
    cost,
    unpriced,
    comp,
    w5m,
    w1h,
    gap: longestGap(pass),
    gaps: gapsOf(order, pass.stamps, pass.callList),
    items,
    flags,
    skills: pass.skills,
    listing: pass.listing,
    ctx0: ctxs[0] ?? 0,
    ctxMax: Math.max(0, ...ctxs),
  };
}

/**
 * The `chain` flags: each run of `CHAIN_MIN_TURNS` or more consecutive turns (API calls) that issued only small
 * exploration calls, where no turn after the first used what an earlier turn of the run returned, so one turn of
 * parallel calls, or one script, would have done. A call uses a result when a word of its input that no earlier
 * input or user text held appears in the result, or when a line it names lies near a line number the result
 * showed. A Bash command run again with only its trailing pipe changed (the same output read in another slice)
 * joins the run either way. A user's own message ends a run. The flag's cost is the turns after the first: what
 * merging them saves.
 */
function chainFlags(callList: CallRecord[], rows: ToolCallRow[], userTurns: Set<number>): Flag[] {
  const turns: CallRecord[][] = [];
  for (const r of callList) {
    const last = turns.at(-1);
    if (last && last[0]!.msgAt === r.msgAt) last.push(r);
    else turns.push([r]);
  }
  type Run = { turns: CallRecord[][]; words: Set<string>; lines: number[]; commands: Set<string> };
  const flags: Flag[] = [];
  let run: Run | null = null;
  const take = (into: Run, turn: CallRecord[]) => {
    into.turns.push(turn);
    for (const r of turn) {
      for (const w of chainWords(r.smallResult ?? "")) into.words.add(w);
      into.lines.push(...resultLines(r.smallResult ?? ""));
      if (r.name === "Bash") into.commands.add(bareCommand(r.input.command ?? ""));
    }
  };
  const uses = (into: Run, turn: CallRecord[]) =>
    turn.some((r) => {
      if (r.name === "Bash" && into.commands.has(bareCommand(r.input.command ?? ""))) return false;
      return r.newWords.some((w) => into.words.has(w)) || inputLines(r.name, r.input).some((l) => into.lines.some((m) => Math.abs(m - l) <= CHAIN_LINE_SLACK));
    });
  const close = () => {
    if (run && run.turns.length >= CHAIN_MIN_TURNS) {
      const saved = run.turns.slice(1).reduce((a, turn) => a + (rows[turn[0]!.n - 1]?.msgCost ?? 0), 0);
      flags.push({ kind: "chain", calls: run.turns.flat().map((r) => r.n), cost: saved, note: `${run.turns.length} turns: ${run.turns.map((turn) => chainLabel(turn[0]!)).join(" · ")}` });
    }
    run = null;
  };
  let prevAt = -2;
  for (const turn of turns) {
    const at = turn[0]!.msgAt;
    const small = turn.every((r) => r.kind === "exploration" && r.smallResult !== undefined);
    if (!small || at !== prevAt + 1 || userTurns.has(at)) close();
    prevAt = at;
    if (!small) continue;
    if (run && !uses(run, turn)) take(run, turn);
    else {
      close();
      run = { turns: [], words: new Set(), lines: [], commands: new Set() };
      take(run, turn);
    }
  }
  close();
  return flags;
}

/** A tool call as a gap names it, its label clipped to 120 characters. */
const gapCall = (r: CallRecord): GapCall => ({ n: r.n, kind: r.kind, label: clipTo(`${r.name}: ${r.name === "Bash" ? (r.input.command ?? "") : (r.input.file_path ?? r.input.pattern ?? r.input.skill ?? r.input.description ?? "")}`.replace(/\s+/g, " "), GAP_LABEL_WIDTH) });

/** Every gap between consecutive API calls (both with a timestamp), with the tool calls around it and the background work still running. */
function gapsOf(order: string[], stamps: Map<string, number>, callList: CallRecord[]): Gap[] {
  const gaps: Gap[] = [];
  const watched = callList.filter((r) => r.bg || r.name === "Agent");
  let next = 0; // the first tool call issued at or after API call i
  for (let i = 1; i < order.length; i++) {
    while (next < callList.length && callList[next]!.msgAt < i) next++;
    const from = stamps.get(order[i - 1]!);
    const to = stamps.get(order[i]!);
    if (from === undefined || to === undefined || !Number.isFinite(from) || !Number.isFinite(to)) continue;
    const before = next > 0 ? callList[next - 1]! : null;
    const after = next < callList.length ? callList[next]! : null;
    const running = watched.filter((r) => r.msgAt < i && (r.end === undefined || r.end > from)).map((r) => ({ n: r.n, name: r.name }));
    gaps.push({ start: new Date(from).toISOString(), end: new Date(to).toISOString(), ms: to - from, before: before && gapCall(before), after: after && gapCall(after), running });
  }
  return gaps;
}

// ── Hook fires ──

/**
 * The hook fires (hook-fires.jsonl: { t, hook, kind, session, agent, agentType }) of the sessions whose id starts with
 * a prefix, and of the agents a prefix names whole (a driver session's subagents, whose `session` is the driver's);
 * [] when the file is missing.
 */
export function hookFires(file: string, prefixes: string[]): HookFire[] {
  if (!fs.existsSync(file)) return [];
  return readJsonl<HookFire>(file).filter((f) => typeof f.session === "string" && prefixes.some((p) => f.session.startsWith(p) || f.agent === p));
}

/** The ids the run's hook fires are found by (`hookFiresIn`): each session's, and each agent a driver's subagent started. */
export function hookKeys(run: StoryRun): string[] {
  return run.sessions.flatMap((s) => [s.id, ...(s.agents ?? [])]);
}

/**
 * The hook fires of `hookFires` from each log of `files` in turn, a later log's fire dropped when an earlier log holds
 * one with its time, session and hook: a run worktree's log and the main checkout's hold the same lines once the fold
 * has run. Fires within one log are all kept.
 */
export function hookFiresIn(files: string[], prefixes: string[]): HookFire[] {
  const key = (f: HookFire): string => `${f.t ?? ""}|${f.session}|${f.hook}`;
  const seen = new Set<string>();
  return files.flatMap((file) => {
    const fires = hookFires(file, prefixes).filter((f) => !seen.has(key(f)));
    for (const f of fires) seen.add(key(f));
    return fires;
  });
}
