import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Paradigm } from "./dimensions.js";
import { featureCriteria, featureLines, holeMatches, jobRate, parseSpec, runFeature, sortRoutes, SpecError, specTuple, type FeatureSpec, type Route } from "./feature.js";
import type { FrequencyRow } from "./frequency.js";
import type { Hole } from "./holes.js";
import { ab } from "../../../src/ageben-marks.js";

const SPEC = `# a job the language already says
job: Thank someone for what they did.
band: beginner
examples:
- Thank you.
- Thanks.
- I am grateful.
families: residue
`;

const row = (key: string, rate: number): FrequencyRow => ({ key, rate, low: rate, high: rate, source: "model", model: "m", date: "2026-12-20" });
const spec = (fields: Partial<FeatureSpec> = {}): FeatureSpec => ({ job: "Say it goes toward there.", band: "intermediate", examples: ["a", "b", "c"], values: [], families: [], ...fields });
const route = (kind: Route["kind"], terms: Partial<Route["terms"]> = {}): Route => ({ kind, name: kind, terms: { exceptions: 0, rules: 0, inventory: 0, speaker: 0, ...terms }, lines: [] });

describe("the feature spec", () => {
  it("reads every part, the optional ones included", () => {
    const s = parseSpec(`${SPEC}values: toward, there\nrate: 2.5 (low 1, high 4)\n`, "toward.txt");
    assert.deepEqual(s, { job: "Thank someone for what they did.", band: "beginner", examples: ["Thank you.", "Thanks.", "I am grateful."], values: ["toward", "there"], families: ["residue"], rate: { rate: 2.5, low: 1, high: 4 } });
  });

  it("fails a spec that lacks a part, naming each", () => {
    assert.throws(() => parseSpec("band: middle\nexamples:\n- one\n- two\ncolour: red\n", "bad.txt"), (e: unknown) => {
      assert.ok(e instanceof SpecError);
      for (const part of ["no job:", "band middle is not one of", "examples: 2, a spec needs 3 or more", "unknown key colour"]) assert.ok(e.message.includes(part), part);
      return true;
    });
    assert.throws(() => parseSpec("job: x\nband: beginner\n", "short.txt"), /no examples: 3 or more/);
  });

  it("takes the spec's rate, else its band's median", () => {
    const bands = new Map([["a", "beginner" as const], ["b", "beginner" as const], ["c", "advanced" as const]]);
    const rows = [row("a", 2), row("b", 4), row("c", 10)];
    assert.deepEqual(jobRate(spec({ band: "beginner" }), rows, bands), { rate: 3, low: 3, high: 3, source: "band" });
    assert.deepEqual(jobRate(spec({ rate: { rate: 1, low: 0.5, high: 2 } }), rows, bands), { rate: 1, low: 0.5, high: 2, source: "spec" });
  });
});

describe("the routes", () => {
  it("matches a hole whose values the spec names or its job says", () => {
    const hole = { reading: "toward, there" } as Hole;
    assert.ok(holeMatches(hole, spec()));
    assert.ok(holeMatches(hole, spec({ job: "Say it goes somewhere.", values: ["Toward", "there"] })));
    assert.ok(!holeMatches({ reading: "out of, there" } as Hole, spec()));
    assert.ok(!holeMatches({ reading: "plain" } as Hole, spec({ job: "plain" })));
  });

  it("gives a paradigm's tuple from the spec's values, a dimension with none taking its plain value", () => {
    const p = { dimensions: [{ name: "hook", exponents: ["vowels"], values: { oe: { english: "toward", job: "toward" } } }, { name: "ending", exponents: ["ending"], values: { l: { english: "plain", job: "" }, r: { english: "there", job: "There" } } }] } as unknown as Paradigm;
    assert.equal(specTuple(p, ["toward", "there"]), "toward + There");
    assert.equal(specTuple(p, ["toward"]), "toward + ");
    assert.equal(specTuple(p, ["beside"]), undefined);
  });

  it("sorts by the ranked terms in order, the fixed route order breaking a tie", () => {
    const sorted = sortRoutes([route("evict"), route("fill", { inventory: 1 }), route("hole", { speaker: 4 }), route("sayable", { speaker: 9 }), route("fill")]);
    assert.deepEqual(sorted.map((r) => `${r.kind} ${r.terms.inventory} ${r.terms.speaker}`), ["fill 0 0", "evict 0 0", "hole 0 4", "sayable 0 9", "fill 1 0"]);
  });

  it("runs a spec for a job the language already says and gets the sayable route first, the criteria last and unanswered", async () => {
    const report = await runFeature(parseSpec(SPEC, "thanks.txt"));
    const first = report.routes[0]!;
    assert.equal(first.kind, "sayable");
    assert.deepEqual([first.terms.exceptions, first.terms.rules, first.terms.inventory], [0, 0, 0]);
    assert.ok(first.lines.some((l) => ab(/^"I am grateful\." -> `thawetham\.` \(3 syllables; \S+#/).test(l)), first.lines.join("\n"));
    const lines = featureLines(report);
    const criteria = featureCriteria();
    assert.ok(criteria.length >= 5 && criteria.every((c) => !c.includes("{#")));
    assert.deepEqual(lines.slice(-criteria.length), criteria.map((c) => `- [ ] ${c}`));
  });
});
