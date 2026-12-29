import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { PROJECT_SETTINGS_FILE } from "./project-settings.ts";
import { seedWorktree } from "./seed-worktree.ts";

describe("seedWorktree", () => {
  let base: string;
  let from: string;
  let to: string;
  beforeEach(() => {
    base = mkdtempSync(join(tmpdir(), "seed-"));
    [from, to] = [join(base, "from"), join(base, "to")];
    for (const dir of [to, join(from, ".runner"), join(base, "real-env"), join(from, "state", "queue")]) mkdirSync(dir, { recursive: true });
    for (const file of ["a.json", "running.json", "queue/x"]) writeFileSync(join(from, "state", file), file);
    symlinkSync(join(base, "real-env"), join(from, "env"));
  });
  afterEach(() => rmSync(base, { recursive: true, force: true }));

  const settings = { link: ["env", "packages"], copy: ["state", "cache"], make: ["scratch/deep"], handBack: [], results: [], unitLeaves: ["state/running.json", "state/*/"], unitIgnores: [] };

  it("links the real folder, copies, makes empty folders, and skips what the source checkout lacks", () => {
    writeFileSync(join(from, PROJECT_SETTINGS_FILE), JSON.stringify({ version: 1, name: "x", checks: { full: { command: ["make"] } }, worktrees: settings }));
    seedWorktree(from, to);
    assert.equal(readlinkSync(join(to, "env")), realpathSync(join(base, "real-env")));
    assert.deepEqual(readdirSync(to, { recursive: true }).map(String).sort(), ["env", "scratch", "scratch/deep", "state", "state/a.json", "state/queue", "state/queue/x", "state/running.json"]);
  });

  it("copies none of a leaf's paths, a folder's own among them", () => {
    seedWorktree(from, to, settings, settings.unitLeaves);
    assert.deepEqual(readdirSync(join(to, "state"), { recursive: true }).map(String).sort(), ["a.json"]);
  });

  it("gives nothing from a checkout with no settings", () => {
    seedWorktree(from, to);
    assert.deepEqual(readdirSync(to), []);
  });
});
