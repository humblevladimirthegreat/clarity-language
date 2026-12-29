import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { edgeFindings, namedModules } from "./lint-runner-edge.ts";

const EXPORTED = new Set(["src/exports/locks.ts", "src/exports/plain.mjs"]);

/** The findings on `files`, as `file:line message`. */
const found = (files: Record<string, string>): string[] => edgeFindings(new Map(Object.entries(files)), EXPORTED).map((f) => `${f.file}:${f.line} ${f.message}`);

describe("lint runner edge", () => {
  it("passes an import of an exported module, one of this repo's own, and an import inside a string", () => {
    assert.deepEqual(found({
      "scripts/a.mjs": 'import { hold } from "../.runner/node_modules/story-runner/src/exports/plain.mjs";\nimport { b } from "./b.ts";\nconst text = \'import { hold } from "../.runner/node_modules/story-runner/src/lib/lock.ts";\';\n',
      "scripts/lib/b.ts": 'const { hold } = await import("../../.runner/node_modules/story-runner/src/exports/locks.ts");\n',
    }), []);
  });

  it("fails on an import past the exports, a type's, a dynamic one and a re-export too", () => {
    const past = (from: string): string => `\`.runner/node_modules/story-runner/src/lib/${from}\` is not among the \`exports\` of .runner/node_modules/story-runner/package.json: import a module that is, or run the runner's command`;
    assert.deepEqual(found({
      "scripts/a.ts": 'import type { Lock } from "../.runner/node_modules/story-runner/src/lib/lock.ts";\nconst b = await import("../.runner/node_modules/story-runner/src/lib/b.mjs");\nexport { c } from "../.runner/node_modules/story-runner/src/lib/c.ts";\n',
    }), [`scripts/a.ts:1 ${past("lock.ts")}`, `scripts/a.ts:2 ${past("b.mjs")}`, `scripts/a.ts:3 ${past("c.ts")}`]);
  });

  it("reads no import in a comment, and none of a package", () => {
    assert.deepEqual(namedModules('// import "./a.ts";\n/* import "./b.ts"; */\nimport ts from "typescript";\nimport "./d.ts";\n'), [{ spec: "./d.ts", line: 4 }]);
  });
});
