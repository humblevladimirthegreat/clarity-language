import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { listMarkdown } from "../markdown-files.js";
import { parsePublishedCsv } from "../lexicon-search.js";
import { dataPath } from "../repo-paths.js";
import { collectEnglishEntries, collectRootEntries, lintRecipeTables, plainText, searchEnglish, tokens } from "./english.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

function entriesOf(markdown: string) {
  return collectEnglishEntries(markdown, "page.md", tables);
}

describe("tokens", () => {
  it("drops stop words and markdown, and stems", () => {
    assert.deepEqual(tokens(ab("*Azozon* walks to the `hill`", "Azozon")), [ab("azozon"), "walk", "hill"]);
    assert.deepEqual(tokens("stories"), ["story"]);
  });
});

describe("collectEnglishEntries", () => {
  it("indexes Use and English columns but not Cue", () => {
    const entries = entriesOf(ab(`| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| \`er …\` | back to the main line | *Anyway, …* | **e** ≈ order |
`));
    assert.deepEqual(
      entries.map((e) => [e.form, e.english]),
      [[ab("er …"), "back to the main line — *Anyway, …*"]],
    );
    assert.equal(searchEnglish(entries, "one").length, 0);
  });

  it("finds the form column by its backticks when no header names it", () => {
    const entries = entriesOf(ab(`| English | Bar |
|---------|-----|
| *late* / *early* | **\`zadan\`** with **\`bral\`** |
`));
    assert.deepEqual(
      entries.map((e) => [e.form, e.english]),
      [[ab("zadan / bral"), "*late* / *early*"]],
    );
  });

  it("reads each form / English pair of a grid as its own row, with its cues", () => {
    const entries = entriesOf(ab(`| **-l** | English | **-m** | English | Cue |
|--------|---------|--------|---------|-----|
| **\`al\`** | *in* | **\`am\`** | *amid* | **a** ≈ add |
`, "-l", "-m"));
    assert.deepEqual(
      entries.map((e) => [e.form, e.cues]),
      [[ab("al"), ["in"]], [ab("am"), ["amid"]]],
    );
    assert.equal(entries[0]!.english, ab("*in* (**-m** `am`: *amid*)", "-m"));
  });

  it("skips a table with no Ageben column", () => {
    assert.deepEqual(entriesOf("| English | Notes |\n|---|---|\n| walk | slow |\n"), []);
  });

  it("gives examples and their glosses the section and stage", () => {
    const entries = entriesOf(ab(`## Intermediate {#intermediate}

### Point back {#hook-resume}

> \`er zazozon vowurol.\`
>
> "Anyway, Azozon walks."
`, "Azozon"));
    const example = entries.find((e) => e.kind === "example")!;
    assert.equal(example.english, ab("Anyway, Azozon walks.", "Azozon"));
    assert.equal(example.slug, "hook-resume");
    assert.equal(example.band, "intermediate");
    assert.equal(example.line, 5);
    const gloss = entries.find((e) => e.kind === "gloss" && e.form === ab("er"))!;
    assert.equal(gloss.english, "anyway");
    assert.ok(entries.some((e) => e.kind === "gloss" && e.form === ab("vowurol") && e.english === "walk"));
  });
});

describe("searchEnglish", () => {
  const entries = entriesOf(ab(`### Walking

> \`zazozon vowurol.\`
>
> "Azozon walks."

### From the end

| Form | Reading |
|------|---------|
| \`g#-2\` | *penultimate* |
`, "Azozon"));

  it("matches stemmed words", () => {
    assert.equal(searchEnglish(entries, "walking")[0]!.slug, "walking");
  });
  it("marks a hit found through a synonym", () => {
    const [section] = searchEnglish(entries, "last time");
    assert.equal(section!.slug, "from-the-end");
    assert.equal(section!.hits[0]!.via, "penultimate");
  });
});

describe("taught cues in docs/grammar", () => {
  const all = listMarkdown("docs/grammar").flatMap((file) => collectEnglishEntries(readFileSync(file, "utf8"), file, tables));
  const cases: { phrase: string; page: string; slug?: string; forms: string[] }[] = [
    { phrase: "anyway", page: "discourse-hooks.md", slug: "discourse", forms: [ab("er")] },
    { phrase: "late", page: "vague-amounts.md", slug: "vague-amounts", forms: [ab("thubom / zol / zuol / bral")] },
    { phrase: "last time", page: "stacked-markers.md", forms: [ab("gruodol"), "g#-2", "h#-2"] },
  ];
  it("finds each taught phrase's section first", () => {
    for (const { phrase, page, slug, forms } of cases) {
      const [top] = searchEnglish(all, phrase);
      assert.ok(top, `*${phrase}* has no entry`);
      assert.ok(top.page.endsWith(page) && (!slug || top.slug === slug), `*${phrase}* top section is ${top.page}#${top.slug}, not ${page}${slug ? `#${slug}` : ""}`);
      assert.ok(
        top.hits.some((h) => forms.includes(h.entry.form)),
        `*${phrase}* lost its entry: ${top.hits.map((h) => h.entry.form).join(", ")}`,
      );
    }
  });
});

describe("collectRootEntries", () => {
  const csv = "emoji,concrete,root,kind,shape,size,onset,abstract,event,mnemonic,english_by_pos,english_aliases,core\n😀,grin,egeva,mind,one,,g,delight,none,m,v:smile,glad; joy,\n";
  const entries = collectRootEntries(parsePublishedCsv(csv));

  it("indexes senses, per-PoS lemmas and aliases under the owning root", () => {
    assert.deepEqual(entries.map((e) => e.english), ["grin", "delight", "smile", "glad", "joy"]);
    assert.ok(entries.every((e) => e.kind === "root" && e.form === "egeva"));
    assert.deepEqual(entries.filter((e) => e.alias).map((e) => e.english), ["glad", "joy"]);
  });

  it("finds a root by alias, ranked just below a sense match", () => {
    const [alias] = searchEnglish(entries, "glad", { kind: "root" });
    assert.equal(alias!.hits[0]!.entry.form, "egeva");
    const [sense] = searchEnglish(entries, "grin", { kind: "root" });
    assert.ok(sense!.hits[0]!.score > alias!.hits[0]!.score);
  });

  it("covers the real lexicon aliases", () => {
    const real = collectRootEntries(parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8")));
    assert.ok(real.some((e) => e.alias));
  });
});

describe("recipe table harvest", () => {
  const markdown = ab(`## One English word, many jobs {#many-jobs}

### *'s* / *of* {#of}

| English itch | Ageben job | Teach |
|--------------|------------|-------|
| in B's use (*Azozon's dog*) | hook **\`om\`** + \`/b/\` | [Whose](social-ties.md#genitive) |

## Everyday words {#everyday-words}

| English itch | Ageben job | Teach |
|--------------|------------|-------|
| *on* / *onto* (*sits on a chair*) | hook **\`ael\`** + \`/b/\` | [Hooks](hooks.md#extra-noun) |
`, "Azozon");

  it("keeps the Teach link and the cue words", () => {
    const [of, on] = entriesOf(markdown);
    assert.deepEqual([of!.teach, of!.cues], ["social-ties.md#genitive", ["'s", "of"]]);
    assert.deepEqual([on!.teach, on!.cues], ["hooks.md#extra-noun", ["on", "onto"]]);
  });

  it("lints the many-jobs shape", () => {
    const bad = ab(`## One English word, many jobs {#many-jobs}

### By

| English | Ageben |
|---------|--------|
| tool | \`ael\` |
`);
    assert.deepEqual(
      lintRecipeTables(bad, "page.md").map((f) => f.line),
      [3, 5],
    );
    assert.deepEqual(lintRecipeTables(markdown, "page.md"), []);
  });

  it("finds a table the harvest cannot read", () => {
    assert.equal(lintRecipeTables(ab("| Unit | Example |\n|---|---|\n| newton | `bavavam` |\n"), "page.md").length, 1);
  });

  it("passes on the recipe pages", () => {
    const pages = listMarkdown("docs/grammar").filter((f) => /\/(english|say-[a-z-]+)\.md$/.test(f));
    assert.ok(pages.length > 1);
    assert.deepEqual(pages.flatMap((f) => lintRecipeTables(readFileSync(f, "utf8"), f)), []);
  });
});

describe("fragment tags", () => {
  it("plainText reads a tagged span as the untagged one", () => {
    assert.equal(plainText("a `xa`{data-form=a.b} b"), "a xa b");
  });
});
