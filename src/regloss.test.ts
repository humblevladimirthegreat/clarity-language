import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "./parse/classify.js";
import { loadDefaultTables } from "./parse/default-tables.js";
import { morphPairsMatching, reglossMarkdown } from "./regloss.js";
import { ab } from "./ageben-marks.js";

const tables = loadDefaultTables();
const page = (ageben: string, morph: string) => `> \`${ageben}\`\n>\n> ${morph}\n`;

describe("reglossMarkdown", () => {
  it("rewrites a pair whose morph line differs from the parser's", () => {
    const result = reglossMarkdown(page(ab("zazozon vohel."), ab("z-Azozon | v-shut", "Azozon")), tables);
    assert.deepEqual(result.edits, [{ line: 0, from: ab("z-Azozon | v-shut", "Azozon"), to: ab("z-Azozon | v-open", "Azozon") }]);
    assert.deepEqual(result.rejected, []);
  });

  it("lists a pair the parser rejects instead of dropping it unseen", () => {
    const markdown = page("qqqq.", "x | y");
    const result = reglossMarkdown(markdown, tables);
    assert.deepEqual(result.rejected, [{ line: 0, ageben: "qqqq." }]);
    assert.deepEqual(result.edits, []);
    assert.equal(result.text, markdown);
  });

  it("throws when the parse fails with anything but a rejection", () => {
    assert.throws(() => reglossMarkdown(page(ab("zazozon vohel."), ab("z-Azozon | v-open", "Azozon")), {} as ClassifyTables), TypeError);
  });
});

describe("morphPairsMatching", () => {
  it("counts a rejected pair as not matching and rethrows any other failure", () => {
    assert.deepEqual(morphPairsMatching(page(ab("zazozon vohel."), ab("z-Azozon | v-open", "Azozon")) + "\n" + page("qqqq.", "x | y"), tables), [true, false]);
    assert.throws(() => morphPairsMatching(page(ab("zazozon vohel."), ab("z-Azozon | v-open", "Azozon")), {} as ClassifyTables), TypeError);
  });
});
