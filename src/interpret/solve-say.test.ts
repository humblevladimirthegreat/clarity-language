/** Which say word holds on an act (docs/meta/solver.md#holders-and-say-words, row 6): sayStands over the solve-precedence fixture. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { entryOf, sayStands, verdictOf } from "./solve-say.js";

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** The fixture's Ageben lines by label. */
const fixture = new Map<string, string>();
for (const block of readFileSync(join(here, "fixtures", "solve-precedence.txt"), "utf8").split(/\n\s*\n/)) {
  const lines = block.split("\n").filter((l) => l && !l.startsWith("#"));
  if (lines.length) fixture.set(lines[0]!.replace(/^@ /, ""), lines[1]!);
}

const walks = readText("zazozon vowurol.", tables)[0]!;

/** sayStands on the act W over a log of the named entries in order (reading `i` is `t:0.i`). */
async function ranked(labels: string[], act = walks) {
  const log = buildLog(labels.map((l, at) => ({ speaker: "a", at, text: fixture.get(l) ?? l })), tables);
  const s = await sayStands(log, act, { lexicon: tables });
  assert.deepEqual(s.left, []);
  assert.equal(s.refused, undefined);
  return { verdict: s.verdict, test: s.test, holds: s.holds.map((h) => h.reading), withdrawn: s.withdrawn.map((w) => [w.entry.reading, w.by]), fitting: s.fitting.length, readings: s.readings };
}

describe("sayStands: withdrawal (a later say, the same source)", () => {
  it("the rules allow, then forbid: the ban withdraws the grant", async () => {
    assert.deepEqual(await ranked(["p2", "p1"]), { verdict: "forbidden", test: "withdrawn", holds: ["t:0.1"], withdrawn: [["t:0.0", "t:0.1"]], fitting: 2, readings: ["t:0.1"] });
  });
  it("one person grants, then bans; and bans, then grants (a source lifts its own ban)", async () => {
    assert.deepEqual(await ranked(["p5", "p6"]), { verdict: "forbidden", test: "withdrawn", holds: ["t:0.1"], withdrawn: [["t:0.0", "t:0.1"]], fitting: 2, readings: ["t:0.1"] });
    assert.deepEqual(await ranked(["p6", "p5"]), { verdict: "allowed", test: "withdrawn", holds: ["t:0.1"], withdrawn: [["t:0.0", "t:0.1"]], fitting: 2, readings: ["t:0.1"] });
  });
  it("a tacit grant, then a tacit ban", async () => {
    const r = await ranked(["p14", "p7"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["forbidden", "withdrawn", ["t:0.1"]]);
  });
});

describe("sayStands: withdrawal under no longer (the phase over say pair row)", () => {
  it("the say repeated under huvum or huvul withdraws the grant", async () => {
    for (const label of ["p15", "p16"]) {
      assert.deepEqual(await ranked(["p5", label]), { verdict: "none", test: "withdrawn", holds: [], withdrawn: [["t:0.0", "t:0.1"]], fitting: 1, readings: ["t:0.1"] });
    }
  });
  it("say over phase and huvur (paused) have no row and withdraw nothing", async () => {
    for (const text of ["zazozon vowurol hwuvam huvum.", "zazozon huvur vowurol hwuvam."]) {
      const log = buildLog([fixture.get("p5")!, text].map((t, at) => ({ speaker: "a", at, text: t })), tables);
      const s = await sayStands(log, walks, { lexicon: tables });
      assert.deepEqual([s.verdict, s.withdrawn.length, s.holds.map((h) => h.reading), s.left.map((l) => [l.reading, l.reason])], ["allowed", 0, ["t:0.0"], [["t:0.1", "noRow"]]]);
    }
  });
});

describe("sayStands: tacit after stated", () => {
  it("a tacit ban does not count beside a stated grant", async () => {
    assert.deepEqual(await ranked(["p7", "p3"]), { verdict: "allowed", test: "stated-over-tacit", holds: ["t:0.1"], withdrawn: [], fitting: 2, readings: ["t:0.1"] });
  });
  it("a tacit ban alone holds", async () => {
    assert.deepEqual(await ranked(["p7"]), { verdict: "forbidden", test: undefined, holds: ["t:0.0"], withdrawn: [], fitting: 1, readings: ["t:0.0"] });
  });
  it("a tacit grant beside a stated ban", async () => {
    const r = await ranked(["p14", "p1"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["forbidden", "stated-over-tacit", ["t:0.1"]]);
  });
});

describe("sayStands: a ban beats a permission", () => {
  it("the rules' ban and a person's grant, either order", async () => {
    assert.deepEqual(await ranked(["p1", "p3"]), { verdict: "forbidden", test: "ban", holds: ["t:0.0"], withdrawn: [], fitting: 2, readings: ["t:0.0"] });
    assert.deepEqual(await ranked(["p3", "p1"]), { verdict: "forbidden", test: "ban", holds: ["t:0.1"], withdrawn: [], fitting: 2, readings: ["t:0.1"] });
  });
  it("in one clause, a standing grant and this walk's ban: the ban holds, as across two turns (permission-consent.md#say-precedence)", async () => {
    assert.deepEqual(await ranked(["zazozon vowurol hwovam hwuvum."]), { verdict: "forbidden", test: "ban", holds: ["t:0.0"], withdrawn: [], fitting: 2, readings: ["t:0.0"] });
    assert.deepEqual(await ranked(["zazozon vowurol hwuvam blalazun hwuvul."]), { verdict: "forbidden", test: "ban", holds: ["t:0.0"], withdrawn: [], fitting: 2, readings: ["t:0.0"] });
  });
  it("two persons, a grant and a ban", async () => {
    assert.deepEqual((await ranked(["p3", "p4"])).holds, ["t:0.1"]);
  });
  it("a standing grant and this episode's ban", async () => {
    const r = await ranked(["p11", "p6"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["forbidden", "ban", ["t:0.1"]]);
  });
  it("an e say counts as a permission against a ban", async () => {
    const r = await ranked(["p8", "p4"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["forbidden", "ban", ["t:0.1"]]);
  });
  it("a grant beside an e say is allowed", async () => {
    const r = await ranked(["p3", "p8"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["allowed", undefined, ["t:0.0", "t:0.1"]]);
  });
});

describe("sayStands: a requirement against a ban", () => {
  it("the rules' requirement beats a person's ban", async () => {
    const r = await ranked(["p9", "p4"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["required", "rule-over-person", ["t:0.0"]]);
  });
  it("the rules' ban beats a person's requirement", async () => {
    const r = await ranked(["p10", "p1"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["forbidden", "rule-over-person", ["t:0.1"]]);
  });
  it("between two persons the ban holds", async () => {
    const r = await ranked(["p10", "p4"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["forbidden", "ban", ["t:0.1"]]);
  });
});

describe("sayStands: what the tests leave unordered", () => {
  it("an e say against a requirement", async () => {
    const r = await ranked(["p8", "p13"]);
    assert.deepEqual([r.verdict, r.test, r.holds], ["unsettled", undefined, ["t:0.0", "t:0.1"]]);
  });
  it("the rules' standing requirement and their ban on this episode", async () => {
    const r = await ranked(["p12", "p1"]);
    assert.deepEqual([r.verdict, r.holds], ["unsettled", ["t:0.0", "t:0.1"]]);
  });
});

describe("sayStands: what fits", () => {
  it("no say word on the act", async () => {
    assert.deepEqual(await ranked(["zazozon vowurol."]), { verdict: "none", test: undefined, holds: [], withdrawn: [], fitting: 0, readings: [] });
  });
  it("an act the solver cannot ask about is beyond, never none", async () => {
    // A universal's own act: its SHARED adjective is a part the bare claim cannot use.
    const universal = "zual godozel vowurol hwuvul.";
    const log = buildLog([{ speaker: "a", at: 0, text: universal }], tables);
    const s = await sayStands(log, log.readings[0]!, { lexicon: tables });
    assert.deepEqual([s.verdict, s.refused, s.left.map((l) => l.construction)], ["beyond", undefined, ["slot:adj"]]);
  });
  it("a say word on another act does not fit", async () => {
    const r = await ranked(["p1"], readText("zalazun vowurol.", tables)[0]!);
    assert.deepEqual([r.verdict, r.fitting], ["none", 0]);
  });
});

describe("sayStands: states the rules never give", () => {
  it("a malformed sayAt atom throws", () => {
    assert.throws(() => entryOf('sayAt(s("t:0.0",say(rules,p,u,x,l,act)),rules,k(p),x,l,act)'), /malformed sayAt atom/);
    assert.throws(() => entryOf('sayAt("t:0.0",rules,k(p,u),a,l,act)'), /malformed say id/);
    assert.throws(() => entryOf('sayAt(s("t:0.0",say(rules,p,u,a,l,act)),rules,k(p),a,l,act)'), /malformed say key/);
  });
  it("candidates with none holding throw", () => {
    assert.throws(() => verdictOf([], 2), /2 say candidates and none holds/);
  });
});
