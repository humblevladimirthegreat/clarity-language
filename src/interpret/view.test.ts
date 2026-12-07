import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ask } from "./ask.js";
import { buildLog, readQuestion, type Turn } from "./log.js";
import { framePath, readingTree } from "./match.js";
import { readText } from "./read.js";
import { askView, nameKey, partyEvidence, view, type Access, type PartyEvidence, type View } from "./view.js";
import { loadDefaultTables } from "../parse/index.js";

const tables = loadDefaultTables();

/** Turns in order, `at` their place. */
const turns = (...said: [speaker: string, text: string, witnesses?: Turn["witnesses"]][]): Turn[] =>
  said.map(([speaker, text, witnesses], at) => ({ speaker, at, text, ...(witnesses ? { witnesses } : {}) }));

/** A view in short: `turn:access<from` per entry. */
const short = (v: View): string[] => v.entries.map((e) => `${e.turn}:${e.access}<${e.from}`);

/** The evidence a party would mark for the text's `index`-th reading, had by `access` from `from`. */
function evidence(text: string, access: Access, from = "azozon", index = 0): PartyEvidence {
  const tree = readingTree(readText(text, tables));
  const reading = [...tree.keys()][index]!;
  return partyEvidence({ path: framePath(reading, tree) }, access, from);
}

const reported = (hand?: number): PartyEvidence => ({ kind: "added", channel: "REPORTED", source: "azozon", ...(hand === undefined ? {} : { hand }) });

describe("view: access", () => {
  it("said: the turn's speaker; addressed: the turn's own call, by its name word", () => {
    const log = buildLog(turns(["azozon", "yalazun. zalazun vowurol."]), tables);
    assert.deepEqual(short(view(log, "azozon")), ["0:said<azozon"]);
    assert.deepEqual(short(view(log, "alazun")), ["0:addressed<azozon"]);
    assert.deepEqual(short(view(log, "ahelan")), []);
  });

  it("addressed: the speaker's last call carries to the next turn; with two speakers so far and no call, the other one", () => {
    const called = buildLog(turns(["azozon", "yalazun."], ["ahelan", "zahelan vowurol."], ["azozon", "zalazun vowurol."]), tables);
    assert.deepEqual(short(view(called, "alazun")), ["0:addressed<azozon", "2:addressed<azozon"]);
    // The first turn has one speaker so far, so it names no addressee (D16 in log.ts).
    const two = buildLog(turns(["azozon", "zalazun vowurol."], ["alazun", "zazozon vowurol."], ["azozon", "zahelan vowurol."]), tables);
    assert.deepEqual(short(view(two, "alazun")), ["1:said<alazun", "2:addressed<azozon"]);
    assert.deepEqual(short(view(two, "azozon")), ["0:said<azozon", "1:addressed<alazun", "2:said<azozon"]);
  });

  it("calledAs maps a call's party to a speaker key; undefined reaches no one", () => {
    const log = buildLog(turns(["a", "yalazun. zalazun vowurol."]), tables);
    assert.deepEqual(short(view(log, "b", { calledAs: (t) => (nameKey(t) === "alazun" ? "b" : undefined) })), ["0:addressed<a"]);
    assert.deepEqual(short(view(log, "alazun", { calledAs: () => undefined })), []);
  });

  it("a log of three speakers with no call: once the third speaks, each turn is its speaker's alone", () => {
    const log = buildLog(
      turns(["azozon", "zazozon vowurol."], ["alazun", "zalazun vowurol."], ["ahelan", "zahelan vowurol."], ["azozon", "zodozel vowurol."]),
      tables,
    );
    // Turn 1 has two speakers so far, so it is Azozon's too; from turn 2 on, no one is named.
    assert.deepEqual(short(view(log, "azozon")), ["0:said<azozon", "1:addressed<alazun", "3:said<azozon"]);
    assert.deepEqual(short(view(log, "alazun")), ["1:said<alazun"]);
    assert.deepEqual(short(view(log, "ahelan")), ["2:said<ahelan"]);
  });

  it("collectives.md#vocatives-y: a group call reaches the named party only; an associate needs a witness entry", () => {
    const log = buildLog(turns(["alazun", "yazozonx. zalazun vowurol."]), tables);
    assert.deepEqual(short(view(log, "azozon")), ["0:addressed<alazun"]);
    assert.deepEqual(short(view(log, "ahelan")), []);
    const witnessed = buildLog(turns(["alazun", "yazozonx. zalazun vowurol.", [{ party: "ahelan", how: "heard" }]]), tables);
    assert.deepEqual(short(view(witnessed, "ahelan")), ["0:heard<alazun"]);
  });

  it("heard and saw: the host's witnesses; the strongest access wins", () => {
    const log = buildLog(
      turns(
        ["azozon", "yalazun. zalazun vowurol.", [{ party: "ahelan", how: "heard" }]],
        ["narrator", "zodozel vowurol.", [{ party: "abodun", how: "saw" }, { party: "narrator", how: "saw" }]],
      ),
      tables,
    );
    assert.deepEqual(short(view(log, "ahelan")), ["0:heard<azozon"]);
    assert.deepEqual(short(view(log, "abodun")), ["1:saw<narrator"]);
    assert.deepEqual(short(view(log, "narrator")), ["1:said<narrator"]);
  });
});

describe("partyEvidence: evidentiality.md#hand-depth", () => {
  it("said keeps the reading's own frames; saw is MEMORY", () => {
    assert.deepEqual(evidence("zazozon thugem vowurol.", "said"), { kind: "own" });
    assert.deepEqual(evidence("zazozon thugem vowurol.", "saw"), { kind: "added", channel: "MEMORY" });
  });

  it("a speaker's LIVE or MEMORY: REPORTED from the speaker, th#2", () => {
    assert.deepEqual(evidence("zazozon thugem vowurol.", "heard"), reported(2));
    assert.deepEqual(evidence("zazozon thevum vowurol.", "addressed"), reported(2));
  });

  it("REPORTED with th#N: one hand more; REPORTED alone: no hand number", () => {
    assert.deepEqual(evidence("zalazun thebam blazozon throdol vudurul.", "addressed"), reported(3));
    assert.deepEqual(evidence("zalazun thebam blazozon vudurul.", "addressed"), reported());
  });

  it("no channel, or a hand number with no channel: no hand number", () => {
    assert.deepEqual(evidence("zalazun vudurul.", "heard"), reported());
    assert.deepEqual(evidence("zalazun throdol vudurul.", "heard"), reported());
  });

  it("holder.md#what-the-holder-covers: a channel under a holder is the holder's, so no hand number", () => {
    assert.deepEqual(evidence("zalazun theyomazozon thugem vudurul.", "heard"), reported());
  });

  it("evidentiality.md#carry-forward: a carried channel counts as the speaker's", () => {
    assert.deepEqual(evidence("zalazun thugem vudurul. zalazun veruvol.", "heard", "azozon", 1), reported(2));
    assert.deepEqual(evidence("zalazun thebam blazozon vudurul. zalazun veruvol.", "heard", "azozon", 1), reported());
  });
});

describe("askView", () => {
  // Azozon, calling Alazun: *The book is at the box.* Azozon, calling Ahelan: *The book is at the table.*
  const log = buildLog(turns(["azozon", "yalazun. zanal el bubogal."], ["azozon", "yahelan. zanal el bedohel."]), tables);
  const where = readQuestion(log, "yel zanal el bar.", tables)[0]!;

  it("the whole log answers with both places; each addressee's view with the one they were told", () => {
    assert.deepEqual(
      ask(where, log).map((m) => log.entries.indexOf(m.entry!)),
      [0, 1],
    );
    const alazun = askView(where, view(log, "alazun"), log);
    assert.deepEqual(
      alazun.map((m) => [m.turn, m.access, m.from, m.evidence]),
      [[0, "addressed", "azozon", reported()]],
    );
    assert.deepEqual(
      askView(where, view(log, "ahelan"), log).map((m) => m.turn),
      [1],
    );
    assert.deepEqual(
      askView(where, view(log, "azozon"), log).map((m) => [m.turn, m.evidence.kind]),
      [
        [0, "own"],
        [1, "own"],
      ],
    );
    assert.deepEqual(askView(where, view(log, "abodun"), log), []);
  });

  it("the view is evidence for a belief, not a reading of one: no holder claim answers what Alazun thinks", () => {
    const thinks = readQuestion(log, "yel zanal theyomalazun el bar.", tables)[0]!;
    assert.deepEqual(askView(thinks, view(log, "alazun"), log), []);
  });
});
