// The runner UI's live readouts of a slot's phase from its transcripts (runner/docs/runner-ui.md#the-runner-ui):
// what the phase owner is doing now and for how long (`activityOf` and `callLabel` of its open call, and its open
// subagent's beside it), its last closed call and how it ended, its last line of text, its last finished check, when any of the story's transcripts was last written, and its context against the
// context hook's threshold. The owner's transcript is the one the **Live log** fold finds (`sessionTranscript`); its
// subagents' sit in `subagents/` beside it. Each transcript is read from its tail, as the context hook reads it, and
// its summary kept while the file's size stands, since the status poll reads it every few seconds. Runs no process.
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { contextTokens, DEFAULT_THRESHOLD } from "../hooks/count-calls.mjs";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { markerDir, markerPath } from "../hooks/context-threshold.mjs";
import { parseJsonl } from "./jsonl.ts";
import { activityOf, agentTitle, callLabel, checkVerdict, type CheckCommands, isCheck, type Activity, type ToolCall } from "./live-activity.ts";
import { openSession, ownEntries, projectsDir, sessionTranscript, type OpenSession } from "./live-log.ts";
import { checkoutsMemory, lockFiles, mergeWaitOf, phaseWaits, slotWaits, storyCheckouts, type LockWait } from "./live-locks.ts";
import type { Machine } from "./live-process.mjs";
import { worktreePath } from "./run-queue-procs.ts";
import type { RunnerLock } from "./runner-lock.ts";
import { QUERIES } from "./report-commands.ts";
import { PROJECT } from "./this-project.ts";

/** The project's own commands that only look something up, at the start of a command. */
const LOOKUP = new RegExp(`^${QUERIES}`);

/** How much of a transcript's end is read: the context hook's `TAIL_BYTES`. */
const TAIL_BYTES = 256 * 1024;
/** How long none of a story's transcripts is written before its slot shows `quiet for`. */
export const QUIET_MS = 15 * 60_000;

/** A finished check: its activity word, whether it passed (`checkVerdict`: null when its output does not say), when it ended, and the subagent type that ran it (null for the owner). */
export type LiveCheck = { word: Activity; passed: boolean | null; at: string; agent: string | null };

/** An open call, or none: its activity word, since when, its title (an Agent call's type and description) and its label (`callLabel`; null with none). */
export type LiveActivity = { word: Activity; since: string | null; title: string | null; label: string | null };

/** The last closed call: its activity word, its label, when its result came, and whether it passed (`checkVerdict` for a check; else false when its result is an error, null otherwise). */
export type LiveLast = { word: Activity; label: string | null; at: string | null; passed: boolean | null };

/** The last non-empty text block of the assistant, trimmed, and when it was written. */
export type LiveStep = { text: string; at: string | null };

/**
 * What one transcript's tail tells: its open call (the latest, null with none), its last closed call, its last text
 * block, its last entry's time, its last check, its context.
 */
export type TailSummary = {
  open: (LiveActivity & { description: string | null }) | null;
  last: LiveLast | null;
  step: LiveStep | null;
  lastAt: string | null;
  lastCheck: Omit<LiveCheck, "agent"> | null;
  context: number | null;
};

type Part = { type?: string; id?: string; tool_use_id?: string; name?: string; input?: unknown; content?: unknown; is_error?: boolean; text?: unknown };
type Entry = { type?: string; timestamp?: string; isSidechain?: boolean; message?: { content?: unknown } };

/** An Agent call's description, which its subagent's meta repeats. */
function agentDescription(input: unknown): string | null {
  const description = input && typeof input === "object" ? (input as Record<string, unknown>)["description"] : undefined;
  return typeof description === "string" ? description : null;
}

/** The project's checks as the page names them. */
const { quick, full, rerun } = PROJECT.checks;
const CHECK_COMMANDS: CheckCommands = [
  ...(quick ? [{ activity: "scoped verify" as const, command: quick.command }] : []),
  ...[full.command, ...(full.gate ?? [])].map((command) => ({ activity: "full verify" as const, command })),
  ...(rerun ? [{ activity: "tests" as const, command: rerun.command }] : []),
];

/** A Bash call's command, empty for any other input. */
function commandOf(input: unknown): string {
  const command = input && typeof input === "object" ? (input as Record<string, unknown>)["command"] : undefined;
  return typeof command === "string" ? command : "";
}

/** A tool result's text: its string, or its text blocks joined. */
function resultText(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((b: { type?: unknown; text?: unknown }) => (b && b.type === "text" && typeof b.text === "string" ? b.text : "")).join("\n");
}

/** The summary of transcript text `text` (`TailSummary`), its lines oldest first. */
export function summarize(text: string): TailSummary {
  const open = new Map<string, { call: ToolCall; at: string | null }>();
  let lastAt: string | null = null;
  let lastCheck: TailSummary["lastCheck"] = null;
  let last: LiveLast | null = null;
  let step: LiveStep | null = null;
  // A subagent's own transcript marks every record `isSidechain`: `ownEntries` keeps them there.
  for (const entry of ownEntries(parseJsonl<Entry>(text, "transcript"))) {
    const at = entry.timestamp ?? null;
    lastAt = at ?? lastAt;
    const content = entry.message?.content;
    if (!Array.isArray(content)) continue;
    for (const part of content as Part[]) {
      if (part.type === "text" && entry.type === "assistant" && typeof part.text === "string" && part.text.trim() !== "") step = { text: part.text.trim(), at };
      else if (part.type === "tool_use" && part.id) open.set(part.id, { call: { name: part.name ?? "?", input: part.input }, at });
      else if (part.type === "tool_result" && part.tool_use_id) {
        const call = open.get(part.tool_use_id);
        open.delete(part.tool_use_id);
        if (!call) continue;
        const word = activityOf(call.call, LOOKUP, CHECK_COMMANDS);
        const failed = part.is_error === true;
        const passed = isCheck(word) ? checkVerdict(resultText(part.content), failed, commandOf(call.call.input)) : failed ? false : null;
        last = { word, label: callLabel(call.call), at, passed };
        if (isCheck(word) && at) lastCheck = { word, passed, at };
      }
    }
  }
  const latest = [...open.values()].at(-1);
  const word = latest ? activityOf(latest.call, LOOKUP, CHECK_COMMANDS) : null;
  const agent = latest !== undefined && word === "subagent";
  const context: unknown = contextTokens(text);
  return {
    open:
      latest && word
        ? { word, since: latest.at, title: agent ? agentTitle(latest.call.input) : null, label: callLabel(latest.call), description: agent ? agentDescription(latest.call.input) : null }
        : null,
    last,
    step,
    lastAt,
    lastCheck,
    context: typeof context === "number" ? context : null,
  };
}

/** The last `TAIL_BYTES` of `file` as text, its cut first line dropped. */
function readTailText(file: string, size: number): string {
  const from = Math.max(0, size - TAIL_BYTES);
  const buf = Buffer.alloc(size - from);
  const fd = openSync(file, "r");
  try {
    readSync(fd, buf, 0, buf.length, from);
  } finally {
    closeSync(fd);
  }
  const text = buf.toString("utf8");
  return from > 0 ? text.slice(text.indexOf("\n") + 1) : text;
}

/** Each transcript's summary and the size it was read at. */
const summaries = new Map<string, { size: number; summary: TailSummary }>();

/** How many times a transcript's tail was read: a test's measure of the cache. */
export const tailReads = { count: 0 };

/** The summary of transcript `file` and when it was last written; the summary is read again only once its size changes. */
export function transcriptSummary(file: string): { summary: TailSummary; mtimeMs: number } {
  const stat = statSync(file);
  const kept = summaries.get(file);
  if (kept && kept.size === stat.size) return { summary: kept.summary, mtimeMs: stat.mtimeMs };
  tailReads.count++;
  const summary = summarize(readTailText(file, stat.size));
  summaries.set(file, { size: stat.size, summary });
  return { summary, mtimeMs: stat.mtimeMs };
}

/** A subagent transcript's `.meta.json`, the fields read here. */
type Meta = { agentType?: string; description?: string; parentAgentId?: string };

/**
 * The subagent transcripts of owner transcript `owner`, with their meta: a `claude -p` owner's are every file in
 * `<owner without .jsonl>/subagents/` that no other subagent started; an agent owner's (`agent-<id>.jsonl` in a
 * driver's `subagents/`) are the files beside it whose meta names it as their parent.
 */
export function subagentFiles(owner: string, agent: boolean): { file: string; meta: Meta }[] {
  const folder = agent ? dirname(owner) : join(owner.replace(/\.jsonl$/, ""), "subagents");
  if (!existsSync(folder)) return [];
  const ownerId = agent ? basename(owner).replace(/^agent-|\.jsonl$/g, "") : undefined;
  const found: { file: string; meta: Meta }[] = [];
  for (const name of readdirSync(folder)) {
    const m = /^agent-(.+)\.jsonl$/.exec(name);
    if (!m || m[1] === ownerId) continue;
    const metaFile = join(folder, `agent-${m[1]}.meta.json`);
    const meta = existsSync(metaFile) ? (JSON.parse(readFileSync(metaFile, "utf8")) as Meta) : {};
    if (meta.parentAgentId !== ownerId) continue;
    found.push({ file: join(folder, name), meta });
  }
  return found;
}

/** A subagent's open call (`thinking` with none) and its last closed call, with its agent type. */
export type LiveSub = LiveActivity & { type: string; last: LiveLast | null };

/**
 * A slot's readouts from its transcripts: its owner's open call (`thinking` with none) with its last closed call and
 * its open subagent's, and its owner's last text block (`step`); `activity` null when no transcript is found (`—`).
 */
export type TranscriptReadouts = {
  activity: (LiveActivity & { last: LiveLast | null; sub: LiveSub | null }) | null;
  step: LiveStep | null;
  lastCheck: LiveCheck | null;
  lastWriteMs: number | null;
  context: { tokens: number; limit: number; warned: boolean } | null;
};

/** What `transcriptReadouts` reads besides the transcripts: the main checkout, the projects folder and the settings' threshold. */
export type ReadoutEnv = { mainRoot: string; projects?: string; threshold?: number | null };

/** The context threshold of open session `open`: its launch request's `contextThreshold`, else `env.threshold`, else the hook's default. */
function thresholdOf(open: OpenSession, env: ReadoutEnv): number {
  if (open.transport === "session") {
    const file = join(env.mainRoot, "tmp", "state", "queues", "launches", `${open.session}.request.json`);
    if (existsSync(file)) {
      const limit = (JSON.parse(readFileSync(file, "utf8")) as { contextThreshold?: unknown }).contextThreshold;
      if (typeof limit === "number" && limit > 0) return limit;
    }
  }
  return env.threshold ?? (DEFAULT_THRESHOLD as number);
}

/**
 * Whether the context hook warned the owner of `open` (its marker): a `claude -p` owner's in its run worktree `wt`,
 * keyed by its session; an agent owner's in the driver's checkout, the main one, keyed by its agent id from `file`.
 */
function warnedOf(open: OpenSession, file: string, wt: string, env: ReadoutEnv): boolean {
  const agent = open.transport === "session";
  const key = agent ? basename(file).replace(/^agent-|\.jsonl$/g, "") : open.session;
  return existsSync(markerPath(markerDir(agent ? env.mainRoot : wt), key) as string);
}

/** Story `id`'s readouts from the transcripts of its open session in its run worktree under `env.mainRoot` (`TranscriptReadouts`). */
export function transcriptReadouts(id: string, env: ReadoutEnv): TranscriptReadouts {
  const wt = worktreePath(id, env.mainRoot);
  const open = openSession(join(wt, "tmp", "state", "full-runs.jsonl"), id);
  const file = open && sessionTranscript(open, env.projects ?? projectsDir());
  if (!open || !file || !existsSync(file)) return { activity: null, step: null, lastCheck: null, lastWriteMs: null, context: null };
  const own = transcriptSummary(file);
  const subs = subagentFiles(file, open.transport === "session").map(({ file: f, meta }) => ({ meta, ...transcriptSummary(f) }));
  const checks: LiveCheck[] = [
    ...(own.summary.lastCheck ? [{ ...own.summary.lastCheck, agent: null }] : []),
    ...subs.flatMap((s) => (s.summary.lastCheck ? [{ ...s.summary.lastCheck, agent: s.meta.agentType ?? "subagent" }] : [])),
  ];
  const lastCheck = checks.sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).at(-1) ?? null;
  const openCall = own.summary.open;
  const subOf = (): LiveSub | null => {
    if (openCall?.word !== "subagent") return null;
    const match = subs.filter((s) => s.meta.description === openCall.description).sort((a, b) => a.mtimeMs - b.mtimeMs).at(-1);
    if (!match) return null;
    const call = match.summary.open;
    return {
      type: match.meta.agentType ?? "subagent",
      word: call?.word ?? "thinking",
      since: call?.since ?? match.summary.lastAt,
      title: call?.title ?? null,
      label: call?.label ?? null,
      last: match.summary.last,
    };
  };
  const last = own.summary.last;
  const activity = openCall
    ? { word: openCall.word, since: openCall.since, title: openCall.title, label: openCall.label, last, sub: subOf() }
    : { word: "thinking" as const, since: own.summary.lastAt, title: null, label: null, last, sub: null };
  const tokens = own.summary.context;
  return {
    activity,
    step: own.summary.step,
    lastCheck,
    lastWriteMs: Math.max(own.mtimeMs, ...subs.map((s) => s.mtimeMs)),
    context: tokens === null ? null : { tokens, limit: thresholdOf(open, env), warned: warnedOf(open, file, wt, env) },
  };
}

/** A slot's live readouts as `/api/status` gives them (`slotLiveSchema` of runner-api.ts). */
export type SlotLive = {
  activity: TranscriptReadouts["activity"];
  step: LiveStep | null;
  lastCheck: LiveCheck | null;
  /** When the story's transcripts were last written, once that is `QUIET_MS` ago and none of its checkouts holds or waits on a lock; else null. */
  quietSince: string | null;
  context: TranscriptReadouts["context"];
  memory: ReturnType<typeof checkoutsMemory>;
  waits: LockWait[];
  phaseWaits: ReturnType<typeof phaseWaits>;
};

/** Story `id`'s live readouts at `now`, from its transcripts, its checkouts' lock files and samples, and runner lock `lock`. */
export function slotLive(id: string, lock: RunnerLock | null, now: number, env: ReadoutEnv & { procEnv?: NodeJS.ProcessEnv; machine?: Machine }): SlotLive {
  const read = transcriptReadouts(id, env);
  const checkouts = storyCheckouts(env.mainRoot, id);
  const files = lockFiles(env.mainRoot, env.procEnv);
  const slots = slotWaits(checkouts, files, env.machine);
  const merge = mergeWaitOf(lock, id, env.mainRoot);
  const waits = [...slots.waits, ...(merge ? [merge] : [])];
  const quiet = read.lastWriteMs !== null && now - read.lastWriteMs >= QUIET_MS && !slots.holds && waits.length === 0;
  const phaseAt = lock?.phaseAt?.[id];
  return {
    activity: read.activity,
    step: read.step,
    lastCheck: read.lastCheck,
    quietSince: quiet ? new Date(read.lastWriteMs!).toISOString() : null,
    context: read.context,
    memory: checkoutsMemory(env.mainRoot, checkouts, now, env.procEnv),
    waits,
    phaseWaits: phaseAt ? phaseWaits(files, checkouts, phaseAt) : null,
  };
}
