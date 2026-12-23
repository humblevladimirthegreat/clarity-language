/** Tests for src/grammar/summary-text.ts and what reads it: a section two files own, the render, the stamp and the row check on a page whose summaries are rendered. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { summaryDrift } from "../../scripts/grammar-rows.ts";
import { loadDefaultTables } from "../parse/default-tables.js";
import { checkGrammarFiles } from "./check.js";
import { placeBlocks, renderBlocks } from "./render.js";
import { proseHash, rowsHash, stampBlocks, staleStamps } from "./stamp.js";
import { ownedSentences, renderedPages, renderedSummaries, summaryTextProblems } from "./summary-text.js";
import type { ConstructionRow, GrammarFile, SummaryTexts } from "./types.js";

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
  accept: ["zazozon vowurol."],
  reject: [],
  ...over,
});

const summaries = (over: Partial<SummaryTexts>): SummaryTexts => ({ judged: [], noise: [], pending: [], ...over });

/** A section whose sentences two files own: A lists the page and orders B's sentence between its own. */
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
      noise: [{ anchor: ENDS, says: "Cue: a stop.", why: "a memory cue" }],
      rendered: ["fixture.md"],
      order: [{ anchor: ENDS, order: ["end#mark", `ask (${B})`, "end#letter", "noise"] }],
    }),
  },
  { file: B, constructions: [row({ id: "ask", agentText: [{ anchor: ENDS, says: "A question takes one too." }, { anchor: ENDS, saidBy: `end#mark (${A})` }] })] },
];
const LINE =
  "<!-- Agent summary: End with a period. A question takes one too. `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} goes before it. Cue: a stop. -->";

/** The files with the first one's summaries, or its first row, changed. */
const withSummaries = (over: Partial<SummaryTexts>): GrammarFile[] => [{ ...FILES[0]!, summaries: { ...FILES[0]!.summaries!, ...over } }, FILES[1]!];
const withRow = (over: Partial<ConstructionRow>): GrammarFile[] => [{ ...FILES[0]!, constructions: [{ ...FILES[0]!.constructions![0]!, ...over }, FILES[0]!.constructions![1]!] }, FILES[1]!];
const messages = (files: GrammarFile[]) => summaryTextProblems(files).map((p) => `${p.entry}: ${p.message}`);

describe("a section two files own", () => {
  it("is ordered by the one list that names them all, each sentence with its tags", () => {
    assert.deepEqual(summaryTextProblems(FILES), []);
    assert.deepEqual(renderedSummaries("fixture.md", FILES), new Map([["ends", LINE]]));
  });

  it("fails a list that leaves out the other file's sentence, names one twice or names none", () => {
    assert.deepEqual(messages(withSummaries({ order: [{ anchor: ENDS, order: ["end#mark", "end#mark", "end#letter", "noise", "ask"] }] })), [
      `order ${ENDS}: names end#mark twice`,
      `order ${ENDS}: names ask, which owns no one sentence there`,
      `order ${ENDS}: leaves out ask (${B}), which owns a sentence there`,
    ]);
  });

  it("fails a second list, and one in a file that does not list the page", () => {
    const second: GrammarFile = { ...FILES[1]!, summaries: summaries({ order: [{ anchor: ENDS, order: [] }] }) };
    assert.deepEqual(messages([FILES[0]!, second]), [`order ${ENDS}: the section has an order list already: one list names every sentence of a section`]);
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
    assert.deepEqual(ownedSentences([{ file: A, constructions: [group] }]).map((s) => `${s.owner}: ${s.says}`), ["hinge: All of them.", "hinge.if: One of them."]);
  });

  it("come from a family row and a pair exception", () => {
    const file = {
      file: A,
      families: [{ family: "hinge", anchor: ENDS, agentText: [{ anchor: ENDS, says: "The family." }] }],
      pairExceptions: [{ over: "hinge", under: "stance.may", rules: "noRow", cite: { anchor: ENDS }, agentText: [{ anchor: ENDS, says: "The pair." }] }],
    } as unknown as GrammarFile;
    assert.deepEqual(ownedSentences([file]).map((s) => `${s.owner}: ${s.says}`), ["family hinge: The family.", "pair hinge/stance.may: The pair."]);
  });

  it("need a listed page, a name where an owner has two, and a shared sentence some row owns", () => {
    assert.deepEqual(messages(withSummaries({ rendered: [] })).filter((m) => m.startsWith("end#mark")), [`end#mark: ${ENDS}: owns summary text on a page that no file lists in \`summaries.rendered\``]);
    const unnamed = messages(withRow({ agentText: [{ anchor: ENDS, says: "One." }, { anchor: ENDS, says: "Two." }] }));
    assert.ok(unnamed.includes(`order ${ENDS}: two sentences there are end: give each a \`name\``), unnamed.join("\n"));
    assert.ok(unnamed.includes(`endToo: ${ENDS}: \`saidBy\` names end#mark, which is no one sentence a row owns there`), unnamed.join("\n"));
  });

  it("leave a listed page no quoted entry and no place in `judged`", () => {
    assert.deepEqual(messages(withSummaries({ judged: ["fixture.md"], pending: [{ anchor: ENDS, quote: "Nothing.", why: "no field" }] })), [
      "judged fixture.md: the page's summaries are rendered, so none is judged: take it out of `summaries.judged`",
      `pending ${ENDS}: the page's summaries are rendered: the entry owns its sentence with \`says\`, it quotes none`,
    ]);
  });
});

describe("the rendered summary line", () => {
  const listed = renderedPages(FILES);
  const blocks = renderBlocks(FILES[0]!, {}, listed);

  it("replaces the heading's line under its anchors and before its blocks, and is stable", () => {
    const { markdown, unplaced } = placeBlocks(PAGE, blocks, renderedSummaries("fixture.md", FILES));
    assert.deepEqual(unplaced, []);
    assert.deepEqual(markdown.split("\n").slice(2, 6), ["## Ends {#ends}", '<a id="old-ends"></a>', LINE, "<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)"]);
    assert.equal(placeBlocks(markdown, blocks, renderedSummaries("fixture.md", FILES)).markdown, markdown);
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
  const listed = renderedPages(FILES);
  const reworded = withRow({ agentText: [{ anchor: ENDS, name: "mark", says: "Close with a period." }] });
  const edited = PAGE.replace("Written by hand.", "Written otherwise.");
  const ctx = { by: "agent", date: "2026-12-23" } as const;

  it("on a listed page takes in the rows' owned text and leaves the summary line out of the prose hash", () => {
    const [block] = renderBlocks(FILES[0]!, {}, listed);
    const [changed] = renderBlocks(reworded[0]!, {}, listed);
    assert.notEqual(rowsHash(block!.content), rowsHash(changed!.content));
    const stamped = placeBlocks(PAGE, stampBlocks(PAGE, [block!], ctx)).markdown;
    assert.equal(staleStamps(stamped, [block!]).length, 0);
    assert.equal(staleStamps(stamped, [changed!]).length, 1);
    assert.equal(proseHash(edited, "ends", true), proseHash(PAGE, "ends", true));
  });

  it("on an unlisted page is as it was: no owned text in the rows hash, the summary in the prose hash", () => {
    const none = new Map<string, string[]>();
    const plain = renderBlocks({ file: A, constructions: FILES[0]!.constructions!.map(({ agentText: _, ...r }) => r) }, {}, none);
    const [block] = renderBlocks(FILES[0]!, {}, none);
    assert.equal(rowsHash(block!.content), rowsHash(plain[0]!.content));
    assert.notEqual(proseHash(edited, "ends"), proseHash(PAGE, "ends"));
  });
});

describe("the row check", () => {
  const tables = loadDefaultTables();
  const page = placeBlocks(PAGE, [], renderedSummaries("fixture.md", FILES)).markdown;
  const cites = (cite: ConstructionRow["cite"], files = withRow({ cite: cite! })) =>
    checkGrammarFiles(files, { tables, readPage: (p) => (p === "fixture.md" ? page : undefined) }).findings.filter((f) => f.kind === "cite").map((f) => f.message.split(":")[1]!.trim());

  it("fails a quote only the summary holds on a listed page, and not on another", () => {
    const quote = { anchor: ENDS, quote: "End with a period." };
    assert.deepEqual(cites(quote), ['only the agent summary holds "End with a period.", which is rendered from the rows']);
    assert.deepEqual(cites(quote, [{ file: A, constructions: [row({ cite: quote })] }]), []);
    assert.deepEqual(cites({ anchor: ENDS, quote: "A sentence ends in a period." }), []);
  });

  it("takes a cite with no quote only with a reason, and a reason only with no quote", () => {
    assert.deepEqual(cites({ anchor: ENDS, noQuote: "a row for a shape the page shows nowhere" }), []);
    assert.deepEqual(cites({ anchor: ENDS } as ConstructionRow["cite"]), ["the cite has no quote and no reason"]);
    assert.deepEqual(cites({ anchor: ENDS, noQuote: " " }), ["the `noQuote` reason is empty"]);
    assert.deepEqual(cites({ anchor: ENDS, quote: "A sentence ends in a period.", noQuote: "why" }), ["a cite with a quote gives a `noQuote` reason too"]);
  });
});
