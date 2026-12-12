import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mayHoldFinding, testChildFindings } from "./test-children.ts";

/** A fixture's source, with `§` for the word that makes a path a test file's, so this file holds no such import itself. */
const src = (text: string): string => text.replaceAll("§", "test");

const found = (text: string, isTest = true): string[] => testChildFindings("scripts/lib/a.test.ts", src(text), isTest).map(({ line, kind }) => `${line} ${kind}`);

describe("testChildFindings", () => {
  it("finds an import of a test file, in any form, in a test file and in any other", () => {
    const text = [
      'import { helper } from "./b.§.ts";',
      'export { helper } from "./b.§.mjs";',
      'const later = await import("../b.§.js");',
      'const old = require("./b.§.cjs");',
      'import { fine } from "./b.ts";',
      'import { alsoFine } from "./test-files.ts";',
    ].join("\n");
    assert.deepEqual(found(text), ["1 import", "2 import", "3 import", "4 import"]);
    assert.deepEqual(found(text, false), ["1 import", "2 import", "3 import", "4 import"]);
  });

  it("finds module source that imports a test file: the path written in it, put in by an expression, or by a name declared with one", () => {
    assert.deepEqual(
      found(
        [
          "const A = `import { x } from \"./b.§.ts\";\\nx();`;",
          "const B = `import { x } from ${JSON.stringify(pathToFileURL(join(HERE, \"b.§.ts\")).href)};`;",
          'const SELF = join(HERE, "a.§.ts");',
          "const HREF = pathToFileURL(SELF).href;",
          "const C = `const { x } = await import(${JSON.stringify(HREF)});`;",
          'const D = "import { x } from " + JSON.stringify(SELF) + ";";',
          "const E = `export * from '${dir}/b.§.ts';`;",
          "writeFileSync(probe, `require(${JSON.stringify(SELF)})`);",
        ].join("\n"),
      ),
      ["1 source", "2 source", "5 source", "6 source", "7 source", "8 source"],
    );
  });

  it("passes source that imports the module under test, a test path that is data, and prose that names one", () => {
    assert.deepEqual(
      found(
        [
          "const A = `import { x } from ${JSON.stringify(pathToFileURL(join(HERE, \"b.ts\")).href)};`;",
          'const FILE = "scripts/lib/b.§.ts";',
          "const message = `cannot read the times from ${FILE}`;",
          'const row = `${FILE}\\t3.2`;',
          'writeFileSync(join(dir, "c.§.ts"), "import { it } from \\"node:test\\";");',
          "const HERE_OF = dirname(FILE);",
          "const B = `import { x } from ${JSON.stringify(join(HERE_OF, \"b.ts\"))};`;",
          'spawnSync("node", ["scripts/test.mjs", FILE]);',
        ].join("\n"),
      ),
      [],
    );
  });

  it("finds a test file taking its own path, and passes the folder, a file beside it, and any path in another file", () => {
    const text = [
      "const SELF = fileURLToPath(import.meta.url);",
      "spawn(process.execPath, [import.meta.filename]);",
      "fork(__filename);",
      "const HERE = dirname(fileURLToPath(import.meta.url));",
      'const page = readFileSync(new URL("./page.html", import.meta.url), "utf8");',
      "const ROOT = fileURLToPath(new URL(\"../..\", import.meta.url));",
      "const load = (file: string) => import(new URL(`./pages/${file}`, import.meta.url).href);",
      "const require = createRequire(import.meta.url);",
      "const there = import.meta.dirname;",
      'const fixture = "if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();";',
      'const twin = new URL("./a.§.ts", import.meta.url);',
    ].join("\n");
    assert.deepEqual(found(text), ["1 own path", "2 own path", "3 own path", "11 own path"]);
    assert.deepEqual(found(text, false), []);
  });

  it("names what it found", () => {
    const [first] = testChildFindings("scripts/lib/a.test.ts", src('import { helper } from "./b.§.ts";'), true);
    assert.deepEqual(first, { line: 1, kind: "import", message: "imports the test file ./b.test.ts" });
    const [own] = testChildFindings("scripts/lib/a.test.ts", "const SELF = fileURLToPath(import.meta.url);", true);
    assert.equal(own?.message, "takes the test file's own path (import.meta.url)");
  });
});

describe("mayHoldFinding", () => {
  it("is false only for a file that names no test file and, a test file, never reads its own location", () => {
    assert.equal(mayHoldFinding('import { a } from "./a.ts";', true), false);
    assert.equal(mayHoldFinding(src('import { a } from "./a.§.ts";'), false), true);
    assert.equal(mayHoldFinding("const HERE = dirname(fileURLToPath(import.meta.url));", true), true);
    assert.equal(mayHoldFinding("const HERE = dirname(fileURLToPath(import.meta.url));", false), false);
    assert.equal(mayHoldFinding("fork(__filename);", true), true);
  });
});
