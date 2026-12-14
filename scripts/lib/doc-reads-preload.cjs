// Preload for `npm run test-doc-reads`: logs every read of a file in the checkout (not under
// node_modules/, .git/ or tmp/), one repo-relative path per line, to DOC_READS_OUT. A directory
// listing logs the directory with a trailing slash, which stands for every file under it; a listing
// of the root logs `./`. Loaded with `--require` through NODE_OPTIONS, so the scripts a test spawns
// are logged too, the modules tsx loads for them included. The recorder keeps the tracked and
// untracked files among them (scripts/test-doc-reads.ts).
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
    if (/^(node_modules|\.git|tmp)(\/|$)/.test(r)) return null;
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
          const base = cwd instanceof URL ? urlPath(cwd) : String(cwd);
          if (base !== null) note(path.resolve(base, dir), true);
        }
        return original.call(this, patterns, options, ...rest);
      };
    }
  }
  syncBuiltinESMExports();
}
