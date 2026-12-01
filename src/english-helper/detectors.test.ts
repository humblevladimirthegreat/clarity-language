import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detectorLinks, hookedJoinSpelling } from "./detectors.js";
import { loadSections } from "./load.js";

describe("detector table", () => {
  it("links only sections that exist", () => {
    const sections = loadSections();
    const missing = [...new Set(detectorLinks())].filter((link) => !sections.has(link));
    assert.deepEqual(missing, []);
  });
});

describe("hookedJoinSpelling", () => {
  it("spells a time-bounded restrictor from its preposition", () => {
    assert.equal(hookedJoinSpelling("never", "since", "h"), "huxal");
    assert.equal(hookedJoinSpelling("always", "throughout", "h"), "huexual");
    assert.equal(hookedJoinSpelling("always", "around", "h"), "hemxual");
  });
});
