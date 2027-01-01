import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { CLOSED_WORD_KINDS, loadClosedWords, parseClosedWordsCsv } from "./closed-words.ts";
import { stripFormTags } from "./forms/form-tag.ts";
import { pageSections } from "./lint/learning-order.ts";
import { parseWord } from "./forms/word.ts";
import { grammarFile } from "./repo-paths.ts";
import { ab } from "./ageben-marks.js";

const rows = loadClosedWords();

describe("closed-words.csv", () => {
  it("has rows of every kind it uses, from the fixed kind list", () => {
    assert.ok(rows.length > 0);
    for (const r of rows) assert.ok((CLOSED_WORD_KINDS as readonly string[]).includes(r.kind));
  });

  it("parses every form as one word", () => {
    const bad: string[] = [];
    for (const r of rows) {
      try {
        const word = parseWord(r.form);
        if (word.raw !== r.form) bad.push(`${r.form}: parsed as ${word.raw}`);
      } catch (e) {
        bad.push(`${r.form}: ${(e as Error).message.split("\n")[0]}`);
      }
    }
    assert.deepEqual(bad, [], "closed-words.csv forms that do not parse");
  });

  it("spells every form in a code span in its anchor section, bare or after a PoS letter", () => {
    const pages = new Map<string, { markdown: string; sections: ReturnType<typeof pageSections> }>();
    const missing: string[] = [];
    for (const r of rows) {
      const [file, id] = r.anchor.split("#") as [string, string];
      if (!pages.has(file)) {
        const markdown = readFileSync(grammarFile(file), "utf8");
        pages.set(file, { markdown, sections: pageSections(file, markdown) });
      }
      const { markdown, sections } = pages.get(file)!;
      const section = sections.anchors.get(id);
      if (!section) {
        missing.push(`${r.form}: anchor ${r.anchor} lands in no section`);
        continue;
      }
      const text = markdown.slice(section.offset, section.end);
      // Bare, or after one PoS letter: a pronoun section may spell it only in a slot (`zalen`, `zeyen`).
      const word = new RegExp(`(?<![a-z])(?:th|[zdbvgwhx])?${r.form}(?![a-z])`);
      const spans = text.match(/`[^`\n]+`/g) ?? [];
      if (!spans.some((s) => word.test(s))) missing.push(`${r.form}: not in a code span under ${r.anchor}`);
    }
    assert.deepEqual(missing, [], "closed-words.csv forms not spelled in their anchor section");
  });
});

describe("closed-word cues", () => {
  it("states every cue verbatim on the page that owns the word", () => {
    const missing = rows.filter((r) => !stripFormTags(readFileSync(grammarFile(r.anchor.split("#")[0]!), "utf8")).includes(r.cue)).map((r) => `${r.form}: ${r.cue}`);
    assert.deepEqual(missing, [], "closed-words.csv cues missing from their anchor page; add the cue to the page");
  });
});

describe("parseClosedWordsCsv", () => {
  const header = "form,english,kind,anchor,cue\n";
  it("reads quoted English with commas", () => {
    assert.deepEqual(parseClosedWordsCsv(ab(`${header}eyen,"*one*, *people*",pronoun,pronouns.md#generic-pronoun,🧑: a person\n`, "eyen")), [
      { form: ab("eyen"), english: "*one*, *people*", kind: "pronoun", anchor: "pronouns.md#generic-pronoun", cue: "🧑: a person" },
    ]);
  });
  it("rejects an unknown kind, a wrong header and an anchor that is not page.md#id", () => {
    assert.throws(() => parseClosedWordsCsv(ab(`${header}uwen,*I*,verb,pronouns.md#special-pronouns,x\n`, "uwen")), /unknown kind/);
    assert.throws(() => parseClosedWordsCsv(ab("form,english,anchor\nuwen,*I*,pronouns.md#x\n", "uwen")), /header/);
    assert.throws(() => parseClosedWordsCsv(ab(`${header}uwen,*I*,pronoun,pronouns.md,x\n`, "uwen")), /page\.md#id/);
  });
});
