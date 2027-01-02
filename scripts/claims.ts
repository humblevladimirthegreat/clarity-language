/**
 * Tries the claims of the grammar files (docs/meta/grammar-tables.md#claims) on the words their fills pick out. It is a
 * build job and reads no page; with `--solver`, another build job, it tries the claims the solver answers. `npm run
 * grammar-rows -- --check` checks the claims' quotes.
 */
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { kindsFor, namedRoots, SPELLED_GROUPS, type KindOptions } from "../src/grammar/claim-words.js";
import type { WordPick } from "../src/grammar/claim-types.js";
import { claimsOf, isSolved, isTried, parserOutcome, type FiledClaim } from "../src/grammar/claims.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../src/grammar/index.js";
import type { GrammarFile } from "../src/grammar/types.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpRel } from "../src/tmp-paths.js";
import { arePasses, builtFrom, byParser, checkSentences, checksKey, everyWord, hash, NO_PASSES, parserKey, runClaims, wordsKey, type ClaimFailure, type Passes } from "./lib/claims-run.ts";
import { claimsInParts } from "./lib/claims-shard.ts";
import { claimsStoreDir, joinPasses, sharedPasses, sharePasses } from "./lib/claims-store.ts";
import { bySolver } from "./lib/claims-solver.ts";
import { readJson, writeJson } from "./lib/test-cache.ts";
import { solverKey } from "./lib/truth-check-run.ts";

/** Where a checkout keeps the parser's passes, and the solver's; the clone shares them too (claims-store.ts). */
const PASSES_FILE = tmpRel("cache", "claims.json");
const SOLVER_PASSES_FILE = tmpRel("cache", "claims-solver.json");
/** How many claims `--every-word` samples. */
const SAMPLE = 12;
/** How many words of a kind `--words` prints, and how many kinds of a pick. */
const WORDS_SHOWN = 3;
const KINDS_SHOWN = 40;

const cli = defineCli({
  summary:
    "Tries each claim of the grammar files (src/grammar/, `claims`) on one word of each kind its fill picks out, and\n" +
    "prints each that fails: its sentence, how many words were tried, and the first few that break it. A claim whose\n" +
    `last pass still stands (${PASSES_FILE}, ${SOLVER_PASSES_FILE}) is not tried again. The claims left are\n` +
    "tried in parts beside each other, more parts for more claims, and the last line says how long each part took\n" +
    "and names the first failure. A build job, and with --solver another; exits 1 on a failure. A pass made in any\n" +
    "checkout of this clone counts.",
  flags: {
    solver: { type: "boolean", help: "try the claims the solver answers, in place of those the parser answers and the checks of each sentence (1 to 3 minutes with no pass kept)" },
    jobs: { type: "string", value: "N", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "how many parts try the claims, each in a process of its own (default: by how many claims are left); the output is the same" },
    "no-cache": { type: "boolean", help: "try every claim, whatever passed before (the passes are still saved). CLAIMS_NO_CACHE=1 does the same through the build, so `BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1 npm run build` times the claims with no pass kept" },
    only: {
      type: "string",
      value: "PAGE#ID",
      gathers: true,
      help: "try only the claims of the sections named (topic.md#topic), as in a round that changes a few; the other passes stay as they are, and the last line counts the claims it did not try. A run without it still has to pass",
    },
    words: {
      type: "string",
      value: "FILL",
      help: `print the words a fill picks, as JSON ('{"group":"plan"}', or a slot, or a list of them), and try no claim: a line for each kind, with its first ${WORDS_SHOWN} words, in seconds`,
    },
    "every-word": {
      type: "boolean",
      help: `the slow check of the kinds, which nothing runs on its own: tries every word of ${SAMPLE} claims, spread over the files,\nand fails when two words of one kind get different answers`,
    },
  },
});

/** What the solver is built from as the claims ask it: the solver as the truth check keys it, and the code that asks. */
export const solverBuiltFrom = (root: string, files: readonly GrammarFile[], tables: ClassifyTables): string =>
  hash(solverKey(root, files, tables, () => false) + builtFrom(["scripts/lib/claims-solver.ts"], root, files));

/** Why the flags given do not go together, if they don't. */
export function flagClash(flags: { solver?: boolean; jobs?: string | undefined; "every-word"?: boolean; only?: readonly string[] | undefined; words?: string | undefined; "no-cache"?: boolean }): string | undefined {
  if (flags.words !== undefined && (flags.solver || flags.jobs !== undefined || flags["every-word"] || flags.only || flags["no-cache"])) return "--words tries no claim, so it goes with no other flag";
  if (flags.only?.length === 0) return "--only wants a section (PAGE#ID)";
  if (flags.only && flags["every-word"]) return "--every-word picks its own sample, so it does not go with --only";
  if (flags.jobs !== undefined && flags["every-word"]) return "--every-word tries its sample in one process, so it does not go with --jobs";
  if (flags.solver && flags["every-word"]) return "--every-word tries the parser's claims, so it does not go with --solver";
  return undefined;
}

/** Whether to try every claim, whatever passed before: `--no-cache`, or CLAIMS_NO_CACHE, which a build hands on to its claims jobs. */
export const triesAll = (flags: { "no-cache"?: boolean }, env: NodeJS.ProcessEnv): boolean => Boolean(flags["no-cache"] || env["CLAIMS_NO_CACHE"]);

/** The claims of the sections named (PAGE#ID), all of them when `only` is not given, and the names that no claim cites. */
export function claimsNamed(claims: readonly FiledClaim[], only: readonly string[] | undefined): { named: readonly FiledClaim[]; unknown: string[] } {
  if (!only) return { named: claims, unknown: [] };
  const named = claims.filter(({ claim }) => only.includes(claim.cite.anchor));
  return { named, unknown: only.filter((name) => !named.some(({ claim }) => claim.cite.anchor === name)) };
}

/** What `--words` prints for a fill written as JSON: each pick's kinds, a line each. Throws, saying why, on one that is no fill. */
export function fillWords(fill: string, options: KindOptions): string[] {
  const picks = [JSON.parse(fill) as unknown].flat();
  return picks.flatMap((pick) => {
    if (typeof pick !== "object" || pick === null) throw new Error(`${JSON.stringify(pick)} is no pick: write {"group":…} or a slot`);
    if ("group" in pick && !Object.hasOwn(SPELLED_GROUPS, String(pick.group))) throw new Error(`no group ${String(pick.group)}; the groups: ${Object.keys(SPELLED_GROUPS).join(", ")}`);
    const kinds = [...kindsFor(pick as WordPick, options).values()];
    const name = JSON.stringify(pick);
    if (kinds.length === 0) return [`${name} finds no word to try`];
    const count = kinds.reduce((n, words) => n + words.length, 0);
    return [
      `${name}: ${count} word(s) of ${kinds.length} kind(s)`,
      ...kinds.slice(0, KINDS_SHOWN).map((words) => `  ${words.slice(0, WORDS_SHOWN).map(({ text }) => text).join(" ")}${words.length > WORDS_SHOWN ? ` and ${words.length - WORDS_SHOWN} more` : ""}`),
      ...(kinds.length > KINDS_SHOWN ? [`  and ${kinds.length - KINDS_SHOWN} more kind(s): narrow the pick to see them`] : []),
    ];
  });
}

/** What the last line of an `--only` run adds: the claims it left out, and when to try them all. */
export const onlyNote = (left: number, solver: boolean): string =>
  `; --only: the other ${left} claim(s) not tried: after a change to the parser${solver ? " or the solver" : ""}, run \`npm run claims${solver ? " -- --solver" : ""}\` whole before the ${solver ? "full `verify`" : "first scoped check"}`;

/** What the last line of a run with failures ends with, so that it alone shows one: the section of the first, and the first line of its problem. */
export const firstFailure = ([first]: readonly Pick<ClaimFailure, "anchor" | "problem">[]): string => (first ? `; the first failure: ${first.anchor}: ${first.problem.trim().split("\n")[0]!}` : "");

async function main(): Promise<number> {
  const { flags } = cli.parse(process.argv.slice(2));
  const clash = flagClash(flags);
  if (clash) return cli.refuse(clash);
  if (flags.words !== undefined) {
    let lines: string[];
    try {
      lines = fillWords(flags.words, { tables: loadDefaultTables(), roots: namedRoots(GRAMMAR_FILES) });
    } catch (error) { // fallback: the fill is typed by hand, and what is wrong with it is reported
      return cli.refuse(`--words: ${(error as Error).message}`);
    }
    for (const line of lines) console.log(line);
    return 0;
  }
  const claims = claimsOf(GRAMMAR_SOURCES);
  const { named, unknown } = claimsNamed(claims, flags.only);
  if (unknown.length) return cli.refuse(`--only: no claim is of ${unknown.join(", ")}; name PAGE#ID`);
  const started = performance.now();
  const seconds = () => ((performance.now() - started) / 1000).toFixed(1);
  const tables = loadDefaultTables();
  const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
  const engine = { parse: parserOutcome(tables) };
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
  const words = wordsKey(REPO_ROOT, options.roots);
  const by = flags.solver ? bySolver(options, solverBuiltFrom(REPO_ROOT, GRAMMAR_FILES, tables)) : byParser(options, engine, parserKey(REPO_ROOT, GRAMMAR_FILES));
  const store = claimsStoreDir(REPO_ROOT);
  const before = triesAll(flags, process.env) ? NO_PASSES : joinPasses(sharedPasses(store, by.key), readJson<Passes>(file, NO_PASSES, arePasses));
  let parts: number[] = [];
  let sentences: ReturnType<typeof checkSentences> = { failures: [], passes: [] };
  // The sentences are the parser's run's to check: their claims together, whoever answers each. They are checked here,
  // beside the other part: this process has found the claims' words by then, and a fork would find them all again
  // (1.8 s here and 8.2 s in a process of its own, 2026-12-29).
  const ownDone = () => {
    if (!flags.solver) sentences = checkSentences(named, options, checksKey(REPO_ROOT, GRAMMAR_FILES), words, before.sentences);
  };
  const split = claimsInParts(claims, by, { jobs: flags.jobs === undefined ? undefined : Number(flags.jobs), took: (each) => void (parts = each), ownDone });
  const run = await runClaims(named, by, words, before.claims, split);
  const passes: Passes = { claims: run.passes, sentences: sentences.passes };
  writeJson(file, flags.only ? joinPasses(readJson<Passes>(file, NO_PASSES, arePasses), passes) : passes);
  sharePasses(store, by.key, passes);
  const failures = [...run.failures, ...sentences.failures];
  for (const f of failures) console.error(`${f.file} ${f.anchor}: "${f.quote}"\n  ${f.problem}`);
  const count = (test: (c: FiledClaim["claim"]) => boolean) => named.filter(({ claim }) => test(claim)).length;
  const others = flags.solver
    ? `${count((c) => isTried(c) && isSolved(c))} for the solver`
    : `${count((c) => !isTried(c))} untestable, ${count((c) => isTried(c) && c.pending !== undefined)} pending, ${count((c) => isTried(c) && isSolved(c))} for the solver`;
  const rest = flags.only ? onlyNote(claims.length - named.length, Boolean(flags.solver)) : "";
  console.log(`claims${flags.solver ? " --solver" : ""}: ${named.length} claim(s), ${others}; ${run.ran.length} tried on ${run.tried} word(s)${parts.length > 1 ? ` in ${parts.length} parts (${parts.map((each) => `${each.toFixed(1)}s`).join(", ")})` : ""}, ${run.kept} unchanged; ${failures.length} failure(s)${rest} (${seconds()}s)${firstFailure(failures)}`);
  return failures.length ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main();
