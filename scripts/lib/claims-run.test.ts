import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { comparedNow, confirmed, stampState } from "../../src/grammar/claim-stamps.js";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { parserOutcome, type Engine, type FiledClaim } from "../../src/grammar/claims.js";
import { GRAMMAR_FILES } from "../../src/grammar/index.js";
import type { Claim, GrammarFile } from "../../src/grammar/types.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import type { JobRecords } from "./build-job-cache.ts";
import { arePasses, byParser, checkSentences, everyWord, rowsKey, runClaims, type Passes } from "./claims-run.ts";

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
  for (const changed of [check([CLAIMS[0]!], passes), check(CLAIMS, passes, "c2"), check(CLAIMS, passes, "c", "w2")]) assert.notDeepEqual(changed.passes, passes);
});

test("a file of passes of the older shape is no pass", () => {
  assert.equal(arePasses({ abc: 12 } as never), false);
  assert.equal(arePasses({ claims: {}, sentences: [] }), true);
});

test("the parser's key follows the rows, and not what a file says of its pages", () => {
  const file: GrammarFile = { file: "src/grammar/x.ts", unruledMessages: [{ id: "a", message: "b", messageAt: "c.md#d" }] };
  assert.equal(rowsKey([file]), rowsKey([{ ...file, claims: [CLAIMS[0]!.claim], prose: { judged: ["x.md"], noise: [], pending: [] } }]));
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

test("the build's claims jobs read no page, so an edit to a page's prose runs no claim's words", () => {
  const records = JSON.parse(readFileSync(join(REPO_ROOT, "scripts/lib/build-job-reads.json"), "utf8")) as JobRecords;
  for (const label of ["claims", "claims for the solver"]) {
    const { reads, trees } = records[label]!;
    assert.ok(reads.includes("data/lexicon-published.csv"));
    assert.deepEqual([...reads, ...trees].filter((path) => path.endsWith(".md") || path === "docs/grammar/"), []);
  }
});
