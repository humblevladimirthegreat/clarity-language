import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { assumedConsent, openList, revisable, sketch } from "./check-frames.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import type { Check, Finding } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();

/** The check's findings on the fixture, after checking that every fixture sentence reads. */
async function run(check: Check, fixture: string): Promise<Finding[]> {
  const spec = readSpec(join(here, "fixtures", fixture), tables);
  assert.deepEqual(spec.rejected, []);
  return check(spec, specRecords(spec));
}

describe("frame checks", () => {
  it("openList notes an open occasion list or binder once per sentence, not a closed or some-member one", async () => {
    const found = await run(openList, "check-frames-open-list.spec.ab");
    assert.deepEqual(
      found.map((f) => f.ids),
      [["open1"], ["open2"], ["open3"]],
    );
    assert.ok(found.every((f) => f.check === "openList" && f.level === "note"));
  });

  it("revisable notes a decision for now, not a modifiable or final one", async () => {
    const found = await run(revisable, "check-frames-revisable.spec.ab");
    assert.deepEqual(
      found.map((f) => [f.check, f.level, f.ids]),
      [["revisable", "note", ["now1"]]],
    );
    assert.match(found[0]!.message, /interface/);
  });

  it("sketch notes a sketch plan, not an itinerary or one with backups", async () => {
    const found = await run(sketch, "check-frames-sketch.spec.ab");
    assert.deepEqual(
      found.map((f) => [f.check, f.level, f.ids]),
      [["sketch", "note", ["sketch1"]]],
    );
    assert.match(found[0]!.message, /designs the details/);
  });

  it("assumedConsent warns of an assumed yes from an affected person, not a said one, the doer's own or a convention", async () => {
    const found = await run(assumedConsent, "check-frames-assumed-consent.spec.ab");
    assert.deepEqual(
      found.map((f) => f.ids),
      [["assumed1"], ["assumed2"], ["assumed3"]],
    );
    assert.ok(found.every((f) => f.check === "assumedConsent" && f.level === "warn"));
  });
});
