/**
 * Holds the solver to the laws of docs/meta/truth-check.md#laws: what is true of any answer, whatever the words mean, over the
 * example sentences of the grammar pages and the rows' `same` and `differ` pairs. No build job runs it: a story that
 * changes the solver does.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { readRequired } from "../src/fs-required.js";
import { expandFiles } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { walkAccounting } from "../src/interpret/accounting-walk.js";
import { classifyAgebenSpan } from "../src/lint/ageben-docs.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { lawCases, statementOf } from "../src/solver-laws/cases.js";
import { againstLists } from "../src/solver-laws/exceptions.js";
import { LAWS, breakText, runLaws, type Break, type LawCase } from "../src/solver-laws/laws.js";
import { KNOWN_BREAKS, LAW_EXCEPTIONS } from "../src/solver-laws/lists.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { askSolver } from "../src/truth-check/ask.js";
import type { Ask } from "../src/truth-check/compare.js";
import { readJson, writeJson } from "./lib/test-cache.ts";
import { addKept, keeping, solverKey, type Kept } from "./lib/truth-check-run.ts";
import { forkShare, inShares } from "./lib/truth-check-shard.ts";

/** Where the solver's answers are kept. */
const ANSWERS_FILE = tmpRel("cache", "solver-laws.json");
/** Every break and gap of the last run. */
const LOG = ["solver-laws.txt"] as const;
/** How many new breaks are printed; the log has them all. */
const MAX_PRINTED = 20;

const cli = defineCli({
  summary:
    "Holds the solver's answers to the laws: what is true of any answer, whatever the words mean (docs/meta/truth-check.md#laws).\n" +
    "Prints each break that src/solver-laws/lists.ts does not cover, and each entry of its lists that covers nothing.\n" +
    `${tmpRel("logs", ...LOG)} has the covered breaks and the gaps too. Asks the solver only what\n` +
    `${ANSWERS_FILE} does not hold.`,
  flags: {
    "no-cache": { type: "boolean", help: "ask every question again, whatever is kept (the answers are still saved)" },
    law: { type: "string", value: "LAW", gathers: true, check: (value) => LAWS.some((law) => law === value) || `one of ${LAWS.join(", ")}`, help: "only the cases of these laws; the lists' idle entries are not checked" },
    sentences: { type: "string", value: "FILE", path: true, help: "only the cases one of whose two statements FILE lists, one a line; the lists' idle entries are not checked" },
    jobs: { type: "string", value: "N", default: "1", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "how many processes ask the solver; the log and the kept answers are the same" },
  },
  exits: { 0: "every break is covered, and every entry covers one", 1: "a break nothing covers, or an entry that covers nothing" },
});

async function main(): Promise<number> {
  const { flags } = cli.parse(process.argv.slice(2));
  const started = performance.now();
  const seconds = () => ((performance.now() - started) / 1000).toFixed(1);
  const tables = loadDefaultTables();
  const texts = new Map(walkAccounting(tables).whole.map(({ file, text }) => [text, file]));
  const statements = [...texts].flatMap(([text, file]) => (classifyAgebenSpan(text) === "sentence" ? (statementOf(file, text, tables) ?? []) : []));
  const all = lawCases(statements, expandFiles(GRAMMAR_FILES), tables);
  const listed = flags.sentences === undefined ? undefined : new Set(readRequired(flags.sentences).split("\n").map((line) => line.trim()).filter(Boolean));
  const laws = flags.law ?? [];
  const cases = all.filter(({ law, sides }) => (!laws.length || laws.includes(law)) && (!listed || sides.some((side) => listed.has(side))));
  if (!cases.length) return cli.refuse("no case is left to ask");
  console.log(`solver-laws: ${statements.length} statements, ${cases.length} cases (${seconds()}s)`);

  const file = join(REPO_ROOT, ANSWERS_FILE);
  const before = flags["no-cache"] ? {} : readJson<Kept>(file, {}, (value) => typeof value === "object" && value !== null);
  // An example may hold any word of the dictionary, so an answer rests on all of its rows.
  const solver = solverKey(REPO_ROOT, GRAMMAR_FILES, tables, () => true);
  const run = async (by: Ask) => {
    const { out, keep } = keeping(by, solver, before);
    return { ...(await runLaws(cases, keep)), ...out };
  };
  const jobs = Number(flags.jobs);
  const { tried, breaks, gaps, clashing, asked, kept, answers } = await (jobs > 1 ? inShares(run, jobs, forkShare) : run(askSolver(tables)));
  const some = cases.length < all.length;
  writeJson(file, some ? addKept(before, answers) : answers);

  const { fresh, marked, excepted, idle } = againstLists(breaks, LAW_EXCEPTIONS, KNOWN_BREAKS, tables);
  const stale = some ? [] : idle;
  const part = (title: string, found: readonly Break[]) => `== ${title}: ${found.length}\n${found.map(breakText).join("\n")}\n`;
  const gapLine = ({ law, sides, from }: LawCase) => `${law}: ${sides.join(" / ")} (${from})`;
  const log = tmpPath("logs", ...LOG);
  mkdirSync(dirname(log), { recursive: true });
  writeFileSync(log, [part("new breaks", fresh), part("known breaks", marked), part("exceptions", excepted), `== gaps (a part reported left out): ${gaps.length}\n${gaps.map(gapLine).join("\n")}\n`].join("\n"));
  for (const one of fresh.slice(0, MAX_PRINTED)) console.error(breakText(one));
  if (fresh.length > MAX_PRINTED) console.error(`… and ${fresh.length - MAX_PRINTED} more`);
  for (const line of stale) console.error(line);
  const counted = (found: readonly LawCase[], law: string) => found.filter((one) => one.law === law).length;
  for (const law of LAWS) if (tried[law]) console.log(`  ${law}: ${tried[law]} tried, ${counted(fresh, law)} new, ${counted(marked, law)} known, ${counted(excepted, law)} excepted, ${counted(gaps, law)} gaps${law === "clashes" ? `; ${clashing} clash` : ""}`);
  console.log(`solver-laws: ${asked} asked and ${kept} kept; ${fresh.length} new break(s), ${stale.length} entry(s) to change (${seconds()}s); all in ${tmpRel("logs", ...LOG)}`);
  return fresh.length || stale.length ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main();
