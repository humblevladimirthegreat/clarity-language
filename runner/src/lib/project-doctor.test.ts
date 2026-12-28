import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { missingPart } from "./project-doctor.ts";
import { parseProjectSettings } from "./project-settings.ts";
import { firstSettings } from "./settings-questions.ts";

describe("what a check's command names that is not there", () => {
  let root = "";
  before(() => {
    root = mkdtempSync(join(tmpdir(), "doctor-"));
    for (const name of ["npm", "sh", "make"]) {
      writeFileSync(join(root, name), "");
      chmodSync(join(root, name), 0o755);
    }
    writeFileSync(join(root, "check.sh"), "");
    writeFileSync(join(root, "package.json"), JSON.stringify({ scripts: { test: "x" } }));
  });
  after(() => rmSync(root, { recursive: true }));

  for (const [command, missing] of [
    [["make", "check"], null],
    [["cargo", "test"], "there is no program `cargo` on the PATH"],
    [["./make"], null],
    [["./check.sh"], "there is no program `./check.sh`"],
    [["sh", "check.sh"], null],
    [["sh", "gone.sh"], "there is no file `gone.sh`"],
    [["sh", "-c", "exit 0"], null],
    [["sh", "{worktree}/gone.sh"], null],
    [["npm", "test"], null],
    [["npm", "ci"], null],
    [["npm", "run", "-s", "check"], "package.json has no script `check`"],
  ] as const) {
    it(`${command.join(" ")}: ${missing ?? "nothing"}`, () => assert.equal(missingPart(root, command, root), missing));
  }
});

describe("the settings of a new project", () => {
  const refusal = (settings: unknown): string => {
    try {
      parseProjectSettings(JSON.stringify(settings));
      return "";
    } catch (error) {
      return (error as Error).message;
    }
  };

  it("ask what only the user knows, and each question is refused once, beside what is wrong", () => {
    const first = firstSettings({ name: "new", mainBranch: "trunk", npmLock: false });
    const said = refusal({ ...first, mainbranch: "x" });
    assert.deepEqual([...said.matchAll(/`([\w.]+)` has no answer yet/g)].map((m) => m[1]), ["push", "checks.setup", "checks.full.command"]);
    assert.match(said, /; `the file`: Unrecognized key: "mainbranch"$/);
    assert.equal(said.split("`push`").length, 2);
  });

  it("answer what a lockfile of npm's says", () => {
    const said = refusal(firstSettings({ name: "new", mainBranch: "main", npmLock: true }));
    assert.doesNotMatch(said, /checks\.setup/);
  });
});
