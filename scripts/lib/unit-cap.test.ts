import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/unit-cap.ts";
import { DEFAULT_UNIT_CAP, mainEnvFile, unitCap } from "./unit-cap.ts";

describe("unit cap", () => {
  it("reads MAX_WORKERS, 4 when it is unset or empty", () => {
    assert.equal(unitCap({}, {}), DEFAULT_UNIT_CAP);
    assert.equal(unitCap({ MAX_WORKERS: "" }, {}), 4);
    assert.equal(unitCap({ MAX_WORKERS: " 8 " }, {}), 8);
  });

  it("falls back to .env when the environment leaves it unset or empty, and the environment wins", () => {
    assert.equal(unitCap({}, { MAX_WORKERS: "8" }), 8);
    assert.equal(unitCap({ MAX_WORKERS: "" }, { MAX_WORKERS: "8" }), 8);
    assert.equal(unitCap({ MAX_WORKERS: "6" }, { MAX_WORKERS: "8" }), 6);
    let read = false;
    assert.equal(
      unitCap({ MAX_WORKERS: "6" }, () => ((read = true), {})),
      6,
    );
    assert.equal(read, false, "a set environment never reads the file");
  });

  it("refuses a value that is not a whole number of at least 1", () => {
    for (const bad of ["0", "-2", "6.5", "eight", "08"]) assert.throws(() => unitCap({ MAX_WORKERS: bad }, {}), /MAX_WORKERS must be a whole number/);
    assert.throws(() => unitCap({}, { MAX_WORKERS: "x" }), /not "x"/);
  });

  it("reads .env from the main checkout git names, and from the folder itself where git names none", () => {
    const worktree = replay(SCENES, "worktree");
    assert.equal(worktree.result, join(worktree.root, ".env"));
    const none = replay(SCENES, "noRepo");
    assert.equal(none.result, join(none.root, ".env"));
  });
});
