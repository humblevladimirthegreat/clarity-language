import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { readActions } from "./actions.js";
import { ask } from "./ask.js";
import { buildLog, readQuestion, type Turn } from "./log.js";
import { framePath, readingTree } from "./match.js";
import { readText } from "./read.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { accessShapes } from "./view-told.js";
import { askView, nameKey, partyEvidence, recall, view, type Access, type PartyEvidence, type View } from "./view.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Turns in order, `at` their place. */
const turns = (...said: [speaker: string, text: string, witnesses?: Turn["witnesses"]][]): Turn[] =>
  said.map(([speaker, text, witnesses], at) => ({ speaker, at, text, ...(witnesses ? { witnesses } : {}) }));

/** A view in short: `turn:access<from` per entry. */
const short = (v: View): string[] => v.entries.map((e) => `${e.turn}:${e.access}<${e.from}`);

/** The evidence a party would mark for the text's `index`-th reading, had by `access` from `from`. */
function evidence(text: string, access: Access, from: string = ab("azozon"), index = 0): PartyEvidence {
  const tree = readingTree(readText(text, tables));
  const reading = [...tree.keys()][index]!;
  return partyEvidence({ path: framePath(reading, tree) }, access, from);
}

const reported = (hand?: number): PartyEvidence => ({ kind: "added", channel: "REPORTED", source: ab("azozon"), ...(hand === undefined ? {} : { hand }) });

describe("view: access", () => {
  it("addressed: the speaker's last call carries to their next turn over another speaker's, ahead of the other-speaker default", () => {
    const called = buildLog(turns([ab("azozon"), ab("yalazun.")], [ab("ahelan"), ab("zahelan vowurol.")], [ab("azozon"), ab("zalazun vowurol.")]), tables);
    assert.deepEqual(short(view(called, ab("alazun"))), [ab("0:addressed<azozon", "azozon"), ab("2:addressed<azozon", "azozon")]);
  });

  it("calledAs maps a call's party to a speaker key; undefined reaches no one", () => {
    const log = buildLog(turns(["a", ab("yalazun. zalazun vowurol.")]), tables);
    assert.deepEqual(short(view(log, "b", { calledAs: (t) => (nameKey(t) === ab("alazun") ? "b" : undefined) })), ["0:addressed<a"]);
    assert.deepEqual(short(view(log, ab("alazun"), { calledAs: () => undefined })), []);
  });
});

describe("partyEvidence: evidentiality.md#hand-depth", () => {
  it("said keeps the reading's own frames, saw is MEMORY; else REPORTED from the speaker, one hand past the reading's channel", () => {
    const rows: [string, Parameters<typeof evidence>, PartyEvidence][] = [
      ["said", [ab("zazozon thugem vowurol."), "said"], { kind: "own" }],
      ["saw", [ab("zazozon thugem vowurol."), "saw"], { kind: "added", channel: "MEMORY" }],
      ["a speaker's LIVE: th#2", [ab("zazozon thugem vowurol."), "heard"], reported(2)],
      ["a speaker's MEMORY: th#2", [ab("zazozon thevum vowurol."), "addressed"], reported(2)],
      ["REPORTED with th#N: one hand more", [ab("zalazun thebam blazozon throdol vudurul."), "addressed"], reported(3)],
      ["REPORTED alone: no hand number", [ab("zalazun thebam blazozon vudurul."), "addressed"], reported()],
      ["no channel", [ab("zalazun vudurul."), "heard"], reported()],
      ["a hand number with no channel", [ab("zalazun throdol vudurul."), "heard"], reported()],
      ["holder.md#what-the-holder-covers: a channel under a holder is the holder's", [ab("zalazun theyomazozon thugem vudurul."), "heard"], reported()],
      ["evidentiality.md#carry-forward: a carried LIVE counts as the speaker's", [ab("zalazun thugem vudurul. zalazun veruvol."), "heard", ab("azozon"), 1], reported(2)],
      ["evidentiality.md#carry-forward: a carried REPORTED", [ab("zalazun thebam blazozon vudurul. zalazun veruvol."), "heard", ab("azozon"), 1], reported()],
    ];
    assert.deepEqual(
      rows.map(([what, args]) => [what, evidence(...args)]),
      rows.map(([what, , want]) => [what, want]),
    );
  });
});

describe("askView", () => {
  // Azozon, calling Alazun: *The book is at the box.* Azozon, calling Ahelan: *The book is at the table.*
  const log = buildLog(turns([ab("azozon"), ab("yalazun. zanal el blubogal.")], [ab("azozon"), ab("yahelan. zanal el bledohel.")]), tables);
  const where = readQuestion(log, ab("yel zanal el blar."), tables)[0]!;

  it("the whole log answers with both places; each addressee's view with the one they were told", () => {
    assert.deepEqual(
      ask(where, log).map((m) => log.entries.indexOf(m.entry!)),
      [0, 1],
    );
    const alazun = askView(where, view(log, ab("alazun")), log);
    assert.deepEqual(
      alazun.map((m) => [m.turn, m.access, m.from, m.evidence]),
      [[0, "addressed", ab("azozon"), reported()]],
    );
    assert.deepEqual(
      askView(where, view(log, ab("ahelan")), log).map((m) => m.turn),
      [1],
    );
    assert.deepEqual(
      askView(where, view(log, ab("azozon")), log).map((m) => [m.turn, m.evidence.kind]),
      [
        [0, "own"],
        [1, "own"],
      ],
    );
    assert.deepEqual(askView(where, view(log, ab("abodun")), log), []);
  });

  it(ab("the view is evidence for a belief, not a reading of one: no holder claim answers what Alazun thinks", "Alazun"), () => {
    const thinks = readQuestion(log, ab("yel zanal theyomalazun el blar."), tables)[0]!;
    assert.deepEqual(askView(thinks, view(log, ab("alazun")), log), []);
  });
});

describe("view: the access the text states (interpreter-hosts.md#knowledge-views)", () => {
  const actions = readActions(readFileSync(new URL("./fixtures/actions-wizard.txt", import.meta.url), "utf8"), tables);

  /** Each party's view of a one-turn narration, `turn:access<from@reading` per entry. */
  function told(text: string, parties = [ab("alazun"), ab("azozon"), ab("ahelan")]): Record<string, string[]> {
    const log = buildLog(turns(["nara", text]), tables);
    assert.deepEqual(log.rejected, [], text);
    return Object.fromEntries(parties.map((p) => [p, view(log, p, { actions }).entries.map((e) => `${e.turn}:${e.access}<${e.from}@${e.reading?.id}`)]));
  }

  it("the records give the verbs: tell's gives makes its b receiver hear the doer; see's call makes its doer the seer", () => {
    assert.deepEqual(
      accessShapes(actions).map((s) => [s.kind, s.doer, s.receiver ?? "", s.content.join()]),
      [
        ["see", ROLE.subject, "", ROLE.object],
        ["tell", ROLE.subject, ROLE.extraNoun, ROLE.object],
      ],
    );
  });

  it(ab("a telling's b receiver is told its darl or quoted content, a REPORTED source said it, a seeing's z doer saw it, each only when plain", "darl"), () => {
    const none = { [ab("alazun")]: [], [ab("azozon")]: [], [ab("ahelan")]: [] };
    const rows: [string, Record<string, string[]>][] = [
      // dependents.md#dependent-clauses: the receiver is told the darl content; the teller said it.
      [ab("zazozon vezuyol balazun darl zodozel veruvol."), { [ab("alazun")]: [ab("0:told<azozon@t:0.0/d", "azozon")], [ab("azozon")]: [ab("0:said<azozon@t:0.0/d", "azozon")], [ab("ahelan")]: [] }],
      // spans.md#writing: a quoted telling's parties come from its z and b roles.
      [ab("zazozon d[zodozel veruvol] vezuyol balazun."), { [ab("alazun")]: [ab("0:told<azozon@t:0.0/q1:0.0", "azozon")], [ab("azozon")]: [ab("0:said<azozon@t:0.0/q1:0.0", "azozon")], [ab("ahelan")]: [] }],
      // evidentiality.md#source: a REPORTED source said the claim.
      [ab("zalazun thebam blazozon vudurul."), { ...none, [ab("azozon")]: [ab("0:said<azozon@t:0.0", "azozon")] }],
      // evidentiality.md#hand-depth: a hand count after the source is transparent, so the source counts.
      [ab("zalazun thebam blazozon throdol vudurul."), { ...none, [ab("azozon")]: [ab("0:said<azozon@t:0.0", "azozon")] }],
      // dependents.md#dependent-clauses: a seeing's z doer saw the darl content.
      [ab("zazozon vayebel darl zalazun vowurol."), { ...none, [ab("azozon")]: ["0:saw<nara@t:0.0/d"] }],
      // A telling with no receiver gives only the teller's said.
      [ab("zazozon vezuyol darl zodozel veruvol."), { ...none, [ab("azozon")]: [ab("0:said<azozon@t:0.0/d", "azozon")] }],
      // A telling denied, MAY, under a holder, NOTIONAL, asked, commanded or supposed gives nothing.
      [ab("zazozon vezuyol vul balazun darl zodozel veruvol."), none],
      [ab("zazozon thomam vezuyol balazun darl zodozel veruvol."), none],
      [ab("zazozon thebamahelan vezuyol balazun darl zodozel veruvol."), none],
      [ab("zazozon theyum vezuyol balazun darl zodozel veruvol."), none],
      [ab("yel zazozon vezuyol balazun darl zodozel veruvol."), none],
      [ab("yol vezuyol balazun darl zodozel veruvol."), none],
      [ab("zahelan vowurol thohem blarl zazozon vezuyol balazun darl zodozel veruvol."), none],
      // A REPORTED source counts only with commitment yes (not MAY, asked, supposed or denied), and with no view step before its told step.
      [ab("zalazun thomam thebam blazozon vudurul."), none],
      [ab("yel zalazun thebam blazozon vudurul."), none],
      [ab("zahelan vowurol thohem blarl zalazun thebam blazozon vudurul."), none],
      [ab("zalazun thebam blazozon vudurul vul."), none],
      [ab("zalazun theyomahelan thebam blazozon vudurul."), none],
    ];
    assert.deepEqual(
      rows.map(([text]) => [text, told(text)]),
      rows,
    );
  });

  it("with no records, a telling gives no text access", () => {
    const log = buildLog(turns(["nara", ab("zazozon vezuyol balazun darl zodozel veruvol.")]), tables);
    assert.deepEqual(short(view(log, ab("alazun"))), []);
  });

  it("askView: the receiver has the content, REPORTED from the teller with the content's own channel, never the telling", () => {
    const log = buildLog(turns(["nara", ab("zazozon thugem vezuyol balazun darl zodozel thebam blahelan throdol veruvol.")]), tables);
    const alazun = view(log, ab("alazun"), { actions });
    const dog = readQuestion(log, ab("yel zodozel veruvol."), tables)[0]!;
    assert.deepEqual(
      askView(dog, alazun, log).map((m) => [m.turn, m.access, m.from, m.evidence]),
      [[0, "told", ab("azozon"), reported(3)]],
    );
    const tells = readQuestion(log, ab("yel zazozon vezuyol balazun."), tables)[0]!;
    assert.deepEqual(askView(tells, alazun, log), []);
    const plainTold = buildLog(turns(["nara", ab("zazozon thugem vezuyol balazun darl zodozel veruvol.")]), tables);
    assert.deepEqual(
      askView(dog, view(plainTold, ab("alazun"), { actions }), plainTold).map((m) => m.evidence),
      [reported()],
    );
  });
});

describe("askView: a pronoun bound into a turn the party missed", () => {
  // Azozon, calling Ahelan: *Alazun's cat is here.* Azozon, calling Alazun: *It is black.*
  const log = buildLog(turns([ab("azozon"), ab("yahelan. zogozel om blalazun vuzuvem.")], [ab("azozon"), ab("yalazun. zogozer vubulel.")]), tables);
  const black = readQuestion(log, ab("yel zogozel om blalazun vubulel."), tables)[0]!;

  it("the match stands on the log's binding, marked unseen with the antecedent's turn", () => {
    assert.deepEqual(
      askView(black, view(log, ab("alazun")), log).map((m) => [m.turn, m.access, m.unseen]),
      [[1, "addressed", [0]]],
    );
  });

  it("an antecedent the party has gives no mark", () => {
    assert.deepEqual(
      askView(black, view(log, ab("azozon")), log).map((m) => [m.turn, "unseen" in m]),
      [[1, false]],
    );
    const witnessed = buildLog(turns([ab("azozon"), ab("yahelan. zogozel om blalazun vuzuvem."), [{ party: ab("alazun"), how: "heard" }]], [ab("azozon"), ab("yalazun. zogozer vubulel.")]), tables);
    const heard = askView(readQuestion(witnessed, ab("yel zogozel om blalazun vubulel."), tables)[0]!, view(witnessed, ab("alazun")), witnessed);
    assert.deepEqual(
      heard.map((m) => [m.turn, m.unseen]),
      [[1, undefined]],
    );
  });
});

describe("recall: a view asked past the window", () => {
  const seen: Turn["witnesses"] = [{ party: ab("alazun"), how: "saw" }];
  const log = buildLog(
    [
      { speaker: "n", at: 0, text: ab("zazozon dogozol vowurol."), witnesses: seen, referents: { roles: { [ROLE.subject]: "azozo-1" }, named: ["azozo-1"] } },
      { speaker: "n", at: 1, text: ab("zahelan vowurol."), witnesses: seen },
      { speaker: "n", at: 2, text: ab("zahelan vuzuvem.") },
    ],
    tables,
    { window: 1 },
  );
  const walked = (text: string) => readQuestion(log, text, tables)[0]!;

  it("matches a turn that left the window, only for a party who has it, and hands the host its referents", () => {
    const who = walked(ab("yel zar vowurol."));
    assert.deepEqual(askView(who, view(log, ab("alazun")), log).map((m) => m.entry?.at), [1]);
    const got = recall(who, view(log, ab("alazun")), log, tables);
    assert.deepEqual(got.map((m) => [m.entry?.at, m.entry?.referents?.roles[ROLE.subject]]), [[0, "azozo-1"], [1, undefined]]);
    assert.deepEqual(recall(who, view(log, ab("ohelan")), log, tables), []);
  });
});
