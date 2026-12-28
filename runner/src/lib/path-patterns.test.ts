import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkReads, globMatch } from "./path-patterns.ts";

describe("path patterns", () => {
  it("match ** across folders, * within one, a trailing / as a folder, and every other character as itself", () => {
    const cases: [string, string, boolean][] = [
      ["src/**/*.generated.ts", "src/write/tables.generated.ts", true],
      ["src/**/*.generated.ts", "src/tables.generated.ts", true],
      ["src/**/*.generated.ts", "src/write/tables.ts", false],
      ["data/table-*.csv", "data/table-core.csv", true],
      ["data/table-*.csv", "data/sub/table-core.csv", false],
      ["docs/guide/", "docs/guide/sheets/x.md", true],
      ["docs/guide/", "docs/meta/x.md", false],
      ["**", "any/file.x", true],
      ["a+b (1).ts", "a+b (1).ts", true],
      ["a.ts", "a-ts", false],
      ["a.ts", "a.tsx", false],
    ];
    assert.deepEqual(cases.map(([pattern, path]) => globMatch(pattern, path)), cases.map((c) => c[2]));
  });

  it("tell a change that a check reads from one it ignores", () => {
    const ignores = ["docs/meta/", "docs/backlog/", "*.md"];
    assert.deepEqual([["docs/meta/a.md", "README.md", "docs/backlog/x.md"], [], ["docs/meta/a.md", "docs/guide/a.md"]].map((paths) => checkReads(ignores, paths)), [false, false, true]);
  });
});
