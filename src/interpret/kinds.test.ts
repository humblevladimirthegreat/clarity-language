import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { grammarHeadings } from "../lint/grammar-anchors.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { grammarFile } from "../repo-paths.js";
import { KIND_ROWS, NOT_STATED, statementKind, type StatementKind } from "./kinds.js";
import { readText } from "./read.js";

const tables = loadDefaultTables();

/** The kinds of the text's first reading. */
const kinds = (text: string): StatementKind[] => statementKind(readText(text, tables)[0]!);

describe("statementKind", () => {
  const cases: [string, StatementKind[]][] = [
    ["yel dar zazozon vayebel.", ["question"]],
    ["yol yal vowurol zawan.", ["norm"]],
    ["yor yal vowurol zawan.", ["norm"]],
    ["yol vowurol zawan.", ["task"]],
    ["zazozon vowurol hwovol.", ["requirement"]],
    ["zuwen thogem vozuyel.", ["decision"]],
    ["zazozon thalom vowurol.", ["wish"]],
    ["zahelan theyul vozuyel.", ["scenario"]],
    ["zalazun thugem vozuyel.", ["fact"]],
    ["zazozon vowurol.", ["fact"]],
    // Two kinds, force first; a command or prohibition covers its say word, which states none (permission-consent.md#say-words).
    ["yol yal vowurol zawan hwovol.", ["norm"]],
    ["yul yal zazozon davonal vobohal hwovul.", ["norm"]],
    ["yul yal zahelan vehohel hwuval.", ["norm"]],
    ["yul zazozon davonal vobohal hwovul.", ["task"]],
    ["yal yul zazozon davonal vobohal hwovul.", ["requirement"]],
    ["yel zazozon vowurol hwovol.", ["question", "requirement"]],
    // Answer 11: MAY, plan, attempt, `theyur` and `theyum` fit no kind.
    ["zalazun thomam dahelan vudurul.", ["other"]],
    ["zuwen thagom vowurol.", ["other"]],
    ["zazozon howam varuyol.", ["other"]],
    ["zahelan theyur vozuyel.", ["other"]],
    ["zazozon theyum vowurol.", ["other"]],
    // Decided by agent: a lone prohibition is a task, and `yul yal` a norm (more-turn-words.md#stacked-acts).
    ["yul vowurol zawan.", ["task"]],
    ["yul yal zayan dubogal vabuvul.", ["norm"]],
  ];
  it("gives each text's first reading its kinds", () => {
    assert.deepEqual(
      cases.map(([text]) => [text, kinds(text)]),
      cases,
    );
  });
});

describe("kind tables", () => {
  it("cite grammar heading ids", () => {
    const broken: string[] = [];
    for (const row of [...KIND_ROWS, ...NOT_STATED]) {
      assert.ok(row.anchors.length > 0, row.why);
      for (const anchor of row.anchors) {
        const [page, id] = anchor.split("#");
        const path = grammarFile(page!);
        if (!id || !existsSync(path) || !grammarHeadings(readFileSync(path, "utf8")).some((h) => h.id === id)) broken.push(anchor);
      }
    }
    assert.deepEqual(broken, []);
  });
});
