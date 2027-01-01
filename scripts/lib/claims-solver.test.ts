// The solver as the claims' answerer (claims-solver.ts); the build's `claims for the solver` job tries the grammar files' own claims.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { runProblem, type SolvedClaim } from "../../src/grammar/claims.js";
import { GRAMMAR_FILES } from "../../src/grammar/index.js";
import { warmSolver } from "../../src/interpret/solve-warm.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { parseWithTables } from "../../src/parse/parse-core.js";
import { onEnding } from "../../src/forms/word-endings.js";
import { ENDING } from "../../src/grammar/jobs.generated.js";
import { bySolver, lastParses, solvedInputs } from "./claims-solver.ts";
import { ab } from "../../src/ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
const solver = bySolver(options, "s");

const problem = async (claim: SolvedClaim) => runProblem(claim, await solver.run(claim));

test("a claim the solver answers holds, or names the words that break it", async () => {
  const cite = { anchor: "clause.md#who-acts-and-the-action", quote: "A." };
  type Follows = Extract<SolvedClaim, { follows: string }>;
  const claim = (follows: string, rest: Partial<Follows> = {}): Follows => ({ cite, given: ab("zazozon … vowurol."), follows, fill: [{ group: "adjective", as: "adjective", only: [{ said: "A.", roots: ["azozo", "odoze"], endings: ["concrete"], plural: false }] }], ...rest });
  assert.equal(await problem(claim(ab("zazozon vowurol."))), undefined);
  assert.equal(await problem(claim(ab("zazozon …."))), undefined);
  assert.match((await problem(claim(ab("zalazun ….")))) ?? "", ab(/2 of 2 tried break it: 2 by the solver says unknown, as `zazozon g\S+ vowurol\.`/));
  // A word the solver can't answer is left out with a reason, and one the parser refuses by a rule the claim lists.
  assert.match((await problem(claim(ab("zalazun …."), { unanswered: [{ root: "odoze", why: "no row" }] }))) ?? "", /1 of 1 tried break it/);
  assert.match((await problem(claim(ab("zazozon …."), { unanswered: [{ root: "odoze", why: "no row" }] }))) ?? "", /`unanswered` says "no row", which leaves no word out/);
  const topics = (rest: Partial<Follows>) => problem(claim(ab("zazozon d… vayebel."), { given: ab("x… zazozon dalen vayebel."), fill: [{ group: "contentWord", as: "bare", only: [{ said: "A.", roots: ["odoze", "aho"], endings: ["concrete"], plural: false }] }], ...rest }));
  assert.match((await topics({})) ?? "", ab(/1 of 2 tried break it: 1 by topicUnbound, as `xahol zazozon dalen vayebel/, "xahol zazozon dalen vayebel"));
  assert.equal(await topics({ leftOut: ["topicUnbound"] }), undefined);
});

test("a claim that a sentence does not follow is asked of the solver, with the text that guards it", async () => {
  const cite = { anchor: "clause.md#who-acts-and-the-action", quote: "A." };
  type NotFollows = Extract<SolvedClaim, { notFollows: string }>;
  const sits: NotFollows["fill"] = [{ group: "verb", only: [{ said: "A.", roots: ["ehohe", "owuro"], endings: ["concrete"], plural: false }] }];
  const claim = (rest: Partial<NotFollows>): SolvedClaim => ({ cite, given: ab("zazozon valom dorl …."), notFollows: ab("zazozon …."), answer: "unknown", yesFrom: ab("zazozon …."), fill: sits, ...rest }) as SolvedClaim;
  assert.equal(await problem(claim({})), undefined);
  assert.match((await problem(claim({ answer: "no" }))) ?? "", /2 by the solver says unknown, not no/);
  assert.match((await problem(claim({ given: ab("zazozon ….") }))) ?? "", /2 by the solver says yes, not unknown/);
  // The question is one the solver can't read, or the text one it reads in part: no answer to it counts.
  assert.match((await problem(claim({ notFollows: ab("zazozon … hwadal."), yesFrom: ab("zazozon … hwadal.") }))) ?? "", /2 by the solver says beyond, not unknown/);
  assert.match((await problem(claim({ given: ab("yal yel zazozon ….") }))) ?? "", /2 by the solver says unknown, and left out token\.force/);
  assert.match((await problem(claim({ given: ab("yel yal zazozon ….") }))) ?? "", /left out token\.force/);
  // The act of a question or a command claims nothing, so leaving it out leaves out nothing that is said.
  assert.equal(await problem(claim({ given: ab("yel zazozon ….") })), undefined);
  assert.equal(await problem(claim({ given: ab("yol zazozon ….") })), undefined);
  assert.match((await problem(claim({ yesFrom: ab("zalazun ….") }))) ?? "", ab(/2 by the solver says unknown where `yesFrom` must give yes, as `zalazun/, "zalazun"));
  // The question is asked in the text's own turn, so its *you* is the text's.
  assert.equal(await problem(claim({ given: ab("zuwenx …."), notFollows: ab("zawan …."), yesFrom: ab("zawan ….") })), undefined);
});

test("a claim with `widen` is asked with the solver's switch on, and fails when no answer needs it", async () => {
  type Follows = Extract<SolvedClaim, { follows: string }>;
  const claim = (rest: Partial<Follows>): Follows => ({ cite: { anchor: "clause.md#who-acts-and-the-action", quote: "A." }, given: ab("zazozon dolamax… vayebel.", "zazozon", "vayebel"), follows: ab("zazozon d… vayebel."), widen: true, fill: [{ roles: [], root: "ezuyo", endings: ["concrete"], plural: false }], ...rest });
  assert.equal(await problem(claim({})), undefined);
  const { widen: _, ...off } = claim({});
  assert.match((await problem(off)) ?? "", /1 by the solver says unknown/);
  assert.match((await problem(claim({ follows: ab("zazozon dolamax… vayebel.", "zazozon", "vayebel") }))) ?? "", /`widen` is on, and no answer needs it/);
  assert.match((await problem(claim({ follows: ab("zazozon dolamal vayebel.") }))) ?? "", /1 by the solver says unknown/);
});

test("the last parses are kept, a refusal too, and any other parse is made fresh", () => {
  const parse = lastParses(tables);
  const text = ab("zazozon vowurol.");
  const first = parse(text, tables);
  assert.deepEqual(first, parseWithTables(text, tables));
  assert.equal(parse(text, tables), first);
  const refusal = () => { try { parse(ab("zazozon zazozon."), tables); } catch (error) { return error; } return undefined; };
  assert.ok(refusal() instanceof Error);
  assert.equal(refusal(), refusal());
  assert.deepEqual(parse(text, tables, { speakers: ["A"] }), parseWithTables(text, tables, { speakers: ["A"] }));
  assert.notEqual(parse(text, { ...tables }), first);
  for (const root of [...tables.published.keys()].slice(0, 40)) try { parse(ab(`z${onEnding(root, ENDING.concrete)} vowurol.`), tables); } catch { /* fallback: a root may take no such word; only the count matters */ }
  assert.notEqual(parse(text, tables), first);
});

test("a claim's inputs to the solver follow the dictionary rows of its words", () => {
  const claim: SolvedClaim = { cite: { anchor: "clause.md#who-acts-and-the-action", quote: "A." }, given: ab("zazozon … vowurol."), follows: ab("zazozon vowurol."), fill: [{ roles: ["adjective"], roots: ["odoze"], endings: ["concrete"], plural: false, notGl: true }] };
  const withRow = (root: string): ClassifyTables => ({ ...tables, published: new Map([...tables.published].map(([word, row]) => [word, word === root ? { ...row, gloss: "another gloss" } : row])) });
  const inputs = (on: ClassifyTables) => solvedInputs(claim, { ...options, tables: on });
  assert.ok(tables.published.has("odoze") && tables.published.has("elaze"));
  assert.notEqual(inputs(withRow("odoze")), inputs(tables));
  assert.equal(inputs(withRow("elaze")), inputs(tables));
});

test("claims that ask of one text give the same results from one log as each does from its own", async () => {
  const claims = [ab("zazozon vowurol."), ab("zazozon vehohel."), ab("zazozon ….")].map((follows): SolvedClaim => ({ cite: { anchor: "clause.md#who-acts-and-the-action", quote: "A." }, given: ab("zazozon … vowurol."), follows, fill: [{ group: "adjective", as: "adjective", only: [{ said: "A.", roots: ["azozo", "odoze"], endings: ["concrete"], plural: false }] }] }));
  const alone = await Promise.all(claims.map((claim) => bySolver(options, "s").run(claim)));
  assert.deepEqual(alone.map(({ broken }) => broken.length), [0, 2, 0]);
  const one = bySolver(options, "s");
  assert.deepEqual(await Promise.all(claims.map((claim) => one.run(claim))), alone);
  for (const [nth, claim] of claims.entries()) assert.deepEqual(await one.run(claim), alone[nth]);
});
