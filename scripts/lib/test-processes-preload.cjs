// Preload for counting the processes each test file starts (docs/meta/testing.md#test-cost): logs every call of
// `spawn`, `exec`, `execFile`, `fork` and their sync forms (a worker thread is not a process) to TEST_PROCESSES_LOG, one
// JSON line each: the test file it is counted against, the call site (the innermost frame outside Node and
// node_modules), the call and the command. Loaded with `--require` through NODE_OPTIONS by a full `npm test` and by
// `npm run test-processes`, so the scripts a test spawns load it too and log their own children.
//
// Whose a process is: the innermost test file on the stack, so a spawn made through a helper counts against the test
// file that called the helper, and the site names the helper's line. A process the preload starts carries its test
// file in TEST_PROCESSES_FILE, so its own children count against that file. With neither, a process running one test
// file (its own process, or `npm run test-processes`) counts it against that file; else the spawn is unattributed.
// What counts is a process the repo's own code asks for: a spawn with no frame outside Node and node_modules is a tool
// starting a helper of its own (the test runner its files' processes, tsx a node process or the esbuild service when its
// cache is cold, npm a shell), which comes and goes with that tool's caches. It is not logged, but its process still
// carries the test file on, so what the repo's code runs in it counts.
// scripts/lib/test-processes.ts reads the log.
const childProcess = require("node:child_process");
const { appendFileSync } = require("node:fs");
const { syncBuiltinESMExports } = require("node:module");
const { basename } = require("node:path");
const { fileURLToPath } = require("node:url");

const CALLS = ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"];
/** The calls whose options come right after the command, with no argument list between. */
const SHELL_CALLS = new Set(["exec", "execSync"]);
const TEST_FILE = /\.test\.[cm]?[jt]s$/;
const FRAME = /(?:\(|at )((?:file:\/\/)?[^\s()]+):(\d+):\d+\)?$/;

/** The path and line of each frame of `stack` that names a place, innermost first. */
function frames(stack) {
  const out = [];
  for (const line of String(stack).split("\n").slice(1)) {
    const m = FRAME.exec(line.trim());
    if (!m) continue;
    out.push({ path: m[1].startsWith("file://") ? fileURLToPath(m[1]) : m[1], line: Number(m[2]) });
  }
  return out;
}

const own = (frame) => !frame.path.startsWith("node:") && frame.path !== __filename && !frame.path.includes("/node_modules/");

/** The one test file among `argv`, or null. */
function argvTestFile(argv, isTestFile) {
  const files = argv.slice(1).filter((arg) => isTestFile(arg));
  return files.length === 1 ? require("node:path").resolve(files[0]) : null;
}

/** The arguments of call `name` with `extra` added to its options' env, an options object put in when there is none. */
function withEnv(name, args, extra) {
  const out = [...args];
  let i = 1;
  if (!SHELL_CALLS.has(name) && (Array.isArray(out[1]) || (out[1] == null && out.length > 2))) i = 2;
  const given = out[i];
  const isOptions = given != null && typeof given === "object" && !Array.isArray(given);
  const env = { ...((isOptions && given.env) || process.env), ...extra };
  if (isOptions) out[i] = { ...given, env };
  else if (given == null && i < out.length) out[i] = { env };
  else out.splice(i, 0, { env });
  return out;
}

/** The command a call starts: the program's name, or a shell command's first word. */
function commandOf(name, args) {
  const first = String(args[0] ?? "");
  return SHELL_CALLS.has(name) ? first.trim().split(/\s+/)[0] : basename(first);
}

/**
 * A wrapper factory for the calls of node:child_process that logs each to `log`. `isTestFile` says whether a path is a
 * test file, and `isOwn` whether a frame is the repo's own code; `env` is the process's environment and `argv` its
 * arguments.
 */
function counter({ log, isTestFile = (path) => TEST_FILE.test(path), isOwn = own, env = process.env, argv = process.argv }) {
  let depth = 0;
  const inherited = env.TEST_PROCESSES_FILE || null;
  const lone = inherited ? null : argvTestFile(argv, isTestFile);
  return function wrap(name, original) {
    return function counted(...args) {
      // A call inside another (exec runs execFile) is the same process.
      if (depth > 0) return original.apply(this, args);
      const limit = Error.stackTraceLimit;
      Error.stackTraceLimit = 100;
      const stack = new Error().stack;
      Error.stackTraceLimit = limit;
      const all = frames(stack);
      const site = all.find(isOwn);
      const test = all.find((frame) => isTestFile(frame.path));
      const file = site ? (test?.path ?? inherited ?? lone) : inherited;
      if (site) {
        const entry = { file, site: `${site.path}:${site.line}`, call: name, command: commandOf(name, args) };
        // No catch: a spawn the log misses would let a file start more processes than its row unseen.
        appendFileSync(log, `${JSON.stringify(entry)}\n`);
      }
      const passed = file ? withEnv(name, args, { TEST_PROCESSES_FILE: file, TEST_PROCESSES_LOG: log }) : args;
      depth++;
      try {
        return original.apply(this, passed);
      } finally {
        depth--;
      }
    };
  };
}

module.exports = { CALLS, counter, frames, withEnv, commandOf };

if (process.env.TEST_PROCESSES_LOG && !globalThis.__testProcessesPatched) {
  globalThis.__testProcessesPatched = true;
  const wrap = counter({ log: process.env.TEST_PROCESSES_LOG });
  for (const name of CALLS) childProcess[name] = wrap(name, childProcess[name]);
  syncBuiltinESMExports();
}
