/**
 * The structural search's acceptance test (docs/meta/structural-search.md#invariants), and its pronoun and topic
 * matches: a clause that names the query's thing by a pronoun, or inside a stretch whose topic it is, matches.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "../interpret/log.js";
import { stepWords } from "./headings.js";
import { search, type SearchResult } from "./search.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** One speaker's passage, one sentence a turn. */
const passage = (...lines: string[]) => ({ id: "p", log: buildLog(lines.map((text, at) => ({ speaker: "narrator", at, text })), tables) });

/** Each match as heading, steps, answer and sentence: the columns of the worked example's table. */
const table = (r: SearchResult): string[][] =>
  r.headings.flatMap((g) => g.matches.map((m) => [g.heading.title, m.steps.map(stepWords).join(", ") || "none", m.answer.map((a) => a.text).join(", "), String(m.sentence)]));

describe("structural search: the worked example", () => {
  // 1. Alazun paid Azozon yesterday. 2. Azozon says Ahelan never paid her. 3. If Ozemon pays her, Azozon will leave.
  // 4. I heard that Alazun paid her twice. 5. Azozon paid Alazun. Query: who paid Azozon?
  const lines = [
    ab("zalazun thevum blazurom grubal bazozon varal."),
    ab("zahelan thebam blazozon bazozor varal hal."),
    ab("zazozon vudurul thohem blarl zozemon bazozor varal."),
    ab("zalazun thebam bazozor varal hradol."),
    ab("zazozon balazun varal."),
  ];
  const r = search(ab("yel zar bazozon varal."), [passage(...lines)], { tables });

  it("files each payer under its heading; the reversed roles of sentence 5 do not match", () => {
    assert.deepEqual(table(r), [
      ["Asserted", "none", ab("alazun"), "1"],
      ["Asserted", "none", ab("alazun"), "4"],
      [ab("Denied, told by azozon", "azozon"), ab("told by azozon, denied", "azozon"), ab("ahelan"), "2"],
      ["Supposed", "supposed", ab("ozemon"), "3"],
    ]);
  });

  it("labels sentence 1 by memory alone: its offset *a day back* is no source (dated-channel.md#counting-from-now)", () => {
    assert.deepEqual(r.headings[0]!.matches[0]!.evidenceLabels, ["by memory"]);
  });

  it(ab("labels sentence 4 by hearsay, its *her* resolved to Azozon", "Azozon"), () => {
    const four = r.headings[0]!.matches[1]!;
    assert.deepEqual(four.evidenceLabels, ["by hearsay"]);
    assert.equal(four.hand, "report");
    assert.equal(r.notRead.length, 0);
  });
});

describe("structural search: pronouns and topics", () => {
  it("a clause naming the query's thing by a resume pronoun matches", () => {
    const r = search(ab("yel zar bazozon varal."), [passage(ab("zazozon vudurul."), ab("zalazun bazozor varal."))], { tables });
    assert.deepEqual(table(r), [["Asserted", "none", ab("alazun"), "2"]]);
  });

  it("a clause naming the topic by the topic pronoun matches, in the topic's own sentence or later in its stretch", () => {
    const same = search(ab("yel zar bazozon varal."), [passage(ab("xazozon zalazun balen varal."))], { tables });
    assert.deepEqual(table(same), [["Asserted", "none", ab("alazun"), "1"]]);
    const later = search(ab("yel zar bazozon varal."), [passage(ab("xazozon zazozon vudurul."), ab("zalazun balen varal."))], { tables });
    assert.deepEqual(table(later), [["Asserted", "none", ab("alazun"), "2"]]);
  });
});
