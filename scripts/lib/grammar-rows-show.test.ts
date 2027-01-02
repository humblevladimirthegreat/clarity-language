import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { GrammarFile } from "../../src/grammar/types.js";
import { ArgError, parseArgs } from "../grammar-rows.ts";
import { ShowNameError, showRows } from "./grammar-rows-show.ts";

const files: GrammarFile[] = [
  {
    file: "src/grammar/made-up.ts",
    constructions: [
      {
        id: "made.one", shape: "word", status: "allowed", message: "A message.", slots: [{ endings: [] }],
        cite: [{ anchor: "a.md#x", quote: "The first sentence." }, { anchor: "a.md#y", quote: "Another one." }],
        solve: { note: "a solver note" } as never,
        accept: ["plain", { text: "taught", teach: true }], reject: [], differ: [["left", "right"]],
      },
      { id: "made.two", shape: "word", status: "open", note: "no reading yet", accept: [], reject: ["w".repeat(300), "refused"] },
    ],
  },
];
const show = (...names: string[]) => showRows(names, files);

describe("grammar-rows --show", () => {
  it("prints a row named by id with every cite and witness, and no solver note", () => {
    assert.deepEqual(show("made.one"), [{
      id: "made.one",
      lines: [
        "made.one  made-up.ts  allowed", "  message: A message.", '  slots: [{"endings":[]}]',
        '  cite: a.md#x "The first sentence."', '  cite: a.md#y "Another one."',
        "  accept (2): plain | taught", "  differ (1): left / right",
      ],
    }]);
  });

  it("finds rows by a quote or a witness, with only the cites that match", () => {
    const [row, ...rest] = show("~first sent");
    assert.equal(rest.length, 0);
    assert.deepEqual(row!.lines.filter((l) => /cite/.test(l)), ['  cite: a.md#x "The first sentence."']);
    assert.deepEqual(show("~^refused$").map((r) => r.id), ["made.two"]);
    assert.deepEqual(show("~a\\.md"), [], "an anchor is not searched");
  });

  it("clips a long line and keeps the witness that matches in view", () => {
    const line = show("~^refused$")[0]!.lines.at(-1)!;
    assert.match(line, /^ {2}reject \(2\): refused \| w+… \(\+\d+ chars\)$/);
  });

  it("refuses an unknown id, a bad regex and no name", () => {
    assert.throws(() => show("made.three"), ShowNameError);
    assert.throws(() => show("~("), SyntaxError);
    assert.throws(() => parseArgs(["--show"]), ArgError);
    assert.deepEqual(parseArgs(["--show", "made.one", "~x"]), { show: ["made.one", "~x"] });
  });
});
