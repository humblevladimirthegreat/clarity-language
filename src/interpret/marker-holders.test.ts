// What holds a marker over a part of the times, read from the rows (docs/meta/solver.md#translation-table).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { markerHolder } from "./marker-holders.js";

describe("what holds a marker", () => {
  it("is what the marker's row says, one wrapper at a time", () => {
    const rain = 'w(h("erulu, (x)"))';
    for (const [marker, holder] of [
      [`always(except(owuro(z(azozo)),${rain}))`, "always(owuro(z(azozo)))"],
      ["always(may(owuro(z(azozo))))", "always(owuro(z(azozo)))"],
      [`always(within(view(alazu,owuro(z(azozo))),${rain}))`, "always(view(alazu,owuro(z(azozo))))"],
      [`never(within(owuro(z(azozo)),${rain}))`, "never(owuro(z(azozo)))"],
      ["never(each(owuro(z(azozo)),uromu))", "never(owuro(z(azozo)))"],
      [`always(except(each(owuro(z(azozo)),uromu),${rain}))`, "always(each(owuro(z(azozo)),uromu))"],
      ["always(each(owuro(z(azozo)),uromu))", "always(owuro(z(azozo)))"],
    ] as const) assert.equal(markerHolder(marker), holder, marker);
  });

  it("is nothing for a marker over every time, one whose row says so, and what is no marker", () => {
    for (const marker of ["always(owuro(z(azozo)))", "never(except(owuro(z(azozo)),w(erulu)))", "always(sake(owuro(z(azozo)),alazu,awethe,back,m))", "holds(may(owuro(z(azozo))))", "always(against(owuro(z(azozo)),hope(alazu)))"]) assert.equal(markerHolder(marker), undefined, marker);
  });
});
