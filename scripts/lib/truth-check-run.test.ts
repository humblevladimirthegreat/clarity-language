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
import { addKept, caseThrowText, casesOfAll, keptOf, pairsOfRows, pairsSaying, pairThrowText, runPairs, runTruthCheck, solverKey, tellingThrows, type Kept } from "./truth-check-run.ts";
import { answerShare, chooseInShares, chooseShare, inShares, readInShares, readShare, type Said } from "./truth-check-shard.ts";
import { ab } from "../../src/ageben-marks.js";

const rule = (says: string, truth: Truth): FiledRule => ({ file: "x.ts", row: "x", rule: { cite: { anchor: "clause.md#x", quote: "A." }, says, truth } });
const AP: Truth = { does: "P", who: "A" };
const PLAIN = rule("{A} {P}.", AP);
const NOT = rule(ab("{A} {P} vul."), { not: AP });

/** Runs the check with a solver that never answers, and gives what it was asked. */
async function run(rules: readonly FiledRule[], before: Kept, solver = "s") {
  const asks: [said: string, asked: string][] = [];
  const result = await runTruthCheck(casesOfAll(rules), async (said, asked) => (asks.push([said, asked]), { verdict: "unknown", left: [] }), solver, before);
  return { ...result, asks };
}

test("a changed rule runs alone, a changed truth asks nothing, and a change to the solver runs every rule", async () => {
  const first = await run([PLAIN, NOT], {});
  assert.deepEqual([first.asked, first.kept, first.asks.length], [16, 0, 16]);
  const again = await run([PLAIN, NOT], first.answers);
  assert.deepEqual([again.asked, again.kept], [0, 16]);
  assert.deepEqual(again.differences, first.differences);
  // The changed rule is said and asked; the pair of the other rule with itself is not asked again.
  const changed = await run([PLAIN, rule(ab("{A} zul {P}."), { not: AP })], first.answers);
  assert.deepEqual([changed.asked, changed.kept], [12, 4]);
  assert.ok(changed.asks.every((pair) => pair.some((text) => ab(/ zul /).test(text))));
  // The count is made again: the kept answers are held to the new truth.
  const truth = await run([PLAIN, rule(ab("{A} {P} vul."), AP)], first.answers);
  assert.equal(truth.asked, 0);
  assert.notDeepEqual(truth.differences.map((d) => d.right.verdict), first.differences.map((d) => d.right.verdict));
  assert.equal((await run([PLAIN, NOT], first.answers, "t")).asked, 16);
});

test("a changed rule runs only the pairs it is in", async () => {
  const pairs = async (rules: readonly FiledRule[], before: Kept) => {
    const said = new Set<string>();
    const result = await runPairs(pairsOf(rules, new Set()), (text) => (ab(/ zul .* vul/).test(text) ? "refused" : undefined), async (text) => (said.add(text), { verdict: "unknown", left: [] }), "s", before);
    return { ...result, texts: [...said] };
  };
  const third = rule(ab("{A} {P} {Q} vam."), { all: [AP, { does: "Q", who: "A" }] });
  const first = await pairs([PLAIN, NOT, third], {});
  assert.ok(first.asked > 0 && first.texts.length === first.said);
  const again = await pairs([PLAIN, NOT, third], first.answers);
  assert.deepEqual([again.asked, again.kept, again.differences.length], [0, first.asked, first.differences.length]);
  const changed = await pairs([PLAIN, rule(ab("{A} zul {P}."), { not: AP }), third], first.answers);
  assert.ok(changed.asked > 0 && changed.kept > 0);
  assert.ok(changed.texts.every((text) => ab(/ zul /).test(text)), changed.texts.join("\n"));
  // A changed truth asks nothing: only the counting is done again.
  assert.equal((await pairs([PLAIN, { ...NOT, rule: { ...NOT.rule, truth: AP } }, third], first.answers)).asked, 0);
  // A refused sentence is counted by its rejection and never asked.
  assert.equal((await pairs([rule(ab("{A} zul {P}."), { not: AP }), NOT], {})).refused.get("refused"), 2);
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

test("the pairs of a row are those built with one of its rules, an even sample of them when there are more", () => {
  const other = { ...rule(ab("{A} {P} {Q} vam."), { all: [AP, { does: "Q", who: "A" }] }), row: "other.row" };
  const pairs = pairsOf([PLAIN, NOT, other], new Set());
  const whole = pairsOfRows(pairs, ["other.row"]);
  const has = ({ builds }: (typeof pairs.sentences)[number]) => builds.some((build) => (build.how === "inside" ? [build.outer, build.inner] : [build.first, build.second]).some(({ row }) => row === "other.row"));
  assert.ok(whole.pairs.sentences.length > 3 && whole.pairs.sentences.length < pairs.sentences.length);
  assert.deepEqual([whole.pairs.sentences, whole.left], [pairs.sentences.filter(has), 0]);
  const few = pairsOfRows(pairs, ["other.row"], 2);
  const all = whole.pairs.sentences;
  assert.deepEqual([few.pairs.sentences, few.left], [[all[0], all[Math.floor(all.length / 2)]], all.length - 2]);
});

test("two shares give the result of one process, and ask only what is not kept", async () => {
  const rules = [PLAIN, NOT, rule(ab("{A} {P} {Q} vam."), { all: [AP, { does: "Q", who: "A" }] })];
  // A reply that turns on the statement and the question, so a reply put back in the wrong place shows.
  const ask: Ask = async (said, asked) => ({ verdict: (["yes", "no", "unknown"] as const)[(said.length * 7 + asked.length) % 3]!, left: [`${said} ? ${asked}`] });
  const before = (await runTruthCheck(casesOfAll([PLAIN]), ask, "s", {})).answers;
  const check = async (by: Ask) => ({ truth: await runTruthCheck(casesOfAll(rules), by, "s", before), paired: await runPairs(pairsOf(rules, new Set()), () => undefined, by, "s", before) });
  const shares: Said[][] = [];
  const split = await inShares(check, 2, async (share) => (shares.push(share), answerShare(share, ask)));
  assert.deepEqual(split, await check(ask));
  assert.ok(split.truth.kept > 0 && split.truth.differences.length > 0);
  assert.ok(shares.length === 2 && shares.every((share) => share.length > 0));
});

test("a throw of the solver is listed with what it is of, keeps no answer and stops nothing else, in one process and through shares", async () => {
  const rules = [PLAIN, NOT];
  const pairs = pairsOf(rules, new Set());
  const [broken] = pairs.sentences;
  const threw: [said: string, asked: string][] = [];
  const isBroken = (said: string, asked: string) => said === broken!.said || ab(/ vul\.$/).test(asked);
  const ask: Ask = async (said, asked) => {
    if (!isBroken(said, asked)) return { verdict: "unknown", left: [] };
    threw.push([said, asked]);
    throw new Error(`throws on ${said}`, { cause: new TypeError("no such part") });
  };
  const check = async (by: Ask) => ({ truth: await runTruthCheck(casesOfAll(rules), by, "s", {}), paired: await runPairs(pairs, () => undefined, by, "s", {}) });
  const { truth, paired } = await check(tellingThrows(ask));

  const all = casesOfAll(rules);
  const wrong = all.filter(({ said, asked }) => isBroken(said, asked));
  assert.ok(wrong.length > 0 && wrong.length < all.length);
  assert.deepEqual(truth.throws.map(({ said, asked }) => [said, asked]), wrong.map(({ said, asked }) => [said, asked]));
  assert.equal(truth.asked, all.length - wrong.length);
  assert.match(caseThrowText(truth.throws[0]!), /^.* \? .*\n {2}throws on .*: no such part \(at .*truth-check-run\.test\.ts.*\)\n {2}rules: `.*` \(x\), `.*` \(x\)$/);

  assert.deepEqual(paired.throws.map(({ said }) => said), [broken!.said]);
  assert.match(pairThrowText(paired.throws[0]!), /^.*\n {2}throws on .*: no such part \(at .*\)$/);
  // The pairs after it are asked, and no question that threw has an answer kept.
  assert.equal(paired.said, pairs.sentences.length);
  assert.equal(Object.keys(paired.answers).length, pairs.sentences.length - 1);
  assert.ok(threw.length > 0);

  // What the shares send back goes through a message, so an error must be plain data.
  const split = await inShares(check, 2, async (share) => structuredClone(await answerShare(share, ask)));
  assert.deepEqual(split, { truth, paired });
});

test("an error that is no throw of the solver ends the run", async () => {
  const lost: Ask = async () => { throw new Error("no share answered"); };
  await assert.rejects(runPairs(pairsOf([PLAIN, NOT], new Set()), () => undefined, lost, "s", {}), /no share answered/);
  await assert.rejects(inShares(async (ask) => runTruthCheck(casesOfAll([PLAIN]), ask, "s", {}), 2, async () => { throw new Error("a share's process ended"); }), /a share's process ended/);
});

test("texts read in shares give each text's own refusal, each text read once", async () => {
  const outcome = (text: string) => (text.length % 2 ? { ok: false as const, why: `refused ${text}` } : { ok: true as const });
  const read: string[] = [];
  const parse = await readInShares(["a", "bb", "ccc", "bb", "dddd"], 3, async (share) => (read.push(...share), readShare(share, outcome)));
  assert.deepEqual(["a", "bb", "ccc", "dddd"].map(parse), ["refused a", undefined, "refused ccc", undefined]);
  assert.deepEqual(read.sort(), ["a", "bb", "ccc", "dddd"]);
  assert.throws(() => parse("e"), /no share read `e`/);
});

test("the everyday pairs chosen in shares are those one process chooses, in its order", async () => {
  const { sentences } = pairsOf([PLAIN, NOT], new Set());
  const chosen = await chooseInShares(sentences, "s", 3, async (choice) => chooseShare(sentences, choice));
  assert.deepEqual(chosen.map(({ said }) => said), chooseShare(sentences, { solver: "s", at: 0, of: 1 }));
  assert.ok(chosen.length > 0);
});

test("a smaller run keeps the last full run's answers after a sentence it leaves out, and none of another solver's", async () => {
  const { answers } = await run([PLAIN, NOT], {});
  const old = (await run([PLAIN], {}, "t")).answers;
  const said = [PLAIN, NOT].map(({ rule: { says } }) => says.replace("{A}", ab("zazozon")).replace("{P}", ab("vowurol")));
  assert.deepEqual(keptOf({ ...answers, ...old }, "s", said), answers);
  assert.deepEqual(Object.keys(keptOf(answers, "s", said.slice(1))).length, 1);
});

test("the solver's key follows the rows and the words the check says, and not a truth", () => {
  const file: GrammarFile = { file: "src/grammar/x.ts", constructions: [{ id: "x", shape: "word", status: "allowed", accept: [], reject: [] }] };
  const [row] = file.constructions!;
  assert.equal(rowsKey([file]), rowsKey([{ ...file, constructions: [{ ...row!, truth: [NOT.rule] }] }]));
  assert.notEqual(rowsKey([file]), rowsKey([{ ...file, constructions: [{ ...row!, solve: { takes: [], rules: [] } }] }]));
  const tables = loadDefaultTables();
  const [walk, entry] = [...tables.published].find(([root]) => ab("vowurol").includes(root))!;
  const reworded = { ...tables, published: new Map([...tables.published, [walk, { ...entry, concrete: "changed" }]]) };
  assert.notEqual(solverKey(REPO_ROOT, GRAMMAR_FILES, tables), solverKey(REPO_ROOT, GRAMMAR_FILES, reworded));
});
