import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkReads, globMatch } from "./path-patterns.ts";

describe("path patterns", () => {
  it("match ** across folders, * within one, a trailing / as a folder, and every other character as itself", () => {
    const cases: [string, string, boolean][] = [
      ["src/**/*.generated.ts", "src/realize/tables.generated.ts", true],
      ["src/**/*.generated.ts", "src/tables.generated.ts", true],
      ["src/**/*.generated.ts", "src/realize/tables.ts", false],
      ["data/lexicon-*.csv", "data/lexicon-core.csv", true],
      ["data/lexicon-*.csv", "data/sub/lexicon-core.csv", false],
      ["docs/grammar/", "docs/grammar/cheat-sheets/x.md", true],
      ["docs/grammar/", "docs/meta/x.md", false],
      ["**", "any/file.x", true],
      ["a+b (1).ts", "a+b (1).ts", true],
      ["a.ts", "a-ts", false],
      ["a.ts", "a.tsx", false],
    ];
    assert.deepEqual(cases.map(([pattern, path]) => globMatch(pattern, path)), cases.map((c) => c[2]));
  });

  it("tell a change that a check reads from one it ignores", () => {
    const ignores = ["docs/meta/", "docs/backlog/", "*.md"];
    assert.deepEqual([["docs/meta/a.md", "README.md", "docs/backlog/x.md"], [], ["docs/meta/a.md", "docs/grammar/a.md"]].map((paths) => checkReads(ignores, paths)), [false, false, true]);
  });
});
