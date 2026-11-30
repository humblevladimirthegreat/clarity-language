// Preload for `npm run test-doc-reads`: logs every read of a file under docs/ (not the site's code
// folder), AGENTS.md or TODO.md, one repo-relative path per line, to DOC_READS_OUT. A directory
// listing logs the directory with a trailing slash, which stands for every file under it. Loaded
// with `--require` through NODE_OPTIONS, so the scripts a test spawns are logged too.
const fs = require("node:fs");
const path = require("node:path");
const { syncBuiltinESMExports } = require("node:module");
const { fileURLToPath } = require("node:url");

const out = process.env.DOC_READS_OUT;
const root = process.env.DOC_READS_ROOT;
if (out && root && !globalThis.__docReadsPatched) {
  globalThis.__docReadsPatched = true;
  const append = fs.appendFileSync;
  const seen = new Set();

  const rel = (target) => {
    if (target instanceof URL) target = fileURLToPath(target);
    if (Buffer.isBuffer(target)) target = target.toString();
    if (typeof target !== "string") return null;
    const r = path.relative(root, path.resolve(target)).split(path.sep).join("/");
    if (r === "AGENTS.md" || r === "TODO.md") return r;
    if (r !== "docs" && !r.startsWith("docs/")) return null;
    if (r === "docs/grammar/.vitepress" || r.startsWith("docs/grammar/.vitepress/")) return null;
    return r;
  };
  const note = (target, dir) => {
    let r;
    try {
      r = rel(target);
    } catch {
      return;
    }
    if (r === null) return;
    const line = dir ? `${r}/` : r;
    if (seen.has(line)) return;
    seen.add(line);
    try {
      append(out, `${line}\n`);
    } catch {
      // The log is best effort; a test must not fail because of it.
    }
  };
  const wrap = (owner, name, dir) => {
    const original = owner[name];
    if (typeof original !== "function") return;
    owner[name] = function patched(target, ...rest) {
      note(target, dir);
      return original.call(this, target, ...rest);
    };
  };
  // A file read, or a stat a cache may key on.
  for (const name of ["readFileSync", "readFile", "openSync", "open", "createReadStream", "statSync", "lstatSync", "existsSync", "accessSync"]) wrap(fs, name, false);
  for (const name of ["readdirSync", "readdir", "opendirSync", "opendir"]) wrap(fs, name, true);
  for (const name of ["readFile", "open", "stat", "lstat", "access"]) wrap(fs.promises, name, false);
  for (const name of ["readdir", "opendir"]) wrap(fs.promises, name, true);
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
          try {
            note(path.resolve(String(cwd instanceof URL ? fileURLToPath(cwd) : cwd), dir), true);
          } catch {
            // An unusual cwd: skip it.
          }
        }
        return original.call(this, patterns, options, ...rest);
      };
    }
  }
  syncBuiltinESMExports();
}
