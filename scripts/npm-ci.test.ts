// Spawned on purpose: what npm-ci.mjs hands npm, and its exit code, are a process's.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { importSpecifiers, readImportGraph } from "./lib/test-imports.ts";

const SCRIPT = "scripts/npm-ci.mjs";

describe("npm-ci", () => {
  it("runs npm ci without npm_config_allow_scripts and exits with its code", (t) => {
    const bin = mkdtempSync(join(tmpdir(), "npm-ci-"));
    t.after(() => rmSync(bin, { recursive: true, force: true }));
    writeFileSync(join(bin, "npm"), '#!/bin/sh\necho "$* allow_scripts=${npm_config_allow_scripts-unset}"\nexit 3\n');
    chmodSync(join(bin, "npm"), 0o755);
    // Held by a parent, so the run takes no lock of its own.
    const env = { ...process.env, HEAVY_LOCK_HELD: "1", PATH: `${bin}:${process.env["PATH"]}`, npm_config_allow_scripts: "false" };
    const ran = spawnSync(process.execPath, [join(REPO_ROOT, SCRIPT)], { cwd: bin, env, encoding: "utf8" });
    assert.deepEqual([ran.status, ran.stdout], [3, "ci allow_scripts=unset\n"], ran.stderr);
  });

  it("imports no package, since it runs while node_modules is gone", () => {
    const files = [...readImportGraph([SCRIPT], REPO_ROOT).keys()];
    assert.ok(files.includes(".runner/node_modules/story-runner/src/lib/heavy-lock.mjs"), files.join(" "));
    const packages = files.flatMap((file) => importSpecifiers(readFileSync(join(REPO_ROOT, file), "utf8"))).filter((spec) => !spec.startsWith(".") && !builtinModules.includes(spec.replace(/^node:/, "")));
    assert.deepEqual(packages, []);
  });
});
