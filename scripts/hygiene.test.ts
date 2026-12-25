import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { CHECKS, deadExports, hasBanner, manyReaders, summaryLines, type HygieneFinding } from "./hygiene.ts";

describe("hygiene", () => {
  it("counts a `// ── Title ──` line comment as a banner and nothing else", () => {
    assert.equal(hasBanner("const a = 1;\n// ── Word pieces ──\nconst b = 2;\n"), true);
    assert.equal(hasBanner("  // ── Units (read.md#units) ─────────────────\n"), true);
    assert.equal(hasBanner("// Word pieces\n/* ── Block ── */\nconst s = '// ── in a string ── x';\n"), false);
  });

  it("prints each check's count, at most five findings, and where the full list is", () => {
    const finding = (n: number): HygieneFinding => ({ check: "soft-target", file: `src/f${n}.ts`, line: 1, message: "m" });
    const lines = summaryLines(CHECKS.slice(0, 2), [1, 2, 3, 4, 5, 6, 7].map(finding), "tmp/logs/hygiene.txt");
    assert.deepEqual(lines, [
      "source-size: 0 finding(s)",
      "soft-target: 7 finding(s)",
      ...[1, 2, 3, 4, 5].map((n) => `  src/f${n}.ts:1: m`),
      "  … 2 more",
      "hygiene: 7 finding(s), every one in tmp/logs/hygiene.txt",
    ]);
    assert.deepEqual(summaryLines(CHECKS.slice(0, 1), [], "x", new Map([["source-size", "2 files unread"]])), ["source-size: 0 finding(s); 2 files unread", "hygiene: 0 finding(s)"]);
  });

  it("finds a command three files take apart, naming each place, and passes one with an owner, one used whole and one that prints a file", () => {
    const place = (file: string, line: number, command: string | null, apart = true) => ({ file, line, command, text: "", apart });
    const three = (command: string, apart = true) => ["a.ts", "b.ts", "c.ts"].map((file) => place(file, 9, command, apart));
    const places = [place("a.ts", 1, "git ls-files"), place("a.ts", 2, "git ls-files"), place("b.ts", 3, "git ls-files …"), place("c.ts", 4, "git ls-files")];
    const passed = [...three("git status --short"), ...three("git show"), ...three("git rev-parse", false), place("a.ts", 5, "git tag"), place("b.ts", 6, "git tag"), place("c.ts", 7, null)];
    assert.deepEqual(manyReaders([...places, ...passed]), [
      { check: "many-readers", file: "a.ts", line: 1, message: "`git ls-files` is taken apart in 3 files (a.ts:2, b.ts:3, c.ts:4): give it one reader" },
    ]);
  });

  it("finds an export nothing imports and its own file never uses, and only that one", () => {
    const root = mkdtempSync(join(tmpdir(), "hygiene-dead-"));
    try {
      mkdirSync(join(root, "src"));
      const files: Record<string, string> = {
        "tsconfig.json": '{ "compilerOptions": { "module": "NodeNext", "moduleResolution": "NodeNext", "allowImportingTsExtensions": true, "noEmit": true } }',
        "src/a.ts": "export const imported = 1;\nexport const ownOnly = 2;\nexport const passedOn = 3;\nexport const unused = 4;\nconsole.log(ownOnly);\n",
        "src/b.ts": 'import { imported } from "./a.ts";\nconsole.log(imported);\n',
        "src/c.ts": 'export { passedOn } from "./a.ts";\n',
        "src/d.test.ts": 'import { passedOn } from "./c.ts";\nlet e: typeof import("./e.ts") | undefined;\nconsole.log(passedOn, e);\n',
        "src/e.ts": "export const viaTypeImport = 5;\n",
      };
      for (const [path, text] of Object.entries(files)) writeFileSync(join(root, path), text);
      assert.deepEqual(deadExports(root), [
        { check: "dead-exports", file: "src/a.ts", line: 4, message: "unused is exported but nothing imports or uses it" },
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
