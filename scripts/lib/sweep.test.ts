import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { countWalk, diffCounts, formatCounts, formatDiff, formatTexts, partKey, sweepSaveFile, textsFor } from "./sweep.ts";

const left = (reason: string, key: string, unused: string[] = [], text = "t") => ({ file: "f.md", text, reading: "t:0.0", reason, key, unused });

describe("sweep counts", () => {
  it("partKey reads the key out of a part's text", () => {
    assert.equal(partKey('link hookJob:resume "ar"'), "hookJob:resume");
    assert.equal(partKey("blank"), "blank");
  });

  const walk = {
    kept: 10,
    left: [left("noRow", "joinSeries:ue"), left("noRow", "joinSeries:ue"), left("unused", "hookJob:resume", ['link hookJob:resume "ar"', 'frame shared:equative "x"'])],
    threw: [{ file: "f.md", text: "t", message: "boom" }],
  };

  it("counts left by reason and key, unused by part key, throws by message", () => {
    const c = countWalk(walk);
    assert.deepEqual(c.left, { "noRow joinSeries:ue": 2, "unused hookJob:resume": 1 });
    assert.deepEqual(c.unused, { "hookJob:resume": 1, "shared:equative": 1 });
    assert.deepEqual(c.threw, { boom: 1 });
  });

  it("diffs only the keys that changed, a missing key being zero", () => {
    const a = countWalk(walk);
    const b = countWalk({ ...walk, left: [left("noRow", "joinSeries:ue"), left("noRow", "edge:force")] });
    assert.deepEqual(diffCounts(a, a), []);
    assert.deepEqual(
      diffCounts(a, b).map((c) => `${c.table} ${c.key} ${c.before}>${c.after}`),
      ["left noRow edge:force 0>1", "left noRow joinSeries:ue 2>1", "left unused hookJob:resume 1>0", "unused hookJob:resume 1>0", "unused shared:equative 1>0"],
    );
    assert.deepEqual(formatDiff([]), ["no change since the save"]);
  });

  it("prints the biggest reason first, with its keys by count", () => {
    assert.deepEqual(formatCounts(countWalk(walk)), [
      "readings kept: 10",
      "",
      "left, noRow: 2",
      "      2  joinSeries:ue",
      "",
      "left, unused: 1",
      "      1  hookJob:resume",
      "",
      "unused parts, by part key: 2",
      "      1  hookJob:resume",
      "      1  shared:equative",
      "",
      "translate() threw: 1",
      "      1  boom",
    ]);
  });

  it("lists the texts behind a reason, a key, a part key or a type", () => {
    const rows = [left("fragment", "lexReading:standIn", [], "herom blarl"), left("fragment", "lexReading:standIn", [], "herom blarl"), left("unused", "edge:force", ['link hookJob:resume "ar"'], "zarx ar")];
    const fragments = textsFor(rows, ["fragment"]);
    assert.deepEqual(fragments, [{ key: "lexReading:standIn", text: "herom blarl", file: "f.md", count: 2 }]);
    assert.deepEqual(textsFor(rows, ["hookJob:resume"]).map((r) => r.text), ["zarx ar"]);
    assert.deepEqual(textsFor(rows, ["lexReading"]).map((r) => r.key), ["lexReading:standIn"]);
    assert.deepEqual(formatTexts(fragments, ["fragment"]), ["lexReading:standIn: 2 left, 1 text(s)", "     2 | herom blarl  (f.md)"]);
    assert.deepEqual(formatTexts([], ["nosuch"]), ["no left reading matches nosuch"]);
  });
});

const HERE = dirname(fileURLToPath(import.meta.url));
// No flock is asked for first: on a system with none the script takes no lock and prints the same line.
describe("sweep --wait", () => {
  it("returns at once when no run is recorded", () => {
    const dir = mkdtempSync(join(tmpdir(), "sweep-wait-"));
    try {
      const env = { ...process.env, HARNESS_LOCK_HELD: "", HARNESS_LOCK_DIR: dir, SWEEP_RUN_PATH: join(dir, "sweep-run.json") };
      const run = spawnSync(process.execPath, ["--import", "tsx", join(HERE, "..", "sweep.ts"), "--wait"], { cwd: join(HERE, "..", ".."), env, encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      assert.match(run.stdout, /^sweep: no run recorded$/m);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("sweepSaveFile", () => {
  const has = (...paths: string[]) => (path: string) => paths.includes(path);

  it("reads the checkout's own save, else in a unit worktree its parent's, else names its own path", () => {
    const own = "/u/tmp/state/sweep-accounting.json";
    assert.deepEqual(
      [sweepSaveFile("/u", has(own), "/p"), sweepSaveFile("/u", has(), "/p"), sweepSaveFile("/c", has(), null)],
      [
        { path: own, parent: false },
        { path: "/p/tmp/state/sweep-accounting.json", parent: true },
        { path: "/c/tmp/state/sweep-accounting.json", parent: false },
      ],
    );
  });
});
