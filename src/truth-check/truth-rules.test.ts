// The short part of the truth check (docs/meta/truth-check.md#truth-check): one sentence of each truth rule, and the line of each
// mark of a known wrong answer. `npm run truth-check -- --full` asks every question of every rule.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { GRAMMAR_SOURCES } from "../grammar/index.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { askSolver } from "./ask.js";
import { casesOf, compare, foundText, type Case, type Found } from "./compare.js";
import { KNOWN, againstKnown, covers, lineCase, type Known } from "./known.js";
import { truthRules } from "./rules.js";

before(warmSolver);

const rules = truthRules(GRAMMAR_SOURCES);
// `compare` reads the verdict alone, which says a clash too.
const ask = askSolver(loadDefaultTables(), { clash: false });
const plain = rules.find(({ rule }) => rule.says === "{A} {P}.")!;

/** A case with the solver's reply, when that reply is wrong. */
async function wrong(one: Case): Promise<Found | undefined> {
  const reply = await ask(one.said, one.asked);
  return compare(one.right.verdict, reply) === "differs" ? { ...one, reply } : undefined;
}

test("the solver answers a plain question right after a sentence of each truth rule, or a mark covers its answer", async () => {
  const failures: string[] = [];
  for (const rule of rules) {
    const found = await wrong(casesOf(rule, [plain])[0]!);
    if (found && !KNOWN.some((mark) => covers(mark, found))) failures.push(foundText(found));
  }
  assert.deepEqual(failures, []);
});

test("the line of each mark is still answered wrong: a fix takes its mark off (src/truth-check/known.ts)", async () => {
  const right: string[] = [];
  for (const mark of KNOWN) {
    const line = lineCase(mark, rules);
    assert.ok(line, `no rule gives \`${mark.line.said}\` ? \`${mark.line.asked}\``);
    const found = await wrong(line);
    if (!found || !covers(mark, found)) right.push(`\`${mark.says}\`, ${mark.where}: ${mark.line.said} ? ${mark.line.asked}`);
  }
  assert.deepEqual(right, []);
});

test("a mark covers its own rule's wrong answers of its own kinds, and is stale once its line comes right or its number of cases changes", () => {
  const rule = (says: string) => ({ file: "x.ts", row: "x", rule: { cite: plain.rule.cite, says, truth: plain.rule.truth } });
  const found = (says: string, asked: string, count: "yes" | "no", solver: "yes" | "unknown"): Found => ({ statement: rule(says), question: plain, said: says, asked, first: true, right: { verdict: count, shows: {} }, reply: { verdict: solver, left: [] } });
  const mark: Known = { says: "s", where: "said", wrong: [{ count: "no", solver: "unknown", cases: 1 }, { count: "no", solver: "yes", cases: 1 }], line: { said: "s", asked: "a" } };
  const line = found("s", "a", "no", "unknown");
  const second = found("s", "b", "no", "yes");
  assert.deepEqual(againstKnown([line, second], [mark]), { fresh: [], stale: [] });
  // Another rule's difference, and another way of answering wrong, are new.
  const others = [found("t", "a", "no", "unknown"), found("s", "a", "yes", "unknown")];
  assert.deepEqual(againstKnown([line, second, ...others], [mark]).fresh, others);
  // A third wrong answer of a kind the mark covers is not new, but its number says there is one more.
  const third = againstKnown([line, second, found("s", "c", "no", "yes")], [mark]);
  assert.deepEqual(third.fresh, []);
  assert.deepEqual(third.stale.length, 1);
  assert.match(third.stale[0]!, /2 question\(s\) are answered yes for no, not 1: find the new ones .* write `cases: 2`/);
  const fewer = againstKnown([line, second], [{ ...mark, wrong: mark.wrong.map((way) => ({ ...way, cases: way.solver === "yes" ? 2 : 1 })) }]);
  assert.match(fewer.stale[0]!, /1 question\(s\) are answered yes for no, not 2: write `cases: 1`/);
  assert.match(againstKnown([line], [mark]).stale[0]!, /nothing is answered yes for no any more/);
  assert.match(againstKnown([second], [mark]).stale[0]!, /`s` \? `a` is no longer answered wrong this way: take its mark off/);
});
