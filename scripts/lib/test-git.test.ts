import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { gitStarts, mayStartGit, testGitFindings } from "./test-git.ts";

const found = (lines: string[]): string[] => testGitFindings("scripts/lib/a.test.ts", lines.join("\n")).map(({ line, message }) => `${line} ${message}`);

describe("testGitFindings", () => {
  const starts = [
    'import { git, type GitRun } from "./git-run.ts";',
    'import { testRepo as repo } from "../lib/test-repo.ts";',
    'import { recordScene } from "./git-record.ts";',
    'import type { GitResult } from "./git-run.ts";',
    'import { mockGit } from "./git-mock.ts";',
    'import { commitFiles } from "./main-commit.ts";',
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

  it("passes a marked file, and refuses a mark with no why or on a file that starts no git", () => {
    assert.deepEqual(found([...starts, "// test-git: real: the seam's own test runs git"]), []);
    assert.deepEqual(found([starts[0]!, "// test-git: real"]), ["2 a // test-git: real mark says no why: write it as // test-git: real: <why>"]);
    assert.deepEqual(found([starts[4]!, "// test-git: real: once ran git"]), ["2 a // test-git: real mark on a file that starts no git: delete it"]);
  });

  it("skips a file with no sign of git unparsed", () => {
    assert.equal(mayStartGit('import { mockGit } from "./git-mock.ts";'), false);
    assert.equal(mayStartGit(starts[0]!), true);
    assert.deepEqual(gitStarts("a.test.ts", 'import * as run from "./git-run.ts";').map((s) => s.message), ["imports all of ./git-run.ts"]);
  });
});
