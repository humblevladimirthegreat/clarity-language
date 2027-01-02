// Preload for `npm run test-doc-reads` and each job of a build (scripts/lib/build-job-cache.ts): logs every read of a file in the checkout (not under
// node_modules/, .git/ or tmp/), one repo-relative path per line, to DOC_READS_OUT. A directory
// listing logs the directory with a trailing slash, which stands for every file under it; a listing
// of the root logs `./`. A list made by `git ls-files` logs the folders its pathspecs name. Loaded with
// `--require` through NODE_OPTIONS, so the scripts a test spawns are logged too, the modules tsx loads
// for them included. The recorder keeps the tracked and untracked files among them
// (scripts/test-doc-reads.ts), and a build job every line.
// With DOC_READS_SCRIPTS set, the script each process and worker runs is logged there too: a script
// under a folder the test also lists would be lost among the folder's files.
const fs = require("node:fs");
const path = require("node:path");
const { syncBuiltinESMExports } = require("node:module");
const { fileURLToPath } = require("node:url");

// As they are before the wraps below: what this file looks up itself is no read of the process it watches.
const { existsSync, readFileSync, statSync } = fs;
const out = process.env.DOC_READS_OUT;
const root = process.env.DOC_READS_ROOT;
if (out && root && !globalThis.__docReadsPatched) {
  globalThis.__docReadsPatched = true;
  const append = fs.appendFileSync;
  const seen = new Set();

  // The errors fileURLToPath throws on a URL that names no local file; the fs call it stands for throws the same.
  const NOT_A_FILE = new Set(["ERR_INVALID_URL_SCHEME", "ERR_INVALID_FILE_URL_HOST", "ERR_INVALID_FILE_URL_PATH"]);
  /** The path a file URL names, or null for a URL that names no local file (no read happens). */
  const urlPath = (url) => {
    try {
      return fileURLToPath(url);
    } catch (error) {
      if (NOT_A_FILE.has(error?.code)) return null;
      throw error;
    }
  };
  const rel = (target) => {
    if (target instanceof URL) target = urlPath(target);
    if (Buffer.isBuffer(target)) target = target.toString();
    if (typeof target !== "string") return null;
    const r = path.relative(root, path.resolve(target)).split(path.sep).join("/");
    if (r === ".." || r.startsWith("../") || path.isAbsolute(r)) return null;
    if (/^((?:\.runner\/)?node_modules|\.git|tmp)(\/|$)/.test(r)) return null;
    return r;
  };
  const note = (target, dir) => {
    const r = rel(target);
    // A stat of the root reads nothing; a listing of it stands for every file.
    if (r === null || (r === "" && !dir)) return;
    const line = r === "" ? "./" : dir ? `${r}/` : r;
    if (seen.has(line)) return;
    seen.add(line);
    // No catch: a read the log misses would let `verify --changed` skip a test the doc change affects.
    append(out, `${line}\n`);
  };
  const wrap = (owner, name, dir) => {
    const original = owner[name];
    if (typeof original !== "function") return;
    owner[name] = function patched(target, ...rest) {
      note(target, dir);
      return original.call(this, target, ...rest);
    };
  };
  const scripts = process.env.DOC_READS_SCRIPTS;
  if (scripts) {
    const noteScript = () => {
      const r = process.argv[1] ? rel(process.argv[1]) : null;
      if (r) append(scripts, `${r}\n`);
    };
    // A worker gets its script's path in argv only after its preloads have run.
    if (require("node:worker_threads").isMainThread) noteScript();
    else queueMicrotask(noteScript);
  }
  // A file read, or a stat a cache may key on.
  for (const name of ["readFileSync", "readFile", "openSync", "open", "createReadStream", "statSync", "lstatSync", "existsSync", "accessSync"]) wrap(fs, name, false);
  for (const name of ["readdirSync", "readdir", "opendirSync", "opendir"]) wrap(fs, name, true);
  for (const name of ["readFile", "open", "stat", "lstat", "access"]) wrap(fs.promises, name, false);
  for (const name of ["readdir", "opendir"]) wrap(fs.promises, name, true);
  // A copy reads its source: a file copy as a read of the file, a recursive copy as a read of the whole tree.
  for (const name of ["copyFileSync", "copyFile"]) wrap(fs, name, false);
  wrap(fs.promises, "copyFile", false);
  // With DOC_READS_EVENTS set, a read of a whole tree (a glob's or a recursive copy's) is also logged as `tree <dir>/`:
  // the build job cache keys a listing on its names alone, and such a tree on every file under it.
  const events = process.env.DOC_READS_EVENTS;
  const treeSeen = new Set();
  const noteTree = (target) => {
    note(target, true);
    const r = rel(target);
    if (!events || r === null) return;
    const line = `tree ${r === "" ? "./" : `${r}/`}`;
    if (treeSeen.has(line)) return;
    treeSeen.add(line);
    append(events, `${line}\n`);
  };
  for (const owner of [fs, fs.promises]) {
    for (const name of ["cpSync", "cp"]) {
      const original = owner[name];
      if (typeof original !== "function") continue;
      owner[name] = function patched(source, ...rest) {
        noteTree(source);
        return original.call(this, source, ...rest);
      };
    }
  }
  // A glob lists directories without going through readdir: log the fixed start of each pattern.
  for (const owner of [fs, fs.promises]) {
    for (const name of ["globSync", "glob"]) {
      const original = owner[name];
      if (typeof original !== "function") continue;
      owner[name] = function patched(patterns, options, ...rest) {
        const cwd = options && typeof options === "object" && options.cwd ? options.cwd : process.cwd();
        for (const pattern of [].concat(patterns)) {
          if (typeof pattern !== "string") continue;
          const fixed = pattern.split(/[*?[{]/)[0];
          const dir = fixed.endsWith("/") || fixed === "" ? fixed : path.dirname(fixed);
          const base = cwd instanceof URL ? urlPath(cwd) : String(cwd);
          if (base !== null) noteTree(path.resolve(base, dir));
        }
        return original.call(this, patterns, options, ...rest);
      };
    }
  }
  // A list git gives goes through no fs call: log what each pathspec of `git ls-files … -- <pathspecs>` names, and the
  // folder git runs in when it has none. git-files.ts, the one code that runs the command, always writes it so.
  const noteGitList = (args, options) => {
    const cwd = options?.cwd instanceof URL ? urlPath(options.cwd) : (options?.cwd ?? process.cwd());
    if (cwd === null) return;
    const split = args.indexOf("--");
    for (const spec of split === -1 ? ["."] : args.slice(split + 1)) {
      const [, magic, pattern] = /^(?::\((glob|literal)\))?(.*)$/s.exec(spec);
      // Another magic word may move the start of the path (`:/x`) or leave files out (`:!x`): the whole checkout is in doubt.
      if (pattern.startsWith(":")) {
        noteTree(root);
        continue;
      }
      const fixed = magic === "literal" ? pattern : pattern.split(/[*?[\\]/)[0];
      const named = path.resolve(cwd, fixed);
      if (fixed !== pattern) noteTree(fixed === "" || fixed.endsWith("/") ? named : path.dirname(named));
      else if (statSync(named, { throwIfNoEntry: false })?.isDirectory()) noteTree(named);
      else note(named, false);
    }
  };
  const processes = require("node:child_process");
  for (const name of ["spawn", "spawnSync", "execFile", "execFileSync"]) {
    const original = processes[name];
    processes[name] = function patched(command, args, options, ...rest) {
      if (command === "git" && Array.isArray(args) && args[0] === "ls-files") noteGitList(args, options);
      return original.call(this, command, args, options, ...rest);
    };
  }
  syncBuiltinESMExports();
}

// With DOC_READS_EVENTS set (a job of a build), also log, one `kind detail` line each, what a read log cannot
// show and what makes a job's result rest on more than its files (scripts/lib/build-job-cache.ts reads them):
//   spawn <command> [followed]  a process started; `followed` when it is Node with this preload, so its reads are logged too
//   loose <script>              a script of the checkout that Node was started on without this preload, so its reads are lost
//   bundle <file>               an entry point esbuild bundles: esbuild reads that file's imports itself
//   git <path>                  a read under .git/
//   tmp <path>                  a read under tmp/
//   net <host>                  a network connection or fetch
//   tree <dir>/                 a glob's or a recursive copy's start: a read of every file under it (logged above)
const eventsFile = process.env.DOC_READS_EVENTS;
if (eventsFile && root && !globalThis.__docReadsEventsPatched) {
  globalThis.__docReadsEventsPatched = true;
  const append = fs.appendFileSync;
  const seen = new Set();
  const preload = __filename;
  const log = (line) => {
    if (seen.has(line)) return;
    seen.add(line);
    append(eventsFile, `${line}\n`);
  };
  const relOf = (target) => {
    if (target instanceof URL) target = target.protocol === "file:" ? fileURLToPath(target) : null;
    if (Buffer.isBuffer(target)) target = target.toString();
    if (typeof target !== "string") return null;
    const r = path.relative(root, path.resolve(target)).split(path.sep).join("/");
    return r === ".." || r.startsWith("../") || path.isAbsolute(r) ? null : r;
  };
  const noteSpecial = (target) => {
    const r = relOf(target);
    if (r === null) return;
    if (/^\.git(\/|$)/.test(r)) log(`git ${r}`);
    else if (/^tmp(\/|$)/.test(r)) log(`tmp ${r}`);
  };
  const wrapSpecial = (owner, name) => {
    const original = owner[name];
    if (typeof original !== "function") return;
    owner[name] = function patched(target, ...rest) {
      noteSpecial(target);
      return original.call(this, target, ...rest);
    };
  };
  for (const name of ["readFileSync", "readFile", "openSync", "open", "createReadStream", "statSync", "lstatSync", "existsSync", "accessSync", "readdirSync", "readdir", "opendirSync", "opendir"]) wrapSpecial(fs, name);
  for (const name of ["readFile", "open", "stat", "lstat", "access", "readdir", "opendir"]) wrapSpecial(fs.promises, name);

  /** Whether the file `command` names is Node: node itself, or a script whose first line runs node. */
  const isNode = (command) => {
    const base = path.basename(command);
    if (command === process.execPath || base === "node") return true;
    const full = command.includes("/") ? path.resolve(command) : (process.env.PATH ?? "").split(path.delimiter).map((dir) => path.join(dir, command)).find((p) => existsSync(p));
    if (!full) return false;
    let head;
    try {
      head = readFileSync(fs.realpathSync(full)).subarray(0, 64).toString();
    } catch (error) {
      if (error?.code === "ENOENT" || error?.code === "EISDIR" || error?.code === "EACCES") return false;
      throw error;
    }
    return /^#!.*\bnode\b/.test(head.split("\n")[0]);
  };
  /** A command line's program: through `sh -c "…"`, the program the shell runs. */
  const program = (command, args) => {
    if (/(^|\/)(ba|z)?sh$/.test(command) && args[0] === "-c" && typeof args[1] === "string") {
      const words = args[1].trim().replace(/^exec\s+/, "").split(/\s+/);
      if (words[0] === '"$0"' && typeof args[2] === "string") return { command: args[2], shell: true };
      return { command: words[0], shell: true };
    }
    return { command, shell: false };
  };
  /** The first argument that names a file of the checkout, from the folder the process starts in: the script Node runs. */
  const scriptOf = (args, cwd) => {
    const base = cwd instanceof URL ? fileURLToPath(cwd) : (cwd ?? process.cwd());
    for (const arg of args) {
      const r = typeof arg === "string" && !arg.startsWith("-") ? relOf(path.resolve(base, arg)) : null;
      if (r && !/(^|\/)node_modules\/|^tmp\//.test(r) && statSync(path.join(root, r), { throwIfNoEntry: false })?.isFile()) return r;
    }
    return null;
  };
  const noteSpawn = (command, args, options) => {
    if (typeof command !== "string") return;
    args = Array.isArray(args) ? args : [];
    const env = options && typeof options === "object" && options.env ? options.env : process.env;
    const carries = String(env.NODE_OPTIONS ?? "").includes(preload) && env.DOC_READS_EVENTS === eventsFile;
    const { command: run } = program(command, args);
    const name = run.includes("/") ? relOf(run) ?? path.basename(run) : run;
    const node = isNode(run);
    log(`spawn ${name}${carries && node ? " followed" : ""}`);
    const script = node && !carries ? scriptOf(args, options?.cwd) : null;
    if (script) log(`loose ${script}`);
  };
  const cp = require("node:child_process");
  for (const name of ["spawn", "spawnSync", "execFile", "execFileSync", "fork"]) {
    const original = cp[name];
    cp[name] = function patched(command, args, options, ...rest) {
      if (name === "fork") noteSpawn(process.execPath, [String(command)], Array.isArray(args) ? options : args);
      else if (Array.isArray(args)) noteSpawn(command, args, options);
      else noteSpawn(command, [], args);
      return original.call(this, command, args, options, ...rest);
    };
  }
  for (const name of ["exec", "execSync"]) {
    const original = cp[name];
    cp[name] = function patched(command, options, ...rest) {
      noteSpawn("/bin/sh", ["-c", String(command)], options);
      return original.call(this, command, options, ...rest);
    };
  }

  const net = require("node:net");
  for (const name of ["connect", "createConnection"]) {
    const original = net[name];
    net[name] = function patched(...args) {
      const first = args[0];
      const host = first && typeof first === "object" ? (first.path ? null : first.host ?? "localhost") : typeof args[1] === "string" ? args[1] : typeof first === "string" ? null : "localhost";
      if (host) log(`net ${host}`);
      return original.apply(this, args);
    };
  }
  if (typeof globalThis.fetch === "function") {
    const original = globalThis.fetch;
    globalThis.fetch = function patched(input, ...rest) {
      // A relative URL reaches no host: fetch rejects it.
      const host = /^[a-z][a-z\d+.-]*:\/\/([^/:?#]+)/i.exec(input instanceof Request ? input.url : String(input))?.[1];
      if (host) log(`net ${host}`);
      return original.call(this, input, ...rest);
    };
  }

  // esbuild's build reads the files it bundles in its own process: log each entry point, wherever esbuild is loaded from.
  const Module = require("node:module");
  const ESBUILD_MAIN = /[\\/]esbuild[\\/]lib[\\/]main\.js$/;
  // Its exports are getters that cannot be redefined, so a copy with the bundling calls wrapped replaces them.
  const wrapEsbuild = (exports) => {
    const copy = { ...exports };
    for (const name of ["build", "buildSync", "context"]) {
      const original = exports[name];
      if (typeof original !== "function") continue;
      copy[name] = function patchedBuild(options, ...more) {
        const entries = options?.entryPoints;
        const list = Array.isArray(entries) ? entries.map((e) => (typeof e === "string" ? e : e?.in)) : entries && typeof entries === "object" ? Object.values(entries) : [];
        for (const entry of list) log(`bundle ${relOf(path.resolve(options?.absWorkingDir ?? process.cwd(), String(entry))) ?? entry}`);
        if (options?.stdin) log("bundle <stdin>");
        return original.call(this, options, ...more);
      };
    }
    return copy;
  };
  // An ESM import of esbuild's CommonJS main reads its exports once it has run, so they are wrapped as it finishes.
  const compileJs = Module._extensions[".js"];
  Module._extensions[".js"] = function patched(module, filename, ...rest) {
    const out = compileJs.call(this, module, filename, ...rest);
    if (ESBUILD_MAIN.test(filename) && module.exports) module.exports = wrapEsbuild(module.exports);
    return out;
  };
  syncBuiltinESMExports();
}
