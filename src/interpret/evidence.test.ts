import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { memberText } from "../forms/set-jobs.js";
import type { Ending } from "../parse/types.js";
import { evidenceOf, type Evidence } from "./evidence.js";
import { framePath, readingTree } from "./match.js";
import { readText } from "./read.js";
import type { Term } from "./types.js";
import { ab } from "../ageben-marks.js";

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
  const parts = [e.channel ?? "-", e.strength ? memberText("parser.WORD_ENDING_CONSTRUCTIONS", e.strength as Ending) : "-"];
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
  it("gives each text's evidence on the path, in text order", () => {
    const cases: [text: string, index: number, briefs: string[]][] = [
      // evidentiality.md#evidentiality: the speaker's LIVE and MEMORY, with their strength.
      [ab("zazozon thugem vowurol."), 0, ["LIVE m speaker"]],
      [ab("zazozon thevum vowurol."), 0, ["MEMORY m speaker"]],
      // evidentiality.md#source, #hand-depth: REPORTED with its source and a hand number.
      [ab("zalazun thebam blazozon throdol vudurul."), 0, ["REPORTED m source=azozo hand=#2 speaker"]],
      // dated-channel.md#counting-from-now: a dated offset (`blazurom grubal`, a day back) or a date label dates the event and is no source.
      [ab("zalazun thevum blazurom grubal bazozon varal."), 0, ["MEMORY m speaker"]],
      [ab("zazozon thevum bl_#22,7 vowurol.", "zazozon thevum", "vowurol"), 0, ["MEMORY m speaker"]],
      // number-roles.md#number-as-stance-by-marker: a likelihood goes with the channel; a weak channel's strength is r.
      [ab("zalazun thebar th+99 vudurul."), 0, ["REPORTED r likelihood=+99 speaker"]],
      // evidentiality.md#hand-depth: a stance number with no channel is an entry with no channel.
      [ab("zalazun throdol vudurul."), 0, ["- - hand=#2 speaker"]],
      [ab("zalazun vowurol th_3."), 0, ["- - sourceNumber=_3 speaker"]],
      // evidentiality.md#carry-forward: a channel carried onto a later bare sentence, its source kept.
      [ab("zalazun thebam blazozon vudurul. zalazun veruvol."), 1, ["REPORTED m source=azozo speaker carried"]],
      // holder.md#what-the-holder-covers: the seam word is yours, another channel is the holder's; a number under a
      // holder goes with the holder's channel, not the seam word; the holder covers a dependent sentence inside the
      // clause; the grounds after the seam word's own blarl stay yours.
      [ab("zalazun theyomazozon thugem vudurul."), 0, ["CLUES m speaker holder=azozo seam", "LIVE m holder holder=azozo"]],
      [ab("zalazun theyomazozon thebam throdol vudurul."), 0, ["CLUES m speaker holder=azozo seam", "REPORTED m hand=#2 holder holder=azozo"]],
      [ab("zalazun theyomazozon vudurul thahum blarl zazozon thugem vowurol."), 1, ["CLUES m speaker holder=azozo seam", "LIVE m holder holder=azozo"]],
      [ab("zalazun vabuvul theyomazozon blarl zahelan thugem vozumul."), 1, ["CLUES m source=clause speaker holder=azozo seam", "LIVE m speaker"]],
      // No channel: no evidence; MAY is not a channel; a channel after uom is not evidence
      // (contrary-to.md#contrary-to-stance).
      [ab("zalazun vudurul."), 0, []],
      [ab("zalazun thomam vudurul."), 0, []],
      [ab("zazozon vowurol uom thebam."), 0, []],
    ];
    assert.deepEqual(
      cases.map(([text, index]) => [text, index, briefs(text, index)]),
      cases,
    );
  });

  it("evidentiality.md#hand-depth: REPORTED keeps its hand number and its channel frame", () => {
    const [e] = evidence(ab("zalazun thebam blazozon throdol vudurul."));
    assert.deepEqual([e!.numbers.length, e!.frame?.member], [1, "channel"]);
  });
});
