import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { grammarHeadings } from "../lint/grammar-anchors.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { grammarFile } from "../repo-paths.js";
import { KIND_ROWS, NOT_STATED, statementKind, type StatementKind } from "./kinds.js";
import { readText } from "./read.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** The kinds of the text's first reading. */
const kinds = (text: string): StatementKind[] => statementKind(readText(text, tables)[0]!);

describe("statementKind", () => {
  const cases: [string, StatementKind[]][] = [
    [ab("yel dar zazozon vayebel."), ["question"]],
    [ab("yol yal vowurol zawan."), ["norm"]],
    [ab("yor yal vowurol zawan."), ["norm"]],
    [ab("yol vowurol zawan."), ["task"]],
    [ab("zazozon vowurol hwovol."), ["requirement"]],
    [ab("zuwen thogem vozuyel."), ["decision"]],
    [ab("zazozon thalom vowurol."), ["wish"]],
    [ab("zahelan theyul vozuyel."), ["scenario"]],
    [ab("zalazun thugem vozuyel."), ["fact"]],
    [ab("zazozon vowurol."), ["fact"]],
    // Two kinds, force first; a command or prohibition covers its say word, which states none (permission-consent.md#say-words).
    [ab("yol yal vowurol zawan hwovol."), ["norm"]],
    [ab("yul yal zazozon davonal vobohal hwovul."), ["norm"]],
    [ab("yul yal zahelan vehohel hwuval."), ["norm"]],
    [ab("yul zazozon davonal vobohal hwovul."), ["task"]],
    [ab("yal yul zazozon davonal vobohal hwovul."), ["requirement"]],
    [ab("yel zazozon vowurol hwovol."), ["question", "requirement"]],
    // Answer 11: MAY, plan, attempt, `theyur` and `theyum` fit no kind.
    [ab("zalazun thomam dahelan vudurul."), ["other"]],
    [ab("zuwen thagom vowurol."), ["other"]],
    [ab("zazozon howam varuyol."), ["other"]],
    [ab("zahelan theyur vozuyel."), ["other"]],
    [ab("zazozon theyum vowurol."), ["other"]],
    // Decided by agent: a lone prohibition is a task, and `yul yal` a norm (more-turn-words.md#stacked-acts).
    [ab("yul vowurol zawan."), ["task"]],
    [ab("yul yal zayan dubogal vabuvul."), ["norm"]],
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
