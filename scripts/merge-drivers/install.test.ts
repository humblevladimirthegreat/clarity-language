// The merge drivers' installer: it defines each driver in a checkout's config once, does nothing outside a checkout,
// and names the drivers `.gitattributes` uses; npm's `prepare` script runs it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { gitCalls, gitFail, mockGit } from "../lib/git-mock.ts";
import { git } from "../lib/git-run.ts";
import { gitAttributeDrivers } from "./attributes.ts";
import { DRIVERS, installDrivers as install } from "./install.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCRIPT = join(ROOT, "scripts", "merge-drivers", "install.mjs");

describe("merge-drivers install", () => {
  it("defines each driver in a real checkout's config, and changes nothing on a second run", () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "merge-driver-install-")));
    try {
      assert.equal(git(dir, "init", "--quiet").ok, true);
      const run = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      const config = (key: string): string => git(dir, "config", "--get", key).out;
      assert.equal(config("merge.ageben-lexicon.driver"), "npx --no-install tsx scripts/merge-drivers/lexicon-csv.ts %O %A %B");
      assert.equal(config("merge.ageben-sidebar.driver"), "npx --no-install tsx scripts/merge-drivers/sidebar.ts %O %A %B");
      assert.equal(config("merge.ageben-lexicon.name"), "Ageben lexicon CSV rows merged by key");
      assert.deepEqual(install(dir), []);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("sets only the keys that differ, and reports a key git would not set", (t) => {
    const error = t.mock.method(console, "error", () => {});
    const run = mockGit({
      "rev-parse --is-inside-work-tree": "true\n",
      "config --get merge.ageben-lexicon.name": "Ageben lexicon CSV rows merged by key\n",
      "config --get merge.ageben-sidebar.name": "an old name\n",
      "config --get": gitFail(""),
      "config merge.ageben-sidebar.driver": gitFail("error: could not lock config file"),
      config: "",
    });
    assert.deepEqual(install("/repo", run), ["merge.ageben-lexicon.driver", "merge.ageben-sidebar.name"]);
    const lexicon = DRIVERS[0]!.command;
    const sidebar = DRIVERS[1]!.command;
    assert.deepEqual(gitCalls(run), [
      "rev-parse --is-inside-work-tree",
      "config --get merge.ageben-lexicon.name",
      "config --get merge.ageben-lexicon.driver",
      `config merge.ageben-lexicon.driver ${lexicon}`,
      "config --get merge.ageben-sidebar.name",
      "config merge.ageben-sidebar.name Ageben sidebar reading order merged by unit and item",
      "config --get merge.ageben-sidebar.driver",
      `config merge.ageben-sidebar.driver ${sidebar}`,
    ]);
    assert.deepEqual(error.mock.calls.map((c) => c.arguments), [["merge-drivers: could not set merge.ageben-sidebar.driver: error: could not lock config file"]]);
  });

  it("does nothing outside a git checkout", () => {
    const run = mockGit({ "rev-parse": gitFail("fatal: not a git repository (or any of the parent directories): .git") });
    assert.equal(install("/nowhere", run), null);
    assert.deepEqual(gitCalls(run), ["rev-parse --is-inside-work-tree"]);
  });

  it("installs every driver .gitattributes names, from npm's prepare script", () => {
    const attributes = readFileSync(join(ROOT, ".gitattributes"), "utf8");
    assert.deepEqual(gitAttributeDrivers(attributes).sort(), DRIVERS.map((d) => d.name).sort());
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { scripts: Record<string, string> };
    assert.equal(pkg.scripts["prepare"], "node scripts/merge-drivers/install.mjs");
  });
});
