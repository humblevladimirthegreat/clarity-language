/**
 * Number words and literal spans in the realizer, each checked on a sentence that reads back as written: a stance
 * number (frames-stance.ts, frames-number.ts), number blanks and an unnamed amount on **-r** (terms-blank.ts,
 * numbers.ts), a number word as a linker (link-linker.ts) or as the action (terms.ts `verbWord`), a cite in the verb
 * slot (terms-quote.ts) with its marks and editorial close (frames-span.ts), a literal term in a role and a name mention on
 * it (terms-literal.ts), a loan word on `/h/` (frames-span.ts), a reaction span or number and a call by a span (acts.ts), a tone mark on a span
 * (terms.ts), the statement act kept beside a cite (acts.ts), and a fraction after a noun with a range or as the
 * predicate (terms.ts, terms-thing.ts `endsBeforeFraction`, claim.ts).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project, type MeaningDetail } from "./meaning.js";
import { askedHNumberLeaf, hNumberLeaf } from "./numbers.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

/** Each text with what it realizes as: itself unless a second spelling is given. */
const CASES: readonly (readonly [string, string?])[] = [
  ["zazozon thruwul vehohel."],
  ["zalazun th+70 vowurol."],
  ["yel drar zazozon vayebel."],
  ["yel el blror zalazun vehohel."],
  ["xrowal zazozon vowurol."],
  ["xrowul zazozon vowurol."],
  ["zazozon vrawal."],
  ["zazozon v[vezohul]."],
  ["zahelan d@[onuren alazun] vozuyel."],
  ["zazozon d<kimchi> vayebel."],
  ["zalazun d^@<iPhone> vayebel."],
  ["zalazun d~[zazozon vozuyel] varuyol."],
  ["zazozon d[abezum#] vezuyol."],
  ["zazozon h<allegro> vowurol."],
  ["y<Wow>."],
  ["y@[azozon alazun]."],
  ["y~@[azozon alazun]."],
  ["yrobal zahelan vrobal."],
  ["yrowal."],
  ["yrobal yel zahelan vrobal."],
  ["zalazun ?d[azozon] vezuyol."],
  ["zazozon glegon d[onuren] vegugum."],
  // A statement act over a span is left out: it is never in a pair.
  ["yal zalazun v[vezohul].", "zalazun v[vezohul]."],
  // An unnamed amount on -r in a statement.
  ["yal dogozelx grar zazozon vayebel.", "zazozon dogozelx grar vayebel."],
  // A digitless number on -r on `/h/` and `/th/`: some amount in a statement, the blank in a fill-ask (evidentiality.md#hand-depth).
  ["zodozel hrar veruvol."],
  ["zalazun thebam thror vudurul."],
  ["yel zalazun thebam thror vudurul.", "yel zalazun vudurul thebam thror."],
  // A fraction right after a plain noun or a count (measures-and-percent.md#fractions): with a range after it, and as
  // the predicate of a lone subject; after a name, a minus number.
  ["zodozel grugel oel grazal vowurol."],
  ["zazozon dogozelx gruzal oel grawal vayebel."],
  ["zogozelx grugel."],
  ["zodozel grazal grugel."],
  ["zazozon grugel."],
];

describe("numbers and literal spans", () => {
  it("writes each sentence as it reads", () => {
    for (const [text, want = text] of CASES) assert.deepEqual(realized(text), [want], text);
  });
  it("writes a digitless /h/ number on -r as the blank when asked, else as some amount", () => {
    const detail: MeaningDetail = { kind: "adverb", key: "lexReading:number", values: { number: "+", marker: "+", ending: "resume" } };
    assert.deepEqual([askedHNumberLeaf(detail), hNumberLeaf(detail)], ["h-how-many", "h-some-amount"]);
  });
});
