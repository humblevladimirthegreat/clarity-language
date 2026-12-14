/**
 * The round trip's ratchet over every doc example (docs/meta/realizer.md#round-trip, `ratchet-files.ts`): every trip in
 * the ok list still round-trips, and a key with no failures does not gain one. Its rules on small inputs are in
 * `round-trip.test.ts`; this file is the one whole-corpus run, kept apart so that file stays within the test cost budget.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readRatchet } from "./ratchet-files.js";
import { compareRatchet, ratchetOf, roundTrip } from "./round-trip.js";

// test-shard-group: doc-example-index

const tables = loadDefaultTables();

describe("round trip", () => {
  it("ratchet: every listed ok trip still round-trips, and a key with no failures does not gain one", () => {
    const now = ratchetOf(roundTrip(tables));
    const stored = readRatchet("round-trip");
    const gained = Object.keys(now.keys).filter((key) => !stored.keys[key]);
    assert.deepEqual(gained, [], "keys with no round-trip failures before now have some (npm run round-trip -- --texts KEY)");
    const lost = compareRatchet(stored, now).ok.lost;
    assert.deepEqual(lost, [], "listed ok trips no longer round-trip (npm run round-trip -- --check)");
  });
});
