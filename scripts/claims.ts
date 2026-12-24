/**
 * Tries the claims of the grammar files (docs/meta/grammar-tables.md#claims) on the words their fills pick out. It is a
 * build job and reads no page; `npm run grammar-rows -- --check` checks the claims' quotes, and `npm test` the claims
 * the solver answers.
 */
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { namedRoots } from "../src/grammar/claim-words.js";
import { claimsOf, isSolved, isTried, parserOutcome } from "../src/grammar/claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../src/grammar/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpRel } from "../src/tmp-paths.js";
import { everyWord, parserKey, runClaims, type Passes } from "./lib/claims-run.ts";
import { readJson, writeJson } from "./lib/test-cache.ts";

/** Where the passes are kept. */
export const PASSES_FILE = tmpRel("cache", "claims.json");
/** How many claims `--every-word` samples. */
const SAMPLE = 12;

const cli = defineCli({
  summary:
    "Tries each claim of the grammar files (src/grammar/, `claims`) on one word of each kind its fill picks out, and\n" +
    "prints each that fails: its sentence, how many words were tried, and the first few that break it. A claim whose\n" +
    `last pass still stands (${PASSES_FILE}) is not tried again. A build job; exits 1 on a failure.`,
  flags: {
    "no-cache": { type: "boolean", help: "try every claim, whatever passed before (the passes are still saved)" },
    "every-word": {
      type: "boolean",
      help: `the slow check of the kinds, which nothing runs on its own: tries every word of ${SAMPLE} claims, spread over the files,\nand fails when two words of one kind get different answers`,
    },
  },
});

function main(): number {
  const { flags } = cli.parse(process.argv.slice(2));
  const started = performance.now();
  const seconds = () => ((performance.now() - started) / 1000).toFixed(1);
  const tables = loadDefaultTables();
  const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
  const engine = { parse: parserOutcome(tables) };
  const claims = claimsOf(GRAMMAR_SOURCES);
  if (flags["every-word"]) {
    const parsed = claims.filter(({ claim }) => isTried(claim) && !isSolved(claim));
    const step = Math.max(1, Math.floor(parsed.length / SAMPLE));
    const sample = parsed.filter((_, at) => at % step === 0).slice(0, SAMPLE);
    const { tried, disagree } = everyWord(sample, options, engine);
    for (const d of disagree) console.error(`${d.file} ${d.claim.cite.anchor}: two words of one kind disagree\n  ${d.one}\n  ${d.other}`);
    console.log(`claims --every-word: ${sample.length} claim(s), ${tried} word(s), ${disagree.length} kind(s) whose words disagree (${seconds()}s)`);
    return disagree.length ? 1 : 0;
  }
  const file = join(REPO_ROOT, PASSES_FILE);
  const before = flags["no-cache"] ? {} : readJson<Passes>(file, {}, (value) => typeof value === "object" && value !== null);
  const run = runClaims(claims, options, engine, parserKey(REPO_ROOT, GRAMMAR_FILES), before);
  writeJson(file, run.passes);
  for (const f of run.failures) console.error(`${f.file} ${f.anchor}: "${f.quote}"\n  ${f.problem}`);
  const count = (test: (c: (typeof claims)[number]["claim"]) => boolean) => claims.filter(({ claim }) => test(claim)).length;
  console.log(
    `claims: ${claims.length} claim(s), ${count((c) => !isTried(c))} untestable, ${count((c) => isTried(c) && c.pending !== undefined)} pending, ${count((c) => isTried(c) && isSolved(c))} for the solver; ` +
      `${run.ran.length} tried on ${run.tried} word(s), ${run.kept} unchanged; ${run.failures.length} failure(s) (${seconds()}s)`,
  );
  return run.failures.length ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = main();
