// The help test (docs/meta/code-layout.md#script-arguments): every package.json script that reads its arguments
// with defineCli answers `--help` with exit 0 and a help text naming each flag of its spec, writes no file in the
// repo, and answers within the time limit. The scripts run side by side, as npm would run them but without npm's
// own start-up; scripts/lib/no-write-guard.mjs refuses and logs any write under the repo root.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, describe, it } from "node:test";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { loadCommandInputs } from "./lib/meta-docs-commands.js";
import { scriptEntries } from "./lib/script-specs.js";

/** The commands that are not repo CLIs: third-party tools and a test runner (the epic's non-goals). */
const NOT_REPO_CLIS = new Set(["generate:word", "dev", "typecheck", "docs:preview", "metaphor-assign-test"]);

/** The scripts each landed batch moved to defineCli, by `package.json` name; the test fails when one stops reading its arguments with it. */
const MOVED = [
  "machine-load",
  "unit-cap",
  "flashcards",
  // doc tools and lints
  "lint:ageben",
  "lint:forward-links",
  "lint:anchors",
  "lint:meta-docs",
  "lint:source-size",
  "lint:unused-results",
  "lint:test-hooks",
  "lint:prose",
  "lint:agent-summaries",
  "lint:cheat-sheet-print",
  "lint:json-format",
  "format-json",
  "docs:publish",
  "outline",
  "procedure",
  "page-refs",
  "page-lines",
  "page-readers",
  "peel-band",
  "peel-headings",
  "move-heading",
  "retarget-id",
  "plan-units",
  "changed-sections",
  "wording-only",
  "cheat-sheet-blocks",
  "agent-rules",
  // language tools
  "grammar-check",
  "parse-snapshot",
  "free-english-review",
  "llm-eval",
  "convert-word",
  "retie-docs",
  "rename-language",
  "grammar-map",
  "grammar-rows",
  "grammar-sets",
  "unassigned-rows",
  "engine-diff",
  "inventory-jobs",
  "core-vocabulary",
  "regloss-docs",
  "metaphor-assign",
  "lexicon-review",
  "lexicon-search",
  "check-compounds",
  "compound-fill",
  "lint:lexicon",
  "unused-roots",
  "english-helper-recall",
  "english-helper-eval",
  "english-helper-wordnet",
  "round-trip",
  "realize",
  "realizer-tables",
  "reader-fields",
  "spell-docs",
  "sweep",
  "scope-report",
  "context-report",
  "class-row",
  "solve-rows",
  "rejection-of",
  // run and build tooling
  "backlog",
  "run-queue",
  "run-story",
  "runner-ui",
  "conduct",
  "optimize",
  "optimization-ledger",
  "unit-worktree",
  "verify",
  "token-report",
  "usage-window",
  "run-stats",
  "fold-run-state",
  "handoff-check",
  "build",
  "test",
  "release",
  "test-times",
  "test-doc-reads",
  "deps",
  "move-decl",
];

/** How long one `--help` may take, start-up included, on a machine busy with the rest of the test run. */
const LIMIT_MS = 8000;

/** How many of one script's `<command> --help` runs go side by side. */
const COMMANDS_AT_ONCE = 4;

interface SpecJson {
  flags?: Record<string, unknown>;
  commands?: Record<string, SpecJson>;
}

const { scripts, read } = loadCommandInputs(REPO_ROOT);
/** Each script whose entry (for a bundled CLI, its `src/<name>/cli.ts`) reads its arguments with defineCli. */
const covered = Object.entries(scripts).filter(
  ([name, value]) => !NOT_REPO_CLIS.has(name) && scriptEntries(value, read).some((file) => read(file)?.includes("defineCli(")),
);

const dir = mkdtempSync(join(tmpdir(), "script-help-"));
const guard = pathToFileURL(join(REPO_ROOT, "scripts", "lib", "no-write-guard.mjs")).href;

interface Ran {
  code: number | null;
  stdout: string;
  stderr: string;
  ms: number;
}

/** The write guard's log for one script's runs. */
const logOf = (name: string) => join(dir, `${name.replace(/[^\w-]/g, "_")}.log`);

/** Runs a script's command with `extra` appended, as `npm run NAME -- …` would, under the write guard. */
function runScript(name: string, value: string, extra: string[]): Promise<Ran> {
  const env = {
    ...process.env,
    PATH: [join(REPO_ROOT, "node_modules", ".bin"), process.env["PATH"] ?? ""].join(delimiter),
    INIT_CWD: REPO_ROOT,
    npm_lifecycle_event: name,
    npm_lifecycle_script: value,
    NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --import=${guard}`.trim(),
    NO_WRITE_ROOT: REPO_ROOT,
    NO_WRITE_LOG: logOf(name),
  };
  const start = Date.now();
  return new Promise((done, fail) => {
    const child = spawn("sh", ["-c", `${value} "$@"`, "sh", ...extra], { cwd: REPO_ROOT, env, timeout: LIMIT_MS * 2 });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => void (stdout += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => void (stderr += chunk.toString()));
    child.on("error", fail);
    child.on("close", (code) => done({ code, stdout, stderr, ms: Date.now() - start }));
  });
}

/** What the write guard refused in `name`'s runs: one line per write, with its pid, call and path. */
function writes(name: string): string {
  try {
    return readFileSync(logOf(name), "utf8");
  } catch {
    return "";
  }
}

function checkHelp(label: string, ran: Ran): void {
  assert.equal(ran.code, 0, `${label} exited ${ran.code}:\n${ran.stderr.slice(0, 2000)}`);
  assert.ok(ran.ms < LIMIT_MS, `${label} took ${ran.ms} ms, over the ${LIMIT_MS} ms limit`);
}

function checkFlags(label: string, text: string, spec: SpecJson): void {
  for (const flag of Object.keys(spec.flags ?? {})) assert.match(text, new RegExp(`--${flag}(?![\\w-])`), `${label} does not name --${flag}`);
}

describe("every script that reads its arguments with defineCli answers --help", { concurrency: Math.max(2, Math.floor(availableParallelism() / 2)) }, () => {
  after(() => rmSync(dir, { recursive: true, force: true }));

  it("covers at least the scripts moved over so far", () => {
    for (const name of MOVED) assert.ok(covered.some(([n]) => n === name), `${name} is not covered`);
  });

  for (const [name, value] of covered) {
    it(name, async () => {
      const [help, json] = await Promise.all([runScript(name, value, ["--help"]), runScript(name, value, ["--help=json"])]);
      checkHelp(`npm run ${name} -- --help`, help);
      checkHelp(`npm run ${name} -- --help=json`, json);
      const spec = JSON.parse(json.stdout) as SpecJson;
      checkFlags(`npm run ${name} -- --help`, help.stdout, spec);
      const commands = Object.entries(spec.commands ?? {});
      for (const [command] of commands) assert.match(help.stdout, new RegExp(`^ +${command} `, "m"), `npm run ${name} -- --help does not list ${command}`);
      // A few commands at a time: a script with many (backlog has 21) started all at once loads its imports 21 times side by side and runs past the limit on a busy machine.
      const runs: Ran[] = [];
      for (let i = 0; i < commands.length; i += COMMANDS_AT_ONCE) {
        runs.push(...(await Promise.all(commands.slice(i, i + COMMANDS_AT_ONCE).map(([command]) => runScript(name, value, [command, "--help"])))));
      }
      commands.forEach(([command, sub], i) => {
        checkHelp(`npm run ${name} -- ${command} --help`, runs[i]!);
        checkFlags(`npm run ${name} -- ${command} --help`, runs[i]!.stdout, sub);
      });
      assert.equal(writes(name), "", `npm run ${name} wrote under the repo during --help (pid, call, path):\n${writes(name)}`);
    });
  }
});
