import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { evidenceOf, type Evidence } from "./evidence.js";
import { framePath, readingTree } from "./match.js";
import { readText } from "./read.js";
import type { Term } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

const nameOf = (term: Term | undefined): string | undefined => (term?.kind === "thing" ? term.root : term?.kind);

/** The evidence on the path of the text's `index`-th reading, nested readings included, in text order. */
function evidence(text: string, index = 0): Evidence[] {
  const tree = readingTree(readText(text, tables));
  const reading = [...tree.keys()][index]!;
  return evidenceOf(framePath(reading, tree));
}

/** One evidence entry in short: channel, strength, source, numbers, whose, holder, seam and carried marks. */
function brief(e: Evidence): string {
  const parts = [e.channel ?? "-", e.strength ?? "-"];
  if (e.source) parts.push(`source=${nameOf(e.source)}`);
  if (e.hand) parts.push(`hand=${e.hand}`);
  if (e.sourceNumber) parts.push(`sourceNumber=${e.sourceNumber}`);
  if (e.likelihood) parts.push(`likelihood=${e.likelihood}`);
  parts.push(e.whose);
  if (e.holder) parts.push(`holder=${nameOf(e.holder)}`);
  if (e.seam) parts.push("seam");
  if (e.carried) parts.push("carried");
  return parts.join(" ");
}

const briefs = (text: string, index = 0): string[] => evidence(text, index).map(brief);

describe("evidenceOf", () => {
  it("evidentiality.md#evidentiality: the speaker's LIVE and MEMORY, with their strength", () => {
    assert.deepEqual(briefs("zazozon thugem vowurol."), ["LIVE m speaker"]);
    assert.deepEqual(briefs("zazozon thevum vowurol."), ["MEMORY m speaker"]);
  });

  it("evidentiality.md#source, #hand-depth: REPORTED with its source and a hand number", () => {
    assert.deepEqual(briefs("zalazun thebam blazozon throdol vudurul."), ["REPORTED m source=azozo hand=#2 speaker"]);
    const [e] = evidence("zalazun thebam blazozon throdol vudurul.");
    assert.equal(e!.numbers.length, 1);
    assert.equal(e!.frame?.member, "channel");
  });

  it("number-roles.md#number-as-stance-by-marker: a likelihood goes with the channel; a weak channel's strength is r", () => {
    assert.deepEqual(briefs("zalazun thebar th+99 vudurul."), ["REPORTED r likelihood=+99 speaker"]);
  });

  it("evidentiality.md#hand-depth: a stance number with no channel is an entry with no channel", () => {
    assert.deepEqual(briefs("zalazun throdol vudurul."), ["- - hand=#2 speaker"]);
    assert.deepEqual(briefs("zalazun vowurol th_3."), ["- - sourceNumber=_3 speaker"]);
  });

  it("evidentiality.md#carry-forward: a channel carried onto a later bare sentence, its source kept", () => {
    assert.deepEqual(briefs("zalazun thebam blazozon vudurul. zalazun veruvol.", 1), ["REPORTED m source=azozo speaker carried"]);
  });

  it("holder.md#what-the-holder-covers: the seam word is yours, another channel is the holder's", () => {
    assert.deepEqual(briefs("zalazun theyomazozon thugem vudurul."), ["CLUES m speaker holder=azozo seam", "LIVE m holder holder=azozo"]);
  });

  it("holder.md#what-the-holder-covers: a number under a holder goes with the holder's channel, not the seam word", () => {
    assert.deepEqual(briefs("zalazun theyomazozon thebam throdol vudurul."), [
      "CLUES m speaker holder=azozo seam",
      "REPORTED m hand=#2 holder holder=azozo",
    ]);
  });

  it("holder.md#what-the-holder-covers: the holder covers a dependent sentence inside the clause", () => {
    const all = briefs("zalazun theyomazozon vudurul thahum blarl zazozon thugem vowurol.", 1);
    assert.deepEqual(all, ["CLUES m speaker holder=azozo seam", "LIVE m holder holder=azozo"]);
  });

  it("holder.md#what-the-holder-covers: the grounds after the seam word's own blarl stay yours", () => {
    const all = briefs("zalazun vabuvul theyomazozon blarl zahelan thugem vozumul.", 1);
    assert.deepEqual(all, ["CLUES m source=clause speaker holder=azozo seam", "LIVE m speaker"]);
  });

  it("no channel: no evidence; MAY is not a channel; a channel after uom is not evidence (contrary-to.md#contrary-to-stance)", () => {
    assert.deepEqual(briefs("zalazun vudurul."), []);
    assert.deepEqual(briefs("zalazun thomam vudurul."), []);
    assert.deepEqual(briefs("zazozon vowurol uom thebam."), []);
  });
});
