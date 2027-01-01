/**
 * The check `form-trades` of `npm run full-check` (docs/meta/full-check.md#form-trades): two members of a form table trade
 * their spellings in a scratch tree, the closed-form retie carries the trade, and the build there shows what did not
 * follow. What the trade itself breaks, a rule of the language or a test that holds one spelling, is listed with the
 * trade ({@link Trade.own}), and any other failure is a gap: a text, a tool or an engine that names a form by its letters.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { readRequired } from "../../src/fs-required.ts";
import { tmpRel } from "../../src/tmp-paths.ts";
import { allNamed, buildFound, valuesBy } from "./full-check-output.ts";
import { endedText, type Failure, type Found, NotRun, type Tree } from "./full-check-run.ts";
import type { GitRun } from "./git-run.ts";
import { STORE_GIT } from "./shared-store.ts";
import { stripAnsi } from "./verify.ts";
import { makeSnapshot, removeSnapshot } from "../../.runner/node_modules/story-runner/src/exports/worktrees.ts";

/** A failure of the trade itself, by its case, and why the new spelling must fail there. */
export type Own = { case: string; why: string };

/** A trade: the members `jobs` of the form table in `file` take each other's spelling. */
export type Trade = { name: string; file: string; jobs: readonly [string, string]; own: readonly Own[] };

export const TRADES: readonly Trade[] = [
  { name: "endings", file: "src/grammar/forms/word-ending-constructions.ts", jobs: ["concrete", "named"], own: [
      { case: "grammar rows | findings", why: "the heading over the next one" },
      { case: "grammar rows | findings | src/grammar/numeric-prefixes.ts numeric.rootFirst [reject] `zolamalrawal vayeben.`: no word of it matches the row's own wordShape", why: "with the other ending its letters spell a root, so the retie leaves it, with a review line" },
      { case: "test | validates the seed lexicon-compounds.csv", why: "two compound stems then split two ways; the retie warns of both" },
      { case: "test | gives every three- and five-letter row a kind, a shape and a root in its tail, clear of the holder check", why: "three roots then start with a holder host" },
    ] },
  { name: "vowels", file: "src/grammar/forms/vowel-series.ts", jobs: ["openBack", "openFront"], own: [] },
];

/** The form table `source` with the spellings of two of its members exchanged. Throws unless each is written there once, by its job. */
export function traded(source: string, [one, other]: Trade["jobs"]): string {
  const member = (job: string): { at: number; form: string } => {
    const found = [...source.matchAll(new RegExp(`(\\{ job: "${job}", form: ")([^"]+)"`, "g"))];
    if (found.length !== 1) throw new Error(`full-check: the form table spells its member ${job} in ${found.length} places, not one`);
    return { at: found[0]!.index + found[0]![1]!.length, form: found[0]![2]! };
  };
  const [a, b] = [member(one), member(other)];
  const [first, last] = a.at < b.at ? [a, b] : [b, a];
  return source.slice(0, first.at) + last.form + source.slice(first.at + first.form.length, last.at) + first.form + source.slice(last.at + last.form.length);
}

/** The retie's last steps, which wait for a reader of each section and claim: no reader compares a scratch tree, so the check stamps them unread. */
const STAMP_STEPS = ["npm run grammar-rows -- --render --write", "npm run grammar-rows -- --check"];

/** What a retie that wrote left undone, and each line that kept it from writing. */
export function retieFailures(out: string): Failure[] {
  const lines = stripAnsi(out).split("\n");
  const blocking = lines.flatMap((line) => {
    const found = /^(\S+?)(?::\d+)? {2}blocking {2}(.+)$/.exec(line);
    return found ? [{ case: `retie-docs: ${found[1]}: ${found[2]}`, text: `retie-docs: ${line}` }] : [];
  });
  const from = lines.findIndex((line) => line.startsWith("The respelled files are written. Left to run"));
  const left = from < 0 ? [] : lines.slice(from + 1, lines.findIndex((line, at) => at > from && line.startsWith("Then "))).map((line) => line.trim().split("  (first ")[0]!);
  return [...blocking, ...left.filter((step) => !STAMP_STEPS.includes(step)).map((step) => ({ case: `retie-docs: ${step}`, text: `retie-docs: its step \`${step}\` failed` }))];
}

/** The sections whose stamp the rows no longer match, from what `grammar-rows -- --render --write` printed. */
export const staleSections = (out: string): string[] => /^confirm \(\d+\): npm run grammar-rows -- --confirm (.+)$/m.exec(stripAnsi(out))?.[1]!.split(" ") ?? [];

/** The sections and word groups whose claims nobody has compared as they stand, from the lines of `grammar-rows -- --check`. */
export const uncompared = (lines: string): string[] => [...new Set([...lines.matchAll(/^ {2}((?:group:)?[^\s:]+): (?:".*" is not compared as it stands|the stamp of ".*" is of what is no longer there)$/gm)].map((found) => found[1]!))];

/** How many review lines a retie printed, those in tests apart: what the marks leave to a reader (docs/meta/testing.md#ageben-marks). */
export function reviewCount(out: string): { all: number; tests: number } {
  const files = [...stripAnsi(out).matchAll(/^(\S+?):\d+ {2}review {2}/gm)].map((found) => found[1]!);
  return { all: files.length, tests: files.filter((file) => /\.test\.m?ts$/.test(file)).length };
}

/** A build's failures less the trade's own, each under the trade's name, and each listed one that did not come. */
export function tradeGaps({ name, own }: Trade, failures: readonly Failure[], whole: boolean): Failure[] {
  const of = ({ case: id, text }: Failure): Failure => ({ case: `${name}: ${id}`, text: `${name}: ${text}`, named: { by: "trade", values: [name] } });
  const [listed, came] = [new Set(own.map((one) => one.case)), new Set(failures.map((one) => one.case))];
  // A build that did not end whole tells nothing of what it left out.
  const idle = whole ? own.filter((one) => !came.has(one.case)).map((one) => `listed as the trade's own, but it does not fail: ${one.case}`) : [];
  return [...failures.filter((one) => !listed.has(one.case)), ...idle.map((text) => ({ case: text, text }))].map(of);
}

/** The scratch tree a trade is made in, a test's own in a test. */
export interface Scratch {
  /** Makes the tree of the checkout's commit, in place of one a killed run left, and gives its path. */
  make: (root: string) => string;
  remove: (root: string) => void;
  /** Commits every tracked change, since the build's tests read git. */
  commit: (path: string, message: string) => void;
  build: (tree: Tree) => Promise<Found>;
}

/** The suffix of a trade's worktree; it ends in `.baseline`, so it is no unit worktree (snapshotPath). */
const TRADE_SUFFIX = ".trade.baseline";

export const scratchTree = (git: GitRun = STORE_GIT): Scratch => ({
  make: (root) => makeSnapshot(root, "HEAD", git, TRADE_SUFFIX),
  remove: (root) => removeSnapshot(root, git, TRADE_SUFFIX),
  commit: (path, message) => {
    // The hooks check a person's commit; this one is thrown away with its tree.
    const done = git(path, "-c", "core.hooksPath=/dev/null", "commit", "--quiet", "-a", "-m", message);
    if (!done.ok) throw new Error(`full-check: git commit failed in ${path}: ${done.out}`);
  },
  build: buildFound,
});

const MAP_REL = tmpRel("state", "forms-map.json");
const ROWS_LOG = tmpRel("logs", "grammar-rows.txt");

/** Makes `trade` in the scratch tree `at`, carries it with the retie, and builds. */
async function carried(at: Tree, trade: Trade, { commit, build }: Scratch): Promise<Found> {
  const ok = async (...args: string[]): Promise<void> => {
    const ran = await at.npm(args);
    if (ran.code !== 0) throw new NotRun(`${trade.name}: npm run ${args.join(" ")}: ${endedText(ran)}`);
  };
  const table = join(at.root, trade.file);
  writeFileSync(table, traded(readRequired(table), trade.jobs));
  await ok("grammar-sets", "--", "--write");
  await ok("generate:word");
  commit(at.root, `trade ${trade.jobs.join(" and ")}`);
  await ok("forms", "--", "--map", "HEAD~1");

  const retie = await at.npm(["retie-docs", "--", "--forms", MAP_REL, "--write"]);
  const unfinished = retieFailures(retie.out);
  const count = reviewCount(retie.out);
  const note = `${trade.name}: ${count.all} line(s) to review, ${count.tests} in tests`;
  if (!/^(?:The respelled files are written\.|Next: )/m.test(stripAnsi(retie.out))) {
    if (!unfinished.length) throw new NotRun(`${trade.name}: npm run retie-docs: ${endedText(retie)}`);
    return { failures: tradeGaps(trade, unfinished, false), note };
  }

  const sections = staleSections(retie.out);
  if (sections.length) await ok("grammar-rows", "--", "--confirm", ...sections);
  // Each of the next two may fail on a row the build's own job then reports.
  await at.npm(["grammar-rows", "--", "--render", "--write"]);
  const log = join(at.root, ROWS_LOG);
  const check = await at.npm(["grammar-rows", "--", "--check"]);
  const claims = uncompared(`${stripAnsi(check.out)}\n${check.out.includes(ROWS_LOG) && existsSync(log) ? readFileSync(log, "utf8") : ""}`);
  if (claims.length) await ok("grammar-rows", "--", "--confirm-claims", ...claims);
  const lower = await at.npm(["round-trip", "--", "--lower"]);
  if (lower.code !== 0) unfinished.push({ case: "round-trip --lower", text: `round-trip --lower: ${endedText(lower)}` });
  commit(at.root, "retie");

  const built = await build(at);
  return { failures: tradeGaps(trade, [...unfinished, ...built.failures], built.note === undefined), note: built.note === undefined ? note : `${note}; its build ${built.note}` };
}

/** Runs every trade, or those the failing `cases` name, each in a scratch tree of its own that it removes. */
export async function formTrades(tree: Tree, cases?: readonly Failure[], scratch: Scratch = scratchTree(), trades: readonly Trade[] = TRADES): Promise<Found> {
  const asked = allNamed(cases) ? valuesBy(cases, "trade") : undefined;
  const [failures, notes]: [Failure[], string[]] = [[], []];
  let stopped: NotRun | undefined;
  for (const trade of trades.filter(({ name }) => !asked || asked.includes(name))) {
    try {
      const found = await carried(tree.at(scratch.make(tree.root)), trade, scratch);
      failures.push(...found.failures);
      if (found.note !== undefined) notes.push(found.note);
    } catch (error) {
      if (!(error instanceof NotRun)) throw error;
      // The other trade still runs, and its failures are kept.
      stopped ??= error;
      notes.push(`did not finish: ${error.message}`);
    } finally {
      scratch.remove(tree.root);
    }
  }
  if (stopped && !failures.length) throw stopped;
  return { failures, note: notes.join("; ") };
}
