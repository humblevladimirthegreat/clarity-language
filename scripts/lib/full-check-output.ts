/**
 * How `npm run full-check` runs the checks that are commands of their own, and reads what each prints into failures
 * (docs/meta/full-check.md): the truth check, the laws, the claims on every word, the grammar check, the printed sheets, the
 * build with neither cache, the forms drill, the variants' round trip, and the test files that leave cases to it. The check
 * of the read records is full-check-records.ts.
 */
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { readRequired } from "../../src/fs-required.ts";
import { tmpRel } from "../../src/tmp-paths.ts";
import { planJobs } from "./build-job-cache.ts";
import { BUILD_JOBS, jobLabels } from "./build-jobs.ts";
import { testAssertions, testFilesByName } from "./build-output.ts";
import { EVERY_CASE_ENV } from "./every-case.ts";
import { type Failure, failuresOf, type Found, NotRun, endedText, type Ran, type Tree } from "./full-check-run.ts";
import { planFromCache } from "./test-cache.ts";
import { TEST_PATTERNS } from "./test-files.ts";
import { crashedShards } from "./test-shard-line.ts";
import { jobKeysUnder, type JobResult, jobsNotRun, splitJobs, stripAnsi } from "./verify.ts";

/** The exit code of a script that refuses its arguments (`defineCli`). */
const REFUSED = 2;

/** Whether every one of `cases` can be asked alone: a check then runs those, else all of it. */
export const allNamed = (cases: readonly Failure[] | undefined): cases is (Failure & { named: NonNullable<Failure["named"]> })[] =>
  cases !== undefined && cases.length > 0 && cases.every(({ named }) => named !== undefined);

/** The values that name `cases` one way, once each. */
export const valuesBy = (cases: readonly Failure[], by: string): string[] => [...new Set(cases.flatMap(({ named }) => (named?.by === by ? named.values : [])))];

/** Runs `argsOf(values)`. A commit from before a value refuses it, naming it in backticks or a list: it is asked again without, and gives undefined when none is left. */
async function askNamed(tree: Tree, values: readonly string[], argsOf: (values: readonly string[]) => string[], refused: (out: string) => readonly string[]): Promise<Ran | undefined> {
  const ran = await tree.npm(argsOf(values));
  if (ran.code !== REFUSED) return ran;
  const unknown = new Set(refused(ran.out));
  const left = values.filter((value) => !unknown.has(value));
  if (left.length === values.length) throw new NotRun(endedText(ran));
  return left.length ? tree.npm(argsOf(left)) : undefined;
}

/** A file under the checkout's tmp/scratch/ that lists `lines`, for a command's `--sentences`. */
function listFile(tree: Tree, name: string, lines: readonly string[]): string {
  const file = join(tree.root, tmpRel("scratch", name));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, lines.map((line) => `${line}\n`).join(""));
  return file;
}

/** The blocks under `== title: N` in a check's log: each line that is not indented, with the indented ones after it. */
export function logBlocks(log: string, title: string): string[] {
  const blocks: string[] = [];
  let here = false;
  for (const line of log.split("\n")) {
    if (line.startsWith("== ")) here = line.startsWith(`== ${title}: `);
    else if (!here || !line.trim()) continue;
    else if (line.startsWith(" ") && blocks.length) blocks[blocks.length - 1] += `\n${line}`;
    else blocks.push(line);
  }
  return blocks;
}

/** The indented lines under each heading of what a command printed, by the heading's first word. */
function linesUnder(out: string): Map<string, string[]> {
  const under = new Map<string, string[]>();
  let lines: string[] = [];
  for (const line of stripAnsi(out).split("\n")) {
    if (line.startsWith("  ")) lines.push(line.trim());
    else under.set(line.split(" ", 1)[0]!, (lines = []));
  }
  return under;
}

const firstLine = (block: string): string => block.split("\n")[0]!;

/** The lines of a list to change (a mark that came right, an entry that covers nothing), which end with their file. */
const listLines = (out: string, file: string): Failure[] =>
  stripAnsi(out).split("\n").filter((line) => line.endsWith(` (${file})`)).map((line) => ({ case: line.replace(/\d+/g, "N"), text: line }));

// ── The solver ──

const TRUTH_LOG = tmpRel("logs", "truth-check.txt");

/** The failures of a run of the truth check, from its log and what it printed. */
export function truthFailures(log: string, out: string): Failure[] {
  const said = (block: string) => firstLine(block).split(" ? ")[0]!;
  return [
    ...["new differences", "throws"].flatMap((title) => logBlocks(log, title)).map((block) => ({ case: firstLine(block), text: block, named: { by: "row", values: [/^ {2}rules: `.*?` \(([^)]*)\)/m.exec(block)?.[1] ?? missing("a rule's row", block)] } })),
    ...["pairs: differences", "pairs: throws"].flatMap((title) => logBlocks(log, title)).map((block) => ({ case: firstLine(block), text: block, named: { by: "sentence", values: [said(block)] } })),
    ...listLines(out, "src/truth-check/known.ts"),
  ];
}

function missing(what: string, text: string): never {
  throw new Error(`full-check: no ${what} in: ${text}`);
}

export async function truthCheck(tree: Tree, cases?: readonly Failure[]): Promise<Found> {
  const failures = (ran: Ran) => failuresOf(ran, /^pairs: \d+ tried/m, () => truthFailures(readRequired(join(tree.root, TRUTH_LOG)), ran.out));
  if (!allNamed(cases)) return { failures: failures(await tree.npm(["truth-check", "--", "--full"])) };
  const found: Failure[] = [];
  const [rows, sentences] = [valuesBy(cases, "row"), valuesBy(cases, "sentence")];
  if (rows.length) {
    const ran = await askNamed(tree, rows, (ids) => ["truth-check", "--", "--rows", ...ids], (out) => (/no truth rule is on (.*) \(see --help\)/.exec(out)?.[1] ?? "").split(", "));
    if (ran) found.push(...failures(ran));
  }
  if (sentences.length) {
    const argsOf = (said: readonly string[]) => ["truth-check", "--", "--sentences", listFile(tree, "full-check-sentences.txt", said)];
    const ran = await askNamed(tree, sentences, argsOf, (out) => [...out.matchAll(/`([^`]*)`/g)].map((found) => found[1]!));
    if (ran) found.push(...failures(ran));
  }
  return { failures: found };
}

const LAWS_LOG = tmpRel("logs", "solver-laws.txt");

/** The failures of a run of the laws, from its log and what it printed. */
export function lawFailures(log: string, out: string): Failure[] {
  const breaks = logBlocks(log, "new breaks").map((block) => {
    // `law: one / other (where the statement is from)`; the place may move, the two statements are the case.
    const line = firstLine(block).replace(/ \([^()]*\)$/, "");
    return { case: line, text: block, named: { by: "sentence", values: line.slice(line.indexOf(": ") + 2).split(" / ") } };
  });
  return [...breaks, ...listLines(out, "src/solver-laws/lists.ts")];
}

export async function solverLaws(tree: Tree, cases?: readonly Failure[]): Promise<Found> {
  const named = allNamed(cases) ? ["--sentences", listFile(tree, "full-check-sentences.txt", valuesBy(cases, "sentence"))] : [];
  const ran = await tree.npm(["solver-laws", "--", "--jobs", "4", ...named]);
  // Before the statement was an example, no case is left to ask.
  if (named.length && ran.code === REFUSED && ran.out.includes("no case is left to ask")) return { failures: [] };
  return { failures: failuresOf(ran, /^solver-laws: \d+ asked/m, () => lawFailures(readRequired(join(tree.root, LAWS_LOG)), ran.out)) };
}

// ── The parser ──

/** The kinds whose words disagree, from what `claims --every-word` printed. */
export function claimFailures(out: string): Failure[] {
  return [...stripAnsi(out).matchAll(/^(\S+ \S+): two words of one kind disagree((?:\n {2}.*)*)/gm)].map(([, claim, words]) => ({ case: claim!, text: `${claim}: two words of one kind disagree${words}` }));
}

export async function claimsEveryWord(tree: Tree): Promise<Found> {
  const ran = await tree.npm(["claims", "--", "--every-word"]);
  return { failures: failuresOf(ran, /^claims --every-word: \d+ claim/m, () => claimFailures(ran.out)) };
}

/** The part of `grammar-check --json` that holds its failures; the rest is counts. */
export type GrammarFindings = {
  lr1: { decisions: { kind: string; lookaheads: string[]; reduces: string[]; example: string }[] };
  corpus: { unfaithful: string[]; forks: { decision: string; branches: string; examples: string[] }[] };
  ambiguityReports: string[];
};

/** The failures of the grammar check, from its JSON, and from its `Failed:` line the two kinds the JSON leaves out. */
export function grammarFailures(json: GrammarFindings, out: string): Failure[] {
  const flat = (text: string) => text.replace(/\s+/g, " ").trim();
  const failed = /^Failed: (.*)$/m.exec(stripAnsi(out))?.[1]?.split("; ") ?? [];
  return [
    ...failed.filter((part) => /GATE|nullable/.test(part)).map((part) => ({ case: part.replace(/\d+/g, "N"), text: part })),
    ...json.lr1.decisions.map(({ kind, lookaheads, reduces, example }) => ({ case: `${kind}: ${reduces.join("; ")}`, text: `${kind} on ${lookaheads.join(" ")}: ${reduces.join("; ")}, as in ${example}` })),
    ...json.corpus.unfaithful.map((one) => ({ case: `no tree: ${sentenceIn(one)}`, text: `no tree: ${one}` })),
    ...json.corpus.forks.flatMap(({ decision, branches, examples }) => examples.map((one) => ({ case: `two trees: ${sentenceIn(one)}`, text: `two trees at ${decision}, ${branches}: ${one}` }))),
    ...json.ambiguityReports.map(flat).map((report) => ({ case: report, text: `an ambiguity report: ${report}` })),
  ];
}

/** The sentence of a finding's `page: \`sentence\`  [token types]`. */
const sentenceIn = (example: string): string => /`([^`]*)`/.exec(example)?.[1] ?? missing("sentence", example);

export async function grammarCheck(tree: Tree): Promise<Found> {
  const file = join(tree.root, tmpRel("logs", "full-check-grammar-check.json"));
  rmSync(file, { force: true });
  const ran = await tree.npm(["grammar-check", "--", "--json", file, "--examples", "100000"]);
  return { failures: failuresOf(ran, /^(?:Failed|Passed): /m, () => grammarFailures(JSON.parse(readRequired(file)) as GrammarFindings, ran.out)) };
}

// ── The printed sheets ──

type Sheet = { id: string; findings: { kind: string; detail: string }[] };

export async function cheatSheetPrint(tree: Tree, cases?: readonly Failure[]): Promise<Found> {
  const page = (id: string) => (id === "claritish" ? "claritish/cheat-sheet.md" : `cheat-sheets/${id}.md`);
  const ids = allNamed(cases) ? valuesBy(cases, "sheet").filter((id) => existsSync(join(tree.root, "docs/grammar", page(id)))) : undefined;
  if (ids?.length === 0) return { failures: [] };
  const ran = await tree.npm(["lint:cheat-sheet-print", "--", "--json", ...(ids ?? [])]);
  let sheets: Sheet[];
  try {
    sheets = JSON.parse(ran.stdout) as Sheet[];
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new NotRun(endedText(ran)); // The browser or the dev server failed, so no report was printed.
  }
  const failures = sheets.flatMap(({ id, findings }) => findings.map(({ kind, detail }) => ({ case: `${id}: ${kind}`, text: `${kind}: ${detail}`, named: { by: "sheet", values: [id] } })));
  return { failures: failuresOf(ran, /^/, () => failures) };
}

// ── The build with neither cache ──

const BUILD_LOG = tmpRel("logs", "build-last.log");
const NO_CACHES = { BUILD_NO_CACHE: "1", TEST_NO_CACHE: "1" };

/** What the caches would have skipped, by the keys they held: build jobs by their labels, and test files. */
export type Skipped = { jobs: ReadonlySet<string>; tests: ReadonlySet<string> };

/** What the caches of the checkout at `root` would skip now, as a build and a full `npm test` ask them. */
function skippedByCaches(root: string): Skipped {
  const jobs = planJobs(root, true);
  if ("error" in jobs) throw new NotRun(`the build's cache could not be read: ${jobs.error}`);
  const tests = planFromCache(root, globSync(TEST_PATTERNS, { cwd: root }).sort());
  if ("error" in tests) throw new NotRun(`the tests' cache could not be read: ${tests.error}`);
  return { jobs: new Set(BUILD_JOBS.filter(({ label }) => jobs.skip.has(label)).flatMap((job) => job.parts ?? [job.label])), tests: new Set(tests.skip) };
}

/** The job was ended, not finished: the note `build.mjs` adds when a signal or the memory guard stopped it. */
const KILLED = /^job ended: killed by \S+$/;

/**
 * The failures in a build's log, those the caches would have skipped marked so, and the jobs and shards that were ended
 * before they could tell.
 */
export function buildFailures(jobs: readonly JobResult[], root: string, skipped: Skipped): { failures: Failure[]; ended: string[] } {
  const failures: Failure[] = [];
  const ended: string[] = [];
  for (const job of jobs.filter(({ ok }) => !ok)) {
    const killed = job.lines.find((line) => KILLED.test(line));
    if (job.label !== "test") {
      if (killed) ended.push(`${job.label} (${killed})`);
      else for (const key of jobKeysUnder(job, root)) failures.push({ case: key, text: `${key}${skipped.jobs.has(job.label) ? CACHES_FAULT : ""}` });
      continue;
    }
    const out = job.lines.join("\n");
    const [files, errors] = [testFilesByName(out, root), testAssertions(out, root)];
    const shards = crashedShards(job.lines);
    ended.push(...shards.map(({ shard, fatal }) => `test shard ${shard}${fatal ? ` (${fatal})` : ""}`));
    for (const [name, file] of files) {
      const error = errors.get(name);
      failures.push({ case: `test | ${name}`, text: `${file}: ${name}${error ? `: ${error}` : ""}${skipped.tests.has(file) ? CACHES_FAULT : ""}`, named: { by: "test", values: [file] } });
    }
    if (!files.size && !shards.length) {
      if (killed) ended.push(`test (${killed})`);
      else for (const key of jobKeysUnder(job, root)) failures.push({ case: key, text: key });
    }
  }
  return { failures, ended };
}

const CACHES_FAULT = " [the cache's fault: it would have skipped this]";

export async function noCacheBuild(tree: Tree, cases?: readonly Failure[]): Promise<Found> {
  if (allNamed(cases)) return failingTests(tree, valuesBy(cases, "test").filter((file) => existsSync(join(tree.root, file))));
  const skipped = skippedByCaches(tree.root);
  const ran = await tree.npm(["build"], NO_CACHES);
  if (!/^build (?:FAILED|ok) in /m.test(stripAnsi(ran.stdout))) throw new NotRun(endedText(ran));
  const jobs = splitJobs(readFileSync(join(tree.root, BUILD_LOG), "utf8"));
  const { failures, ended } = buildFailures(jobs, tree.root, skipped);
  const missed = [...ended, ...jobsNotRun(new Set(jobs.map(({ label }) => label)), jobLabels(), false)];
  const note = missed.length ? `did not finish: ${missed.join(", ")}` : undefined;
  if (!failures.length && note) throw new NotRun(note);
  return { failures: failuresOf(ran, /^/, () => failures), note };
}

/** The failures of the test files `files` alone, run with `env` set too. */
async function failingTests(tree: Tree, files: readonly string[], env: Readonly<Record<string, string>> = {}): Promise<Found> {
  if (!files.length) return { failures: [] };
  const ran = await tree.npm(["test", "--", ...files], { TEST_REPORT: "raw", TEST_NO_CACHE: "1", ...env });
  const lines = stripAnsi(ran.out).split("\n").map((line) => line.trimEnd());
  const { failures, ended } = buildFailures([{ label: "test", ok: ran.code === 0, lines }], tree.root, { jobs: new Set(), tests: new Set() });
  if (!failures.length && ended.length) throw new NotRun(`did not finish: ${ended.join(", ")}`);
  return { failures: failuresOf(ran, /^[✓✗] shard /m, () => failures) };
}

/** The check that runs every case of the test file `file`, of which `npm test` runs a few (every-case.ts). */
export const everyCase = (tree: Tree, file: string): Promise<Found> => failingTests(tree, [file], { [EVERY_CASE_ENV]: "1" });

/** The check that runs the runner's tests in a project that is not this one (`.runner/node_modules/story-runner/src/test.mjs`). */
export async function runnerAlone(tree: Tree): Promise<Found> {
  const ran = await tree.npm(["--prefix", "runner", "test"]);
  const lines = stripAnsi(ran.out).split("\n").map((line) => line.trimEnd());
  const { failures } = buildFailures([{ label: "test", ok: ran.code === 0, lines }], tree.root, { jobs: new Set(), tests: new Set() });
  return { failures: failuresOf(ran, /^ℹ tests \d/m, () => failures) };
}

// ── The forms drill ──

/** The failures of a drill's compare: each set whose result moved or whose drill threw, by its name alone, since its counts differ from commit to commit. */
function drillFailures(out: string): Failure[] {
  const setOf = (line: string) => /^(\S+): /.exec(line)?.[1] ?? missing("set", line);
  const threw = new Map(stripAnsi(out).split("\n").filter((line) => /^\S+: throws /.test(line)).map((line) => [setOf(line), line]));
  const moved = new Map((linesUnder(out).get("against") ?? []).map((line) => [setOf(line), line]));
  return [...new Set([...moved.keys(), ...threw.keys()])].map((set) => {
    const text = [moved.get(set), threw.get(set)].filter((line) => line !== undefined).join("\n");
    // A set that is in the baseline alone cannot be asked by name: only a drill of every set tells it is gone.
    return { case: set, text, ...(threw.has(set) || !text.endsWith(" → absent") ? { named: { by: "set", values: [set] } } : {}) };
  });
}

export async function formsDrill(tree: Tree, cases?: readonly Failure[]): Promise<Found> {
  const argsOf = (sets: readonly string[]) => ["forms", "--", "--drill", ...sets, "--compare"];
  const unknown = (out: string) => (/no set the drill trades is named (.*) \(see --help\)/.exec(out)?.[1] ?? "").split(", ");
  const ran = allNamed(cases) ? await askNamed(tree, valuesBy(cases, "set"), argsOf, unknown) : await tree.npm(argsOf([]));
  if (!ran) return { failures: [] };
  return { failures: failuresOf(ran, /^(?:against the baseline:|every set matches the baseline$|\d+ sets? ha(?:s|ve) more texts )/m, () => drillFailures(ran.out)) };
}

// ── The variants' round trip ──

/** The failures of the variants' ratchet: each key that rose or is new, by the key alone, and each listed trip no longer ok. */
export function variantFailures(out: string): Failure[] {
  const under = linesUnder(out);
  return [
    ...(under.get("listed") ?? []).map((trip) => ({ case: `no longer ok: ${trip}`, text: `no longer ok: ${trip}` })),
    ...(under.get("rose") ?? []).map((line) => ({ case: `rose or new: ${/^(.*?) (?:\d+ → \d+|new \(\d+\))/.exec(line)?.[1] ?? missing("key", line)}`, text: `rose or new: ${line}` })),
  ];
}

/** What a run that passed could lower the stored ratchet by, or undefined: a fall is no failure. */
export function variantFalls(out: string): string | undefined {
  const lines = linesUnder(out).get("fell") ?? [];
  const list = lines.find((line) => line.startsWith("ok list: "));
  const fell = lines.length - (list ? 1 : 0);
  return lines.length ? `${[...(fell ? [`${fell} key(s) fell`] : []), ...(list ? [list] : [])].join(", ")}; \`npm run round-trip -- --variants --lower\` records it` : undefined;
}

export async function roundTripVariants(tree: Tree): Promise<Found> {
  const ran = await tree.npm(["round-trip", "--", "--variants", "--check"]);
  return { failures: failuresOf(ran, /^The ratchet (?:rose|holds)/m, () => variantFailures(ran.stdout)), note: variantFalls(ran.stdout) };
}
