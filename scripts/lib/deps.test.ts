import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import ts from "typescript";

import {
  bannerGroups,
  checkMove,
  directImporterIndex,
  filesOver,
  findUses,
  groupEdges,
  headerLines,
  importersOf,
  languageService,
  parseGroups,
  projectSourceFiles,
  readSiteAliases,
  splitReport,
  stronglyConnected,
} from "./deps.ts";

describe("directImporterIndex", () => {
  it("maps each imported file to the files that import it with a value import, by path under the root", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-index-"));
    try {
      mkdirSync(join(root, "src"));
      const files: Record<string, string> = {
        "src/a.ts": 'import { b } from "./b.ts";\nexport const a = b;\n',
        "src/b.ts": "export const b = 1;\nexport type B = number;\n",
        "src/a.test.ts": 'import { a } from "./a.ts";\nimport type { B } from "./b.ts";\nimport assert from "node:assert";\nassert.ok(a);\n',
        "src/b.test.ts": 'export { b } from "./b.ts";\n',
      };
      for (const [path, text] of Object.entries(files)) writeFileSync(join(root, path), text);
      const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true };
      const index = directImporterIndex(["src/a.test.ts", "src/b.test.ts"], options, root);
      assert.deepEqual([...(index.get("src/a.ts") ?? [])], ["src/a.test.ts"]);
      // The type-only import of b.ts does not count; the re-export does. a.ts's own import of b.ts is not scanned.
      assert.deepEqual([...(index.get("src/b.ts") ?? [])], ["src/b.test.ts"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("counts a file `through` names as part of each file importing it, through a chain of them, and no other file", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-index-"));
    try {
      mkdirSync(join(root, "scenes"));
      const files: Record<string, string> = {
        "m.ts": "export const m = 1;\n",
        "n.ts": 'import { m } from "./m.ts";\nexport const n = m;\n',
        "scenes/a.ts": 'import { b } from "./b.ts";\nimport { n } from "../n.ts";\nexport const a = b + n;\n',
        "scenes/b.ts": 'import { m } from "../m.ts";\nexport const b = m;\n',
        "t.test.ts": 'import { a } from "./scenes/a.ts";\nexport const t = a;\n',
      };
      for (const [path, text] of Object.entries(files)) writeFileSync(join(root, path), text);
      const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true };
      const index = directImporterIndex(["t.test.ts"], options, root, undefined, (target) => target.startsWith("scenes/"));
      // m.ts arrives through the chain of scenes; n.ts's own import of m.ts is not followed, since n.ts is not a scene.
      assert.deepEqual(Object.fromEntries([...index].map(([k, v]) => [k, [...v]])), { "scenes/a.ts": ["t.test.ts"], "scenes/b.ts": ["t.test.ts"], "n.ts": ["t.test.ts"], "m.ts": ["t.test.ts"] });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("indexes a .ts file's import of ./x.mjs under x.mjs when x.d.mts sits beside it", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-index-"));
    try {
      writeFileSync(join(root, "x.mjs"), "export const x = 1;\n");
      writeFileSync(join(root, "x.d.mts"), "export declare const x: number;\n");
      writeFileSync(join(root, "b.ts"), 'import { x } from "./x.mjs";\nexport const b = x;\n');
      const options: ts.CompilerOptions = { module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, allowImportingTsExtensions: true };
      const index = directImporterIndex(["b.ts"], options, root);
      assert.deepEqual([...index.keys()], ["x.mjs"]);
      assert.deepEqual([...index.get("x.mjs")!], ["b.ts"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

const names =(edges: ReturnType<typeof groupEdges>, from: string, to: string): string[] =>
  [...(edges.find((e) => e.from === from && e.to === to)?.names.keys() ?? [])].sort();

const BANNERED = [
  'import { x } from "./x.ts";', // 1
  "", // 2
  "// ── Alpha ──────", // 3
  "export function a(): number {", // 4
  "  return b() + x;", // 5
  "}", // 6
  "// ── Beta ──", // 7
  "function b(): number {", // 8
  "  return 1;", // 9
  "}", // 10
  "const TABLE = [a];", // 11
].join("\n");

describe("groups", () => {
  it("reads banners, with the lines before the first as head", () => {
    assert.deepEqual(bannerGroups(BANNERED), [
      { name: "head", ranges: [{ start: 1, end: 2 }] },
      { name: "Alpha", ranges: [{ start: 3, end: 6 }] },
      { name: "Beta", ranges: [{ start: 7, end: 11 }] },
    ]);
  });

  it("finds edges between banner groups, both ways", () => {
    const edges = groupEdges("a.ts", BANNERED, bannerGroups(BANNERED));
    assert.deepEqual(names(edges, "Alpha", "Beta"), ["b"]);
    assert.deepEqual(names(edges, "Beta", "Alpha"), ["a"]);
    assert.equal(edges.length, 2, "the import of x is no group's declaration");
  });

  it("takes --groups ranges, several per group", () => {
    const groups = parseGroups("one:4-6,11-11,two:7-10");
    assert.deepEqual(groups[0], { name: "one", ranges: [{ start: 4, end: 6 }, { start: 11, end: 11 }] });
    const edges = groupEdges("a.ts", BANNERED, groups);
    assert.deepEqual(names(edges, "one", "two"), ["b"]);
    assert.deepEqual(names(edges, "two", "one"), []);
  });

  it("places class members by line and follows this. members across groups", () => {
    const src = [
      "class Parser {", // 1
      "  run(): number {", // 2
      "    return this.step() + helper();", // 3
      "  }", // 4
      "  // ── Steps ──", // 5
      "  step(): number {", // 6
      "    return 2;", // 7
      "  }", // 8
      "}", // 9
      "function helper(): number {", // 10
      "  return 3;", // 11
      "}", // 12
    ].join("\n");
    const edges = groupEdges("p.ts", src, bannerGroups(src));
    assert.deepEqual(names(edges, "head", "Steps"), ["Parser.step", "helper"]);
    assert.deepEqual([...edges[0]!.names.get("Parser.step")!], ["Parser.run"]);
  });

  it("does not count a local, a parameter or a property key that shares a top-level name", () => {
    const src = ["function thing(): number { return 1; }", "// ── B ──", "function f(thing: number) { const o = { thing: 2 }; return thing + o.thing; }"].join("\n");
    assert.deepEqual(groupEdges("s.ts", src, bannerGroups(src)), []);
  });
});

describe("--uses", () => {
  it("counts references through the language service, not a shadowing local", () => {
    const memory = new Map([
      ["/mem/a.ts", "export function thing(): number { return 1; }\nfunction f() { const thing = 2; return thing; }\nexport function g() { return thing(); }\n"],
      ["/mem/b.ts", 'import { thing } from "./a.ts";\nexport const v = thing();\n'],
    ]);
    const options: ts.CompilerOptions = { noLib: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, allowImportingTsExtensions: true, noEmit: true };
    const result = findUses(languageService([...memory.keys()], options, memory), "thing");
    assert.ok(!("error" in result), JSON.stringify(result));
    const uses = result.uses.filter((u) => !u.definition).map((u) => `${u.file}:${u.line} ${u.within}`);
    assert.deepEqual(uses, ["/mem/a.ts:3 g", "/mem/b.ts:1 import", "/mem/b.ts:2 v"]);
  });
});

describe("--split", () => {
  const src = [
    "export function readA(): number {", // 1
    "  return readB();", // 2
    "}", // 3
    "export const LIMIT = 3;", // 4
    "function readB(): number {", // 5
    "  return readA() + LIMIT;", // 6
    "}", // 7
    "const TABLE = { size: readB() };", // 8
  ].join("\n");

  it("allows a cycle between function-only code", () => {
    const report = splitReport("old.ts", src, parseGroups("b.ts:4-7"));
    assert.deepEqual(report.cycles, [["old.ts", "b.ts"]]);
    const reads = report.loadReads.filter((r) => r.acrossCycle);
    assert.equal(reads.length, 1, "TABLE calls readB, which reads LIMIT in its own file while old.ts loads");
    assert.equal(reads[0]!.root, "TABLE");
    assert.equal(reads[0]!.name, "LIMIT");
    assert.deepEqual(reads[0]!.chain, ["readB"]);
  });

  it("has no load-time read when the const moves with what reads it", () => {
    const report = splitReport("old.ts", src, parseGroups("b.ts:1-3"));
    assert.deepEqual(report.cycles, [["old.ts", "b.ts"]]);
    assert.deepEqual(report.loadReads, []);
  });

  it("finds a top-level read of an imported const across a cycle", () => {
    const loads = ["function f(): number { return K + g(); }", "const K = 1;", "const COPY = K;", "function g(): number { return 0; }"].join("\n");
    const report = splitReport("old.ts", loads, parseGroups("k.ts:1-2"));
    assert.deepEqual(report.cycles, [["old.ts", "k.ts"]]);
    assert.deepEqual(
      report.loadReads.map((r) => [r.root, r.name, r.acrossCycle]),
      [["COPY", "K", true]],
    );
  });

  it("reads no load-time read in a script's entry guard, as the load-order lint does", () => {
    const entry = [
      "const CLI = { go: () => 1 };", // 1
      "function main(): number { return CLI.go(); }", // 2
      'if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();', // 3
      "const K = 1;", // 4
      "function useK(): number { return K + main(); }", // 5
    ].join("\n");
    const report = splitReport("old.ts", entry, parseGroups("cli.ts:1-1,4-5"));
    assert.deepEqual(report.cycles, [["old.ts", "cli.ts"]]);
    assert.deepEqual(report.loadReads.filter((r) => r.acrossCycle), []);
  });

  it("reports members moved out of their class and declarations split across files", () => {
    const cls = ["class C {", "  a() { return this.b(); }", "  b() { return 1; }", "}"].join("\n");
    const report = splitReport("c.ts", cls, parseGroups("c-b.ts:3-3"));
    assert.deepEqual(report.movedMembers, [{ file: "c-b.ts", label: "C.b" }]);
    assert.deepEqual(report.straddles, []);
    assert.deepEqual(splitReport("c.ts", cls, parseGroups("x.ts:2-2;y.ts:3-4")).straddles, []);
    assert.equal(stronglyConnected(["a", "b", "c"], [["a", "b"], ["b", "a"], ["b", "c"]]).length, 2);
  });
});

describe("--check-move", () => {
  const old = ['import { x } from "./x.ts";', "", "export function a() {", "  return x;", "}", "", "function b() {", "  return 2;", "}"].join("\n");

  it("prints nothing for a pure move", () => {
    const kept = ['import { x } from "./x.ts";', 'import { b } from "./b.ts";', "", "export function a() {", "  return x;", "}"].join("\n");
    const moved = ["/** b, moved out. */", "", "export function b() {", "  return 2;", "}"].join("\n");
    assert.deepEqual(checkMove("old.ts", old, [{ file: "old.ts", text: kept }, { file: "b.ts", text: moved }]), []);
  });

  it("prints a changed line on both sides", () => {
    const kept = ['import { x } from "./x.ts";', "export function a() {", "  return x;", "}"].join("\n");
    const moved = ["export function b() {", "  return 3;", "}"].join("\n");
    assert.deepEqual(checkMove("old.ts", old, [{ file: "old.ts", text: kept }, { file: "b.ts", text: moved }]), [
      { side: "-", file: "old.ts", line: 8, text: "  return 2;" },
      { side: "+", file: "b.ts", line: 2, text: "  return 3;" },
    ]);
  });

  it("drops a new file's header comment that runs straight into code", () => {
    const moved = ["// b, moved out.", "// Its own file now.", 'import { x } from "./x.ts";', "export function b() {", "  return 2;", "}"].join("\n");
    const kept = ['import { x } from "./x.ts";', "export function a() {", "  return x;", "}"].join("\n");
    assert.deepEqual(checkMove("old.ts", old, [{ file: "old.ts", text: kept }, { file: "b.ts", text: moved }]), []);
  });

  it("keeps the top comment of a new file that sets keepHeader, as moved code", () => {
    const from = ["export const k = 1;", "", "/**", " * Doc of f.", " */", "export function f() {", "  return 2;", "}"].join("\n");
    const moved = ["/**", " * Doc of f.", " */", "export function f() {", "  return 2;", "}"].join("\n");
    const kept = "export const k = 1;";
    assert.deepEqual(checkMove("old.ts", from, [{ file: "old.ts", text: kept }, { file: "b.ts", text: moved, keepHeader: true }]), []);
    assert.equal(checkMove("old.ts", from, [{ file: "old.ts", text: kept }, { file: "b.ts", text: moved }]).length, 3);
  });
});

describe("headerLines", () => {
  it("ends a header at the first line that is not a comment", () => {
    assert.deepEqual([...headerLines(["// one", "// two", 'import { x } from "./x.ts";', "// not header"].join("\n"))], [1, 2]);
    assert.deepEqual([...headerLines(["/**", " * A block.", " */", "export const a = 1;"].join("\n"))], [1, 2, 3]);
  });

  it("finds no header when line 1 is code", () => {
    assert.deepEqual([...headerLines(["export const a = 1;", "// later"].join("\n"))], []);
  });
});

describe("importersOf", () => {
  it("skips a listed file that has vanished", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-importers-"));
    try {
      writeFileSync(join(root, "a.ts"), "export const a = 1;\n");
      writeFileSync(join(root, "b.ts"), 'import { a } from "./a.ts";\nexport const b = a;\n');
      const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true };
      const files = [join(root, "gone.mjs"), join(root, "b.ts")];
      assert.deepEqual(importersOf(join(root, "a.ts"), files, options), [{ file: join(root, "b.ts"), names: ["a"], typeOnly: false }]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("lists a .ts file importing ./x.mjs as an importer of x.mjs, its declaration file there or not, and still maps .js to .ts", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-importers-"));
    try {
      writeFileSync(join(root, "x.mjs"), "export const x = 1;\nexport function y() {}\n");
      writeFileSync(join(root, "w.mjs"), "export const w = 1;\n");
      writeFileSync(join(root, "w.d.mts"), "export declare const w: number;\n");
      writeFileSync(join(root, "a.ts"), "export const a = 1;\n");
      writeFileSync(join(root, "b.ts"), 'import { x, y } from "./x.mjs";\nimport { w } from "./w.mjs";\nimport { a } from "./a.js";\nexport const b = x + w + a;\ny();\n');
      const options: ts.CompilerOptions = { module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, allowImportingTsExtensions: true };
      const files = [join(root, "b.ts")];
      assert.deepEqual(importersOf(join(root, "x.mjs"), files, options), [{ file: join(root, "b.ts"), names: ["x", "y"], typeOnly: false }]);
      assert.deepEqual(importersOf(join(root, "w.mjs"), files, options), [{ file: join(root, "b.ts"), names: ["w"], typeOnly: false }]);
      assert.deepEqual(importersOf(join(root, "a.ts"), files, options), [{ file: join(root, "b.ts"), names: ["a"], typeOnly: false }]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("finds every specifier form of a file, an index file and a .mjs file, and no file that names the stem only in a comment or a longer name", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-importers-"));
    try {
      mkdirSync(join(root, "dir", "sub"), { recursive: true });
      const files: Record<string, string> = {
        "a.ts": "export const a = 1;\n",
        "ab.ts": "export const ab = 1;\n",
        "m.mjs": "export const m = 1;\n",
        "dir/index.ts": "export const i = 1;\n",
        "js.ts": 'import { a } from "./a.js";\nexport const x = a;\n',
        "ts.ts": 'import { a } from "./a.ts";\nexport const x = a;\n',
        "bare.ts": 'import type { a } from "./a";\nexport const x: typeof a = 1;\n',
        "longer.ts": 'import { ab } from "./ab.ts";\nexport const x = ab;\n',
        "comment.ts": '// see "./a.ts"\nimport { ab } from "./ab.ts";\nexport const x = ab;\n',
        "mjs.ts": 'import { m } from "./m.mjs";\nexport const x = m;\n',
        "folder.ts": 'import { i } from "./dir";\nexport const x = i;\n',
        "index-js.ts": 'import { i } from "./dir/index.js";\nexport const x = i;\n',
        "dir/dot.ts": 'import { i } from ".";\nexport const x = i;\n',
        "dir/sub/dotdot.ts": 'import { i } from "..";\nexport const x = i;\n',
      };
      for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);
      const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true };
      const all = Object.keys(files).map((name) => join(root, name));
      const importerFiles = (target: string) => importersOf(join(root, target), all, options).map((u) => u.file.slice(root.length + 1));
      assert.deepEqual(importerFiles("a.ts"), ["bare.ts", "js.ts", "ts.ts"]);
      assert.deepEqual(importersOf(join(root, "a.ts"), [join(root, "bare.ts")], options), [{ file: join(root, "bare.ts"), names: ["a"], typeOnly: true }]);
      assert.deepEqual(importerFiles("dir/index.ts"), ["dir/dot.ts", "dir/sub/dotdot.ts", "folder.ts", "index-js.ts"]);
      assert.deepEqual(importerFiles("m.mjs"), ["mjs.ts"]);
      assert.deepEqual(importerFiles("ab.ts"), ["comment.ts", "longer.ts"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("counts a site .vue file importing the target through a tsconfig path alias, and no file outside the site using the same specifier", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-importers-"));
    try {
      const site = join(root, "docs/grammar/.vitepress");
      mkdirSync(join(site, "components"), { recursive: true });
      mkdirSync(join(root, "src"), { recursive: true });
      writeFileSync(join(root, "src/pitch.ts"), "export const pitchOf = 1;\nexport const other = 2;\n");
      writeFileSync(join(site, "tsconfig.json"), JSON.stringify({ compilerOptions: { module: "ESNext", moduleResolution: "Bundler", allowImportingTsExtensions: true, paths: { "@pitch": ["../../../src/pitch.ts"] } } }));
      writeFileSync(join(site, "components/Drill.vue"), "<script setup lang=\"ts\">\nimport { pitchOf } from '@pitch'\nimport { ref } from 'vue'\n</script>\n<template><p>{{ pitchOf }}</p></template>\n");
      writeFileSync(join(root, "src/outside.ts"), "import { other } from '@pitch';\nexport const x = other;\n");
      const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true };
      const files = projectSourceFiles(root);
      const aliases = readSiteAliases(root);
      assert.deepEqual(importersOf(join(root, "src/pitch.ts"), files, options, aliases), [{ file: join(site, "components/Drill.vue"), names: ["pitchOf"], typeOnly: false }]);
      assert.deepEqual(importersOf(join(root, "src/pitch.ts"), files, options), []);
      assert.deepEqual([...(directImporterIndex(["docs/grammar/.vitepress/components/Drill.vue"], options, root, aliases).get("src/pitch.ts") ?? [])], ["docs/grammar/.vitepress/components/Drill.vue"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("does not list the site build's timestamp temp files", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-sources-"));
    try {
      mkdirSync(join(root, "src"));
      mkdirSync(join(root, "docs/grammar/.vitepress"), { recursive: true });
      writeFileSync(join(root, "docs/grammar/.vitepress/config.ts"), "export default {};\n");
      writeFileSync(join(root, "docs/grammar/.vitepress/config.ts.timestamp-123.mjs"), "export default {};\n");
      assert.deepEqual(projectSourceFiles(root), [join(root, "docs/grammar/.vitepress/config.ts")]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("throws on a root with no src/ folder, which would find no importers", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-sources-"));
    try {
      mkdirSync(join(root, "scripts"));
      assert.throws(() => projectSourceFiles(root), /cannot list .*src: is .* the repo root\?/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("filesOver", () => {
  it("reads a file path as the file, and throws on a path that does not exist", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-size-"));
    try {
      writeFileSync(join(root, "a.ts"), "1\n2\n3\n");
      assert.deepEqual(filesOver(2, ["a.ts"], root), [{ file: "a.ts", lines: 3 }]);
      assert.throws(() => filesOver(2, ["gone"], root), /ENOENT/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  it("leaves out generated files, by folder and by name", () => {
    const root = mkdtempSync(join(tmpdir(), "deps-size-"));
    try {
      mkdirSync(join(root, "src", "generated"), { recursive: true });
      for (const file of ["src/hand.ts", "src/sets.generated.ts", "src/generated/data.ts"]) writeFileSync(join(root, file), "1\n2\n3\n");
      assert.deepEqual(filesOver(2, ["src"], root), [{ file: "src/hand.ts", lines: 3 }]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
