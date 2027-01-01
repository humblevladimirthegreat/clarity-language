import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { FRAME_KEYS } from "../parse/scope.js";
import { FAMILY_TERMS } from "./inspect-notes.js";
import { FAMILY_LABELS, frameLabel } from "./labels.js";
import { readingTree } from "./match.js";
import { readText } from "./read.js";
import type { Frame, FrameFamily } from "./types.js";
import { ab } from "../ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** Every frame of the text's readings, wherever it sits (on a term, a detail, inside another frame), in walk order. */
function frames(text: string): Frame[] {
  const out: Frame[] = [];
  const seen = new Set<object>();
  const walk = (o: unknown): void => {
    if (!o || typeof o !== "object" || seen.has(o)) return;
    seen.add(o);
    if ("family" in o && "key" in o && "values" in o) out.push(o as Frame);
    // A word is not a frame holder; skip it, since it reaches the whole parse.
    for (const [k, v] of Object.entries(o)) if (k !== "words" && k !== "word") walk(v);
  };
  walk([...readingTree(readText(text, tables)).keys()]);
  return out;
}

/** The label of the first frame of `family` in the text. */
function labelOf(text: string, family: FrameFamily, key?: string): string {
  const frame = frames(text).find((f) => f.family === family && (!key || f.key === key));
  assert.ok(frame, `no ${family} frame in ${text}`);
  return frameLabel(frame, tables.inventory);
}

describe("frameLabel", () => {
  it("one frame of every family that reads from a sentence", () => {
    const cases: [string, FrameFamily, string, string?][] = [
      [ab("yel doxar bluwen vuzuvem."), "force", "question"],
      [ab("zazozon vowurol thul thevumazozon."), "polarity", "no judgment"],
      [ab("zual gogozel vezuvel hwuvom."), "say", "require"],
      [ab("zalazun thebam vudurul."), "stance", "reported"],
      [ab("zalazun thebar th+99 vudurul."), "stance", "likelihood", "lexReading:number:stance"],
      [ab("zazozon vowurol thuel."), "stance", "anything goes", "joinSeries:anythingBut:standalone"],
      [ab("zalazun theyomazozon vudurul."), "holder", "holder"],
      [ab("zazozon guzemel thahum blarl zalazun vowurol."), "hinge", "because"],
      [ab("zuwen thenam bl_#22,7 thagom vudurul.", "zuwen thenam", "thagom vudurul"), "intention", "plan"],
      [ab("zazozon vozuyexal."), "ability", "able"],
      [ab("zazozon havem vowurol."), "phase", "already"],
      [ab("zalazun haram vudurul."), "residue", "residue"],
      [ab("zazozon dahobal weyum gerulol vayebel."), "notional", "notional"],
      [ab("zalazun themem vudurul."), "mirative", "mirative"],
      [ab("zazozon vowurol uom thalom."), "contrary", "contrary to"],
      [ab("zazozon hual vozuyel helam henam bl_#22,7.", "zazozon hual vozuyel helam henam"), "occasion", "restrictor"],
      [ab("thudathumum."), "sake", "unmet"],
      [ab("yruwul. zazozon hruwul vehohel."), "attitude", "interjection"],
      [ab("zalazun thebam blahelan zol guzemel."), ab("bar"), ab("bar")],
      [ab("zahelan d[omobul#] varuyol."), "quote", "cite"],
      [ab("zazozon henam bl_#22,7 vehohel al blohahal.", "zazozon henam", "vehohel al blohahal"), "binder", "new member"],
      [ab("yalazun azozon."), "call", "vocative"],
    ];
    assert.deepEqual(
      cases.map(([text, family, , key]) => `${family}: ${labelOf(text, family, key)}`),
      cases.map(([, family, label]) => `${family}: ${label}`),
    );
  });

  it("a standalone stance join reads as its page names it, by vowel and ending", () => {
    // verb-and-stance-joins.md#standalone-stance-joins; a two-vowel join on -r is a question only, so it has no frame here.
    const cases: [word: string, label: string][] = [
      [ab("thal"), "at face value"],
      [ab("tham"), "i don't think there's more to it"],
      [ab("thar"), "for reasons i'm not stating"],
      [ab("thol"), "impartially"],
      [ab("thom"), "i don't lean either way"],
      [ab("thor"), "for one main reason, not named"],
      [ab("thul"), "no judgment"],
      [ab("thum"), "not weighing in"],
      [ab("thur"), "not for the reason you'd think"],
      [ab("thaol"), "in no particular order"],
      [ab("thaom"), "not sure where to start"],
      [ab("thual"), "all things considered"],
      [ab("thuam"), "all known things considered"],
      [ab("thuol"), "no reason to object"],
      [ab("thuom"), "no objection that i know of"],
      [ab("thel"), "no single reason to pick"],
      [ab("them"), "i'm not sure which reason it is"],
      [ab("ther"), "for some reason or other"],
      [ab("thael"), "take it however you like"],
      [ab("thaem"), "any framing is fine, i think"],
      [ab("thoel"), "equally balanced"],
      [ab("thoem"), "equally balanced, i think"],
      [ab("thuel"), "anything goes"],
      [ab("thuem"), "anything goes, i think"],
    ];
    const joinLabel = (word: string): string => {
      const frame = frames(ab(`zazozon vowurol ${word}.`)).find((f) => f.key.endsWith(":standalone"));
      assert.ok(frame, `no standalone join frame for ${word}`);
      return frameLabel(frame, tables.inventory);
    };
    assert.deepEqual(cases.map(([word]) => [word, joinLabel(word)]), cases);
  });

  it("a polarity or stance frame with no reading of its own keeps its family's name", () => {
    const frame = { construction: "x", anchor: "", words: [] };
    assert.deepEqual(
      [
        { ...frame, family: "polarity", key: "joinSeries:not", values: { series: "not", ending: "concrete" } },
        { ...frame, family: "stance", key: "joinSeries:inOrder:standalone", values: { series: "inOrder", ending: "resume" } },
      ].map((f) => frameLabel(f as Frame, tables.inventory)),
      ["not", "stance"],
    );
  });

  it("a frame with no finer name takes its family's", () => {
    const frame: Frame = { family: "unknown", construction: "x", key: "x", anchor: "", words: [], values: {} };
    assert.deepEqual(
      [frame, { ...frame, family: "hinge", values: { gloss: "only-if" } }, { ...frame, family: "binder", values: { series: "and", ending: "abstract" } }].map((f) => frameLabel(f as Frame, tables.inventory)),
      ["frame", "only if", "open list"],
    );
  });

  it("every FrameFamily has a label, and each family with a learner term uses it", () => {
    const families = new Set<FrameFamily>([...Object.values(FRAME_KEYS).map((row) => row.family), ...(Object.keys(FAMILY_TERMS) as FrameFamily[]), "unknown"]);
    for (const family of families) assert.ok(FAMILY_LABELS[family], `${family} has no label`);
    assert.deepEqual(Object.keys(FAMILY_LABELS).sort(), [...families].sort());
  });
});
