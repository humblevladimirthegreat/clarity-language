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
import { ab } from "../ageben-marks.js";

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
      [ab("zazozon zalazun zal vowurol."), [ab('fence role "zazozon zalazun zal" a closed depth 0', "zazozon zalazun zal")]],
      [
        ab("zazozon vowurol xel zalazun veruvol xal zahelan vezuvel."),
        [
          ab('clauses "zazozon vowurol xel zalazun veruvol xal zahelan vezuvel" a closed depth 1: "zazozon vowurol xel zalazun veruvol" | "zahelan vezuvel"', "zazozon vowurol xel zalazun veruvol xal zahelan vezuvel", "zazozon vowurol xel zalazun veruvol", "zahelan vezuvel"),
          ab('clauses "zazozon vowurol xel zalazun veruvol" e closed depth 0: "zazozon vowurol" | "zalazun veruvol"', "zazozon vowurol xel zalazun veruvol", "zazozon vowurol", "zalazun veruvol"),
        ],
      ],
      [
        ab("thevemem zazozon vowurol xam zalazun veruvol."),
        [ab('clauses "thevemem zazozon vowurol xam zalazun veruvol" a open depth 0: "thevemem zazozon vowurol" | "zalazun veruvol"', "thevemem zazozon vowurol xam zalazun veruvol", "thevemem zazozon vowurol", "zalazun veruvol")],
      ],
      [
        ab("zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel."),
        [ab('clauses "zalazun veruvol xel zahelan vezuvel" e closed depth 0: "zalazun veruvol" | "zahelan vezuvel"', "zalazun veruvol xel zahelan vezuvel", "zalazun veruvol", "zahelan vezuvel")],
      ],
      [ab("xal."), []],
      [ab("zahelan vowurol vul. vul."), [ab('fence verb "vowurol vul" u closed depth 0', "vowurol vul")]],
      [
        ab("zazozon vayebel derl zalazun vowurol xel zahelan veruvol."),
        [ab('clauses "zalazun vowurol xel zahelan veruvol" e closed depth 0: "zalazun vowurol" | "zahelan veruvol"', "zalazun vowurol xel zahelan veruvol", "zalazun vowurol", "zahelan veruvol")],
      ],
      [
        ab("xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel."),
        [ab('topic introduce "xazozon": "zazozon vowurol"', "xazozon", "zazozon vowurol"), ab('topic clear "xavedam": "zodozel veruvol"', "xavedam", "zodozel veruvol"), ab('topic return "xazozor": "zazozon vehohel"', "xazozor", "zazozon vehohel")],
      ],
      [
        ab("zazozon zalazun zal vowurol. zwuzer vehohel."),
        [ab('fence role "zazozon zalazun zal" a closed depth 0', "zazozon zalazun zal"), ab('pronoun plain "zwuzer" -> "zazozon zalazun zal"', "zwuzer", "zazozon zalazun zal")],
      ],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, show(text)]),
      cases,
    );
  });

  it("maps word ranges past a span, across sentences and through a SELF slot", () => {
    const text = ab("zSELFn zalazun zal vowurol. zahelan d[egoren alazun] vudurol.");
    const ranges = wordRanges(text, tables.inventory)!;
    assert.deepEqual(
      ranges.map((r) => text.slice(r.start, r.end)),
      [ab("zSELFn"), ab("zalazun"), ab("zal"), ab("vowurol"), ab("zahelan"), ab("d[egoren alazun]", "egoren alazun"), ab("vudurol")],
    );
    assert.deepEqual(show(text), [`fence role "${text.split(" ").slice(0, 3).join(" ")}" a closed depth 0`]);
  });

  it("draws nothing for a passage whose words do not map to its text", () => {
    const parsed = tryParseWithTables(ab("zazozon zalazun zal vowurol."), tables)!;
    assert.deepEqual(highlightReadings(ab("zazozon vowurol."), readParse(parsed, { tables }), tables.inventory), []);
  });
});
