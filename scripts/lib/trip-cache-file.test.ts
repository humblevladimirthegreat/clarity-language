/**
 * The trip cache's fingerprint and file (scripts/lib/trip-cache-file.ts): the fingerprint changes with an engine source
 * file or a data file a trip reads, not with a grammar page or a ratchet file; a file under another fingerprint, cut off
 * or of another shape loads empty.
 */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { TripCache } from "../../src/round-trip/trip-cache.ts";
import { diskFile, readTripCache, saveTripCache, tripFingerprint } from "./trip-cache-file.ts";
import { ab } from "../../src/ageben-marks.js";

const disk = diskFile(REPO_ROOT);
/** The fingerprint with `path` one byte longer. */
const editing = (path: string): string => {
  assert.ok(disk(path), `${path} exists`);
  const key = tripFingerprint(REPO_ROOT, (file) => (file === path ? Buffer.concat([disk(file)!, Buffer.from("\n")]) : disk(file)));
  assert.ok("key" in key, `a fingerprint with ${path} edited`);
  return key.key;
};

describe("trip cache fingerprint", () => {
  const base = tripFingerprint();

  it("has a key: the import scan sees all of the trip's closure", () => {
    assert.ok("key" in base, JSON.stringify(base));
  });

  it("changes when an engine source file or a data file a trip reads changes", () => {
    const key = "key" in base ? base.key : "";
    for (const path of ["src/parse/default-tables.ts", "src/parse/allstar/dfa.ts", "src/realize/realize.ts", "src/interpret/equal.ts", "src/parse/lookahead-cache.ts", "data/lexicon-published.csv", "data/lexicon-compounds.csv", "package-lock.json"]) {
      assert.notEqual(editing(path), key, path);
    }
  });

  it("holds when a grammar page or a ratchet file changes", () => {
    const key = "key" in base ? base.key : "";
    for (const path of ["docs/grammar/beginner/clause.md", "src/round-trip/ratchet-files.ts", "src/round-trip/round-trip-ratchet.json", "src/round-trip/variant-ratchet-ok.txt", "scripts/round-trip.ts"]) {
      assert.equal(editing(path), key, path);
    }
  });
});

describe("trip cache file", () => {
  const dir = mkdtempSync(join(tmpdir(), "trip-cache-"));
  after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "trips.json");
  const cache = new TripCache();
  cache.turns.keep(ab("zar"), true);
  cache.glosses.keep("qqq.", null);

  it("saves what a run used and loads it under the same fingerprint", () => {
    assert.equal(saveTripCache(file, "f1", cache), true);
    const loaded = readTripCache(file, "f1");
    assert.equal(loaded.turns.find(ab("zar")), true);
    assert.equal(loaded.glosses.find("qqq."), null);
    assert.equal(loaded.changed, false);
    assert.equal(saveTripCache(file, "f1", loaded), false, "nothing new to save");
  });

  it("loads empty under another fingerprint, from a cut-off file or one of another shape, and with no file", () => {
    assert.equal(readTripCache(file, "f2").turns.find(ab("zar")), undefined);
    writeFileSync(file, '{"version":1,"fingerprint":"f1","turns":{"za');
    assert.equal(readTripCache(file, "f1").turns.size, 0);
    writeFileSync(file, '{"version":1,"fingerprint":"f1","turns":{}}');
    assert.equal(readTripCache(file, "f1").turns.size, 0);
    assert.equal(readTripCache(join(dir, "none.json"), "f1").turns.size, 0);
  });
});
