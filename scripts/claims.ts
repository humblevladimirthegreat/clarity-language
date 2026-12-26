/**
 * Tries the claims of the grammar files (docs/meta/grammar-tables.md#claims) on the words their fills pick out. It is a
 * build job and reads no page; with `--solver`, another build job, it tries the claims the solver answers. `npm run
 * grammar-rows -- --check` checks the claims' quotes.
 */
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { namedRoots } from "../src/grammar/claim-words.js";
import { claimsOf, isSolved, isTried, parserOutcome, type FiledClaim } from "../src/grammar/claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../src/grammar/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpRel } from "../src/tmp-paths.js";
import { arePasses, builtFrom, byParser, checkSentences, checksKey, everyWord, hash, inTurn, NO_PASSES, parserKey, runClaims, wordsKey, type Passes } from "./lib/claims-run.ts";
import { claimsInShares } from "./lib/claims-shard.ts";
import { bySolver } from "./lib/claims-solver.ts";
import { readJson, writeJson } from "./lib/test-cache.ts";
import { solverKey } from "./lib/truth-check-run.ts";

/** Where the parser's passes are kept, and the solver's. */
const PASSES_FILE = tmpRel("cache", "claims.json");
const SOLVER_PASSES_FILE = tmpRel("cache", "claims-solver.json");
/** How many claims `--every-word` samples. */
const SAMPLE = 12;

const cli = defineCli({
  summary:
    "Tries each claim of the grammar files (src/grammar/, `claims`) on one word of each kind its fill picks out, and\n" +
    "prints each that fails: its sentence, how many words were tried, and the first few that break it. A claim whose\n" +
    `last pass still stands (${PASSES_FILE}, ${SOLVER_PASSES_FILE}) is not tried again. A build job, and with\n` +
    "--solver another; exits 1 on a failure.",
  flags: {
    solver: { type: "boolean", help: "try the claims the solver answers, in place of those the parser answers and the checks of each sentence (about 90 seconds with no pass kept, and a minute with --jobs 2)" },
    jobs: { type: "string", value: "N", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "with --solver, how many processes try the claims (default 1); the output is the same" },
    "no-cache": { type: "boolean", help: "try every claim, whatever passed before (the passes are still saved)" },
    "every-word": {
      type: "boolean",
      help: `the slow check of the kinds, which nothing runs on its own: tries every word of ${SAMPLE} claims, spread over the files,\nand fails when two words of one kind get different answers`,
    },
  },
});

/** What the solver is built from as the claims ask it: the solver as the truth check keys it, and the code that asks. */
const solverBuiltFrom = (tables: ReturnType<typeof loadDefaultTables>): string =>
  hash(solverKey(REPO_ROOT, GRAMMAR_FILES, tables, () => false) + builtFrom(["scripts/lib/claims-solver.ts"], REPO_ROOT, GRAMMAR_FILES));

/** Why the flags given do not go together, if they don't. */
export function flagClash(flags: { solver?: boolean; jobs?: string | undefined; "every-word"?: boolean }): string | undefined {
  if (flags.jobs !== undefined && !flags.solver) return "--jobs splits the solver's claims, so it goes only with --solver";
  if (flags.solver && flags["every-word"]) return "--every-word tries the parser's claims, so it does not go with --solver";
  return undefined;
}

async function main(): Promise<number> {
  const { flags } = cli.parse(process.argv.slice(2));
  const clash = flagClash(flags);
  if (clash) return cli.refuse(clash);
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
  const file = join(REPO_ROOT, flags.solver ? SOLVER_PASSES_FILE : PASSES_FILE);
  const before = flags["no-cache"] ? NO_PASSES : readJson<Passes>(file, NO_PASSES, arePasses);
  const words = wordsKey(REPO_ROOT, options.roots);
  const by = flags.solver ? bySolver(options, solverBuiltFrom(tables)) : byParser(options, engine, parserKey(REPO_ROOT, GRAMMAR_FILES));
  const run = await runClaims(claims, by, words, before.claims, flags.solver ? claimsInShares(claims, by, Number(flags.jobs ?? "1")) : inTurn(by));
  // The sentences are the parser's run's to check: their claims together, whoever answers each.
  const sentences = flags.solver ? { failures: [], passes: [] } : checkSentences(claims, options, checksKey(REPO_ROOT, GRAMMAR_FILES), words, before.sentences);
  writeJson(file, { claims: run.passes, sentences: sentences.passes } satisfies Passes);
  const failures = [...run.failures, ...sentences.failures];
  for (const f of failures) console.error(`${f.file} ${f.anchor}: "${f.quote}"\n  ${f.problem}`);
  const count = (test: (c: FiledClaim["claim"]) => boolean) => claims.filter(({ claim }) => test(claim)).length;
  const others = flags.solver
    ? `${count((c) => isTried(c) && isSolved(c))} for the solver`
    : `${count((c) => !isTried(c))} untestable, ${count((c) => isTried(c) && c.pending !== undefined)} pending, ${count((c) => isTried(c) && isSolved(c))} for the solver`;
  console.log(`claims${flags.solver ? " --solver" : ""}: ${claims.length} claim(s), ${others}; ${run.ran.length} tried on ${run.tried} word(s), ${run.kept} unchanged; ${failures.length} failure(s) (${seconds()}s)`);
  return failures.length ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main();
