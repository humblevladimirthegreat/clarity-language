/** Tests of the spec reader of the `flags` lint: the sources a command runs, its command line, and a `--help=json` run read as a spec. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { commandLine, readHelpRun, relativeImports, scriptEntries, sourceClosure, specFlags, specImports, usesDefineCli } from "./script-specs.ts";

const SCRIPTS = { verify: "tsx scripts/verify.ts --quiet", parse: "node scripts/parse.mjs" };

const FILES: Record<string, string> = {
  "scripts/verify.ts": `import { parseArgs } from "./lib/verify-args.ts";\nimport { run } from "../src/run/index.js";`,
  "scripts/lib/verify-args.ts": `import "./deep.ts";\nexport const FLAGS = [];`,
  "scripts/lib/deep.ts": `import "./verify-args.ts";`,
  "src/run/index.ts": `export const run = () => 0;`,
  "scripts/parse.mjs": `import { runBundled } from "./lib/run-bundled.mjs";\nawait runBundled("parse");`,
  "scripts/lib/run-bundled.mjs": `export async function runBundled(name, extraEntries = []) {}`,
  "src/parse/cli.ts": `import { cli } from "./cli-args.js";`,
  "src/parse/cli-args.ts": `import { defineCli } from "../define-cli.mjs";`,
  "src/define-cli.mjs": `export function defineCli() {}`,
  "scripts/find.mjs": `await runBundled("find", ["worker.ts"]);`,
  "src/find/cli.ts": ``,
  "src/find/worker.ts": ``,
  ".runner/node_modules/story-runner/src/backlog.ts": `import { type Key, cli as spec, other } from "./lib/backlog-cli.ts";\nimport { defineCli } from "../src/define-cli.mjs";`,
  ".runner/node_modules/story-runner/src/lib/backlog-cli.ts": `export const cli = defineCli({});\nexport const other = 1;`,
};
const read = (path: string): string | undefined => FILES[path];

describe("the sources a command runs", () => {
  it("follows a script's files and runBundled to the CLI, its spec and its extra entries", () => {
    assert.deepEqual(scriptEntries(SCRIPTS.parse, read), ["scripts/parse.mjs", "src/parse/cli.ts", "src/parse/cli-args.ts"]);
    assert.deepEqual(scriptEntries("node scripts/find.mjs", read), ["scripts/find.mjs", "src/find/cli.ts", "src/find/cli-args.ts", "src/find/worker.ts"]);
  });

  it("counts no module a command preloads as its entry", () => {
    assert.deepEqual(scriptEntries("tsx --import=./scripts/lib/deep.ts scripts/verify.ts --quiet", read), ["scripts/verify.ts"]);
  });

  it("follows relative imports to every level, once each, and drops files that do not exist", () => {
    assert.deepEqual(sourceClosure(scriptEntries(SCRIPTS.verify, read), read), ["scripts/lib/deep.ts", "scripts/lib/verify-args.ts", "scripts/verify.ts", "src/run/index.ts"]);
    assert.deepEqual(sourceClosure(scriptEntries(SCRIPTS.parse, read), read), [
      "scripts/lib/run-bundled.mjs",
      "scripts/parse.mjs",
      "src/define-cli.mjs",
      "src/parse/cli-args.ts",
      "src/parse/cli.ts",
    ]);
  });

  it("gives targets that share a file the same closures when each file's imports are kept", () => {
    const kept = new Map<string, string[]>();
    let reused = 0;
    const importsOf = (file: string, source: string) => {
      if (kept.has(file)) reused++;
      else kept.set(file, relativeImports(file, source, read));
      return kept.get(file)!;
    };
    for (const entry of ["scripts/verify.ts", "scripts/lib/deep.ts"]) {
      assert.deepEqual(sourceClosure([entry], read, importsOf), sourceClosure([entry], read));
    }
    assert.equal(reused, 2);
  });
});

describe("specImports", () => {
  it("finds the defineCli results an entry imports by name from a spec module, under the names it binds", () => {
    assert.deepEqual(specImports(".runner/node_modules/story-runner/src/backlog.ts", read), [{ file: ".runner/node_modules/story-runner/src/lib/backlog-cli.ts", names: ["spec"] }]);
    assert.equal(usesDefineCli(".runner/node_modules/story-runner/src/backlog.ts", read), true);
    assert.equal(usesDefineCli("scripts/verify.ts", read), false);
    assert.equal(usesDefineCli("src/parse/cli.ts", read), false);
  });
});

describe("commandLine", () => {
  it("runs a script by its package.json value and a file by node or tsx", () => {
    assert.equal(commandLine({ kind: "script", target: "verify" }, SCRIPTS, read), "tsx scripts/verify.ts --quiet");
    assert.equal(commandLine({ kind: "file", target: "scripts/parse.mjs" }, SCRIPTS, read), "node scripts/parse.mjs");
    assert.equal(commandLine({ kind: "file", target: "scripts/verify.ts" }, SCRIPTS, read), "tsx scripts/verify.ts");
  });

  it("gives nothing for a script or a file that does not exist", () => {
    assert.equal(commandLine({ kind: "script", target: "gone" }, SCRIPTS, read), undefined);
    assert.equal(commandLine({ kind: "file", target: "scripts/gone.ts" }, SCRIPTS, read), undefined);
  });
});

describe("readHelpRun", () => {
  it("keeps the flag names of a spec and of each command", () => {
    const json = { summary: "x", flags: { since: { type: "string" } }, exits: {}, commands: { show: { summary: "y", flags: { json: {} } } } };
    assert.deepEqual(readHelpRun({ code: 0, stdout: JSON.stringify(json), stderr: "" }), { spec: { flags: ["since"], commands: { show: { flags: ["json"] } } } });
    assert.deepEqual(specFlags({ summary: "x" }), { flags: [] });
  });

  it("says why a run gave no spec", () => {
    assert.deepEqual(readHelpRun({ code: 1, stdout: "", stderr: "Error: boom\n  at x" }), { error: "--help=json exited 1: Error: boom" });
    assert.match((readHelpRun({ code: 0, stdout: "usage: x [--y]", stderr: "" }) as { error: string }).error, /does not read its arguments with defineCli/);
    assert.match((readHelpRun({ code: 0, stdout: "[1]", stderr: "" }) as { error: string }).error, /printed no spec/);
  });
});
