import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { nextTimeOfDay, startHold, stopAtLabel, stopNotes, type StopKeys } from "./runner-stops.ts";

// Every Date is built from local fields, so the tests pass in any time zone.
const NOW = new Date(2026, 11, 8, 17, 0);
const keys = (k: Partial<StopKeys>): StopKeys => ({ stopAt: null, stopAfter: null, ...k });
const iso = (d: Date): string => d.toISOString();

describe("runner stops", () => {
  it("nextTimeOfDay is today while the time is ahead, else tomorrow; a malformed time is null", () => {
    assert.equal(nextTimeOfDay("18:30", NOW)!.getTime(), new Date(2026, 11, 8, 18, 30).getTime(), "later today");
    assert.equal(nextTimeOfDay("07:30", NOW)!.getTime(), new Date(2026, 11, 9, 7, 30).getTime(), "already past: tomorrow");
    assert.equal(nextTimeOfDay("17:00", NOW)!.getTime(), new Date(2026, 11, 9, 17, 0).getTime(), "equal to now: tomorrow");
    assert.equal(nextTimeOfDay("23:59", new Date(2026, 11, 31, 23, 59, 30))!.getTime(), new Date(2027, 0, 1, 23, 59).getTime(), "past a year's end");
    for (const bad of ["7h", "24:00", "12:60", "12", "", "12:3", "noon"]) assert.equal(nextTimeOfDay(bad, NOW), null, bad);
  });

  it("stopAtLabel says today, tomorrow, or the date, in local time", () => {
    assert.equal(stopAtLabel(iso(new Date(2026, 11, 8, 18, 0)), NOW), "today 18:00");
    assert.equal(stopAtLabel(iso(new Date(2026, 11, 9, 7, 30)), NOW), "tomorrow 07:30");
    assert.equal(stopAtLabel(iso(new Date(2026, 11, 10, 9, 5)), NOW), "2026-12-10 09:05");
    assert.equal(stopAtLabel(iso(new Date(2026, 11, 7, 9, 5)), NOW), "2026-12-07 09:05", "yesterday shows its date");
    assert.equal(stopAtLabel("soon", NOW), "soon", "not a timestamp: itself");
  });

  it("startHold holds once stopAt has passed, not before", () => {
    const later = iso(new Date(2026, 11, 8, 18, 0));
    const earlier = iso(new Date(2026, 11, 8, 16, 0));
    const at = { now: NOW, underWay: [], fired: null };
    assert.deepEqual(startHold(keys({ stopAt: later }), at), { hold: null, fires: null });
    assert.deepEqual(startHold(keys({ stopAt: earlier }), at), { hold: `stop at ${earlier} passed`, fires: null });
    assert.deepEqual(startHold(keys({ stopAt: iso(NOW) }), at), { hold: `stop at ${iso(NOW)} passed`, fires: null }, "at now: passed");
    assert.deepEqual(startHold(keys({}), at), { hold: null, fires: null });
  });

  it("startHold holds for stopAfter once its story is under way (and fires it) or has fired, not before", () => {
    const mark = keys({ stopAfter: "alpha" });
    assert.deepEqual(startHold(mark, { now: NOW, underWay: ["beta"], fired: null }), { hold: null, fires: null }, "not under way");
    assert.deepEqual(startHold(mark, { now: NOW, underWay: ["beta", "alpha"], fired: null }), { hold: "stop after alpha", fires: "alpha" }, "under way: fires");
    assert.deepEqual(startHold(mark, { now: NOW, underWay: [], fired: "alpha" }), { hold: "stop after alpha", fires: null }, "fired");
    assert.deepEqual(startHold(mark, { now: NOW, underWay: [], fired: "beta" }), { hold: null, fires: null }, "another story fired");
    const both = keys({ stopAt: iso(new Date(2026, 11, 8, 16, 0)), stopAfter: "alpha" });
    assert.deepEqual(startHold(both, { now: NOW, underWay: ["alpha"], fired: null }), { hold: `stop at ${both.stopAt} passed`, fires: "alpha" }, "both: the time's reason, and it still fires");
  });

  it("stopNotes words each stop while it is set", () => {
    const stamp = (s: string) => `<${s}>`;
    const later = iso(new Date(2026, 11, 8, 18, 0));
    const earlier = iso(new Date(2026, 11, 8, 16, 0));
    const notes = (k: Partial<StopKeys>, running: boolean, underWay: string[] = [], fired: string | null = null) => stopNotes(keys(k), { running, underWay, fired, now: NOW, stamp });
    assert.deepEqual(notes({}, true), []);
    assert.deepEqual(notes({ stopAt: later }, true), [`stop at <${later}>`]);
    assert.deepEqual(notes({ stopAt: later }, false), [`stop at <${later}>`]);
    assert.deepEqual(notes({ stopAt: earlier }, true), [`stopping at <${earlier}>`], "passed, running");
    assert.deepEqual(notes({ stopAt: earlier }, false), [`stop at <${earlier}>`], "passed, not running");
    assert.deepEqual(notes({ stopAfter: "alpha" }, true, ["alpha"]), ["stopping after alpha"], "under way");
    assert.deepEqual(notes({ stopAfter: "alpha" }, true, [], "alpha"), ["stopping after alpha"], "fired");
    assert.deepEqual(notes({ stopAfter: "alpha" }, true, ["beta"]), ["stop after alpha (waiting)"]);
    assert.deepEqual(notes({ stopAfter: "alpha" }, false), ["stop after alpha"]);
    assert.deepEqual(notes({ stopAt: later, stopAfter: "alpha" }, false), [`stop at <${later}>`, "stop after alpha"]);
  });
});
