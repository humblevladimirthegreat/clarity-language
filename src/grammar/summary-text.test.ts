/** Tests for src/grammar/summary-text.ts and what reads it: a section two files own, the render, the stamp and the row check on a stage page. */
import assert from "node:assert/strict";
import { basename, join } from "node:path";
import { describe, it } from "node:test";

import { summaryDrift } from "../../scripts/grammar-rows.ts";
import { loadDefaultTables } from "../parse/default-tables.js";
import { checkGrammarFiles } from "./check.js";
import { placeBlocks, renderBlocks } from "./render.js";
import { proseHash, rowsHash, stampBlocks, staleStamps } from "./stamp.js";
import { listMarkdown } from "../markdown-files.js";
import { GRAMMAR_DIR } from "../repo-paths.js";
import { ownedSentences, renderedSummaries, said, STAGE_PAGES, summaryTextProblems } from "./summary-text.js";
import { templateProblem, templateSay } from "./summary-templates.js";
import type { ConstructionRow, GrammarFile } from "./types.js";
import type { SummaryTexts } from "./claim-types.js";
import { ab } from "../ageben-marks.js";

const A = "src/grammar/a.ts";
const B = "src/grammar/b.ts";
const ENDS = "fixture.md#ends";

const PAGE = [
  "# Fixture",
  "",
  "## Ends {#ends}",
  '<a id="old-ends"></a>',
  "<!-- Agent summary: Written by hand. -->",
  "",
  "A sentence ends in a period.",
  "",
  "## Other {#other}",
  "",
  "Nothing here.",
].join("\n");

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({
  id: "end",
  shape: "word",
  status: "allowed",
  cite: { anchor: ENDS, quote: "A sentence ends in a period." },
  accept: [ab("zazozon vowurol.")],
  reject: [],
  ...over,
});

const summaries = (over: Partial<SummaryTexts>): SummaryTexts => ({ texts: [], order: [], ...over });
/** The fixture page counts as a stage page. */
const STAGE = new Set(["fixture.md"]);

/** A section whose sentences two files own: A orders the page, B's sentence between its own. */
const FILES: GrammarFile[] = [
  {
    file: A,
    constructions: [
      row({
        agentText: [
          { anchor: ENDS, name: "mark", says: "End with a period." },
          { anchor: ENDS, name: "letter", says: "`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} goes before it." },
        ],
      }),
      row({ id: "endToo", agentText: [{ anchor: ENDS, saidBy: "end#mark" }] }),
    ],
    summaries: summaries({
      texts: [{ anchor: ENDS, says: "The mark is a stop.", kind: "noise", about: "remark", why: "a term defined" }],
      order: [{ anchor: ENDS, order: ["end#mark", `ask (${B})`, "end#letter", "noise"] }],
    }),
  },
  { file: B, constructions: [row({ id: "ask", agentText: [{ anchor: ENDS, says: "A question takes one too." }, { anchor: ENDS, saidBy: `end#mark (${A})` }] })] },
];
const LINE =
  "<!-- Agent summary: End with a period. A question takes one too. `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} goes before it. The mark is a stop. -->";

/** The files with the first one's summaries, or its first row, changed. */
const withSummaries = (over: Partial<SummaryTexts>): GrammarFile[] => [{ ...FILES[0]!, summaries: { ...FILES[0]!.summaries!, ...over } }, FILES[1]!];
const withRow = (over: Partial<ConstructionRow>): GrammarFile[] => [{ ...FILES[0]!, constructions: [{ ...FILES[0]!.constructions![0]!, ...over }, FILES[0]!.constructions![1]!] }, FILES[1]!];
const say = templateSay([], {});
const messages = (files: GrammarFile[]) => summaryTextProblems(files, templateProblem, STAGE).map((p) => `${p.entry}: ${p.message}`);

describe("a section two files own", () => {
  it("is ordered by the one list that names them all, each sentence with its tags", () => {
    assert.deepEqual(summaryTextProblems(FILES, templateProblem, STAGE), []);
    assert.deepEqual(renderedSummaries("fixture.md", FILES, say, STAGE), new Map([["ends", LINE]]));
  });

  it("fails a list that leaves out the other file's sentence, names one twice or names none", () => {
    assert.deepEqual(messages(withSummaries({ order: [{ anchor: ENDS, order: ["end#mark", "end#mark", "end#letter", "noise", "ask"] }] })), [
      `order ${ENDS}: names end#mark twice`,
      `order ${ENDS}: names ask, which owns no one sentence there`,
      `order ${ENDS}: leaves out ask (${B}), which owns a sentence there`,
    ]);
  });

  it("fails a second list, and a page two files order", () => {
    const second: GrammarFile = { ...FILES[1]!, summaries: summaries({ order: [{ anchor: ENDS, order: [] }] }) };
    assert.deepEqual(messages([FILES[0]!, second]), [`order ${ENDS}: the section has an order list already: one list names every sentence of a section`]);
    const other: GrammarFile = { ...FILES[1]!, summaries: summaries({ order: [{ anchor: "fixture.md#other", order: [] }] }) };
    assert.deepEqual(messages([FILES[0]!, other]), [`order fixture.md#other: ${A} orders the page's other sections: one file orders a page`]);
  });
});

describe("owned sentences", () => {
  it("come from a folded group's row and from its members, each under its own name", () => {
    const group = row({
      id: "hinge",
      memberId: "hinge.{member}",
      agentText: [{ anchor: ENDS, says: "All of them." }],
      members: { if: { agentText: [{ anchor: ENDS, says: "One of them." }] }, onlyIf: {} },
    });
    assert.deepEqual(ownedSentences([{ file: A, constructions: [group] }]).map((s) => said(s, say)).map((s) => `${s.owner}: ${s.says}`), ["hinge: All of them.", "hinge.if: One of them."]);
  });

  it("come from a family row and a pair exception", () => {
    const file = {
      file: A,
      families: [{ family: "hinge", anchor: ENDS, agentText: [{ anchor: ENDS, says: "The family." }] }],
      pairExceptions: [{ over: "hinge", under: "stance.may", rules: "noRow", cite: { anchor: ENDS }, agentText: [{ anchor: ENDS, says: "The pair." }] }],
    } as unknown as GrammarFile;
    assert.deepEqual(ownedSentences([file]).map((s) => said(s, say)).map((s) => `${s.owner}: ${s.says}`), ["family hinge: The family.", "pair hinge/stance.may: The pair."]);
  });

  it("need a stage page, a name where an owner has two, and a shared sentence some row owns", () => {
    assert.deepEqual(summaryTextProblems(FILES, templateProblem, new Set()).filter((p) => p.entry === "end#mark").map((p) => p.message), [`${ENDS}: owns summary text on a page that is no stage page, whose summaries are written by hand`]);
    const unnamed = messages(withRow({ agentText: [{ anchor: ENDS, says: "One." }, { anchor: ENDS, says: "Two." }] }));
    assert.ok(unnamed.includes(`order ${ENDS}: two sentences there are end: give each a \`name\``), unnamed.join("\n"));
    assert.ok(unnamed.includes(`endToo: ${ENDS}: \`saidBy\` names end#mark, which is no one sentence a row owns there`), unnamed.join("\n"));
  });

  it("say why no row, or no field of the row, states them", () => {
    assert.deepEqual(messages(withSummaries({ texts: [{ anchor: ENDS, says: "The mark is a stop.", kind: "noise", about: "remark", why: " " }] })), [`noise: ${ENDS}: says no why`]);
    const [mark, letter] = FILES[0]!.constructions![0]!.agentText!;
    assert.deepEqual(messages(withRow({ agentText: [{ ...mark!, pending: "" } as typeof mark & object, letter!] })), [`end#mark: ${ENDS}: says no why`]);
  });
});

describe("the rendered summary line", () => {
  it("is written on every page of the stage folders and on no other, so a recipe page keeps its own", () => {
    const folders = ["beginner", "intermediate", "advanced"].flatMap((band) => listMarkdown(join(GRAMMAR_DIR, band)).map((p) => basename(p)));
    assert.deepEqual([...STAGE_PAGES].sort(), folders.sort());
    assert.equal(renderedSummaries("english.md", FILES, say), undefined);
    assert.equal(placeBlocks(PAGE, [], renderedSummaries("english.md", FILES, say)).markdown, PAGE);
  });

  const blocks = renderBlocks(FILES[0]!, {}, STAGE);

  it("replaces the heading's line under its anchors and before its blocks, and is stable", () => {
    const { markdown, unplaced } = placeBlocks(PAGE, blocks, renderedSummaries("fixture.md", FILES, say, STAGE));
    assert.deepEqual(unplaced, []);
    assert.deepEqual(markdown.split("\n").slice(2, 6), ["## Ends {#ends}", '<a id="old-ends"></a>', LINE, "<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)"]);
    assert.equal(placeBlocks(markdown, blocks, renderedSummaries("fixture.md", FILES, say, STAGE)).markdown, markdown);
  });

  it("goes when no sentence is owned there, and names a heading the page lacks", () => {
    assert.ok(!placeBlocks(PAGE, [], new Map()).markdown.includes("Agent summary"));
    assert.deepEqual(placeBlocks(PAGE, [], new Map([["gone", LINE]])).unplaced, ["gone"]);
  });

  it("shows how the page's line differs", () => {
    const { markdown } = placeBlocks(PAGE, [], new Map([["ends", "<!-- Agent summary: Written by a row. -->"]]));
    assert.deepEqual(summaryDrift("p.md", PAGE, markdown).slice(1), ["      - Written by hand.", "      + Written by a row."]);
    assert.deepEqual(summaryDrift("p.md", PAGE, PAGE), []);
  });
});

describe("a stamp", () => {
  const reworded = withRow({ agentText: [{ anchor: ENDS, name: "mark", says: "Close with a period." }] });
  const edited = PAGE.replace("Written by hand.", "Written otherwise.");
  const ctx = { by: "agent", date: "2026-12-23" } as const;

  it("on a stage page takes in the rows' owned text and leaves the summary line out of the prose hash", () => {
    const [block] = renderBlocks(FILES[0]!, {}, STAGE);
    const [changed] = renderBlocks(reworded[0]!, {}, STAGE);
    assert.notEqual(rowsHash(block!.content), rowsHash(changed!.content));
    const stamped = placeBlocks(PAGE, stampBlocks(PAGE, [block!], ctx)).markdown;
    assert.equal(staleStamps(stamped, [block!]).length, 0);
    assert.equal(staleStamps(stamped, [changed!]).length, 1);
    assert.equal(proseHash(edited, "ends", true), proseHash(PAGE, "ends", true));
  });

  it("on any other page: no owned text in the rows hash, the summary in the prose hash", () => {
    const none = new Set<string>();
    const plain = renderBlocks({ file: A, constructions: FILES[0]!.constructions!.map(({ agentText: _, ...r }) => r) }, {}, none);
    const [block] = renderBlocks(FILES[0]!, {}, none);
    assert.equal(rowsHash(block!.content), rowsHash(plain[0]!.content));
    assert.notEqual(proseHash(edited, "ends"), proseHash(PAGE, "ends"));
  });
});

describe("the row check", () => {
  const tables = loadDefaultTables();
  const page = placeBlocks(PAGE, [], renderedSummaries("fixture.md", FILES, say, STAGE)).markdown;
  const cites = (cite: ConstructionRow["cite"], files = withRow({ cite: cite! })) =>
    checkGrammarFiles(files, { tables, readPage: (p) => (p === "fixture.md" || p === "english.md" ? page : undefined) }).findings.filter((f) => f.kind === "cite").map((f) => f.message.split(":")[1]!.trim());

  it("fails a quote only a summary holds, on any page", () => {
    const quote = { anchor: ENDS, quote: "End with a period." };
    assert.deepEqual(cites(quote), ['only the agent summary holds "End with a period.", which no learner reads']);
    assert.deepEqual(cites({ anchor: "english.md#ends", quote: "End with a period." }), ['only the agent summary holds "End with a period.", which no learner reads']);
    assert.deepEqual(cites({ anchor: ENDS, quote: "A sentence ends in a period." }), []);
  });

  it("takes a cite with no quote only with a reason, and a reason only with no quote", () => {
    assert.deepEqual(cites({ anchor: ENDS, noQuote: "a row for a shape the page shows nowhere" }), []);
    assert.deepEqual(cites({ anchor: ENDS } as ConstructionRow["cite"]), ["the cite has no quote and no reason"]);
    assert.deepEqual(cites({ anchor: ENDS, noQuote: " " }), ["the `noQuote` reason is empty"]);
    assert.deepEqual(cites({ anchor: ENDS, quote: "A sentence ends in a period.", noQuote: "why" }), ["a cite with a quote gives a `noQuote` reason too"]);
  });
});
