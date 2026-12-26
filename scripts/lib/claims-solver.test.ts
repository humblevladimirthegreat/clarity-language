// The solver as the claims' answerer (claims-solver.ts); the build's `claims for the solver` job tries the grammar files' own claims.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { runProblem, type SolvedClaim } from "../../src/grammar/claims.js";
import { GRAMMAR_FILES } from "../../src/grammar/index.js";
import { warmSolver } from "../../src/interpret/solve-warm.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { bySolver, solvedInputs } from "./claims-solver.ts";

before(warmSolver);

const tables = loadDefaultTables();
const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
const solver = bySolver(options, "s");

const problem = async (claim: SolvedClaim) => runProblem(claim, await solver.run(claim));

test("a claim the solver answers holds, or names the words that break it", async () => {
  const cite = { anchor: "clause.md#who-acts-and-the-action", quote: "A." };
  const claim = (follows: string, rest: Partial<SolvedClaim> = {}): SolvedClaim => ({ cite, given: "zazozon … vowurol.", follows, fill: [{ group: "adjective", as: "adjective", only: [{ said: "A.", roots: ["azozo", "odoze"], endings: ["concrete"], plural: false }] }], ...rest });
  assert.equal(await problem(claim("zazozon vowurol.")), undefined);
  assert.equal(await problem(claim("zazozon ….")), undefined);
  assert.match((await problem(claim("zalazun …."))) ?? "", /2 of 2 tried break it: 2 by the solver says unknown, as `zazozon g\S+ vowurol\.`/);
  // A word the solver can't answer is left out with a reason, and one the parser refuses by a rule the claim lists.
  assert.match((await problem(claim("zalazun ….", { unanswered: [{ root: "odoze", why: "no row" }] }))) ?? "", /1 of 1 tried break it/);
  assert.match((await problem(claim("zazozon ….", { unanswered: [{ root: "odoze", why: "no row" }] }))) ?? "", /`unanswered` says "no row", which leaves no word out/);
  const topics = (rest: Partial<SolvedClaim>) => problem(claim("zazozon d… vayebel.", { given: "x… zazozon dalen vayebel.", fill: [{ group: "contentWord", as: "bare", only: [{ said: "A.", roots: ["odoze", "aho"], endings: ["concrete"], plural: false }] }], ...rest }));
  assert.match((await topics({})) ?? "", /1 of 2 tried break it: 1 by topicUnbound, as `xahol zazozon dalen vayebel/);
  assert.equal(await topics({ leftOut: ["topicUnbound"] }), undefined);
});

test("a claim's inputs to the solver follow the dictionary rows of its words", () => {
  const claim: SolvedClaim = { cite: { anchor: "clause.md#who-acts-and-the-action", quote: "A." }, given: "zazozon … vowurol.", follows: "zazozon vowurol.", fill: [{ roles: ["adjective"], roots: ["odoze"], endings: ["concrete"], plural: false, notGl: true }] };
  const withRow = (root: string): ClassifyTables => ({ ...tables, published: new Map([...tables.published].map(([word, row]) => [word, word === root ? { ...row, gloss: "another gloss" } : row])) });
  const inputs = (on: ClassifyTables) => solvedInputs(claim, { ...options, tables: on });
  assert.ok(tables.published.has("odoze") && tables.published.has("elaze"));
  assert.notEqual(inputs(withRow("odoze")), inputs(tables));
  assert.equal(inputs(withRow("elaze")), inputs(tables));
});
