#!/usr/bin/env node
/**
 * The one command .claude/settings.json wires, on every event: `node launch.mjs NAME` runs the hook `NAME.mjs` beside it,
 * or a hook of the project's own by its absolute path.
 * `failClosed` blocks the call when a hook's body throws, but it is part of what
 * the hook loads: with a merge marker, a syntax error or a missing import anywhere in that, node would exit 1, which lets
 * the call through. So this file imports nothing but node's own modules, and blocks with exit 2 when the hook cannot load,
 * naming the file and the error. A hook that exports nothing is empty or cut off, and counts as one that cannot load.
 *
 * While a hook cannot load, `Read`, `Edit`, `MultiEdit` and `Write` pass on a file in this folder and on a file the error
 * names, so that the session that meets the break can repair it: `Edit` needs the file read first.
 *
 * Node strips no types from a file under `node_modules`, where an installed runner is, and the hooks load TypeScript: this
 * file strips them there. An installed hook also learns its project from `CLAUDE_PROJECT_DIR`, since its own place says
 * nothing and a session may stand in any folder.
 *
 * Node's compile cache, kept in tmp/cache/hooks/, more than halves the time a hook takes to load.
 */
import { readFileSync } from "node:fs";
import { enableCompileCache, registerHooks, stripTypeScriptTypes } from "node:module";
import { isAbsolute, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** This folder, with its last slash. */
const HOOKS = fileURLToPath(new URL("./", import.meta.url));

/** The tools that repair a file. */
const REPAIR_TOOLS = new Set(["Read", "Edit", "MultiEdit", "Write"]);

/** What went wrong in loading hook file `file`, naming the file at fault. Node names it for a syntax error only when nothing catches the error, so the hook then runs once more on its own. */
function loadError(file, error) {
  const stack = error instanceof Error ? (error.stack ?? String(error)) : String(error);
  const { spawnSync } = process.getBuiltinModule("node:child_process");
  const text = /file:\/\/|imported from/.test(stack) ? stack : spawnSync(process.execPath, [file], { input: "", encoding: "utf8", timeout: 5000 }).stderr || stack;
  return text.replace(/^ +at .*node:internal.*\n?/gm, "").trim();
}

/** Whether the call on stdin reads or writes a file in this folder, or one that `detail` names. */
function repairs(detail) {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch { // fallback: input that cannot be read is no repair, so the call stays blocked
    return false;
  }
  const path = input?.tool_input?.file_path;
  if (!REPAIR_TOOLS.has(input?.tool_name) || typeof path !== "string") return false;
  const target = resolve(typeof input.cwd === "string" ? input.cwd : process.cwd(), path);
  return target.startsWith(HOOKS) || detail.includes(target);
}

const asked = process.argv[2] ?? "";
const file = isAbsolute(asked) ? asked : join(HOOKS, `${asked}.mjs`);
process.argv.splice(1, 2, file); // a hook runs its body when it is the process's script
const project = process.env.CLAUDE_PROJECT_DIR;
if (HOOKS.includes("/node_modules/")) {
  if (project) process.env.STORY_RUNNER_PROJECT = project;
  registerHooks({
    load(url, context, next) {
      if (!url.startsWith("file:") || !url.endsWith(".ts")) return next(url, context);
      return { format: "module", source: stripTypeScriptTypes(readFileSync(new URL(url), "utf8")), shortCircuit: true };
    },
  });
  enableCompileCache(join(project ?? process.cwd(), "tmp/cache/hooks"));
} else enableCompileCache(join(HOOKS, "../../../tmp/cache/hooks"));

let failure = null;
try {
  const hook = await import(pathToFileURL(file).href);
  if (Object.keys(hook).length === 0) failure = new Error(`${file} exports nothing: it is empty or cut off`);
} catch (error) {
  process.exitCode = 2;
  failure = error;
}
if (failure !== null) {
  const detail = loadError(file, failure);
  if (repairs(detail)) process.exit(0);
  process.stderr.write(
    `Blocked: the hook ${file} cannot be loaded, and a hook that cannot load blocks the call rather than let it through. ` +
      `Fix the file the error names: until it loads, Read, Edit and Write pass on that file and on any file in ${HOOKS}. The error:\n${detail}\n`,
  );
  process.exit(2);
}
