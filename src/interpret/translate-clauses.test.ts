import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const program = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;

describe("translate: a reported question (fill-ask-roles.md#blank-in-dependent)", () => {
  it("a blank under `derl` stays open in the content: `cl(e,owuro(z(blank)))`", async () => {
    const t = program("zazozon vanam derl zar vowurol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ana_m\(z\(azozo\),d\(cl\(e,owuro\(z\(blank\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon vanam derl zar vowurol."], "zazozon vanam derl zar vowurol."), "yes");
    // The blank is the inner question's, so it asks for no one: knowing whether Alazun walks is not knowing who does.
    for (const asked of ["zazozon vanam derl zar vowurol.", "zazozon vanam derl zalazun var."]) assert.equal(await ask(["zazozon vanam derl zalazun vowurol."], asked), "unknown", asked);
    assert.equal(await ask(["zalazun vanam derl dogozelx gradol zazozon vayebel."], "zalazun vanam derl dogozelx grar zazozon vayebel."), "unknown");
  });
});

describe("translate: an `-rn` noun keeps its kind of content (stand-in-roles.md#speech-act-verbs)", () => {
  const SERIES = ["a", "e", "o", "u", "ao", "uo", "ae", "ue", "ua"];

  it("each of the nine nouns wraps its clause in `sa(V, cl(S))`, in `/z/`, `/d/` and `/b/`", () => {
    for (const series of SERIES) {
      const act = (role: string) => onEnding(`${role}${series}`, ENDING.standInNamed);
      const inner = `sa(${series},cl(ehohe(z(ahela))))`;
      const cases: [string, string][] = [
        [`gagugom ${act("z")} zahelan vehohel.`, `holds(isa(${inner},agugo_m))`],
        [`zazozon vayebel ${act("d")} zahelan vehohel.`, `holds(ayebe(z(azozo),d(${inner})))`],
        [`zazozon vezuyol ${act("b")} zahelan vehohel.`, `holds(ezuyo(z(azozo),b(${inner})))`],
      ];
      for (const [text, head] of cases) {
        const t = program(text);
        assert.deepEqual(t.left, [], text);
        assert.ok(t.program.includes(`${head} :- on("t:0.0").`), `${text}: ${head}`);
      }
    }
  });

  it("`darl` and an `-rn` verb keep the bare clause term", () => {
    assert.match(program("zazozon vayebel darl zahelan vehohel.").program, /^holds\(ayebe\(z\(azozo\),d\(cl\(ehohe\(z\(ahela\)\)\)\)\)\) :- /m);
    assert.match(program("zazozon vaorn zahelan vehohel.").program, /^holds\(vaorn\(z\(azozo\),d\(cl\(ehohe\(z\(ahela\)\)\)\)\)\) :- /m);
  });

  it("a confirmation is no denial, a statement no plain clause, in the object and in the subject", async () => {
    const seen = "zazozon vayebel daorn zahelan vehohel.";
    assert.equal(await ask([seen], seen), "yes");
    assert.equal(await ask([seen], "zazozon vayebel duorn zahelan vehohel."), "unknown");
    assert.equal(await ask(["zazozon vayebel darn zahelan vehohel."], "zazozon vayebel darl zahelan vehohel."), "unknown");
    assert.equal(await ask(["gagugom zarn zalazun vehohel."], "gagugom zarl zalazun vehohel."), "unknown");
  });
});

describe("translate: a clause sequence (clause-sequence.md#clause-sequence)", () => {
  it("`xun` claims the first clause and denies the later one", async () => {
    const said = ["zazozon vehohel xun zazozor vowurol."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ehohe\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(neg\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zazozon vowurol."), "no");
    assert.equal(await ask(said, "zazozon vehohel."), "yes");
  });

  it("a sentence that starts with `xun`, `xul` or `xum` denies its own clause and no other (sentence-linkers.md#sentence-linkers)", async () => {
    for (const join of ["xun", "xul", "xum"]) {
      const walks = ["zahelan vehohel.", `${join} zalazun vowurol.`].join(" ");
      assert.equal(await ask([walks], "zalazun vowurol."), "no", join);
      assert.equal(await ask([walks], "zahelan vehohel."), "yes", join);
      assert.equal(await ask([`zahelan vehohel. ${join} zalazun guzemel.`], "zalazun guzemel."), "no", join);
    }
  });

  it("`xan` claims each clause, one step at a time", async () => {
    const said = ["zazozon vehohel xan zazozor vowurol xan zazozor veruvol."];
    assert.deepEqual(program(...said).left, []);
    assert.equal(await ask(said, "zazozon vowurol."), "yes");
    assert.equal(await ask(said, "zazozon veruvol."), "yes");
  });

  it("`xan` keeps the order as `then(E1, E2)`; `xun` keeps none", () => {
    assert.match(program("zazozon vehohel xan zazozor vowurol.").program, /^holds\(then\(ehohe\(z\(azozo\)\),owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(program("zazozon vehohel xun zazozor vowurol.").program, /then\(/);
  });

  it("a sequence question asks each clause and each `xan` step's order", async () => {
    const said = ["zazozon vehohel xan zazozor vowurol."];
    assert.equal(await ask(said, "zazozon vehohel xan zazozor vowurol."), "yes");
    assert.equal(await ask(said, "zazozon vowurol xan zazozor vehohel."), "unknown");
    assert.equal(await ask(["zazozon vehohel.", "zazozon vowurol."], "zazozon vehohel xan zazozor vowurol."), "unknown");
    assert.equal(await ask(["zazozon vehohel xun zazozor vowurol."], "zazozon vehohel xun zazozor vowurol."), "yes");
    assert.equal(await ask(["zazozon vehohel xun zazozor vowurol."], "zazozon vehohel xan zazozor vowurol."), "no");
  });

  it("an island is one member: `then` runs to the item of its *or* list that holds", async () => {
    const said = "zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.";
    const t = program(said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(then\(ehohe\(z\(azozo\)\),R1\)\) :- fits\(i\("t:0\.0",1\),R1\), holds\(R1\), on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([said, "zalazun vowurol."], "zazozon vehohel xan zalazun vowurol."), "yes");
    assert.equal(await ask([said, "zalazun vowurol."], "zahelan veruvol."), "no");
    assert.equal(await ask([said], "zazozon vehohel xan zalazun vowurol."), "unknown");
  });

  it("a group on the left is one member too", async () => {
    const said = "zalazun vowurol xel zahelan veruvol xan zazozon vehohel.";
    assert.deepEqual(program(said).left, []);
    assert.equal(await ask([said, "zahelan veruvol."], "zahelan veruvol xan zazozon vehohel."), "yes");
  });
  it("each member's first mentions are its own: `nm(Id/m0, d)`, `nm(Id/m1, d)`", async () => {
    const said = ["zazozon dodozel vayebel xan zalazun dabedal vayebel."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ayebe\(z\(azozo\),d\(nm\("t:0\.0\/m0",d\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ayebe\(z\(alazu\),d\(nm\("t:0\.0\/m1",d\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zazozon dodozel vayebel."), "yes");
    assert.equal(await ask(said, "zalazun dabedal vayebel."), "yes");
  });

  it("a resume in the later member binds the earlier member's first mention", async () => {
    const said = ["zazozon dodozel vayebel xan zodozer veruvol."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(eruvo\(z\(nm\("t:0\.0\/m0",d\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zodozel veruvol."), "yes");
  });

  it("a `xun` member's first mention is denied by kind", async () => {
    const said = ["zazozon dodozel vayebel xun zalazun dabedal vayebel."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(ayebe\(z\(alazu\),d\(abeda\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zalazun dabedal vayebel."), "no");
    assert.equal(await ask(said, "zazozon dodozel vayebel."), "yes");
  });
});

describe("translate: a later clause's discourse hooks (discourse-hooks.md#discourse-placements)", () => {
  const notes = (...texts: string[]) => program(...texts).notes.map((n) => `${n.reading} ${n.frame.key}`);

  it("a kept hook goes to the notes, and each clause stands", async () => {
    const said = ["zazozon vowurol xan al zalazun vezuvel."];
    assert.deepEqual(program(...said).left, []);
    assert.deepEqual(notes(...said), ["t:0.0/m1 hookJob:discourse"]);
    assert.equal(await ask(said, "yel zalazun vezuvel."), "yes");
    assert.equal(await ask(said, "yel zazozon vowurol."), "yes");
  });

  it("a withdrawing hook links to the clause before it, which writes no rule and is no `then` step", async () => {
    const t = program("zazozon vowurol xan el zalazun vezuvel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ezuve\(z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /holds\(owuro|then\(/);
    // It leaves a mark, which a question with the hook asks for.
    assert.match(t.program, /^mark\("t:0\.0",replaced\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    const said = ["zazozon vowurol xan al el zalazun vezuvel."];
    assert.deepEqual(notes(...said), ["t:0.0/m1 hookJob:discourse", "t:0.0/m1 hookJob:discourse"]);
    assert.equal(await ask(said, "yel zalazun vezuvel."), "yes");
    assert.equal(await ask(said, "yel zazozon vowurol."), "unknown");
  });

  it("an excepting hook skips its named member in the clause before it", async () => {
    const said = ["zazozon zalazun zal vewobol xan ul zalazun vewobol vul."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ewobo\(z\(X\)\)\) :- member\(ls\("t:0\.0\/m0",z\),X,G\), X!=alazu, on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "yel zalazun vewobol."), "no");
    assert.equal(await ask(said, "yel zazozon vewobol."), "yes");
    assert.equal(await ask(["zuvayal vowurol xan ul zalazun vowurol vul."], "yel zalazun vowurol."), "no");
  });

  it("after a linker, each hook of a run does its job", async () => {
    const said = ["zazozon vowurol. xahom al el zalazun vezuvel."];
    assert.deepEqual(program(...said).left, []);
    assert.equal(await ask(said, "yel zalazun vezuvel."), "yes");
    assert.equal(await ask(said, "yel zazozon vowurol."), "unknown");
  });
});

describe("translate: list ids, keyed by the reading that holds the list", () => {
  it("a list in a content clause is not the outer list", async () => {
    const said = ["zodozel zogozel zal vanam darl zar vowurol."];
    const t = program(...said);
    assert.deepEqual(t.left.flatMap((l) => [l.reason, ...(l.unused ?? [])]), ["dropped", 'list joinSeries:and "zar"']);
    assert.match(t.program, /^holds\(ana_m\(z\(ls\("t:0\.0",z\)\),d\(cl\(owuro\(z\(ls\("t:0\.0\/d",z\)\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zodozel vowurol."), "unknown");
  });
});

describe("translate: a set join between clauses (joins.md#clause-joins)", () => {
  it("`xal` and `xam` claim each clause", async () => {
    for (const said of ["zazozon vowurol xal zalazun veruvol.", "zazozon vehohel xam zalazun vowurol."]) {
      const t = program(said);
      assert.deepEqual(t.left, []);
      assert.doesNotMatch(t.program, /then\(/);
    }
    assert.equal(await ask(["zazozon vowurol xal zalazun veruvol."], "zalazun veruvol."), "yes");
  });

  it("`xel` is an *or* list over the clauses: exactly one holds", async () => {
    const said = "zalazun vozumul xel zahelan varal.";
    const t = program(said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^\{ holds\(ozumu\(z\(alazu\)\)\) \} :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([said], "zahelan varal."), "unknown");
    assert.equal(await ask([said, "zalazun vozumul."], "zahelan varal."), "no");
    assert.equal(await ask([said, "zalazun vozumul vul."], "zahelan varal."), "yes");
  });

  it("`xem` allows none; `xael` needs one and allows both", async () => {
    assert.equal(await ask(["zazozon vowurol xem zalazun veruvol.", "zazozon vowurol."], "zalazun veruvol."), "no");
    assert.equal(await ask(["zazozon vowurol xem zalazun veruvol.", "zazozon vowurol vul."], "zalazun veruvol."), "unknown");
    assert.equal(await ask(["zazozon vowurol xael zalazun veruvol.", "zazozon vowurol vul."], "zalazun veruvol."), "yes");
    assert.equal(await ask(["zazozon vowurol xael zalazun veruvol.", "zazozon vowurol."], "zalazun veruvol."), "unknown");
  });

  it("`xul` denies each clause", async () => {
    const said = "zazozon vowurol xul zalazun veruvol.";
    assert.deepEqual(program(said).left, []);
    assert.equal(await ask([said], "zazozon vowurol vul."), "yes");
    assert.equal(await ask([said], "zalazun veruvol."), "no");
  });

  it("a group of different joins nests: `A xel B xal C` is *(A or B) and C*", async () => {
    const said = "zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.";
    assert.deepEqual(program(said).left, []);
    assert.equal(await ask([said], "zahelan vezuvel."), "yes");
    assert.equal(await ask([said], "zazozon vowurol."), "unknown");
  });

  it("a first mention in an item is written as its kind, and brings no such thing in", async () => {
    const neither = "zodozel vodozel xul zazozon vozuyel.";
    assert.deepEqual(program(neither).left, []);
    assert.equal(await ask([neither], `yel ${neither}`), "yes");
    assert.equal(await ask([neither], "yel zazozon vozuyel."), "no");
    assert.equal(await ask([neither], "yel zodozel vodozel."), "no");
    assert.equal(await ask([`zahelan vowurol vul. ${neither}`], "yel zazozon vozuyel."), "no");
    const either = "zodozel vodozel xel zazozon vozuyel.";
    assert.deepEqual(program(either).left, []);
    assert.equal(await ask([either], `yel ${either}`), "yes");
    assert.equal(await ask([either], "yel zazozon vozuyel."), "unknown");
    assert.equal(await ask([either, "zazozon vozuyel vul."], "yel zodozel vodozel."), "yes");
    assert.equal(await ask([either, "zodozel vodozel."], "yel zazozon vozuyel."), "no");
    assert.doesNotMatch(program(either).program, /(isa|nm)\(.*on\("t:0\.0"\)/);
  });

  it("`xen` stays left", () => {
    assert.deepEqual(program("zazozon vowurol xen zazozor veruvol.").left.map((l) => l.construction), ["clauseJoin"]);
  });

  it("an *or* group as an item of `xel` is `grp(Id, K)`, with row 8 under it", async () => {
    const said = "zazozon vowurol xel { zalazun veruvol xael zahelan vezuvel }.";
    const t = program(said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^\{ holds\(eruvo\(z\(alazu\)\)\) \} :- holds\(grp\("t:0\.0",2\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^clash\(noneof\(grp\("t:0\.0",2\)\)\) :- holds\(grp\("t:0\.0",2\)\), not some\(grp\("t:0\.0",2\)\), on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([said], said), "yes");
    // One of the group's items gives the group, which `xel` sets against the other item; that item denies the group's.
    assert.equal(await ask([said, "zalazun veruvol."], "zazozon vowurol."), "no");
    assert.equal(await ask([said, "zalazun veruvol."], "zahelan vezuvel."), "unknown");
    assert.equal(await ask([said, "zazozon vowurol."], "zahelan vezuvel."), "no");
    assert.equal(await ask([said, "zazozon vowurol vul.", "zalazun veruvol vul."], "zahelan vezuvel."), "yes");
  });

  it("a `xun` list as an item of `xel` is a group of its clause and its denied one", async () => {
    const said = "zazozon vehohel xun zalazun vowurol xel zahelan veruvol.";
    const t = program(said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(owuro\(z\(alazu\)\)\)\) :- holds\(grp\("t:0\.0",1\)\), on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([said], said), "yes");
    assert.equal(await ask([said, "zahelan veruvol vul."], "zalazun vowurol."), "no");
    // The other item denies the group: with its first clause held, the denied one holds.
    assert.equal(await ask([said, "zahelan veruvol.", "zazozon vehohel."], "zalazun vowurol."), "yes");
  });

  it("a denied clause is an item by its claim, said denied", async () => {
    const said = "zazozon vowurol xel zalazun veruvol vul.";
    const t = program(said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^\{ holds\(neg\(eruvo\(z\(alazu\)\)\)\) \} :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([said, "zalazun veruvol."], "zazozon vowurol."), "yes");
    // Neither a clause nor a denied one: the denied one holds.
    assert.equal(await ask(["zazozon vowurol xul zalazun veruvol vul."], "zalazun veruvol."), "yes");
    // A denial over an *or* group denies each of its items.
    assert.equal(await ask(["zalazun veruvol xael zahelan vezuvel xul zazozon vowurol."], "zalazun veruvol."), "no");
  });
});

describe("translate: a group as an item of an *or* list or a denial (scope-islands.md#clause-groups)", () => {
  // solve-clauses.txt by label: each list alone, with the plain claims the fixture's header pairs it with.
  const entries = new Map(
    readFileSync(join(dirname(fileURLToPath(import.meta.url)), "fixtures", "solve-clauses.txt"), "utf8")
      .split(/\n\s*\n/)
      .map((block) => block.split("\n").filter((l) => !l.startsWith("#")))
      .filter((lines) => lines[0]?.startsWith("@ "))
      .map((lines) => [lines[0]!.slice(2), lines[1]!] as const),
  );
  const cg = (...labels: string[]) => labels.map((l) => entries.get(l) ?? assert.fail(`no fixture entry ${l}`));

  it("an *and* group in braces is the one term `grp(Id, K)`, which row 8's bounds join on", async () => {
    const t = program(...cg("cg1"));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^\{ holds\(grp\("t:0\.0",2\)\) \} :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(eruvo\(z\(alazu\)\)\) :- holds\(grp\("t:0\.0",2\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^fits\(i\("t:0\.0",2\),grp\("t:0\.0",2\)\)\.$/m);
    assert.equal(await ask(cg("cg1"), "zalazun veruvol."), "unknown");
    // The other option denied leaves the group, so each of its clauses holds.
    assert.equal(await ask(cg("cg1", "cg5"), "zalazun veruvol."), "yes");
    assert.equal(await ask(cg("cg1", "cg5"), "zahelan vezuvel."), "yes");
  });

  it("a group on the left holds once each of its clauses holds, and `xel` then denies the other option", async () => {
    assert.deepEqual(program(...cg("cg2")).left, []);
    assert.equal(await ask(cg("cg2", "cg6"), "zazozon vowurol."), "no");
    // One clause of the group denied denies the group, which leaves the other option.
    assert.equal(await ask([...cg("cg2"), "zalazun veruvol vul."], "zazozon vowurol."), "yes");
    // The other option held denies the group: one of its clauses held then denies the last.
    assert.equal(await ask([...cg("cg2"), "zazozon vowurol.", "zalazun veruvol."], "zahelan vezuvel."), "no");
  });

  it("a sequence as an option holds with its `then` step", async () => {
    assert.deepEqual(program(...cg("cg3")).left, []);
    assert.equal(await ask(cg("cg3", "cg7"), "zazozon vehohel xan zalazun vowurol."), "yes");
    assert.equal(await ask(cg("cg3", "cg7"), "zalazun vowurol xan zazozon vehohel."), "unknown");
    // Both clauses held do not say their order, so the sequence is not known to hold.
    assert.equal(await ask([...cg("cg3"), "zazozon vehohel.", "zalazun vowurol."], "zahelan veruvol."), "unknown");
  });

  it("`xul` denies a group as one item: not each of its clauses, only all of them together", async () => {
    const t = program(...cg("cg4"));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(grp\("t:0\.0",1\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(cg("cg4"), "zazozon vowurol."), "no");
    assert.equal(await ask(cg("cg4"), "zalazun veruvol."), "unknown");
    assert.equal(await ask(cg("cg4", "cg8"), "zahelan vezuvel."), "no");
  });

  it("a `then` step to an *or* list with a group as an item names the group's clauses, when the group holds", async () => {
    const said = "zazozon vehohel xan { zalazun veruvol xal zahelan vezuvel xel zazozon vowurol }.";
    const t = program(said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(then\(ehohe\(z\(azozo\)\),eruvo\(z\(alazu\)\)\)\) :- holds\(grp\("t:0\.0",1\)\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(then\(ehohe\(z\(azozo\)\),R3\)\) :- fits\(i\("t:0\.0",2\),R3\), holds\(R3\), on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([said], said), "yes");
    assert.equal(await ask([said, "zazozon vowurol vul."], "zazozon vehohel xan zalazun veruvol."), "yes");
  });

  it("a denial as a step of a sequence is claimed, with no `then` to it", async () => {
    const said = "zazozon vehohel xan { zalazun veruvol xul zahelan vezuvel }.";
    const t = program(said);
    assert.deepEqual(t.left, []);
    assert.doesNotMatch(t.program, /then\(/);
    assert.equal(await ask([said], "zalazun veruvol."), "no");
  });

  it("a group asked back is matched by its items and its rules, never by its id", async () => {
    const said = ["zuwen varn zalazun vehohel xel zahelan veruvol."];
    assert.equal(await ask(said, "zalazun vehohel xel zahelan veruvol."), "yes");
    assert.equal(await ask(said, "zahelan veruvol xel zalazun vehohel."), "yes");
    assert.equal(await ask(said, "zalazun vehohel xal zahelan veruvol."), "no");
    assert.equal(await ask(said, "zalazun vehohel xel zahelan vowurol."), "unknown");
    const neither = ["zalazun veruvol xal zahelan vezuvel xul zazozon vowurol."];
    assert.equal(await ask(neither, neither[0]!), "yes");
    assert.equal(await ask(neither, "zalazun veruvol xel zahelan vezuvel xul zazozon vowurol."), "unknown");
    assert.equal(await ask(neither, "zalazun veruvol xal zahelan vowurol xul zazozon vowurol."), "unknown");
  });
});

describe("translate: a clause's own list beside a clause list's other lists (joins.md#clause-joins)", () => {
  const GROUP = "zazozon vowurol xel zalazun vowurol xam zalazun vozuyel vezuvel";

  it("a verb list after an *either … or* group is chosen apart from it", async () => {
    assert.equal(await ask([`${GROUP} vel.`], "zalazun vozuyel."), "unknown");
    assert.equal(await ask([`${GROUP} vel.`], "zalazun vezuvel."), "unknown");
    // The closed list shuts out Alazun's walking, so it is Azozon who walks.
    assert.equal(await ask([`${GROUP} vael.`], "zazozon vowurol."), "yes");
  });

  it("a denied verb list after the group is denied apart from it", async () => {
    for (const denied of ["vel vul", "val vul"]) assert.equal(await ask([`${GROUP} ${denied}.`], "zazozon vowurol."), "unknown", denied);
    const both = "zazozon vowurol vozuyel val vul xam zalazun vowurol vozuyel val vul.";
    assert.equal(await ask([both], "zalazun vowurol vozuyel val vul."), "yes");
    assert.equal(await ask([both, "zalazun vowurol."], "zalazun vozuyel."), "no");
  });
});
