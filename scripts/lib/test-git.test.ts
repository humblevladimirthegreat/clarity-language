import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { gitStarts, inheritedStarts, mayStartGit, testGitFindings } from "./test-git.ts";

const found = (lines: string[]): string[] => testGitFindings("scripts/lib/a.test.ts", lines.join("\n")).map(({ line, message }) => `${line} ${message}`);

describe("testGitFindings", () => {
  const starts = [
    'import { git, type GitRun } from "./git-run.ts";',
    'import { testRepo as repo } from "../lib/test-repo.ts";',
    'import { recordScene } from "./git-record.ts";',
    'import type { GitResult } from "./git-run.ts";',
    'import { mockGit } from "./git-mock.ts";',
    'import { commitFiles } from "../../.runner/node_modules/story-runner/src/lib/main-commit.ts";',
    'spawnSync("git", ["status"]);',
    'execSync("git log -1");',
    'spawnSync("gitk", []);',
  ];

  it("names each place an unmarked file starts git, and no type, mock or other module's name", () => {
    assert.deepEqual(
      found(starts).map((f) => f.replace(/, with no .*/, "")),
      ["1 imports git from ./git-run.ts", "2 imports testRepo from ../lib/test-repo.ts", "3 imports recordScene from ./git-record.ts", "7 spawns git (spawnSync)", "8 spawns git (execSync)"],
    );
    assert.match(found(starts)[0]!, /no \/\/ test-git: real mark: replay a recorded scene instead/);
  });

  it("passes a marked file, and refuses a mark with no why or on a file that starts no git and spawns no process", () => {
    assert.deepEqual(found([...starts, "// test-git: real: the seam's own test runs git"]), []);
    assert.deepEqual(found([starts[0]!, "// test-git: real"]), ["2 a // test-git: real mark says no why: write it as // test-git: real: <why>"]);
    assert.deepEqual(found([starts[4]!, "// test-git: real: once ran git"]), ["2 a // test-git: real mark on a file that starts no git: delete it"]);
    assert.deepEqual(found(['spawnSync("node", [hook]);', "// test-git: real: the spawned hook runs git"]), [], "the lint cannot see into a spawned script");
  });

  it("skips a file with no sign of git unparsed", () => {
    assert.equal(mayStartGit('import { mockGit } from "./git-mock.ts";'), false);
    assert.equal(mayStartGit(starts[0]!), true);
    assert.deepEqual(gitStarts("a.test.ts", 'import * as run from "./git-run.ts";').map((s) => s.message), ["imports all of ./git-run.ts"]);
  });
});

describe("inheritedStarts", () => {
  const files = new Map([
    // A helper only tests import, which builds repos: the merge drivers' old `makeDriverRepo`.
    ["scripts/merge-drivers/test-repo.ts", 'import { testRepo } from "../lib/test-repo.ts";\nexport const makeDriverRepo = () => testRepo();\n'],
    ["scripts/merge-drivers/sidebar.test.ts", 'import { mergeSidebar } from "./sidebar.ts";\nimport { makeDriverRepo } from "./test-repo.ts";\n'],
    // A module under test, which a script imports too: its default git is not the test's.
    ["scripts/merge-drivers/sidebar.ts", 'import { gitRaw } from "../lib/git-run.ts";\nexport const mergeSidebar = () => gitRaw;\n'],
    ["scripts/merge-drivers/run.mjs", 'import { mergeSidebar } from "./sidebar.ts";\nmergeSidebar(process.argv);\n'],
    // A scene that starts git through a helper of its own; a test that takes only a type from it.
    ["scripts/lib/git-scenes/old.ts", 'import { built } from "../old-fixture.ts";\nexport const SCENES = built;\n'],
    ["scripts/lib/old-fixture.ts", 'export const built = () => spawnSync("git", ["init"]);\n'],
    ["scripts/lib/old.test.ts", 'import type { Shape } from "./git-scenes/old.ts";\nimport {\n  SCENES,\n} from "./git-scenes/old.ts";\n'],
    ["scripts/lib/typed.test.ts", 'import { type Shape } from "./git-scenes/old.ts";\n'],
    // A script only a test imports, dynamically: it is run on its own, so it is not test-side.
    ["scripts/report.mjs", 'const { fixture } = await import("./lib/report-fixture.ts");\nprocess.argv;\n'],
    ["scripts/lib/report-fixture.ts", 'import { git } from "./git-run.ts";\nexport const fixture = git;\n'],
    ["scripts/report.test.ts", 'import { run } from "./report.mjs";\n'],
  ]);

  it("gives a test the starts of the scenes and test-only helpers it imports, through each other, on the import's line", () => {
    assert.deepEqual(Object.fromEntries(inheritedStarts(files)), {
      "scripts/merge-drivers/sidebar.test.ts": [{ line: 2, message: "imports ./test-repo.ts, which starts git (scripts/merge-drivers/test-repo.ts:1 imports testRepo from ../lib/test-repo.ts)" }],
      "scripts/lib/old.test.ts": [{ line: 2, message: "imports ./git-scenes/old.ts, which starts git (scripts/lib/old-fixture.ts:1 spawns git (spawnSync))" }],
    });
  });

  it("passes a module a script imports too, a type, and a script's own helper", () => {
    const quiet = inheritedStarts(new Map([...files].filter(([path]) => !/test-repo|old/.test(path))));
    assert.deepEqual([...quiet.keys()], []);
  });

  it("fails an unmarked test on what it takes, and a mark covers it", () => {
    const taken = inheritedStarts(files).get("scripts/merge-drivers/sidebar.test.ts")!;
    assert.match(testGitFindings("scripts/merge-drivers/sidebar.test.ts", "import x;\n", taken)[0]!.message, /^imports \.\/test-repo\.ts, which starts git .*with no \/\/ test-git: real mark/);
    assert.deepEqual(testGitFindings("scripts/merge-drivers/sidebar.test.ts", "import x;\n// test-git: real: the driver runs in a repo\n", taken), []);
  });
});
