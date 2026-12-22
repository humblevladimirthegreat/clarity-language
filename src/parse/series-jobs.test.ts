import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, membersByJob, movedFormInventory } from "../forms/inventory.js";
import { SERIES, SERIES_SET, isSeries, seriesCode, seriesJob, seriesOfCode, seriesSpelling } from "./series-jobs.js";
import { spellingMoves, asCode } from "../forms/spelling.js";

describe("series jobs", () => {
  it("names every job of the series set, and each series' job back", () => {
    assert.deepEqual(Object.keys(SERIES).sort(), Object.keys(membersByJob(defaultFormInventory(), SERIES_SET)).sort());
    for (const [job, series] of Object.entries(SERIES)) assert.equal(seriesJob(series), job);
  });

  it("reads a code's letters as a series and spells it back, and throws on letters that are none", () => {
    for (const series of Object.values(SERIES)) assert.equal(seriesOfCode(seriesCode(series)), series);
    assert.equal(seriesCode(SERIES.everythingBut), formOf("everythingBut"));
    assert.throws(() => seriesOfCode(asCode("x")), /spells no series/);
    assert.equal(isSeries("x"), false);
  });

  it("spells a series for a learner as the given inventory spells its job", () => {
    const [a, e] = [formOf("and"), formOf("orExactlyOne")];
    const traded = movedFormInventory(defaultFormInventory(), "parser.JOIN_SERIES", spellingMoves([[a, e], [e, a]]), "traded");
    assert.equal(seriesSpelling(SERIES.and, defaultFormInventory()), a);
    assert.equal(seriesSpelling(SERIES.and, traded), e);
    assert.equal(seriesSpelling(SERIES.orExactlyOne, traded), a);
  });
});

const formOf = (job: string): string => membersByJob(defaultFormInventory(), SERIES_SET)[job]!;
