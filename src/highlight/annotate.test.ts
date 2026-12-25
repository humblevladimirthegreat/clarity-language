import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { readParse } from "../interpret/read.js";
import { createClassifyTables } from "../parse/classify.js";
import { tryParseWithTables } from "../parse/parse-core.js";
import { highlight, highlightReadings, type Annotation, type Stretch } from "./index.js";
import { wordRanges } from "./ranges.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** One line per annotation: its mark, the text it covers, and what it says, the text of each stretch quoted. */
function lines(text: string, annotations: Annotation[]): string[] {
  const at = (s: Stretch): string => `"${text.slice(s.range.start, s.range.end)}"`;
  return annotations.map((a) => {
    switch (a.mark) {
      case "fence":
        return `fence ${a.list} ${at(a)} ${a.series} ${a.open ? "open" : "closed"} depth ${a.depth}`;
      case "clauseFence":
        return `clauses ${at(a)} ${a.series} ${a.open ? "open" : "closed"} depth ${a.depth}: ${a.segments.map(at).join(" | ")}`;
      case "topic":
        return `topic ${a.opening} ${at(a)}: ${a.sentences.map(at).join(" | ")}`;
      case "pronoun":
        return `pronoun ${a.sort} ${at(a)} -> ${a.to.map(at).join(" | ")}`;
    }
  });
}

const show = (text: string): string[] => lines(text, highlight(text, tables));

describe("structure highlighting annotations", () => {
  it("draws each passage's fences, topics and pronoun links", () => {
    const cases: [string, string[]][] = [
      ["zazozon zalazun zal vowurol.", ['fence role "zazozon zalazun zal" a closed depth 0']],
      [
        "zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.",
        [
          'clauses "zazozon vowurol xel zalazun veruvol xal zahelan vezuvel" a closed depth 1: "zazozon vowurol xel zalazun veruvol" | "zahelan vezuvel"',
          'clauses "zazozon vowurol xel zalazun veruvol" e closed depth 0: "zazozon vowurol" | "zalazun veruvol"',
        ],
      ],
      [
        "thevemem zazozon vowurol xam zalazun veruvol.",
        ['clauses "thevemem zazozon vowurol xam zalazun veruvol" a open depth 0: "thevemem zazozon vowurol" | "zalazun veruvol"'],
      ],
      [
        "zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.",
        ['clauses "zalazun veruvol xel zahelan vezuvel" e closed depth 0: "zalazun veruvol" | "zahelan vezuvel"'],
      ],
      ["xal.", []],
      ["zahelan vowurol vul. vul.", ['fence verb "vowurol vul" u closed depth 0']],
      [
        "zazozon vayebel derl zalazun vowurol xel zahelan veruvol.",
        ['clauses "zalazun vowurol xel zahelan veruvol" e closed depth 0: "zalazun vowurol" | "zahelan veruvol"'],
      ],
      [
        "xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel.",
        ['topic introduce "xazozon": "zazozon vowurol"', 'topic clear "xavedam": "zodozel veruvol"', 'topic return "xazozor": "zazozon vehohel"'],
      ],
      [
        "zazozon zalazun zal vowurol. zwuzer vehohel.",
        ['fence role "zazozon zalazun zal" a closed depth 0', 'pronoun plain "zwuzer" -> "zazozon zalazun zal"'],
      ],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, show(text)]),
      cases,
    );
  });

  it("maps word ranges past a span, across sentences and through a SELF slot", () => {
    const text = "zSELFn zalazun zal vowurol. zahelan d[egoren alazun] vudurol.";
    const ranges = wordRanges(text, tables.inventory)!;
    assert.deepEqual(
      ranges.map((r) => text.slice(r.start, r.end)),
      ["zSELFn", "zalazun", "zal", "vowurol", "zahelan", "d[egoren alazun]", "vudurol"],
    );
    assert.deepEqual(show(text), [`fence role "${text.split(" ").slice(0, 3).join(" ")}" a closed depth 0`]);
  });

  it("draws nothing for a passage whose words do not map to its text", () => {
    const parsed = tryParseWithTables("zazozon zalazun zal vowurol.", tables)!;
    assert.deepEqual(highlightReadings("zazozon vowurol.", readParse(parsed, { tables }), tables.inventory), []);
  });
});
