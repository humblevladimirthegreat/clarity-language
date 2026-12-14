import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { importChain, importGraph, importSpecifiers, reaching, resolveImport } from "./test-imports.js";

describe("test imports", () => {
  it("reads run-time specifiers and leaves out type-only imports and exports", () => {
    const text = [
      'import { a } from "./a.js";',
      'import type { B } from "./b.js";',
      'import * as c from "../c.ts";',
      'import "./side.js";',
      'export { d } from "./d.js";',
      'export type { E } from "./e.js";',
      'export * from "./f.js";',
      'import {\n  g,\n  h,\n} from "./gh.js";',
      'const lazy = await import("./lazy.js");',
      'type Mod = typeof import("./type-only.js");',
      'import { readFileSync } from "node:fs";',
      'const s = "import x from \'./not-a-line.js\'";',
    ].join("\n");
    assert.deepEqual(importSpecifiers(text), ["./a.js", "../c.ts", "./side.js", "./d.js", "./f.js", "./gh.js", "./lazy.js", "node:fs"]);
  });

  it("resolves a relative specifier to the file tsx loads, and no package", () => {
    const files = new Set(["src/a.ts", "src/b.mjs", "src/dir/index.ts", "src/c.js"]);
    const exists = (path: string) => files.has(path);
    assert.deepEqual(
      ["./a.js", "./b.mjs", "./dir", "./dir/index.js", "./c.js", "./a", "chevrotain", "./gone.js"].map((spec) => resolveImport("src/x.ts", spec, exists)),
      ["src/a.ts", "src/b.mjs", "src/dir/index.ts", "src/dir/index.ts", "src/c.js", "src/a.ts", undefined, undefined],
    );
  });

  it("finds every file that reaches the target through a cycle, and the shortest chain to it", () => {
    const texts: Record<string, string> = {
      "t1.test.ts": 'import "./m1.ts";',
      "t2.test.ts": 'import "./m3.ts";',
      "m1.ts": 'import "./m2.ts"; import "./parser.ts";',
      "m2.ts": 'import "./m1.ts";',
      "m3.ts": 'import type { P } from "./parser.ts";',
      "parser.ts": "",
    };
    const graph = importGraph(["t1.test.ts", "t2.test.ts"], (path) => texts[path]!, (path) => path in texts);
    assert.deepEqual([...reaching(graph, "parser.ts")].sort(), ["m1.ts", "m2.ts", "parser.ts", "t1.test.ts"]);
    assert.deepEqual(importChain(graph, "t1.test.ts", "parser.ts"), ["t1.test.ts", "m1.ts", "parser.ts"]);
    assert.equal(importChain(graph, "t2.test.ts", "parser.ts"), undefined);
  });
});
