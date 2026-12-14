import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import {
  englishCitationForms,
  concreteAbstractCollide,
  validatePublishedSenseSeparation,
} from "./lexicon-published-lint.js";
import { parsePublishedCsv } from "./lexicon-search.js";
import { glossCollisions } from "./parse/gloss-inverse.js";
import { loadDefaultTables } from "./parse/default-tables.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const publishedPath = join(rootDir, "data", "lexicon-published.csv");

describe("englishCitationForms", () => {
  it("includes inflectional alternates on the whole lemma", () => {
    const forms = englishCitationForms("stressed");
    assert.ok(forms.has("stressed"));
    assert.ok(forms.has("stress"));
  });

  it("does not expand hyphen segments into separate citation forms", () => {
    const forms = englishCitationForms("credit-card");
    assert.ok(forms.has("credit-card"));
    assert.equal(forms.has("credit"), false);
    assert.equal(forms.has("card"), false);
  });
});

describe("concreteAbstractCollide", () => {
  it("allows distinct literal and metaphor", () => {
    assert.equal(concreteAbstractCollide("glasses", "clarity"), null);
    assert.equal(concreteAbstractCollide("quiet", "volume"), null);
    assert.equal(concreteAbstractCollide("playground", "play"), null);
  });

  it("flags exact and related collisions", () => {
    assert.deepEqual(concreteAbstractCollide("passion", "passion"), { kind: "exact" });
    assert.deepEqual(concreteAbstractCollide("stressed", "stress"), { kind: "related" });
    assert.equal(concreteAbstractCollide("credit-card", "credit"), null);
    assert.equal(concreteAbstractCollide("south-africa", "south-african"), null);
  });

  it("ignores empty abstract", () => {
    assert.equal(
      validatePublishedSenseSeparation([
        {
          emoji: "x",
          concrete: "passion",
          root: "atest",
          abstract: "",
          mnemonic: "",
          englishByPos: "",
          posEnglish: { concrete: {}, abstract: {} },
        },
      ]).length,
      0,
    );
  });
});

describe("lexicon-published.csv sense separation", () => {
  it("has no literal/metaphor citation collisions", () => {
    const rows = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
    const errors = validatePublishedSenseSeparation(rows);
    assert.equal(errors.length, 0, errors.map((e) => `row ${e.row} ${e.literal}/${e.abstract}`).join("; "));
  });
});

describe("glossCollisions", () => {
  it("gives every published root + ending its own morph gloss label", () => {
    assert.deepEqual(glossCollisions(loadDefaultTables()), []);
  });

  it("flags a root sense that is also a built word's front label (numeric-derivation.md)", () => {
    const tables = loadDefaultTables();
    // Only the two roots given a clashing sense, after the first root (the stem built words are glossed on): the whole
    // lexicon is the test above, and checking it again is most of this test's time.
    const [stem] = tables.published.keys();
    const published = new Map([stem!, "enuro", "ohohu"].map((root) => [root, tables.published.get(root)!]));
    published.set("enuro", { ...published.get("enuro")!, concrete: "infinity" });
    published.set("ohohu", { ...published.get("ohohu")!, abstract: "by" });
    const clashes = glossCollisions({ ...tables, published, compounds: new Map() }).map((c) => c.gloss);
    assert.ok(clashes.includes("infinity"), clashes.join(", "));
    assert.ok(clashes.includes("by"), clashes.join(", "));
  });
});
