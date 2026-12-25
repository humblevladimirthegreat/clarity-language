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
import { everyWord, rowsKey, runClaims, type Passes } from "./claims-run.ts";

const tables = loadDefaultTables();
const roots = namedRoots(GRAMMAR_FILES);
const claim = (works: string): FiledClaim => ({
  file: "src/grammar/topic.ts",
  claim: { cite: { anchor: "topic.md#topic", quote: "It takes a hook." }, works, fill: [{ roles: ["adjective"], notGl: true, endings: ["concrete"], reading: ["ordinary"], family: ["content"] }] } as Claim,
});
const CLAIMS = [claim("zodozel … vezuvel."), claim("zazozon … vowurol.")];

/** Runs the claims, and gives the passes and how many sentences the parser was asked for. */
function run(claims: readonly FiledClaim[], before: Passes, { parser = "p", on = tables }: { parser?: string; on?: ClassifyTables } = {}) {
  let asked = 0;
  const parse = parserOutcome(on);
  const engine: Engine = { parse: (text) => (asked++, parse(text)) };
  const result = runClaims(claims, { tables: on, roots }, engine, parser, before);
  return { ...result, asked };
}

test("a claim is tried again only when something it depends on changed", () => {
  const first = run(CLAIMS, {});
  assert.deepEqual(first.failures, []);
  assert.equal(first.ran.length, 2);
  // Nothing changed: what an edit to a page's prose leaves, since the run reads no page.
  assert.equal(run(CLAIMS, first.passes).asked, 0);
  // A changed claim runs alone.
  const changed = run([CLAIMS[0]!, claim("zalazun … vowurol.")], first.passes);
  assert.deepEqual([changed.ran.length, changed.kept], [1, 1]);
  // A new word of a kind already tried runs nothing.
  const [root, row] = [...tables.published].find(([r]) => !roots.has(r) && !tables.sakeRoots.has(r))!;
  const grown: ClassifyTables = { ...tables, published: new Map([["agubedo", { ...row, root: "agubedo" }], ...tables.published]) };
  assert.ok(root !== "agubedo" && !tables.published.has("agubedo"));
  assert.equal(run(CLAIMS, first.passes, { on: grown }).asked, 0);
  // Nor does it unsettle a stamp, which holds no word tried.
  const { stamps } = confirmed(comparedNow(CLAIMS), [], ["topic.md"], "agent", "2026-12-24");
  assert.deepEqual(stampState(comparedNow(CLAIMS), stamps).stale, []);
  // A change to the parser runs every claim.
  assert.equal(run(CLAIMS, first.passes, { parser: "q" }).ran.length, 2);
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

test("the build's claims job reads no page, so an edit to a page's prose runs no claim's words", () => {
  const { reads, trees } = (JSON.parse(readFileSync(join(REPO_ROOT, "scripts/lib/build-job-reads.json"), "utf8")) as JobRecords)["claims"]!;
  assert.ok(reads.includes("data/lexicon-published.csv"));
  assert.deepEqual([...reads, ...trees].filter((path) => path.endsWith(".md") || path === "docs/grammar/"), []);
});
