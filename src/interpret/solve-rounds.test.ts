/** Solver tests from the R4b to R4e rounds: the conditional as a claim term, because with a holder or MAY, hinges on universals, ranks and ties, denials and SHARED words, links, joined verbs, NOTIONAL, and restrictor occasions (docs/meta/solver.md#translation-table). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion, type Log } from "./log.js";
import { readText } from "./read.js";
import { clashes, everyClash, stands, type SolveOptions } from "./solve.js";
import { couldBe, follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import type { Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

// test-shard-group: clingo

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();

/** Each log built once per file: building one is most of a case's time outside Clingo, and no solver job changes a log. */
const logs = new Map<string, Log>();
function logOf(turns: Parameters<typeof buildLog>[0], at: typeof tables): Log {
  const key = JSON.stringify(turns);
  return logs.get(key) ?? logs.set(key, buildLog(turns, at)).get(key)!;
}

/** A solver fixture's Ageben lines by label. */
function fixture(name: string): Map<string, string> {
  const out = new Map<string, string>();
  const blocks = readFileSync(join(here, "fixtures", `solve-${name}.txt`), "utf8").split(/\n\s*\n/);
  for (const block of blocks) {
    const lines = block.split("\n").filter((l) => l && !l.startsWith("#"));
    if (lines.length) out.set(lines[0]!.replace(/^@ /, ""), lines[1]!);
  }
  return out;
}

/** A log of the named fixture entries, in order; reading `i` has id `t:0.i`. */
function log(name: string, labels: string[], extra: string[] = []) {
  const f = fixture(name);
  const texts = [...labels.map((l) => f.get(l)!), ...extra];
  return logOf(texts.map((text, at) => named(text, at)), tables);
}

/** A fixture line's turn: a leading "Name: " sets its speaker, as the log reader does; else the default speaker "a". */
function named(line: string, at: number) {
  const m = /^([A-Z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line);
  return m ? { speaker: m[1]!, at, text: m[2]! } : { speaker: "a", at, text: line };
}

const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };

describe("solve: the conditional as a claim term (R4e-1 to R4e-4, R4e-7, R4b-1)", () => {
  const h = (labels: string[], extra: string[] = []) => log("hinges", labels, extra);
  const pairs = async (labels: string[]) => (await clashes(h(labels), base)).clashes.map((x) => x.readings);

  it("R4e-1: hg1 + hg2 answer through the conditional, and each hinge claims its term", async () => {
    const a = await follows(h(["hg1", "hg2"]), q(ab("zalazun vehohel.")), base);
    assert.deepEqual([a.verdict, a.because], ["yes", ["t:0.0", "t:0.1"]]);
    assert.match(translate(h(["hg1"]), { lexicon: tables }).program, /^used\("t:0\.0",ehohe\(z\(alazu\)\),if\(c\("t:0\.0"\),o\("t:0\.0"\)\)\) :- /m);
    for (const label of ["hg3", "hg4"]) assert.equal((await follows(h([label, "hg2"]), q(ab("zalazun vehohel.")), base)).verdict, "yes", label);
  });

  it("R4e-2, R4e-3: a denied conditional clashes with one that says at least as much", async () => {
    assert.deepEqual(await pairs(["hg5", "hg6"]), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await pairs(["hg1", "hg8"]), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await pairs(["hg3", "hg9"]), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await pairs(["hg4", "hg10"]), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await pairs(["hg1", "hg10"]), []);
    assert.equal((await follows(h(["hg8", "hg2"]), q(ab("zalazun vehohel.")), base)).verdict, "unknown");
  });

  it("R4e-2: a first mention in the condition meets a stated one", async () => {
    assert.equal((await follows(h(["hg5", "hg7"]), q(ab("zalazun vehohel.")), base)).verdict, "yes");
  });

  it("R4e-4: a question over a hinge asks whether the conditional holds", async () => {
    const asked = q(ab("zalazun vehohel thohem blarl zazozon vowurol."));
    assert.equal((await follows(h(["hg1"]), asked, base)).verdict, "yes");
    assert.equal((await follows(h(["hg8"]), asked, base)).verdict, "no");
    assert.equal((await follows(h(["hg2"]), asked, base)).verdict, "unknown");
    assert.equal((await follows(h(["hg1", "hg12"]), q(ab("zahelan vezuvel thohem blarl zazozon vowurol.")), base)).verdict, "unknown");
    assert.equal((await follows(h(["hg5"]), q(ab("zalazun vehohel thohem blarl zodozel vowurol.")), base)).verdict, "yes");
    assert.equal((await follows(h(["hg5"]), q(ab("zalazun vehohel thohem blarl zogozel vowurol.")), base)).verdict, "unknown");
  });

  it("R4e-7: a noun outcome under a /ɡ/ hinge is an existence claim", async () => {
    assert.equal((await follows(h(["hg17", "hg18"]), q(ab("zerulal vuzuvem.")), base)).verdict, "yes");
    assert.equal((await follows(h(["hg19", "hg20"]), q(ab("zugalal vuzuvem.")), base)).verdict, "yes");
    for (const text of [ab("zerulal vuzuvem."), ab("zugalal vuzuvem.")]) assert.equal((await follows(h(["hg21"]), q(text), base)).verdict, "yes", text);
    const program = translate(h(["hg22"]), { lexicon: tables }).program;
    assert.match(program, /^fits\(o\("t:0.0"\),isa\(nm\("t:0.0",z\),px\(v\(3\),erula\)\)\)\.$/m);
    assert.match(program, /^head\(px\(v\(3\),erula\),erula\)\.$/m);
    assert.equal((await follows(h(["hg22", "hg18"]), q(ab("zerulal vuzuvem.")), base)).verdict, "unknown");
    assert.equal((await follows(h(["hg22", "hg18"]), q(ab("zerulal vuzuvem.")), { ...base, widen: true })).verdict, "yes");
  });

  it("R4b-1: a bl- noun condition reads as its kind", async () => {
    const b = (labels: string[]) => log("because", labels);
    assert.equal((await follows(b(["bc3"]), q(ab("zahelan vayebel.")), base)).verdict, "unknown");
    assert.equal((await follows(b(["bc4"]), q(ab("zazozon vowurol.")), base)).verdict, "yes");
    const program = translate(b(["bc20"]), { lexicon: tables }).program;
    assert.match(program, /^holds\(cause\(px\(v\(3\),erula\),owuro\(z\(azozo\)\)\)\) :- on\("t:0.0"\)\.$/m);
    assert.match(program, /^head\(px\(v\(3\),erula\),erula\)\.$/m);
    assert.equal((await follows(b(["bc20"]), q(ab("zazozon vowurol.")), base)).verdict, "yes");
  });

  it("row 21: a bl- name as the condition is the named event, with no claim that the name is there", async () => {
    const b = (labels: string[]) => log("because", labels);
    const t = translate(b(["bc32"]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(cause\(alazu,owuro\(z\(azozo\)\)\)\) :- on\("t:0.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(alazu\)/m);
    assert.equal((await follows(b(["bc32"]), q(ab("zazozon vowurol.")), base)).verdict, "yes");
  });
});

describe("solve: because with a holder, MAY, a restrictor or or; the /ɡ/ stack (R4b-2 to R4b-8)", () => {
  const b = (labels: string[], extra: string[] = []) => log("because", labels, extra);
  const pairs = async (labels: string[], extra: string[] = []) => (await clashes(b(labels, extra), base)).clashes.map((x) => x.readings);
  const verdict = async (labels: string[], text: string, opts: SolveOptions = base) => (await follows(b(labels), q(text), opts)).verdict;
  const could = async (labels: string[], text: string) => (await couldBe(b(labels), q(text), base)).verdict;

  it(ab("R4b-2: because inside a holder's view: bc5 + bc6 clash in Azozon's view; the view is not your claim", "Azozon"), async () => {
    const r = await clashes(b(["bc5", "bc6"]), base);
    assert.deepEqual(r.clashes.map((x) => x.readings), [["t:0.0", "t:0.1"]]);
    assert.match(r.clashes[0]!.atom, /^view\(azozo,/);
    assert.equal(await verdict(["bc5"], ab("zalazun vudurul.")), "unknown");
    assert.match(translate(b(["bc5"]), { lexicon: tables }).program, /^holds\(view\(azozo,cause\(erula,uduru\(z\(alazu\)\)\)\)\) :- on\("t:0.0"\)\.$/m);
  });

  it("R4b-3: the /ɡ/ stack on a noun is row 13 on the kinds; no clouds clashes", async () => {
    assert.equal(await verdict(["bc7"], ab("zerulal vuzuvem.")), "yes");
    assert.deepEqual(await pairs(["bc7"], [ab("zul gugalal vuzuvem.")]), [["t:0.0", "t:0.1"]]);
    assert.match(translate(b(["bc7"]), { lexicon: tables }).program, /^holds\(onlyif\(c\("t:0.0"\),o\("t:0.0"\)\)\) :- on\("t:0.0"\)\.$/m);
  });

  it("R4b-4 (D2): a condition with its own MAY, holder or say word is that clause's own term", async () => {
    assert.equal(await verdict(["bc8"], ab("zazozon vowurol.")), "yes");
    assert.equal(await verdict(["bc8"], ab("zalazun vezuvel.")), "unknown");
    assert.equal(await could(["bc8"], ab("zalazun vezuvel.")), "yes");
    assert.equal(await verdict(["bc9"], ab("zalazun vezuvel.")), "unknown");
    assert.equal(await verdict(["bc10"], ab("zazozon vowurol.")), "yes");
    assert.match(translate(b(["bc8"]), { lexicon: tables }).program, /^holds\(cause\(may\(ezuve\(z\(alazu\)\)\),owuro\(z\(azozo\)\)\)\) :- on\("t:0.0"\)\.$/m);
  });

  it("R4b-5 (D3): MAY right before because hedges only the link", async () => {
    assert.deepEqual(await pairs(["bc11", "bc12"]), [["t:0.0", "t:0.1"]]);
    assert.equal(await verdict(["bc13"], ab("zazozon vowurol.")), "yes");
    assert.equal(await verdict(["bc13"], ab("zalazun vezuyol.")), "yes");
    const program = translate(b(["bc13"]), { lexicon: tables }).program;
    assert.match(program, /^holds\(may\(cause\(ezuyo\(z\(alazu\)\),owuro\(z\(azozo\)\)\)\)\) :- on\("t:0.0"\)\.$/m);
    assert.match(program, /^holds\(fault\(ezuyo\(z\(alazu\)\),owuro\(z\(azozo\)\)\)\) :- maybe\("t:0.0"\), on\("t:0.0"\)\.$/m);
  });

  it("MAY earlier than because hedges the whole claim: the outcome, the condition and the link (fault.md#fault)", async () => {
    for (const q of [ab("zazozon vowurol."), ab("zalazun vezuyol.")]) {
      assert.equal(await verdict(["bc52"], q), "unknown");
      assert.equal(await could(["bc52"], q), "yes");
    }
    const program = translate(b(["bc52"]), { lexicon: tables }).program;
    assert.match(program, /^holds\(may\(owuro\(z\(azozo\)\)\)\) :- on\("t:0.0"\)\.$/m);
    assert.match(program, /^holds\(owuro\(z\(azozo\)\)\) :- maybe\("t:0.0"\), on\("t:0.0"\)\.$/m);
    assert.match(program, /^holds\(ezuyo\(z\(alazu\)\)\) :- maybe\("t:0.0"\), on\("t:0.0"\)\.$/m);
  });

  it("R4b-6 (D11): because over MAY: the condition claimed, the outcome possible", async () => {
    assert.equal(await verdict(["bc14"], ab("zazozon vowurol.")), "unknown");
    assert.equal(await could(["bc14"], ab("zazozon vowurol.")), "yes");
    assert.equal(await verdict(["bc14"], ab("zalazun vezuvel.")), "yes");
    assert.match(translate(b(["bc14"]), { lexicon: tables }).program, /^holds\(cause\(ezuve\(z\(alazu\)\),may\(owuro\(z\(azozo\)\)\)\)\) :- on\("t:0.1"\)\.$/m);
  });

  it("R4b-7 (D12): always marks all three, often gates all three, or links each item where it holds", async () => {
    assert.deepEqual(await pairs(["bc15", "bc16"]), [["t:0.0", "t:0.1"]]);
    assert.match(translate(b(["bc15"]), { lexicon: tables }).program, /^always\(cause\(erula,owuro\(z\(azozo\)\)\)\) :- on\("t:0.0"\)\.$/m);
    assert.equal(await verdict(["bc17"], ab("zazozon vowurol.")), "unknown");
    assert.equal(await could(["bc17"], ab("zazozon vowurol.")), "yes");
    assert.equal(await verdict(["bc17"], ab("zazozon vowurol."), { ...base, defaults: true }), "yes");
    assert.equal(await verdict(["bc18"], ab("zazozon vowurol.")), "yes");
    assert.match(translate(b(["bc18"]), { lexicon: tables }).program, /^holds\(cause\(ugala,owuro\(z\(azozo\)\)\)\) :- holds\(ugala\), on\("t:0.0"\)\.$/m);
    assert.deepEqual(translate(b(["bc19"]), { lexicon: tables }).left, []);
    assert.equal(await verdict(["bc21"], ab("zazozon vowurol.")), "yes");
    const program = translate(b(["bc21"]), { lexicon: tables }).program;
    assert.match(program, /^\{ holds\(px\(v\(3\),erula\)\) \} :- on\("t:0.0"\)\.$/m);
    assert.match(program, /^head\(px\(v\(3\),erula\),erula\)\.$/m);
  });
});

describe(ab("solve: MAY over members, denials, say words, universals and always; vaem vul (R4b-18 to R4b-24)", "vaem vul"), () => {
  const m = (labels: string[], extra: string[] = []) => log("maybe", labels, extra);
  const walks = q(ab("zazozon vowurol."));

  it("R4b-18: my1, MAY over members gates the list and each member", async () => {
    assert.equal((await follows(m(["my1"]), walks, base)).verdict, "unknown");
    assert.equal((await couldBe(m(["my1"]), walks, base)).verdict, "yes");
    const t = translate(m(["my1"]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(owuro\(z\(X\)\)\) :- member\(ls\("t:0\.0",z\),X,G\), maybe\("t:0\.0"\), on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(may\(owuro\(z\(ls\("t:0\.0",z\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("R4b-19: my2 + my3, MAY over not both: no clash, the world without the gate is clash-free", async () => {
    assert.deepEqual((await clashes(m(["my2", "my3"]), base)).clashes, []);
    assert.match(translate(m(["my2"]), { lexicon: tables }).program, /^clash\(notall\("t:0\.0"\)\) :- .*maybe\("t:0\.0"\), on\("t:0\.0"\)\.$/m);
    // Without MAY the same pair clashes (row 4).
    assert.equal((await clashes(m(["my3"], [ab("zazozon vowurol veruvol val vul.")]), base)).clashes.length, 1);
  });

  it("R4b-20: my4, MAY over a say word is may(say(..T)); the say word is a choice", async () => {
    assert.equal((await follows(m(["my4"]), q(ab("zazozon vowurol hwuvam.")), base)).verdict, "unknown");
    assert.match(translate(m(["my4"]), { lexicon: tables }).program, /^holds\(may\(say\(sp\("a"\),v,close,open,abstract,owuro\(z\(azozo\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    // The rules' say word, which a question can ask: could be, does not follow; a ban leaves it no world.
    const rules = [ab("thomam zazozon vowurol hwuval.")];
    const allowed = q(ab("zazozon vowurol hwuval."));
    assert.equal((await couldBe(m([], rules), allowed, base)).verdict, "yes");
    assert.equal((await follows(m([], rules), allowed, base)).verdict, "unknown");
    assert.equal((await couldBe(m([], [...rules, ab("zazozon vowurol hwuvul.")]), allowed, base)).verdict, "no");
  });

  it("R4b-21: my5 (MAY first) and my6 (the binder first) with my7: could be, does not follow", async () => {
    for (const labels of [["my5", "my7"], ["my6", "my7"]]) {
      assert.equal((await follows(m(labels), walks, base)).verdict, "unknown", labels.join());
      assert.equal((await couldBe(m(labels), walks, base)).verdict, "yes", labels.join());
    }
    assert.match(translate(m(["my5"]), { lexicon: tables }).program, /^holds\(owuro\(z\(X\)\)\) :- holds\(isa\(X,odoze\)\), maybe\("t:0\.0"\), on\("t:0\.0"\)\.$/m);
    const six = translate(m(["my6"]), { lexicon: tables }).program;
    assert.match(six, /^\{ holds\(owuro\(z\(X\)\)\) \} :- holds\(isa\(X,odoze\)\), on\("t:0\.0"\)\.$/m);
    assert.match(six, /^holds\(may\(owuro\(z\(X\)\)\)\) :- holds\(isa\(X,odoze\)\), on\("t:0\.0"\)\.$/m);
  });

  it("R4b-22: my8 + my10, MAY over always gates row 15: no clash", async () => {
    assert.deepEqual((await clashes(m(["my8", "my10"]), base)).clashes, []);
    assert.equal((await couldBe(m(["my8"]), walks, base)).verdict, "yes");
  });

  it("R4b-23 (D13, D18): my9, always over MAY, clashes with never (my10), not with one not (my11); alone it could be", async () => {
    assert.equal((await couldBe(m(["my9"]), walks, base)).verdict, "yes");
    assert.equal((await follows(m(["my9"]), walks, base)).verdict, "unknown");
    const c = (await clashes(m(["my9", "my10"]), base)).clashes;
    assert.deepEqual(c.map((x) => [x.atom, x.readings]), [["always(may(owuro(z(azozo))))", ["t:0.0", "t:0.1"]]]);
    assert.deepEqual((await clashes(m(["my9", "my11"]), base)).clashes, []);
    assert.equal((await couldBe(m(["my9", "my11"]), walks, base)).verdict, "no");
    const program = translate(m(["my9"]), { lexicon: tables }).program;
    assert.match(program, /^always\(may\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(program, /^\{ holds\(owuro\(z\(azozo\)\)\) \} :- on\("t:0\.0"\)\.$/m);
    // Item 20: the D13 clash is an attack in what stands, both ways.
    assert.deepEqual((await stands(m(["my9", "my10"]), base)).attacks, [["t:0.0", "t:0.1"], ["t:0.1", "t:0.0"]]);
  });

  it(ab("R4b-24: my12, vaem vul denies each item: clashes with my13, and Azozon runs gives no", "vaem vul", "Azozon"), async () => {
    assert.equal((await clashes(m(["my12", "my13"]), base)).clashes.length, 1);
    const a = await follows(m(["my12"]), q(ab("zazozon veruvol.")), base);
    assert.deepEqual([a.verdict, a.because], ["no", ["t:0.0"]]);
  });
});

describe("solve: hinges on universals (R4b-16, R4b-17, R4e decision 2)", () => {
  const h = (labels: string[], extra: string[] = []) => log("hinges", labels, extra);

  it("R4b-16: bc32 + bc33, a condition that resumes the member runs per stated member, both ways", async () => {
    const a = await follows(h(["bc32", "bc33", "bc34"]), q(ab("zazozon vezuvel.")), base);
    assert.deepEqual([a.verdict, a.because], ["yes", ["t:0.0", "t:0.1", "t:0.2"]]);
    assert.equal((await follows(h(["bc32", "bc33", "bc35"]), q(ab("zazozon guzemel.")), base)).verdict, "no");
    // Not a stated member: no rule.
    assert.equal((await follows(h(["bc32", "bc34"]), q(ab("zazozon vezuvel.")), base)).verdict, "unknown");
  });

  it("R4e decision 2 (c): a member's conditional meets the universal's", async () => {
    assert.equal((await follows(h(["bc32", "bc33"]), q(ab("zazozon vezuvel thohem blarl zazozon guzemel.")), base)).verdict, "yes");
    assert.equal((await follows(h(["bc32", "bc33"]), q(ab("zazozon vezuvel thohem thul blarl zazozon guzemel.")), base)).verdict, "no");
    assert.equal((await clashes(h(["bc32", "bc33"], [ab("zazozon vezuvel thohem thul blarl zazozon guzemel.")]), base)).clashes.length, 1);
  });

  it("R4b-17: bc37 + bc38, a definition works both ways", async () => {
    assert.equal((await follows(h(["bc37", "bc38", "bc39"]), q(ab("zazozon gwozeduyol.")), base)).verdict, "yes");
    assert.equal((await follows(h(["bc37", "bc38", "bc40"]), q(ab("zazozon veduyol.")), base)).verdict, "yes");
  });
});

describe("solve: MAY with hinges, holders and questions (R4b-25 to R4b-28, R4e-6)", () => {
  const m = (labels: string[], extra: string[] = []) => log("maybe", labels, extra);
  const h = (labels: string[], extra: string[] = []) => log("hinges", labels, extra);
  const asleep = q(ab("zalazun vezuvel."));
  const walks = q(ab("zazozon vowurol."));

  it("R4b-25 (D5): my14 / my15 + my13, MAY on the condition: the back rule gives the condition as MAY on a claim", async () => {
    for (const label of ["my14", "my15"]) {
      assert.equal((await follows(m([label, "my13"]), asleep, base)).verdict, "unknown", label);
      const a = await couldBe(m([label, "my13"]), asleep, base);
      assert.equal(a.verdict, "yes", label);
      assert.deepEqual(a.because, ["t:0.0", "t:0.1"]);
    }
    const t = translate(m(["my14"]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(onlyif\(may\(c\("t:0\.0"\)\),o\("t:0\.0"\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(may\(ezuve\(z\(alazu\)\)\)\) :- holds\(onlyif\(may\(c\("t:0\.0"\)\),o\("t:0\.0"\)\)\), fits\(o\("t:0\.0"\),P\), holds\(P\), on\("t:0\.0"\)\.$/m);
  });

  it("R4b-26 (D5, D19): my16, only-if over MAY: a held condition gives the choice, no back rule, the only-if half plain", async () => {
    assert.equal((await follows(m(["my16"]), walks, base)).verdict, "unknown");
    const could = await couldBe(m(["my16"]), walks, base);
    assert.deepEqual([could.verdict, could.because], ["yes", ["t:0.0", "t:0.1"]]);
    // Without the condition the walking is not even possible.
    const a = await follows(m(["my16"], [ab("zalazun vezuvel vul.")]), walks, base);
    assert.deepEqual([a.verdict, a.because], ["no", ["t:0.1", "t:0.2"]]);
    const program = translate(m(["my16"]), { lexicon: tables }).program;
    assert.match(program, /^holds\(onlyif\(c\("t:0\.1"\),may\(o\("t:0\.1"\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.match(program, /^\{ holds\(owuro\(z\(azozo\)\)\) \} :- holds\(onlyif\(c\("t:0\.1"\),may\(o\("t:0\.1"\)\)\)\), fits\(c\("t:0\.1"\),P\), holds\(P\), on\("t:0\.1"\)\.$/m);
    // iff over MAY adds the if half as a choice.
    assert.equal((await couldBe(m([], [ab("zalazun vezuvel. thewum blarth thomam zazozon vowurol.")]), walks, base)).verdict, "yes");
  });

  it("R4b-27 (D6): my17, a carried holder on MAY is the holder's own MAY", async () => {
    const t = translate(m(["my17"]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,may\(ezuve\(z\(alazu\)\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.equal((await follows(m(["my17"]), asleep, base)).verdict, "unknown");
    assert.equal((await follows(m(["my17"]), q(ab("zalazun theyomazozon vezuvel thomam.")), base)).verdict, "yes");
  });

  it("R4b-28 (D6): my18, a MAY question runs as couldBe whichever job is called, and names the switch", async () => {
    const may = q(ab("yel zazozon vabuvul thomal dalazun."));
    const a = await follows(m(["my18"]), may, base);
    assert.deepEqual([a.verdict, a.switches], ["yes", ["couldBe"]]);
    const b = await couldBe(m(["my18"]), may, base);
    assert.deepEqual([b.verdict, b.switches], ["yes", []]);
  });

  it("R4e-6: hg16, MAY over a hinge is row 15 on the term; beside hg8 no clash", async () => {
    const sits = q(ab("zalazun vehohel."));
    assert.equal((await follows(h(["hg16", "hg2"]), sits, base)).verdict, "unknown");
    assert.equal((await couldBe(h(["hg16", "hg2"]), sits, base)).verdict, "yes");
    assert.deepEqual((await clashes(h(["hg16", "hg8"]), base)).clashes, []);
    const program = translate(h(["hg16"]), { lexicon: tables }).program;
    assert.match(program, /^\{ holds\(if\(c\("t:0\.0"\),o\("t:0\.0"\)\)\) \} :- on\("t:0\.0"\)\.$/m);
    assert.match(program, /^holds\(may\(if\(c\("t:0\.0"\),o\("t:0\.0"\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(program, /maybe\(/);
    // A hinge over MAY, if(c, may(o)), never meets a plain conditional.
    assert.equal((await couldBe(m([], [ab("zalazun vehohel. thohem blarth thomam zazozon vowurol.")]), q(ab("zalazun vehohel thohem blarl zazozon vowurol.")), base)).verdict, "unknown");
  });

  it("a stance join after because denies only the link: the claim stands (verb-and-stance-joins.md#stance-joins)", async () => {
    const t = translate(m([], [ab("zazozon vowurol thahum blanurul thul.")]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(cause\(anuru,owuro\(z\(azozo\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(anuru\)/m);
    assert.equal((await follows(m([], [ab("zazozon vowurol thahum blanurul thul.")]), walks, base)).verdict, "yes");
  });
});

describe("solve: ranks and ties (R1-8, R4c-1, R4c-2 and D17, R4c decisions 1 to 4, D21, D22)", () => {
  const r = (labels: string[], extra: string[] = []) => log("lists", labels, extra);
  const yes = async (labels: string[], question: string, verdict = "yes") => assert.equal((await follows(r(labels), q(question), base)).verdict, verdict, `${labels.join("+")}: ${question}`);

  it("R4c-1: r1, the superlative is most(S, A), answered as said; a degree goes to the notes", async () => {
    await yes(["r1"], ab("yel zahelan zol guzemel."));
    await yes(["r1"], ab("yel zahelan guzemel."), "unknown");
    const t = translate(r([], [ab("zazozon zol wohalal gamahum.")]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, ab(/^holds\(most\(dt\("slot:adj","gamahum"\),azozo\)\) :- on\("t:0\.0"\)\.$/m, "gamahum"));
    assert.deepEqual(t.notes.map((n) => n.frame.key), ["slot:nextDescriber"]);
  });

  it("R4c-2 (D17): r2, a tie answers either order and says nothing of the quality; r6, three tied pairwise", async () => {
    await yes(["r2"], ab("yel zalazun zazozon zoel gamahum."));
    await yes(["r2"], ab("yel zazozon gamahum."), "unknown");
    await yes(["r6"], ab("yel zalazun zahelan zoel gamahum."));
    await yes(["r6"], ab("yel zahelan zazozon zoel gamahum."));
  });

  it("R4c-2 (D17): r2 + r3, a closed tie clashes with a rank either way; r4 + r3, an open tie does not", async () => {
    for (const labels of [["r2", "r3"], ["r2", "r7"]]) {
      assert.deepEqual((await clashes(r(labels), base)).clashes.map((x) => x.readings), [["t:0.0", "t:0.1"]], labels.join("+"));
    }
    assert.deepEqual((await clashes(r(["r4", "r3"]), base)).clashes, []);
  });

  it("R4c-2 (D17), R4c decision 2: r5 and r8, with a verb each member acts", async () => {
    await yes(["r5"], ab("yel zazozon vowurol."));
    await yes(["r5"], ab("yel zalazun vowurol."));
    await yes(["r8"], ab("yel zahelan velunel."));
    await yes(["r8"], ab("yel zazozon zahelan zol hahunom velunel."));
  });

  it("R4c decision 1: r3 + r7, a rank one way and the other clash", async () => {
    assert.deepEqual((await clashes(r(["r3", "r7"]), base)).clashes.map((x) => x.readings), [["t:0.0", "t:0.1"]]);
  });

  it(ab("R4c decision 3: r9, three ranked in text order; r10, zaol from low to high", "zaol"), async () => {
    await yes(["r9"], ab("yel zazozon zahelan zol gamahum."));
    // The rank the other way clashes with the question's own (R4c decision 1): no.
    await yes(["r9"], ab("yel zahelan zalazun zol gamahum."), "no");
    await yes(["r10"], ab("yel zahelan zazozon zol gamahum."));
    await yes(["r10"], ab("yel zazozon zahelan zol gamahum."), "no");
  });

  it("R4c decision 4: r11 and r12, a factor is ratio(S, A, B, V), no tie and no clash", async () => {
    await yes(["r11"], ab("yel zazozon zalazun zoel gelazem."), "unknown");
    await yes(["r11"], ab("yel zazozon zalazun zoel gelazem hradol."));
    const program = translate(r(["r11", "r12"]), { lexicon: tables }).program;
    assert.match(program, ab(/^holds\(ratio\(dt\("slot:adj","gelazem"\),azozo,alazu,v\(2\)\)\) :- on\("t:0\.0"\)\.$/m, "gelazem"));
    assert.match(program, ab(/^holds\(ratio\(dt\("slot:adj","gelazem"\),azozo,alazu,v\(2\)\)\) :- on\("t:0\.1"\)\.$/m, "gelazem"));
    assert.deepEqual((await clashes(r(["r11"], [ab("zazozon zalazun zol gelazem.")]), base)).clashes, []);
  });

  it("solver-followups decision 2 (b): a ratio fits its inverse, r11 and r12 each answer the other wording", async () => {
    await yes(["r11"], ab("yel zalazun zazozon zoel gelazem hrudol."));
    await yes(["r12"], ab("yel zazozon zalazun zoel gelazem hradol."));
    await yes(["r12"], ab("yel zalazun zazozon zoel gelazem hrudol."));
    await yes(["r11"], ab("yel zalazun zazozon zoel gelazem hradol."), "unknown");
    await yes(["r11"], ab("yel zalazun zazozon zoel gamahum hrudol."), "unknown");
  });
  it("D21: a rank, tie, superlative or ratio question on another scale, or with another factor or ending, does not fit", async () => {
    await yes(["r3"], ab("yel zazozon zalazun zol gelazem."), "unknown");
    await yes(["r2"], ab("yel zazozon zalazun zoel gelazem."), "unknown");
    await yes(["r2"], ab("yel zazozon zalazun zoem gamahum."), "unknown");
    await yes(["r1"], ab("yel zahelan zol gelazem."), "unknown");
    await yes(["r11"], ab("yel zazozon zalazun zoel gamahum hradol."), "unknown");
    await yes(["r11"], ab("yel zazozon zalazun zoel gelazem hrudol."), "unknown");
    // A place below the top does not fit the top, and clashes with it (D22): no.
    await yes(["r15"], ab("yel zahelan zol wrogel gelazem."), "no");
  });

  it("D22: r13, a place on a scale is place(S, A, N): not the top, and no rank against a named member", async () => {
    const t = translate(r(["r13"]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, ab(/^holds\(place\(dt\("slot:adj","gelazem"\),ahela,rk\(3\)\)\) :- on\("t:0\.0"\)\.$/m, "gelazem"));
    await yes(["r13"], ab("yel zahelan zol wrogel gelazem."));
    await yes(["r13"], ab("yel zahelan zol gelazem."), "no");
    // Another place for the same member clashes with the stated one: no.
    await yes(["r13"], ab("yel zahelan zol wrodol gelazem."), "no");
    await yes(["r13"], ab("yel zahelan zazozon zol gelazem."), "unknown");
  });

  it("D22: r13 + r14, two places for one member clash; r13 + r15, a place and the top clash", async () => {
    for (const labels of [["r13", "r14"], ["r13", "r15"]]) {
      assert.deepEqual((await clashes(r(labels), base)).clashes.map((x) => x.readings), [["t:0.0", "t:0.1"]], labels.join("+"));
    }
    assert.deepEqual((await clashes(r(["r13"], [ab("zahelan zol wrogel guzemel.")]), base)).clashes, []);
  });
});

describe("solve: denials, SHARED words and channels (R4c-3 to R4c-8, D7 to D9, R4c decisions 5, 6 and 8)", () => {
  const r = (labels: string[], extra: string[] = []) => log("lists", labels, extra);
  const n = (labels: string[], extra: string[] = []) => log("channels", labels, extra);
  const said = async (l: ReturnType<typeof r>, question: string) => (await follows(l, q(question), base)).verdict;

  it("R4c-3 (D7): l7, ue denies each listed item; the outside item adds nothing", async () => {
    assert.equal(await said(r(["l7"]), ab("yel zalazun dobodel vozedal.")), "no");
    assert.equal(await said(r(["l7"]), ab("yel zalazun dogozel vozedal.")), "unknown");
  });

  it("R4c-4 (D9): l8, two u lists deny every pairing", async () => {
    assert.equal(await said(r(["l8"]), ab("yel zalazun dogozel vayebel.")), "no");
    assert.equal(await said(r(["l8"]), ab("yel zazozon dodozel vayebel.")), "no");
  });

  it("R4c-5: l9, a SHARED hook is a detail of each member; a verb join's /h/ or /d/ is in each verb's term", async () => {
    const t = translate(r(["l9"]), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const p of ["z1", "z2"]) assert.match(t.program, new RegExp(ab(`^detail\\(nm\\("t:0\\.0",${p}\\),dt\\("hookJob:genitive","om",ahela,w\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "om"), "m"));
    assert.equal(await said(r(["l9"]), ab("yel zogozel vowurol.")), "yes");
    // solver-followups decision 1 (a): the question's clause-level genitive is a detail of its /z/ noun.
    assert.equal(await said(r(["l9"]), ab("yel zogozel om blahelan vowurol.")), "yes");
    assert.equal(await said(r(["l9"]), ab("yel zogozel om blazozon vowurol.")), "unknown");
    assert.equal(await said(r([], [ab("zogozel om blahelan vowurol.")]), ab("yel zogozel om blahelan vowurol.")), "yes");
    // Past the `bl-` word of the SHARED `gegunum` too (list-structure.md#a-word-for-the-whole-list), as after one noun's.
    assert.equal(await said(r([], [ab("zodozel gegunum blazozon om blahelan vowurol.")]), ab("yel zodozel om blahelan vowurol.")), "yes");
    for (const item of [ab("zodozel"), ab("zogozel")]) assert.equal(await said(r([], [ab("zodozel zogozel zal gegunum blazozon om blahelan vowurol.")]), ab(`yel ${item} om blahelan vowurol.`)), "yes", item);
    assert.equal(await said(r([], [ab("zazozon vowurol veruvol val hahunom.")]), ab("yel zazozon veruvol hahunom.")), "yes");
    assert.equal(await said(r([], [ab("zazozon vozedal vayebel val dobodel.")]), ab("yel zazozon dobodel vayebel.")), "yes");
  });

  it("R4c-6: a likeness with no bl- word, each member to each other member", async () => {
    const l = r([], [ab("zazozon zalazun zal gewem.")]);
    assert.equal(await said(l, ab("yel zazozon gewem blalazun.")), "yes");
    assert.equal(await said(l, ab("yel zalazun gewem blazozon.")), "yes");
  });

  it("R4c-7: l10, a collective adjective holds of the list as one, with no member facts", async () => {
    const t = translate(r(["l10"]), { lexicon: tables });
    assert.match(t.program, /^holds\(isa\(ls\("t:0\.0",z\),joint\(arole_m\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^member\(/m);
    assert.equal(await said(r(["l10"]), ab("yel zobonol garolem.")), "unknown");
  });

  it("R4c-8 (D8): n1 to n3 and n5, a channel on your own claim is row 1, the frames in the notes; n4, carried, clashes with n1", async () => {
    assert.equal(await said(n(["n1"]), ab("yel zalazun vudurul.")), "yes");
    assert.equal(await said(n(["n2"]), ab("yel zalazun vudurul.")), "yes");
    assert.equal(await said(n(["n3"]), ab("yel zazozon vezuvel.")), "yes");
    assert.equal(await said(n(["n5"]), ab("yel zalazun vudurul.")), "yes");
    assert.deepEqual(translate(n(["n1"]), { lexicon: tables }).notes.map((x) => x.frame.key), ["overlay:evidential:stance", "lexReading:number:stance"]);
    assert.deepEqual((await clashes(n(["n1", "n4"]), base)).clashes.map((x) => x.readings), [["t:0.0", "t:0.1"]]);
  });

  it("R4c decision 6: the evidence clause claims the grounds too, with grounds(E, C), apart from cause", async () => {
    const l = n([], [ab("zalazun vabuvul theyom blarl zazozon vozumul.")]);
    const t = translate(l, { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(grounds\(ozumu\(z\(azozo\)\),abuvu\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /cause\(/);
    assert.equal(await said(l, ab("yel zazozon vozumul.")), "yes");
    assert.equal(await said(l, ab("yel zalazun vabuvul.")), "yes");
  });

  it(ab("dependents.md#time-hinges: `herom blarl` claims both events and while(E1, E2), inline or with the next sentence"), async () => {
    const next = n([], [ab("zazozon vowurol herom blarl. zalazun vehohel.")]);
    const t = translate(next, { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(while\(owuro\(z\(azozo\)\),ehohe\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /cause\(/);
    assert.equal(await said(next, ab("yel zazozon vowurol.")), "yes");
    assert.equal(await said(next, ab("yel zalazun vehohel.")), "yes");
    const inline = n([], [ab("zazozon vozuyel herom blarl zalazun vowurol.")]);
    const u = translate(inline, { lexicon: tables });
    assert.deepEqual(u.left, []);
    assert.match(u.program, /^holds\(while\(ozuye\(z\(azozo\)\),owuro\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await said(inline, ab("yel zazozon vozuyel.")), "yes");
    assert.equal(await said(inline, ab("yel zalazun vowurol.")), "yes");
    // With no next sentence the stand-in stays unread, as before.
    const trailing = translate(n([], [ab("zazozon vowurol. herom blarl.")]), { lexicon: tables });
    assert.deepEqual(trailing.left.map((l) => [l.reason, l.key]), [["unused", "lexReading:standIn"]]);
  });

  it("R4c decisions 5 and 8: a verbless list alone is not well formed, and after a sentence is a short reply; a SHARED number word that is no kin number stays left", () => {
    const left = (text: string) => translate(r([], [text]), { lexicon: tables }).left.map((l) => [l.reason, l.key]);
    assert.equal(r([], [ab("zobudal zuel")]).rejected.length, 1);
    assert.deepEqual(left(ab("zazozon vowurol. zobudal zuel")), []);
    assert.deepEqual(left(ab("zazozon zalazun zal grodol.")), [["unused", "shared:distribute"]]);
  });
});

describe("solve: links that add no term (R4d-1 to R4d-5, R4d decisions O-1, O-4, O-5)", () => {
  // Each item is a solve-links.txt label or an Ageben line (a question the fixture cannot hold).
  const lk = (...items: string[]) => logOf(items.map((x, at) => named(fixture("links").get(x) ?? x, at)), tables);
  const said = async (l: ReturnType<typeof lk>, question: string) => (await follows(l, q(question), base)).verdict;
  const notes = (l: ReturnType<typeof lk>) => translate(l, { lexicon: tables }).notes.map((n) => `${n.reading} ${n.frame.key}`);
  const ask = (text: string) => ab(`Azozon: ${text}`, "Azozon");

  it("R4d-1: lk1 to lk5, a linker, topic word or agenda number is a note and the clause stands; lk4, a topic word alone writes nothing", async () => {
    assert.equal(await said(lk("lk1"), ab("yel zalazun veruvol.")), "yes");
    assert.deepEqual(notes(lk("lk1")), ["t:0.1 unit:linker"]);
    assert.equal(await said(lk("lk2"), ab("yel zalazun veruvol.")), "yes");
    assert.equal(await said(lk("lk2"), ab("yel zalazun vezuvel.")), "no");
    assert.equal(await said(lk("lk3"), ab("yel zazozon vehohel.")), "yes");
    const four = translate(lk("lk4"), { lexicon: tables });
    assert.deepEqual(four.left, []);
    assert.match(four.program, /^on\("t:0\.0"\)\.\n% t:0\.1$/m);
    assert.equal(await said(lk("lk4"), ab("yel zalazun veruvol.")), "yes");
    assert.equal(await said(lk("lk5"), ab("yel zazozon vayebel.")), "yes");
  });

  it(ab("O-1: lk1, xahom adds cause(Prior, Next), which not because denies; xugohul adds none", "xahom", "xugohul"), async () => {
    assert.match(translate(lk("lk1"), { lexicon: tables }).program, /^holds\(cause\(owuro\(z\(azozo\)\),eruvo\(z\(alazu\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.deepEqual((await clashes(lk("lk1", ab("zalazun veruvol thahum thul blarl zazozon vowurol.")), base)).clashes.map((c) => c.readings), [["t:0.1", "t:0.2"]]);
    assert.doesNotMatch(translate(lk("lk2"), { lexicon: tables }).program, /cause\(/);
  });

  it("R4d-2: lk7 + lk8 to lk11, a verdict takes the question's claim (yes or its denial); lk12 + lk13 clash; lk14 stands", async () => {
    const q7 = ask(ab("yel zalazun vowurol."));
    assert.equal(await said(lk(q7, "lk8"), ab("yel zalazun vowurol.")), "yes");
    assert.equal(await said(lk(q7, "lk9"), ab("yel zalazun vowurol.")), "no");
    assert.equal(await said(lk(q7, "lk10"), ab("yel zalazun vowurol.")), "yes");
    assert.deepEqual(notes(lk(q7, "lk10")), ["t:1.0 edge:polar"]);
    assert.equal(await said(lk(q7, "lk11"), ab("yel zalazun vowurol.")), "yes");
    assert.deepEqual(translate(lk(q7, "lk8"), { lexicon: tables }).left.map((l) => l.key), ["edge:force"]);
    assert.deepEqual((await clashes(lk("lk12", "lk13"), base)).clashes.map((c) => c.readings), [["t:0.0", "t:1.0"]]);
    assert.equal(await said(lk("lk14"), ab("yel zazozon vowurol.")), "yes");
    assert.deepEqual((await clashes(lk("lk14"), base)).clashes, []);
  });

  it("R4d-2: a first mention in the question takes the answer's constants under yes, its kind under no; a fill question's verdict stays left", () => {
    const yes = translate(lk(ask(ab("yel zazozon dodozel vayebel.")), "lk8"), { lexicon: tables });
    assert.match(yes.program, /^holds\(ayebe\(z\(azozo\),d\(nm\("t:1\.0",d\)\)\)\) :- on\("t:1\.0"\)\.$/m);
    assert.ok(yes.witnesses.get("t:1.0")?.size);
    assert.match(translate(lk(ask(ab("yel zazozon dodozel vayebel.")), "lk9"), { lexicon: tables }).program, /^holds\(neg\(ayebe\(z\(azozo\),d\(odoze\)\)\)\) :- on\("t:1\.0"\)\.$/m);
    assert.deepEqual(translate(lk(ask(ab("yel zar vowurol.")), "lk8"), { lexicon: tables }).left.map((l) => [l.reason, l.key]), [["noRow", "edge:force"], ["unused", "edge:polar"]]);
  });

  it("R4d-3, O-5: lk15 + lk16, lk17 + lk18, a polar word with no verdict claims nothing and is not left; so does one on a command or an offer", async () => {
    const q15 = lk(ask(ab("yel zalazun vezuvel.")), "lk16");
    assert.equal(await said(q15, ab("yel zalazun vezuvel.")), "unknown");
    // T stays open: no world denies it (couldBe answers yes only where a choice could make T hold).
    assert.equal((await couldBe(q15, q(ab("yel zalazun vezuvel.")), base)).verdict, "unknown");
    assert.deepEqual(translate(q15, { lexicon: tables }).left.map((l) => l.reading), ["t:0.0"]);
    const q17 = lk(ask(ab("yel zazozon vowurol ul blohahal.")), "lk18");
    assert.equal(await said(q17, ab("yel zazozon vowurol ul blohahal.")), "unknown");
    assert.deepEqual(translate(q17, { lexicon: tables }).left.map((l) => l.reading), ["t:0.0"]);
    const command = lk(ask(ab("yol zalazun vowurol.")), ab("Alazun: yaol."));
    assert.equal(await said(command, ab("yel zalazun vowurol.")), "unknown");
    assert.deepEqual(translate(command, { lexicon: tables }).left.map((l) => l.reading), ["t:0.0"]);
    const offer = lk(ask(ab("yel zalazun vowurol.")), ab("Alazun: yael."));
    assert.equal(await said(offer, ab("yel zalazun vowurol.")), "unknown");
    assert.deepEqual(notes(offer), ["t:1.0 edge:polar"]);
  });

  it("R4d-4: lk19 to lk22, a tag is used once its phrase is written", async () => {
    assert.equal(await said(lk("lk19"), ab("yel zodozel dugedel vayebel.")), "yes");
    assert.equal(await said(lk("lk19"), ab("yel zodozel vowurol.")), "yes");
    assert.equal(await said(lk("lk20", "lk21"), ab("yel zazozon vezuvel.")), "yes");
    assert.equal(await said(lk("lk22"), ab("yel zodozel vowurol.")), "yes");
  });

  it("R4d-5: lk23 to lk27, a discourse hook that adds, rewords or returns keeps its clause", async () => {
    assert.equal(await said(lk("lk23"), ab("yel zalazun vowurol.")), "yes");
    assert.equal(await said(lk("lk24"), ab("yel zazozon vowurol.")), "yes");
    assert.equal(await said(lk("lk25"), ab("yel zalazun vezuvel.")), "yes");
    assert.equal(await said(lk("lk26"), ab("yel zalazun vowurol.")), "yes");
    assert.equal(await said(lk("lk27"), ab("yel zahelan godozel.")), "yes");
    assert.deepEqual(notes(lk("lk24")), ["t:1.0 edge:hook"]);
  });

  it(ab("O-4: lk40, -r claims as -l does, with the word in the notes; on a question too", "-r", "-l"), async () => {
    assert.equal(await said(lk("lk40"), ab("yel zazozon vowurol.")), "yes");
    assert.deepEqual(notes(lk("lk40")), ["t:1.0 edge:polar"]);
    assert.equal(await said(lk(ask(ab("yel zalazun vowurol.")), ab("Alazun: yaor.")), ab("yel zalazun vowurol.")), "yes");
  });

  it("R4d-2: a verdict on a check-back answers the claim the check-back asks about (polar-inventory.md#check-backs)", async () => {
    // The check-back itself has no row, so the fixture cannot hold it.
    const claim = ask(ab("zalazun vowurol."));
    const back = ab("Ahelan: yel yaol.");
    const t = translate(lk(claim, back, ask(ab("yaol."))), { lexicon: tables });
    assert.deepEqual(t.left.map((l) => `${l.reading} ${l.reason} ${l.key}`), ["t:1.0 noRow edge:force"]);
    assert.match(t.program, /^holds\(owuro\(z\(alazu\)\)\) :- on\("t:2\.0"\)\.$/m);
    assert.equal(await said(lk(claim, back, ask(ab("yaol."))), ab("yel zalazun vowurol.")), "yes");
    assert.deepEqual((await clashes(lk(claim, back, ab("Alazun: yuol.")), base)).clashes.map((c) => c.readings), [["t:0.0", "t:2.0"]]);
  });
});

describe("solve: links that point back (R4d-6 to R4d-8, R4d decisions O-2, O-3)", () => {
  const lk = (...items: string[]) => logOf(items.map((x, at) => named(fixture("links").get(x) ?? x, at)), tables);
  const said = async (l: ReturnType<typeof lk>, question: string) => (await follows(l, q(question), base)).verdict;
  const left = (l: ReturnType<typeof lk>) => translate(l, { lexicon: tables }).left;

  it("R4d-6: lk28, the occasion clause is the marker's data, and the stand-in is used", async () => {
    assert.deepEqual(left(lk("lk28")), []);
    assert.equal(await said(lk("lk28"), ab("yel zawan vebal.")), "unknown");
  });

  it("R4d-7: lk29 to lk31, a point-back hook takes the landmark of the hook it resumes; under a denial it stays inside", async () => {
    assert.equal(await said(lk("lk29"), ab("yel zalazun vehohel el blohahal.")), "yes");
    assert.equal(await said(lk("lk29"), ab("yel zalazun vehohel.")), "yes");
    assert.equal(await said(lk("lk30"), ab("yel zalazun vehohel.")), "unknown");
    assert.equal(await said(lk("lk31"), ab("yel zalazun varuyol aol blabewol.")), "yes");
    assert.equal(await said(lk(ab("zodozel om blohahal vezuvel. zogozel veruvol ur.")), ab("yel zogozel veruvol ul blohahal.")), "yes");
  });

  it("R4d-8: lk32, lk33, a stand-in pointing back holds the latest content of its kind, not claimed again", async () => {
    assert.equal(await said(lk("lk32"), ab("yel zazozon vezuyol darl zalazun vehohel.")), "yes");
    assert.equal(await said(lk("lk32"), ab("yel zalazun vehohel.")), "yes");
    assert.equal(await said(lk("lk33"), ab("yel zalazun valom durl vehohel.")), "yes");
  });

  it("a stand-in pointing back at a denied or a joined sentence holds the sentence's own term, as one said after the stand-in is", async () => {
    const back = (first: string) => logOf([ab(`${first} zazozon vezuyol darth.`)].map((text) => ({ speaker: "a", at: 0, text })), tables);
    const denied = back(ab("zalazun vehohel vul."));
    assert.equal(await said(denied, ab("yel zazozon vezuyol darm zalazun vehohel vul.")), "yes");
    assert.equal(await said(denied, ab("yel zazozon vezuyol darm zalazun vehohel.")), "unknown");
    assert.match(translate(denied, { lexicon: tables }).program, /^holds\(ezuyo\(z\(azozo\),d\(cl\(neg\(ehohe\(z\(alazu\)\)\)\)\)\)\)/m);
    const joined = back(ab("zalazun vehohel xal zahelan veruvol."));
    assert.equal(await said(joined, ab("yel zazozon vezuyol darm zalazun vehohel xal zahelan veruvol.")), "yes");
    assert.equal(await said(joined, ab("yel zazozon vezuyol darm zalazun vehohel.")), "unknown");
  });

  it("a question's own stand-in pointing back holds the log's sentence, also when the window has dropped earlier turns", async () => {
    const turns = (texts: string[]) => texts.map((text, at) => ({ speaker: "a", at, text }));
    const ask = async (l: Log, text: string) => {
      const answer = await follows(l, readQuestion(l, text, tables)[0]!, base);
      assert.deepEqual(answer.left, [], text);
      return [answer.verdict, ...answer.because];
    };
    // The last statement is the stand-in's own sentence, so the question asks about something else.
    const own = logOf(turns([ab("zalazun vehohel. zazozon vezuyol darth.")]), tables);
    assert.deepEqual(await ask(own, ab("yel zazozon vezuyol darth.")), ["unknown"]);
    const three = [ab("zalazun vehohel."), ab("zazozon vezuyol darth."), ab("zalazun vehohel.")];
    assert.deepEqual(await ask(logOf(turns(three), tables), ab("yel zazozon vezuyol darth.")), ["yes", "t:0.1"]);
    assert.deepEqual(await ask(logOf(turns(three), tables), ab("yel zahelan vezuyol darth.")), ["unknown"]);
    assert.deepEqual(await ask(logOf(turns([ab("zazozon vezuyol darl zalazun vehohel."), ab("zalazun vehohel.")]), tables), ab("yel zazozon vezuyol darth.")), ["yes", "t:0.0"]);
    const cut = buildLog(turns([ab("zahelan vowurol."), ...three]), tables, { window: 2 });
    assert.equal(cut.entries[0]!.sentences, undefined);
    assert.equal((await ask(cut, ab("yel zazozon vezuyol darth.")))[0], "yes");
  });

  it(ab("row 50: a `xan` step to or from a denied clause writes no `then`, as `xun` writes none"), async () => {
    const seq = (text: string) => logOf([{ speaker: "a", at: 0, text }], tables);
    for (const text of [ab("zazozon vehohel vul xan zalazun vowurol."), ab("zazozon vehohel xan zalazun vowurol vul.")]) {
      assert.doesNotMatch(translate(seq(text), { lexicon: tables }).program, /then\(/, text);
      assert.equal(await said(seq(text), ab(`yel ${text}`)), "yes", text);
    }
    assert.equal(await said(seq(ab("zazozon vehohel xan zalazun vowurol vul.")), ab("yel zazozon vehohel xun zalazun vowurol.")), "yes");
  });

  it("row 64: lk50, lk51, a speech-act verb holds the sentence after it, which is not claimed", async () => {
    assert.equal(await said(lk("lk50"), ab("yel zazozon varn zalazun vehohel.")), "yes");
    assert.equal(await said(lk("lk50"), ab("yel zazozon varn zahelan vehohel.")), "unknown");
    assert.equal(await said(lk("lk50"), ab("yel zazozon vuorn zalazun vehohel.")), "unknown");
    assert.equal(await said(lk("lk50"), ab("yel zalazun vehohel.")), "unknown");
    assert.equal(await said(lk("lk51"), ab("yel zazozon vuorn zalazun vehohel.")), "yes");
  });

  it(ab("O-2: lk37, lk38, el and ur withdraw the claim before them; the hook is a note", "el", "ur"), async () => {
    assert.equal(await said(lk("lk37"), ab("yel zalazun veruvol.")), "unknown");
    assert.equal(await said(lk("lk37"), ab("yel zalazun vezuvel.")), "yes");
    assert.equal(await said(lk("lk38"), ab("yel zalazun veruvol.")), "unknown");
    const t = translate(lk("lk37"), { lexicon: tables });
    assert.doesNotMatch(t.program, /^on\("t:0\.0"\)\.$/m);
    assert.deepEqual(t.notes.map((n) => `${n.reading} ${n.frame.key}`), ["t:1.0 edge:hook"]);
  });

  it("O-3: lk39, lk42, lk43, an exception keeps the general claim minus the members it names, with no clash", async () => {
    assert.equal(await said(lk("lk39"), ab("yel zalazun vowurol.")), "no");
    assert.deepEqual((await clashes(lk("lk39"), base)).clashes, []);
    assert.equal(await said(lk("lk42"), ab("yel zalazun vewobol.")), "no");
    assert.deepEqual((await clashes(lk("lk42"), base)).clashes, []);
    assert.match(translate(lk("lk42"), { lexicon: tables }).program, /^holds\(ewobo\(z\(X\)\)\) :- holds\(isa\(X,ebeze\)\), X!=alazu, on\("t:0\.1"\)\.$/m);
    assert.equal(await said(lk("lk43"), ab("yel zalazun vewobol.")), "no");
    assert.equal(await said(lk("lk43"), ab("yel zazozon vewobol.")), "yes");
    assert.deepEqual((await clashes(lk("lk43"), base)).clashes, []);
  });
});

describe("solve: joined verbs (R4d-9, R4d-10)", () => {
  const lk = (...items: string[]) => logOf(items.map((x, at) => named(fixture("links").get(x) ?? x, at)), tables);
  const said = async (l: ReturnType<typeof lk>, question: string) => (await follows(l, q(question), base)).verdict;
  const left = (l: ReturnType<typeof lk>) => translate(l, { lexicon: tables }).left;

  it(ab("R4d-9: lk34, lk35, a closed val verb list claims each verb, with the shared object; the list is a part", "val"), async () => {
    assert.equal(await said(lk("lk34"), ab("yel zazozon dabedal vozedal.")), "yes");
    assert.equal(await said(lk("lk34"), ab("yel zazozon dabedal vugudol.")), "yes");
    assert.equal(await said(lk("lk35"), ab("yel zazozon veruvol.")), "yes");
    assert.equal(await said(lk("lk35"), ab("yel zazozon vowurol.")), "yes");
    assert.deepEqual(left(lk("lk35")), []);
    assert.match(translate(lk("lk35"), { lexicon: tables }).program, /^holds\(eruvo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    // A verb's own object stays its own; a member list in a role takes row 11 per verb.
    assert.equal(await said(lk(ab("zazozon dalazun vayebel vowurol val.")), ab("yel zazozon dalazun vayebel.")), "yes");
    assert.equal(await said(lk(ab("zazozon dalazun vayebel vowurol val.")), ab("yel zazozon vowurol.")), "yes");
    assert.equal(await said(lk(ab("zazozon zalazun zal vowurol veruvol val.")), ab("yel zalazun veruvol.")), "yes");
  });

  it(ab("R4d-9: lk44, an open vam verb list claims each listed verb, as an open zam list claims each member", "vam", "zam"), async () => {
    assert.deepEqual(left(lk("lk44")), []);
    assert.equal(await said(lk("lk44"), ab("yel zazozon vowurol.")), "yes");
    assert.equal(await said(lk("lk44"), ab("yel zazozon veruvol.")), "yes");
  });

  it("R4d-9: lk45, first mentions in two verbs' own objects are two individuals, nm(Id, d1) and nm(Id, d2)", async () => {
    assert.deepEqual(left(lk("lk45")), []);
    assert.equal(await said(lk("lk45"), ab("yel zazozon dabedal vugudol.")), "yes");
    assert.equal(await said(lk("lk45"), ab("yel zazozon daledel vozedal.")), "yes");
    assert.equal(await said(lk("lk45"), ab("yel zazozon dabedal vozedal.")), "unknown");
    const program = translate(lk("lk45"), { lexicon: tables }).program;
    assert.match(program, /^holds\(ugudo\(z\(azozo\),d\(nm\("t:0\.0",d1\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(program, /^holds\(ozeda\(z\(azozo\),d\(nm\("t:0\.0",d2\)\)\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it(ab("R4d-10: lk36, wubam pairs the verb list with the subject list by index", "wubam"), async () => {
    assert.deepEqual(left(lk("lk36")), []);
    assert.equal(await said(lk("lk36"), ab("yel zalazun veruvol.")), "yes");
    assert.equal(await said(lk("lk36"), ab("yel zazozon vowurol.")), "yes");
    assert.equal(await said(lk("lk36"), ab("yel zalazun vowurol.")), "unknown");
    assert.equal(await said(lk("lk36"), ab("yel zazozon veruvol.")), "unknown");
    assert.match(translate(lk("lk36"), { lexicon: tables }).program, /^holds\(eruvo\(z\(X\)\)\) :- member\(ls\("t:0\.0",z\),X,2\), on\("t:0\.0"\)\.$/m);
    // An exception skips its member in the paired rule, with no clash (O-3).
    assert.equal(await said(lk("lk36", ab("ul zalazun veruvol vul.")), ab("yel zalazun veruvol.")), "no");
    assert.deepEqual((await clashes(lk("lk36", ab("ul zalazun veruvol vul.")), base)).clashes, []);
  });
});

describe("solve: NOTIONAL (R4d decision O-6, decision 4)", () => {
  const lk = (...items: string[]) => logOf(items.map((x, at) => named(fixture("links").get(x) ?? x, at)), tables);
  const said = async (l: ReturnType<typeof lk>, question: string) => (await follows(l, readQuestion(l, question, tables)[0]!, base)).verdict;
  const left = (l: ReturnType<typeof lk>) => translate(l, { lexicon: tables }).left.map((x) => [x.reason, x.construction]);
  const notes = (l: ReturnType<typeof lk>) => translate(l, { lexicon: tables }).notes.map((n) => `${n.reading} ${n.frame.key}`);

  it("lk41, NOTIONAL and the sentence it carries to are view(notional(Id), T), never your claim; steps inside it clash", async () => {
    assert.deepEqual(left(lk("lk41")), []);
    assert.deepEqual(notes(lk("lk41")), ["t:0.0 overlay:notional:stance", "t:0.1 carry:notional"]);
    assert.equal(await said(lk("lk41"), ab("yel zazozon vehohel.")), "unknown");
    assert.equal(await said(lk("lk41"), ab("yel zazozon vowurol.")), "unknown");
    const program = translate(lk("lk41"), { lexicon: tables }).program;
    assert.match(program, /^holds\(view\(notional\("t:0\.0"\),ehohe\(z\(azozo\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.doesNotMatch(program, /^holds\(ehohe/m);
    // A carried step denying the supposition clashes inside it (Holders row 4), never with your own claim.
    const inside = (await clashes(lk(ab("zazozon theyur vowurol. zazozon vowurol vul.")), base)).clashes;
    assert.deepEqual(inside.map((c) => [c.atom, c.english]), [['view(notional("t:0.0"),owuro(z(azozo)))', "In the imagined view these cannot all hold: t:0.0, t:0.1."]]);
    assert.deepEqual((await clashes(lk(ab("zazozon vowurol. zazozon theyum vowurol vul.")), base)).clashes, []);
    // An *if* inside the supposition runs inside it: the outcome is supposed, not yours.
    const hinge = lk(ab("zazozon theyur vowurol thohem blarl zalazun vehohel. zalazun vehohel."));
    assert.match(translate(hinge, { lexicon: tables }).program, /^holds\(view\(notional\("t:0\.0"\),owuro\(z\(azozo\)\)\)\) :- holds\(view\(notional\("t:0\.0"\),if\(/m);
    assert.equal(await said(hinge, ab("yel zazozon vowurol.")), "unknown");
  });

  it("decision 4: one holder per supposition; two separate suppositions never clash with each other", async () => {
    const two = lk(ab("zazozon theyum vowurol. zazozon theyum vowurol vul."));
    assert.deepEqual(left(two), []);
    const program = translate(two, { lexicon: tables }).program;
    assert.match(program, /^holds\(view\(notional\("t:0\.0"\),owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(program, /^holds\(view\(notional\("t:0\.1"\),neg\(owuro\(z\(azozo\)\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.deepEqual((await clashes(two, base)).clashes, []);
  });

  it("decision 4 (open decision 1): a NOTIONAL question asks in the latest supposition's view; with none, unknown", async () => {
    assert.equal(await said(lk("lk41"), ab("yel zazozon theyum vehohel.")), "yes");
    assert.equal(await said(lk("lk41"), ab("yel zazozon theyum vowurol.")), "yes");
    const two = lk(ab("zazozon theyum vowurol. zazozon theyum vowurol vul."));
    assert.equal(await said(two, ab("yel zazozon theyum vowurol.")), "no");
    assert.equal(await said(lk(ab("zazozon theyum vowurol vul. zazozon theyum vowurol.")), ab("yel zazozon theyum vowurol.")), "yes");
    assert.equal(await said(lk(ab("zazozon vowurol.")), ab("yel zazozon theyum vowurol.")), "unknown");
  });
});

describe("solve: restrictor occasions come from the reader's Frame.occasions (reader-solver boundary B1)", () => {
  const walks = q(ab("zazozon hahunom vowurol."));
  it(ab("hual after an intensity adverb is bare: it claims the clause (a8)", "hual"), async () => {
    assert.equal((await follows(log("always", ["a8"]), walks, base)).verdict, "yes");
  });
  it(ab("hual after the verb's occasion adverb lists exceptions: marker only (a9)", "hual"), async () => {
    assert.equal((await follows(log("always", ["a9"]), walks, base)).verdict, "unknown");
  });
});

describe("solve: every clash among some readings", () => {
  const said = logOf([ab("zohol galayom."), ab("zohor galayom."), ab("zohor galayom gul.")].map((text, at) => ({ speaker: "ab"[at % 2]!, at, text })), tables);
  const ids = said.readings.map((r) => r.id);
  const sets = async (among: string[]) => (await everyClash(said, new Set(among), base)).clashes.map((c) => c.readings);

  it("gives both sets that rest on one atom, and only those of the readings asked about", async () => {
    const [a, b, denial] = ids as [string, string, string];
    assert.deepEqual(await sets(ids), [[a, denial], [b, denial]]);
    assert.deepEqual(await sets([b, denial]), [[b, denial]]);
    assert.deepEqual(await sets([a, b]), []);
  });

  it("a program over the size limit is refused, never read as no clash", async () => {
    assert.match((await everyClash(said, new Set(ids), { ...base, maxBytes: 1 })).refused!, /too large/);
  });
});
