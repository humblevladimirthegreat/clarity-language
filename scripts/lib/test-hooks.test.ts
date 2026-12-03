import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { topLevelHooks } from "./test-hooks.js";

describe("top-level test hooks", () => {
  it("finds beforeEach and afterEach in column 0, bare or on the test object", () => {
    const source = ['import { beforeEach } from "node:test";', "beforeEach(() => {", "  setup();", "});", "afterEach(drop);", "test.beforeEach(setup);"].join("\n");
    assert.deepEqual(topLevelHooks(source), [
      { line: 2, hook: "beforeEach" },
      { line: 5, hook: "afterEach" },
      { line: 6, hook: "beforeEach" },
    ]);
  });

  it("leaves a hook inside a describe, the once-only hooks, and a name that only starts like one", () => {
    const source = ['describe("x", () => {', "  beforeEach(setup);", "  afterEach(drop);", "});", "before(setup);", "after(drop);", "beforeEachPage(setup);", "// beforeEach(setup);"].join("\n");
    assert.deepEqual(topLevelHooks(source), []);
  });
});
