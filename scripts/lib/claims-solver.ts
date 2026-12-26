/**
 * The solver as the claims' answerer (`npm run claims -- --solver`, docs/meta/grammar-tables.md#claims): what `given`
 * says is one turn, and the claim holds when the solver answers *yes* to `follows`.
 */
import { invariant } from "../../src/assert.js";
import { frameWord, type PoolOptions } from "../../src/grammar/claim-words.js";
import { claimInputs, claimOptions, fillTries, framesOf, isSolved, parserOutcome, rootsOf, trySolved, wordsIn, type Outcome, type TriedClaim } from "../../src/grammar/claims.js";
import { buildLog, readQuestion } from "../../src/interpret/log.js";
import { follows } from "../../src/interpret/solve-questions.js";
import type { Answerer } from "./claims-run.ts";

/**
 * What the solver's answer to a claim depends on beside its code: what the parser's does, and, since the solver reads a
 * word's dictionary row, each word said as it reads alone and the rows of its roots.
 */
export function solvedInputs(claim: TriedClaim, options: PoolOptions): string {
  const { tables } = options;
  const own = claimOptions(claim, options);
  const said = [...framesOf(claim).flatMap(wordsIn).flatMap((text) => frameWord(text, tables) ?? []), ...claim.fill.flatMap((fill) => fillTries(fill, own)).flatMap(({ words }) => words)];
  const words = [...new Set(said)];
  const roots = [...new Set(words.flatMap(rootsOf))];
  return JSON.stringify([claimInputs(claim, options), words, roots.map((root) => [root, tables.published.get(root), tables.compounds.get(root)])]);
}

/** The solver as the claims' answerer; `key` is what it is built from. */
export function bySolver(options: PoolOptions, key: string): Answerer {
  const { tables } = options;
  const outcome = parserOutcome(tables);
  // Trying a claim parses each text up to three times: for the words its rules leave out, before the solver is asked, and to count.
  const read = new Map<string, Outcome>();
  const parse = (text: string): Outcome => {
    const kept = read.get(text) ?? outcome(text);
    read.set(text, kept);
    return kept;
  };
  /** Whether the solver says a sentence follows from a text said in one turn. The sentence is read after the text, so a pointer in it finds its noun there. */
  const followsFrom = async (given: string, sentence: string): Promise<Outcome> => {
    const refused = [given, `${given} ${sentence}`].map(parse).find((outcome) => !outcome.ok);
    if (refused) return refused;
    const log = buildLog([{ speaker: "speaker", at: 0, text: given }], tables);
    const { verdict } = await follows(log, readQuestion(log, sentence, tables)[0]!, { lexicon: tables, asker: "speaker" });
    return verdict === "yes" ? { ok: true } : { ok: false, why: `the solver says ${verdict}` };
  };
  return {
    takes: isSolved,
    run: async (claim) => {
      invariant(isSolved(claim), "the solver was given a claim the parser answers");
      return trySolved(claim, options, parse, followsFrom);
    },
    inputs: (claim) => solvedInputs(claim, options),
    key,
  };
}
