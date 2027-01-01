import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import { allowlistRow } from "../../src/lint/allowlist.js";
import { movedFromOf } from "../../src/lint/moved-from.js";
import { planHashMoves } from "./hash-rows.ts";
import { addSittingToUnit, formatSidebar, sidebarPath, UNIT_EXPORT, writeSitting } from "./peel-band.ts";
import { peelHeadings } from "./peel-headings.ts";
import { ab } from "../../src/ageben-marks.js";

const PARENT = ab(`---
band: intermediate
---

# Speech acts and tone marks {#speech-acts-and-tone-marks}

### Speech act: firm and soft {#speech-act}

Soft [tone](#tone-marks). Including *-r*.

#### For now (**-r**) {#act-r}

Provisional.

### Doubling an act word {#doubled-act}

Repeat.

### Tone marks {#tone-marks}

Marks on a [request](#speech-act).

### Practice {#intermediate-practice}

Drill.
`, "-r");

describe("peelHeadings", () => {
  const result = peelHeadings({
    parentPage: "more-turn-words.md",
    parentMarkdown: PARENT,
    ids: ["speech-act"],
    newPage: "firm-soft.md",
    title: "Firm and soft",
    band: "beginner",
  });

  it("copies the H3 cluster, including nested H4s, onto a beginner sitting", () => {
    assert.match(result.sitting, /^---\nband: beginner\n---\n/);
    assert.match(result.sitting, /# Firm and soft \{#firm-and-soft\}/);
    assert.match(result.sitting, /### Speech act: firm and soft \{#speech-act\}/);
    assert.match(result.sitting, ab(/#### For now \(\*\*-r\*\*\) \{#act-r\}/, "-r"));
    assert.doesNotMatch(result.sitting, /### Tone marks/);
    assert.doesNotMatch(result.sitting, /### Practice/);
  });

  it("leaves the remaining H3s and the checkpoint on the parent", () => {
    assert.match(result.parent, /^---\nband: intermediate\n---\n/);
    assert.match(result.parent, /# Speech acts and tone marks \{#speech-acts-and-tone-marks\}/);
    assert.doesNotMatch(result.parent, /### Speech act: firm and soft/);
    assert.match(result.parent, /### Doubling an act word \{#doubled-act\}/);
    assert.match(result.parent, /### Tone marks \{#tone-marks\}/);
    assert.match(result.parent, /### Practice \{#intermediate-practice\}/);
  });

  it("rewrites same-page links that now cross files", () => {
    assert.match(result.sitting, /Soft \[tone\]\(more-turn-words.md#tone-marks\)/);
    assert.match(result.parent, /Marks on a \[request\]\(firm-soft.md#speech-act\)/);
  });

  it("maps every moved id, including nested H4s", () => {
    assert.equal(result.linkMap.get("more-turn-words.md#speech-act"), "firm-soft.md#speech-act");
    assert.equal(result.linkMap.get("more-turn-words.md#act-r"), "firm-soft.md#act-r");
    assert.equal(result.linkMap.get("more-turn-words.md#tone-marks"), undefined);
    assert.deepEqual(result.hashRedirects, [
      { page: "more-turn-words.md", hash: "speech-act", to: "firm-soft.md", toHash: "speech-act" },
      { page: "more-turn-words.md", hash: "act-r", to: "firm-soft.md", toHash: "act-r" },
    ]);
  });
});

describe("peelHeadings, non-contiguous H3s", () => {
  const md = `---
band: intermediate
---

# Numbers in use {#numbers-in-use}

### Digit-strings {#digit-strings}

Codes.

#### Fields {#code-fields}

Commas.

### Letter codes {#letter-codes}

Letters.

### Time {#time}

Clock, see [fields](#code-fields).

### Ranges {#ranges}

From-to.
`;

  const result = peelHeadings({
    parentPage: "measures-and-percent.md",
    parentMarkdown: md,
    ids: ["digit-strings", "time"],
    newPage: "digit-strings.md",
    title: "Digits and time",
    band: "beginner",
  });

  it("moves the named clusters and leaves the in-between sitting", () => {
    assert.match(result.sitting, /### Digit-strings \{#digit-strings\}/);
    assert.match(result.sitting, /#### Fields \{#code-fields\}/);
    assert.match(result.sitting, /### Time \{#time\}/);
    assert.doesNotMatch(result.sitting, /### Letter codes/);
    assert.match(result.parent, /### Letter codes \{#letter-codes\}/);
    assert.match(result.parent, /### Ranges \{#ranges\}/);
    assert.doesNotMatch(result.parent, /### Digit-strings/);
    assert.doesNotMatch(result.parent, /### Time/);
    assert.match(result.sitting, /Clock, see \[fields\]\(#code-fields\)/);
  });

  it("does not eat characters off the heading that follows a cut", () => {
    assert.match(result.parent, /\n\n### Letter codes \{#letter-codes\}\n/);
  });
});

describe("peel-headings --write (planHashMoves, writeSitting)", () => {
  const SIDEBAR = formatSidebar({
    beginnerUnits: [{ text: "Talking", items: [{ text: "Speech moves", link: "/speech-moves" }] }],
    intermediateUnits: [{ text: "Turns", items: [{ text: "More turn words", link: "/more-turn-words" }] }],
  });
  const front = "band: intermediate\ncheckpoint:\n  status: exists\n  setting: a foyer\nmovedFrom:\n  - from: /turn-words.html#speech-act\n    to: speech-act\n";
  const parentMarkdown = PARENT.replace("band: intermediate\n", front);
  const decoys = new Map([
    ["docs/grammar/.vitepress/lib/hash-redirect.ts", "export const hashRedirects = []\n"],
    ["docs/meta/procedures/drill-generation.md", "# Drill generation\n"],
  ]);
  let root = "";
  before(() => {
    root = mkdtempSync(join(tmpdir(), "peel-headings-"));
    const files = new Map([
      ...decoys,
      ["docs/grammar/.vitepress/lib/reading-order.json", SIDEBAR],
      ["docs/grammar/intermediate/more-turn-words.md", parentMarkdown],
    ]);
    for (const [file, text] of files) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  it("writes movedFrom on the new sitting, repointing an older row, and touches no other registry file", () => {
    const dir = join(root, "docs", "grammar");
    const result = peelHeadings({
      parentPage: "more-turn-words.md",
      parentMarkdown,
      ids: ["speech-act"],
      newPage: "firm-soft.md",
      title: "Firm and soft",
      band: "beginner",
    });
    const hash = planHashMoves(
      result.movedIds.map((id) => ({ from: "more-turn-words.md", id, into: "firm-soft.md", toId: id })),
      dir,
    );
    const sidebar = addSittingToUnit(readFileSync(sidebarPath(dir), "utf8"), {
      exportName: UNIT_EXPORT.beginner,
      item: { text: "Firm and soft", link: "/firm-soft" },
      unit: "Talking",
    });
    const files = writeSitting({
      grammarDir: dir,
      parentFile: "intermediate/more-turn-words.md",
      parent: result.parent,
      sittingFile: "beginner/firm-soft.md",
      sitting: result.sitting,
      sidebar,
      hashRows: hash.rows,
    });
    assert.deepEqual(files, [".vitepress/lib/reading-order.json", "beginner/firm-soft.md", "intermediate/more-turn-words.md"]);
    const read = (file: string) => readFileSync(join(dir, file), "utf8");
    const sitting = read("beginner/firm-soft.md");
    assert.deepEqual(movedFromOf(sitting), [
      { from: "/turn-words.html#speech-act", to: "speech-act" },
      { from: "/more-turn-words.html#speech-act", to: "speech-act" },
      { from: "/more-turn-words.html#act-r", to: "act-r" },
    ]);
    const row = allowlistRow("firm-soft.md", sitting)!;
    assert.deepEqual([row.status, row.band], ["generate", "beginner"]);
    assert.match(row.notes, /^Split off `more-turn-words\.md`/);
    const parent = read("intermediate/more-turn-words.md");
    assert.deepEqual(movedFromOf(parent), []);
    assert.equal(allowlistRow("more-turn-words.md", parent)?.setting, "a foyer");
    assert.doesNotMatch(parent, /### Speech act/);
    assert.deepEqual(JSON.parse(read(".vitepress/lib/reading-order.json")).beginnerUnits[0].items.map((it: { link: string }) => it.link), [
      "/speech-moves",
      "/firm-soft",
    ]);
    for (const [file, text] of decoys) assert.equal(readFileSync(join(root, file), "utf8"), text, file);
  });
});
