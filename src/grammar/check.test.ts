import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/index.js";
import { badPlaceholders, checkGrammarFiles, coverage, normalizeQuote, type CoverageRegistries } from "./check.js";
import type { ConstructionRow, GrammarFile } from "./types.js";

const tables = loadDefaultTables();

const PAGE = ["# Fixture", "", "## Ends {#ends}", "", "A sentence *ends* in a", "period.", "", "## Other", "", "Nothing here.", ""].join("\n");
const readPage = (page: string) => (page === "fixture.md" ? PAGE : undefined);

const base: ConstructionRow = {
  id: "sentenceEndMark",
  shape: "word",
  status: "allowed",
  cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a period." },
  accept: ["zazozon vowurol."],
  reject: ["zazozon vowurol?"],
};

const fileWith = (...constructions: ConstructionRow[]): GrammarFile => ({ page: "fixture.md", file: "src/grammar/fixture.ts", constructions });
const check = (...rows: ConstructionRow[]) => checkGrammarFiles([fileWith(...rows)], { tables, readPage });

describe("grammar row check", () => {
  it("passes a row whose witnesses, pairs and cite hold", () => {
    const row: ConstructionRow = { ...base, same: [["zahelan dazozon vayebel.", "yal zahelan dazozon vayebel."]] };
    assert.deepEqual(check(row), { rows: 1, findings: [] });
  });

  it("reports nothing on no files", () => {
    assert.deepEqual(checkGrammarFiles([], { tables, readPage }), { rows: 0, findings: [] });
  });

  it("reports a reject that fails with another rejection id", () => {
    const { findings } = check({ ...base, reject: ["yael yal."] });
    assert.equal(findings.length, 1);
    assert.equal(findings[0]!.kind, "reject");
    assert.match(findings[0]!.message, /fails with polarOrder, not sentenceEndMark/);
  });

  it("takes a reject's own rejection id over the row's", () => {
    assert.deepEqual(check({ ...base, reject: [{ text: "yael yal.", rejection: "polarOrder" }] }).findings, []);
  });

  it("reports an accept that does not parse and a reject that parses", () => {
    const kinds = check({ ...base, accept: ["zazozon vowurol?"], reject: ["zazozon vowurol."] }).findings.map((f) => f.kind);
    assert.deepEqual(kinds, ["accept", "reject"]);
  });

  it("reports a cite quote the section no longer holds, and an anchor that resolves nowhere", () => {
    const quote = check({ ...base, cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a comma." } }).findings;
    assert.deepEqual(quote.map((f) => f.kind), ["cite"]);
    const anchor = check({ ...base, cite: { anchor: "fixture.md#gone", quote: "x" } }).findings;
    assert.match(anchor[0]!.message, /no such anchor/);
    const sibling = check({ ...base, cite: { anchor: "fixture.md#other", quote: "A sentence ends in a period." } }).findings;
    assert.equal(sibling.length, 1, "the quote is looked for in the anchor's section only");
  });

  it("compares a quote with whitespace and emphasis removed", () => {
    assert.equal(normalizeQuote("A *sentence*\n ends _here_."), "Asentenceendshere.");
  });

  it("reports a same pair that reads differently, and a differ pair that reads the same", () => {
    const same = check({ ...base, same: [["zazozon vowurol. zwozer vehohel.", "zazozon vowurol. zwuzer vehohel."]] }).findings;
    assert.deepEqual(same.map((f) => f.kind), ["same"]);
    const differ = check({ ...base, differ: [["zahelan dazozon vayebel.", "dazozon vayebel zahelan."]] }).findings;
    assert.deepEqual(differ.map((f) => f.kind), ["differ"]);
  });

  it("reports a solver template token shaped like a placeholder that the list lacks", () => {
    const solve = { takes: ["edge:hook"], rules: [{ head: "holds(c(Id), T[X])", body: ["fits(o(Id,Y), T@to)", "q(P1, …k)", "r(T[q])"], kind: "holds" as const }] };
    const { findings } = check({ ...base, solve });
    assert.deepEqual(findings.map((f) => f.message.split("`")[1]), ["o(Id,Y)", "T[q]"]);
  });

  it("leaves logic variables and the listed placeholders alone", () => {
    assert.deepEqual(badPlaceholders("holds(P, Q) :- c(Id,X), i(Id,k), T[a][b], N, G, Cond, Say"), []);
    assert.deepEqual(badPlaceholders("x(c( Id ))"), []);
    assert.deepEqual(badPlaceholders("y(Id@to, …j)"), ["Id@to", "…j"]);
  });
});

describe("grammar row coverage", () => {
  const registries: CoverageRegistries = {
    construction: [
      { id: "join.a", anchors: ["fixture.md#ends"] },
      { id: "join.b", anchors: ["elsewhere.md#x"] },
    ],
    rejection: [{ id: "sentenceEndMark", anchors: ["fixture.md#ends"] }],
    class: [
      { id: "joinSeries:a", anchors: ["fixture.md#ends"] },
      { id: "joinSeries:a", anchors: ["fixture.md#other"] },
    ],
    pair: [{ id: "hinge×say", anchors: ["elsewhere.md#y", "fixture.md#other"] }],
  };

  it("lists every id anchored on the page, once, with whether a row names it", () => {
    const file: GrammarFile = { ...fileWith(base), pairExceptions: [{ over: "say", under: "hinge", rules: "noRow", cite: { anchor: "fixture.md#other" } }] };
    assert.deepEqual(coverage("fixture.md", [file], registries), [
      { kind: "construction", id: "join.a", named: false },
      { kind: "rejection", id: "sentenceEndMark", named: true },
      { kind: "class", id: "joinSeries:a", named: false },
      { kind: "pair", id: "hinge×say", named: true },
    ]);
  });
});
