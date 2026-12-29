import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "./inventory.js";
import { codeNameLabels, nameLabel, nameLabelStem, respellNameLabels, spelledNameLabels } from "./name-labels.js";
import { spellingMoves } from "./spelling.js";
import { written } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";

const [CONCRETE, NAMED] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];
/** The tree's inventory with `concrete` and `named` of the ending set trading spellings. */
const traded = movedFormInventory(defaultFormInventory(), "parser.WORD_ENDING_CONSTRUCTIONS", spellingMoves([[CONCRETE, NAMED], [NAMED, CONCRETE]]), "concrete and named traded");

describe("name labels", () => {
  it("labels a name with the inventory's named ending", () => {
    assert.equal(nameLabel("azozo", defaultFormInventory()), `Azozo${NAMED}`);
    assert.equal(nameLabel("azozo", traded), `Azozo${CONCRETE}`);
  });

  it("reads a label piece's root back by the named spelling it was written with", () => {
    assert.equal(nameLabelStem("Azozon", "n"), "azozo");
    assert.equal(nameLabelStem("Azozol", "l"), "azozo");
    assert.equal(nameLabelStem("Azozol", "n"), undefined);
  });

  it("respells each name label of a morph line as a trade of concrete and named writes it", () => {
    assert.equal(respellNameLabels("> z-Azozon | v-walk", "n", "l"), "> z-Azozol | v-walk");
    assert.equal(
      respellNameLabels("d-NAME.CITE.about[Onuren | Alazun] | z-←Azozon.instance | y-Azozon-minutes | b-Azozo-x-Alazun", "n", "l"),
      "d-NAME.CITE.about[Onurel | Alazul] | z-←Azozol.instance | y-Azozol-minutes | b-Azozo-x-Alazul",
    );
  });

  it("respells a label on a dictionary compound's stem with the stem, also where the named ending stays", () => {
    const stems = new Map([["ohelebora", "ohenebora"]]);
    assert.equal(respellNameLabels("th-Oheleboran | b-Azozo-x-Oheleboran | z-Azozon", "n", "l", stems), "th-Oheneboral | b-Azozo-x-Oheneboral | z-Azozol");
    assert.equal(respellNameLabels("th-Oheleboran | z-Azozon", "n", "n", stems), "th-Oheneboran | z-Azozon");
  });

  it("writes a gloss's names as the code tables label them and back, under an in-process trade", () => {
    const [code, spelled] = [written("z-Azozon | d-←Onuren.instance"), `z-Azozo${CONCRETE} | d-←Onure${CONCRETE}.instance`];
    assert.equal(codeNameLabels(spelled, traded), code);
    assert.equal(spelledNameLabels(code, traded), spelled);
    assert.equal(spelledNameLabels(code, defaultFormInventory()), code);
  });

  it("leaves tags, English, a quoted payload and a word whose stem does not end in a vowel as written", () => {
    const line = 'z-TOPIC | d-NAME.OPAQUE["Eden"] | v-walk | g-Urn';
    assert.equal(respellNameLabels(line, "n", "l"), line);
    assert.equal(respellNameLabels("z-Azozon", "n", "n"), "z-Azozon");
  });
});
