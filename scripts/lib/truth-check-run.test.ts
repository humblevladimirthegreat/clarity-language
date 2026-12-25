import assert from "node:assert/strict";
import { test } from "node:test";
import { GRAMMAR_FILES } from "../../src/grammar/index.js";
import type { GrammarFile } from "../../src/grammar/types.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import type { Ask } from "../../src/truth-check/compare.js";
import type { FiledRule } from "../../src/truth-check/rules.js";
import { pairsOf } from "../../src/truth-check/pairs.js";
import type { Truth } from "../../src/truth-check/truth.js";
import { rowsKey } from "./claims-run.ts";
import { addKept, pairsSaying, runPairs, runTruthCheck, solverKey, type Kept } from "./truth-check-run.ts";
import { answerShare, inShares, type Said } from "./truth-check-shard.ts";

const rule = (says: string, truth: Truth): FiledRule => ({ file: "x.ts", row: "x", rule: { cite: { anchor: "clause.md#x", quote: "A." }, says, truth } });
const AP: Truth = { does: "P", who: "A" };
const PLAIN = rule("{A} {P}.", AP);
const NOT = rule("{A} {P} vul.", { not: AP });

/** Runs the check with a solver that never answers, and gives what it was asked. */
async function run(rules: readonly FiledRule[], before: Kept, solver = "s") {
  const asks: [said: string, asked: string][] = [];
  const result = await runTruthCheck(rules, async (said, asked) => (asks.push([said, asked]), { verdict: "unknown", left: [] }), solver, before);
  return { ...result, asks };
}

test("a changed rule runs alone, a changed truth asks nothing, and a change to the solver runs every rule", async () => {
  const first = await run([PLAIN, NOT], {});
  assert.deepEqual([first.asked, first.kept, first.asks.length], [16, 0, 16]);
  const again = await run([PLAIN, NOT], first.answers);
  assert.deepEqual([again.asked, again.kept], [0, 16]);
  assert.deepEqual(again.differences, first.differences);
  // The changed rule is said and asked; the pair of the other rule with itself is not asked again.
  const changed = await run([PLAIN, rule("{A} zul {P}.", { not: AP })], first.answers);
  assert.deepEqual([changed.asked, changed.kept], [12, 4]);
  assert.ok(changed.asks.every((pair) => pair.some((text) => / zul /.test(text))));
  // The count is made again: the kept answers are held to the new truth.
  const truth = await run([PLAIN, rule("{A} {P} vul.", AP)], first.answers);
  assert.equal(truth.asked, 0);
  assert.notDeepEqual(truth.differences.map((d) => d.right.verdict), first.differences.map((d) => d.right.verdict));
  assert.equal((await run([PLAIN, NOT], first.answers, "t")).asked, 16);
});

test("a changed rule runs only the pairs it is in", async () => {
  const pairs = async (rules: readonly FiledRule[], before: Kept) => {
    const said = new Set<string>();
    const result = await runPairs(pairsOf(rules, new Set()), (text) => (/ zul .* vul/.test(text) ? "refused" : undefined), async (text) => (said.add(text), { verdict: "unknown", left: [] }), "s", before);
    return { ...result, texts: [...said] };
  };
  const third = rule("{A} {P} {Q} vam.", { all: [AP, { does: "Q", who: "A" }] });
  const first = await pairs([PLAIN, NOT, third], {});
  assert.ok(first.asked > 0 && first.texts.length === first.said);
  const again = await pairs([PLAIN, NOT, third], first.answers);
  assert.deepEqual([again.asked, again.kept, again.differences.length], [0, first.asked, first.differences.length]);
  const changed = await pairs([PLAIN, rule("{A} zul {P}.", { not: AP }), third], first.answers);
  assert.ok(changed.asked > 0 && changed.kept > 0);
  assert.ok(changed.texts.every((text) => / zul /.test(text)), changed.texts.join("\n"));
  // A changed truth asks nothing: only the counting is done again.
  assert.equal((await pairs([PLAIN, { ...NOT, rule: { ...NOT.rule, truth: AP } }, third], first.answers)).asked, 0);
  // A refused sentence is counted by its rejection and never asked.
  assert.equal((await pairs([rule("{A} zul {P}.", { not: AP }), NOT], {})).refused.get("refused"), 2);
});

test("a list of sentences picks their pairs, names a line that is none, and adds its answers to what is kept", async () => {
  const pairs = pairsOf([PLAIN, NOT], new Set());
  const [first, second] = pairs.sentences;
  const picked = pairsSaying(pairs, `${second!.said}\n\n  ${first!.said}  \nno pair.\n`);
  assert.deepEqual(picked.pairs.sentences, [first, second]);
  assert.deepEqual(picked.unknown, ["no pair."]);
  const said = new Set<string>();
  const ran = await runPairs(picked.pairs, () => undefined, async (text) => (said.add(text), { verdict: "unknown", left: [] }), "s", {});
  assert.deepEqual([...said], [first!.said, second!.said]);
  const [key] = Object.keys(ran.answers);
  const old = { verdict: "yes", left: [] } as const;
  const kept = addKept({ other: { q: { ...old, left: [] } }, [key!]: { q: { ...old, left: [] } } }, ran.answers);
  assert.deepEqual(kept, { other: { q: old }, ...ran.answers, [key!]: { q: old, ...ran.answers[key!] } });
});

test("two shares give the result of one process, and ask only what is not kept", async () => {
  const rules = [PLAIN, NOT, rule("{A} {P} {Q} vam.", { all: [AP, { does: "Q", who: "A" }] })];
  // A reply that turns on the statement and the question, so a reply put back in the wrong place shows.
  const ask: Ask = async (said, asked) => ({ verdict: (["yes", "no", "unknown"] as const)[(said.length * 7 + asked.length) % 3]!, left: [`${said} ? ${asked}`] });
  const before = (await runTruthCheck([PLAIN], ask, "s", {})).answers;
  const check = async (by: Ask) => ({ truth: await runTruthCheck(rules, by, "s", before), paired: await runPairs(pairsOf(rules, new Set()), () => undefined, by, "s", before) });
  const shares: Said[][] = [];
  const split = await inShares(check, 2, async (share) => (shares.push(share), answerShare(share, ask)));
  assert.deepEqual(split, await check(ask));
  assert.ok(split.truth.kept > 0 && split.truth.differences.length > 0);
  assert.ok(shares.length === 2 && shares.every((share) => share.length > 0));
});

test("the solver's key follows the rows and the words the check says, and not a truth", () => {
  const file: GrammarFile = { file: "src/grammar/x.ts", constructions: [{ id: "x", shape: "word", status: "allowed", accept: [], reject: [] }] };
  const [row] = file.constructions!;
  assert.equal(rowsKey([file]), rowsKey([{ ...file, constructions: [{ ...row!, truth: [NOT.rule] }] }]));
  assert.notEqual(rowsKey([file]), rowsKey([{ ...file, constructions: [{ ...row!, solve: { takes: [], rules: [] } }] }]));
  const tables = loadDefaultTables();
  const [walk, entry] = [...tables.published].find(([root]) => "vowurol".includes(root))!;
  const reworded = { ...tables, published: new Map([...tables.published, [walk, { ...entry, concrete: "changed" }]]) };
  assert.notEqual(solverKey(REPO_ROOT, GRAMMAR_FILES, tables), solverKey(REPO_ROOT, GRAMMAR_FILES, reworded));
});
