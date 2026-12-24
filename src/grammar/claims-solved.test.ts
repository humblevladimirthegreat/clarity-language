// Tries the claims of the grammar files that the solver answers (grammar-tables.md#claims); the build's `claims` job tries the rest.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { buildLog, readQuestion } from "../interpret/log.js";
import { follows } from "../interpret/solve-questions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { namedRoots } from "./claim-words.js";
import { claimsOf, isSolved, parserOutcome, runProblem, trySolved, type Outcome, type SolvedClaim } from "./claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "./index.js";

before(warmSolver);

const tables = loadDefaultTables();
const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
const parse = parserOutcome(tables);

/** Whether the solver says a sentence follows from a text said in one turn; a text the parser refuses says nothing. */
async function followsFrom(given: string, sentence: string): Promise<Outcome> {
  const refused = [given, sentence].map(parse).find((outcome) => !outcome.ok);
  if (refused) return refused;
  const log = buildLog([{ speaker: "speaker", at: 0, text: given }], tables);
  const { verdict, left } = await follows(log, readQuestion(log, sentence, tables)[0]!, { lexicon: tables, asker: "speaker" });
  if (left.length) return { ok: false, why: "the solver leaves out a reading" };
  return verdict === "yes" ? { ok: true } : { ok: false, why: `the solver says ${verdict}` };
}

const problem = async (claim: SolvedClaim) => runProblem(claim, await trySolved(claim, options, parse, followsFrom));

test("a claim the solver answers holds, or names the words that break it", async () => {
  const cite = { anchor: "clause.md#who-acts-and-the-action", quote: "A." };
  const claim = (follows: string): SolvedClaim => ({ cite, given: "zazozon … vowurol.", follows, fill: [{ roles: ["adjective"], endings: ["concrete"], reading: ["ordinary"], family: ["content"], notGl: true }] });
  assert.equal(await problem(claim("zazozon vowurol.")), undefined);
  assert.equal(await problem(claim("zazozon ….")), undefined);
  assert.match((await problem(claim("zalazun …."))) ?? "", /break it: `zazozon g\S+ vowurol\.` \(the solver says unknown\)/);
});

test("the grammar files' claims for the solver hold", async () => {
  const failures: string[] = [];
  for (const { file, claim } of claimsOf(GRAMMAR_SOURCES)) {
    if (!isSolved(claim)) continue;
    const wrong = await problem(claim);
    if (wrong) failures.push(`${file} ${claim.cite.anchor}: "${claim.cite.quote}"\n  ${wrong}`);
  }
  assert.deepEqual(failures, []);
});
