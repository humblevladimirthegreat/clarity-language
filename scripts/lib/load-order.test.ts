import assert from "node:assert/strict";
import { describe, it } from "node:test";

import ts from "typescript";

import { loadOrder } from "./load-order.ts";

/** A program of in-memory files under /p/, with no lib. */
function program(files: Record<string, string>): ts.Program {
  const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true, noEmit: true, noLib: true, types: [] };
  const host = ts.createCompilerHost(options);
  const text = (name: string): string | undefined => files[name.replace(/^\/p\//, "")];
  host.fileExists = (name) => text(name) !== undefined;
  host.readFile = text;
  host.directoryExists = (dir) => dir === "/p";
  host.realpath = (path) => path;
  host.getSourceFile = (name, version) => {
    const t = text(name);
    return t === undefined ? undefined : ts.createSourceFile(name, t, version, true);
  };
  return ts.createProgram({ rootNames: Object.keys(files).map((f) => `/p/${f}`), options, host });
}

describe("loadOrder", () => {
  it("fails a load-time read across a value-import cycle and passes a function-only one", () => {
    const p = program({
      // A read in place: A's initializer reads B's const.
      "a.ts": `import { B } from "./b.ts";\nexport const A = [B];\nexport function a(): number { return 1; }`,
      "b.ts": `import { a } from "./a.ts";\nexport const B = 2;\nexport function b(): number { return a(); }`,
      // Function-only: each calls the other only from inside a function.
      "c.ts": `import { d } from "./d.ts";\nexport function c(): number { return d(); }`,
      "d.ts": `import { c } from "./c.ts";\nexport function d(): number { return 1; }\nexport function e(): number { return c(); }`,
      // A read through a call: E's initializer calls f, whose body reads F while f.ts may still be loading.
      "e.ts": `import { f } from "./f.ts";\nexport const E = f();`,
      "f.ts": `import { E } from "./e.ts";\nconst F = 3;\nexport function f(): number { return F; }\nexport function g(): number { return E; }`,
      // A function stored in a table, not called, and a script's entry guard.
      "h.ts": `import { k } from "./k.ts";\nexport const H = { k };\nif (import.meta.url === process.argv[1]) k();`,
      "k.ts": `import { H } from "./h.ts";\nconst K = 1;\nexport function k(): number { return K + Object.keys(H).length; }`,
      // A type-only use makes no edge, so no cycle.
      "m.ts": `import { N } from "./n.ts";\nexport const M: N = 1;`,
      "n.ts": `import { M } from "./m.ts";\nexport type N = number;\nexport const N2 = M;`,
    });
    const { cycles, reads } = loadOrder(
      p.getSourceFiles().filter((sf) => sf.fileName.startsWith("/p/")),
      p.getTypeChecker(),
    );
    const name = (f: string): string => f.replace("/p/", "");
    assert.deepEqual(
      cycles.map((c) => c.map(name).sort()),
      [
        ["a.ts", "b.ts"],
        ["c.ts", "d.ts"],
        ["e.ts", "f.ts"],
        ["h.ts", "k.ts"],
      ],
    );
    assert.deepEqual(
      reads.map((r) => ({ file: name(r.file), root: r.root, chain: r.chain, at: `${name(r.readFile)}:${r.readLine}`, name: r.name, target: name(r.target) })),
      [
        { file: "a.ts", root: "A", chain: [], at: "a.ts:2", name: "B", target: "b.ts" },
        { file: "e.ts", root: "E", chain: ["f"], at: "f.ts:3", name: "F", target: "f.ts" },
      ],
    );
  });
});
