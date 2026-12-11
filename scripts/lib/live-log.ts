// The runner UI's live log (`GET /api/live`): for each story in one of the runner's slots, the `claude -p` session its
// run worktree has open (a phase owner, the gate's fix, an auditor or a retro: the newest line of the worktree's
// tmp/state/full-runs.jsonl for that story with no `end`), and the last turns of that session's transcript, which
// Claude Code appends to `<config>/projects/<cwd slug>/<session>.jsonl` as the session goes. Only the session's own
// transcript is read: its subagents' (leaves') turns are not shown, only the Agent call that started them and its result.
// A turn is one text, tool call or tool result, clipped to one line of at most `CLIP` characters.
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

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

/** The turns of transcript lines `lines` (JSON per line; a line that does not parse is skipped), oldest first. */
export function turnsOf(lines: string[], max = CLIP): LiveTurn[] {
  const turns: LiveTurn[] = [];
  for (const raw of lines) {
    let entry: { type?: string; timestamp?: string; isSidechain?: boolean; message?: { content?: unknown } };
    try {
      entry = JSON.parse(raw);
    } catch {
      continue;
    }
    if ((entry.type !== "assistant" && entry.type !== "user") || entry.isSidechain) continue;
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
  const lines = buf.toString("utf8").split("\n");
  // A read that starts mid-file starts mid-line: that first piece is dropped.
  if (from > 0) lines.shift();
  return turnsOf(lines.filter((l) => l.trim() !== ""), max).slice(-n);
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

/** The open session line for story `id` in the runs file `file`: the newest with no `end`; null with none. */
export function openSession(file: string, id: string): { session: string; role: string | null; phase: string | null; start: string | null } | null {
  if (!existsSync(file)) return null;
  const lines = readFileSync(file, "utf8").split("\n").filter((l) => l.trim() !== "");
  for (let i = lines.length - 1; i >= 0; i--) {
    let line: { session?: string; story?: string; proposal?: string; role?: string; phase?: string | number; start?: string; end?: string };
    try {
      line = JSON.parse(lines[i]!);
    } catch {
      continue;
    }
    if (line.story !== id && line.proposal !== `${id}.md`) continue;
    if (line.end || !line.session) continue;
    return { session: line.session, role: line.role ?? null, phase: line.phase === undefined ? null : String(line.phase), start: line.start ?? null };
  }
  return null;
}

/** The live session of each story `ids` names (the runner's slots), read from its run worktree under `root`. */
export function liveSessions(root: string, ids: readonly string[], projects = projectsDir()): LiveSession[] {
  return ids.map((id) => {
    const open = openSession(join(worktreePath(id, root), "tmp", "state", "full-runs.jsonl"), id);
    if (!open) return { id, role: null, phase: null, session: null, start: null, turns: [], note: "no session open" };
    const file = transcriptPath(open.session, projects);
    const turns = file ? lastTurns(file) : [];
    return { id, ...open, turns, note: file ? null : "no transcript yet" };
  });
}
