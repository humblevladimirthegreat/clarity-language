#!/usr/bin/env node
/**
 * PreToolUse hook on Edit, Write, MultiEdit and Bash: procedure sections at edit time (runner/docs/queues.md,
 * the edit-time hook). Wired in .claude/settings.json. With no plan to name a session's paths in advance, it delivers
 * each procedure section tagged for what the session edits or runs, the first time it does, once per session:
 *
 * - an edit of a repo path that a tagged page's `edits` glob matches (a Bash call that writes a path, `bashEdits`,
 *   edits it too), or a Bash call that runs (`npm run NAME`) a
 *   script a tag's `runs` names, gets those sections (`matchSections` of runner/src/lib/procedure-sections.ts, the tag
 *   matching the briefs used);
 * - an edit of a path, or a Bash call that runs a script, that a warning is for gets that warning once (`WARNINGS`):
 *   `store` for the store's schemas, `git-scene` for a scene of the git recordings …; a Bash call whose text a
 *   warning tests for (`command`) gets it the same way. The project adds its own, and notes about a call, in the files
 *   that `hooks.advice` of its settings names (`projectAdvice`).
 *
 * - a Bash call that runs an `npm run NAME` the checkout's package.json has no script for gets, on every such call, a
 *   note naming the nearest script (`missingScriptNotes`): `npm run -s` hides npm's own *Missing script* line.
 *
 * The text goes back as PreToolUse `additionalContext`, with no permission decision, so the hook never approves a
 * call the permission mode would ask about. With `PROCEDURE_AT_EDIT=block` (for a harness that drops that context)
 * it denies that one call with the text as the reason, and the retry passes, as each section is delivered once.
 *
 * "Per session" is per context: the session's id, and the subagent's `agent_id` when there is one. What a context
 * was given is kept under tmp/cache/procedure-at-edit/. A rule of `bash.mjs` on Bash, and a hook of its own on the edit
 * tools; a crash blocks the call (`rules.mjs`).
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../lib/tmp-paths.ts";
import { git } from "../lib/git-run.ts";
import { hookSettings, projectAdvice } from "./project-rules.mjs";
import { runRules } from "./rules.mjs";
import { commandCall, commandsIn, gitCall, npmRun, readCommand, textsOf } from "./shell-read.mjs";

export const MODE_ENV = "PROCEDURE_AT_EDIT";

const STORE_SCHEMAS = "runner/src/lib/backlog-schemas.ts";

/**
 * The script a command has npm run (`npmRun`), itself or as the words it hands another program (`xargs npm run x`,
 * `/usr/bin/time npm test`), or null; `short` when it is `npm test`, with no `run`.
 */
export function npmCall(c) {
  const at = c.words.findIndex((w) => w.raw === "npm");
  const run = at === -1 ? null : npmRun({ ...c, words: c.words.slice(at) });
  return run && { ...run, short: !textsOf(c).slice(at, -1 - run.args.length).some((w) => /^(?:run(?:-script)?|rum|urn)$/.test(w)) };
}

/** The commands after `c` in its own list, among a reading's `commands`: `stages`, those it pipes into, and `next`, the ones after them. */
export function after(commands, c) {
  const later = commands.slice(commands.indexOf(c) + 1).filter((d) => d.blocks === c.blocks);
  // An operator of "" opens another body of the same block (`then`, `else`).
  const other = later.findIndex((d) => d.op === "");
  const rest = other === -1 ? later : later.slice(0, other);
  const end = rest.findIndex((d) => d.op !== "|");
  return end === -1 ? { stages: rest, next: [] } : { stages: rest.slice(0, end), next: rest.slice(end) };
}

/** The readings in `reading`, itself first: those of its substitutions and of the texts it hands a shell too. */
export const readingsIn = (reading) => [reading, ...reading.commands.flatMap((c) => [...c.subs.filter((s) => !s.prose).map((s) => s.reading), ...(c.handed ? [c.handed] : [])].flatMap(readingsIn))];

/**
 * Whether a Bash command pipes a grep of a saved tool output (a path under `tool-results/`, or a variable the command
 * sets to one) into `head`.
 */
function cutsSavedSearch(command) {
  const all = commandsIn(command);
  const set = all.flatMap((c) => [...c.assigns, ...c.words].map((w) => /^(\w+)=.*tool-results\//s.exec(w.raw)?.[1])).filter((name) => name !== undefined);
  const saved = new RegExp(["tool-results/", ...set.map((name) => `\\$(?:${name}\\b|\\{${name}\\})`)].join("|"));
  const searches = (c) => /^(?:[ef]?grep|rg)$/.test(commandCall(c)?.name ?? "") && [...c.words, ...c.redirects.map((r) => r.target)].some((w) => w && saved.test(w.text));
  const isHead = (c) => commandCall(c)?.name === "head";
  return all.length > 0 && readingsIn(readCommand(command)).some(({ commands }) =>
    commands.some((c) => searches(c) && [c, ...c.blocks].some((stage) => after(commands, stage).stages.some(isHead))));
}

/** Whether a Bash command runs a Python script and then, past a `;` and on the same line, an npm or npx command. */
function scriptThenCheck(command) {
  // The reader gives a newline as `;` too, so the text says whether they share a line.
  if (!/\bpython3\s+\S+\.py[^\S\n]*;[^\n]*\b(?:npm|npx)\s/.test(command)) return false;
  const isScript = (c) => {
    const call = commandCall(c);
    return call?.name === "python3" && call.args.length === 1 && call.args[0].endsWith(".py");
  };
  const isNpm = (c) => c.words.some((w) => w.raw === "npm" || w.raw === "npx");
  const all = commandsIn(command);
  return all.some((c, i) => {
    const { stages, next } = after(all, c);
    return isScript(c) && stages.length === 0 && next[0]?.op === ";" && all.slice(i + 1).some(isNpm);
  });
}

/** A line of code that hands a git call the verb `commit` or `add`, by the rule of runner/src/lib/main-commit-scan.test.ts: `worktree add` is no write. */
const GIT_WRITE = /\bgit[^\n]*(?:[[(]|(?<!["']worktree["']\s*),)\s*(["'])(?:commit|add)\1/;

/** Whether that test scans repo path `path`: the runner's code, outside test files and git scenes. */
const committerScanned = (path) => /^runner\/src\/(?!lib\/git-scenes\/).+\.(?:ts|mjs)$/.test(path) && !/\.test\.(?:ts|mjs)$/.test(path);

/**
 * The runner's own warnings: an id (its once-per-session key), what it is for (`applies`, a repo path the call edits, or `runs`,
 * an `npm run` script the call runs, or `command`, a Bash call's whole command, or `writes`, the text a call writes
 * (`writtenText`) and the repo paths it edits; any may be absent), and its text
 * (`leafText`, when it has one, for a subagent other than a phase owner).
 */
export const WARNINGS = [
  {
    id: "script-then-check",
    command: scriptThenCheck,
    text:
      "script-then-check: join an edit script to what checks it with `&&`, never `;`: when the script fails, the check runs on the old code " +
      "and hides the error until it ends. Put `timeout 200` on the first run of a search you just changed.",
  },
  {
    id: "cut-search",
    command: cutsSavedSearch,
    text:
      "cut-search: a search cut by `head` hides whole folders without saying so: count the hits per folder first " +
      "(`cut -d/ -f1,2 FILE | sort | uniq -c`), then print the folders that matter.",
  },
  {
    id: "timed-pairs",
    // The text, not its commands: a timing batch is written as a script in a heredoc.
    command: (command) => /\bTIMEFORMAT=|\bnpm test -- --memory\b/.test(command) && commandsIn(command).length > 0,
    text:
      "timed-pairs: before and after figures need no run before the first edit: commit the change, warm the caches with one run, then run pairs in " +
      "one script that also keeps each side's output to compare. When one checkout holds both sides (a flag, a preload, an environment variable) and " +
      "they write no file in common, start both runs of a pair at the same moment and compare user CPU pair by pair, so both meet the same load. " +
      "Otherwise run the old source (`git restore --source=<base> --worktree -- FILES`, restored on exit) and the new in turn. With a bar to pass, " +
      "stop a job once two pairs both stand 5 points or more off it on the same side. A batch on a cold worktree is not comparable.",
  },
  {
    id: "store",
    applies: (path) => path === STORE_SCHEMAS,
    text:
      "store: a change to the store's schemas raises the store version and adds an upgrade step (runner/docs/backlog.md, The store): " +
      "edit `runner/src/lib/backlog-store-version.json` and `runner/src/lib/backlog-store.ts` too, or say in your report why the change needs no raise. " +
      "A raise changes no git recording: a seeded store and a scene's store version file stand at `SEED_VERSION` (`runner/src/lib/backlog-store-seed.ts`), so a recording that moves names a scene that wrote `STORE_VERSION`.",
  },
  {
    id: "settings-key",
    applies: (path) => path === "runner/src/lib/run-queue-settings.ts",
    text:
      "settings-key: a new or renamed settings key changes the store snapshot that the git scenes seeding a store record: run " +
      "`npm --prefix runner run record-git -- --all --check` and record each module it names (such as `backlog-store-backup`) before the full check.",
  },
  {
    id: "runner-git",
    // A call that names its modules, a loop variable too, and not `--all`.
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        return run?.script === "record-git" && run.args[0] === "--" && !run.args.some((a) => a === "--all" || a === "--help");
      }),
    text:
      "runner-git: a changed git call in a module that others call (such as `land-branch.ts`) changes the recording of every scene that reaches it, " +
      "through other modules too: before the quick check, run this command once with `-- --all --check` (about 2.5 min), record each module your " +
      "change explains, and grep the tests for the old arguments. A new scene in one module needs only that module. Read the check's result before the " +
      "full check, or join the two with `&&` and no pipe between, never as two calls of one message.",
  },
  {
    id: "git-scene",
    applies: (path) => /(?:^|\/)lib\/git-scenes\/.+\.ts$/.test(path),
    // A `git add` too, since a script's edit of the file is not seen.
    command: (command) => {
      const all = commandsIn(command);
      const adds = all.map(gitCall).some((g) => g?.sub === "add" && g.args.some((a) => /(?:^|\/)lib\/git-scenes\//.test(a)));
      return adds && !all.some((c) => npmCall(c)?.script === "record-git");
    },
    text:
      "git-scene: a changed scene file makes its recording stale: run `npm run record-git -- NAME` (for a scene under `runner/`, " +
      "`npm --prefix runner run record-git -- NAME`) and the `git-answers.test.ts` that lies in the same `lib/` before the commit: a check that runs no tests does not see it.",
  },
  {
    id: "git-commit",
    writes: (text, edits) => GIT_WRITE.test(text) && edits.some(committerScanned),
    text:
      "git-commit: under `runner/src/`, outside test files and `runner/src/lib/git-scenes/`, only the files in `COMMITTERS` " +
      "(`runner/src/lib/main-commit-scan.test.ts`) may run git's `commit` or `add`; a scene helper uses its setup's own `commit`. " +
      "Run `npm test -- runner/src/lib/main-commit-scan.test.ts` (about 1 s) before the commit.",
  },
  {
    id: "kept-cluster",
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        if (run?.args[0] !== "--") return false;
        // The leaf rules are printed before the owner's own work starts, the worktrees often made after it.
        return (run.script === "unit-worktree" && run.args[1] === "add") || (run.script === "procedure" && run.args[1] === "conducting" && run.args.includes("run-leaf"));
      }),
    text:
      "kept-cluster: start the leaves that are ready before your own first edit. When your prompt names a driver worktree, your Agent calls return only when the slowest leaf has reported, and you do nothing " +
      "meanwhile: give each cluster you meant to keep to a leaf of its own, or, at the leaf cap, to the leaf with the least work, unless it waits on a leaf's result.",
  },
  {
    id: "npm-through-link",
    command: (command) =>
      commandsIn(command).some((c) => {
        const call = commandCall(c);
        const sub = call?.name === "npm" ? call.args.find((a) => !a.startsWith("-")) : undefined;
        return ["install", "i", "uninstall", "update"].includes(sub) && !call.args.some((a) => a === "-g" || a === "--global");
      }),
    text:
      "npm-through-link: a worktree's `node_modules` may be a link to the main checkout's, and npm writes through it: even `--package-lock-only` " +
      "changes the main checkout's hidden lockfile, which then names a package that is not there. Before npm runs, remove the link " +
      "(`test -L node_modules && unlink node_modules`); after it, run the command of `checks.setup` in `.runner/project.json`, which gives the worktree packages of its own.",
  },
];

/**
 * The `npm run` script names a Bash command runs. `run-queue` is left out when every call of it is a status read
 * (`-- --status` and no other flag), which gets none of the runner's sections.
 */
export function runNames(command) {
  if (typeof command !== "string") return [];
  const calls = commandsIn(command).map(npmCall).filter((run) => run !== null && !run.short);
  const status = ({ args }) => args[0] === "--" && args.includes("--status") && args.slice(1).every((w) => w === "--status" || !w.startsWith("-"));
  const queued = calls.filter((run) => run.script === "run-queue");
  const names = calls.map((run) => run.script).filter((name) => name !== "run-queue" || !queued.every(status));
  return [...new Set(names)];
}

/**
 * An inline script that writes a file (`writeFileSync`, `open(…, 'w')`, pathlib's `.write_text(` and `.write_bytes(`),
 * anywhere in the command, a heredoc's body too: which of the paths it names it writes cannot be read from the
 * command, so each one counts.
 */
const INLINE_WRITE = /\bwriteFileSync\b|\bopen\([^)]*,\s*["'][wa]|\.write_text\(|\.write_bytes\(/;

/** Whether a Bash command that can be read holds such a script. */
const writesInline = (command) => INLINE_WRITE.test(command) && commandsIn(command).length > 0;

/** The `sed` and `perl` options that take a value: `script` ones give the script, so no plain word is it. */
const IN_PLACE = {
  sed: { script: new Set(["e", "f"]), value: new Set(["e", "f", "l"]), rest: new Set(), digits: new Set(), long: { expression: "script", file: "script", "line-length": "value" } },
  perl: { script: new Set(["e", "E"]), value: new Set(["e", "E"]), rest: new Set(["M", "m", "I", "x", "C", "d", "D"]), digits: new Set(["l", "0"]), long: {} },
};

/** The file operands of a `sed` or `perl` call with arguments `args`: those after its script and options, when it edits in place, else none. */
function inPlaceOperands(args, spec) {
  let inPlace = false;
  let script = false;
  let options = true;
  const operands = [];
  for (let k = 0; k < args.length; k++) {
    const w = args[k];
    if (options && w === "--") options = false;
    else if (options && w.startsWith("--")) {
      const [name, value] = w.slice(2).split("=");
      if (name === "in-place") inPlace = true;
      const kind = spec.long[name];
      if (kind === "script") script = true;
      if (kind && value === undefined) k++;
    } else if (options && /^-./.test(w)) {
      for (let j = 1; j < w.length; j++) {
        const c = w[j];
        if (c === "i") {
          inPlace = true; // the rest of the word is the backup suffix
          break;
        }
        if (spec.value.has(c)) {
          if (spec.script.has(c)) script = true;
          if (j === w.length - 1) k++;
          break;
        }
        if (spec.rest.has(c)) break;
        if (spec.digits.has(c)) while (/[0-9a-fA-Fx]/.test(w[j + 1] ?? "")) j++;
      }
    } else if (!script) script = true;
    else operands.push(w);
  }
  return inPlace ? operands : [];
}

/** The redirects that write the file they name. */
const WRITES_TO = new Set([">", ">>", ">|", "&>", "&>>"]);

/**
 * The words a Bash command writes to, in each command it runs (`commandsIn`): each redirect's target (`WRITES_TO`),
 * each `tee` operand, and the file operands of `sed -i` and `perl -i`.
 */
export function writeTargets(command) {
  return commandsIn(command).flatMap((c) => {
    const { name, args } = commandCall(c) ?? { name: "", args: [] };
    const operands = name === "tee" ? args.filter((w) => !w.startsWith("-")) : Object.hasOwn(IN_PLACE, name) ? inPlaceOperands(args, IN_PLACE[name]) : [];
    return [...c.redirects.filter((r) => WRITES_TO.has(r.op)).map((r) => r.target.text), ...operands];
  });
}

/**
 * The top folders in which a path that a Bash call writes counts as an edit, as the alternatives of a pattern: the two
 * that hold the runner and its backlog, and those the project's settings add (`hooks.folders`).
 */
const topFolders = () => ["docs", "runner", ...(hookSettings().folders ?? [])].map((name) => name.replaceAll(".", "\\.")).join("|");

/** Whether a Bash command writes files: an inline script that writes (`INLINE_WRITE`), or a `writeTargets` word that is a relative path or under `root`. */
function writes(command, root) {
  if (writesInline(command)) return true;
  return writeTargets(command).some((t) => !/^[/~$&]/.test(t) || t.startsWith(`${root}/`));
}

/**
 * The relative paths under a top folder (`topFolders`) that a Bash command writes, with the checkout `root` its
 * cwd is in: its `writeTargets`, or, with an inline script that writes, every such path it names. `absoluteWrites`
 * gives the absolute ones.
 */
export function bashEdits(command, root) {
  if (typeof command !== "string" || !writes(command, root)) return [];
  const path = `(?:\\./)?((?:${topFolders()})/[\\w./-]*\\w)`;
  if (writesInline(command)) return [...new Set([...command.matchAll(new RegExp(`(?<![\\w./-])${path}`, "g"))].map((m) => m[1]))];
  const whole = new RegExp(`^${path}$`);
  const paths = writeTargets(command).map((t) => whole.exec(t)?.[1]);
  return [...new Set(paths.filter((p) => p !== undefined))];
}

/**
 * The absolute paths a Bash command writes that have a folder of `topFolders` on them, each a candidate write, by the
 * rule `bashEdits` keeps: `callOf` finds each one's checkout and keeps those under such a folder there.
 */
export function absoluteWrites(command) {
  if (typeof command !== "string") return [];
  const path = new RegExp(`(?<![\\w./~$-])/[\\w./-]*/(?:${topFolders()})/[\\w./-]*\\w`, "g");
  if (writesInline(command)) return [...new Set([...command.matchAll(path)].map((m) => m[0]))];
  return [...new Set(writeTargets(command).filter((t) => new RegExp(`^${path.source}$`).test(t)))];
}

/**
 * The folder Bash command `command` works in: the one a leading `cd DIR &&` enters, resolved against the call's
 * `cwd`, else `cwd`. A subagent's `cd` does not persist, so a phase owner that runs as one (its session's folder the
 * main checkout) starts each command in its run worktree with `cd <run worktree> && …`, and a leaf in its unit
 * worktree, where a `-p` owner's session already runs in its run worktree.
 */
export function commandDir(command, cwd) {
  const { commands, error } = readCommand(command);
  const [first, next] = commands;
  if (error !== null || !first || first.subs.length > 0 || next?.op !== "&&") return cwd;
  const [name, ...rest] = textsOf(first);
  const [dir, ...more] = rest[0] === "--" ? rest.slice(1) : rest;
  return name === "cd" && dir !== undefined && more.length === 0 ? resolve(cwd, dir.replace(/^~(?=\/|$)/, homedir())) : cwd;
}

/**
 * The git checkout holding `path` (a file or folder, which need not exist yet), or null when git finds none. Throws
 * when git cannot be started. `run` runs git: the real one, or a fake in a test.
 */
function checkoutOf(path, run) {
  let dir = path;
  while (!existsSync(dir)) {
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
  const cwd = statSync(dir).isDirectory() ? dir : dirname(dir);
  const top = run(cwd, "rev-parse", "--show-toplevel");
  if (top.ok) return top.out;
  if (top.reason === "spawn") throw new Error(`git rev-parse --show-toplevel could not run in ${cwd}: ${top.out}`);
  return null; // git's exit when the folder is not inside a work tree
}

/** Whether the `command` test of one of `warnings` matches Bash command `command`. */
const commandWarned = (command, warnings) => typeof command === "string" && warnings.some((w) => w.command?.(command));

/**
 * What hook input `input` edits and runs, in which checkout: `{ root, edits, runs }`, with `edits` repo-relative;
 * null for any other call that no `command` test of `warnings` matches, or one outside a checkout. `run` runs git. A Bash call that writes by absolute path into
 * another checkout (a worktree, with no leading `cd` into it) is reported against that checkout, since the sections go
 * with the file edited.
 */
export function callOf(input, run = git, warnings = WARNINGS) {
  const tool = input?.tool_name;
  const args = input?.tool_input ?? {};
  if (tool === "Bash") {
    const { command } = args;
    const runs = runNames(command);
    const cwd = commandDir(String(command), typeof input?.cwd === "string" ? input.cwd : process.cwd());
    const named = typeof command === "string" && new RegExp(`\\b(?:${topFolders()})/`).test(command);
    const warned = commandWarned(command, warnings);
    const root = runs.length || named || warned ? checkoutOf(cwd, run) : null;
    const edits = root ? bashEdits(command, root) : [];
    const elsewhere = new Map();
    const tracked = new RegExp(`^(?:${topFolders()})/`);
    // writes(command, "") counts any absolute target, so a command that writes nothing asks git nothing.
    for (const path of named && writes(command, "") ? absoluteWrites(command) : []) {
      const own = root !== null && path.startsWith(`${root}/`) && tracked.test(path.slice(root.length + 1));
      const top = own ? root : checkoutOf(dirname(path), run);
      if (!top || !writes(command, top)) continue;
      const rel = relative(top, path).split("\\").join("/");
      if (!tracked.test(rel)) continue;
      if (top !== root && !elsewhere.has(top)) elsewhere.set(top, []);
      const list = top === root ? edits : elsewhere.get(top);
      if (!list.includes(rel)) list.push(rel);
    }
    const [other] = elsewhere;
    if (other) return { root: other[0], edits: other[1], runs };
    return root && (runs.length || edits.length || warned) ? { root, edits, runs } : null;
  }
  if (!["Edit", "Write", "MultiEdit"].includes(tool) || typeof args.file_path !== "string") return null;
  const file = isAbsolute(args.file_path) ? args.file_path : resolve(typeof input?.cwd === "string" ? input.cwd : process.cwd(), args.file_path);
  const root = checkoutOf(dirname(file), run);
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
  } catch (error) {
    // No file yet (ENOENT), or one cut off by a parallel call's write (SyntaxError): nothing given that can be read.
    if (error?.code === "ENOENT" || error instanceof SyntaxError) return new Set();
    throw error;
  }
}

/**
 * The most characters of `additionalContext` one call gives: the harness saves hook context over about 10 KB to a file
 * and shows only a 2 KB preview, so sections past it were never read, yet were marked given.
 */
export const CONTEXT_CAP = 9000;

/**
 * The sections tagged for `call` that `delivered` does not hold, with their keys: one block per page, its line naming
 * the page and the sections, then their lines. `lib` holds `loadScopedPages`, `matchSections` and `selectIds`,
 * passed in since they are TypeScript the hook loads through tsx. A section that would take the lines past
 * `budget` characters is named instead, with its size and the command that prints it, and left out of the keys, so a
 * later call delivers it; its name is keyed (`named:`), so it is named once.
 */
export function sectionsFor(lib, call, delivered, budget = Infinity) {
  const lines = [];
  const keys = [];
  const skipped = [];
  let used = 0;
  for (const page of lib.loadScopedPages(call.root)) {
    const { file } = page;
    const match = lib.matchSections(page, { edits: call.edits, runs: call.runs });
    const key = (k) => `${file}#${page.sections[k].id}`;
    const fresh = match.printed.filter((k) => !delivered.has(key(k)));
    if (!fresh.length) continue;
    const top = fresh.filter((k) => page.sections[k].parent === null || !fresh.includes(page.sections[k].parent));
    const topOf = (k) => (top.includes(k) ? k : topOf(page.sections[k].parent));
    const shown = [];
    let tokens = 0;
    const body = [];
    for (const k of top) {
      const id = page.sections[k].id;
      const selection = lib.selectIds(page, [id]);
      if ("error" in selection) continue;
      const size = selection.lines.join("\n").length + 1;
      if (used + size > budget) {
        if (!delivered.has(`named:${key(k)}`)) {
          skipped.push(`${file}: #${id}, ~${selection.tokens}t not shown (the hook's context cap): print it with npm run -s procedure -- ${file}#${id}`);
          keys.push(`named:${key(k)}`);
        }
        continue;
      }
      used += size;
      shown.push(k);
      tokens += selection.tokens;
      body.push(...(body.length ? [""] : []), ...selection.lines);
    }
    if (!shown.length) continue;
    lines.push(...(lines.length ? [""] : []), `${file}: ${shown.map((k) => `#${page.sections[k].id}`).join(", ")}, ~${tokens}t`, "", ...body);
    keys.push(...fresh.filter((k) => shown.includes(topOf(k))).map(key));
  }
  if (skipped.length) lines.push(...(lines.length ? [""] : []), ...skipped);
  return { lines, keys };
}

/** The text a call with tool input `args` writes: a Bash call's whole command, or an edit tool's new text. */
export function writtenText(args) {
  return [args.command, args.content, args.new_string, ...(args.edits ?? []).map((e) => e.new_string)].filter((t) => typeof t === "string").join("\n");
}

/**
 * Those of `warnings` due for `call`, whose Bash command is `command` (none for an edit), that `delivered` does not hold, with
 * their keys; `leaf` when a subagent other than a phase owner makes the call, and `written` the text it writes.
 */
export function warningsFor(call, delivered, command, leaf = false, written = command ?? "", warnings = WARNINGS) {
  const due = warnings.filter(
    (w) =>
      !delivered.has(`warning:${w.id}`) &&
      ((w.applies && call.edits.some(w.applies)) || (w.runs && call.runs.some(w.runs)) || (typeof command === "string" && w.command?.(command)) || w.writes?.(written, call.edits)),
  );
  return { lines: due.map((w) => (leaf && w.leafText) || w.text), keys: due.map((w) => `warning:${w.id}`) };
}

/** The script names of the package.json at `root`, or null when it has none. */
function packageScripts(root) {
  const file = join(root, "package.json");
  if (!existsSync(file)) return null;
  return Object.keys(JSON.parse(readFileSync(file, "utf8")).scripts ?? {});
}

/** The edit distance between `a` and `b`. */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/**
 * A note for each script in `runs` that `scripts` (package.json's names; null when there is none) lacks, naming the
 * nearest one by edit distance with `-` and `:` read as the same, so `lint-meta-docs` finds `lint:meta-docs`.
 */
export function missingScriptNotes(runs, scripts) {
  if (!scripts?.length) return [];
  const plain = (name) => name.replace(/:/g, "-");
  return runs
    .filter((name) => !scripts.includes(name))
    .map((name) => {
      const nearest = scripts.reduce((best, s) => (distance(plain(name), plain(s)) < distance(plain(name), plain(best)) ? s : best));
      return `npm run ${name}: package.json has no such script; nearest: ${nearest}`;
    });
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

/** The TypeScript the hook needs, through tsx (`runner/src/lib/` holds `.ts` files that import each other). */
async function loadLib() {
  const { register } = await import("tsx/esm/api");
  register();
  const sections = await import("../lib/procedure-sections.ts");
  const rules = await import("../lib/project-rules.ts");
  return { loadScopedPages: rules.loadScopedPages, matchSections: sections.matchSections, selectIds: sections.selectIds };
}

/**
 * The answer for hook input `input`, or null; `dir` holds what each context was given, `run` runs git, `cap` is the most
 * characters of context, and `advice` loads the project's own warnings and notes.
 */
export async function decide(input, dir, mode, lib = loadLib, run = git, cap = CONTEXT_CAP, advice = projectAdvice) {
  const own = await advice();
  const all = [...WARNINGS, ...own.warnings];
  const call = callOf(input, run, all);
  if (!call) return null;
  const file = stateFile(dir, input);
  const delivered = given(file);
  const leaf = Boolean(input.agent_id) && input.agent_type !== "phase-owner";
  const warnings = warningsFor(call, delivered, input.tool_input?.command, leaf, writtenText(input.tool_input ?? {}), all);
  // Not once per session: each call to a missing script fails, a project's note is as lasting as what it is about, and neither holds a call in block mode.
  const notes = [...missingScriptNotes(call.runs, packageScripts(call.root)), ...own.notes(call, input)];
  // The cap less what goes beside the sections: the notes, the warnings and the sections' header.
  const beside = textFor(warnings, { lines: ["x"] }).length + notes.join("\n").length + 4;
  const pages = await lib();
  // Each page's line and the names of the sections left out come on top of the sections, so these give way until all of it fits.
  let budget = cap - beside;
  let sections = sectionsFor(pages, call, delivered, budget);
  let text = textFor(warnings, sections);
  for (let over; budget > 0 && (over = [...notes, text ?? ""].join("\n\n").length - cap) > 0; ) {
    budget -= over;
    sections = sectionsFor(pages, call, delivered, budget);
    text = textFor(warnings, sections);
  }
  if (text === null) return notes.length ? answer(notes.join("\n"), "context") : null;
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify([...delivered, ...warnings.keys, ...sections.keys]));
  return answer([...notes, text].join("\n\n"), mode);
}

/** The hook's rule (`rules.mjs`), for Bash and the edit tools; `said` is what the rules before it added, which its answer leaves room for. */
export async function rule(input, said) {
  const mode = process.env[MODE_ENV] === "block" ? "block" : "context";
  const out = await decide(input, tmpPath("cache", "procedure-at-edit"), mode, loadLib, git, CONTEXT_CAP - said);
  if (out === null) return null;
  const { permissionDecisionReason: deny, additionalContext: context } = out.hookSpecificOutput;
  return deny ? { deny } : { context };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["procedure-at-edit", rule]]);
