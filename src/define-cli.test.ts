import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import { pathToFileURL } from "node:url";

import { buildSync } from "esbuild";

import { defineCli, helpText, invocation, specJson, type CliIo, type CliSpec } from "./define-cli.mjs";
import { REPO_ROOT } from "./repo-paths.js";

/** What `exit` was called with, thrown so `parse` stops as the real `process.exit` would. */
class Exit extends Error {
  constructor(readonly code: number) {
    super(`exit ${code}`);
  }
}

/** Runs `parse` with captured output; `code` is the exit code, or undefined when parse returned. */
function run<S extends CliSpec>(spec: S, argv: string[], io: Partial<CliIo> = {}) {
  let out = "";
  let err = "";
  const all: CliIo = {
    env: {},
    argv1: "/repo/scripts/demo.ts",
    out: (text) => void (out += text),
    err: (text) => void (err += text),
    exit: (code) => {
      throw new Exit(code);
    },
    ...io,
  };
  try {
    return { result: defineCli(spec).parse(argv, all), out, err, code: undefined };
  } catch (error) {
    if (!(error instanceof Exit)) throw error;
    return { result: undefined, out, err, code: error.code };
  }
}

const isDate = (value: string) => !Number.isNaN(Date.parse(value));

const DEMO = {
  summary: "Demo: reads a log and sums it.",
  flags: {
    since: { type: "string", value: "DATE", help: "only samples at or after DATE", check: isDate },
    history: { type: "boolean", help: "print every sample, not the summary" },
    pack: { type: "string", value: "NAME", multiple: true, choices: ["a", "b"], help: "a pack to build" },
    out: { type: "string", value: "DIR", path: true, help: "where the output goes" },
  },
  args: [{ name: "file", path: true, optional: true, help: "the log to read" }],
  exits: { 0: "the summary printed", 1: ["no samples in the window", "no main checkout"] },
} as const satisfies CliSpec;

describe("defineCli help", () => {
  for (const flag of ["--help", "-h"]) {
    it(`${flag} prints the summary, each argument and flag with its help, and the exit codes, then exits 0`, () => {
      const { out, err, code, result } = run(DEMO, ["--since", "2026-01-01", flag]);
      assert.equal(code, 0);
      assert.equal(result, undefined);
      assert.equal(err, "");
      assert.match(out, /^Demo: reads a log and sums it\.\n/);
      assert.match(out, /usage: demo \[flags\] \[<file>\]/);
      assert.match(out, /\[<file>\] +the log to read \(a path from where you ran npm\)/);
      assert.match(out, /--since DATE +only samples at or after DATE/);
      assert.match(out, /--history +print every sample, not the summary/);
      assert.match(out, /--pack NAME +a pack to build \(one of a, b; may repeat\)/);
      assert.match(out, /-h, --help +print this help/);
      assert.match(out, /Exit codes:\n +0 +the summary printed\n +1 +no samples in the window\n +no main checkout\n +2 +a bad argument/);
    });
  }

  it("names the npm script when npm ran this file, and the file otherwise", () => {
    const npm = { npm_lifecycle_event: "demo-load", npm_lifecycle_script: "tsx scripts/demo.ts" };
    assert.deepEqual(invocation(npm, "/repo/scripts/demo.ts"), { name: "demo-load", usage: "npm run demo-load --" });
    assert.deepEqual(invocation({ ...npm, npm_lifecycle_script: "tsx scripts/verify.ts" }, "/repo/scripts/demo.ts"), { name: "demo", usage: "demo" });
    assert.match(run(DEMO, ["-h"], { env: npm }).out, /usage: npm run demo-load -- \[flags\]/);
  });

  it("--help=json prints the spec as data without running the script's work", () => {
    const { out, code } = run(DEMO, ["--help=json"]);
    assert.equal(code, 0);
    const spec = JSON.parse(out) as { flags: Record<string, { type: string; checked?: boolean }>; exits: Record<string, string[]> };
    assert.deepEqual(Object.keys(spec.flags), ["since", "history", "pack", "out"]);
    assert.equal(spec.flags.since!.checked, true);
    assert.deepEqual(spec.exits["1"], ["no samples in the window", "no main checkout"]);
    assert.ok(spec.exits["2"]);
    assert.deepEqual(specJson(DEMO), spec);
  });

  it("refuses a malformed spec when it is defined", () => {
    assert.throws(() => defineCli({ summary: "x", flags: { help: { type: "boolean", help: "mine" } } }), /owns/);
    assert.throws(() => defineCli({ summary: "x", flags: { a: { type: "boolean", short: "h", help: "a" } } }), /-h twice/);
    assert.throws(() => defineCli({ summary: "x", args: [{ name: "a", help: "a", variadic: true }, { name: "b", help: "b" }] }), /not last/);
    assert.throws(() => defineCli({ summary: "" }), /no summary/);
  });
});

describe("defineCli parse", () => {
  it("returns the flags and arguments, with defaults", () => {
    assert.deepEqual(run(DEMO, []).result, { flags: { history: false, pack: [] }, args: { file: undefined } });
    const { result } = run(DEMO, ["--since=2026-01-01", "--history", "--pack", "a", "--pack=b", "log.jsonl"], { cwd: "/work" });
    assert.deepEqual(result, { flags: { since: "2026-01-01", history: true, pack: ["a", "b"] }, args: { file: "/work/log.jsonl" } });
  });

  it("collects a variadic argument and takes words after -- as arguments", () => {
    const spec = { summary: "x", flags: { all: { type: "boolean", help: "all" } }, args: [{ name: "files", variadic: true, help: "files" }] } as const;
    assert.deepEqual(run(spec, ["a", "--all", "--", "--b"]).result, { flags: { all: true }, args: { files: ["a", "--b"] } });
    assert.deepEqual(run(spec, ["-h"]).code, 0);
    assert.match(run(spec, []).err, /missing <files>/);
  });

  const refusals: [string, string[], RegExp][] = [
    ["an unknown flag", ["--bogus"], /^demo: unknown flag --bogus \(see --help\)\n$/],
    ["an unknown short flag", ["-x"], /^demo: unknown flag -x /],
    ["a missing value at the end", ["--since"], /^demo: --since needs a value \(DATE\) /],
    ["a flag where the value goes", ["--since", "--history"], /^demo: --since needs a value \(DATE\) /],
    ["a value on a boolean flag", ["--history=yes"], /^demo: --history takes no value, not "yes" /],
    ["a value its check rejects", ["--since", "soon"], /^demo: --since wants DATE, not "soon" /],
    ["a value not among the choices", ["--pack", "c"], /^demo: --pack wants one of a, b, not "c" /],
    ["an extra argument", ["a.log", "b.log"], /^demo: unexpected argument "b.log" /],
    ["--help with a value but json", ["--help=yaml"], /^demo: --help takes no value but json/],
  ];
  for (const [what, argv, message] of refusals) {
    it(`refuses ${what} with one line on stderr and exit 2`, () => {
      const { out, err, code } = run(DEMO, argv);
      assert.equal(code, 2);
      assert.equal(out, "");
      assert.match(err, message);
      assert.equal(err.trimEnd().split("\n").length, 1);
    });
  }

  it("refuses a missing required argument with one line on stderr and exit 2", () => {
    const { err, code } = run({ summary: "x", args: [{ name: "story", help: "the story" }] }, []);
    assert.equal(code, 2);
    assert.equal(err, "demo: missing <story> (see --help)\n");
  });

  it("names what a check wanted when the check says", () => {
    const spec = { summary: "x", flags: { n: { type: "string", help: "n", check: (v: string) => /^\d+$/.test(v) || "a whole number" } } } as const;
    assert.match(run(spec, ["--n", "two"]).err, /--n wants a whole number, not "two"/);
  });
});

describe("defineCli paths", () => {
  const spec = { summary: "x", flags: { out: { type: "string", path: true, help: "out" } }, args: [{ name: "file", path: true, help: "file" }] } as const;

  it("resolves a relative path against INIT_CWD when npm set it", () => {
    const { result } = run(spec, ["--out", "o", "f.txt"], { env: { INIT_CWD: "/from/here" }, cwd: "/repo" });
    assert.deepEqual(result, { flags: { out: "/from/here/o" }, args: { file: "/from/here/f.txt" } });
  });

  it("resolves a relative path against the working directory when INIT_CWD is not set", () => {
    const { result } = run(spec, ["--out=o", "/abs/f.txt"], { env: {}, cwd: "/repo" });
    assert.deepEqual(result, { flags: { out: "/repo/o" }, args: { file: "/abs/f.txt" } });
  });
});

describe("defineCli commands", () => {
  const spec = {
    summary: "Backlog commands.",
    commands: {
      show: { summary: "Print one story's record.\nMore lines stay out of the list.", args: [{ name: "id", help: "the story" }] },
      done: { summary: "Mark a story done.", args: [{ name: "id", help: "the story" }], flags: { force: { type: "boolean", help: "even when blocked" } } },
    },
  } as const satisfies CliSpec;

  it("lists each subcommand with its summary under the parent's --help", () => {
    const { out, code } = run(spec, ["--help"]);
    assert.equal(code, 0);
    assert.match(out, /Commands:\n +show +Print one story's record\.\n +done +Mark a story done\.\n/);
    assert.doesNotMatch(out, /More lines/);
  });

  it("prints a subcommand's own help for <command> --help", () => {
    const { out, code } = run(spec, ["done", "--help"]);
    assert.equal(code, 0);
    assert.match(out, /^Mark a story done\.\n\nusage: demo done \[flags\] <id>/);
    assert.match(out, /--force +even when blocked/);
    assert.doesNotMatch(out, /Commands:/);
  });

  it("returns the command with its flags and arguments", () => {
    assert.deepEqual(run(spec, ["done", "--force", "s1"]).result, { command: "done", flags: { force: true }, args: { id: "s1" } });
  });

  it("refuses a missing or unknown command, or a subcommand's bad flag, with exit 2", () => {
    assert.match(run(spec, []).err, /^demo: wants a command: show, done /);
    assert.match(run(spec, ["list"]).err, /^demo: unknown command "list"; the commands are show, done /);
    const bad = run(spec, ["show", "--force", "s1"]);
    assert.equal(bad.code, 2);
    assert.match(bad.err, /^demo show: unknown flag --force /);
  });

  it("puts every command's spec in --help=json", () => {
    const json = JSON.parse(run(spec, ["--help=json"]).out) as { commands: Record<string, unknown> };
    assert.deepEqual(Object.keys(json.commands), ["show", "done"]);
    assert.equal(helpText(spec, "x").includes("Commands:"), true);
  });
});

describe("defineCli in a real process", () => {
  const dir = mkdtempSync(join(tmpdir(), "define-cli-"));
  const helper = pathToFileURL(resolve(REPO_ROOT, "src", "define-cli.mjs")).href;
  const script = join(dir, "demo.mjs");
  writeFileSync(
    script,
    `import { defineCli } from ${JSON.stringify(helper)};\n` +
      `const cli = defineCli({ summary: "A demo.", flags: { n: { type: "string", value: "N", help: "a number", check: (v) => /^\\d+$/.test(v) } } });\n` +
      `const { flags } = cli.parse(process.argv.slice(2));\n` +
      `console.log("ran " + (flags.n ?? "-"));\n`,
  );
  const node = (...args: string[]) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", env: { PATH: process.env.PATH ?? "" } });

  it("a .mjs script imports it; --help exits 0 before the script's next line runs", () => {
    const help = node("--help");
    assert.equal(help.status, 0);
    assert.match(help.stdout, /^A demo\./);
    assert.doesNotMatch(help.stdout, /ran/);
    assert.equal(node("--n", "3").stdout, "ran 3\n");
  });

  it("a refusal exits 2 with one line on stderr before the script's next line runs", () => {
    const bad = node("--n", "x");
    assert.equal(bad.status, 2);
    assert.equal(bad.stdout, "");
    assert.equal(bad.stderr, 'demo: --n wants N, not "x" (see --help)\n');
    rmSync(dir, { recursive: true, force: true });
  });

  it("a bundled src/<name>/cli.ts can import it", () => {
    const built = buildSync({
      stdin: { contents: `import { defineCli } from "./src/define-cli.mjs";\ndefineCli({ summary: "x" });\n`, resolveDir: REPO_ROOT, loader: "ts" },
      bundle: true,
      platform: "node",
      format: "esm",
      packages: "external",
      write: false,
    });
    assert.equal(built.errors.length, 0);
    assert.match(built.outputFiles[0]!.text, /function defineCli/);
  });
});
