import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildLog, readQuestion } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import type { Term } from "../interpret/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { linkLayer, type LinkLayer, type Source } from "./links.js";

const tables = loadDefaultTables();
const layer = (text: string): LinkLayer => linkLayer(readText(text, tables));

/** A source as text: a reading id as it is, a word by its spelling, a term by its head word or word. */
function name(source: Source): string {
  if (typeof source === "string") return source;
  if ("raw" in source && typeof source.raw === "string") return source.raw;
  const term = source as Term;
  if (term.kind === "thing") return term.head.raw;
  if ("word" in term) return term.word.raw;
  return `<${term.kind}>`;
}

const links = (text: string): string[] => layer(text).links.map((l) => `${l.kind} ${name(l.from)} -> ${name(l.to)}`);
const shared = (text: string): string[] => layer(text).shared.map((s) => `${name(s.join)} [${s.items.map(name).join(" ")}] ${s.badge}`);
const pairs = (text: string): string[] => layer(text).pairs.map((p) => `${p.marker}: ${p.members.map(name).join(" ")}`);

describe("linkLayer", () => {
  it("draws each link kind from its source to its target", () => {
    const table: [string, string, string[]][] = [
      ["a pronoun to its antecedent in an earlier sentence", "zazozon vowurol. zwuzer vehohel.", ["anaphor zwuzer -> zazozon"]],
      [
        "a tag recall to the word the tag named",
        "zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol.",
        ["anaphor dwar -> zodozel", "anaphor zwar -> zodozel"],
      ],
      ["a reply that fills a fill-ask to the blank it answers", "yel zar vowurol. zazozon zahelan zal.", ["answer t:1.0 -> zar"]],
      ["a stand-in vowel to the clause it points back to", "zazozon vowurol. yel zarth gobatham blawan.", ["standInBack zarth -> t:0.0"]],
      [
        "each linker to the sentence before, and not the first, which has none",
        "xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel.",
        ["linker t:0.1 -> t:0.0", "linker t:0.2 -> t:0.1"],
      ],
      ["a later bare statement to the reading that set the holder it carries", "zalazun theyomazozon vudurul. zalazun vehohel.", ["carriedFrame t:0.1 -> t:0.0"]],
      ["a link that points back into its own (one) reading, kept", "zahelan vozuyel thobathel blwuzor.", ["anaphor blwuzor -> zahelan"]],
      [
        "links in nested readings",
        "zazozon vehohel thahum blarl zalazun vowurol halam blarl zahelan vezuvel.",
        ["standIn blarl -> t:0.0/d", "standIn blarl -> t:0.0/d/d"],
      ],
    ];
    for (const [what, text, want] of table) assert.deepEqual(links(text), want, what);
  });

  it("puts a SHARED word on its join with the distribute or collective role as the badge, none for joined verbs' argument", () => {
    const table: [string, string[]][] = [
      ["zodozel zogozel zal garolem.", ["zal [garolem] distribute"]],
      ["zodozel zogozel zal garolemx.", ["zal [garolemx] collective"]],
      ["zazozon vugudol vozedal val dabedal.", ["val [dabedal] "]],
    ];
    for (const [text, want] of table) assert.deepEqual(shared(text), want, text);
  });

  it("numbers respectively pairs from 1 in text order, once when both lists carry wubam", () => {
    const expected = ["1: zazozon dogozel", "2: zalazun dodozel"];
    assert.deepEqual(pairs("zazozon zalazun zal dogozel dodozel wubam dal vayebel."), expected);
    assert.deepEqual(pairs("zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel."), expected);
  });

  it("links a NOTIONAL question to the supposition it asks inside", () => {
    const log = buildLog([{ speaker: "a", at: 0, text: "zazozon theyum vowurol." }], tables);
    const question = readQuestion(log, "yel theyum vozuyel zazozon.", tables);
    const drawn = linkLayer([...log.readings, ...question]).links.map((l) => `${l.kind} ${name(l.from)} -> ${name(l.to)}`);
    assert.deepEqual(drawn, ["supposition q:1.0 -> t:0.0"]);
  });

  it("throws on a link kind it does not know, never dropping the link", () => {
    const readings = readText("zazozon vowurol. zwuzer vehohel.", tables);
    const link = readings.flatMap((r) => r.links).find((l) => l.kind === "anaphor") ?? assert.fail("no anaphor link");
    Object.assign(link, { kind: "bogus" });
    assert.throws(() => linkLayer(readings), /unexpected link kind: "bogus"/);
  });
});
