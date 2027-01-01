import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { assumedConsent, openList, revisable, sketch } from "./check-frames.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import type { Check, Finding } from "./types.js";
import { ab } from "../ageben-marks.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();

/** The check's findings on the fixture, after checking that every fixture sentence reads. */
async function run(check: Check, fixture: string): Promise<Finding[]> {
  const spec = readSpec(join(here, "fixtures", fixture), tables);
  assert.deepEqual(spec.rejected, []);
  return check(spec, specRecords(spec));
}

describe("frame checks", () => {
  it("each check flags its frame once per sentence, and no near miss in its fixture", async () => {
    // openList: an open occasion list or binder, not a closed or some-member one. revisable: a decision for now, not a
    // modifiable or final one. sketch: a sketch plan, not an itinerary or one with backups. assumedConsent: an assumed
    // yes from an affected person, not a said one, the doer's own or a convention.
    const table: [Check, string, Finding["check"], Finding["level"], string[], string][] = [
      [openList, "open-list", "openList", "note", ["open1", "open2", "open3"], ab("an open list (-m): the cases listed may not be all; say what holds in the rest, or close the list (-l)", "-m", "-l")],
      [revisable, "revisable", "revisable", "note", ["now1"], ab("a decision for now (thoger): isolate it behind an interface so it can change", "thoger")],
      [sketch, "sketch", "sketch", "note", ["sketch1"], ab("a sketch plan (thagor): the implementer designs the details and reports them", "thagor")],
      [assumedConsent, "assumed-consent", "assumedConsent", "warn", ["assumed1", "assumed2", "assumed3"], ab("consent is assumed (-r), not asked: confirm the affected person may be assumed to agree", "-r")],
    ];
    for (const [check, fixture, name, level, ids, message] of table) {
      const want: Finding[] = ids.map((id) => ({ check: name, level, ids: [id], message: `${id}: ${message}` }));
      assert.deepEqual(await run(check, `check-frames-${fixture}.spec.ab`), want, name);
    }
  });
});
