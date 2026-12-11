// The merge drivers' installer: it defines each driver in a checkout's config once, does nothing outside a checkout,
// and names the drivers `.gitattributes` uses; npm's `prepare` script runs it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { gitAttributeDrivers } from "./attributes.ts";
import { DRIVERS, installDrivers } from "./install.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCRIPT = join(ROOT, "scripts", "merge-drivers", "install.mjs");

const temp = (): string => realpathSync(mkdtempSync(join(tmpdir(), "merge-driver-install-")));
const config = (cwd: string, key: string): string => spawnSync("git", ["config", "--get", key], { cwd, encoding: "utf8" }).stdout.trim();

describe("merge-drivers install", () => {
  it("defines each driver in the checkout's config, and changes nothing on a second run", () => {
    const dir = temp();
    try {
      spawnSync("git", ["init", "--quiet", dir]);
      const run = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      assert.equal(config(dir, "merge.ageben-lexicon.driver"), "npx --no-install tsx scripts/merge-drivers/lexicon-csv.ts %O %A %B");
      assert.equal(config(dir, "merge.ageben-sidebar.driver"), "npx --no-install tsx scripts/merge-drivers/sidebar.ts %O %A %B");
      assert.ok(config(dir, "merge.ageben-lexicon.name"));
      assert.deepEqual(installDrivers(dir), []);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("does nothing and exits 0 outside a git checkout", () => {
    const dir = temp();
    try {
      assert.equal(installDrivers(dir), null);
      const run = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: "utf8", env: { ...process.env, GIT_CEILING_DIRECTORIES: dirname(dir) } });
      assert.equal(run.status, 0, run.stderr);
      assert.equal(run.stdout, "");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("installs every driver .gitattributes names, from npm's prepare script", () => {
    const attributes = readFileSync(join(ROOT, ".gitattributes"), "utf8");
    assert.deepEqual(gitAttributeDrivers(attributes).sort(), DRIVERS.map((d) => d.name).sort());
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { scripts: Record<string, string> };
    assert.equal(pkg.scripts["prepare"], "node scripts/merge-drivers/install.mjs");
  });
});
