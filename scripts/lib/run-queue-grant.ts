/**
 * Granted runner commands (docs/meta/procedures/queues.md#granted-commands): the user's message `authorize run-queue
 * [flags]` grants one `npm run run-queue` command, which the grant launcher (`scripts/run-queue-grants.ts`) runs in
 * the main checkout with the user's authority. The UserPromptSubmit hook `scripts/hooks/grant-run-queue.mjs` reads the
 * message (`grantOf`) and writes the grant (`writeGrant`); the launcher reads each pending grant, checks it again
 * through the same rule, and runs it (`runGrant`). A launch always runs with `--transport process`: a grant that names
 * another transport is refused, and a launch with none gets it added.
 *
 * Everything lives in one folder, `tmp/state/queues/run-queue-grants/` (`grantsDir`), which no session may write
 * (`deny-run-queue.mjs`): `<id>.json`, a grant; `<id>.result.json`, what the launcher made of it; `<id>.out`, the
 * command's output; `launcher.beat`, the launcher's heartbeat. Plain node imports this module (the hook), so it keeps
 * to imports that need no tsx.
 */
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CliRefusal } from "../../src/define-cli.mjs";
import { tmpRel } from "../../src/tmp-paths.ts";
import { GRANT_PHRASE } from "./grant-phrases.ts";
import { type Beat, beatAge, newBeat, sinceWritten } from "./heartbeat.ts";
import { holderState, type Machine, realMachine } from "./live-process.mjs";
import { parseArgs, type QueueArgs } from "./run-queue-args.ts";

/** How long a grant waits for the launcher before it lapses, in ms. */
export const GRANT_TTL_MS = 10 * 60_000;

/** How often the launcher looks for grants and renews its heartbeat, in ms. */
export const LAUNCHER_POLL_MS = 2000;

/** A heartbeat older than this means no launcher runs, in ms. */
export const LAUNCHER_BEAT_STALE_MS = 30_000;

/**
 * The entry points (`CLAUDE_CODE_ENTRYPOINT`) whose prompts a person types: the terminal, the VS Code / Cursor
 * extension, and the desktop app. `claude -p` (`sdk-cli`) and every other entry point are left out, so a session
 * cannot grant itself a command through a child session's prompt.
 */
export const TYPED_ENTRYPOINTS: readonly string[] = ["cli", "claude-vscode", "claude-desktop"];

/** A word a grant may hold: a flag, a number, a time, an epic or story name, an alias pair. */
const GRANT_WORD = /^[A-Za-z0-9][A-Za-z0-9:=._@/-]*$|^--?[A-Za-z][A-Za-z0-9-]*$/;

/** A grant as its file holds it. */
export type Grant = {
  id: string;
  /** The words after `run-queue`, as the launcher passes them: a launch's with `--transport process`. */
  args: string[];
  mode: QueueArgs["mode"];
  /** The session whose user typed it. */
  session: string | null;
  /** The machine the hook ran on. */
  host: string;
  /** When it was granted, ISO. */
  at: string;
};

/** What the launcher made of a grant. */
export type GrantResult =
  | { status: "started"; pid: number; at: string; args: string[] }
  | { status: "exited"; pid: number; at: string; args: string[]; code: number | null; signal: string | null; output: string }
  | { status: "refused"; at: string; why: string }
  | { status: "expired"; at: string; granted: string };

/** What a message grants: null when it is no grant, a refusal, or the command's words and mode. */
export type GrantRead = null | { ok: false; why: string } | { ok: true; args: string[]; mode: QueueArgs["mode"] };

/**
 * What the user's message `prompt` grants. It is a grant only when the whole message, trimmed, starts with
 * `GRANT_PHRASE`; it must then be one line of plain words that `run-queue`'s own parser accepts. `--status` needs no
 * grant, `--help` is no command, and a transport other than `process` is refused; a launch (mode `run`) with no
 * transport gets `--transport process`.
 */
export function grantOf(prompt: string): GrantRead {
  const text = prompt.trim();
  if (text !== GRANT_PHRASE && !text.startsWith(`${GRANT_PHRASE} `)) return null;
  if (text.includes("\n")) return { ok: false, why: `a grant is a message of one line: ${GRANT_PHRASE} [flags]` };
  const words = text.slice(GRANT_PHRASE.length).trim().split(/\s+/).filter(Boolean);
  const odd = words.find((w) => !GRANT_WORD.test(w));
  if (odd !== undefined) return { ok: false, why: `"${odd}" is not a plain word of run-queue's command line` };
  if (words.some((w) => w === "--help" || w === "-h" || w.startsWith("--help="))) return { ok: false, why: "--help needs no grant: a session runs it" };
  let parsed: QueueArgs;
  try {
    parsed = parseArgs(words);
  } catch (e) {
    if (!(e instanceof CliRefusal)) throw e;
    return { ok: false, why: `run-queue refuses it: ${e.message}` };
  }
  if (parsed.mode === "status") return { ok: false, why: "--status needs no grant: a session runs it" };
  if (parsed.transport !== undefined && parsed.transport !== "process") return { ok: false, why: `a granted launch runs with --transport process only, not ${parsed.transport}` };
  const args = parsed.mode === "run" && parsed.transport === undefined ? [...words, "--transport", "process"] : words;
  return { ok: true, args, mode: parsed.mode };
}

/** The folder of grants, their results and outputs, and the launcher's heartbeat, under `root`. */
export function grantsDir(root: string): string {
  return join(root, tmpRel("state", "queues", "run-queue-grants"));
}

/** The launcher's heartbeat file under `root`. */
export function beatPath(root: string): string {
  return join(grantsDir(root), "launcher.beat");
}

/** Writes `text` to `file` whole: to a temporary file beside it first, then renamed over it. */
function writeWhole(file: string, text: string): void {
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}

/** A grant's id: its time, then a random tail. */
export function grantId(now: Date): string {
  return `${now.toISOString().replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Writes `grant` under `root` and returns its file. */
export function writeGrant(root: string, grant: Grant): string {
  mkdirSync(grantsDir(root), { recursive: true });
  const file = join(grantsDir(root), `${grant.id}.json`);
  writeWhole(file, `${JSON.stringify(grant, null, 2)}\n`);
  return file;
}

/** The result file of grant `id` under `root`. */
export function resultPath(root: string, id: string): string {
  return join(grantsDir(root), `${id}.result.json`);
}

/** Writes grant `id`'s result under `root`. */
export function writeResult(root: string, id: string, result: GrantResult): void {
  mkdirSync(grantsDir(root), { recursive: true });
  writeWhole(resultPath(root, id), `${JSON.stringify(result, null, 2)}\n`);
}

/** The grants under `root` with no result yet, oldest first. A grant file that does not parse is refused at once. */
export function pendingGrants(root: string, now = new Date()): Grant[] {
  const dir = grantsDir(root);
  if (!existsSync(dir)) return [];
  const grants: Grant[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".json") || name.endsWith(".result.json")) continue;
    const id = name.slice(0, -".json".length);
    if (existsSync(resultPath(root, id))) continue;
    let grant: Grant;
    try {
      grant = JSON.parse(readFileSync(join(dir, name), "utf8")) as Grant;
    } catch (e) { // fallback: user or model input that is reported: a grant that does not parse gets a refusal for its result
      if (!(e instanceof SyntaxError)) throw e;
      writeResult(root, id, { status: "refused", at: now.toISOString(), why: `the grant file does not parse: ${e.message}` });
      continue;
    }
    grants.push({ ...grant, id });
  }
  return grants;
}

/** Renews the launcher's heartbeat under `root`: the launcher (its pid, start, boot and host) and the time. */
export function beat(root: string, now = new Date(), pid = process.pid, machine: Machine = realMachine): void {
  mkdirSync(grantsDir(root), { recursive: true });
  writeWhole(beatPath(root), `${JSON.stringify(newBeat(now, pid, machine))}\n`);
}

/**
 * The launcher's heartbeat under `root` while a launcher runs, else null: one older than `LAUNCHER_BEAT_STALE_MS`
 * (`beatAge`) counts for nothing, and neither does one whose launcher is dead on this host, whatever its age, since the
 * launcher is the one process that beats for as long as it runs. A beat an older version left, with no steady stamp, is
 * read by its file's mtime alone.
 */
export function liveBeat(root: string, now = Date.now(), machine: Machine = realMachine): Beat | null {
  const file = beatPath(root);
  if (!existsSync(file)) return null;
  const last = JSON.parse(readFileSync(file, "utf8")) as Beat;
  if (last.stamp !== undefined && holderState(last, machine) === "dead") return null;
  const age = beatAge(file, last, now, () => sinceWritten(file, now), machine);
  return age !== "restarted" && age <= LAUNCHER_BEAT_STALE_MS ? last : null;
}

/**
 * The environment a granted command runs in: the launcher's, without what marks a Claude Code session (`CLAUDECODE`,
 * `CLAUDE_CODE_*`, `CLAUDE_PROJECT_DIR`), a session's claim (`RUN_STORY_SESSION`) or a runner child (`RUN_QUEUE_*`),
 * so the runner and the store take the command as the user's (`settingsWriter`).
 */
export function grantEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const out: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(env)) {
    if (key === "CLAUDECODE" || key.startsWith("CLAUDE_CODE_") || key === "CLAUDE_PROJECT_DIR" || key === "RUN_STORY_SESSION" || key.startsWith("RUN_QUEUE_")) continue;
    out[key] = value;
  }
  return out;
}

/** How the launcher starts a granted command and learns of its end; tests pass a fake. */
export type GrantSpawn = (args: string[], out: number) => { pid: number | undefined; onExit(done: (code: number | null, signal: string | null) => void): void };

/** How much of a command's output an `exited` result keeps, from its end. */
const OUTPUT_TAIL = 4000;

/**
 * Runs `grant` under `root`, once: a grant older than `GRANT_TTL_MS` lapses; one whose words no longer pass `grantOf`
 * as written (a file written by hand) is refused; otherwise `spawn` starts `run-queue` with its words, its output to
 * `<id>.out`, and the result says `started`, then `exited` with the output's tail once the command ends (a launch's
 * refusal at once, a settings command within seconds, a run when it stops). Returns the first result written.
 */
export function runGrant(root: string, grant: Grant, spawn: GrantSpawn, now = new Date()): GrantResult {
  const at = now.toISOString();
  const granted = Date.parse(grant.at);
  if (!Number.isFinite(granted) || now.getTime() - granted > GRANT_TTL_MS) {
    const result: GrantResult = { status: "expired", at, granted: grant.at };
    writeResult(root, grant.id, result);
    return result;
  }
  const words = Array.isArray(grant.args) && grant.args.every((w) => typeof w === "string") ? grant.args : null;
  const check = words === null ? ({ ok: false, why: "its args are not a list of words" } as const) : grantOf(`${GRANT_PHRASE} ${words.join(" ")}`);
  if (check === null || !check.ok || check.args.join(" ") !== words!.join(" ")) {
    const why = check !== null && !check.ok ? check.why : "its words are not what the grant rule gives for them";
    const result: GrantResult = { status: "refused", at, why };
    writeResult(root, grant.id, result);
    return result;
  }
  const outFile = join(grantsDir(root), `${grant.id}.out`);
  const out = openSync(outFile, "a");
  let child: ReturnType<GrantSpawn>;
  try {
    child = spawn(check.args, out);
  } finally {
    closeSync(out);
  }
  if (child.pid === undefined) {
    const result: GrantResult = { status: "refused", at, why: `run-queue did not start; see ${outFile}` };
    writeResult(root, grant.id, result);
    return result;
  }
  const pid = child.pid;
  const started: GrantResult = { status: "started", pid, at, args: check.args };
  writeResult(root, grant.id, started);
  child.onExit((code, signal) => {
    const text = existsSync(outFile) ? readFileSync(outFile, "utf8") : "";
    writeResult(root, grant.id, { status: "exited", pid, at: new Date().toISOString(), args: check.args, code, signal, output: text.slice(-OUTPUT_TAIL) });
  });
  return started;
}
