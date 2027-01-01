import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import { pathToFileURL } from "node:url";

import { buildSync } from "esbuild";

import { CliRefusal, defineCli, helpText, invocation, specJson, type CliIo, type CliSpec } from "./define-cli.mjs";
import { REPO_ROOT } from "./repo-paths.js";
import { ab } from "./ageben-marks.js";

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
  it("--help prints the summary, each argument and flag with its help, and the exit codes, then exits 0, as -h does", () => {
    const { out, err, code } = run(DEMO, ["--since", "2026-01-01", "--help"]);
    assert.equal(run(DEMO, ["-h"]).out, out);
    assert.equal(code, 0);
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
    assert.equal(spec.flags["since"]!.checked, true);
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
    assert.deepEqual(run(DEMO, []).result, { flags: { history: false, pack: [] }, args: { file: undefined }, given: [] });
    const { result } = run(DEMO, ["--since=2026-01-01", "--history", "--pack", "a", "--pack=b", "log.jsonl"], { cwd: "/work" });
    assert.deepEqual(result, {
      flags: { since: "2026-01-01", history: true, pack: ["a", "b"] },
      args: { file: "/work/log.jsonl" },
      given: [
        { name: "since", value: "2026-01-01" },
        { name: "history", value: true },
        { name: "pack", value: "a" },
        { name: "pack", value: "b" },
      ],
    });
  });

  it("collects a variadic argument and takes words after -- as arguments", () => {
    const spec = { summary: "x", flags: { all: { type: "boolean", help: "all" } }, args: [{ name: "files", variadic: true, help: "files" }] } as const;
    assert.deepEqual(run(spec, ["a", "--all", "--", "--b"]).result, { flags: { all: true }, args: { files: ["a", "--b"] }, given: [{ name: "all", value: true }] });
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
  it("refuses each bad argument with one line on stderr and exit 2", () => {
    for (const [what, argv, message] of refusals) {
      const { out, err, code } = run(DEMO, argv);
      assert.equal(code, 2, what);
      assert.equal(out, "", what);
      assert.match(err, message, what);
      assert.equal(err.trimEnd().split("\n").length, 1, what);
    }
  });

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
    assert.deepEqual(result, { flags: { out: "/from/here/o" }, args: { file: "/from/here/f.txt" }, given: [{ name: "out", value: "/from/here/o" }] });
  });

  it("resolves a relative path against the working directory when INIT_CWD is not set", () => {
    const { result } = run(spec, ["--out=o", "/abs/f.txt"], { env: {}, cwd: "/repo" });
    assert.deepEqual(result, { flags: { out: "/repo/o" }, args: { file: "/abs/f.txt" }, given: [{ name: "out", value: "/repo/o" }] });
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
    assert.deepEqual(run(spec, ["done", "--force", "s1"]).result, { command: "done", flags: { force: true }, args: { id: "s1" }, given: [{ name: "force", value: true }] });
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

describe("defineCli default reading beside commands", () => {
  const spec = {
    summary: "Readings of Ageben text, or a command over a file.",
    flags: { json: { type: "boolean", help: "print JSON" } },
    args: [{ name: "text", variadic: true, optional: true, help: "Ageben text" }],
    commands: { log: { summary: "Print a conversation's log.", args: [{ name: "file", help: "the conversation" }] } },
  } as const satisfies CliSpec;

  it("reads a line that names no command with the spec's own flags and arguments", () => {
    assert.deepEqual(run(spec, ["--json", ab("zazozon."), "log"]).result, {
      command: undefined,
      flags: { json: true },
      args: { text: [ab("zazozon."), "log"] },
      given: [{ name: "json", value: true }],
    });
    assert.deepEqual(run(spec, ["lgo"]).result, { command: undefined, flags: { json: false }, args: { text: ["lgo"] }, given: [] });
    assert.equal(run(spec, ["log", "f.txt"]).result?.command, "log");
  });

  it("shows the default usage, the commands, and the spec's own arguments and flags in --help", () => {
    const { out, code } = run(spec, ["-h"]);
    assert.equal(code, 0);
    assert.match(out, /usage: demo \[flags\] \[<text>…\]\n +demo <command> \[flags\]\n +demo <command> --help\n/);
    assert.match(out, /Commands:\n +log +Print a conversation's log\.\n/);
    assert.match(out, /--json +print JSON/);
  });
});

describe("defineCli bare values, multi-word flags and order", () => {
  const isTerm = (word: string) => word === "..." || word.includes("=");
  const spec = {
    summary: "x",
    flags: {
      program: { type: "string", value: "VIEW", bare: "case", choices: ["case", "full"], help: "print the program" },
      seq: { type: "string", value: "TERM", multiple: true, more: isTerm, check: isTerm, help: "terms in order" },
      word: { type: "string", value: "TERM", multiple: true, help: "a word" },
    },
    args: [{ name: "paths", variadic: true, optional: true, help: "paths" }],
  } as const satisfies CliSpec;

  it("gives a bare flag its bare value alone, and its own after =, never the next word", () => {
    assert.equal(run(spec, ["--program", "docs"]).result?.flags.program, "case");
    assert.deepEqual(run(spec, ["--program", "docs"]).result?.args.paths, ["docs"]);
    assert.equal(run(spec, ["--program=full"]).result?.flags.program, "full");
    assert.match(run(spec, ["--program=half"]).err, /--program wants one of case, full, not "half"/);
    assert.match(run(spec, ["-h"]).out, /--program\[=VIEW\] +print the program \(one of case, full; alone: case\)/);
  });

  it("lets a flag with more take each next word it accepts, and keeps every flag in command-line order", () => {
    const { result } = run(spec, ["--seq", "a=1", "...", "b=2", "docs", "--word", "c=3", "--seq", "d=4"]);
    assert.deepEqual(result?.flags.seq, [["a=1", "...", "b=2"], ["d=4"]]);
    assert.deepEqual(result?.args.paths, ["docs"]);
    assert.deepEqual(
      result?.given.map((g) => g.name),
      ["seq", "word", "seq"],
    );
    assert.match(run(spec, ["--seq", "docs"]).err, /--seq wants TERM, not "docs"/);
    assert.match(run(spec, ["-h"]).out, /--seq TERM… +terms in order/);
    assert.equal((JSON.parse(run(spec, ["--help=json"]).out) as { flags: { seq: { more?: boolean } } }).flags.seq.more, true);
  });

  it("checks a flag with more on its first word only, taking each later word unchecked", () => {
    const print = { summary: "x", flags: { print: { type: "string", value: "SOURCE", more: isTerm, check: (v: string) => v === "a" || "a source (a)", help: "print" } } } as const satisfies CliSpec;
    assert.deepEqual(run(print, ["--print", "a", "k=1", "j=2"]).result?.flags.print, ["a", "k=1", "j=2"]);
    assert.match(run(print, ["--print", "k=1"]).err, /--print wants a source \(a\), not "k=1"/);
  });

  it("refuses bare or more on a boolean flag, and both on one flag", () => {
    assert.throws(() => defineCli({ summary: "x", flags: { a: { type: "boolean", bare: "y", help: "a" } } }), /is boolean/);
    assert.throws(() => defineCli({ summary: "x", flags: { a: { type: "string", bare: "y", more: isTerm, help: "a" } } }), /both bare and more/);
  });

  it("lets a flag with empty take '', which any other string flag refuses as a missing value", () => {
    const spec = { summary: "x", flags: { replace: { type: "string", value: "TEMPLATE", empty: true, help: "r" }, word: { type: "string", value: "TERM", help: "w" } } } as const satisfies CliSpec;
    assert.equal(run(spec, ["--replace", ""]).result?.flags.replace, "");
    assert.equal(run(spec, ["--replace="]).result?.flags.replace, "");
    assert.match(run(spec, ["--word", ""]).err, /--word needs a value \(TERM\)/);
    assert.throws(() => defineCli({ summary: "x", flags: { a: { type: "boolean", empty: true, help: "a" } } }), /is boolean/);
  });
});

describe("defineCli flags that gather", () => {
  const spec = {
    summary: "x",
    flags: {
      check: { type: "string", value: "FILE", gathers: true, help: "check these files" },
      render: { type: "string", value: "PAGE", gathers: true, check: (v: string) => v.endsWith(".md") || "a page", help: "render these pages" },
      write: { type: "boolean", help: "write" },
      page: { type: "string", value: "PAGE", help: "one page" },
    },
  } as const satisfies CliSpec;

  it("gives each word to the last flag that gathers, past flags that do not, adding to a flag given again", () => {
    const { result } = run(spec, ["--check", "a.ts", "--render", "--write", "x.md", "--page", "p.md", "y.md", "--check=b.ts", "c.ts"]);
    assert.deepEqual(result?.flags.check, ["a.ts", "b.ts", "c.ts"]);
    assert.deepEqual(result?.flags.render, ["x.md", "y.md"]);
    assert.equal(result?.flags.page, "p.md");
    assert.equal(result?.flags.write, true);
    assert.deepEqual(
      result?.given.map((g) => g.name),
      ["check", "render", "write", "page", "check"],
    );
  });

  it("is an empty list alone and undefined when not given; a word before any such flag is refused", () => {
    const { result } = run(spec, ["--render"]);
    assert.deepEqual(result?.flags.render, []);
    assert.equal(result?.flags.check, undefined);
    assert.match(run(spec, ["a.ts", "--check"]).err, /unexpected argument "a.ts"/);
    assert.match(run(spec, ["--render", "x.ts"]).err, /--render wants a page, not "x.ts"/);
  });

  it("shows its words as optional in help and refuses gathers with bare, more, multiple, default or boolean", () => {
    assert.match(run(spec, ["-h"]).out, /--check \[FILE…\] +check these files \(takes each word after it/);
    assert.equal((JSON.parse(run(spec, ["--help=json"]).out) as { flags: { check: { gathers?: boolean } } }).flags.check.gathers, true);
    assert.throws(() => defineCli({ summary: "x", flags: { a: { type: "string", gathers: true, multiple: true, help: "a" } } }), /gathers/);
    assert.throws(() => defineCli({ summary: "x", flags: { a: { type: "boolean", gathers: true, help: "a" } } }), /is boolean/);
  });
});

describe("defineCli read and refuse", () => {
  it("read throws a bad argument as a CliRefusal with its bare message, naming a subcommand", () => {
    const cli = defineCli(DEMO);
    assert.throws(() => cli.read(["--bogus"]), (error: unknown) => error instanceof CliRefusal && error.message === "unknown flag --bogus");
    const commands = defineCli({ summary: "x", commands: { show: { summary: "s", args: [{ name: "id", help: "id" }] } } });
    assert.throws(() => commands.read(["show"]), (error: unknown) => error instanceof CliRefusal && error.command === "show" && /missing <id>/.test(error.message));
  });

  it("refuse given a command names it after the script", () => {
    let err = "";
    try {
      defineCli(DEMO).refuse("--actions needs --as", {
        env: {},
        argv1: "/repo/scripts/demo.ts",
        err: (text) => void (err += text),
        exit: (n) => {
          throw new Exit(n);
        },
      }, "ask");
    } catch (error) {
      if (!(error instanceof Exit)) throw error;
    }
    assert.equal(err, "demo ask: --actions needs --as (see --help)\n");
  });

  it("refuse prints one line naming the script and exits 2", () => {
    let err = "";
    let code: number | undefined;
    try {
      defineCli(DEMO).refuse("--loose goes with --llm-prompt", {
        env: {},
        argv1: "/repo/scripts/demo.ts",
        err: (text) => void (err += text),
        exit: (n) => {
          code = n;
          throw new Exit(n);
        },
      });
    } catch (error) {
      if (!(error instanceof Exit)) throw error;
    }
    assert.equal(code, 2);
    assert.equal(err, "demo: --loose goes with --llm-prompt (see --help)\n");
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
  const node = (...args: string[]) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", env: { PATH: process.env["PATH"] ?? "" } });

  it("a .mjs script imports it; --help exits 0 before the script's next line runs", () => {
    const help = node("--help");
    assert.equal(help.status, 0);
    assert.match(help.stdout, /^A demo\./);
    assert.doesNotMatch(help.stdout, /ran/);
    assert.equal(node("--n", "3").stdout, "ran 3\n");
  });

  it("a script that prints much and then calls process.exit loses none of it into a pipe", () => {
    const loud = join(dir, "loud.mjs");
    const body = `process.stdout.write("o".repeat(1_000_000)); process.stderr.write("e".repeat(1_000_000)); process.exit(3);`;
    writeFileSync(loud, `import { defineCli } from ${JSON.stringify(helper)};\ndefineCli({ summary: "Loud." }).parse([]);\n${body}\n`);
    const run = spawnSync(process.execPath, [loud], { encoding: "utf8", maxBuffer: 4_000_000 });
    assert.deepEqual([run.status, run.stdout.length, run.stderr.length], [3, 1_000_000, 1_000_000]);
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
