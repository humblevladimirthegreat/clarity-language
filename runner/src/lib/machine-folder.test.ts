import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { machineFolder, machineLimits, projectName } from "./machine-folder.ts";

describe("the machine's folder", () => {
  let root = "";
  before(() => {
    root = mkdtempSync(join(tmpdir(), "machine-folder-"));
    mkdirSync(join(root, "set", ".runner"), { recursive: true });
    writeFileSync(join(root, "set", ".runner", "project.json"), JSON.stringify({ name: "acme" }));
    writeFileSync(join(root, "set", ".runner", "project-added.json"), JSON.stringify({ machine: { folder: "~/shared" } }));
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  it("is the variable's, else the settings', the added ones among them, else the user's own", () => {
    const [plain, set] = [join(root, "plain"), join(root, "set")];
    assert.deepEqual(
      [
        machineFolder(plain, { HOME: "/home/u" }),
        machineFolder(plain, { HOME: "/home/u", XDG_STATE_HOME: "/state" }),
        machineFolder(set, { HOME: "/home/u", XDG_STATE_HOME: "/state" }),
        machineFolder(set, { HOME: "/home/u", STORY_RUNNER_MACHINE: "/mnt/machine" }),
      ],
      ["/home/u/.local/state/story-runner", "/state/story-runner", "/home/u/shared", "/mnt/machine"],
    );
    assert.throws(() => machineFolder(plain, { STORY_RUNNER_MACHINE: "machine" }), /must be an absolute path or start with ~\/, not machine/);
    assert.deepEqual([projectName(set), projectName(plain)], ["acme", undefined]);
  });

  it("refuses limits that say anything it does not know, naming the file", () => {
    const refusals: [string, RegExp][] = [
      ["{ cut", /limits\.json is not JSON/],
      ["[]", /limits\.json must hold an object/],
      ['{"slots": 1}', /no limit is called `slots` \(heavySlots, testSlots, minFreeMb\)/],
      ['{"heavySlots": 0}', /`heavySlots` must be a whole number of at least 1/],
      ['{"minFreeMb": "8000"}', /`minFreeMb` must be a whole number of at least 0/],
    ];
    for (const [text, why] of refusals) {
      writeFileSync(join(root, "limits.json"), text);
      assert.throws(() => machineLimits(root), why);
    }
  });
});
