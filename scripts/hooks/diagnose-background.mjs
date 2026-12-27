#!/usr/bin/env node
/**
 * PostToolUse hook on Bash: when a call outlives its timeout and the Bash tool moves it to the background, say what
 * each of its processes is doing, read from /proc, so the agent need not run `ps` or poll the output file to learn
 * it. Wired in .claude/settings.json.
 *
 * The tool's response names the task (`backgroundTaskId`) and its output file (`backgroundOutputPath`); the shell
 * running the command has that file as its stdout. The hook walks that shell's descendants and describes each leaf
 * (a parent only waits for its children): blocked reading a stdin that nothing in the command writes (it never ends:
 * stop the task and rerun without the reader), reading the output of another of its processes, waiting for a file
 * lock and who holds it, sleeping, using CPU, or else the kernel's wait channel. Syscall numbers are per
 * architecture (SYSCALLS); on another one, or off Linux, it says nothing. Its last line says how to stop the task.
 *
 * Returns the text as PostToolUse `additionalContext`; prints nothing for a call that finished.
 * A crash prints its error and exits 2 (`failClosed`).
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, readlinkSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

/** Syscall numbers by `process.arch`. */
export const SYSCALLS = {
  arm64: { read: 63, write: 64, flock: 32, fcntl: 25, sleep: [101, 115], wait: [260, 95] },
  x64: { read: 0, write: 1, flock: 73, fcntl: 72, sleep: [35, 230], wait: [61, 247] },
};
/** `fcntl` commands that wait for a lock: F_SETLKW and F_OFD_SETLKW. */
const FCNTL_WAIT = new Set([7, 38]);
/** How long the hook watches CPU time to tell a busy process from an idle one. */
export const SAMPLE_MS = 300;
/** Leaves described at most; the rest are counted. */
export const MAX_LINES = 8;

/**
 * Errors a /proc read meets when the process is gone or not ours to inspect: no entry (ENOENT), a process that exited
 * mid-read (ESRCH), or one another user owns (EACCES, EPERM). Any other error throws.
 */
const GONE = new Set(["ENOENT", "ESRCH", "EACCES", "EPERM"]);
const orGone = (f) => (path) => {
  try {
    return f(path);
  } catch (error) {
    if (GONE.has(error?.code)) return null;
    throw error;
  }
};
const read = orGone((path) => readFileSync(path, "utf8"));
const link = orGone((path) => readlinkSync(path));
const listDir = orGone((path) => readdirSync(path));

/** Each open fd of a process, with what it links to; empty when the process is gone. */
const openFds = (pid) => (listDir(`/proc/${pid}/fd`) ?? []).map((fd) => ({ fd, target: link(`/proc/${pid}/fd/${fd}`) }));

/** Whether a process opened one of its fds for writing (`fdinfo` flags O_WRONLY or O_RDWR): the write end of a pipe. */
const canWrite = (pid, fd) => {
  const flags = /^flags:\s*([0-7]+)/m.exec(read(`/proc/${pid}/fdinfo/${fd}`) ?? "")?.[1];
  return flags !== undefined && (parseInt(flags, 8) & 3) !== 0;
};

/**
 * The far end of a Unix socket, `socket:[N]` of the inode `ss -xn` pairs with `target`'s, or null when `target` is no
 * socket or ss does not list it. Node gives a spawned child's stdin a socketpair, whose peer its parent holds under
 * another inode, so only the pairing tells who feeds it.
 */
export function socketPeer(target) {
  const inode = /^socket:\[(\d+)\]$/.exec(target)?.[1];
  if (!inode) return null;
  let listing;
  try {
    listing = execFileSync("ss", ["-xn"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch (error) { // fallback: no ss on this machine, so no writer is named, as before the pairing was read
    if (error?.code === "ENOENT") return null;
    throw error;
  }
  for (const line of listing.split("\n")) {
    const [, , , , , local, , peer] = line.trim().split(/\s+/);
    if (local === inode && /^\d+$/.test(peer ?? "")) return `socket:[${peer}]`;
  }
  return null;
}

/**
 * The process of `tree` other than `pid` that feeds a stdin linked to `stdin`: one holding that pipe on any fd opened
 * for writing (a shell that only shares the read end does not count), or one holding the socket's peer.
 */
export function stdinWriter(pid, stdin, tree) {
  const peer = socketPeer(stdin);
  const feeds = (o) => openFds(o.pid).some(({ fd, target }) => (peer ? target === peer : target === stdin && canWrite(o.pid, fd)));
  return tree.find((o) => o.pid !== pid && feeds(o));
}

/** One process from /proc/<pid>/stat: its state, parent and CPU ticks (user + system), or null when it is gone. */
export function procStat(pid) {
  const stat = read(`/proc/${pid}/stat`);
  if (!stat) return null;
  const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
  return { pid, state: fields[0], ppid: Number(fields[1]), cpu: Number(fields[11]) + Number(fields[12]) };
}

/** The command line of a process, cut to `max` characters. */
export function commandLine(pid, max = 80) {
  const text = (read(`/proc/${pid}/cmdline`) ?? "").split("\0").filter(Boolean).join(" ");
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** The syscall a process is blocked in: its number and arguments, or null when it is running or unreadable. */
export function blockedIn(pid) {
  const parts = (read(`/proc/${pid}/syscall`) ?? "").trim().split(" ");
  if (parts.length < 2 || !/^\d+$/.test(parts[0])) return null;
  return { nr: Number(parts[0]), args: parts.slice(1).map((a) => Number.parseInt(a, 16)) };
}

/** The pid and command of the process that holds a lock on `file`, from /proc/locks, or null. */
export function lockHolder(file) {
  let ino;
  try {
    ino = statSync(file).ino;
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
  for (const line of (read("/proc/locks") ?? "").split("\n")) {
    const f = line.trim().split(/\s+/);
    if (f[1] === "->" || f.length < 6) continue;
    if (Number(f[5].split(":").at(-1)) === ino) return { pid: Number(f[4]), command: commandLine(Number(f[4])) };
  }
  return null;
}

/** The pids of every process now running. */
const allPids = () => readdirSync("/proc").filter((name) => /^\d+$/.test(name)).map(Number);

/** The processes running the backgrounded command: each one whose stdout is `outputPath`, and their descendants. */
export function processTree(outputPath) {
  const stats = allPids().map(procStat).filter(Boolean);
  const children = new Map();
  for (const s of stats) children.set(s.ppid, [...(children.get(s.ppid) ?? []), s]);
  const byPid = new Map(stats.map((s) => [s.pid, s]));
  const writes = (pid) => link(`/proc/${pid}/fd/1`) === outputPath;
  const roots = stats.filter((s) => writes(s.pid) && !(byPid.has(s.ppid) && writes(s.ppid)));
  const tree = [];
  const walk = (s) => {
    tree.push(s);
    for (const c of children.get(s.pid) ?? []) walk(c);
  };
  roots.forEach(walk);
  return { tree, hasChildren: (pid) => tree.some((s) => s.ppid === pid) };
}

/** What one leaf process is doing, as a phrase, and whether it can never finish. */
export function describe(s, tree, cpuBefore, calls) {
  const sys = blockedIn(s.pid);
  const busy = s.state === "R" || (cpuBefore !== undefined && (procStat(s.pid)?.cpu ?? 0) > cpuBefore);
  if (busy) return { text: "running (using CPU)" };
  if (sys && calls) {
    const fdLink = (fd) => link(`/proc/${s.pid}/fd/${fd}`);
    if (sys.nr === calls.read && sys.args[0] === 0) {
      const stdin = fdLink(0) ?? "?";
      const writer = stdinWriter(s.pid, stdin, tree);
      if (writer) return { text: `reading the output of pid ${writer.pid} \`${commandLine(writer.pid, 50)}\`` };
      return { text: `blocked reading stdin (${stdin}), which nothing in this command writes or closes, so it never ends`, stuck: true };
    }
    if (sys.nr === calls.read) return { text: `reading fd ${sys.args[0]} (${fdLink(sys.args[0]) ?? "?"})` };
    if (sys.nr === calls.write) return { text: `blocked writing fd ${sys.args[0]} (${fdLink(sys.args[0]) ?? "?"}), which nothing reads yet` };
    if (sys.nr === calls.flock || (sys.nr === calls.fcntl && FCNTL_WAIT.has(sys.args[1]))) {
      const file = fdLink(sys.args[0]) ?? "?";
      const holder = lockHolder(file);
      const by = holder ? `, held by pid ${holder.pid} \`${holder.command}\`` : "";
      return { text: `waiting for the lock on ${file}${by}` };
    }
    if (calls.sleep.includes(sys.nr)) return { text: "sleeping" };
    if (calls.wait.includes(sys.nr)) return { text: "waiting for a child process" };
  }
  const wchan = (read(`/proc/${s.pid}/wchan`) ?? "").trim();
  return { text: `idle${wchan && wchan !== "0" ? ` (waiting in ${wchan})` : ""}` };
}

/** The `additionalContext` for a call moved to the background, or null when no process of it is left. */
export function diagnose(taskId, outputPath, timedOutAfterMs, calls = SYSCALLS[process.arch]) {
  const { tree, hasChildren } = processTree(outputPath);
  const leaves = tree.filter((s) => !hasChildren(s.pid));
  if (leaves.length === 0) return null;
  const before = new Map(leaves.map((s) => [s.pid, s.cpu]));
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, SAMPLE_MS);
  const described = leaves.map((s) => ({ s, ...describe(s, tree, before.get(s.pid), calls) }));
  const lines = described.slice(0, MAX_LINES).map(({ s, text }) => `- pid ${s.pid} \`${commandLine(s.pid)}\`: ${text}.`);
  if (described.length > MAX_LINES) lines.push(`- and ${described.length - MAX_LINES} more.`);
  const after = timedOutAfterMs ? ` after its ${Math.round(timedOutAfterMs / 1000)}s timeout` : "";
  const head = `Background task ${taskId}, moved to the background${after}; its processes now, read from /proc:`;
  const stuck = described.some((d) => d.stuck)
    ? `\nA process blocked on stdin never finishes: stop the task with TaskStop ${taskId} and rerun the command without that reader.`
    : "";
  const stop = `\nTo stop it: TaskStop ${taskId}, in the same message as your next call; \`pkill -f\` is refused here.`;
  return `${head}\n${lines.join("\n")}${stuck}${stop}`;
}

/**
 * Whether the hook's input is a Bash call the tool moved to the background: its response names a task and an output
 * file, and the call did not ask for the background itself (`run_in_background`), as a phase owner's start baseline does.
 */
export function shouldDiagnose(input) {
  const response = input?.tool_response ?? {};
  return typeof response.backgroundTaskId === "string" && typeof response.backgroundOutputPath === "string" && input?.tool_input?.run_in_background !== true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const response = input?.tool_response ?? {};
    if (shouldDiagnose(input) && SYSCALLS[process.arch] && process.platform === "linux") {
      const text = diagnose(response.backgroundTaskId, response.backgroundOutputPath, response.timedOutAfterMs);
      if (text) {
        logFire("diagnose-background", "nudge", input);
        process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
      }
    }
  });
  process.exit(0);
}
