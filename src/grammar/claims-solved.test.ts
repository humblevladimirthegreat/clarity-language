// Tries the claims of the grammar files that the solver answers (grammar-tables.md#claims); the build's `claims` job tries the rest.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { buildLog, readQuestion } from "../interpret/log.js";
import { follows } from "../interpret/solve-questions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { namedRoots } from "./claim-words.js";
import { claimsOf, isSolved, isTried, parserOutcome, runProblem, trySolved, type Outcome, type SolvedClaim } from "./claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "./index.js";

before(warmSolver);

const tables = loadDefaultTables();
const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
const parse = parserOutcome(tables);

/** Whether the solver says a sentence follows from a text said in one turn. The sentence is read after the text, so a pointer in it finds its noun there. */
async function followsFrom(given: string, sentence: string): Promise<Outcome> {
  const refused = [given, `${given} ${sentence}`].map(parse).find((outcome) => !outcome.ok);
  if (refused) return refused;
  const log = buildLog([{ speaker: "speaker", at: 0, text: given }], tables);
  const { verdict } = await follows(log, readQuestion(log, sentence, tables)[0]!, { lexicon: tables, asker: "speaker" });
  return verdict === "yes" ? { ok: true } : { ok: false, why: `the solver says ${verdict}` };
}

const problem = async (claim: SolvedClaim) => runProblem(claim, await trySolved(claim, options, parse, followsFrom));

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

/** How many tests the solver's claims are spread over, so that none runs as long as a test may. */
const PARTS = 5;

for (let part = 0; part < PARTS; part++)
  test(`the grammar files' claims for the solver hold (part ${part + 1} of ${PARTS})`, async () => {
    const failures: string[] = [];
    for (const { file, claim } of claimsOf(GRAMMAR_SOURCES).filter((filed): filed is typeof filed & { claim: SolvedClaim } => isTried(filed.claim) && isSolved(filed.claim)).filter((_, at) => at % PARTS === part)) {
      const wrong = await problem(claim);
      if (wrong) failures.push(`${file} ${claim.cite.anchor}: "${claim.cite.quote}"\n  ${wrong}`);
    }
    assert.deepEqual(failures, []);
  });
