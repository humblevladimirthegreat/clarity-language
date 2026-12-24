/**
 * The launch request of a phase owner that runs as a subagent of the driver session (the run key `transport`
 * `session`, docs/meta/procedures/driver-session.md#the-driver-session): what stands in for the `PHASE_OWNER_CONTEXT` and
 * `MODEL_OVERRIDES` a `-p` owner has in its environment, since a subagent shares the driver's. Not a hook itself:
 * context-threshold.mjs and model-override.mjs read it.
 *
 * A hook input is a phase-owner subagent's when its `agent_type` is `phase-owner` and it has an `agent_id`. Its prompt,
 * the first user message of its own transcript, names its request (``Your launch request is `<id>`.``); the hook reads
 * only the transcript's head for it, then the request file under the main checkout's tmp/state/queues/launches/
 * (scripts/lib/launch-requests.ts writes it). Plain `JSON.parse`, no schema, to keep the hooks fast.
 */
import { closeSync, openSync, readFileSync, readSync } from "node:fs";
import { dirname, join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";

/**
 * A subagent's transcript file from the hook input: `agent_transcript_path` when given, else
 * `<transcript_path without .jsonl>/subagents/agent-<agent_id>.jsonl` (this project's layout), else null.
 * count-calls.mjs re-exports it.
 */
export function transcriptPath(input) {
  const direct = input?.agent_transcript_path;
  if (typeof direct === "string" && direct) return direct;
  const session = input?.transcript_path;
  const agentId = input?.agent_id;
  if (typeof session !== "string" || !session || typeof agentId !== "string" || !agentId) return null;
  return join(session.replace(/\.jsonl$/, ""), "subagents", `agent-${agentId}.jsonl`);
}

/** How much of the transcript's start the lookup reads: the prompt is its first line. */
export const HEAD_BYTES = 32 * 1024;
/** The sentence of a launched agent's prompt that names its request, with the id as `REQUEST_ID` allows it. */
export const REQUEST_SENTENCE = /Your launch request is `([a-z0-9][a-z0-9._-]*)`\./i;

/** The first `HEAD_BYTES` of `file` as text, or null when it cannot be read (not written yet, or gone). */
export function readHead(file) {
  let fd;
  try {
    fd = openSync(file, "r");
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
  try {
    const buf = Buffer.alloc(HEAD_BYTES);
    const length = readSync(fd, buf, 0, HEAD_BYTES, 0);
    return buf.subarray(0, length).toString("utf8");
  } finally {
    closeSync(fd);
  }
}

/** The main checkout's root for hook input `input` in the environment `env`: the project folder, else the session's. */
export function mainRoot(input, env) {
  return env?.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd();
}

/** Whether hook input `input` comes from a phase owner that runs as a subagent. */
export function isOwnerSubagent(input) {
  return input?.agent_type === "phase-owner" && typeof input?.agent_id === "string" && input.agent_id !== "";
}

/**
 * The launch request of the phase-owner subagent of hook input `input`, from the main checkout `root`, or null: for
 * any other caller (a `-p` owner, a leaf, a main session), a transcript that names no request, and a request file that
 * is gone (its launch has ended).
 */
export function launchOf(input, root) {
  if (!isOwnerSubagent(input) || typeof root !== "string" || !root) return null;
  const file = transcriptPath(input);
  const id = file ? REQUEST_SENTENCE.exec(readHead(file) ?? "")?.[1] : undefined;
  if (!id) return null;
  let text;
  try {
    text = readFileSync(join(root, tmpRel("state", "queues", "launches"), `${id}.request.json`), "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
  return JSON.parse(text); // written whole by a rename, so a file that is no JSON is a bug, and throws
}

/** The `parentAgentId` of a subagent transcript's `.meta.json`, or null when it has none, is missing or is not JSON yet. */
function parentAgentOf(file) {
  let text;
  try {
    text = readFileSync(file.replace(/\.jsonl$/, ".meta.json"), "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
  try {
    const parent = JSON.parse(text)?.parentAgentId;
    return typeof parent === "string" && parent ? parent : null;
  } catch (error) {
    // fallback: Claude Code writes the meta file, which a hook may read before it is whole; it reads as no parent
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

/**
 * The launch request of the phase-owner subagent that started the subagent of hook input `input` (a leaf), from the
 * main checkout `root`, or null: the leaf's `.meta.json` names its parent agent, whose transcript beside it `launchOf`
 * reads. Null for a leaf of a `-p` owner (whose agent has no parent), and for any parent that is no launched owner.
 */
export function parentLaunchOf(input, root) {
  const file = transcriptPath(input);
  if (!file || typeof root !== "string" || !root) return null;
  const parent = parentAgentOf(file);
  if (!parent) return null;
  return launchOf({ agent_type: "phase-owner", agent_id: parent, agent_transcript_path: join(dirname(file), `agent-${parent}.jsonl`) }, root);
}
