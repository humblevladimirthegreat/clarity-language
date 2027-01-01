/** The clock times of a plan's waits (docs/meta/plan-executor.md#wait-times): each kind of time, in time zones on both sides of UTC, and over both changes of the clocks. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { formatClock, TIMES_OF_DAY, waitEnds, type WaitEnds } from "./clock.js";
import { readPlanGloss, readPlanText } from "./read-gloss.js";
import type { PlanRead } from "./read-plan.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const NEW_YORK = "America/New_York";
/** Noon in New York on Saturday 26 December 2026. */
const NOON = "2026-12-26T17:00Z";

function endsOf(read: PlanRead | { why: string }, from: string, zone: string): WaitEnds {
  assert.ok("sentences" in read, JSON.stringify(read));
  return waitEnds(read.sentences[0]!.steps[0]!.wait!, Date.parse(from), zone, tables);
}
const iso = (at: number | undefined): string | undefined => at === undefined ? undefined : new Date(at).toISOString().replace(/(:00)?\.000Z$/, "Z");
/** When *wait until* the Ageben `time` ends. */
const until = (time: string, from = NOON, zone = NEW_YORK): string | undefined => iso(endsOf(readPlanText(ab(`yol vabahom harum ${time}.`), tables), from, zone).until);

describe("each kind of time, from noon in New York on 26 December 2026", () => {
  const cases: [string, string, string][] = [
    ["seconds", ab("blazerom g+30"), "2026-12-26T17:00:30Z"],
    ["minutes", ab("blumurom g+30"), "2026-12-26T17:30Z"],
    ["hours", ab("blugorum gragel"), "2026-12-26T20:00Z"],
    ["part of an hour", ab("blugorum g+1.5"), "2026-12-26T18:30Z"],
    ["about three hours", ab("blugorum gragem"), "2026-12-26T20:00Z"],
    ["now", ab("blugorum gramol"), "2026-12-26T17:00Z"],
    ["three hours ago", ab("blugorum grugel"), "2026-12-26T14:00Z"],
    ["hours past midnight", ab("blugorum g+13"), "2026-12-27T06:00Z"],
    ["tomorrow", ab("blazurom grabal"), "2026-12-27T05:00Z"],
    ["today", ab("blazurom gramol"), "2026-12-26T05:00Z"],
    ["yesterday", ab("blazurom grubal"), "2026-12-25T05:00Z"],
    ["two weeks", ab("blogorom gradol"), "2027-01-09T05:00Z"],
    ["a month", ab("blamalom grabal"), "2027-01-26T05:00Z"],
    ["a year", ab("blovuvam grabal"), "2027-12-26T05:00Z"],
    ["a clock time later today", "bl_15,30", "2026-12-26T20:30Z"],
    ["a clock time about then", ab("blrebazathegemom"), "2026-12-26T20:30Z"],
    ["a clock time with seconds", "bl_15,30,20", "2026-12-26T20:30:20Z"],
    ["a clock time past today", "bl_9", "2026-12-27T14:00Z"],
    ["the clock time it is now", "bl_12", "2026-12-27T17:00Z"],
    ["a date with no year", "bl_#22,7", "2027-07-22T04:00Z"],
    ["today's date", "bl_#26,12", "2026-12-26T05:00Z"],
    ["a day of the month", "bl_#22", "2027-01-22T05:00Z"],
    ["29 February", "bl_#29,2", "2028-02-29T05:00Z"],
    ["a date in a past year", "bl_#22,7,2020", "2020-07-22T04:00Z"],
    ["a year", "bl_2027", "2027-01-01T05:00Z"],
    ["a year with its noun", ab("blovuvam g_2027"), "2027-01-01T05:00Z"],
    ["a month by its rank", ab("blamalom grogel"), "2027-03-01T05:00Z"],
  ];
  for (const [name, time, expected] of cases) it(`${name}: ${time}`, () => assert.equal(until(time), expected));

  it("a time of day is the next one, by the table's hour", () => {
    for (const [sense, hour] of Object.entries(TIMES_OF_DAY)) {
      const at = Date.UTC(2026, 11, hour > 12 ? 26 : 27, hour + 5);
      assert.equal(endsOf(readPlanGloss(`y-command | v-wait | [h-until | bl-${sense}]`, tables), NOON, NEW_YORK).until, at, sense);
    }
  });
});

it("a month with no such day ends on its last, and a date waits for a month that has the day", () => {
  assert.equal(until(ab("blamalom grabal"), "2027-01-31T17:00Z"), "2027-02-28T05:00Z");
  assert.equal(until(ab("blovuvam grabal"), "2028-02-29T17:00Z"), "2029-02-28T05:00Z");
  assert.equal(until("bl_#31", "2027-02-10T17:00Z"), "2027-03-31T04:00Z");
});

describe("the changes of the clocks in New York", () => {
  const cases: [string, string, string, string][] = [
    ["three hours over the skipped hour", ab("blugorum gragel"), "2026-03-08T06:00Z", "2026-03-08T09:00Z"],
    ["the day the clocks go forward", ab("blazurom grabal"), "2026-03-07T17:00Z", "2026-03-08T05:00Z"],
    ["the day after it", ab("blazurom gradol"), "2026-03-07T17:00Z", "2026-03-09T04:00Z"],
    ["a clock time that is skipped", "bl_2,30", "2026-03-08T06:00Z", "2026-03-08T07:00Z"],
    ["three hours over the hour that comes twice", ab("blugorum gragel"), "2026-11-01T04:00Z", "2026-11-01T07:00Z"],
    ["the day after the clocks go back", ab("blazurom grabal"), "2026-11-01T04:00Z", "2026-11-02T05:00Z"],
    ["a clock time that comes twice", "bl_1,30", "2026-11-01T04:00Z", "2026-11-01T05:30Z"],
    ["the second of the two, once the first is past", "bl_1,30", "2026-11-01T05:45Z", "2026-11-01T06:30Z"],
  ];
  for (const [name, time, from, expected] of cases) it(name, () => assert.equal(until(time, from), expected));
});

it("days begin at the zone's own midnight, or right after a midnight that is skipped", () => {
  assert.equal(until(ab("blazurom grabal"), NOON, "Asia/Tokyo"), "2026-12-27T15:00Z");
  assert.equal(until(ab("blazurom grabal"), NOON, "Asia/Kolkata"), "2026-12-26T18:30Z");
  assert.equal(until("bl_9", NOON, "Asia/Kolkata"), "2026-12-27T03:30Z");
  assert.equal(until(ab("blazurom grabal"), "2026-03-07T17:00Z", "America/Havana"), "2026-03-08T05:00Z");
});

it("an event has only its deadline, and a time may have one too", () => {
  const { until: event, by } = endsOf(readPlanText(ab("yol vabahom huvahum blazurom grabal harum blarl zahelan vewuhol."), tables), NOON, NEW_YORK);
  assert.deepEqual([event, iso(by)], [undefined, "2026-12-27T05:00Z"]);
  const both = endsOf(readPlanText(ab("yol vabahom huvahum bl_15 harum bl_16.", "yol vabahom huvahum", "harum"), tables), NOON, NEW_YORK);
  assert.deepEqual([iso(both.until), iso(both.by)], ["2026-12-26T21:00Z", "2026-12-26T20:00Z"]);
});

it("a clock time is written in its zone, with seconds only when there are some", () => {
  assert.equal(formatClock(Date.parse("2026-12-27T05:00Z"), NEW_YORK), "Sun 27 Dec 2026, 00:00 (America/New_York)");
  assert.equal(formatClock(Date.parse("2026-12-27T05:00:07Z"), "Asia/Kolkata"), "Sun 27 Dec 2026, 10:30:07 (Asia/Kolkata)");
});
