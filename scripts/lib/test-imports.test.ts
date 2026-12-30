import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { importChain, importGraph, importSpecifiers, reaching, resolveImport, scanGraph, scanImports } from "./test-imports.js";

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

  it("leaves out an import a comment writes, and keeps one after a `//` inside a string", () => {
    const comments = ["/**", " * Follows an `import(` of any path, as import(name) does, and import(\"./gone.js\").", " */", "// import { a } from \"./a.js\"; await import(path)", "const n = 1; // then import(n)"].join("\n");
    assert.deepEqual(scanImports(comments), { specs: [], dynamic: false });
    assert.deepEqual(scanImports('const url = "https://x"; const m = await import(url);'), { specs: [], dynamic: true });
    assert.deepEqual(scanImports('/* lazy */ const m = await import("./m.js");'), { specs: ["./m.js"], dynamic: false });
  });

  it("follows a module that createRequire loads, and marks one it cannot tell", () => {
    const head = 'import { createRequire } from "node:module";\n';
    const scan = (code: string) => {
      const { specs, dynamic } = scanImports(head + code);
      return { specs: specs.filter((spec) => spec !== "node:module"), dynamic };
    };
    assert.deepEqual(scan('const main = () => createRequire(import.meta.url)("../lib/x.ts").MAIN;'), { specs: ["../lib/x.ts"], dynamic: false });
    assert.deepEqual(scan('const ts = createRequire(import.meta.url)("typescript");'), { specs: ["typescript"], dynamic: false });
    for (const code of ["createRequire(import.meta.url)(path);", 'const require = createRequire(import.meta.url);\nrequire("./x.cjs");', 'createRequire(join(root, "package.json"))("./x.cjs");']) assert.deepEqual(scan(code), { specs: [], dynamic: true }, code);
    assert.deepEqual(scan('// createRequire(import.meta.url)("./gone.ts")\nconst s = "createRequire(import.meta.url)(path)";'), { specs: [], dynamic: false });
    const texts: Record<string, string> = { "hooks/t.test.ts": 'import "./hook.mjs";', "hooks/hook.mjs": `${head}createRequire(import.meta.url)("../lib/x.ts");`, "lib/x.ts": 'import "./y.js";', "lib/y.ts": "" };
    assert.deepEqual([...importGraph(["hooks/t.test.ts"], (path) => texts[path]!, (path) => path in texts).keys()], ["hooks/t.test.ts", "hooks/hook.mjs", "lib/x.ts", "lib/y.ts"]);
  });

  it("resolves a relative specifier to the file tsx loads, and no package", () => {
    const files = new Set(["src/a.ts", "src/b.mjs", "src/dir/index.ts", "src/c.js"]);
    const exists = (path: string) => files.has(path);
    assert.deepEqual(
      ["./a.js", "./b.mjs", "./dir", "./dir/index.js", "./c.js", "./a", "chevrotain", "./gone.js"].map((spec) => resolveImport("src/x.ts", spec, exists)),
      ["src/a.ts", "src/b.mjs", "src/dir/index.ts", "src/dir/index.ts", "src/c.js", "src/a.ts", undefined, undefined],
    );
  });

  it("marks a module blind on an import() of a computed path or a specifier that names no file", () => {
    const texts: Record<string, string> = {
      "t.test.ts": 'import "./ok.js";\nimport "chevrotain";\nimport { x } from "node:fs";\nimport data from "./rows.json" with { type: "json" };',
      "ok.ts": 'const m = await import("./lazy.js");\nexport type T = typeof import("./lazy.js");',
      "lazy.ts": "const m = await import(`./${name}.js`);",
      "gone.test.ts": 'import "./missing.js";\nimport "#alias";',
      "rows.json": "[]",
    };
    const graph = scanGraph(["t.test.ts", "gone.test.ts"], (path) => scanImports(texts[path]!), (path) => path in texts);
    assert.deepEqual(Object.fromEntries([...graph].map(([file, node]) => [file, node])), {
      "t.test.ts": { imports: ["ok.ts", "rows.json"], blind: [] },
      "ok.ts": { imports: ["lazy.ts"], blind: [] },
      "lazy.ts": { imports: [], blind: ["an import() or a createRequire() call of a path that is not a string literal"] },
      "rows.json": { imports: [], blind: [] },
      "gone.test.ts": { imports: [], blind: ["an import of ./missing.js, which names no file", "an import of #alias, which names no file"] },
    });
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
