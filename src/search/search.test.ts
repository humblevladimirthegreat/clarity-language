import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "../interpret/log.js";
import { standingOf } from "../interpret/standing.js";
import { compareHeadings, headingOf } from "./headings.js";
import { forceTally, search, type SearchFilters, type SearchResult } from "./search.js";

const tables = loadDefaultTables();

/**
 * One passage of the given sentences, one turn each, each said by a speaker of its own (`s0`, `s1`, …), so that no channel
 * carries from one sentence to the next (evidentiality.md#carry-forward).
 */
const passage = (...lines: string[]) => ({ id: "p", log: buildLog(lines.map((text, at) => ({ speaker: `s${at}`, at, text })), tables) });

const run = (query: string, lines: string[], filters?: SearchFilters): SearchResult => search(query, [passage(...lines)], { tables, ...(filters ? { filters } : {}) });

/** Each match as `heading | answer | sentence`. */
const rows = (r: SearchResult): string[] => r.headings.flatMap((g) => g.matches.map((m) => `${g.heading.title} | ${m.answer.map((a) => a.text).join(", ")} | ${m.sentence}`));

describe("structural search: headings", () => {
  // docs/meta/structural-search.md#headings: one heading per mode `standing.ts` gives a row, and *told by*, *held by*,
  // *content of*.
  const cases: [string, string, string][] = [
    ["asked", "yel zazozon vowurol.", "Asked"],
    ["directed", "yol zazozon vowurol.", "Directed"],
    ["supposed", "zalazun vudurul thohem blarl zazozon vowurol.", "Supposed"],
    ["conditional", "zazozon vowurol thohem blarl zalazun vezuyol.", "Conditional"],
    ["possible", "zazozon thomam vowurol.", "Possible"],
    ["aimed", "zazozon thalom vowurol.", "Aimed"],
    ["former", "zazozon huvum vowurol.", "Former"],
    ["ruled", "zazozon vowurol hwuvam.", "Ruled"],
    ["scoped", "zazozon vowurol ham.", "Scoped"],
    ["told by", "zazozon vowurol thebam blalazun.", "Told by alazun"],
    ["held by", "zazozon thebamalazun vowurol.", "Held by alazun"],
    ["ought", "zazozon vowurol thobathem.", "Ought to happen"],
    ["proposed", "zuwen vaern zazozon vowurol.", "Proposed"],
    ["disputed", "zuwen vuarn zazozon vowurol.", "Disputed"],
    ["denied", "zazozon vowurol hal.", "Denied"],
    ["denied by the speaker's own act", "zuwen vuorn zazozon vowurol.", "Denied"],
    ["denied past a period", "zuwen vuorn. zazozon vowurol.", "Denied"],
    ["denied by someone else", "zalazun vuorn zazozon vowurol.", "Denied, told by alazun"],
    ["disputed by someone else", "zalazun vuarn zazozon vowurol.", "Disputed, told by alazun"],
    ["stated by no one named", "varn zazozon vowurol.", "Told by someone"],
    ["content of a telling", "zalazun vezuyol darl zazozon vowurol.", "Content of ezuyol by alazun"],
    ["content of a knowing", "zalazun vanam darl zazozon vowurol.", "Content of anam by alazun"],
    ["content of a seeing", "zalazun vayebel darl zazozon vowurol.", "Content of ayebel by alazun"],
    ["content of a description", "gagugom zarl zazozon vowurol.", "Content of agugom"],
    ["asserted by the speaker's own act", "zuwen vaorn zazozon vowurol.", "Asserted"],
    ["asserted", "zazozon vowurol.", "Asserted"],
    // A clause join files each clause by what the join says of it (joins.md#clause-joins).
    ["a clause of an *and* join", "zodozel vodozel xal zazozon vowurol.", "Asserted"],
    ["a clause of an *or* join", "zodozel vodozel xel zazozon vowurol.", "Possible"],
    ["a clause of a *neither* join", "zodozel vodozel xul zazozon vowurol.", "Denied"],
    ["a clause of a rank join", "zazozon vowurol xol zodozel vodozel.", "Scoped"],
    // Nothing standing reads says which verbs are of saying, so a quote's words name no one, said or seen.
    ["the words of a quote", "zalazun d[zazozon vowurol] vezuyol.", "Told by someone"],
    ["the words of a quote seen", "zalazun d[zazozon vowurol] vayebel.", "Told by someone"],
  ];
  for (const [name, sentence, heading] of cases)
    it(`${name}: ${sentence}`, () => {
      const [row, ...more] = rows(run("yel zar vowurol.", [sentence]));
      assert.deepEqual([row?.replace(/\d+$/, "n"), more], [`${heading} | azozon | n`, []]);
    });

  it("an unsaid claim, inside a denied telling, has *unsaid* in its heading", () => {
    assert.deepEqual(rows(run("yel zar veruvol.", ["zazozon vezuyol vul balazun darl zodozel veruvol."])), ["Content of ezuyol by azozon, unsaid | odozel | 1"]);
  });

  it("an owner step then a mode step reads innermost first: Denied, told by azozon", () => {
    assert.deepEqual(rows(run("yel zar bazozon varal.", ["zahelan thebam blazozon bazozor varal hal."])), ["Denied, told by azozon | ahelan | 1"]);
  });

  it("orders Asserted, Denied, the owners, the modes in standing.ts order, Not settled last; a passage keeps its order within one", () => {
    const r = run("yel zar vowurol.", ["zanozel vowurol.", "zazozon thomam vowurol.", "yel zazozon vowurol.", "zalazun vowurol hal.", "zahelan vowurol thebam blalazun.", "zazozon vowurol.", "zalazun vowurol."]);
    assert.deepEqual(rows(r), [
      "Asserted | azozon | 6",
      "Asserted | alazun | 7",
      "Denied | alazun | 4",
      "Told by alazun | ahelan | 5",
      "Asked | azozon | 3",
      "Possible | azozon | 2",
      "Not settled | anozel | 1",
    ]);
  });

  it("an owner heading sorts before the mode headings beneath it", () => {
    const told = headingOf(standingOf(run("yel zar vowurol.", ["zazozon vowurol thebam blalazun."]).headings[0]!.matches[0]!.match.path));
    const deniedTold = headingOf(standingOf(run("yel zar bazozon varal.", ["zahelan thebam blazozon bazozor varal hal."]).headings[0]!.matches[0]!.match.path));
    assert.ok(compareHeadings(told, deniedTold) < 0);
  });

  it("Not settled: a frame no standing row holds, or a pair no rule orders, is never filed under Asserted", () => {
    const unknown = run("yel zar vowurol.", ["zanozel vowurol."]);
    assert.deepEqual(rows(unknown), ["Not settled | anozel | 1"]);
    const plain = run("yel zar vowurol.", ["zazozon vowurol thul."]).headings[0]!.matches[0]!.match.path;
    const frame = plain.frames[0]!.frame;
    const heading = headingOf(standingOf({ ...plain, unsettled: [[frame, frame]] }));
    assert.equal(heading.title, "Not settled");
    assert.equal(headingOf(standingOf(plain)).title, "Asserted");
  });

  it("evidence is a label, not a heading: unsourced hearsay is Asserted, by hearsay", () => {
    const [m] = run("yel zar vowurol.", ["zazozon vowurol thebam."]).headings.flatMap((g) => g.matches);
    assert.equal(m!.heading.title, "Asserted");
    assert.deepEqual(m!.evidenceLabels, ["by hearsay"]);
    assert.deepEqual(run("yel zar vowurol.", ["zazozon vowurol."]).headings[0]!.matches[0]!.evidenceLabels, ["evidence not stated"]);
  });
});

describe("structural search: answers", () => {
  it("a fill question returns the term each blank binds", () => {
    const r = run("yel zar bazozon varal.", ["zalazun bazozon varal.", "zazozon balazun varal."]);
    assert.equal(r.question, "fill");
    assert.deepEqual(r.headings[0]!.matches.map((m) => m.answer.map((a) => [a.at, a.text])), [[["z", "alazun"]]]);
  });

  it("a yes/no question returns whether any match exists, and under which headings", () => {
    const yes = run("yel zalazun bazozon varal.", ["zalazun bazozon varal hal.", "zalazun bazozon varal thohem blarl zazozon vudurul."]);
    assert.equal(yes.question, "yes-no");
    assert.equal(yes.any, true);
    assert.deepEqual(yes.headings.map((g) => g.heading.title), ["Denied", "Conditional"]);
    const no = run("yel zalazun bazozon varal.", ["zazozon balazun varal."]);
    assert.deepEqual([no.any, no.headings], [false, []]);
  });

  it("a match through a switch is labelled", () => {
    const r = run("yel zar bazozon varal.", ["zalazun zahelan zal bazozon varal."]);
    const m = r.headings.flatMap((g) => g.matches);
    assert.ok(m.length > 0 && m.every((x) => x.switchLabels.length === x.match.switches.length));
  });

  it("a sentence the interpreter does not read is listed under Not read, with what was not read", () => {
    const r = run("yel zar vowurol.", ["zazozon vowurol.", "qazozon vowurol."]);
    assert.deepEqual(rows(r), ["Asserted | azozon | 1"]);
    assert.equal(r.notRead.length, 1);
    assert.equal(r.notRead[0]!.text, "qazozon vowurol.");
    assert.ok(r.notRead[0]!.what[0]!.length > 0);
    const unknown = run("yel zar vowurol.", ["zanozel vowurol."]).notRead;
    assert.deepEqual(unknown.map((n) => n.text), ["zanozel vowurol."]);
    assert.match(unknown[0]!.what.join(), /unknownWord/);
  });
});

describe("structural search: filters and counts", () => {
  const lines = ["zazozon thevum vowurol.", "zalazun vowurol thebam.", "zahelan vowurol thebam blazozon.", "zazozon thebamalazun vowurol.", "zalazun huvum vowurol.", "zahelan vowurol."];

  it("counts each heading and tallies by owner, by hand, and in force against former", () => {
    const r = run("yel zar vowurol.", lines);
    assert.deepEqual(
      r.headings.map((g) => [g.heading.title, g.matches.length]),
      [["Asserted", 3], ["Told by azozon", 1], ["Held by alazun", 1], ["Former", 1]],
    );
    assert.deepEqual(r.tally.byOwner, { s0: 1, s1: 1, azozon: 1, alazun: 1, s4: 1, s5: 1 });
    assert.deepEqual(r.tally.byHand, { first: 1, report: 3, "not stated": 2 });
    assert.deepEqual(r.tally.byForce, { "in force": 5, former: 1, "in a stored plan": 0 });
  });

  it("labels a match in a stored plan as one, neither in force nor former", () => {
    const { id, log } = passage("yol vobohal balazun.", "yol vobohal balazun.");
    const planned = { id, log: { ...log, entries: log.entries.map((e, i) => (i ? e : { ...e, plan: true as const })) } };
    const r = search("yel vobohal balazun.", [planned], { tables });
    assert.deepEqual(r.headings.flatMap((g) => g.matches.map((m) => m.force)), ["in a stored plan", "in force"]);
    assert.equal(forceTally(r.tally), "in force 1, former 0, in a stored plan 1");
  });

  it("the source filter keeps the matches whose evidence gives that channel and hand", () => {
    assert.deepEqual(rows(run("yel zar vowurol.", lines, { source: { hand: "first" } })), ["Asserted | azozon | 1"]);
    assert.deepEqual(rows(run("yel zar vowurol.", lines, { source: { channel: "REPORTED" } })), ["Asserted | alazun | 2", "Told by azozon | ahelan | 3", "Held by alazun | azozon | 4"]);
  });

  it("the holder filter keeps what that holder commits to", () => {
    assert.deepEqual(rows(run("yel zar vowurol.", lines, { holder: "alazu" })), ["Held by alazun | azozon | 4"]);
    assert.deepEqual(rows(run("yel zar vowurol.", lines, { holder: "ahela" })), []);
  });
});
