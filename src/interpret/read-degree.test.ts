/**
 * The reader on a degree word before a frame word (very-and-slightly.md#grading-a-quality: it "grades the word right after
 * it"). Before a `/th/` or `/h/` one the parse attaches it to that word's unit, and read-units.ts `frameDetails` keeps it
 * as a `slot:nextDescriber` degree detail of the frame, whichever frame it is, so nothing is left unread. On `/w/`, before `goyom`, read-terms.ts `modifier` puts it on the
 * feeling word's sake frame the same way, not on the stimulus: "before a `/w/` feeling word it grades the feeling".
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { hedgedFrames } from "./value.js";
import { ab } from "../ageben-marks.js";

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

/** The stimulus `goyom` of the text's one reading, as its details' keys and words, then each of its feeling words' sake frames as `sakeFrames` gives them. */
function stimulus(text: string): string[] {
  const pred = readTurn(text, tables)[0]?.claim.predicate[0];
  const detail = pred?.kind === "thing" ? pred.details.find((d) => d.key === "overlay:stimulus:adjective") : undefined;
  assert.ok(detail, `${text}: a stimulus`);
  const words = (d: { words: { raw: string }[] }) => d.words.map((w) => w.raw).join(" ");
  return [
    ...(detail.details ?? []).map((d) => ab(`goyom: ${d.kind} ${d.key} ${words(d)}`)),
    ...(detail.frames ?? []).filter((f) => f.key === "lexReading:sake").map((f) => [f.key, words(f), ...(f.details ?? []).map((d) => `${d.kind} ${d.key} ${words(d)}`)].join(" | ")),
  ];
}

describe("reader: a degree word before a /th/ feeling word", () => {
  it("keeps the degree word as a slot:nextDescriber degree detail of the sake frame, alone and in a clause with a subject and a verb", () => {
    for (const text of [ab("wamezem thawethumem."), ab("zazozon wamezem thawethumem vowurol.")]) {
      assert.deepEqual(sakeFrames(text), { frames: [ab("lexReading:sake | thawethumem | degree slot:nextDescriber wamezem", "thawethumem", "wamezem")], unread: 0 }, text);
    }
  });
});

describe("reader: a degree word before any frame word", () => {
  /** The text's frames as each one's word and its degree words, its hedged frames as `hedgedFrames` finds them, and its unread words. */
  const framesOf = (text: string) => {
    const [reading, ...more] = readTurn(text, tables);
    assert.ok(reading && more.length === 0, `${text}: one reading`);
    const raw = (w: { words: { raw: string }[] }) => w.words.map((one) => one.raw).join(" ");
    return {
      frames: reading.frames.map((f) => [raw(f), ...(f.details ?? []).map((d) => `${d.kind} ${raw(d)}`)].join(" | ")),
      hedged: hedgedFrames(reading).map(({ frame, hedge }) => `${raw(hedge)} ${raw(frame)}`),
      unread: reading.unread.map((u) => u.word?.raw),
    };
  };

  it("grades a hinge, a channel, MAY, an attitude, a phase word and a climate word alike", () => {
    for (const degree of [ab("wuhuram"), ab("welazem"), ab("wemem")]) assert.deepEqual(framesOf(ab(`zahelan vudurul ${degree} thahum blerulal.`)), { frames: [ab(`thahum | degree ${degree}`, "thahum")], hedged: [], unread: [] });
    for (const word of [ab("thebam"), ab("thomam"), ab("theguyom"), ab("haram")]) assert.deepEqual(framesOf(ab(`zazozon vowurol wuhuram ${word}.`)), { frames: [ab(`${word} | degree wuhuram`, "wuhuram")], hedged: [], unread: [] });
    assert.deepEqual(framesOf(ab("zazozon wadowem thelom vowurol.")), { frames: [ab("thelom | degree wadowem", "thelom", "wadowem")], hedged: [], unread: [] });
  });

  it("keeps a word that takes something back on its frame too, where `hedgedFrames` finds it", () => {
    assert.deepEqual(framesOf(ab("zahelan vudurul waburom thahum blerulal.")), { frames: [ab("thahum | degree waburom", "thahum", "waburom")], hedged: [ab("waburom thahum")], unread: [] });
    assert.deepEqual(framesOf(ab("zazozon vowurol waburom thebam.")), { frames: [ab("thebam | degree waburom", "thebam", "waburom")], hedged: [ab("waburom thebam")], unread: [] });
    assert.deepEqual(framesOf(ab("zazozon vowurol wruwul thebam.")), { frames: [ab("thebam | degree wruwul", "thebam", "wruwul")], hedged: [ab("wruwul thebam")], unread: [] });
    assert.deepEqual(framesOf(ab("zazozon vowurol waburom hual.")), { frames: [ab("hual | degree waburom", "hual", "waburom")], hedged: [ab("waburom hual")], unread: [] });
  });

  it("finds no hedge in *almost* on a restrictor, which has a reading of its own (special-values.md#special-number-as-verb-and-adverb)", () => {
    assert.deepEqual(framesOf(ab("zazozon vowurol wruwul hual.")), { frames: [ab("hual | degree wruwul", "hual", "wruwul")], hedged: [], unread: [] });
  });
});

describe("reader: a degree word or a special number before a restrictor", () => {
  /** Each occasion frame of the text's one reading, as its key, its word, its details and its occasions; and its unread. */
  function occasionFrames(text: string): { frames: string[]; unread: number } {
    const [reading, ...more] = readTurn(text, tables);
    assert.ok(reading && more.length === 0, `${text}: one reading`);
    const frames: string[] = [];
    type Words = { words: { raw: string }[] };
    const raw = (d: Words) => d.words.map((w) => w.raw).join(" ");
    const visit = (f: { key: string; family?: string; words: { raw: string }[]; details?: ({ kind: string; key: string } & Words)[]; occasions?: Words[] }) => {
      if (f.family !== "occasion") return;
      const occasions = f.occasions?.length ? [`occasions ${f.occasions.map(raw).join(" ")}`] : [];
      frames.push([f.key, raw(f), ...(f.details ?? []).map((d) => `${d.kind} ${d.key} ${raw(d)}`), ...occasions].join(" | "));
    };
    reading.frames.forEach(visit);
    const pred = reading.claim.predicate[0];
    if (pred?.kind === "thing") for (const d of pred.details) (d.frames ?? []).forEach(visit);
    return { frames, unread: reading.unread.length };
  }

  it("keeps it as a degree detail of an /h/ restrictor's occasion frame, its claim bare (very-and-slightly.md#grading-a-quality)", () => {
    assert.deepEqual(occasionFrames(ab("zazozon vowurol welazem hual.")), { frames: [ab("lexReading:restrictor | hual | degree slot:nextDescriber welazem", "hual", "welazem")], unread: 0 });
    assert.deepEqual(occasionFrames(ab("zazozon vowurol wruwul hual.")), { frames: [ab("lexReading:restrictor | hual | degree lexReading:number wruwul", "hual", "wruwul")], unread: 0 });
  });

  it("grades a /w/ restrictor, not the adjective after it; /w/ occasion words before it are its occasions", () => {
    assert.deepEqual(occasionFrames(ab("zazozon wamezem wal guzemel.")), { frames: [ab("lexReading:restrictor:nextDescriber | wal | degree slot:nextDescriber wamezem", "wal", "wamezem")], unread: 0 });
    // restrictors.md#on-the-following-adjective-w: the unbroken run of plain `/w/` words right before it, which a degree word ends.
    assert.deepEqual(occasionFrames(ab("zazozon werulal wal guzemel.")), { frames: [ab("lexReading:restrictor:nextDescriber | wal | occasions werulal", "wal", "werulal")], unread: 0 });
    // An aside in the run is no occasion, and ends none.
    assert.deepEqual(occasionFrames(ab("zazozon werulal w(zalazun vezuyol) wal guzemel.")).frames, [ab("lexReading:restrictor:nextDescriber | wal | occasions werulal", "wal", "werulal")]);
    // A quote is one too, as on `/h/`.
    assert.deepEqual(occasionFrames(ab("zalazun w[azozon] wal guzemel.")), { frames: [ab("lexReading:restrictor:nextDescriber | wal | occasions w[azozon]", "wal", "azozon")], unread: 0 });
    assert.deepEqual(occasionFrames(ab("zalazun w[azozon] werulal wal guzemel.")), { frames: [ab("lexReading:restrictor:nextDescriber | wal | occasions w[azozon] werulal", "wal", "azozon", "werulal")], unread: 0 });
    assert.deepEqual(occasionFrames(ab("zazozon werulal wanurul wal guzemel.")), { frames: [ab("lexReading:restrictor:nextDescriber | wal | occasions werulal wanurul", "wal", "werulal wanurul")], unread: 0 });
    assert.deepEqual(occasionFrames(ab("zazozon welazem werulal wal guzemel.")), { frames: [ab("lexReading:restrictor:nextDescriber | wal | occasions werulal", "wal", "werulal")], unread: 0 });
    assert.deepEqual(occasionFrames(ab("zazozon werulal welazem wal guzemel.")), { frames: [ab("lexReading:restrictor:nextDescriber | wal | degree slot:nextDescriber welazem", "wal", "welazem")], unread: 0 });
  });
});

describe("reader: a degree word before a /w/ feeling word", () => {
  it(ab("grades the feeling word, a slot:nextDescriber degree detail of its sake frame, not the stimulus goyom", "goyom"), () => {
    assert.deepEqual(stimulus(ab("zonal wamezem wawethumem goyom blalazun.")), [ab("lexReading:sake | wawethumem | degree slot:nextDescriber wamezem", "wawethumem", "wamezem")]);
    assert.deepEqual(stimulus(ab("zonal wawethumem goyom blalazun.")), [ab("lexReading:sake | wawethumem", "wawethumem")]);
  });

  it("before each of two feeling words, grades the one right after it", () => {
    assert.deepEqual(stimulus(ab("zonal wamezem wawethumem wohalal wudathumum goyom.")), [
      ab("lexReading:sake | wawethumem | degree slot:nextDescriber wamezem", "wawethumem", "wamezem"),
      ab("lexReading:sake | wudathumum | degree slot:nextDescriber wohalal", "wudathumum", "wohalal"),
    ]);
  });
});
