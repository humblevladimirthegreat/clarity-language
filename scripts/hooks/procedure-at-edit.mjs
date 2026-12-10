#!/usr/bin/env node
/**
 * PreToolUse hook on Edit, Write, MultiEdit and Bash: procedure sections at edit time (docs/meta/procedures/queues.md,
 * the edit-time hook). Wired in .claude/settings.json. With no plan to name a session's paths in advance, it delivers
 * each procedure section tagged for what the session edits or runs, the first time it does, once per session:
 *
 * - an edit of a repo path that a tagged page's `edits` glob matches, or a Bash call that runs (`npm run NAME`) a
 *   script a tag's `runs` names, gets those sections (`matchSections` of scripts/lib/procedure-sections.ts, the tag
 *   matching the briefs used);
 * - an edit of a path that needs a warning gets it: `store` for the store's schemas without its version file,
 *   `realize` for the reader or the solver.
 *
 * The text goes back as PreToolUse `additionalContext`, with no permission decision, so the hook never approves a
 * call the permission mode would ask about. With `PROCEDURE_AT_EDIT=block` (for a harness that drops that context)
 * it denies that one call with the text as the reason, and the retry passes, as each section is delivered once.
 *
 * "Per session" is per context: the session's id, and the subagent's `agent_id` when there is one. What a context
 * was given is kept under tmp/cache/procedure-at-edit/. Any internal error lets the call through silently.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { logFire } from "./fire-log.mjs";

export const MODE_ENV = "PROCEDURE_AT_EDIT";

const STORE_SCHEMAS = "scripts/lib/backlog-schemas.ts";

/** The path-keyed warnings: an id (its once-per-session key), the paths it is for, and its text. */
export const WARNINGS = [
  {
    id: "store",
    applies: (path) => path === STORE_SCHEMAS,
    text:
      "store: a change to the store's schemas raises the store version and adds an upgrade step (docs/meta/procedures/backlog.md, The store): " +
      "edit `scripts/lib/backlog-store-version.json` and `scripts/lib/backlog-store.ts` too, or say in your report why the change needs no raise.",
  },
  {
    id: "realize",
    applies: (path) => /^src\/interpret\/(?:read|translate)[^/]*\.ts$/.test(path) || path.startsWith("src/grammar/joins/"),
    text:
      "realize: this file reaches the reader or the solver, so the realizer under `src/realize/` may need the same change; " +
      "`npm run round-trip` shows a reading it no longer realizes (docs/meta/realizer.md).",
  },
];

/** The `npm run` script names a Bash command runs. */
export function runNames(command) {
  if (typeof command !== "string") return [];
  return [...new Set([...command.matchAll(/\bnpm\s+run(?:-script)?\s+(?:(?:-s|--silent)\s+)*([A-Za-z0-9:_.-]+)/g)].map((m) => m[1]))];
}

/** The git checkout holding `path` (a file or folder, which need not exist yet), or null. */
function checkoutOf(path) {
  let dir = path;
  while (!existsSync(dir)) {
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
  try {
    const cwd = statSync(dir).isDirectory() ? dir : dirname(dir);
    return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/**
 * What hook input `input` edits and runs, in which checkout: `{ root, edits, runs }`, with `edits` repo-relative;
 * null for any other call, or one outside a checkout.
 */
export function callOf(input) {
  const tool = input?.tool_name;
  const args = input?.tool_input ?? {};
  if (tool === "Bash") {
    const runs = runNames(args.command);
    const cwd = typeof input?.cwd === "string" ? input.cwd : process.cwd();
    const root = runs.length ? checkoutOf(cwd) : null;
    return root ? { root, edits: [], runs } : null;
  }
  if (!["Edit", "Write", "MultiEdit"].includes(tool) || typeof args.file_path !== "string") return null;
  const file = isAbsolute(args.file_path) ? args.file_path : resolve(typeof input?.cwd === "string" ? input.cwd : process.cwd(), args.file_path);
  const root = checkoutOf(dirname(file));
  if (!root) return null;
  const rel = relative(root, file).split("\\").join("/");
  return rel.startsWith("../") ? null : { root, edits: [rel], runs: [] };
}

/** The file that holds what context `input` was given. */
export function stateFile(dir, input) {
  const key = `${input?.session_id ?? "none"}${input?.agent_id ? `-${input.agent_id}` : ""}`;
  return join(dir, `${key.replace(/[^A-Za-z0-9_-]/g, "_")}.json`);
}

/** The keys (`PAGE#ID`, `warning:ID`) a context was given. */
function given(file) {
  try {
    return new Set(JSON.parse(readFileSync(file, "utf8")));
  } catch {
    return new Set();
  }
}

/**
 * The sections tagged for `call` that `delivered` does not hold, with their keys: one block per page, its line naming
 * the page and the sections, then their lines. `lib` holds `loadMetaPages`, `parsePage`, `matchSections` and
 * `selectIds`, passed in since they are TypeScript the hook loads through tsx.
 */
export function sectionsFor(lib, call, delivered) {
  const lines = [];
  const keys = [];
  for (const { file, text } of lib.loadMetaPages(call.root)) {
    if (!/\b(?:edits|runs)=/.test(text)) continue;
    const page = lib.parsePage(file, text);
    if (!page.tagged) continue;
    const match = lib.matchSections(page, { edits: call.edits, runs: call.runs });
    const key = (k) => `${file}#${page.sections[k].id}`;
    const fresh = match.printed.filter((k) => !delivered.has(key(k)));
    if (!fresh.length) continue;
    const top = fresh.filter((k) => page.sections[k].parent === null || !fresh.includes(page.sections[k].parent));
    const ids = top.map((k) => page.sections[k].id);
    const selection = lib.selectIds(page, ids);
    if ("error" in selection) continue;
    lines.push(...(lines.length ? [""] : []), `${file}: ${ids.map((id) => `#${id}`).join(", ")}, ~${selection.tokens}t`, "", ...selection.lines);
    keys.push(...fresh.map(key));
  }
  return { lines, keys };
}

/** The warnings due for `call` that `delivered` does not hold, with their keys. */
export function warningsFor(call, delivered) {
  const due = WARNINGS.filter((w) => !delivered.has(`warning:${w.id}`) && call.edits.some(w.applies));
  return { lines: due.map((w) => w.text), keys: due.map((w) => `warning:${w.id}`) };
}

/** The text for one call: the warnings, then the sections; null when nothing is due. */
export function textFor(warnings, sections) {
  if (!warnings.lines.length && !sections.lines.length) return null;
  const parts = [...warnings.lines];
  if (sections.lines.length)
    parts.push(
      "Procedure sections tagged for this call, each shown once per session: follow them, and print one again with " +
        "`npm run -s procedure -- PAGE#ID`.\n\n" +
        sections.lines.join("\n"),
    );
  return parts.join("\n\n");
}

/** The hook's answer: `additionalContext`, or a one-time deny when `mode` is `block`. */
export function answer(text, mode) {
  const out = mode === "block" ? { permissionDecision: "deny", permissionDecisionReason: `${text}\n\nThis call was held once so you read the above; make it again.` } : { additionalContext: text };
  return { hookSpecificOutput: { hookEventName: "PreToolUse", ...out } };
}

/** The TypeScript the hook needs, through tsx (scripts/lib imports `.js` paths that plain node does not map). */
async function loadLib() {
  const { tsImport } = await import("tsx/esm/api");
  const here = import.meta.url;
  const sections = await tsImport("../lib/procedure-sections.ts", here);
  const pages = await tsImport("../lib/meta-docs-pages.ts", here);
  return { loadMetaPages: pages.loadMetaPages, parsePage: sections.parsePage, matchSections: sections.matchSections, selectIds: sections.selectIds };
}

/** The answer for hook input `input`, or null; `dir` holds what each context was given. */
export async function decide(input, dir, mode, lib = loadLib) {
  const call = callOf(input);
  if (!call) return null;
  const file = stateFile(dir, input);
  const delivered = given(file);
  const warnings = warningsFor(call, delivered);
  const sections = sectionsFor(await lib(), call, delivered);
  const text = textFor(warnings, sections);
  if (text === null) return null;
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify([...delivered, ...warnings.keys, ...sections.keys]));
  return answer(text, mode);
}

async function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    process.exit(0);
  }
  const mode = process.env[MODE_ENV] === "block" ? "block" : "context";
  const out = await decide(input, tmpPath("cache", "procedure-at-edit"), mode);
  if (out) {
    logFire("procedure-at-edit", mode === "block" ? "deny" : "nudge", input);
    process.stdout.write(JSON.stringify(out));
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => process.exit(0));
}
