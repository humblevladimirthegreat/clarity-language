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
      ["yel doxar bluwen vuzuvem.", "force", "question"],
      ["zazozon vowurol thul thevumazozon.", "polarity", "no judgment"],
      ["zual gogozel vezuvel hwuvom.", "say", "require"],
      ["zalazun thebam vudurul.", "stance", "reported"],
      ["zalazun thebar th+99 vudurul.", "stance", "likelihood", "lexReading:number:stance"],
      ["zazozon vowurol thuel.", "stance", "anything goes", "joinSeries:anythingBut:standalone"],
      ["zalazun theyomazozon vudurul.", "holder", "holder"],
      ["zazozon guzemel thahum blarl zalazun vowurol.", "hinge", "because"],
      ["zuwen thenam bl_#22,7 thagom vudurul.", "intention", "plan"],
      ["zazozon vozuyexal.", "ability", "able"],
      ["zazozon havem vowurol.", "phase", "already"],
      ["zalazun haram vudurul.", "residue", "residue"],
      ["zazozon dahobal weyum gerulol vayebel.", "notional", "notional"],
      ["zalazun themem vudurul.", "mirative", "mirative"],
      ["zazozon vowurol uom thalom.", "contrary", "contrary to"],
      ["zazozon hual vozuyel helam henam bl_#22,7.", "occasion", "restrictor"],
      ["thudathumum.", "sake", "unmet"],
      ["yruwul. zazozon hruwul vehohel.", "attitude", "interjection"],
      ["zalazun thebam blahelan zol guzemel.", "bar", "bar"],
      ["zahelan d[omobul#] varuyol.", "quote", "cite"],
      ["zazozon henam bl_#22,7 vehohel al blohahal.", "binder", "new member"],
      ["yalazun azozon.", "call", "vocative"],
    ];
    assert.deepEqual(
      cases.map(([text, family, , key]) => `${family}: ${labelOf(text, family, key)}`),
      cases.map(([, family, label]) => `${family}: ${label}`),
    );
  });

  it("a standalone stance join reads as its page names it, by vowel and ending", () => {
    // verb-and-stance-joins.md#standalone-stance-joins; a two-vowel join on -r is a question only, so it has no frame here.
    const cases: [word: string, label: string][] = [
      ["thal", "at face value"],
      ["tham", "i don't think there's more to it"],
      ["thar", "for reasons i'm not stating"],
      ["thol", "impartially"],
      ["thom", "i don't lean either way"],
      ["thor", "for one main reason, not named"],
      ["thul", "no judgment"],
      ["thum", "not weighing in"],
      ["thur", "not for the reason you'd think"],
      ["thaol", "in no particular order"],
      ["thaom", "not sure where to start"],
      ["thual", "all things considered"],
      ["thuam", "all known things considered"],
      ["thuol", "no reason to object"],
      ["thuom", "no objection that i know of"],
      ["thel", "no single reason to pick"],
      ["them", "i'm not sure which reason it is"],
      ["ther", "for some reason or other"],
      ["thael", "take it however you like"],
      ["thaem", "any framing is fine, i think"],
      ["thoel", "equally balanced"],
      ["thoem", "equally balanced, i think"],
      ["thuel", "anything goes"],
      ["thuem", "anything goes, i think"],
    ];
    const joinLabel = (word: string): string => {
      const frame = frames(`zazozon vowurol ${word}.`).find((f) => f.key.endsWith(":standalone"));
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
