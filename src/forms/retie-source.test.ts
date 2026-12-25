/** Tests for src/forms/retie-source.ts: what a trade of two endings moves in a source file, a JSON file and a text file, one case of each kind. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "./map.js";
import { quotesOf } from "./moved-text.js";
import { formsRetieContext } from "./retie.js";
import { respellSourceForms, respellTextForms } from "./retie-source.js";

// `concrete` and `named` of the word endings trade places: `l` ↔ `n`.
const MAP: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [
    {
      set: "parser.WORD_ENDING_CONSTRUCTIONS",
      madeOf: { kind: "slot", slot: "ending" },
      moved: [
        { job: "concrete", from: "l", to: "n" },
        { job: "named", from: "n", to: "l" },
      ],
      added: [],
      removed: [],
    },
  ],
};
const ENGLISH = ["the", "on", "an", "al", "hal", "dal", "then", "warn", "eval", "barrel", "global", "never", "call", "ending", "takes"];
const ctx = formsRetieContext(MAP, new Set(ENGLISH));
const NAMES = new Map([["Azozon", "Azozol"]]);

/** Each line of a source file before the retie to the line after it. */
const moves = (file: string, pairs: readonly (readonly [string, string])[], names = NAMES, quotes?: Parameters<typeof respellSourceForms>[4]): void => {
  const result = respellSourceForms(pairs.map(([before]) => before).join("\n"), file, ctx, names, quotes);
  assert.deepEqual(result.text.split("\n"), pairs.map(([, after]) => after));
};

describe("respellSourceForms by the kind of literal", () => {
  it("reads a sentence whose words the old grammar reads as Ageben, though some are English words too", () => {
    moves("src/x.ts", [
      ['const a = "zazozon dodozel dal vayebel.";', 'const a = "zazozol dodozen dan vayeben.";'],
      ['const b = "the first call, then the last on hold";', 'const b = "the first call, then the last on hold";'],
    ]);
  });

  it("reads a lone word that is no English word in any file, and one spelled as English by the Ageben around it", () => {
    const lone = 'const forms = ["yel", "azozon"];';
    const moved = 'const forms = ["yen", "azozol"];';
    moves("src/x.ts", [[lone, moved], ['const tone = "hal";', 'const tone = "hal";']]);
    moves("src/x.test.ts", [
      [lone, moved],
      ['assert.equal(word, "hal");', 'assert.equal(word, "han");'],
      ['assert.equal(text, "on");', 'assert.equal(text, "on");'],
      ['assert.deepEqual(hooks("zazozon vowurol."), ["on"]);', 'assert.deepEqual(hooks("zazozol vowuron."), ["ol"]);'],
      ['log("warn", "zazozon vowurol.");', 'log("warn", "zazozol vowuron.");'],
    ]);
  });

  it("leaves a job spelled as a hook is, an HTML tag and a setting", () => {
    moves("src/grammar/x.ts", [['const row = { jobs: ["on", "in"], accept: ["zazozon vowurol."] };', 'const row = { jobs: ["on", "in"], accept: ["zazozol vowuron."] };']]);
    moves("scripts/x.ts", [
      ['const list = el("ul");', 'const list = el("ul");'],
      ["const text = `\\`${a}\\` on \\`${b}\\``;", "const text = `\\`${a}\\` on \\`${b}\\``;"],
    ]);
  });

  it("moves a name in a gloss, and the Ageben words a text of another kind quotes", () => {
    moves("src/x.test.ts", [
      ['const gloss = "z-Azozon | v-walk";', 'const gloss = "z-Azozol | v-walk";'],
      ['const row = "Asserted | azozon | zwuzel→zazozon";', 'const row = "Asserted | azozol | zwuzen→zazozol";'],
      ['const at = "page.md#before-barl";', 'const at = "page.md#before-barl";'],
    ]);
  });

  it("moves a row's quote with its page", () => {
    const quotes = quotesOf([{ before: "Closed **`-l`{data-form=x.y}** says that\n*Azozon* is listed.", after: "Closed **`-n`{data-form=x.y}** says that\n*Azozol* is listed." }]);
    const cite = (quote: string) => `const cite = { anchor: "page.md#list", quote: "${quote}" };`;
    moves("src/grammar/x.ts", [[cite("Closed `-l` says that *Azozon* is"), cite("Closed `-n` says that *Azozol* is")]], new Map(), {
      page: (page, quote) => (page === "page.md" ? quotes(quote) : undefined),
      message: () => undefined,
    });
  });

  it("moves the bare endings of a row's message, and a test's pattern on that message", () => {
    const row = 'const row = { message: "takes -l / -m / -r, never the call ending -n (`yel`)" };';
    const { text, messages } = respellSourceForms(row, "src/grammar/x.ts", ctx);
    assert.equal(text, 'const row = { message: "takes -n / -m / -r, never the call ending -l (`yen`)" };');
    const quotes = { page: () => undefined, message: quotesOf(messages) };
    moves("src/x.test.ts", [
      ["assert.throws(read, /never the call ending -n/);", "assert.throws(read, /never the call ending -l/);"],
      ['run("ls", "-l");', 'run("ls", "-l");'],
    ], NAMES, quotes);
  });

  it("moves a heading id with the heading that a literal of the file holds", () => {
    moves("src/x.test.ts", [
      ['const ids = pageIds("## Rather (`uel`)");', 'const ids = pageIds("## Rather (`uen`)");'],
      ['assert.deepEqual(ids, ["rather-uel"]);', 'assert.deepEqual(ids, ["rather-uen"]);'],
    ]);
  });

  it("moves a name in JSON, and leaves a key and a function's name", () => {
    moves("src/x.json", [['{ "application": "azozon", "functions": { "burn": { "tool": "eval" } } }', '{ "application": "azozol", "functions": { "burn": { "tool": "eval" } } }']]);
  });
});

describe("respellTextForms", () => {
  it("moves a pack's glosses by their names, and a TSV's Ageben cell by its words", () => {
    const { text } = respellTextForms("z-Azozon | v-walk\n= Azozon walks.\nAzozon walks.\tzazozon vowurol.\n", ctx, NAMES);
    assert.equal(text, "z-Azozol | v-walk\n= Azozol walks.\nAzozol walks.\tzazozol vowuron.\n");
  });
});
