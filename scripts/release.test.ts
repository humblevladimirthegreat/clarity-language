import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { describe, it } from "node:test";

import { blockingMarker, nextTagName, tagMessage } from "./release.ts";

describe("release", () => {
  it("names the day's first release vYYYY.MM.DD, then numbers the rest", () => {
    const day = new Date(2026, 11, 7, 15, 0);
    assert.equal(nextTagName(day, new Set()), "v2026.12.07");
    assert.equal(nextTagName(day, new Set(["v2026.12.06", "v2026.12.07"])), "v2026.12.07.2");
    assert.equal(nextTagName(day, new Set(["v2026.12.07", "v2026.12.07.2"])), "v2026.12.07.3");
  });

  it("refuses a commit whose message would skip the deploy", () => {
    assert.equal(blockingMarker("fix a link [skip-cd]\n\nCo-Authored-By: x"), "[skip-cd]");
    assert.equal(blockingMarker("docs\n\n[Skip CI]"), "[skip ci]");
    assert.equal(blockingMarker("fix a link\n\nCo-Authored-By: x"), null);
  });

  it("lists the commits since the last release in the tag message", () => {
    assert.equal(tagMessage("v2026.12.07", "v2026.12.01", "abc one\ndef two\n"), "Release v2026.12.07\n\nChanges since v2026.12.01:\nabc one\ndef two\n");
    assert.equal(tagMessage("v2026.12.07", null, ""), "Release v2026.12.07\n");
    const long = Array.from({ length: 65 }, (_, i) => `h${i} c`).join("\n");
    assert.match(tagMessage("v1", "v0", long), /h59 c\n… and 5 more\n$/);
  });

  it("prints its help and exits before any git call", () => {
    for (const flag of ["--help", "-h"]) {
      // The unknown argument would exit 1: a pass shows the help runs before the argument check.
      const run = spawnSync(process.execPath, ["--import", "tsx", "scripts/release.ts", flag, "--bogus"], { encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      for (const word of ["--dry-run", "--at", "--help"]) assert.ok(run.stdout.includes(word), word);
    }
  });
});
