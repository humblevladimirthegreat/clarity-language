/**
 * The reader on a degree word before a `/th/` feeling word (feelings.md#how-strong: "right before the feeling word"):
 * the parse attaches it to the sake word's unit, and read.ts `frameDetails` keeps it as a `slot:w` degree detail of the
 * sake frame, the shape a `/w/` feeling word's stimulus gets (read-terms.ts `adjDetail`), so nothing is left unread.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";

const tables = loadDefaultTables();

/** Each sake frame of the text's one reading, as its key, its word and its details' kinds, keys and words; and its unread. */
function sakeFrames(text: string): { frames: string[]; unread: number } {
  const [reading, ...more] = readTurn(text, tables);
  assert.ok(reading && more.length === 0, `${text}: one reading`);
  const frames = reading.frames
    .filter((f) => f.family === "sake")
    .map((f) => [f.key, f.words.map((w) => w.raw).join(" "), ...(f.details ?? []).map((d) => `${d.kind} ${d.key} ${d.words.map((w) => w.raw).join(" ")}`)].join(" | "));
  return { frames, unread: reading.unread.length };
}

describe("reader: a degree word before a /th/ feeling word", () => {
  it("keeps the degree word as a slot:w degree detail of the sake frame", () => {
    assert.deepEqual(sakeFrames("wamezem thawethumem."), { frames: ["lexReading:sake | thawethumem | degree slot:w wamezem"], unread: 0 });
  });

  it("keeps an overwhelming degree on a feeling toward someone (feelings.md#how-strong)", () => {
    assert.deepEqual(sakeFrames("wohalal thawethumoem."), { frames: ["lexReading:sake | thawethumoem | degree slot:w wohalal"], unread: 0 });
  });

  it("keeps the degree word in a clause with a subject and a verb", () => {
    assert.deepEqual(sakeFrames("zazozon wamezem thawethumem vowurol."), { frames: ["lexReading:sake | thawethumem | degree slot:w wamezem"], unread: 0 });
  });
});
