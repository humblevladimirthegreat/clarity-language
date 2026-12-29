import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { edgeFindings, FORWARDS, namedModules, type RunnerPackage } from "./lint-runner-edge.ts";

const PACKAGE: RunnerPackage = { exports: { "./locks": "./src/exports/locks.ts" }, dependencies: { zod: "^4" }, devDependencies: { "@types/node": "^26" } };
const LOCKS = '/** The locks. */\n\n/** Takes the lock. */\nexport { hold } from "../lib/lock.ts";\n';

/** The findings on the exported module, the file behind it and `files`, as `file:line message`. */
const found = (files: Record<string, string>, pkg = PACKAGE): string[] =>
  edgeFindings(new Map(Object.entries({ ".runner/node_modules/story-runner/src/exports/locks.ts": LOCKS, ".runner/node_modules/story-runner/src/lib/lock.ts": "", "src/assert.ts": "", ...files })), pkg).map((f) => `${f.file}:${f.line} ${f.message}`);

describe("lint runner edge", () => {
  it("passes imports that stay on their side, a package the runner names, and one of an exported module", () => {
    assert.deepEqual(found({
      ".runner/node_modules/story-runner/src/a.ts": 'import { readFileSync } from "node:fs";\nimport type { z } from "zod/v4";\nimport { hold } from "./lib/lock.js";\nconst page = new URL("./page.html", import.meta.url);\nconst up = join(import.meta.dirname, "..", "package.json");\n',
      "scripts/a.mjs": 'import { hold } from "../.runner/node_modules/story-runner/src/exports/locks.ts";\nconst text = \'import { hold } from "../.runner/node_modules/story-runner/src/lib/lock.ts";\';\n',
    }), []);
  });

  it("fails on each way a file of the runner reaches out", () => {
    const reach = 'import type { A } from "../../src/assert.js";\nconst b = await import("../../src/assert.ts");\nexport { c } from "../../src/assert.ts";\nconst d = new URL("../../data/d.csv", import.meta.url);\nconst root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");\nimport { parse } from "yaml/part";\n';
    assert.deepEqual(found({ ".runner/node_modules/story-runner/src/a.ts": reach }), [
      ".runner/node_modules/story-runner/src/a.ts:1 `src/assert.ts` is outside the runner's folder",
      ".runner/node_modules/story-runner/src/a.ts:2 `src/assert.ts` is outside the runner's folder",
      ".runner/node_modules/story-runner/src/a.ts:3 `src/assert.ts` is outside the runner's folder",
      ".runner/node_modules/story-runner/src/a.ts:4 `data/d.csv` is outside the runner's folder",
      ".runner/node_modules/story-runner/src/a.ts:5 counts its way up to the project's root: ask `checkoutRoot()`",
      ".runner/node_modules/story-runner/src/a.ts:6 `yaml` is a package that .runner/node_modules/story-runner/package.json does not name",
    ]);
  });

  it("fails on an import past the exports, a type's too, but in a program left at its old path", () => {
    const past = 'import type { Lock } from "../.runner/node_modules/story-runner/src/lib/lock.ts";\n';
    assert.deepEqual(found({ "scripts/a.ts": past, [FORWARDS[0]!]: past }), ["scripts/a.ts:1 `.runner/node_modules/story-runner/src/lib/lock.ts` is not among the `exports` of .runner/node_modules/story-runner/package.json: import a module that is, or run the runner's command"]);
  });

  it("fails on an exported name with no sentence, on two in one line, and on an export that names no file", () => {
    const bare = found({ ".runner/node_modules/story-runner/src/exports/locks.ts": '/** The locks. */\n\nexport { hold } from "../lib/lock.ts";\n/** Both. */\nexport { a, b } from "../lib/lock.ts";\nexport * from "../lib/lock.ts";\n' });
    assert.deepEqual(bare, [
      ".runner/node_modules/story-runner/src/exports/locks.ts:3 `hold` has no sentence above it on what it promises",
      ".runner/node_modules/story-runner/src/exports/locks.ts:5 `a`, `b`: one name a line, each with its sentence",
      ".runner/node_modules/story-runner/src/exports/locks.ts:6 an exported module holds `export { name } from …` lines alone",
    ]);
    assert.throws(() => found({}, { exports: { "./gone": "./src/gone.ts" } }), /exports runner\/src\/gone\.ts, which is not there/);
  });

  it("reads no import in a comment", () => {
    assert.deepEqual(namedModules('// import "./a.ts";\n/* import "./b.ts"; */\n// see new URL("../c", import.meta.url)\nimport "./d.ts";\n'), [{ spec: "./d.ts", line: 4 }]);
  });
});
