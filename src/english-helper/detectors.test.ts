import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detectorLinks, hookedJoinSpelling } from "./detectors.js";
import { loadSections } from "./load.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

describe("detector table", () => {
  it("links only sections that exist", () => {
    const sections = loadSections();
    const missing = [...new Set(detectorLinks())].filter((link) => !sections.has(link));
    assert.deepEqual(missing, []);
  });
});

describe("hookedJoinSpelling", () => {
  it("spells a time-bounded restrictor from its preposition", () => {
    const rows = [
      ["never", "since"],
      ["always", "throughout"],
      ["always", "around"],
    ] as const;
    assert.deepEqual(
      rows.map(([join, preposition]) => hookedJoinSpelling(join, preposition, ROLE.adverb)),
      [ab("huxal"), ab("huexual"), ab("hemxual")],
    );
  });
});
