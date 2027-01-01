/** Which say word holds on an act (docs/meta/solver.md#holders-and-say-words, row 6): sayStands over the solve-precedence fixture. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { entryOf, sayStands, verdictOf } from "./solve-say.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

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

const walks = readText(ab("zazozon vowurol."), tables)[0]!;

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
});

describe("sayStands: withdrawal under no longer (the phase over say pair row)", () => {
  it(ab("the say repeated under huvum or huvul withdraws the grant", "huvum", "huvul"), async () => {
    for (const label of ["p15", "p16"]) {
      assert.deepEqual(await ranked(["p5", label]), { verdict: "none", test: "withdrawn", holds: [], withdrawn: [["t:0.0", "t:0.1"]], fitting: 1, readings: ["t:0.1"] });
    }
  });
  it(ab("say over phase and huvur (paused) have no row and withdraw nothing", "huvur"), async () => {
    for (const text of [ab("zazozon vowurol hwuvam huvum."), ab("zazozon huvur vowurol hwuvam.")]) {
      const log = buildLog([fixture.get("p5")!, text].map((t, at) => ({ speaker: "a", at, text: t })), tables);
      const s = await sayStands(log, walks, { lexicon: tables });
      assert.deepEqual([s.verdict, s.withdrawn.length, s.holds.map((h) => h.reading), s.left.map((l) => [l.reading, l.reason])], ["allowed", 0, ["t:0.0"], [["t:0.1", "noRow"]]]);
    }
  });
});

describe("sayStands: which say word holds", () => {
  it("a tacit ban does not count beside a stated grant", async () => {
    assert.deepEqual(await ranked(["p7", "p3"]), { verdict: "allowed", test: "stated-over-tacit", holds: ["t:0.1"], withdrawn: [], fitting: 2, readings: ["t:0.1"] });
  });
  it("a tacit ban alone holds", async () => {
    assert.deepEqual(await ranked(["p7"]), { verdict: "forbidden", test: undefined, holds: ["t:0.0"], withdrawn: [], fitting: 1, readings: ["t:0.0"] });
  });
  it("the rules' ban and a person's grant, either order", async () => {
    assert.deepEqual(await ranked(["p1", "p3"]), { verdict: "forbidden", test: "ban", holds: ["t:0.0"], withdrawn: [], fitting: 2, readings: ["t:0.0"] });
    assert.deepEqual(await ranked(["p3", "p1"]), { verdict: "forbidden", test: "ban", holds: ["t:0.1"], withdrawn: [], fitting: 2, readings: ["t:0.1"] });
  });
  it("in one clause, a standing grant and this walk's ban: the ban holds, as across two turns (permission-consent.md#say-precedence)", async () => {
    assert.deepEqual(await ranked([ab("zazozon vowurol hwovam hwuvum.")]), { verdict: "forbidden", test: "ban", holds: ["t:0.0"], withdrawn: [], fitting: 2, readings: ["t:0.0"] });
    assert.deepEqual(await ranked([ab("zazozon vowurol hwuvam blalazun hwuvul.")]), { verdict: "forbidden", test: "ban", holds: ["t:0.0"], withdrawn: [], fitting: 2, readings: ["t:0.0"] });
  });
  it("each pair's verdict, the test that ranked it, and the say words that hold", async () => {
    const cases: [string, string[], [string, string | undefined, string[]]][] = [
      ["a tacit grant, then a tacit ban", ["p14", "p7"], ["forbidden", "withdrawn", ["t:0.1"]]],
      ["a tacit grant beside a stated ban", ["p14", "p1"], ["forbidden", "stated-over-tacit", ["t:0.1"]]],
      ["two persons, a grant and a ban", ["p3", "p4"], ["forbidden", "ban", ["t:0.1"]]],
      ["a standing grant and this episode's ban", ["p11", "p6"], ["forbidden", "ban", ["t:0.1"]]],
      ["an e say counts as a permission against a ban", ["p8", "p4"], ["forbidden", "ban", ["t:0.1"]]],
      ["a grant beside an e say is allowed", ["p3", "p8"], ["allowed", undefined, ["t:0.0", "t:0.1"]]],
      ["the rules' requirement beats a person's ban", ["p9", "p4"], ["required", "rule-over-person", ["t:0.0"]]],
      ["the rules' ban beats a person's requirement", ["p10", "p1"], ["forbidden", "rule-over-person", ["t:0.1"]]],
      ["between two persons the ban holds", ["p10", "p4"], ["forbidden", "ban", ["t:0.1"]]],
      ["no test orders an e say against a requirement", ["p8", "p13"], ["unsettled", undefined, ["t:0.0", "t:0.1"]]],
      ["no test orders the rules' standing requirement and their ban on this episode", ["p12", "p1"], ["unsettled", undefined, ["t:0.0", "t:0.1"]]],
    ];
    const got = [];
    for (const [why, labels] of cases) {
      const r = await ranked(labels);
      got.push([why, labels, [r.verdict, r.test, r.holds]]);
    }
    assert.deepEqual(got, cases);
  });
});

describe("sayStands: what fits", () => {
  it("no say word on the act", async () => {
    assert.deepEqual(await ranked([ab("zazozon vowurol.")]), { verdict: "none", test: undefined, holds: [], withdrawn: [], fitting: 0, readings: [] });
  });
  it("an act the solver cannot ask about is beyond, never none", async () => {
    // A universal's own act: its SHARED adjective is a part the bare claim cannot use.
    const universal = ab("zual godozel vowurol hwuvul.");
    const log = buildLog([{ speaker: "a", at: 0, text: universal }], tables);
    const s = await sayStands(log, log.readings[0]!, { lexicon: tables });
    assert.deepEqual([s.verdict, s.refused, s.left.map((l) => l.construction)], ["beyond", undefined, ["slot:adj"]]);
  });
  it("a set's say word reaches a payload's act that names more roles, as a say word on the payload does (permission-consent.md#say-reach)", async () => {
    const send = readText(ab("zazozon d<src/a.ts> vobohal balazun."), tables)[0]!;
    const fact = ab("z<src/a.ts> gavonal.");
    for (const text of [ab("zazozon dual gavonal vobohal hwovul."), ab("zazozon dual vobohal hwovul."), ab("zazozon d<src/a.ts> vobohal hwovul.")]) assert.equal((await ranked([text, fact], send)).verdict, "forbidden", text);
    // A payload no fact puts in the set, and an act that names less than the say word's.
    assert.equal((await ranked([ab("zazozon dual gavonal vobohal hwovul."), ab("z<src/a.ts> govonal.")], send)).verdict, "none");
    assert.equal((await ranked([ab("zazozon dual gavonal vobohal balazun hwovul."), fact], readText(ab("zazozon d<src/a.ts> vobohal."), tables)[0]!)).verdict, "none");
  });
  it("a say word on another act does not fit", async () => {
    const r = await ranked(["p1"], readText(ab("zalazun vowurol."), tables)[0]!);
    assert.deepEqual([r.verdict, r.fitting], ["none", 0]);
  });
});

describe("sayStands: states the rules never give", () => {
  it("a malformed sayAt atom throws", () => {
    assert.throws(() => entryOf('sayAt(s("t:0.0",say(rules,p,close,x,concrete,act)),rules,k(p),x,concrete,act)'), /malformed sayAt atom/);
    assert.throws(() => entryOf('sayAt("t:0.0",rules,k(p,u),open,concrete,act)'), /malformed say id/);
    assert.throws(() => entryOf('sayAt(s("t:0.0",say(rules,p,close,open,concrete,act)),rules,k(p),open,concrete,act)'), /malformed say key/);
  });
  it("candidates with none holding throw", () => {
    assert.throws(() => verdictOf([], 2), /2 say candidates and none holds/);
  });
});
