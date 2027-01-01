/** An exchange in the part of a link after `#` (docs/meta/argument-map.md#link). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Exchange } from "./exchange.js";
import { readLink, writeLink } from "./link.js";
import { ab } from "../ageben-marks.js";

const exchange: Exchange = {
  names: [ab("Alazun", "Alazun"), "Bea"],
  turns: [
    { by: 0, text: ab("zohol gugobum thahum blarl zohor vagowum.") },
    { by: 1, text: ab("zohor vagowum vul."), target: { turn: 0, words: [4, 5] } },
  ],
};

describe("the link of an exchange", () => {
  it("opens the same exchange, targets included, from letters an address holds as they are", async () => {
    const link = await writeLink(exchange);
    assert.match(link, /^exchange=[\w-]+$/);
    assert.deepEqual(await readLink(`#${link}`), exchange);
  });

  it("holds the ending and who confirmed it", async () => {
    const ended: Exchange = { ...exchange, confirmed: [{ by: 1, ending: { name: "converged" } }, { by: 0, ending: { name: "converged" } }] };
    assert.deepEqual(await readLink(await writeLink(ended)), ended);
  });

  it("holds none in a heading's id or an empty part", async () => {
    for (const hash of ["", "#", "#lists"]) assert.equal(await readLink(hash), undefined);
  });

  it("refuses one cut short, one with other letters, and one that unpacks to too much", async () => {
    const link = await writeLink(exchange);
    await assert.rejects(readLink(link.slice(0, -20)), /cut short or changed/);
    await assert.rejects(readLink("exchange=!!"), /cut short or changed/);
    await assert.rejects(readLink(await writeLink({ ...exchange, turns: [{ by: 0, text: "a".repeat(1_100_000) }] })), /more text than/);
  });
});
