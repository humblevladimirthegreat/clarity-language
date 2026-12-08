import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { folderTestIndex, foldersListed } from "./folder-tests.ts";

/** The index over fixture sources, keyed by repo-relative test path. */
const indexOf = (sources: Record<string, string>) => Object.fromEntries(folderTestIndex(Object.keys(sources), (file) => sources[file] ?? ""));

describe("folderTestIndex", () => {
  it("maps a test that lists its own folder to that folder", () => {
    const source = [
      'import { readdirSync } from "node:fs";',
      'import { dirname } from "node:path";',
      'import { fileURLToPath } from "node:url";',
      "const here = dirname(fileURLToPath(import.meta.url));",
      'const files = readdirSync(here).filter((name) => name.endsWith(".ts"));',
    ].join("\n");
    assert.deepEqual(indexOf({ "src/realize/meaning.test.ts": source }), { "src/realize": ["src/realize/meaning.test.ts"] });
    assert.deepEqual(foldersListed("src/a/x.test.ts", "readdirSync(import.meta.dirname);"), ["src/a"]);
  });

  it("maps a subfolder of the test's own folder", () => {
    const source = 'const here = dirname(fileURLToPath(import.meta.url));\nconst fixtures = join(here, "fixtures");\nreaddirSync(fixtures);';
    assert.deepEqual(foldersListed("src/interpret/translate.test.ts", source), ["src/interpret/fixtures"]);
    const up = "const sheets = join(dirname(fileURLToPath(import.meta.url)), '../../cheat-sheets')\nreaddirSync(sheets)";
    assert.deepEqual(foldersListed("docs/grammar/.vitepress/lib/order.test.ts", up), ["docs/grammar/cheat-sheets"]);
  });

  it("maps a literal repo path, also through the root and a function parameter", () => {
    assert.deepEqual(indexOf({ "src/parse/g.test.ts": 'readdirSync("docs/grammar/");' }), { "docs/grammar": ["src/parse/g.test.ts"] });
    const viaRoot = [
      'const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");',
      "function modules(dir: string, keep: (name: string) => boolean): string[] {",
      "  return readdirSync(join(ROOT, dir)).filter(keep);",
      "}",
      'const a = modules("src/realize", () => true);',
      'const b = modules("src/parse", (name) => name.startsWith("gloss"));',
    ].join("\n");
    assert.deepEqual(foldersListed("src/realize/tables.test.ts", viaRoot), ["src/parse", "src/realize"]);
    const walk = [
      "const walk = (dir: string): void => {",
      "  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) walk(join(dir, e.name));",
      "};",
      'walk(join(rootDir, "docs", "grammar"));',
      'const rootDir = join(import.meta.dirname, "..", "..");',
    ].join("\n");
    assert.deepEqual(foldersListed("src/interpret/standing.test.ts", walk), ["docs/grammar"]);
  });

  it("maps a globSync pattern's folder under its cwd", () => {
    assert.deepEqual(foldersListed("scripts/x.test.ts", 'globSync("*.md", { cwd: join(import.meta.dirname, "data") });'), ["scripts/data"]);
    assert.deepEqual(foldersListed("scripts/x.test.ts", 'globSync("docs/grammar/**/*.md");'), ["docs/grammar"]);
  });

  it("maps nothing for a temp folder, an imported constant, or a call in a comment or a string", () => {
    const sources = {
      "scripts/q.test.ts": 'const dir = mkdtempSync(join(tmpdir(), "q-"));\nassert.deepEqual(readdirSync(dir), []);',
      "scripts/r.test.ts": 'assert.deepEqual(readdirSync(join(w.root, "docs", "backlog")), []);',
      "scripts/lib/ipa.test.ts": 'import { IPA_DIR } from "./ipa-clips.ts";\nreaddirSync(IPA_DIR);',
      "scripts/s.test.ts": '// readdirSync("docs/grammar")\nreaddirSync("/tmp/abs");\nreaddirSync("../outside");',
      "scripts/t.test.ts": "const fixture = 'readdirSync(\"docs/grammar\")';",
    };
    assert.deepEqual(indexOf(sources), {});
  });
});
