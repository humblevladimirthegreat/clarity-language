import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { after, describe, it } from "node:test";

import { changedLines, planMove } from "./move-decl.ts";

const TSCONFIG = JSON.stringify({
  compilerOptions: { target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2022"], types: [], noEmit: true, strict: true, allowImportingTsExtensions: true },
  include: ["src/**/*.ts"],
});

const dirs: string[] = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A temp project with the given files under it; returns its root. */
function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "move-decl-"));
  dirs.push(root);
  writeFileSync(join(root, "tsconfig.json"), TSCONFIG);
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  return root;
}

/** The planned texts by path relative to the root, or the refusals. */
function move(root: string, from: string, names: string, to: string): Record<string, string> | string[] {
  const result = planMove({ root, from, names: names.split(","), to });
  if (!result.ok) return [...result.refused, ...(result.moveLines ?? []).map((l) => `${l.side} ${l.text}`)];
  return Object.fromEntries(result.files.map((f) => [relative(root, f.file), f.text]));
}

const lines = (...l: string[]): string => `${l.join("\n")}\n`;

const A = lines(
  "/** Header of a. */",
  'import { x } from "./x.js";',
  "",
  "// ── Alpha ──",
  "/** Doc of helper. */",
  "function helper(n: number): number {",
  "  return n + x;",
  "}",
  "",
  "/** Doc of moved. */",
  "export function moved(): string {",
  "  return `${helper(1)}",
  "    kept indent`;",
  "}",
  "",
  "export type Shape = { a: number };",
  "",
  "export function stays(): number {",
  "  return moved().length;",
  "}",
);

const X = lines("export const x = 1;");
const C = lines('import { moved, stays, type Shape } from "./a.js";', "", "export const s: Shape = { a: moved().length + stays() };");

describe("move-decl", () => {
  it("moves to a new file, copying the text verbatim, and repoints importers", () => {
    const root = project({ "src/a.ts": A, "src/x.ts": X, "src/c.ts": C });
    const out = move(root, "src/a.ts", "moved,Shape", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.equal(
      out["src/b.ts"],
      lines(
        'import { helper } from "./a.js";',
        "",
        "/** Doc of moved. */",
        "export function moved(): string {",
        "  return `${helper(1)}",
        "    kept indent`;",
        "}",
        "",
        "export type Shape = { a: number };",
      ),
    );
    assert.equal(
      out["src/a.ts"],
      lines(
        "/** Header of a. */",
        'import { moved } from "./b.js";',
        'import { x } from "./x.js";',
        "",
        "// ── Alpha ──",
        "/** Doc of helper. */",
        "export function helper(n: number): number {",
        "  return n + x;",
        "}",
        "",
        "export function stays(): number {",
        "  return moved().length;",
        "}",
      ),
    );
    assert.match(out["src/c.ts"]!, /import \{ moved, type Shape \} from "\.\/b\.js";/);
    assert.match(out["src/c.ts"]!, /import \{ stays \} from "\.\/a\.js";/);
  });

  it("moves to an existing file, after its code", () => {
    const B = lines("/** Header of b. */", 'import { x } from "./x.js";', "", "export const y = x + 1;");
    const root = project({ "src/a.ts": A, "src/x.ts": X, "src/b.ts": B });
    const out = move(root, "src/a.ts", "helper", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.equal(
      out["src/b.ts"],
      lines(
        "/** Header of b. */",
        'import { x } from "./x.js";',
        "",
        "export const y = x + 1;",
        "",
        "/** Doc of helper. */",
        "export function helper(n: number): number {",
        "  return n + x;",
        "}",
      ),
    );
    assert.match(out["src/a.ts"]!, /import \{ helper \} from "\.\/b\.js";/);
    assert.ok(!out["src/a.ts"]!.includes("function helper"));
  });

  it("copies a default import of an unexported class to TO verbatim, and keeps it in FROM only while used", () => {
    const pkg = {
      "node_modules/foo/package.json": JSON.stringify({ name: "foo", types: "index.d.ts" }),
      "node_modules/foo/index.d.ts": lines("declare class Foo {", "  constructor(n: number);", "  n: number;", "}", "export { Foo as default };"),
      "src/x.ts": X,
    };
    const from = (otherType: string): string =>
      lines(
        "/** Header of f. */",
        'import Foo from "foo";',
        'import { x } from "./x.js";',
        "",
        "export function make(): Foo {",
        "  return new Foo(x);",
        "}",
        "",
        `export function other(): ${otherType} {`,
        "  return x;",
        "}",
      );
    const gone = move(project({ ...pkg, "src/f.ts": from("number") }), "src/f.ts", "make", "src/g.ts");
    assert.ok(!Array.isArray(gone), String(gone));
    assert.equal(gone["src/g.ts"], lines('import Foo from "foo";', 'import { x } from "./x.js";', "", "export function make(): Foo {", "  return new Foo(x);", "}"));
    assert.equal(gone["src/f.ts"], lines("/** Header of f. */", 'import { x } from "./x.js";', "", "export function other(): number {", "  return x;", "}"));
    const kept = move(project({ ...pkg, "src/f.ts": from("Foo | number") }), "src/f.ts", "make", "src/g.ts");
    assert.ok(!Array.isArray(kept), String(kept));
    assert.equal(kept["src/g.ts"], gone["src/g.ts"]);
    assert.match(kept["src/f.ts"]!, /^\/\*\* Header of f\. \*\/\nimport Foo from "foo";\nimport \{ x \} from "\.\/x\.js";\n/);
  });

  it("copies a default import of an `export =` module to TO as a value import", () => {
    const pkg = {
      "node_modules/eq/package.json": JSON.stringify({ name: "eq", types: "index.d.ts" }),
      "node_modules/eq/index.d.ts": lines("declare function eq(v: unknown): asserts v;", "declare namespace eq {", "  function ok(v: unknown): asserts v;", "}", "export = eq;"),
      "package.json": JSON.stringify({ type: "module" }),
      "src/x.ts": X,
    };
    const from = (otherBody: string): string =>
      lines('import eq from "eq";', 'import { x } from "./x.js";', "", "export function check(): void {", "  eq.ok(x);", "}", "", "export function other(): number {", `  ${otherBody}`, "  return x;", "}");
    for (const [to, toText] of [
      ["src/g.ts", undefined],
      ["src/h.ts", lines("export const h = 1;")],
    ] as const) {
      const files = (body: string) => ({ ...pkg, "src/f.ts": from(body), ...(toText ? { [to]: toText } : {}) });
      const gone = move(project(files("// no eq")), "src/f.ts", "check", to);
      assert.ok(!Array.isArray(gone), String(gone));
      assert.match(gone[to]!, /^import eq from "eq";$/m);
      assert.ok(!gone[to]!.includes("import type"), gone[to]);
      assert.ok(!gone["src/f.ts"]!.includes('from "eq"'), gone["src/f.ts"]);
      const kept = move(project(files("eq(x);")), "src/f.ts", "check", to);
      assert.ok(!Array.isArray(kept), String(kept));
      assert.match(kept[to]!, /^import eq from "eq";$/m);
      assert.match(kept["src/f.ts"]!, /^import eq from "eq";$/m);
    }
  });

  it("copies a named import of a module a package re-exports whole (zod's `z`) to TO by the package's name", () => {
    const pkg = {
      "node_modules/ns/package.json": JSON.stringify({ name: "ns", types: "index.d.ts" }),
      "node_modules/ns/index.d.ts": lines('import * as z from "./external.js";', "export { z, z as default };"),
      "node_modules/ns/external.d.ts": lines("export declare function object<T>(shape: T): { shape: T };", "export type infer<T> = T extends { shape: infer S } ? S : never;"),
      "package.json": JSON.stringify({ type: "module" }),
    };
    const from = (otherBody: string): string =>
      lines('import { z } from "ns";', "", "const schema = z.object({ a: 1 });", "", "export function make(): z.infer<typeof schema> {", "  return schema.shape;", "}", "", "export function other(): number {", `  ${otherBody}`, "  return 1;", "}");
    const gone = move(project({ ...pkg, "src/f.ts": from("// no z") }), "src/f.ts", "schema,make", "src/g.ts");
    assert.ok(!Array.isArray(gone), String(gone));
    assert.equal(gone["src/g.ts"], lines('import { z } from "ns";', "", "const schema = z.object({ a: 1 });", "", "export function make(): z.infer<typeof schema> {", "  return schema.shape;", "}"));
    assert.equal(gone["src/f.ts"], lines("export function other(): number {", "  // no z", "  return 1;", "}"));
    const kept = move(project({ ...pkg, "src/f.ts": from("z.object({});") }), "src/f.ts", "schema,make", "src/g.ts");
    assert.ok(!Array.isArray(kept), String(kept));
    assert.equal(kept["src/g.ts"], gone["src/g.ts"]);
    assert.match(kept["src/f.ts"]!, /^import \{ z \} from "ns";\n/);
  });

  // `real` is a function and a namespace, as `realpathSync` of node:fs is, so the import is one the tool carries by hand.
  const FSX = {
    "node_modules/fsx/package.json": JSON.stringify({ name: "fsx", type: "module", types: "index.d.ts" }),
    "node_modules/fsx/index.d.ts": lines(
      "export declare function exists(p: string): boolean;",
      "export declare function lstat(p: string): number;",
      "export declare function read(p: string): string;",
      "export declare function real(p: string): string;",
      "export declare namespace real {",
      "  function native(p: string): string;",
      "}",
      "export type Stats = { size: number };",
      "export default function open(p: string): number;",
    ),
    "package.json": JSON.stringify({ type: "module" }),
  };
  const fn = (name: string, ...body: string[]): string[] => [`export function ${name}(p: string): unknown {`, ...body.map((l) => `  ${l}`), "}"];
  const split = (imports: string[], moved: string[], stays: string[], g?: string): Record<string, string> => {
    const out = move(project({ ...FSX, "src/f.ts": lines(...imports, "", ...fn("moved", ...moved), "", ...fn("stays", ...stays)), ...(g ? { "src/g.ts": g } : {}) }), "src/f.ts", "moved", "src/g.ts");
    assert.ok(!Array.isArray(out), String(out));
    return out;
  };

  it("splits an import it carries by hand, so each side keeps only the names it reads", () => {
    const moved = ["// not read here", "return exists(p) && lstat(p) + real(p).length;"];
    const stays = ['return exists(p) ? read(p) : "lstat";'];
    const out = split(['import { exists, lstat, read, real } from "fsx";'], moved, stays);
    assert.equal(out["src/g.ts"], lines('import { exists, lstat, real } from "fsx";', "", ...fn("moved", ...moved)));
    assert.equal(out["src/f.ts"], lines('import { exists, read } from "fsx";', "", ...fn("stays", ...stays)));
    const wrapped = split(["import {", "  exists,", "  lstat,", "  read,", "  real,", '} from "fsx";'], moved, stays);
    assert.equal(wrapped["src/g.ts"], lines("import {", "  exists,", "  lstat,", "  real,", '} from "fsx";', "", ...fn("moved", ...moved)));
    assert.equal(wrapped["src/f.ts"], lines("import {", "  exists,", "  read,", '} from "fsx";', "", ...fn("stays", ...stays)));
  });

  it("splits aliased, `type` and default names of an import it carries by hand", () => {
    const moved = ["const s: Stats = { size: open(p) };", "return resolve(p) + s.size;"];
    const stays = ["const f: typeof exists = (q) => look(q) > 0;", "return f(p);"];
    const out = split(['import open, { exists, lstat as look, real as resolve, type Stats } from "fsx";'], moved, stays);
    assert.equal(out["src/g.ts"], lines('import open, { real as resolve, type Stats } from "fsx";', "", ...fn("moved", ...moved)));
    assert.equal(out["src/f.ts"], lines('import { exists, lstat as look } from "fsx";', "", ...fn("stays", ...stays)));
  });

  it("drops an import it carries by hand from a FROM that reads none of it, a name nothing read too", () => {
    const out = split(['import { exists, lstat, real } from "fsx";'], ["return exists(real(p));"], ["return p;"]);
    assert.equal(out["src/g.ts"], lines('import { exists, real } from "fsx";', "", ...fn("moved", "return exists(real(p));")));
    assert.equal(out["src/f.ts"], lines(...fn("stays", "return p;")));
  });

  it("joins the names of an import it carries by hand to TO's import of the module, none twice", () => {
    const code = ["", "export const k = [exists, read];"];
    const run = (g: string[], imp = 'import open, { exists, lstat, read, real } from "fsx";'): string =>
      split([imp], ["return exists(p) && lstat(p) + open(real(p));"], ["return read(p);"], lines(...g, ...code))["src/g.ts"]!;
    const tail = lines(...code, "", ...fn("moved", "return exists(p) && lstat(p) + open(real(p));"));
    assert.equal(run(['import { exists, read } from "fsx";']), `import open from "fsx";\nimport { exists, read, lstat, real } from "fsx";\n${tail}`);
    assert.equal(run(["import {", "  exists,", "  read,", '} from "fsx";']), `import open from "fsx";\nimport {\n  exists,\n  read,\n  lstat,\n  real,\n} from "fsx";\n${tail}`);
  });

  it("moves a declaration with a multi-line doc comment first into a new file, the comment with it", () => {
    const M = lines("export const k = 1;", "", "/**", " * Doc of f,", " * on two lines.", " */", "export function f(): number {", "  return 2;", "}");
    const out = move(project({ "src/m.ts": M }), "src/m.ts", "f", "src/n.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.equal(out["src/n.ts"], lines("/**", " * Doc of f,", " * on two lines.", " */", "export function f(): number {", "  return 2;", "}"));
    assert.equal(out["src/m.ts"], lines("export const k = 1;"));
  });

  it("adds no import to TO of a name TO declares", () => {
    const R = lines('import type { NextResult } from "./b.js";', "", "export function passed(n: NextResult): number {", "  return n.a;", "}", "", "export const k = 1;");
    const out = move(project({ "src/r.ts": R, "src/b.ts": lines("export type NextResult = { a: number };") }), "src/r.ts", "passed", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.equal(out["src/b.ts"], lines("export type NextResult = { a: number };", "", "export function passed(n: NextResult): number {", "  return n.a;", "}"));
    assert.equal(out["src/r.ts"], lines("export const k = 1;"));
  });

  it("moves to an existing file with an export-from line after its imports", () => {
    const Y = lines("export type Y = number;");
    const B = lines('import { x } from "./x.js";', "", 'export type { Y } from "./y.js";', "", "export const k = x;");
    const out = move(project({ "src/a.ts": A, "src/x.ts": X, "src/y.ts": Y, "src/b.ts": B }), "src/a.ts", "moved", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.ok(out["src/b.ts"]!.endsWith(lines("export const k = x;", "", "/** Doc of moved. */", "export function moved(): string {", "  return `${helper(1)}", "    kept indent`;", "}")), out["src/b.ts"]);
    assert.match(out["src/b.ts"]!, /^export type \{ Y \} from "\.\/y\.js";$/m);
  });

  it("repoints an export-from line that names a moved declaration, split from the names that stay", () => {
    const R = lines("export { moved, stays, type Shape } from './a.js';", "export { x } from './x.js';");
    const W = lines("export { moved as m } from './a.js';");
    const out = move(project({ "src/a.ts": A, "src/x.ts": X, "src/r.ts": R, "src/w.ts": W }), "src/a.ts", "moved,Shape", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.equal(out["src/r.ts"], lines("export { stays } from './a.js';", "export { moved, type Shape } from './b.js';", "export { x } from './x.js';"));
    assert.equal(out["src/w.ts"], lines("export { moved as m } from './b.js';"));
  });

  it("re-exports from TO, after an export-star line of FROM, the moved names FROM exported", () => {
    const S = lines("export * from './a.js';", "export { x } from './x.js';");
    const out = move(project({ "src/a.ts": A, "src/x.ts": X, "src/s.ts": S }), "src/a.ts", "moved,Shape,helper", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.equal(out["src/s.ts"], lines("export * from './a.js';", "export { moved } from './b.js';", "export type { Shape } from './b.js';", "export { x } from './x.js';"));
  });

  it("drops from TO its export-from FROM specifiers of the moved names, the whole line when none stays", () => {
    const B = lines('import { x } from "./x.js";', "", 'export { moved, stays } from "./a.js";', "", 'export type { Shape } from "./a.js";', "", "export const k = x;");
    const out = move(project({ "src/a.ts": A, "src/x.ts": X, "src/b.ts": B }), "src/a.ts", "moved,Shape", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.ok(
      out["src/b.ts"]!.startsWith(lines('import { helper } from "./a.js";', 'import { x } from "./x.js";', "", 'export { stays } from "./a.js";', "", "export const k = x;", "")),
      out["src/b.ts"],
    );
    assert.match(out["src/b.ts"]!, /^export type Shape = \{ a: number \};$/m);
  });

  it("turns TO's aliased export-from FROM of a moved name into a local export, after the names that stay", () => {
    const B = lines('import { x } from "./x.js";', "", 'export { moved as m, stays } from "./a.js";', "", "export const k = x;");
    const out = move(project({ "src/a.ts": A, "src/x.ts": X, "src/b.ts": B }), "src/a.ts", "moved", "src/b.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.match(out["src/b.ts"]!, /^export \{ stays \} from "\.\/a\.js";\nexport \{ moved as m \};$/m);
    assert.match(out["src/b.ts"]!, /^export function moved\(\): string \{$/m);
  });

  it("writes each file's own quotes, and a src/ file with no relative import gets .js specifiers", () => {
    const S = lines("export const k = 1;", "", "export function f(): number {", "  return k;", "}");
    const single = lines("import { f } from './m.js';", "", "export const n = f();");
    const out = move(project({ "src/m.ts": S, "src/c.ts": single }), "src/m.ts", "f", "src/n.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.match(out["src/n.ts"]!, /^import \{ k \} from "\.\/m\.js";$/m);
    assert.match(out["src/c.ts"]!, /^import \{ f \} from '\.\/n\.js';$/m);
  });

  it("imports in TO the .mjs a .d.mts declares, as FROM does", () => {
    const D = lines("export function defineCli(s: string): { s: string };");
    const J = lines("export function defineCli(s) {", "  return { s };", "}");
    const F = lines('import { defineCli } from "./define.mjs";', "", "export const cli = defineCli(\"f\");", "", "export const k = 1;");
    const out = move(project({ "src/define.d.mts": D, "src/define.mjs": J, "src/f.ts": F }), "src/f.ts", "cli", "src/g.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.match(out["src/g.ts"]!, /^import \{ defineCli \} from "\.\/define\.mjs";$/m);
    assert.ok(!out["src/f.ts"]!.includes("define"), out["src/f.ts"]);
  });

  it("lists for --dry-run the lines of each planned file that differ from the file on disk", () => {
    const B = lines("export const y = 1;");
    const root = project({ "src/a.ts": A, "src/x.ts": X, "src/b.ts": B });
    const result = planMove({ root, from: "src/a.ts", names: ["helper"], to: "src/b.ts" });
    assert.ok(result.ok, String(!result.ok && result.refused));
    const shown = result.files.flatMap((f) => changedLines(relative(root, f.file), f.file.endsWith("a.ts") ? A : B, f.text)).map((d) => `${d.side} ${d.file}:${d.line}  ${d.text}`);
    assert.deepEqual(shown.filter((l) => l.includes("src/b.ts")), [
      '+ src/b.ts:1  import { x } from "./x.js";',
      "+ src/b.ts:2  ",
      "+ src/b.ts:4  ",
      "+ src/b.ts:5  /** Doc of helper. */",
      "+ src/b.ts:6  export function helper(n: number): number {",
      "+ src/b.ts:7    return n + x;",
      "+ src/b.ts:8  }",
    ]);
    assert.ok(shown.includes('+ src/a.ts:2  import { helper } from "./b.js";'), shown.join("\n"));
    assert.ok(shown.includes("- src/a.ts:6  function helper(n: number): number {"), shown.join("\n"));
    assert.deepEqual(changedLines("n.ts", "", lines("a", "b")), [
      { side: "+", file: "n.ts", line: 1, text: "a" },
      { side: "+", file: "n.ts", line: 2, text: "b" },
    ]);
  });

  it("refuses a name not found or declared twice", () => {
    const root = project({ "src/a.ts": lines(A, "function helper(n: string): string {", "  return n;", "}"), "src/x.ts": X });
    const out = move(root, "src/a.ts", "nothing,helper", "src/b.ts");
    assert.deepEqual(out, ["nothing: no top-level declaration in " + join(root, "src/a.ts"), `helper: declared 2 times in ${join(root, "src/a.ts")}`]);
  });

  it("refuses a load-time read across a cycle", () => {
    const D = lines("export const BASE = 2;", "", "export const DOUBLE = BASE * 2;", "", "export function use(): number {", "  return DOUBLE;", "}");
    const root = project({ "src/d.ts": D });
    const out = move(root, "src/d.ts", "DOUBLE", "src/e.ts");
    assert.ok(Array.isArray(out));
    assert.match(out[0]!, /^load-time read across a cycle: src\/e\.ts DOUBLE reads BASE from src\/d\.ts/);
  });

  it("counts no cycle through the import of a moved const that the move removes, nor through a name both files declare", () => {
    const N = lines('import { kind } from "./p.js";', "", 'export const MARK = "#";', "", "const ROW = new RegExp(`^${MARK}`);", "const START = /^\\d/;", "", "export function row(s: string): string {", "  return ROW.test(s) || START.test(s) ? kind(s) : s;", "}");
    const P = lines('import { MARK } from "./n.js";', "", "const START = /^\\*/;", "", "export function kind(s: string): string {", '  return s.startsWith(MARK) || START.test(s) ? "mark" : "text";', "}");
    const out = move(project({ "src/n.ts": N, "src/p.ts": P }), "src/n.ts", "MARK", "src/p.ts");
    assert.ok(!Array.isArray(out), String(out));
    assert.ok(!out["src/p.ts"]!.includes("./n.js"), out["src/p.ts"]);
  });
});

const T = lines(
  "/** Header of t. */",
  'import { x } from "./x.js";',
  "",
  "function helper(n: number): number {",
  "  return n + x;",
  "}",
  "",
  "export class Tr {",
  "  count = 0;",
  "",
  "  /** Doc of bump. */",
  "  bump(by: number): number {",
  "    this.count += helper(by);",
  "    return this.twice(this.count);",
  "  }",
  "",
  "  twice(n: number): number {",
  "    const list = [n, n].map(() => this.count);",
  "    return list.length + `${n}",
  "  kept`.length;",
  "  }",
  "",
  "  run(): number {",
  "    const twice = 1;",
  "    return this.bump(twice) + this.twice(2);",
  "  }",
  "}",
);

/** planMove with --method: the texts and notes, or the refusals. */
function moveMethods(root: string, to: string, methods: string): { files: Record<string, string>; notes: string[] } | string[] {
  const result = planMove({ root, from: "src/t.ts", names: [], to, methods: methods.split(",") });
  if (!result.ok) return [...result.refused, ...(result.moveLines ?? []).map((l) => `${l.side} ${l.text}`)];
  return { files: Object.fromEntries(result.files.map((f) => [relative(root, f.file), f.text])), notes: result.notes };
}

describe("move-decl --method", () => {
  it("turns methods into functions and rewrites this-calls, aliasing a name taken at a call site", () => {
    const root = project({ "src/t.ts": T, "src/x.ts": X });
    const out = moveMethods(root, "src/u.ts", "Tr.bump,Tr.twice");
    assert.ok(!Array.isArray(out), String(out));
    const u = out.files["src/u.ts"]!;
    assert.match(u, /^import \{ type Tr, helper \} from "\.\/t\.js";\n/);
    assert.ok(
      u.endsWith(
        lines(
          "/** Doc of bump. */",
          "export function bump(tr: Tr, by: number): number {",
          "  tr.count += helper(by);",
          "  return twice(tr, tr.count);",
          "}",
          "",
          "export function twice(tr: Tr, n: number): number {",
          "  const list = [n, n].map(() => tr.count);",
          "  return list.length + `${n}",
          "  kept`.length;",
          "}",
        ),
      ),
      u,
    );
    const t = out.files["src/t.ts"]!;
    assert.match(t, /import \{ bump, twice as trTwice \} from "\.\/u\.js";/);
    assert.ok(t.includes("    return bump(this, twice) + trTwice(this, 2);\n"), t);
    assert.ok(!t.includes("bump(by"), t);
    assert.deepEqual(out.notes, ["src/t.ts imports twice as trTwice: twice is taken there"]);
  });

  it("picks a free parameter name and renames a function whose name TO already takes", () => {
    const tWithTr = T.replace("const list = [n, n]", "const tr = n;\n    const list = [tr, n]");
    const root = project({ "src/t.ts": tWithTr, "src/x.ts": X, "src/u.ts": lines("export const twice = 2;") });
    const out = moveMethods(root, "src/u.ts", "Tr.twice");
    assert.ok(!Array.isArray(out), String(out));
    assert.match(out.files["src/u.ts"]!, /export function trTwice\(tr2: Tr, n: number\): number \{\n {2}const tr = n;\n {2}const list = \[tr, n\]\.map\(\(\) => tr2\.count\);/);
    const t = out.files["src/t.ts"]!;
    assert.ok(t.includes("return trTwice(this, this.count);"), t);
    assert.deepEqual(out.notes, ["renamed Tr.twice to trTwice: twice is taken where it moves"]);
  });

  it("exports each moved function the code that stays calls, and imports it there, in a new or an existing TO", () => {
    for (const to of ["src/u.ts", "src/x.ts"]) {
      const out = moveMethods(project({ "src/t.ts": T, "src/x.ts": X }), to, "Tr.bump");
      assert.ok(!Array.isArray(out), String(out));
      assert.match(out.files[to]!, /^export function bump\(tr: Tr, by: number\): number \{$/m);
      assert.match(out.files["src/t.ts"]!, new RegExp(`^import \\{[^}]*\\bbump\\b[^}]*\\} from "\\./${to.slice(4, -3)}\\.js";$`, "m"));
      assert.ok(out.files["src/t.ts"]!.includes("    return bump(this, twice) + this.twice(2);\n"), out.files["src/t.ts"]);
    }
  });

  it("exports a moved function that only another file imports from TO, by name or whole, and no other, in a new or an existing TO", () => {
    const t = lines("export class Tr {", "  n = 1;", "", "  stop(): number {", "    return this.n;", "  }", "", "  spare(): number {", "    return this.n;", "  }", "}");
    const caller = lines('import { Tr } from "./t.js";', 'import { stop } from "./u.js";', "", "export const c = stop(new Tr());");
    for (const more of [{}, { "src/u.ts": lines("export const u = 1;") }]) {
      const out = moveMethods(project({ "src/t.ts": t, "src/c.ts": caller, ...more }), "src/u.ts", "Tr.stop,Tr.spare");
      assert.ok(!Array.isArray(out), String(out));
      assert.match(out.files["src/u.ts"]!, /^export function stop\(tr: Tr\): number \{$/m);
      assert.match(out.files["src/u.ts"]!, /^function spare\(tr: Tr\): number \{$/m);
    }
    const whole = lines('import { Tr } from "./t.js";', 'import * as u from "./u.js";', "", "export const c = u.stop(new Tr());");
    const out = moveMethods(project({ "src/t.ts": t, "src/c.ts": whole }), "src/u.ts", "Tr.stop");
    assert.ok(!Array.isArray(out), String(out));
    assert.match(out.files["src/u.ts"]!, /^export function stop\(tr: Tr\): number \{$/m);
  });

  it("gives an existing TO with no relative import FROM's .js ending", () => {
    const out = moveMethods(project({ "src/t.ts": T, "src/x.ts": X, "src/u.ts": lines("export const u = 1;") }), "src/u.ts", "Tr.bump");
    assert.ok(!Array.isArray(out), String(out));
    assert.match(out.files["src/u.ts"]!, /^import \{[^}]*\} from "\.\/t\.js";$/m);
  });

  it("moves methods that read no private member of a class that has one", () => {
    const priv = project({ "src/t.ts": T.replace("  run(): number {", "  private seen = 0;\n\n  run(): number {"), "src/x.ts": X });
    const out = moveMethods(priv, "src/u.ts", "Tr.bump,Tr.twice");
    assert.ok(!Array.isArray(out), String(out));
    assert.match(out.files["src/t.ts"]!, /private seen = 0;/);
  });

  it("refuses a method that reads a private member, naming it, and a use other than a this-call", () => {
    const priv = project({ "src/t.ts": T.replace("  count = 0;", "  private count = 0;\n  protected spare = 0;"), "src/x.ts": X });
    assert.deepEqual(moveMethods(priv, "src/u.ts", "Tr.bump"), ["Tr.bump: reads the private member count (this.count), which a function cannot reach"]);
    const C2 = lines('import { Tr } from "./t.js";', "", "export const n = new Tr().bump(1);");
    const used = project({ "src/t.ts": T, "src/x.ts": X, "src/c.ts": C2 });
    assert.deepEqual(moveMethods(used, "src/u.ts", "Tr.bump"), ["Tr.bump: used at src/c.ts:3 other than as a this.bump(…) call in src/t.ts"]);
  });
});
