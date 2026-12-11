// Loaded with `--import` (through NODE_OPTIONS, so every node process a script starts loads it too) by the help
// test, scripts/script-help.test.ts: a write under NO_WRITE_ROOT is refused, and its path appended to the file
// NO_WRITE_LOG names, outside that root. The test reads that log, not the tree, so a build running beside it in
// the same checkout cannot make it fail. Writes elsewhere (tsx's cache in the system temp folder) go through.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.NO_WRITE_ROOT;
const log = process.env.NO_WRITE_LOG;

if (root && log) {
  const appendLog = fs.appendFileSync.bind(fs);
  const existsSync = fs.existsSync.bind(fs);
  const inside = resolve(root) + sep;

  /** The path a call's argument names, or undefined for a file descriptor or a handle. */
  const pathOf = (target) => {
    if (typeof target === "string") return resolve(target);
    if (target instanceof URL) return fileURLToPath(target);
    if (Buffer.isBuffer(target)) return resolve(target.toString());
    return undefined;
  };
  const writesFlag = (flags) =>
    typeof flags === "number" ? (flags & (fs.constants.O_WRONLY | fs.constants.O_RDWR | fs.constants.O_CREAT)) !== 0 : typeof flags === "string" && /[wa+]/.test(flags);

  /** Records and refuses a write to `target` when it is under the root; `when` says whether the call writes. */
  const guard = (name, target, when = true) => {
    const path = pathOf(target);
    if (path === undefined || !(path + sep).startsWith(inside) || !when) return;
    appendLog(log, `${process.pid} ${name} ${path}\n`);
    throw Object.assign(new Error(`no-write-guard: ${name} ${path} during --help`), { code: "EACCES" });
  };

  const SYNC = ["writeFileSync", "appendFileSync", "copyFileSync", "cpSync", "renameSync", "rmSync", "rmdirSync", "unlinkSync", "symlinkSync", "linkSync", "truncateSync"];
  const ASYNC = ["writeFile", "appendFile", "copyFile", "cp", "rename", "rm", "rmdir", "unlink", "symlink", "link", "truncate"];
  // A copy, rename or link writes its second path; the rest their first.
  const SECOND = new Set(["copyFileSync", "cpSync", "renameSync", "symlinkSync", "linkSync", "copyFile", "cp", "rename", "symlink", "link"]);

  const wrap = (owner, name, check) => {
    const original = owner[name];
    if (typeof original !== "function") return;
    owner[name] = function (...args) {
      check(...args);
      return original.apply(this, args);
    };
  };
  for (const name of SYNC) wrap(fs, name, (...args) => guard(name, args[SECOND.has(name) ? 1 : 0]));
  for (const name of ASYNC) {
    wrap(fs, name, (...args) => guard(name, args[SECOND.has(name) ? 1 : 0]));
    wrap(fs.promises, name, (...args) => guard(`promises.${name}`, args[SECOND.has(name) ? 1 : 0]));
  }
  // A directory that exists already is not written by a mkdir.
  for (const [owner, name] of [[fs, "mkdirSync"], [fs, "mkdir"], [fs.promises, "mkdir"]]) {
    wrap(owner, name, (target) => guard(name, target, !existsSync(target)));
  }
  for (const [owner, name] of [[fs, "openSync"], [fs, "open"], [fs.promises, "open"]]) {
    wrap(owner, name, (target, flags) => guard(name, target, writesFlag(flags)));
  }
  wrap(fs, "createWriteStream", (target) => guard("createWriteStream", target));
  syncBuiltinESMExports();
}
