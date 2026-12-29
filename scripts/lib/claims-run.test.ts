import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { comparedNow, confirmed, stampState } from "../../src/grammar/claim-stamps.js";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { parserOutcome, type ClaimRun, type Engine, type FiledClaim } from "../../src/grammar/claims.js";
import { GRAMMAR_FILES } from "../../src/grammar/index.js";
import type { Claim, GrammarFile } from "../../src/grammar/types.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import { solverBuiltFrom } from "../claims.ts";
import { BUILD_JOBS } from "./build-jobs.ts";
import { arePasses, byParser, checkSentences, everyWord, problemsAt, rowsKey, runClaims, sentencesLeft, wordsKey, type LeftClaim, type Passes } from "./claims-run.ts";
import { bySolver } from "./claims-solver.ts";
import { importGraph } from "./test-imports.ts";

const tables = loadDefaultTables();
const roots = namedRoots(GRAMMAR_FILES);
const claim = (works: string): FiledClaim => ({
  file: "src/grammar/topic.ts",
  claim: { cite: { anchor: "topic.md#topic", quote: "It takes a hook." }, works, fill: [{ group: "adjective", as: "adjective" }] } as Claim,
});
const CLAIMS = [claim("zodozel … vezuvel."), claim("zazozon … vowurol.")];

/** Runs the claims, and gives the passes, how many sentences the parser was asked for, and for how many claims the words were found to make a key. */
async function run(claims: readonly FiledClaim[], before: Passes["claims"], { parser = "p", words = "w", on = tables }: { parser?: string; words?: string; on?: ClassifyTables } = {}) {
  let asked = 0;
  let found = 0;
  const parse = parserOutcome(on);
  const engine: Engine = { parse: (text) => (asked++, parse(text)) };
  const by = byParser({ tables: on, roots }, engine, parser);
  const result = await runClaims(claims, { ...by, inputs: (claim) => (found++, by.inputs(claim)) }, words, before);
  return { ...result, asked, found };
}

test("a claim is tried again only when something it depends on changed", async () => {
  const first = await run(CLAIMS, {});
  assert.deepEqual(first.failures, []);
  assert.equal(first.ran.length, 2);
  // Nothing changed: what an edit to a page's prose leaves, since the run reads no page. No word is looked for.
  const again = await run(CLAIMS, first.passes);
  assert.deepEqual([again.asked, again.found, again.passes], [0, 0, first.passes]);
  // A changed claim runs alone.
  const changed = await run([CLAIMS[0]!, claim("zalazun … vowurol.")], first.passes);
  assert.deepEqual([changed.ran.length, changed.kept, changed.found], [1, 1, 1]);
  // A new word of a kind already tried runs nothing: its words are found once, and passed over the next time.
  const [root, row] = [...tables.published].find(([r]) => !roots.has(r) && !tables.sakeRoots.has(r))!;
  const grown: ClassifyTables = { ...tables, published: new Map([["agubedo", { ...row, root: "agubedo" }], ...tables.published]) };
  assert.ok(root !== "agubedo" && !tables.published.has("agubedo"));
  const more = await run(CLAIMS, first.passes, { on: grown, words: "w2" });
  assert.deepEqual([more.asked, more.found], [0, 2]);
  assert.equal((await run(CLAIMS, more.passes, { on: grown, words: "w2" })).found, 0);
  // Nor does it unsettle a stamp, which holds no word tried.
  const { stamps } = confirmed(comparedNow(CLAIMS), [], ["topic.md"], "agent", "2026-12-24");
  assert.deepEqual(stampState(comparedNow(CLAIMS), stamps).stale, []);
  // A change to the parser runs every claim.
  assert.equal((await run(CLAIMS, first.passes, { parser: "q" })).ran.length, 2);
});

const read = (path: string): string => readFileSync(join(REPO_ROOT, path), "utf8");
/** The files the solver's key and the words' key are made from: the code that answers a claim, the word lists and the packages. No folder is listed, since a listed one counts by every file in it. */
const KEYED = [
  ...importGraph(["src/truth-check/ask.ts", "src/parse/default-tables.ts", "scripts/lib/claims-solver.ts"], read, (path) => existsSync(join(REPO_ROOT, path))).keys(),
  ...["package.json", "data/closed-words.csv", "data/lexicon-overlays.csv", "data/lexicon-published.csv", "data/lexicon-compounds.csv"],
];
/** A tree of the files keyed, each a link to the repo's, with the one at `path` holding `text`. */
function treeWith(path: string, text: string): string {
  const root = mkdtempSync(join(tmpdir(), "claims-tree-"));
  for (const file of new Set([...KEYED, path])) {
    mkdirSync(join(root, dirname(file)), { recursive: true });
    if (file === path) writeFileSync(join(root, file), text);
    else symlinkSync(join(REPO_ROOT, file), join(root, file));
  }
  return root;
}

test("a claim of the solver keeps its pass until it, or what the solver is built from, changes", async () => {
  const solved = (follows: string): FiledClaim => ({ file: "src/grammar/topic.ts", claim: { cite: CLAIMS[0]!.claim.cite, given: "zazozon … vowurol.", follows, fill: [{ group: "adjective", as: "adjective" }] } as Claim });
  const claims = [solved("zazozon vowurol."), solved("zazozon ….")];
  const holds: ClaimRun = { tried: 1, words: [], broken: [], empty: [], leftOut: {}, first: {}, unanswered: {} };
  /** Runs claims under the keys the solver's job has in a tree and with its grammar files, and gives how many ran. No claim is asked of the solver. */
  const run = (own: readonly FiledClaim[], before: Passes["claims"], root = REPO_ROOT, files = GRAMMAR_FILES) =>
    runClaims(own, { ...bySolver({ tables, roots }, solverBuiltFrom(root, files, tables)), run: () => holds }, wordsKey(root, namedRoots(files)), before);
  const changed = (path: string): string => {
    assert.ok(KEYED.includes(path), `${path} is code the solver runs`);
    return treeWith(path, `${read(path)}\n// changed\n`);
  };
  const { passes, ran } = await run(claims, {});
  assert.equal(ran.length, 2);
  // A changed claim runs alone.
  const one = await run([claims[0]!, solved("zalazun ….")], passes);
  assert.deepEqual([one.ran.length, one.kept], [1, 1]);
  // A page, or what a grammar file says of its pages, runs none.
  assert.equal((await run(claims, passes, treeWith("docs/grammar/intermediate/topic.md", "# Changed\n"))).ran.length, 0);
  const said = GRAMMAR_FILES.map((file): GrammarFile => (file.file === "src/grammar/topic.ts" ? { ...file, claims: [], claimedPages: ["topic.md"], prose: { judged: [], noise: [], pending: [] } } : file));
  assert.notDeepEqual(said, GRAMMAR_FILES);
  assert.equal((await run(claims, passes, changed("src/grammar/topic.ts"), said)).ran.length, 0);
  // The solver's own code, the code that asks it and a row each run them all.
  for (const path of ["src/interpret/translate.ts", "scripts/lib/claims-solver.ts"]) assert.equal((await run(claims, passes, changed(path))).ran.length, 2, path);
  assert.equal((await run(claims, passes, REPO_ROOT, GRAMMAR_FILES.slice(1))).ran.length, 2);
});

test("a claim given its words, as a part of a run is, gives what it does when it finds them", async () => {
  const by = byParser({ tables, roots }, { parse: parserOutcome(tables) }, "p");
  const { claim: own } = CLAIMS[0]! as LeftClaim;
  const words = structuredClone(by.words(own));
  assert.deepEqual(await by.run(own, words), await by.run(own));
  assert.equal((await by.run(own, [words[0]!.slice(0, 1)])).tried, 1);
});

test("a claim that fails keeps no pass, so it is tried until it holds", async () => {
  const wrong = [claim("zodozel … zalen vezuvel zalen.")];
  const first = await run(wrong, {});
  assert.equal(first.failures.length, 1);
  assert.deepEqual(first.passes, {});
  assert.equal((await run(wrong, first.passes)).ran.length, 1);
});

test("a sentence is checked again when its claims, the checks or the words changed, or it failed", () => {
  const options = { tables, roots };
  const check = (claims: readonly FiledClaim[], before: string[], checks = "c", words = "w") => checkSentences(claims, options, checks, words, before);
  const failing: FiledClaim = { ...CLAIMS[0]!, claim: { ...CLAIMS[0]!.claim, cite: { anchor: "topic.md#topic", quote: "It takes any hook." } } as Claim };
  const { failures, passes } = check([...CLAIMS, failing], []);
  assert.deepEqual([failures.length, passes.length], [1, 1]);
  assert.match(failures[0]!.problem, /any hook/);
  // The one that failed is checked again, and the one that passed keeps its key.
  assert.deepEqual(check([...CLAIMS, failing], passes), { failures, passes });
  // Another process is given the place of each sentence left, and what it finds gives what a check here does.
  assert.deepEqual(sentencesLeft([...CLAIMS, failing], "c", "w", passes), [1]);
  const places = sentencesLeft([failing, ...CLAIMS], "c", "w", []);
  const found = structuredClone(problemsAt(places, [failing, ...CLAIMS], options));
  assert.deepEqual(checkSentences([failing, ...CLAIMS], options, "c", "w", [], found), { failures, passes });
  assert.deepEqual(checkSentences([...CLAIMS, failing], options, "c", "w", passes, [["from elsewhere"]]).failures.map(({ problem }) => problem), ["from elsewhere"]);
  assert.throws(() => checkSentences([...CLAIMS, failing], options, "c", "w", passes, []), /1 sentence\(s\) were left to check, and 0 came back/);
  for (const changed of [check([CLAIMS[0]!], passes), check(CLAIMS, passes, "c2"), check(CLAIMS, passes, "c", "w2")]) assert.notDeepEqual(changed.passes, passes);
});

test("a file of passes of the older shape is no pass", () => {
  assert.equal(arePasses({ abc: 12 } as never), false);
  assert.equal(arePasses({ claims: {}, sentences: [] }), true);
});

test("the parser's key follows the rows, and not what a file says of its pages", () => {
  const file: GrammarFile = { file: "src/grammar/x.ts", unruledMessages: [{ id: "a", message: "b", messageAt: "c.md#d" }] };
  assert.equal(rowsKey([file]), rowsKey([{ ...file, claims: [CLAIMS[0]!.claim], claimedPages: ["x.md"], prose: { judged: ["x.md"], noise: [], pending: [] } }]));
  assert.notEqual(rowsKey([file]), rowsKey([{ ...file, unruledMessages: [] }]));
});

test("two words of one kind that get different answers are named", () => {
  const seen = new Set<string>();
  const engine: Engine = { parse: (text) => (seen.size < 5 ? (seen.add(text), { ok: true }) : { ok: false, why: "late" }) };
  // A few roots: each word of each of them is parsed.
  const few: ClassifyTables = { ...tables, published: new Map([...tables.published].slice(0, 40)), compounds: new Map() };
  const { disagree } = everyWord([CLAIMS[0]!], { tables: few, roots }, engine);
  assert.ok(disagree.length > 0);
  assert.match(disagree[0]!.other, /late/);
});

test("the build's claims jobs state that they read no page, so an edit to a page's prose runs no claim's words", () => {
  for (const label of ["claims", "claims for the solver"]) {
    const { cache } = BUILD_JOBS.find((job) => job.label === label)!;
    assert.equal("pages" in cache ? cache.pages : undefined, "none");
  }
});
