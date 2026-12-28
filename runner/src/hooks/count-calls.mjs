#!/usr/bin/env node
/**
 * PostToolUse hook on every tool: the context hook of a worker, a researcher or one of the project's own agents (`hooks.agents`)
 * (a leaf, a specialist, a research report). Wired in .claude/settings.json. The first time the agent's context passes the
 * context threshold, it tells the agent to stop at the next green point when more than half of its work is ahead, else
 * to finish the item it is on (a researcher: to stop reading and write its report), and report; it fires once per
 * agent. The threshold is the phase owner's, capped at WORKER_CAP: `PHASE_OWNER_CONTEXT` when the session's
 * environment sets it to a positive number (a `-p` phase owner's leaves inherit it), else the launch request's
 * `contextThreshold` of the owner subagent that started the agent (the session transport, launch-of.mjs), else
 * DEFAULT_THRESHOLD. context-threshold.mjs tells the phase owner itself.
 *
 * Acts only for the agent types in WARNED, keyed by the hook input's `agent_id`, with a marker file per agent under
 * tmp/cache/worker-context/. The context is input plus cache read plus cache write of the agent's latest call, read
 * from the tail of its transcript. Any other input (the main session, another agent type, no `agent_id`)
 * lets the call through silently: the hook never blocks. A crash, or a Bash call while the shell parser is missing,
 * prints its error and exits 2 (`failClosed`).
 *
 * For the agent types in COUNTED it also counts, under tmp/cache/idle-calls/, the calls since the agent last wrote a
 * file (`isWrite`). At IDLE calls with no write it says once per agent to write the first item now.
 *
 * For every agent type in WARNED it also says, once per agent (a marker under tmp/cache/long-turn/, logged as
 * `long-turn`), that a turn ran past the agent's prompt cache (`longTurnDue`).
 */
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../lib/tmp-paths.ts";
import { logFire } from "./fire-log.mjs";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { mainRoot, parentLaunchOf, transcriptPath } from "./launch-of.mjs";
import { hookSettings } from "./project-rules.mjs";
import { commandCall, commandsIn, npmRun, parserLoads, readCommand } from "./shell-read.mjs";

/**
 * The agent types the hook acts on, by the settings' `hooks`: `counted`, those of the idle nudge, which write items as
 * they go (one that reads whole pages first is none), and `warned`, those the context warning tells: the leaves, the
 * project's own agents, and a researcher, which writes its report at the end.
 */
export function agentTypes({ agents = [], wholePages = [] } = hookSettings()) {
  return { counted: new Set(["worker", ...agents.filter((type) => !wholePages.includes(type))]), warned: new Set(["worker", ...agents, "researcher"]) };
}
export const { counted: COUNTED, warned: WARNED } = agentTypes();

/** The environment variable that holds the context threshold in tokens; `npm run conduct` sets it for a phase owner. */
export const THRESHOLD_ENV = "PHASE_OWNER_CONTEXT";
/**
 * The context threshold when the variable is unset, empty or not a positive number: 300k tokens. The runner's
 * `contextThreshold` setting (runner/src/lib/run-queue-settings.ts, in thousands of tokens) and `npm run conduct`'s
 * `--context` default to it.
 */
export const DEFAULT_THRESHOLD = 300_000;
/** How much of the transcript's end the hook reads. */
export const TAIL_BYTES = 256 * 1024;
/** Calls with no write at which the once-per-agent idle nudge fires. */
export const IDLE = 20;
export const IDLE_TEXT =
  `You have made ${IDLE} tool calls and written nothing. Write and check your first item now from what you have read. ` +
  "If no item can be written yet, stop and report **left:** and **read:**.";

/** How long a subagent's prompt cache lasts, in milliseconds: a turn this long makes the next call write the context again. */
export const CACHE_MS = 5 * 60_000;

/** The text of the long-turn nudge for a turn of `ms` milliseconds. */
export function longTurnText(ms) {
  return (
    `This turn ran ${Math.floor(ms / 60_000)} minutes, past your 5-minute prompt cache, so your next call writes your whole context again. ` +
    "Bash calls in one message run one after another: keep the runs of one message under about 4 minutes in all, " +
    "and split a benchmark loop over several turns. Give a long check a Bash timeout of 175000 ms, whatever your prompt says, " +
    "so that it moves to the background, and wait for its result line in calls of at most 170 s."
  );
}

/** Commands that run the command among their arguments, where `writes` looks for a `sed -i` too. */
const RUNNERS = new Set(["xargs", "find", "sudo"]);

/** Whether redirect `redirect` writes a file: not to /dev/, another descriptor (`2>&1`, `>&-`) or a `>(…)`. */
function toFile({ op, target }) {
  if (!op.includes(">") || target === null) return false;
  return !/^(?:\/dev\/|>\()/.test(target.text) && !(op.endsWith("&") && /^(?:\d+-?|-)$/.test(target.text));
}

/** Whether command `command` of a Bash call writes a file: a redirect to one, `sed -i`, or `python3 -…` with `open(…, "w")` in its arguments or heredoc. */
function writes(command) {
  if (command.redirects.some(toFile)) return true;
  const call = commandCall(command);
  if (!call) return false;
  const sed = call.name === "sed" ? call.args : RUNNERS.has(call.name) ? call.args.slice(call.args.indexOf("sed") + 1 || Infinity) : [];
  if (sed.some((arg) => /^-[nErsuz]*i/.test(arg))) return true;
  if (!/^python3?$/.test(call.name) || !call.args[0]?.startsWith("-")) return false;
  const program = [...call.args, ...command.redirects.map((r) => r.body ?? r.target?.text ?? "")];
  return program.some((text) => /\bopen\([^)]*,\s*["'][wa]/.test(text));
}

/** Whether a tool call writes a file: `Edit`, `Write`, `MultiEdit`, `NotebookEdit`, or a `Bash` call with a command that does (`writes`). */
export function isWrite(toolName, toolInput) {
  if (["Edit", "Write", "MultiEdit", "NotebookEdit"].includes(toolName)) return true;
  const command = toolInput?.command;
  return toolName === "Bash" && typeof command === "string" && commandsIn(command).some(writes);
}

/**
 * Whether hook input `input` leaves the hook able to read a Bash command. Without the parser an earlier call's command,
 * read from the transcript on another tool's call, must not stop that call; a Bash call itself is blocked.
 */
export const canRead = (input) => input?.tool_name === "Bash" || parserLoads();

/** Reads the command of a Bash call's hook input `input`, so that a missing parser blocks the call before the hook writes a marker. */
export function readOwnCommand(input) {
  if (input?.tool_name === "Bash" && typeof input.tool_input?.command === "string") readCommand(input.tool_input.command);
}

/**
 * Count one call for `agentId` in `dir` toward the idle nudge: a write resets the count to 0. True
 * once, at the call that reaches IDLE with no write; after that the file holds `fired` for good.
 */
export function idleDue(dir, agentId, wrote) {
  const file = join(dir, agentId.replace(/[^A-Za-z0-9_-]/g, "_"));
  let state = "";
  try {
    state = readFileSync(file, "utf8");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    state = ""; // no file yet: this agent's first counted call
  }
  if (state === "fired") return false;
  const n = wrote ? 0 : (Number.parseInt(state, 10) || 0) + 1;
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, n >= IDLE ? "fired" : String(n));
  return n >= IDLE;
}

/** The worker's transcript file from the hook input (launch-of.mjs owns it). */
export { transcriptPath };

/** The last `TAIL_BYTES` of `file` as text, or null when the file does not exist yet; any other read error throws. */
export function readTail(file) {
  let fd;
  try {
    fd = openSync(file, "r");
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
  try {
    const size = fstatSync(fd).size;
    const length = Math.min(size, TAIL_BYTES);
    const buf = Buffer.alloc(length);
    readSync(fd, buf, 0, length, size - length);
    return buf.toString("utf8");
  } finally {
    closeSync(fd);
  }
}

/**
 * The context size of one transcript entry: `input_tokens + cache_read_input_tokens + cache_creation_input_tokens` of an
 * assistant message's `usage`, or null when the entry is no assistant message with one.
 */
function entryContext(entry) {
  if (entry?.type !== "assistant") return null;
  const usage = entry?.message?.usage;
  if (!usage || typeof usage !== "object") return null;
  const parts = [usage.input_tokens, usage.cache_read_input_tokens, usage.cache_creation_input_tokens];
  if (!parts.some((p) => typeof p === "number")) return null;
  return parts.reduce((sum, p) => sum + (typeof p === "number" ? p : 0), 0);
}

/**
 * The context size from a transcript's tail text: entryContext of the last assistant message with a `usage`, or null
 * when none has one. Lines that do not parse (the tail's first line may be cut) are skipped.
 */
export function contextTokens(tail) {
  if (typeof tail !== "string") return null;
  const lines = tail.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      continue; // the tail's first line may be cut
    }
    const size = entryContext(entry);
    if (size !== null) return size;
  }
  return null;
}

/**
 * The largest context of any one call in a whole transcript, by contextTokens' measure: the most entryContext gives
 * among `lines`, each a JSON record (`readTranscriptLines`), or null when no assistant message has a `usage`.
 */
export function peakContextTokens(lines) {
  let peak = null;
  for (const line of lines) {
    const size = entryContext(JSON.parse(line));
    if (size !== null && (peak === null || size > peak)) peak = size;
  }
  return peak;
}

/**
 * The most context a leaf, specialist or researcher runs to before its warning: 200k tokens, whatever its owner's
 * threshold. A leaf that stops early costs a continuation, whose fresh context is far cheaper than calls past 200k.
 */
export const WORKER_CAP = 200_000;

/**
 * The threshold a worker gets: the smaller of WORKER_CAP and what it inherits, on every path. It inherits
 * `THRESHOLD_ENV` in `env` when it is a positive number (a `-p` owner's leaves); else, for a leaf of an owner that runs
 * as a subagent of the driver session, its owner's launch request's `contextThreshold` (`parentLaunchOf`, read from
 * the main checkout `root`); else DEFAULT_THRESHOLD.
 */
export function workerThreshold(env, input = null, root = null) {
  return Math.min(WORKER_CAP, inheritedThreshold(env, input, root));
}

/** The threshold a worker inherits before WORKER_CAP, by `workerThreshold`'s paths. */
function inheritedThreshold(env, input, root) {
  const n = Number(env?.[THRESHOLD_ENV]);
  if (Number.isFinite(n) && n > 0) return n;
  const owner = input && root ? parentLaunchOf(input, root)?.contextThreshold : null;
  return typeof owner === "number" && owner > 0 ? owner : DEFAULT_THRESHOLD;
}

/**
 * The text an agent of type `type` gets, naming its context and the threshold. A leaf or specialist with more than
 * half of its work still ahead stops at the next green point; one nearer its end finishes the item it is on, since a
 * continuation would read its files again.
 */
export function workerWarning(context, limit, type = "worker") {
  const head = `Your context is at ${Math.round(context / 1000)}k tokens, past the context threshold of ${Math.round(limit / 1000)}k. `;
  if (type === "researcher") {
    return (
      head +
      "Stop reading: write the report with what you have, and list what you did not cover under **Not covered**, " +
      "with the sources you would read next."
    );
  }
  return (
    head +
    "If more than half of your work is still ahead, stop at the next green point; otherwise finish the item you are on. " +
    "Start no new one; then leave the tree green and report done, **left:** (as steps), " +
    "**read:** (file ranges and what you found there) and files touched."
  );
}

/**
 * The context warning due for hook input `input` in the environment `env`, or null: null for any agent type not in
 * WARNED, a context under the threshold or unknown, and an agent already told (its marker in `dir`). `context` reads
 * the agent's context from its transcript path; a warning writes the marker.
 */
export function contextDue(input, env, dir, context = (file) => contextTokens(readTail(file))) {
  const agentId = input?.agent_id;
  if (typeof agentId !== "string" || !agentId || !WARNED.has(input?.agent_type ?? "")) return null;
  const marker = join(dir, agentId.replace(/[^A-Za-z0-9_-]/g, "_"));
  if (existsSync(marker)) return null;
  const file = transcriptPath(input);
  const tokens = file ? context(file) : null;
  const limit = workerThreshold(env, input, mainRoot(input, env));
  if (typeof tokens !== "number" || tokens < limit) return null;
  mkdirSync(dir, { recursive: true });
  writeFileSync(marker, `${new Date().toISOString()} ${tokens}\n`);
  return workerWarning(tokens, limit, input.agent_type);
}

/**
 * The turn a transcript's tail ends in: `at`, the time of its latest assistant entry in milliseconds, and `calls`, the
 * tool calls of that entry's message (one entry each, with one message id). Null when no assistant entry has a time.
 */
export function latestTurn(tail) {
  if (typeof tail !== "string") return null;
  let turn = null;
  for (const line of tail.split("\n")) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      continue; // the tail's first line may be cut
    }
    const at = entry?.type === "assistant" ? Date.parse(entry.timestamp) : NaN;
    if (Number.isNaN(at)) continue;
    const id = entry.message?.id;
    const content = Array.isArray(entry.message?.content) ? entry.message.content : [];
    const before = turn && id !== undefined && turn.id === id ? turn.calls : [];
    turn = { id, at, calls: [...before, ...content.filter((block) => block?.type === "tool_use")] };
  }
  return turn && { at: turn.at, calls: turn.calls };
}

/**
 * Whether a turn's calls are one wait the agent cannot split: a single Bash call that runs one `npm run` or `npm test`,
 * after any `cd`. A call whose `timeout` is past CACHE_MS is none: a shorter one would have moved it to the background.
 */
export function isSingleCheck(calls) {
  const command = calls.length === 1 && calls[0].name === "Bash" ? calls[0].input?.command : null;
  if (typeof command !== "string" || calls[0].input.timeout > CACHE_MS) return false;
  const { commands, error } = readCommand(command);
  const statements = commands.filter((c) => c.op !== "|" && commandCall(c)?.name !== "cd");
  return error === null && statements.length === 1 && npmRun(statements[0]) !== null;
}

/**
 * The long-turn nudge due for hook input `input` at the time `now`, or null: null for an agent type not in WARNED, an
 * agent already told (its marker in `dir`), a turn under CACHE_MS or of unknown length, a turn whose command cannot be
 * read (`canRead`), and a single check (`isSingleCheck`). A nudge writes the marker.
 */
export function longTurnDue(input, dir, now = Date.now()) {
  const agentId = input?.agent_id;
  if (typeof agentId !== "string" || !agentId || !WARNED.has(input?.agent_type ?? "")) return null;
  const marker = join(dir, agentId.replace(/[^A-Za-z0-9_-]/g, "_"));
  if (existsSync(marker)) return null;
  const file = transcriptPath(input);
  const turn = file ? latestTurn(readTail(file)) : null;
  if (!turn || now - turn.at < CACHE_MS || !canRead(input) || isSingleCheck(turn.calls)) return null;
  mkdirSync(dir, { recursive: true });
  writeFileSync(marker, `${new Date(now).toISOString()} ${now - turn.at}\n`);
  return longTurnText(now - turn.at);
}

/** The marker folders of the three nudges. */
const MARKERS = { context: tmpPath("cache", "worker-context"), idle: tmpPath("cache", "idle-calls"), longTurn: tmpPath("cache", "long-turn") };

/**
 * The text the hook gives the agent of hook input `input` at the time `now`, or null: the idle nudge, the context
 * warning and the long-turn nudge, those that are due, each logged as a fire. `dirs` holds the marker folders.
 */
export function nudgeFor(input, env, dirs = MARKERS, now = Date.now()) {
  const agentId = input?.agent_id;
  if (typeof agentId !== "string" || !agentId || !WARNED.has(input?.agent_type ?? "")) return null;
  let text = contextDue(input, env, dirs.context);
  if (text) logFire("count-calls", "nudge", input);
  if (COUNTED.has(input.agent_type) && idleDue(dirs.idle, agentId, isWrite(input?.tool_name, input?.tool_input))) {
    logFire("count-calls-idle", "nudge", input);
    text = text ? `${IDLE_TEXT} ${text}` : IDLE_TEXT;
  }
  const longTurn = longTurnDue(input, dirs.longTurn, now);
  if (longTurn) {
    logFire("long-turn", "nudge", input);
    text = text ? `${text} ${longTurn}` : longTurn;
  }
  return text;
}

function main() {
  const input = hookInput();
  readOwnCommand(input);
  const text = nudgeFor(input, process.env);
  if (text) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  failClosed(main);
}
