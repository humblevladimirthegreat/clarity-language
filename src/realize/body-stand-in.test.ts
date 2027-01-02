/** The stand-in words (body-stand-in.ts): the word on `/b/` or a role, its clause after the body, point-backs, and the checks on them. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { standInWords } from "./body-stand-in.js";
import { Unrealized } from "./gaps.js";
import type { MeaningReading, MeaningTerm } from "./meaning.js";
import { defaultFormInventory } from "../forms/inventory.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { HOSTED } from "../forms/leaf-front.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const inner = { id: "r1/d" } as unknown as MeaningReading;
const view = { id: "r1", links: [{ kind: "standIn", key: "standIn:1", to: "r1/d", values: { gloss: "that" } }] } as unknown as MeaningReading;
const clause = { kind: "clause", reading: inner } as unknown as MeaningTerm;
/** The tables the stand-in words read: only the inventory, for the point-back ending. */
const tables = { inventory: defaultFormInventory() } as ClassifyTables;

describe("standInWords", () => {
  it("writes the stand-in word on /b/ and keeps its clause for after the body", () => {
    const words = standInWords(view, () => "clause", tables);
    assert.equal(words.phrase(clause, ROLE.extraNoun), "b-that");
    assert.deepEqual(words.trailing, ["clause"]);
    words.check(["z-dog", "b-that"]);
    assert.throws(() => words.check(["b-that", "z-dog"]), Unrealized);
  });

  it("writes a role's clause as its stand-in word right before the clause, after the body", () => {
    const words = standInWords(view, () => "clause", tables);
    assert.equal(words.role(clause, ROLE.object), true);
    assert.deepEqual(words.trailing, ["d-that", "clause"]);
    words.check(["z-dog", "v-tell"]);
    assert.equal(words.role({ kind: "thing" } as unknown as MeaningTerm, ROLE.object), false);
  });

  it("writes a stand-in for the next sentence last, with no clause, and leaves its link to the period", () => {
    const values = { series: "and", ending: "standInLocked" };
    const rest = { id: "r1", links: [{ kind: "standIn", key: "standIn:1", to: "r2", values: { ...values, gloss: "that-clause" } }] } as unknown as MeaningReading;
    const words = standInWords(rest, () => "clause", loadDefaultTables());
    assert.equal(words.role({ kind: "pronoun", values } as unknown as MeaningTerm, ROLE.object), true);
    assert.deepEqual(words.trailing, ["d-that-clause"]);
    assert.doesNotThrow(() => words.skipUnwritten());
  });

  it("accepts a landmark's stand-in word on bl-", () => {
    const words = standInWords(view, () => "clause", tables);
    words.phrase(clause, ROLE.extraNoun);
    words.check(["v-walk", "[h-while.only | bl-that]"]);
  });

  it(ab("writes a point-back on -rth by its link's word", "-rth"), () => {
    const back = { links: [{ kind: "standInBack", key: "back:1", to: "r1", values: { series: "a", ending: "standInBack", gloss: "that-same-claim" } }] } as unknown as MeaningReading;
    const words = standInWords(back, () => "clause", tables);
    const pronoun = (series: string) => ({ kind: "pronoun", values: { series, ending: "standInBack" } }) as unknown as MeaningTerm;
    assert.equal(words.phrase(pronoun("a"), ROLE.object), "d-that-same-claim");
    assert.equal(words.phrase(pronoun("a"), HOSTED), "bl-that-same-claim");
    assert.equal(words.phrase(pronoun("o"), ROLE.object), undefined);
  });

  it("leaves other phrases to the caller", () => {
    const words = standInWords(view, () => "clause", tables);
    assert.equal(words.phrase(clause, ROLE.subject), undefined);
    assert.equal(words.phrase({ kind: "thing" } as unknown as MeaningTerm, ROLE.extraNoun), undefined);
    assert.throws(() => words.skipUnwritten(), Unrealized);
  });
});

describe("a hook that opens a stand-in's sentence (discourse-hooks.md#discourse-placements)", () => {
  const defaults = loadDefaultTables();
  it("is written right after the stand-in", () => {
    const texts = [
      ab("zalazun varn ul vehohel."),
      ab("zalazun varn er zahelan vehohel."),
      ab("zalazun varn ul dodozel vehohel."),
      ab("zalazun varn al ul zahelan vehohel."),
      ab("zalazun varn al vehohel xam zahelan vowurol."),
      ab("zalazun vayebel darl ul vehohel."),
      ab("gamahum zarl ul zahelan vehohel."),
      ab("zalazun vehohel thahum blarl al zazozon vowurol."),
      ab("zazozon vowurol xam zahelan varn el zalazun vezuvel."),
    ];
    for (const text of texts) {
      const out = project(readTurn(text, defaults), defaults).map((view) => realize(view, defaults));
      assert.deepEqual(out.map((one) => ("ageben" in one ? one.ageben : one.gap.detail)), [text], text);
    }
  });
});

describe("a speech-act verb after an in-clause hook (stand-in-roles.md#speech-act-verbs)", () => {
  const defaults = loadDefaultTables();
  const realized = (text: string): string[] =>
    project(readTurn(text, defaults), defaults).map((view) => {
      const out = realize(view, defaults);
      return "ageben" in out ? out.ageben : out.gap.detail;
    });
  it("writes the verb after its hook and the verb's sentence after the body", () => {
    const texts = [
      ab("zalazun vehohel ul varn zazozon vowurol."),
      ab("zalazun vehohel om vuorn zazozon vowurol."),
      // The person told, and an adverb, before the first verb.
      ab("zalazun bahelan vehohel ul varn zazozon vowurol."),
      ab("zalazun hogugem vehohel ul varn zazozon vowurol."),
      // The hook on -n names the two verbs, and the sentence follows the name.
      ab("zalazun vehohel un varn zazozon vowurol."),
      // With no sentence.
      ab("zalazun vehohel ul varn."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});
