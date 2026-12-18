// The runner UI's live log (`GET /api/live`): for each story in one of the runner's slots, the `claude -p` session its
// run worktree has open (a phase owner, the gate's fix, an auditor or a retro: the newest line of the worktree's
// tmp/state/full-runs.jsonl for that story with no `end`), and the last turns of that session's transcript, which
// Claude Code appends to `<config>/projects/<cwd slug>/<session>.jsonl` as the session goes. Under the `session`
// transport the session is a subagent of the driver session: its line's `session` is its launch request's id, and its
// transcript is the driver's `subagents/agent-<id>.jsonl` whose prompt names that request (`sessionTranscript`). Only
// the session's own transcript is read: its subagents' (leaves') turns are not shown, only the Agent call that started them and its result.
// A turn is one text, tool call or tool result, clipped to one line of at most `CLIP` characters.
import { closeSync, existsSync, openSync, readdirSync, readSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { readHead, REQUEST_SENTENCE } from "../hooks/launch-of.mjs";
import { parseJsonl, readJsonl } from "./jsonl.ts";
import { worktreePath } from "./run-queue-procs.ts";

/** How many turns a session shows. */
export const TURNS = 25;
/** The longest a turn's text runs before it is clipped. */
export const CLIP = 300;
/** How much of a transcript's end is read: enough for `TURNS` turns, as a big tool result is clipped anyway. */
const TAIL_BYTES = 1024 * 1024;

/** One turn: `text` is what the session wrote, `tool` a tool call, `result` a tool's answer. */
export type LiveTurn = { at: string | null; kind: "text" | "tool" | "result"; text: string; error?: boolean };

/** A slot's live session: `turns` is empty when its transcript is not found yet, with `note` saying so. */
export type LiveSession = { id: string; role: string | null; phase: string | null; session: string | null; start: string | null; turns: LiveTurn[]; note: string | null };

/** Collapses `text` to one line and clips it to `max` characters. */
export function clipLine(text: string, max = CLIP): string {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

/** A tool result's text: a string, or the text parts of an array. */
function resultText(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((part: { type?: string; text?: string }) => (part?.type === "text" ? (part.text ?? "") : part?.type ? `[${part.type}]` : "")).join(" ");
}

/** A tool call's line: its name and its input, the input's most telling key first when it has one. */
function toolText(name: string, input: unknown): string {
  if (input && typeof input === "object") {
    const fields = input as Record<string, unknown>;
    const key = ["description", "command", "file_path", "pattern", "prompt"].find((k) => typeof fields[k] === "string");
    if (key === "description" && typeof fields["command"] === "string") return `${name}: ${fields["description"]} · ${fields["command"]}`;
    if (key) return `${name}: ${String(fields[key])}`;
  }
  return `${name} ${JSON.stringify(input ?? {})}`;
}

/** One parsed line of a transcript. */
export type TranscriptEntry = { type?: string; timestamp?: string; isSidechain?: boolean; message?: { content?: unknown } };

/**
 * The `assistant` and `user` records of transcript records `entries` that are its own agent's, oldest first: a file
 * that holds records of its own leaves out those marked `isSidechain` (a subagent's, carried in its parent's file),
 * while a subagent's own file, every record of which is marked so, keeps them all.
 */
export function ownEntries(entries: readonly TranscriptEntry[]): TranscriptEntry[] {
  const turns = entries.filter((e) => e.type === "assistant" || e.type === "user");
  return turns.some((e) => !e.isSidechain) ? turns.filter((e) => !e.isSidechain) : turns;
}

/** The turns of transcript records `entries`, oldest first, its own agent's only (`ownEntries`). */
export function turnsOf(entries: TranscriptEntry[], max = CLIP): LiveTurn[] {
  const turns: LiveTurn[] = [];
  for (const entry of ownEntries(entries)) {
    const at = entry.timestamp ?? null;
    const content = entry.message?.content;
    // A user line with a string body (the prompt, a note the harness adds) is not a turn.
    if (!Array.isArray(content)) continue;
    for (const part of content as { type?: string; text?: string; name?: string; input?: unknown; content?: unknown; is_error?: boolean }[]) {
      if (part.type === "text" && entry.type === "assistant" && part.text?.trim()) turns.push({ at, kind: "text", text: clipLine(part.text, max) });
      else if (part.type === "tool_use") turns.push({ at, kind: "tool", text: clipLine(toolText(part.name ?? "?", part.input), max) });
      else if (part.type === "tool_result") turns.push({ at, kind: "result", text: clipLine(resultText(part.content), max), ...(part.is_error ? { error: true } : {}) });
    }
  }
  return turns;
}

/** The last `n` turns of the transcript at `file`, from at most its last `TAIL_BYTES`. */
export function lastTurns(file: string, n = TURNS, max = CLIP): LiveTurn[] {
  const size = statSync(file).size;
  const from = Math.max(0, size - TAIL_BYTES);
  const buf = Buffer.alloc(size - from);
  const fd = openSync(file, "r");
  try {
    readSync(fd, buf, 0, buf.length, from);
  } finally {
    closeSync(fd);
  }
  let text = buf.toString("utf8");
  // A read that starts mid-file starts mid-line: that first piece is dropped.
  if (from > 0) text = text.includes("\n") ? text.slice(text.indexOf("\n") + 1) : "";
  return turnsOf(parseJsonl<TranscriptEntry>(text, file), max).slice(-n);
}

/** Claude Code's folder of session transcripts: `$CLAUDE_CONFIG_DIR/projects`, or `~/.claude/projects`. */
export function projectsDir(env: NodeJS.ProcessEnv = process.env): string {
  return join(env["CLAUDE_CONFIG_DIR"] || join(homedir(), ".claude"), "projects");
}

/** Session `session`'s transcript under `projects`, in whichever working folder's subfolder holds it; null with none. */
export function transcriptPath(session: string, projects = projectsDir()): string | null {
  if (!existsSync(projects)) return null;
  for (const dir of readdirSync(projects)) {
    const file = join(projects, dir, `${session}.jsonl`);
    if (existsSync(file)) return file;
  }
  return null;
}

/** An open session line: its session (a launch request's id under the `session` transport), role, phase, start and transport. */
export type OpenSession = { session: string; role: string | null; phase: string | null; start: string | null; transport: "process" | "session" };

/** The open session line for story `id` in the runs file `file`: the newest with no `end`; null with none. */
export function openSession(file: string, id: string): OpenSession | null {
  if (!existsSync(file)) return null;
  const lines = readJsonl<{ session?: string; story?: string; proposal?: string; role?: string; phase?: string | number; start?: string; end?: string; transport?: string }>(file);
  for (const line of lines.reverse()) {
    if (line.story !== id && line.proposal !== `${id}.md`) continue;
    if (line.end || !line.session) continue;
    const transport = line.transport === "session" ? "session" : "process";
    return { session: line.session, role: line.role ?? null, phase: line.phase === undefined ? null : String(line.phase), start: line.start ?? null, transport };
  }
  return null;
}

/** Each launch request's agent transcript once found: it never moves while the agent runs. */
const agentFiles = new Map<string, string>();

/**
 * The transcript of the agent that runs launch request `request`: the `subagents/agent-<id>.jsonl` under a session
 * folder of a project folder of `projects` whose head names the request (`REQUEST_SENTENCE`); only files written since
 * `start` are opened. Null while none is found; a found one is kept (`agentFiles`).
 */
export function agentTranscript(request: string, start: string | null, projects = projectsDir()): string | null {
  const known = agentFiles.get(request);
  if (known && existsSync(known)) return known;
  if (!existsSync(projects)) return null;
  const since = start ? Date.parse(start) : 0;
  for (const dir of readdirSync(projects)) {
    const project = join(projects, dir);
    if (!statSync(project).isDirectory()) continue;
    for (const session of readdirSync(project)) {
      const folder = join(project, session, "subagents");
      if (!existsSync(folder)) continue;
      for (const name of readdirSync(folder)) {
        if (!/^agent-.+\.jsonl$/.test(name)) continue;
        const file = join(folder, name);
        if (statSync(file).mtimeMs < since) continue;
        const head: string | null = readHead(file);
        if (head === null || (REQUEST_SENTENCE as RegExp).exec(head)?.[1] !== request) continue;
        agentFiles.set(request, file);
        return file;
      }
    }
  }
  return null;
}

/** The transcript of open session `open`: a `claude -p` session's own file, or the agent's under the `session` transport. */
export function sessionTranscript(open: OpenSession, projects = projectsDir()): string | null {
  return open.transport === "session" ? agentTranscript(open.session, open.start, projects) : transcriptPath(open.session, projects);
}

/** The live session of each story `ids` names (the runner's slots), read from its run worktree under `root`. */
export function liveSessions(root: string, ids: readonly string[], projects = projectsDir()): LiveSession[] {
  return ids.map((id) => {
    const open = openSession(join(worktreePath(id, root), "tmp", "state", "full-runs.jsonl"), id);
    if (!open) return { id, role: null, phase: null, session: null, start: null, turns: [], note: "no session open" };
    const file = sessionTranscript(open, projects);
    const turns = file ? lastTurns(file) : [];
    const { transport: _transport, ...line } = open;
    return { id, ...line, turns, note: file ? null : "no transcript yet" };
  });
}
