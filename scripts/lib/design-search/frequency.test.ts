import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { robustness, type Terms } from "./cost.js";
import { formatFrequency, keyBands, memberKeys, memberRate, parseFrequency, rateTable, readFrequency, type FrequencyRow, type KeyBand, type RateTable } from "./frequency.js";

const row = (key: string, rate: number, low: number, high: number): FrequencyRow => ({ key, rate, low, high, source: "model", model: "m", date: "2026-12-17" });
const bands = new Map<string, KeyBand>([
  ["a", "beginner"],
  ["b", "beginner"],
  ["c", "beginner"],
  ["d", "advanced"],
]);

describe("design-search frequency", () => {
  it("reads the tree's file with its required columns, one row per known key", () => {
    const known = keyBands();
    for (const r of readFrequency()) assert.ok(known.has(r.key), `no class row for ${r.key}`);
    const rows = [row("b", 2, 1, 3), row("a", 1, 0.5, 4)];
    assert.deepEqual(parseFrequency(formatFrequency(rows), "f.csv"), [rows[1], rows[0]]);
    assert.throws(() => parseFrequency("key,rate,low,high,source,model\n", "f.csv"), /date/);
    assert.throws(() => parseFrequency(formatFrequency([row("a", 5, 1, 4)]), "f.csv"), /low <= rate <= high/);
  });

  it("gives a key with no row its band's median, lists it as estimated by band, and fails nothing", () => {
    const t = rateTable([row("a", 1, 1, 1), row("b", 3, 2, 9), row("d", 10, 5, 20)], bands);
    assert.equal(t.rates.get("c"), 2);
    assert.deepEqual(t.byBand, ["c"]);
    assert.equal(rateTable([row("a", 1, 1, 1), row("b", 3, 2, 9)], bands, "high").rates.get("d"), 5);
    const empty = rateTable([], bands);
    assert.equal(empty.fallback, 1);
    assert.equal(empty.rates.get("a"), 1);
  });

  it("weighs a member by the largest rate of its keys, and a member with no key by the median", () => {
    const t = rateTable([row("a", 1, 1, 1), row("b", 3, 2, 9), row("d", 10, 5, 20)], bands);
    assert.equal(memberRate(t, ["a", "b"]), 3);
    assert.equal(memberRate(t, []), t.fallback);
    assert.throws(() => memberRate(t, ["nope"]), /no rate for key nope/);
    const hooks = memberKeys().get("closed.discourseHook")!;
    assert.ok([...hooks.values()].every((keys) => keys.includes("hookJob:discourse")));
  });

  it("reports a move robust only when it stays an improvement at every low and every high", () => {
    // The move shortens a form of key a by a syllable and lengthens one of key b by one.
    const score = (t: RateTable) => {
      const terms = (speaker: number): Terms => ({ exceptions: 0, rules: 0, inventory: 0, speaker, listener: 0, singability: 0 });
      const [a, b] = [t.rates.get("a")!, t.rates.get("b")!];
      return { before: terms(3 * a + 1 * b), after: terms(2 * a + 2 * b) };
    };
    const tables = (rows: FrequencyRow[]) => ({ rate: rateTable(rows, bands), low: rateTable(rows, bands, "low"), high: rateTable(rows, bands, "high") });
    const steady = robustness(score, tables([row("a", 10, 8, 12), row("b", 2, 1, 3)]));
    assert.equal(steady.robust, true);
    const flips = robustness(score, tables([row("a", 10, 1, 12), row("b", 2, 1.5, 3)]));
    assert.equal(flips.verdicts.rate.verdict, "improvement");
    assert.equal(flips.verdicts.low.verdict, "worse");
    assert.equal(flips.robust, false);
  });
});
