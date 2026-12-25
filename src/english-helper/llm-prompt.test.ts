import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { loadPromptContext } from "../parse/llm-examples.js";
import type { ExamplePair } from "../parse/llm-prompt.js";
import { analyzeEnglish, type HelperData, type RootSuggestion, type SectionSummary } from "./analyze.js";
import {
  buildHelperPrompt,
  closedFormLines,
  PARADIGM_CAP,
  promptForEnglish,
  promptLinks,
  selectHelperExamples,
  SUMMARY_CAP,
  summaryLines,
} from "./llm-prompt.js";
import type { ParadigmBlock } from "./paradigms.js";
import { loadHelperData } from "./load.js";
import { verifyDraft } from "./verify.js";

// test-shard-group: english-helper-data

const tables = loadDefaultTables();
const data = loadHelperData();
const context = loadPromptContext(tables);

const concrete = (stem: string) => onEnding(stem, ENDING.concrete);
const abstract = (stem: string) => onEnding(stem, ENDING.abstract);

const headings = (prompt: string) => prompt.match(/^## .+$/gm);

function examplesIn(prompt: string): string[] {
  return [...prompt.matchAll(/^AGEBEN: (.+)$/gm)].map((m) => m[1]!).filter((line) => !line.startsWith("<"));
}

describe("English helper prompt", () => {
  it("carries the skeleton, the rules, doc examples, and the English", () => {
    const english = "My sister could not come.";
    const prompt = promptForEnglish([english], data, context);
    assert.deepEqual(headings(prompt), ["## How to write Ageben", "## How to read the gloss", "## Tags and constructions used here", "## Closed forms", "## Section rules", "## Analysis", "## Examples", "## Task", "## English"]);
    assert.ok(prompt.trimEnd().endsWith(english));
    assert.ok(prompt.includes('clause 1  "My sister could not come."'));
    const examples = examplesIn(prompt);
    const inline = analyzeEnglish(data, english)
      .clauses.flatMap((c) => [...c.detectors, ...c.slots.flatMap((s) => s.suggestions)])
      .flatMap((s) => ((s.kind === "detector" || s.kind === "job" || s.kind === "entry") && s.example ? [s.example.form] : []));
    assert.ok(inline.length > 0);
    assert.ok(examples.length >= 2 && examples.length <= 6 + new Set(inline).size, `${examples.length} examples`);
    for (const ageben of inline) assert.ok(examples.includes(ageben), ageben);
    for (const ageben of examples) assert.ok(context.index.some((pair) => pair.ageben === ageben), ageben);
  });

  it("warns about the syntax errors model drafts made", () => {
    const prompt = promptForEnglish(["The dog and the cat sleep, then they eat."], data, context);
    const rules = prompt.slice(prompt.indexOf("## How to write Ageben"), prompt.indexOf("## How to read the gloss"));
    const phrases = ["### Common mistakes", "never its vowel on its own", "never write the notation", "No commas between words"];
    assert.deepEqual(phrases.filter((phrase) => !rules.includes(phrase)), []);
  });

  it("explains only the constructions its examples use", () => {
    const prompt = promptForEnglish(["The cat sleeps on the green book."], data, context);
    const shown = new Set(context.index.filter((pair) => examplesIn(prompt).includes(pair.ageben)).flatMap((pair) => pair.constructions));
    // Several constructions can share one reader note (the `bar` item in each role's list), and the note is printed once.
    for (const [id, reader] of context.readers) {
      if (!prompt.includes(`- ${reader}`)) continue;
      const owners = [...context.readers].filter(([, text]) => text === reader).map(([other]) => other);
      assert.ok(owners.some((owner) => shown.has(owner)), id);
    }
  });

  it("picks examples that cover the input's roots", () => {
    const english = "A dog walks.";
    const analysis = analyzeEnglish(data, english);
    const roots = analysis.clauses
      .flatMap((c) => c.slots.flatMap((s) => s.suggestions))
      .filter((s): s is RootSuggestion => s.kind === "lexicon" && s.tier === "root")
      .map((s) => s.form);
    assert.ok(roots.length >= 2);
    const examples = examplesIn(buildHelperPrompt([{ english, analysis }], data, context));
    for (const root of roots) assert.ok(examples.some((ageben) => ageben.includes(root)), `${root}:\n${examples.join("\n")}`);
  });

  it("numbers several inputs and never shows an input's own doc pair", () => {
    const pair = context.index.find((p) => p.note == null && p.sentence.split(" ").length >= 3)!;
    const prompt = promptForEnglish([pair.sentence, "Azozon walks."], data, context);
    assert.ok(prompt.includes(`1 ${pair.sentence}\n2 Azozon walks.`));
    assert.ok(!examplesIn(prompt).includes(pair.ageben));
  });

  it("builds the same prompt from the page's JSON context", () => {
    // The Inspect page gets the context through a VitePress data loader, Maps as entry arrays.
    const json = JSON.parse(JSON.stringify({ ...context, labelGlosses: [...context.labelGlosses], readers: [...context.readers], anchors: [...context.anchors!] }));
    const page = { index: json.index, labelGlosses: new Map(json.labelGlosses), readers: new Map(json.readers), anchors: new Map(json.anchors) } as typeof context;
    const text = ["The teacher gave Alazun a book.", "We drink tea instead of coffee."];
    assert.equal(promptForEnglish(text, data, page), promptForEnglish(text, data, context));
  });

  it("takes the illustration from the input's own spelled word", () => {
    const analysis = analyzeEnglish(data, "A dog walks.");
    const dog = analysis.clauses[0]!.slots.find((s) => s.text === "dog")!.suggestions.find((s): s is RootSuggestion => s.kind === "lexicon")!;
    const prompt = buildHelperPrompt([{ english: "A dog walks.", analysis }], data, context, { examples: 0 });
    assert.ok(prompt.includes(`\`${dog.word}\` = role letter \`${dog.role}\` + root \`${dog.form}\``));
    assert.equal(examplesIn(prompt).length, 0);
  });

  it("takes an adjective apart too, its role letter as the word writes it", () => {
    const analysis = analyzeEnglish(data, "red/adj");
    const prompt = buildHelperPrompt([{ english: "red/adj", analysis }], data, context, { examples: 0 });
    assert.ok(prompt.includes("`gerulol` = role letter `g` + root `erulo`"));
  });

  it("among the examples it would show, prefers one with a construction an example in a linked section uses", () => {
    const english = "The dog and the cat sleep.";
    const analysis = analyzeEnglish(data, english);
    const linked = [...promptLinks([{ english, analysis }])].find((l) => l.startsWith("joins.md#"))!;
    assert.ok(linked, "the input links a joins.md section");
    const [page, slug] = (data.canonical?.get(linked) ?? linked).split("#") as [string, string];
    const dog = analysis.clauses[0]!.slots.find((s) => s.text === "dog")!.suggestions.find((s): s is RootSuggestion => s.kind === "lexicon")!;
    // Each candidate shares the input's dog root; the longer one also uses what the linked section's example uses.
    const index: ExamplePair[] = [
      { ...pair("qqqqal rrrrl.", "Taught here."), source: `${page}:10`, constructions: ["test.taught"] },
      { ...pair(`${dog.word} vuuuuuuuuuul.`, "Uses what the linked section teaches."), source: "other.md:10", constructions: ["test.taught"] },
      { ...pair(`${dog.word} vaal.`, "A decoy."), source: "other.md:20" },
      { ...pair(`${dog.word} vbbl.`, "Another decoy."), source: "other.md:21" },
      { ...pair(`${dog.word} vccl.`, "Uses what only an unlinked section's example uses."), source: "other.md:22", constructions: ["test.elsewhere"] },
      { ...pair("uuuual wwwwl.", "Taught elsewhere."), source: "other.md:30", constructions: ["test.elsewhere"] },
    ];
    const shown = (sectionLines: HelperData["sectionLines"]) =>
      examplesIn(buildHelperPrompt([{ english, analysis }], { ...data, ...(sectionLines ? { sectionLines } : {}) }, { ...context, index }));
    const lines = new Map([
      [page, [[slug, 1, 20] as const]],
      ["other.md", [["other", 1, 100] as const]],
    ]);
    const withSections = shown(lines);
    const without = shown(undefined);
    assert.equal(withSections.length, without.length, "the new constructions choose examples, but never add one");
    assert.ok(withSections.includes(`${dog.word} vuuuuuuuuuul.`), withSections.join("\n"));
    assert.ok(!without.includes(`${dog.word} vuuuuuuuuuul.`), "without section lines, the shorter decoys win");
    assert.ok(!withSections.includes("qqqqal rrrrl."), "an example that shares only those constructions is not added");
  });

  it("places a doc example in the sections that enclose it", () => {
    const example = context.index.find((p) => p.ageben === "zazozon zalazun zol gamahum.")!;
    const [page, line] = example.source.split(":") as [string, string];
    const enclosing = data.sectionLines!.get(page)!.filter(([, start, end]) => Number(line) >= start && Number(line) < end).map(([slug]) => slug);
    assert.ok(enclosing.includes("comparatives"), enclosing.join(" "));
  });
});

function pair(ageben: string, sentence: string, constructions: string[] = []): ExamplePair {
  return { ageben, gloss: ageben, sentence, note: null, constructions, labels: [], source: "x.md:1" };
}

describe("selectHelperExamples", () => {
  const pool = [
    pair("zaaaal vbbbbl.", "One walks."),
    pair("zaaaal vcccl.", "One runs."),
    pair("zddddl vbbbbl.", "Two walk."),
    pair("zeeeel veeeel.", "Three rest.", ["rare.construction"]),
    pair("zffffl vffffl.", "Four rest."),
  ];

  it("covers rare features first and stops when nothing new is covered", () => {
    const wanted = new Map([
      ["root:aaaa", 1],
      ["root:bbbb", 1],
      ["c:rare.construction", 1],
    ]);
    assert.deepEqual(
      selectHelperExamples(wanted, pool, 6).map((p) => p.ageben),
      ["zaaaal vbbbbl.", "zeeeel veeeel."],
    );
  });

  it("shows a fragment only for a feature no sentence has", () => {
    const withFragments = [...pool, pair("hgggm baaaal", "until one"), pair("hhhhhm bkkkkl", "before rain")];
    const picked = selectHelperExamples(new Map([["root:aaaa", 1], ["root:kkkk", 1]]), withFragments, 6).map((p) => p.ageben);
    assert.deepEqual(picked, ["hhhhhm bkkkkl", "zaaaal vcccl."]);
  });

  it("matches an English lemma against its inflections", () => {
    assert.deepEqual(
      selectHelperExamples(new Map([["en:walk", 1]]), pool, 6).map((p) => p.sentence),
      ["One walks.", "Two walk."],
    );
  });
});

describe("verifyDraft", () => {
  it("passes a doc sentence and reports a broken one", () => {
    const doc = context.index.find((p) => p.note == null && !p.ageben.includes("<"))!;
    const ok = verifyDraft(doc.sentence, doc.ageben, tables);
    assert.deepEqual([ok.error, ok.gloss], [undefined, doc.gloss]);
    const broken = verifyDraft(doc.sentence, `${doc.ageben.replace(/\.$/, "")}q.`, tables);
    assert.ok(broken.error);
  });

  it("lines up each word's sense with the English word that suggested its root", () => {
    const rootOf = (english: string, word: string, tier: string) =>
      analyzeEnglish(data, english)
        .clauses.flatMap((c) => c.slots)
        .find((s) => s.text === word)!
        .suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && s.tier === tier)!.form;
    const cat = rootOf("The cat sleeps.", "cat", "root");
    const sleep = rootOf("The cat sleeps.", "sleeps", "root");
    const right = verifyDraft("The cat sleeps.", `${concrete(`z${cat}`)} ${concrete(`v${sleep}`)}.`, tables, data);
    assert.deepEqual(right.words!.map((w) => [w.side, w.english, w.check]), [
      ["concrete", "cat", undefined],
      ["concrete", "sleeps", undefined],
    ]);
    const flipped = verifyDraft("The cat sleeps.", `${abstract(`z${cat}`)} ${concrete(`v${sleep}`)}.`, tables, data);
    assert.equal(flipped.words![0]!.check, "other-side");
    const lucky = rootOf("I am lucky.", "lucky", "alias");
    // A one-word draft is a phrase: with a period, a lone verbless body is a short reply (fill-ask-jobs.md#short-replies).
    const alias = verifyDraft("I am lucky.", concrete(`g${lucky}`), tables, data);
    assert.equal(alias.words![0]!.check, "alias");
  });

  it("checks the ending when a live compound's part agrees but the word's own English named the other side", () => {
    // *stop* also suggests a live compound built on *wheel*, whose parts carry no side.
    const english = "Pressure is what makes the wheel stop.";
    const wheel = analyzeEnglish(data, english)
      .clauses.flatMap((c) => c.slots)
      .find((s) => s.text === "wheel")!
      .suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && s.tier === "root")!.form;
    // One word with no end mark, a phrase: with a period it would be a short reply with nothing to answer.
    assert.deepEqual(
      [concrete, abstract].map((on) => verifyDraft(english, on(`z${wheel}`), tables, data).words![0]!.check),
      [undefined, "other-side"],
    );
  });
});

describe("closed forms", () => {
  const english = "Alazun and Ahelan eat.";
  const analysis = analyzeEnglish(data, english);
  const input = [{ english, analysis }];
  const linked = [...promptLinks(input)].find((l) => l.startsWith("joins.md#"))!;
  const row = (form: string, links: string[], band?: ParadigmBlock["rows"][number]["band"]) => ({ links, lean: `- \`${form}\` — ${form}`, ...(band ? { band } : {}) });
  const block = (sheet: string, heading: string, rows: ParadigmBlock["rows"]): ParadigmBlock => ({ sheet: `cheat-sheets/${sheet}.md`, heading, rows });
  const withBlocks = (paradigms: ParadigmBlock[]) => ({ ...data, paradigms, canonical: new Map<string, string>() });

  it("goes before the section rules and the analysis, and only when a linked section reaches a sheet", () => {
    assert.ok(linked, "the and-list links a joins section");
    assert.deepEqual(headings(buildHelperPrompt(input, data, context)), ["## How to write Ageben", "## How to read the gloss", "## Tags and constructions used here", "## Closed forms", "## Section rules", "## Analysis", "## Examples", "## Task", "## English"]);
    assert.ok(!promptForEnglish(["A dog sleeps."], data, context).includes("## Closed forms"));
  });

  it("fills nearest first under the cap: the hit table, its page, then its sheet; never another sheet", () => {
    const big = Array.from({ length: 400 }, (_, k) => row(`zal${"a".repeat(k % 5)}${k}`, [linked]));
    const lines = closedFormLines(
      input,
      withBlocks([
        block("a", "Sheet", [row("zul", ["other.md#y"]), row("zil", ["other.md#y"])]),
        block("a", "Page", [row("zel", ["joins.md#not-linked"])]),
        block("a", "Huge hit", big),
        block("a", "Hit", [row("zal", [linked])]),
        block("b", "Off", [row("zol", ["other.md#z"])]),
      ]),
    );
    assert.deepEqual(lines.filter((l) => l.startsWith("### ")), ["### Hit", "### Page", "### Sheet"]);
    assert.ok(lines.reduce((a, l) => a + l.length + 1, 0) <= PARADIGM_CAP);
  });

  it("keeps the real section under the cap, each line once", () => {
    const lines = closedFormLines(input, data);
    assert.ok(lines.length > 0);
    assert.ok(lines.reduce((a, l) => a + l.length + 1, 0) <= PARADIGM_CAP);
    const rows = lines.filter((l) => !l.startsWith("### "));
    assert.equal(new Set(rows).size, rows.length);
  });

  it("shows a line shared by two tables once", () => {
    const lines = closedFormLines(input, withBlocks([block("a", "One", [row("zal", [linked])]), block("a", "Two", [row("zal", [linked]), row("zam", [linked])])]));
    assert.deepEqual(lines, ["### One", "- `zal` — zal", "### Two", "- `zam` — zam"]);
  });

  it("drops rows past the band of a staged analysis", () => {
    const paradigms = [block("a", "Join", [row("zal", [linked], "beginner"), row("zam", [linked], "advanced")])];
    const staged = [{ english, analysis: analyzeEnglish(data, english, { stage: "beginner" }) }];
    assert.deepEqual(
      [input, staged].map((i) => closedFormLines(i, withBlocks(paradigms))),
      [
        ["### Join", "- `zal` — zal", "- `zam` — zam"],
        ["### Join", "- `zal` — zal"],
      ],
    );
  });
});

describe("section rules", () => {
  const english = "Alazun and Ahelan eat.";
  const input = [{ english, analysis: analyzeEnglish(data, english) }];
  const links = [...promptLinks(input)];
  const withSummaries = (entries: [string, SectionSummary][]) => ({ ...data, summaries: new Map(entries), canonical: new Map<string, string>() });
  const prompt = (d: HelperData, options = {}) => buildHelperPrompt(input, d, context, { examples: 0, ...options });

  it("lists the linked sections' summaries and form lines, in link order", () => {
    assert.ok(links.length >= 2, "the and-list links two sections");
    const [first, second] = links as [string, string];
    const lines = summaryLines(input, withSummaries([
      [second, { summary: "second rule", forms: ["form b = two"] }],
      [first, { summary: "first rule", forms: [] }],
      ["other.md#unlinked", { summary: "never shown", forms: [] }],
    ]));
    assert.deepEqual(lines, [`- \`${first}\`: first rule`, `- \`${second}\`: second rule`, "  form b = two"]);
  });

  it("adds nothing for an anchor with no summary", () => {
    const [first] = links as [string];
    assert.deepEqual(summaryLines(input, withSummaries([[first, { summary: "only rule", forms: [] }]])), [`- \`${first}\`: only rule`]);
    assert.ok(!prompt(withSummaries([["other.md#unlinked", { summary: "never shown", forms: [] }]])).includes("## Section rules"));
  });

  it("shows a section reached by two of its ids once", () => {
    const [first, second] = links as [string, string];
    const d = { ...withSummaries([[first, { summary: "one rule", forms: [] }], [second, { summary: "one rule", forms: [] }]]), canonical: new Map([[second, first]]) };
    assert.deepEqual(summaryLines(input, d), [`- \`${first}\`: one rule`]);
  });

  it("keeps the real section under the cap", () => {
    const lines = summaryLines(input, data);
    assert.ok(lines.length > 0);
    assert.ok(lines.reduce((a, l) => a + l.length + 1, 0) <= SUMMARY_CAP);
  });

  it("gives the prompt without summaries when the option is off", () => {
    const { summaries: _summaries, ...plain } = data;
    assert.ok(prompt(data).includes("## Section rules"));
    assert.equal(prompt(data, { summaries: false }), prompt(plain));
    assert.equal(promptForEnglish([english], data, context, { summaries: false }), promptForEnglish([english], plain, context));
  });
});
