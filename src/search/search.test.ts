import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "../interpret/log.js";
import { standingOf } from "../interpret/standing.js";
import { compareHeadings, headingOf } from "./headings.js";
import { forceTally, search, type SearchFilters, type SearchResult } from "./search.js";
import { ab } from "../ageben-marks.js";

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
    ["asked", ab("yel zazozon vowurol."), "Asked"],
    ["directed", ab("yol zazozon vowurol."), "Directed"],
    ["supposed", ab("zalazun vudurul thohem blarl zazozon vowurol."), "Supposed"],
    ["conditional", ab("zazozon vowurol thohem blarl zalazun vezuyol."), "Conditional"],
    ["possible", ab("zazozon thomam vowurol."), "Possible"],
    ["aimed", ab("zazozon thalom vowurol."), "Aimed"],
    ["former", ab("zazozon huvum vowurol."), "Former"],
    ["ruled", ab("zazozon vowurol hwuvam."), "Ruled"],
    ["scoped", ab("zazozon vowurol ham."), "Scoped"],
    ["told by", ab("zazozon vowurol thebam blalazun."), ab("Told by alazun", "alazun")],
    ["held by", ab("zazozon thebamalazun vowurol."), ab("Held by alazun", "alazun")],
    ["ought", ab("zazozon vowurol thobathem."), "Ought to happen"],
    ["proposed", ab("zuwen vaern zazozon vowurol."), "Proposed"],
    ["disputed", ab("zuwen vuarn zazozon vowurol."), "Disputed"],
    ["denied", ab("zazozon vowurol hal."), "Denied"],
    ["denied by the speaker's own act", ab("zuwen vuorn zazozon vowurol."), "Denied"],
    ["denied past a period", ab("zuwen vuorn. zazozon vowurol."), "Denied"],
    ["denied by someone else", ab("zalazun vuorn zazozon vowurol."), ab("Denied, told by alazun", "alazun")],
    ["disputed by someone else", ab("zalazun vuarn zazozon vowurol."), ab("Disputed, told by alazun", "alazun")],
    ["stated by no one named", ab("varn zazozon vowurol."), "Told by someone"],
    ["content of a telling", ab("zalazun vezuyol darl zazozon vowurol."), ab("Content of ezuyol by alazun", "ezuyol", "alazun")],
    ["content of a knowing", ab("zalazun vanam darl zazozon vowurol."), ab("Content of anam by alazun", "anam", "alazun")],
    ["content of a seeing", ab("zalazun vayebel darl zazozon vowurol."), ab("Content of ayebel by alazun", "ayebel", "alazun")],
    ["content of a description", ab("gagugom zarl zazozon vowurol."), ab("Content of agugom", "agugom")],
    ["asserted by the speaker's own act", ab("zuwen vaorn zazozon vowurol."), "Asserted"],
    ["asserted", ab("zazozon vowurol."), "Asserted"],
    // A clause join files each clause by what the join says of it (joins.md#clause-joins).
    ["a clause of an *and* join", ab("zodozel vodozel xal zazozon vowurol."), "Asserted"],
    ["a clause of an *or* join", ab("zodozel vodozel xel zazozon vowurol."), "Possible"],
    ["a clause of a *neither* join", ab("zodozel vodozel xul zazozon vowurol."), "Denied"],
    ["a clause of a rank join", ab("zazozon vowurol xol zodozel vodozel."), "Scoped"],
    // Nothing standing reads says which verbs are of saying, so a quote's words name no one, said or seen.
    ["the words of a quote", ab("zalazun d[zazozon vowurol] vezuyol."), "Told by someone"],
    ["the words of a quote seen", ab("zalazun d[zazozon vowurol] vayebel."), "Told by someone"],
  ];
  for (const [name, sentence, heading] of cases)
    it(`${name}: ${sentence}`, () => {
      const [row, ...more] = rows(run(ab("yel zar vowurol."), [sentence]));
      assert.deepEqual([row?.replace(/\d+$/, "n"), more], [ab(`${heading} | azozon | n`, "azozon"), []]);
    });

  it("an unsaid claim, inside a denied telling, has *unsaid* in its heading", () => {
    assert.deepEqual(rows(run(ab("yel zar veruvol."), [ab("zazozon vezuyol vul balazun darl zodozel veruvol.")])), [ab("Content of ezuyol by azozon, unsaid | odozel | 1", "ezuyol", "azozon", "odozel")]);
  });

  it(ab("an owner step then a mode step reads innermost first: Denied, told by azozon", "azozon"), () => {
    assert.deepEqual(rows(run(ab("yel zar bazozon varal."), [ab("zahelan thebam blazozon bazozor varal hal.")])), [ab("Denied, told by azozon | ahelan | 1", "azozon", "ahelan")]);
  });

  it("orders Asserted, Denied, the owners, the modes in standing.ts order, Not settled last; a passage keeps its order within one", () => {
    const r = run(ab("yel zar vowurol."), [ab("zanozel vowurol."), ab("zazozon thomam vowurol."), ab("yel zazozon vowurol."), ab("zalazun vowurol hal."), ab("zahelan vowurol thebam blalazun."), ab("zazozon vowurol."), ab("zalazun vowurol.")]);
    assert.deepEqual(rows(r), [
      ab("Asserted | azozon | 6", "azozon"),
      ab("Asserted | alazun | 7", "alazun"),
      ab("Denied | alazun | 4", "alazun"),
      ab("Told by alazun | ahelan | 5", "alazun", "ahelan"),
      ab("Asked | azozon | 3", "azozon"),
      ab("Possible | azozon | 2", "azozon"),
      ab("Not settled | anozel | 1", "anozel"),
    ]);
  });

  it("an owner heading sorts before the mode headings beneath it", () => {
    const told = headingOf(standingOf(run(ab("yel zar vowurol."), [ab("zazozon vowurol thebam blalazun.")]).headings[0]!.matches[0]!.match.path));
    const deniedTold = headingOf(standingOf(run(ab("yel zar bazozon varal."), [ab("zahelan thebam blazozon bazozor varal hal.")]).headings[0]!.matches[0]!.match.path));
    assert.ok(compareHeadings(told, deniedTold) < 0);
  });

  it("Not settled: a frame no standing row holds, or a pair no rule orders, is never filed under Asserted", () => {
    const unknown = run(ab("yel zar vowurol."), [ab("zanozel vowurol.")]);
    assert.deepEqual(rows(unknown), [ab("Not settled | anozel | 1", "anozel")]);
    const plain = run(ab("yel zar vowurol."), [ab("zazozon vowurol thul.")]).headings[0]!.matches[0]!.match.path;
    const frame = plain.frames[0]!.frame;
    const heading = headingOf(standingOf({ ...plain, unsettled: [[frame, frame]] }));
    assert.equal(heading.title, "Not settled");
    assert.equal(headingOf(standingOf(plain)).title, "Asserted");
  });

  it("evidence is a label, not a heading: unsourced hearsay is Asserted, by hearsay", () => {
    const [m] = run(ab("yel zar vowurol."), [ab("zazozon vowurol thebam.")]).headings.flatMap((g) => g.matches);
    assert.equal(m!.heading.title, "Asserted");
    assert.deepEqual(m!.evidenceLabels, ["by hearsay"]);
    assert.deepEqual(run(ab("yel zar vowurol."), [ab("zazozon vowurol.")]).headings[0]!.matches[0]!.evidenceLabels, ["evidence not stated"]);
  });
});

describe("structural search: answers", () => {
  it("a fill question returns the term each blank binds", () => {
    const r = run(ab("yel zar bazozon varal."), [ab("zalazun bazozon varal."), ab("zazozon balazun varal.")]);
    assert.equal(r.question, "fill");
    assert.deepEqual(r.headings[0]!.matches.map((m) => m.answer.map((a) => [a.at, a.text])), [[["z", ab("alazun")]]]);
  });

  it("a yes/no question returns whether any match exists, and under which headings", () => {
    const yes = run(ab("yel zalazun bazozon varal."), [ab("zalazun bazozon varal hal."), ab("zalazun bazozon varal thohem blarl zazozon vudurul.")]);
    assert.equal(yes.question, "yes-no");
    assert.equal(yes.any, true);
    assert.deepEqual(yes.headings.map((g) => g.heading.title), ["Denied", "Conditional"]);
    const no = run(ab("yel zalazun bazozon varal."), [ab("zazozon balazun varal.")]);
    assert.deepEqual([no.any, no.headings], [false, []]);
  });

  it("a match through a switch is labelled", () => {
    const r = run(ab("yel zar bazozon varal."), [ab("zalazun zahelan zal bazozon varal.")]);
    const m = r.headings.flatMap((g) => g.matches);
    assert.ok(m.length > 0 && m.every((x) => x.switchLabels.length === x.match.switches.length));
  });

  it("a sentence the interpreter does not read is listed under Not read, with what was not read", () => {
    const r = run(ab("yel zar vowurol."), [ab("zazozon vowurol."), ab("qazozon vowurol.", "vowurol")]);
    assert.deepEqual(rows(r), [ab("Asserted | azozon | 1", "azozon")]);
    assert.equal(r.notRead.length, 1);
    assert.equal(r.notRead[0]!.text, ab("qazozon vowurol.", "vowurol"));
    assert.ok(r.notRead[0]!.what[0]!.length > 0);
    const unknown = run(ab("yel zar vowurol."), [ab("zanozel vowurol.")]).notRead;
    assert.deepEqual(unknown.map((n) => n.text), [ab("zanozel vowurol.")]);
    assert.match(unknown[0]!.what.join(), /unknownWord/);
  });
});

describe("structural search: filters and counts", () => {
  const lines = [ab("zazozon thevum vowurol."), ab("zalazun vowurol thebam."), ab("zahelan vowurol thebam blazozon."), ab("zazozon thebamalazun vowurol."), ab("zalazun huvum vowurol."), ab("zahelan vowurol.")];

  it("counts each heading and tallies by owner, by hand, and in force against former", () => {
    const r = run(ab("yel zar vowurol."), lines);
    assert.deepEqual(
      r.headings.map((g) => [g.heading.title, g.matches.length]),
      [["Asserted", 3], [ab("Told by azozon", "azozon"), 1], [ab("Held by alazun", "alazun"), 1], ["Former", 1]],
    );
    assert.deepEqual(r.tally.byOwner, { s0: 1, s1: 1, [ab("azozon")]: 1, [ab("alazun")]: 1, s4: 1, s5: 1 });
    assert.deepEqual(r.tally.byHand, { first: 1, report: 3, "not stated": 2 });
    assert.deepEqual(r.tally.byForce, { "in force": 5, former: 1, "in a stored plan": 0 });
  });

  it("labels a match in a stored plan as one, neither in force nor former", () => {
    const { id, log } = passage(ab("yol vobohal balazun."), ab("yol vobohal balazun."));
    const planned = { id, log: { ...log, entries: log.entries.map((e, i) => (i ? e : { ...e, plan: true as const })) } };
    const r = search(ab("yel vobohal balazun."), [planned], { tables });
    assert.deepEqual(r.headings.flatMap((g) => g.matches.map((m) => m.force)), ["in a stored plan", "in force"]);
    assert.equal(forceTally(r.tally), "in force 1, former 0, in a stored plan 1");
  });

  it("the source filter keeps the matches whose evidence gives that channel and hand", () => {
    assert.deepEqual(rows(run(ab("yel zar vowurol."), lines, { source: { hand: "first" } })), [ab("Asserted | azozon | 1", "azozon")]);
    assert.deepEqual(rows(run(ab("yel zar vowurol."), lines, { source: { channel: "REPORTED" } })), [ab("Asserted | alazun | 2", "alazun"), ab("Told by azozon | ahelan | 3", "azozon", "ahelan"), ab("Held by alazun | azozon | 4", "alazun", "azozon")]);
  });

  it("the holder filter keeps what that holder commits to", () => {
    assert.deepEqual(rows(run(ab("yel zar vowurol."), lines, { holder: "alazu" })), [ab("Held by alazun | azozon | 4", "alazun", "azozon")]);
    assert.deepEqual(rows(run(ab("yel zar vowurol."), lines, { holder: "ahela" })), []);
  });
});
