/**
 * The trip cache (docs/meta/round-trip.md#trip-cache): a trip and a variant served from what a run kept, after a JSON
 * round trip as a saved file gives them, equal the fresh ones, with the source of the entry they are served for; an
 * edited text misses; a save keeps only what the run used. The fingerprint and the file are
 * scripts/lib/trip-cache-file.test.ts.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { project } from "../realize/meaning.js";
import { lazyEntry, readTurn, type CorpusEntry } from "./corpus.js";
import { tripEntry } from "./round-trip.js";
import { TripCache } from "./trip-cache.js";
import { slotDomains, variantOf } from "./variants.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const entryOf = (ageben: string, source: string): CorpusEntry => {
  const readings = readTurn(ageben, tables, source);
  return { ageben, source, readings, meanings: project(readings, tables) };
};
/** An entry whose readings throw when asked for: a served trip never asks. */
const unread = (ageben: string, source: string): CorpusEntry =>
  lazyEntry(ageben, source, () => assert.fail(`${ageben}: read`), () => assert.fail(`${ageben}: projected`));
/** The cache a later run reads: what this one used, through JSON as the file holds it. */
const reloaded = (cache: TripCache): TripCache => new TripCache(JSON.parse(JSON.stringify(cache.used())));

// An ok trip, a gap (with its non-enumerable error), a different one, and a gap whose gloss does not spell (no error).
const TEXTS = [ab("zexual blohahal vezuvel."), ab("dazozon vayebel. yel zalazun honuhother blohel vehohel."), ab("zodozel al bler dar vayebel."), ab("zazozoxalazun vowurol.")];

describe("trip cache", () => {
  const first = new TripCache();
  const fresh = TEXTS.map((text) => tripEntry(entryOf(text, "a.md:1"), tables, first));

  it("keeps each fresh trip and returns it unchanged", () => {
    assert.deepEqual(
      fresh.map((trip) => trip.verdict),
      ["ok", "gap:noRule", "different", "gap:noSpell"],
    );
    assert.deepEqual(fresh, TEXTS.map((text) => tripEntry(entryOf(text, "a.md:1"), tables)));
    assert.equal(first.trips.misses, TEXTS.length);
  });

  it("serves a kept trip equal to the fresh one, with the source of the entry it is served for, and reads no entry", () => {
    const later = reloaded(first);
    const served = TEXTS.map((text) => tripEntry(unread(text, "b.md:2"), tables, later));
    assert.deepStrictEqual(served, TEXTS.map((text) => tripEntry(entryOf(text, "b.md:2"), tables)));
    assert.deepEqual(served.map((trip) => Object.keys(trip)[0]), TEXTS.map(() => "source"));
    assert.deepEqual([later.trips.hits, later.trips.misses], [TEXTS.length, 0]);
    assert.equal(later.changed, false);
  });

  it("misses a text edited on a page, and its save drops the trips no run used", () => {
    const later = reloaded(first);
    const edited = ab("zexal blohahal vezuvel.");
    assert.deepStrictEqual(tripEntry(entryOf(edited, "a.md:1"), tables, later), tripEntry(entryOf(edited, "a.md:1"), tables));
    assert.equal(later.trips.misses, 1);
    tripEntry(unread(TEXTS[0]!, "a.md:1"), tables, later);
    assert.equal(later.changed, true);
    assert.deepEqual(Object.keys(later.used().trips), [edited, TEXTS[0]]);
  });

  it("serves a kept variant read only when asked for, and a candidate that made none", () => {
    const entry = entryOf(ab("zexual blohahal vezuvel."), "a.md:1");
    const candidate = { text: ab("zexal blohahal vezuvel."), change: ab("zexual series ua→a", "zexual") };
    const rejected = { text: "qqq.", change: "t" };
    const cache = new TripCache();
    assert.equal(variantOf(entry, rejected, tables, cache), undefined);
    const made = variantOf(entry, candidate, tables, cache)!;
    const later = reloaded(cache);
    const served = variantOf(entry, candidate, tables, later)!;
    assert.equal(variantOf(entry, rejected, tables, later), undefined);
    assert.deepEqual([later.variants.hits, later.variants.misses], [2, 0]);
    const fields = (v: typeof made) => [v.ageben, v.source, v.original, v.gloss, v.change, v.readings, v.meanings];
    assert.deepStrictEqual(fields(served), fields(made));
  });

  it("collects the same slot domains from kept slot values", () => {
    const texts = [ab("zexual blohahal vezuvel."), ab("zexal blohahal vezuvel.")];
    const cache = new TripCache();
    assert.deepEqual(slotDomains(texts, tables, cache), slotDomains(texts, tables));
    const later = reloaded(cache);
    assert.deepEqual(slotDomains(texts, tables, later), slotDomains(texts, tables));
    assert.deepEqual([later.slots.hits, later.slots.misses], [2, 0]);
  });
});
