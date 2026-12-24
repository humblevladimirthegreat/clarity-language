import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { GrammarFile } from "../../../src/grammar/types.ts";
import { formRuns } from "./items.ts";
import { readingPath, siteTaughtItems, taughtItems, taughtLines, unmetParts, wordPattern } from "./taught.ts";

const page = (band: string, ...sections: string[]) => `---\nband: ${band}\n---\n# Page\n\n${sections.join("\n\n")}\n`;
const example = (ageben: string, english: string, note = "") => `> \`${ageben}\`\n>\n> "${english}"${note}`;
const row = (id: string, anchor: string, text: string, status = "allowed") => ({ id, status, cite: { anchor, quote: "x" }, accept: [{ text, teach: true }] });

const PATH = readingPath([
  { page: "one.md", markdown: page("beginner", `## First {#first}\n\n${example("zazozon vezuvel.", "Azozon sleeps.")}`, `## Second {#second}\n\n${example("zazozon vowurol.", "Azozon walks.")}\n\n${example("zazozon vowurox.", "no word")}`) },
  { page: "two.md", markdown: page("intermediate", `## Third {#third}\n\n${example("zazozon vowurol. zalazun vowuror.", "Azozon walks. Alazun does too.", " (a walk of her own)")}\n\nAlso \`bual vowurol.\``) },
]);
const items = (...rows: object[]) => taughtItems([{ file: "f.ts", constructions: rows } as unknown as GrammarFile], PATH, (_, form) => `gloss of ${form}`);

describe("patterns", () => {
  it("takes the content root and plain digits out, and keeps a closed root", () => {
    assert.equal(wordPattern("vowurol"), wordPattern("vezuvel"));
    assert.equal(wordPattern("zragel"), wordPattern("zrazal"));
    assert.notEqual(wordPattern("vowurol"), wordPattern("vowuror"));
    assert.notEqual(wordPattern("thagom"), wordPattern("thebam"));
    assert.equal(wordPattern("A"), undefined);
  });
});

describe("the parts a reader has not met", () => {
  const text = "Text with `zazozon vowurol.` and `thagom`, and dezuver outside the code marks.";
  it("are the letters no word of the text has in the same slot, a content root left out", () => {
    assert.deepEqual(unmetParts("vezuvel", text), []);
    assert.deepEqual(unmetParts("dezuver", text), ["pos d", "ending r"]);
    assert.deepEqual(unmetParts("thagol", text), []);
    assert.deepEqual(unmetParts("thebam", text), ["root eba"]);
    assert.deepEqual(unmetParts("vezuvel dowurol", text), ["pos d"]);
  });
});

describe("taught items", () => {
  it("makes an item of a witness with a word no earlier section shows, its sentence the whole example and its English with the note", () => {
    const { items: got } = items(row("resume", "two.md#third", "zalazun vowuror."));
    assert.equal(got.length, 1);
    assert.deepEqual({ ...got[0]!, from: undefined }, { form: "vowuror", sentence: "zazozon vowurol. zalazun vowuror.", english: "Azozon walks. Alazun does too. (a walk of her own)", meaning: "gloss of vowuror", spellings: ["vowuror"], from: undefined });
    assert.deepEqual(got[0]!.from, { kind: "taught", row: "resume", anchor: "two.md#third", band: "intermediate", wordKind: "v content" });
  });

  it("counts each row that gives none by its reason", () => {
    const taught = items(
      row("walk", "one.md#second", "zazozon vowurol."),
      row("refused", "one.md#second", "zazozon vowurol.", "closed"),
      { ...row("plain", "one.md#second", ""), accept: ["zazozon vowurol."] },
      row("off", "gone.md#x", "zazozon vowurol."),
      row("prose", "two.md#third", "bual vowurol."),
      row("resume", "two.md#third", "zalazun vowuror."),
      row("again", "two.md#third", "zalazun vowuror."),
    );
    assert.deepEqual(Object.fromEntries(taught.none), { nothingNew: 1, notAllowed: 1, noWitness: 1, offPath: 1, noEnglish: 1, sameWord: 1 });
    assert.equal(taughtLines(taught)[0], "taught forms: 1 of 7 rows give one");
    assert.equal(taughtLines(taught).length, 7);
  });

  it("makes the language's own from its rows, in every band, each form in its sentence", () => {
    const taught = siteTaughtItems(() => "gloss");
    assert.ok(taught.items.length > 150, `${taught.items.length} items`);
    assert.deepEqual(new Set(taught.items.map((i) => (i.from.kind === "taught" ? i.from.band : ""))), new Set(["beginner", "intermediate", "advanced"]));
    assert.deepEqual(taught.items.filter((i) => formRuns(i.sentence, i.form).length === 0 || !i.english), []);
    assert.equal(taught.items.length + [...taught.none.values()].reduce((a, b) => a + b, 0), taught.rows);
  });
});
