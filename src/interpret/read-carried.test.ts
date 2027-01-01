import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { readText } from "./read.js";
import type { Frame, Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);

/** Readings of a sentence written as morph gloss. */
function read(gloss: string): Reading[] {
  return readText(glossToAgeben(gloss, tables, index), tables);
}

const families = (reading: Reading): string[] => reading.frames.map((f) => f.family);
const frame = (reading: Reading, family: string): Frame => reading.frames.find((f) => f.family === family)!;

describe("reader: carried frames (evidentiality.md#carry-forward)", () => {
  /** Each sentence's carried links, as `kind:word->source` with the frame's family. */
  const carried = (readings: Reading[]): string[][] =>
    readings.map((r) =>
      r.links
        .filter((l) => l.kind === "carriedFrame")
        .map((l) => `${l.key}:${l.words[0]!.raw}->${l.to}:${l.frame?.family ?? "none"}`),
    );
  const ids = (readings: Reading[]): string[] => readings.map((r) => r.id);

  it("channel: later bare statements get a link to the reading that set it, never a copied frame", () => {
    const readings = read(ab("z-Alazun | th-REPORTED | v-departure . z-Alazun | v-run . z-Alazun | v-sing", "Alazun"));
    const [first] = ids(readings);
    const word = readings[0]!.frames.find((f) => f.family === "stance")!.words[0]!.raw;
    assert.deepEqual(carried(readings), [[], [`carry:channel:${word}->${first}:stance`], [`carry:channel:${word}->${first}:stance`]]);
    assert.deepEqual(families(readings[1]!), []);
    const link = readings[2]!.links.find((l) => l.kind === "carriedFrame")!;
    assert.equal(link.frame, frame(readings[0]!, "stance"));
    assert.equal(link.anchor, "evidentiality.md#carry-forward");
  });

  it("channel: a question neither takes nor ends it; a statement after an answer word takes it", () => {
    const readings = read(ab("z-Alazun | th-REPORTED | v-departure . y-question | z-Alazun | v-run . y-yes | z-Alazun | v-sing", "Alazun"));
    assert.deepEqual(carried(readings).map((c) => c.length), [0, 0, 1]);
  });

  it("a bare body after a question is a statement and takes the frame (sentence-linkers.md#past-a-period)", () => {
    const bare = read(ab("y-question | z-Alazun | v-run . z-Alazun | v-sing", "Alazun"));
    assert.deepEqual(bare.map(families), [["force"], []]);
    const framed = read(ab("z-Alazun | th-REPORTED | v-departure . y-question | z-Alazun | v-run . z-Alazun | v-sing", "Alazun"));
    assert.deepEqual(carried(framed).map((c) => c.length), [0, 0, 1]);
    assert.deepEqual(framed[2]!.frames, []);
  });

  it("a sentence linker after a question keeps the question; a bare body after a command is a statement", () => {
    const linked = read(ab("y-question | z-Alazun | v-run . x-therefore | z-Alazun | v-sing", "Alazun"));
    assert.deepEqual(linked.map(families), [["force"], ["force"]]);
    assert.equal(frame(linked[1]!, "force").words[0]!.raw, frame(linked[0]!, "force").words[0]!.raw);
    const command = read(ab("y-command | z-Alazun | v-run . z-Alazun | v-sing", "Alazun"));
    assert.deepEqual(command.map(families), [["force"], []]);
  });

  it("channel: a topic word or a linker keeps it", () => {
    const readings = read(ab("z-Azozon | th-REPORTED | v-walk . x-Alazun | z-TOPIC | v-sit", "Azozon", "Alazun"));
    assert.deepEqual(carried(readings).map((c) => c.length), [0, 1]);
  });

  it("channel: a new channel replaces it", () => {
    const readings = read(ab("z-Alazun | th-REPORTED | v-departure . z-Azozon | th-MEMORY | v-walk . z-Azozon | v-sit", "Alazun", "Azozon"));
    assert.deepEqual(carried(readings).map((c) => c.length), [0, 0, 1]);
    assert.equal(readings[2]!.links.find((l) => l.kind === "carriedFrame")!.to, readings[1]!.id);
  });

  it("channel: a written statement word, *by the way*, and a goodbye end it", () => {
    for (const end of [ab("y-statement | z-Alazun | v-sleep", "Alazun"), ab("x-by-the-way | z-Alazun | v-sleep", "Alazun"), ab("Alazun . z-Alazun | v-sleep", "Alazun")]) {
      const readings = read(ab(`Alazun . z-Alazun | th-REPORTED | v-departure . ${end}`, "Alazun"));
      assert.deepEqual(carried(readings).flat(), [], end);
    }
    // A rhetorical question is a statement first, so it ends the frame too.
    const rhetorical = read(ab("z-Alazun | th-REPORTED | v-departure . y-statement | y-question | z-wh | v-care . z-Alazun | v-sleep", "Alazun"));
    assert.deepEqual(carried(rhetorical).flat(), []);
  });

  it("dated channel: the offset carries with the channel; a new offset sets a new time", () => {
    const readings = read(ab("z-Azozon | [th-MEMORY | [bl-day | g-minus-one]] | v-walk . z-Azozon | v-sit", "Azozon"));
    const link = readings[1]!.links.find((l) => l.kind === "carriedFrame")!;
    assert.deepEqual([link.words.length, link.anchor], [3, "dated-channel.md#counting-from-now"]);
    const again = read(ab("z-Azozon | [th-MEMORY | [bl-day | g-minus-one]] | v-walk . z-Azozon | [th-MEMORY | [bl-hour | g-minus-three]] | v-sit . z-Azozon | v-sing", "Azozon"));
    assert.equal(again[2]!.links.find((l) => l.kind === "carriedFrame")!.to, again[1]!.id);
  });

  it("holder: the holder and the channel it sits on carry together; a new frame ends them", () => {
    const readings = read(ab("z-Alazun | th-CLUES-Azozon | v-departure . z-Alazun | v-sleep", "Alazun", "Azozon"));
    assert.deepEqual(readings[1]!.links.filter((l) => l.kind === "carriedFrame").map((l) => [l.key, l.frame?.family]), [["carry:holder", "holder"], ["carry:channel", "stance"]]);
    const ended = read(ab("z-Alazun | th-CLUES-Azozon | v-departure . z-Azozon | th-NOTIONAL | v-walk . z-Azozon | v-sit", "Alazun", "Azozon"));
    assert.deepEqual(carried(ended)[2]!.map((c) => c.split(":")[1]), ["notional"]);
  });

  it("notional: a made-up story carries; a channel of its own ends the supposition", () => {
    const story = read(ab("z-Azozon | th-NOTIONAL | v-walk . z-Azozon | v-sit . z-Azozon | v-sing", "Azozon"));
    assert.deepEqual(carried(story).map((c) => c.length), [0, 1, 1]);
    assert.equal(story[2]!.links.find((l) => l.kind === "carriedFrame")!.frame?.family, "notional");
    const supposed = read(
      ab("z-Azozon | th-NOTIONAL-suppose | g-role-agent-teach . x-it-follows | z-Azozon | v-teach . z-Azozon | v-teach | th-DEDUCED | [th-if | bl-that-clause] | z-Azozon | g-role-agent-teach", "Azozon"),
    );
    assert.deepEqual(carried(supposed).map((c) => c.length), [0, 1, 0]);
  });

  // Decided 2026-11-18 (13a): a holder on MAY carries; the MAY stays on its own sentence (holder.md#naming-a-holder).
  it("holder on MAY: the holder carries, the MAY does not", () => {
    const readings = read(ab("z-Alazun | th-MAY-Azozon | v-departure . z-Alazun | v-sleep", "Alazun", "Azozon"));
    assert.deepEqual(carried(readings)[1]!.map((c) => c.split(":")[1]), ["holder"]);
  });

  // Decided 2026-11-18 (14a): only a channel on the main clause starts or ends a frame (evidentiality.md#carry-forward).
  it("a channel in a dependent or on one member of a clause join neither starts nor ends a frame", () => {
    for (const middle of [
      ab("[z-Azozon | th-MEMORY | v-walk | x-and.open | z-Alazun | v-run]", "Azozon", "Alazun"),
      ab("[z-Azozon | v-walk | x-and.open | z-Alazun | th-MEMORY | v-run]", "Azozon", "Alazun"),
      ab("z-Azozon | v-scream | [th-because | bl-that-clause] | z-Alazun | th-MEMORY | v-punch", "Azozon", "Alazun"),
    ]) {
      const readings = read(ab(`z-Alazun | th-REPORTED | v-departure . ${middle} . z-Alazun | v-sit`, "Alazun"));
      assert.deepEqual(carried(readings).map((c) => c.map((s) => s.split("->")[1])), [[], [`${readings[0]!.id}:stance`], [`${readings[0]!.id}:stance`]], middle);
    }
  });

  // Decided 2026-11-18 (16a): grounds you state are your claims on the same footing (evidentiality.md#carry-forward).
  // The grounds after `blarl` is the body's nested dependent: the body takes the frame, and the dependent is inside it.
  it(ab("the grounds after `blarl` sit inside a body that takes the frame"), () => {
    const readings = read(ab("z-Alazun | th-REPORTED | v-departure . z-Azozon | v-scream | [th-because | bl-that-clause] | z-Alazun | v-punch", "Alazun", "Azozon"));
    assert.deepEqual(carried(readings).map((c) => c.length), [0, 1]);
    assert.equal(readings[1]!.links.find((l) => l.kind === "standIn")!.to, `${readings[1]!.id}/d`);
  });

  // Decided 2026-11-18 (15): a carried frame covers what you claim, never your own stance (evidentiality.md#carry-forward).
  it("a sentence that only wants, plans or decides neither takes nor ends the frame", () => {
    for (const stance of ["th-WANT-these-days", "th-plan-itinerary", "th-DECISION"]) {
      const readings = read(ab(`z-Alazun | th-REPORTED | v-departure . z-Alazun | ${stance} | v-sing . z-Alazun | v-run`, "Alazun"));
      assert.deepEqual(carried(readings).map((c) => c.map((s) => s.split("->")[1])), [[], [], [`${readings[0]!.id}:stance`]], stance);
    }
  });

  it("an attitude or a feeling word leaves the claim under the frame and sits over it", () => {
    for (const [stance, family] of [["th-hostility", "attitude"], ["th-relatedness-met-for-a-while-STAYING-LINGERING", "sake"]] as const) {
      const readings = read(ab(`z-Alazun | th-REPORTED | v-departure . z-Alazun | ${stance} | v-run`, "Alazun"));
      const link = readings[1]!.links.find((l) => l.kind === "carriedFrame")!;
      assert.equal(link.to, readings[0]!.id, stance);
      assert.deepEqual(link.coveredBy, [frame(readings[1]!, family)], stance);
    }
    const plainSake = read(ab("z-Alazun | th-REPORTED | v-departure . z-Azozon | v-walk | th-physical-met-for-a-while", "Alazun", "Azozon"));
    assert.equal(plainSake[1]!.links.find((l) => l.kind === "carriedFrame")!.coveredBy, undefined);
  });

  // Decided 2026-12-20 (rulings-knowing-channels, 3): a carried NOTIONAL covers a later feeling word, which is part of
  // the imagined scene, while an attitude stays over it (notional.md#follow-up-endings-notional).
  it("a carried NOTIONAL covers a feeling word, and an attitude still sits over it", () => {
    const feeling = read(ab("z-Alazun | th-NOTIONAL | v-departure . z-Azozon | v-walk | th-relatedness-unmet-modifiable-STAYING-LINGERING", "Alazun", "Azozon"));
    const link = feeling[1]!.links.find((l) => l.kind === "carriedFrame")!;
    assert.equal(link.key, "carry:notional");
    assert.equal(link.coveredBy, undefined);
    const attitude = read(ab("z-Alazun | th-NOTIONAL | v-departure . z-Alazun | th-hostility | v-run", "Alazun"));
    assert.deepEqual(attitude[1]!.links.find((l) => l.kind === "carriedFrame")!.coveredBy, [frame(attitude[1]!, "attitude")]);
  });

  it("polarity, speech manner and a new channel are unchanged", () => {
    for (const body of [ab("z-Alazun | [v-run | v-not]", "Alazun"), ab("th-clarity | z-Alazun | v-run", "Alazun")]) {
      const readings = read(ab(`z-Alazun | th-REPORTED | v-departure . ${body}`, "Alazun"));
      assert.deepEqual(carried(readings).map((c) => c.length), [0, 1], body);
    }
    const replaced = read(ab("z-Alazun | th-REPORTED | v-departure . z-Azozon | th-hostility | th-MEMORY | v-walk . z-Azozon | v-sit", "Alazun", "Azozon"));
    assert.deepEqual(carried(replaced).map((c) => c.length), [0, 0, 1]);
    assert.equal(replaced[2]!.links.find((l) => l.kind === "carriedFrame")!.to, replaced[1]!.id);
  });

  it("evidentiality.md: *I know who* after a written statement word takes no frame", () => {
    const readings = read(ab("z-Alazun | [th-REPORTED | [bl-person | bl-something]] | v-departure . y-statement | z-speaker | v-knowledge | d-whether-clause | z-wh", "Alazun"));
    assert.deepEqual(carried(readings).flat(), []);
  });
});
