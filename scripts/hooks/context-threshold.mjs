#!/usr/bin/env node
/**
 * PostToolUse hook on every tool: the context hook of a phase owner (docs/meta/procedures/queues.md, the context
 * hook). Wired in .claude/settings.json. The first time the owner's context passes the context threshold, it tells
 * the owner to finish the cluster it is in and hand off; it fires once per owner.
 *
 * Its context notes act only in a phase owner's calls. A `-p` owner is a main session whose environment has
 * `PHASE_OWNER_CONTEXT`, which `npm run conduct` sets from the runner's `contextThreshold` setting (an empty or
 * unreadable value means DEFAULT_THRESHOLD). An owner that runs as a subagent of the driver session (the run key
 * `transport` `session`) is a call whose `agent_type` is `phase-owner`, with an `agent_id`: its threshold is its
 * launch request's `contextThreshold` (launch-of.mjs; null gives no notes). Any other call with an `agent_id` comes
 * from a leaf or a specialist, which count-calls.mjs tells instead. The context is input plus cache read plus cache
 * write of the owner's latest call, read from the tail of its transcript (a subagent's own) as count-calls.mjs reads a
 * worker's. A marker file per owner under tmp/cache/context-threshold/ keeps it to once: named by the session id of a
 * `-p` owner, and by the agent id of a subagent owner, since every owner of one driver session shares its session id.
 *
 * After each commit the owner makes below the threshold, it also reports the context and what is left of the
 * threshold, since a commit ends a cluster and the owner sizes the next one against that (`outline --cluster`). A
 * commit is told by the checkout's HEAD, which a script's `git commit` moves too, and by the command only where the
 * hook does not know the owner's checkout (`committed`).
 *
 * At the CHAIN-th turn in a row in which a main session (a phase owner's or an interactive one), a phase-owner
 * subagent, or a worker or researcher subagent made one small lookup, it tells it to issue independent lookups in one
 * turn, and logs the fire as `lookup-chain`; it never denies. It fires up to twice per session (per agent id for a
 * subagent), the second at least 15 calls after the first, and for a worker or researcher not before its 10th call
 * (`chainDue`). No other subagent gets it.
 *
 * Any other input lets the call through silently: the hook never blocks. A crash prints its error and exits 2 (`failClosed`).
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath, tmpRel } from "../../src/tmp-paths.ts";
import { contextTokens, DEFAULT_THRESHOLD, isWrite, readTail, THRESHOLD_ENV, transcriptPath } from "./count-calls.mjs";
import { segments, unquote, WRAPPERS } from "./deny-run-queue.mjs";
import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";
import { isOwnerSubagent, launchOf, mainRoot } from "./launch-of.mjs";

/**
 * The environment variable that marks a phase owner's session and holds its threshold in tokens, and the threshold
 * when it is set but empty or not a positive number; count-calls.mjs owns both, since it gives a worker the same one.
 */
export { DEFAULT_THRESHOLD, THRESHOLD_ENV };

/** The tier and folder under a checkout's `tmp/` that holds the warning's markers: `tmp/cache/context-threshold/`. */
const MARKERS = ["cache", "context-threshold"];

/**
 * The folder of the warning's markers in the checkout at `root`: its `tmp/cache/context-threshold/`. The hook writes
 * them in its own checkout's, `$CLAUDE_PROJECT_DIR`'s: a `-p` owner's run worktree, or the driver session's checkout
 * for an owner that runs as its subagent.
 */
export function markerDir(root) {
  return join(root, tmpRel(...MARKERS));
}

/** The marker file of owner `key` (a `-p` owner's session id, a subagent owner's agent id) in marker folder `dir`. */
export function markerPath(dir, key) {
  return join(dir, key.replace(/[^A-Za-z0-9_-]/g, "_"));
}

/** The threshold `env` sets, or null when the session is no phase owner's. */
export function threshold(env) {
  const raw = env?.[THRESHOLD_ENV];
  if (raw === undefined) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_THRESHOLD;
}

/**
 * The phase owner that hook input `input` in the environment `env` comes from, or null when it is none: its
 * threshold `limit`, the `key` its marker is named by, its transcript `file`, and the `checkout` it works in (its
 * session's folder, or the `cwd` of a subagent's request). A `-p` owner is a main session
 * whose environment sets the threshold, keyed by its session id; a phase-owner subagent takes its request's
 * `contextThreshold` (none when null) and is keyed by its agent id, since every owner of one driver session shares the
 * session id. A `key` may be missing (a `-p` input with no `session_id`), which only the commit report allows.
 */
export function owner(input, env) {
  if (isOwnerSubagent(input)) {
    const request = launchOf(input, mainRoot(input, env));
    const limit = request?.contextThreshold;
    const file = transcriptPath(input);
    return typeof limit === "number" && limit > 0 && file ? { limit, key: input.agent_id, file, checkout: request.cwd } : null;
  }
  const limit = threshold(env);
  if (limit === null || (typeof input?.agent_id === "string" && input.agent_id)) return null;
  const file = input?.transcript_path;
  if (typeof file !== "string" || !file) return null;
  const session = input?.session_id;
  return { limit, key: typeof session === "string" && session ? session : undefined, file, checkout: input.cwd };
}

/** The text the owner gets, naming its context and the threshold. */
export function warning(context, limit) {
  return (
    `Your context is at ${Math.round(context / 1000)}k tokens, past the context threshold of ${Math.round(limit / 1000)}k. ` +
    "Hand off at a cluster boundary: finish the cluster you are in, run its tests, commit, rewrite the handoff, and stop. " +
    "Open no file of another cluster."
  );
}

/**
 * The warning due for hook input `input` in the environment `env`, or null: null for a call that is no phase
 * owner's (`owner`), a context under the threshold or unknown, and an owner already told (its marker in `dir`).
 * `context` reads the owner's context from its transcript path; a warning writes the marker.
 */
export function due(input, env, dir, context = (file) => contextTokens(readTail(file))) {
  const found = owner(input, env);
  if (!found?.key) return null;
  const { limit, key, file } = found;
  const marker = markerPath(dir, key);
  if (existsSync(marker)) return null;
  const tokens = context(file);
  if (typeof tokens !== "number" || tokens < limit) return null;
  mkdirSync(dir, { recursive: true });
  writeFileSync(marker, `${new Date().toISOString()} ${tokens}\n`);
  return warning(tokens, limit);
}

/** Whether Bash hook input `input` runs `git commit` (with any `-C DIR` before it). */
export function isCommit(input) {
  const command = input?.tool_name === "Bash" ? input?.tool_input?.command : undefined;
  return typeof command === "string" && /\bgit(?:\s+-C\s+\S+)*\s+commit(?![\w-])/.test(command);
}

/**
 * The last move of HEAD in the checkout that holds folder `cwd`, from its reflog: the commit it moved to, and whether
 * a commit moved it (a cherry-pick's and a revert's too) rather than a checkout, a reset or a rebase. Null when no
 * checkout holds `cwd` or its HEAD has no reflog.
 */
export function lastMove(cwd) {
  let root = resolve(cwd);
  while (!existsSync(join(root, ".git"))) {
    if (dirname(root) === root) return null;
    root = dirname(root);
  }
  const dot = join(root, ".git");
  // In a worktree `.git` is a file that names its git folder.
  const gitDir = statSync(dot).isDirectory() ? dot : resolve(root, readFileSync(dot, "utf8").replace(/^gitdir:/, "").trim());
  const log = join(gitDir, "logs", "HEAD");
  if (!existsSync(log)) return null;
  const move = /^\S+ (\S+) [^\t]*\t(.*)$/.exec(readFileSync(log, "utf8").trimEnd().split("\n").at(-1));
  return move && { sha: move[1], commit: /^(?:commit|cherry-pick|revert)\b/.test(move[2]) };
}

/**
 * Whether Bash hook input `input` of an owner (`owner`) made a commit: the HEAD of its `checkout` (`lastMove`) moved by
 * a commit since the owner's last Bash call, whose HEAD a file in `dir` holds. The command's own text (`isCommit`)
 * decides at the owner's first Bash call, and for an owner with no `key` or no checkout to read.
 */
function committed(input, { key, checkout }, dir) {
  if (input?.tool_name !== "Bash") return false;
  const move = key && typeof checkout === "string" ? lastMove(checkout) : null;
  if (!move) return isCommit(input);
  const seenFile = markerPath(dir, `${key}-head`);
  const seen = existsSync(seenFile) ? readFileSync(seenFile, "utf8") : null;
  if (seen === move.sha) return false;
  mkdirSync(dir, { recursive: true });
  writeFileSync(seenFile, move.sha);
  return move.commit && (seen !== null || isCommit(input));
}

/** The text the owner gets after a commit: its context, the threshold, and what is left for the next cluster. */
export function commitReport(context, limit) {
  const k = (n) => `${Math.round(n / 1000)}k`;
  return (
    `Context after this commit: ${k(context)} tokens, ${k(limit - context)} left before the context threshold of ${k(limit)}. ` +
    "Before you start the next cluster, size it with `npm run -s outline -- --cluster PATH[:START-END] …`; if its size is more than what is left, hand off now."
  );
}

/**
 * The commit report due for hook input `input` in the environment `env`, or null: only for a phase owner's own
 * commit (`committed`, whose state is in `dir`) under the threshold (past it, the warning of `due` has been given).
 */
export function commitDue(input, env, dir, context = (file) => contextTokens(readTail(file))) {
  const found = owner(input, env);
  if (!found || !committed(input, found, dir)) return null;
  const { limit, file } = found;
  const tokens = context(file);
  if (typeof tokens !== "number" || tokens >= limit) return null;
  return commitReport(tokens, limit);
}

/** Turns in a row of one small lookup at which the lookup-chain nudge fires. */
export const CHAIN = 3;
/** A lookup's result is small under this many characters, about 2k tokens. */
export const SMALL_RESULT = 8000;
const LOOKUPS = new Set(["Bash", "Read", "Grep"]);
export const CHAIN_TEXT =
  "Your last three turns each made one small lookup. Issue lookups that do not depend on each other in one turn, " +
  "as parallel calls or one chained command. Each extra turn re-reads your whole context.";

/** The size in characters of a tool result's content (a string or text blocks), or null. */
function resultSize(content) {
  if (typeof content === "string") return content.length;
  if (!Array.isArray(content)) return null;
  return content.reduce((n, block) => n + (typeof block?.text === "string" ? block.text.length : 0), 0);
}

/**
 * The size in characters of the text in hook input's `tool_response`, as the transcript's result would hold it, not
 * its JSON, whose escapes and wrapping can pass SMALL_RESULT where the text does not: a Bash call's `stdout` and
 * `stderr`, a Read's `file.content`, a Grep's `content` or `filenames`, or content blocks; the JSON only for a shape
 * with none of these. Null when there is no response.
 */
export function responseSize(response) {
  if (response === undefined || response === null) return null;
  if (typeof response !== "object" || Array.isArray(response)) return resultSize(response) ?? JSON.stringify(response).length;
  if (typeof response.stdout === "string" || typeof response.stderr === "string") {
    return (response.stdout?.length ?? 0) + (response.stderr?.length ?? 0);
  }
  if (typeof response.file?.content === "string") return response.file.content.length;
  const content = resultSize(response.content);
  if (content !== null) return content;
  if (Array.isArray(response.filenames)) return response.filenames.join("\n").length;
  return JSON.stringify(response).length;
}

/**
 * Whether lookup `call` is part of an owner's fixed opening, not a chain of lookups: a Read of its launch prompt
 * (`tmp/state/queues/launches/`), a `procedure` call, or a lookup of a saved tool output (`tool-results/`).
 */
function isOpening(call) {
  const target = call.name === "Bash" ? call.input?.command : call.input?.file_path ?? call.input?.path;
  if (typeof target !== "string") return false;
  if (call.name === "Read" && target.includes("tmp/state/queues/launches/")) return true;
  if (call.name === "Bash" && /\bnpm run (?:-s )?procedure\b/.test(target)) return true;
  return target.includes("tool-results/");
}

/**
 * Whether Bash call `call` closes a piece of work, so it is no lookup: it stages, commits, removes or moves with git, runs
 * `npm test` or `verify`, or runs an npm script with `--write`. `segments` splits the command as the shell does, so a
 * `grep "git commit"` stays a lookup; a leading `NAME=value` or wrapper (`timeout 300`) is passed over.
 */
function isClosing(call) {
  const command = call.name === "Bash" ? call.input?.command : undefined;
  if (typeof command !== "string") return false;
  return segments(command).some((raw) => {
    const start = raw.findIndex((w) => !WRAPPERS.has(w) && !/^\w+=|^-|^\d+[smh]?$/.test(w));
    if (start < 0) return false;
    const words = raw.slice(start).map(unquote);
    if (words[0] === "git") {
      let at = 1;
      while (words[at] === "-C" || words[at] === "-c") at += 2;
      return /^(?:add|commit|rm|mv)$/.test(words[at] ?? "");
    }
    if (words[0] !== "npm") return false;
    if (words[1] === "test") return true;
    if (words[1] !== "run") return false;
    return words.slice(2).find((w) => !w.startsWith("-")) === "verify" || words.includes("--write");
  });
}

/**
 * The turns in a row, ending with the latest in transcript tail `tail`, in which the session made exactly one Bash,
 * Read or Grep call that wrote nothing and got back under SMALL_RESULT characters. A turn is one assistant message id.
 * An opening turn (`isOpening`) or a closing one (`isClosing`) ends the chain, so the nudge waits for a real one.
 * The hook input `current` gives the latest call's result, sized by `responseSize`, when the transcript does not hold
 * it yet: the hook runs before that result's line is written, while the earlier results are in the tail.
 */
export function lookupChain(tail, current) {
  if (typeof tail !== "string") return 0;
  const turns = new Map();
  const sizes = new Map();
  for (const line of tail.split("\n")) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      continue; // the tail's first line may be cut, and its last may be empty
    }
    const content = entry?.message?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (entry.type === "assistant" && block?.type === "tool_use") {
        const id = entry.message.id ?? entry.uuid;
        turns.set(id, [...(turns.get(id) ?? []), block]);
      } else if (entry.type === "user" && block?.type === "tool_result") sizes.set(block.tool_use_id, resultSize(block.content));
    }
  }
  if (typeof current?.tool_use_id === "string" && !sizes.has(current.tool_use_id) && current.tool_response !== undefined) {
    sizes.set(current.tool_use_id, responseSize(current.tool_response));
  }
  let count = 0;
  for (const calls of [...turns.values()].reverse()) {
    const size = calls.length === 1 ? sizes.get(calls[0].id) : null;
    if (typeof size !== "number" || size >= SMALL_RESULT || !LOOKUPS.has(calls[0].name) || isWrite(calls[0].name, calls[0].input) || isOpening(calls[0]) || isClosing(calls[0])) break;
    count++;
  }
  return count;
}

/** Fires of the lookup-chain nudge per session, or per agent id for a subagent owner. */
export const CHAIN_FIRES = 2;
/** Calls after a lookup-chain fire before the next may come. */
export const CHAIN_GAP = 15;

/**
 * The lookup-chain state in marker file `marker`: its `fires` so far and the calls `since` the last; no file is no
 * fire yet. A marker that holds no such JSON is one the once-per-session nudge wrote (its date alone): one fire.
 */
function chainState(marker) {
  let text;
  try {
    text = readFileSync(marker, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") return { fires: 0, since: 0 };
    throw error;
  }
  try {
    const state = JSON.parse(text);
    if (Number.isInteger(state?.fires) && Number.isInteger(state?.since)) return state;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
  return { fires: 1, since: 0 };
}

/** The subagent types besides a phase owner that get the lookup-chain nudge: the leaves that look things up. */
const CHAIN_LEAVES = new Set(["worker", "researcher"]);
/**
 * The call of a worker or researcher from which the lookup-chain nudge may fire: its first reads often depend each on
 * the last, and `isOpening` knows only an owner's opening.
 */
export const LEAF_OPENING = 10;

/** Whether hook input `input` is a call of a worker or researcher subagent, with an agent id. */
function isChainLeaf(input) {
  return CHAIN_LEAVES.has(input?.agent_type) && typeof input?.agent_id === "string" && input.agent_id !== "";
}

/**
 * The lookup-chain nudge due for hook input `input`, or null: only in a main session (a phase owner's or an interactive
 * one), a phase-owner subagent, or a worker or researcher subagent, never another subagent, at a chain of CHAIN turns
 * or more. It fires up to CHAIN_FIRES times per session, or per agent id for a subagent, a later fire only CHAIN_GAP
 * calls or more after the one before; its marker in `dir` keeps the fires and the calls since the last, counted from
 * the first fire on. A worker or researcher gets none before its LEAF_OPENING-th call, which its marker counts as
 * `calls` until then, one per call as the gap is counted.
 */
export function chainDue(input, dir, tail = readTail) {
  const leaf = isChainLeaf(input);
  const subagent = leaf || isOwnerSubagent(input);
  if (!subagent && typeof input?.agent_id === "string" && input.agent_id) return null;
  const key = subagent ? input.agent_id : input?.session_id;
  const file = subagent ? transcriptPath(input) : input?.transcript_path;
  if (typeof key !== "string" || !key || typeof file !== "string" || !file) return null;
  const marker = markerPath(dir, key);
  const before = chainState(marker);
  const { fires, since } = before;
  if (fires >= CHAIN_FIRES) return null;
  if (leaf && fires === 0) {
    const calls = (Number.isInteger(before.calls) ? before.calls : 0) + 1;
    if (calls < LEAF_OPENING) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(marker, `${JSON.stringify({ fires, since, calls })}\n`);
      return null;
    }
  }
  const fire = (fires === 0 || since + 1 >= CHAIN_GAP) && lookupChain(tail(file), input) >= CHAIN;
  if (!fire && fires === 0) return null;
  mkdirSync(dir, { recursive: true });
  const state = fire ? { fires: fires + 1, since: 0, at: new Date().toISOString() } : { fires, since: since + 1 };
  writeFileSync(marker, `${JSON.stringify(state)}\n`);
  return fire ? CHAIN_TEXT : null;
}

function main() {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const markers = tmpPath(...MARKERS);
  const warned = due(input, process.env, markers);
  const text = warned ?? commitDue(input, process.env, markers);
  if (text) logFire("context-threshold", "nudge", input);
  const chained = chainDue(input, tmpPath("cache", "lookup-chain"));
  if (chained) logFire("lookup-chain", "nudge", input);
  const context = [text, chained].filter(Boolean).join("\n\n");
  if (context) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: context } }));
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  failClosed(main);
}
