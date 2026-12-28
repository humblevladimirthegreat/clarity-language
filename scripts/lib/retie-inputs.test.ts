/** Tests for scripts/lib/retie-inputs.ts: that a retie walks each folder of Ageben fixtures, and the closed-form one the sidebar titles. */
import assert from "node:assert/strict";
import { relative } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { dataInputs, fixtureInputs } from "./retie-inputs.ts";

describe("fixtureInputs", () => {
  it("holds the solver's, the Spec's and the agent permissions' fixtures", () => {
    const files = fixtureInputs().map((file) => relative(REPO_ROOT, file));
    assert.ok(files.includes("src/agent/permissions/fixtures/log.txt"));
    for (const dir of ["src/interpret/fixtures/", "src/spec/fixtures/"]) assert.ok(files.some((file) => file.startsWith(dir)), dir);
  });
});

describe("dataInputs", () => {
  it("holds the site's sidebar titles, which spell a page's names", () => {
    assert.ok(dataInputs().jsonFiles.some((file) => relative(REPO_ROOT, file) === "docs/grammar/.vitepress/lib/reading-order.json"));
  });
});
