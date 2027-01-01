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
import { parseEventSenses, parsePublishedCsv } from "./lexicon-search.js";
import { onEnding } from "./forms/word-endings.js";
import { ENDING } from "./grammar/jobs.generated.js";
import { glossCollisions } from "./parse/gloss-inverse.js";
import { loadDefaultTables } from "./parse/default-tables.js";
import { ab } from "./ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const publishedPath = join(rootDir, "data", "lexicon-published.csv");

describe("englishCitationForms", () => {
  it("includes inflectional alternates on the whole lemma, and never splits a hyphenated one", () => {
    assert.deepEqual(englishCitationForms("stressed"), new Set(["stressed", "stress"]));
    assert.deepEqual(englishCitationForms("credit-card"), new Set(["credit-card"]));
  });
});

describe("concreteAbstractCollide", () => {
  it("allows distinct literal and metaphor, and flags exact and related collisions", () => {
    const cases: [concrete: string, abstract: string, expected: ReturnType<typeof concreteAbstractCollide>][] = [
      ["glasses", "clarity", null],
      ["quiet", "volume", null],
      ["playground", "play", null],
      ["passion", "passion", { kind: "exact" }],
      ["stressed", "stress", { kind: "related" }],
      ["credit-card", "credit", null],
      ["south-africa", "south-african", null],
    ];
    assert.deepEqual(
      cases.map(([concrete, abstract]) => [concrete, abstract, concreteAbstractCollide(concrete, abstract)]),
      cases,
    );
  });

  it("ignores empty abstract", () => {
    assert.deepEqual(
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
      ]),
      [],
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

describe("lexicon-published.csv event senses", () => {
  const text = readFileSync(publishedPath, "utf8");
  const [header, first] = text.split("\n") as [string, string];

  it("says of every root which of its senses name an event", () => {
    const events = new Map(parsePublishedCsv(text).map((row) => [row.concrete, row.event]));
    assert.deepEqual(["walk", "fight", "sweat", "dog", "launch"].map((c) => events.get(c)), ["concrete", "both", "both", "none", undefined]);
    assert.ok([...events.values()].every((e) => e !== undefined));
  });

  it("fails on a root nobody has judged, and on an abstract event with no abstract sense", () => {
    assert.match(first, /,clarity,none,/);
    assert.throws(() => parsePublishedCsv(`${header}\n${first.replace(",clarity,none,", ",clarity,,")}\n`), /row 2: bad event ""/);
    assert.throws(() => parseEventSenses("both", { abstract: "", label: "row 2" }), /has no abstract sense/);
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
    assert.deepEqual(glossCollisions({ ...tables, published, compounds: new Map() }), [
      { gloss: "by", forms: [ab("glohohum"), onEnding(ab(`zaomx${stem}`), ENDING.concrete)] },
      // The closed hinge `uvahum` is *by* too (join-relations.md).
      { gloss: "g-by", forms: [ab("gohohum"), ab("guvahum")] },
      { gloss: "gl-by", forms: [ab("glohohum"), ab("gluvahum")] },
      { gloss: "h-by", forms: [ab("hohohum"), ab("huvahum")] },
      { gloss: "infinity", forms: [ab("glenurol"), onEnding(`zrawax${stem}`, ENDING.concrete)] },
    ]);
  });

  it("flags a root sense that glosses as a closed word does, on each front that has one", () => {
    const tables = loadDefaultTables();
    const [stem] = tables.published.keys();
    const published = new Map([stem!, "enuro"].map((root) => [root, tables.published.get(root)!]));
    published.set("enuro", { ...published.get("enuro")!, concrete: "command" });
    const found = glossCollisions({ ...tables, published, compounds: new Map() });
    assert.deepEqual(found.find((clash) => clash.gloss === "y-command"), { gloss: "y-command", forms: [ab("yenurol"), ab("yol")] });
    assert.deepEqual(found.map((clash) => clash.gloss), ["b", "d", "g", "h", "th", "v", "w", "y", "z"].map((front) => `${front}-command`));
  });
});
