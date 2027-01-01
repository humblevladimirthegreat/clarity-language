/** The laws of the solver (docs/meta/truth-check.md#laws): a wrong answer to each fails, which statements each speaks of, the two lists, and a few cases of each law from the grammar rows (`npm run solver-laws` asks them all). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, describe, it } from "node:test";

import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../grammar/index.js";
import type { GrammarFile } from "../grammar/types.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { quoteProblems } from "../interpret/word-test-quotes.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { grammarFile } from "../repo-paths.js";
import { askSolver } from "../truth-check/ask.js";
import type { Ask, Reply } from "../truth-check/compare.js";
import { FIRST_SEATS, fillPattern, isOneSentence, truthRules } from "../truth-check/rules.js";
import { clashCases, namesCases, pairCases, rowCases, sentencesOf, statementOf, swapNames } from "./cases.js";
import { againstLists, type KnownBreak, type LawException } from "./exceptions.js";
import { LAWS, runLaws, type Break, type Law, type LawCase } from "./laws.js";
import { KNOWN_BREAKS, LAW_EXCEPTIONS } from "./lists.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const statements = (...texts: string[]) => texts.map((text) => statementOf("fixture.md", text, tables)!);
const WALKS = ab("zazozon vowurol.");
const RUNS = ab("zalazun veruvol.");

/** A case of each law, as its own maker gives it. */
const CASES: Record<Law, LawCase> = {
  names: namesCases(statements(ab("zazozon dalazun vayebel.")), tables)[0]!,
  order: pairCases(statements(WALKS, ab("zalazun vowurol.")), tables).find(({ law }) => law === "order")!,
  more: pairCases(statements(WALKS, RUNS), tables).find(({ law }) => law === "more")!,
  same: { law: "same", from: "a.row", sides: [WALKS, ab("yal zazozon vowurol.")], asks: [[WALKS, WALKS]] },
  differ: { law: "differ", from: "a.row", sides: [WALKS, RUNS], asks: [[WALKS, WALKS], [RUNS, RUNS]] },
  clashes: clashCases(statements(WALKS), tables)[0]!,
};
/** The solver with its reply to the last question of a case, asked after the second statement, changed. */
const wrongly = (one: LawCase, reply: Partial<Reply>): Ask => {
  const solver = askSolver(tables);
  return async (said, asked) => ({ ...(await solver(said, asked)), ...(said === one.sides[1] && asked === one.asks.at(-1)![1] ? reply : {}) });
};
const breaksOf = async (one: LawCase, ask: Ask) => (await runLaws([one], ask)).breaks;

describe("solver laws: a wrong answer fails its law", () => {
  for (const law of LAWS) {
    it(law, async () => {
      const one = CASES[law];
      assert.deepEqual(await breaksOf(one, askSolver(tables)), []);
      if (law === "differ") return assert.equal((await breaksOf(one, async () => ({ verdict: "unknown", left: [] }))).length, 1);
      const solver = await askSolver(tables)(one.sides[1], one.asks.at(-1)![1]);
      const wrong: Partial<Reply> = law === "clashes" ? { clash: !solver.clash as true } : { verdict: solver.verdict === "yes" ? "unknown" : "yes" };
      // *More said* may turn an *unknown* into a *yes*, so its wrong answer is one that takes the first question's *yes* away.
      const at: LawCase = law === "more" ? { ...one, asks: one.asks.slice(0, 1) } : one;
      const [found] = await breaksOf(at, wrongly(at, law === "more" ? { verdict: "unknown" } : wrong));
      assert.equal(found?.law, law);
    });
  }

  it("takes an unknown that reports a part left out for a gap, and not one both sides report", async () => {
    const reply = (left: string[], verdict: Reply["verdict"]): Reply => ({ verdict, left });
    const run = (first: Reply, second: Reply) => runLaws([CASES.same], async (said) => (said === WALKS ? first : second));
    const own = await run(reply([], "yes"), reply(["a.key: noRow"], "unknown"));
    assert.deepEqual([own.breaks.length, own.gaps.length], [0, 1]);
    const both = await run(reply(["a.key: noRow"], "yes"), reply(["a.key: noRow"], "unknown"));
    assert.deepEqual([both.breaks.length, both.gaps.length], [1, 0]);
  });
});

describe("solver laws: the statements a law speaks of", () => {
  it("swaps two names in every word built on them", () => {
    assert.equal(swapNames(ab("zazozon vowurol theyomalazun. zazozor vehohel."), "azozo", "alazu"), ab("zalazun vowurol theyomazozon. zalazur vehohel."));
    assert.deepEqual(namesCases(statements(ab("zebayol vowurol.")), tables), []);
  });

  it("orders only sentences that point at nothing in each other", () => {
    const orders = (...texts: string[]) => pairCases(statements(...texts), tables).filter(({ law }) => law === "order").length;
    assert.equal(orders(WALKS, ab("zalazun vowurol.")), 2);
    for (const pointing of [ab("zazozor vowurol."), ab("zwuzeduyor vezuvel."), ab("zalazun vazozor."), ab("zalazun theyomazozon vowurol."), ab("zalazun theyum vowurol.")]) assert.equal(orders(WALKS, pointing), 0, pointing);
  });

  it("says more only of what shares no root with the statement", () => {
    assert.deepEqual(pairCases(statements(WALKS, ab("zalazun vowurol."), RUNS), tables).filter(({ law, sides }) => law === "more" && sides[0] === WALKS).map(({ sides }) => sides[1]), [`${WALKS} ${RUNS}`, `${RUNS} ${WALKS}`]);
  });

  it("asks a resume's sentence with the word on each ending, where the text says both senses", () => {
    const asked = (a: string, b: string) => rowCases([{ constructions: [{ id: "a.row", differ: [[a, b]] }] } as unknown as GrammarFile], tables).flatMap(({ asks }) => asks.map(([question]) => question));
    const both = ab("zazozon dodozel vayebel. zalazun dodozem vayebel.");
    const senses = [ab("yel zazozon dodozel vayebel."), ab("yel zazozon dodozem vayebel.")];
    const questions = asked(ab(`${both} zazozon dodozer vayebel.`), ab(`${both} zazozon dodozerl vayebel.`));
    assert.deepEqual(senses.filter((one) => !questions.includes(one)), []);
    assert.ok(!asked(ab("zazozon dodozel vayebel. zazozon dodozer vezuvel."), ab("zazozon dodozel vayebel. zazozon dogozel vezuvel.")).includes(ab("yel zazozon dodozem vezuvel.")));
  });

  it("splits a text at the periods outside its brackets", () => {
    assert.deepEqual(sentencesOf(ab("zazozon vezuyol d[zalazun vowurol. zahelan veruvol.]. zalazun vowurol.")), [ab("zazozon vezuyol d[zalazun vowurol. zahelan veruvol.]."), ab("zalazun vowurol.")]);
  });
});

describe("solver laws: the lists", () => {
  const found: Break = { ...CASES.differ, shown: [] };
  const quotes: LawException["quotes"] = [{ anchor: "clause.md#clause", quote: "A quote." }];
  const exception = (row: string): LawException => ({ law: "differ", rows: [row], why: "a reason", quotes });
  const known: KnownBreak = { law: "differ", rows: ["a.row"], line: found.sides, story: "a-story" };

  it("fails a break nothing covers, and an entry that covers nothing", () => {
    assert.deepEqual(againstLists([found], [exception("other.row")], [], tables), { fresh: [found], marked: [], excepted: [], idle: ["an exception to differ covers nothing: a reason (src/solver-laws/lists.ts)"] });
    assert.deepEqual(againstLists([found], [exception("a.row")], [], tables), { fresh: [], marked: [], excepted: [found], idle: [] });
  });

  it("asks a known break before the exceptions, and fails it once its line comes right", () => {
    assert.deepEqual(againstLists([found], [], [known], tables), { fresh: [], marked: [found], excepted: [], idle: [] });
    assert.equal(againstLists([], [], [known], tables).idle.length, 1);
  });

  it("covers a pair by a word of either statement", () => {
    const slot = { set: "overlay.may" } as const;
    const may: Break = { ...CASES.order, sides: [ab("zazozon vowurol thomam."), WALKS], shown: [] };
    assert.equal(againstLists([may], [{ law: "order", slot, why: "a reason", quotes }], [], tables).excepted.length, 1);
    assert.equal(againstLists([{ ...may, sides: [WALKS, RUNS] }], [{ law: "order", slot, why: "a reason", quotes }], [], tables).fresh.length, 1);
  });

  it("holds every quote of the exceptions to its page", () => {
    assert.deepEqual(quoteProblems(LAW_EXCEPTIONS, (page) => readFileSync(grammarFile(page), "utf8")), []);
  });
});

/** How many cases of each law are asked, from places spread evenly over the rules or the rows. */
const SHORT = 2;

/** The first case `make` gives from each of {@link SHORT} places on, so only what those cases need is read. */
function spread<T>(all: readonly T[], make: (one: T, next: T) => LawCase | undefined): LawCase[] {
  return Array.from({ length: SHORT }, (_, k) => {
    for (let i = Math.floor((k * all.length) / SHORT); i < all.length; i++) {
      const found = make(all[i]!, all[(i + 1) % all.length]!);
      if (found) return found;
    }
    return assert.fail(`no case from place ${k + 1} of ${SHORT} on`);
  });
}

describe("solver laws: a few cases of each law, over the sentences of the truth rules and the rows' pairs", () => {
  const rules = truthRules(GRAMMAR_SOURCES).filter(({ rule }) => isOneSentence(rule.says));
  const rows = expandFiles(GRAMMAR_FILES).flatMap(({ constructions, ...file }) => (constructions ?? []).map((row) => ({ file, row })));
  /** Other people and acts than the first seats', so two sentences share no root. */
  const OTHERS: typeof FIRST_SEATS = { ...FIRST_SEATS, A: 2, B: 3, P: 2, Q: 3 };
  type Rule = (typeof rules)[number];
  const said = ({ row, rule }: Rule, seats = FIRST_SEATS) => [statementOf(row, fillPattern(rule.says, seats), tables) ?? []].flat();
  const ofRules = (make: (one: Rule, next: Rule) => LawCase[]) => (law: Law) => spread(rules, (one, next) => make(one, next).find((found) => found.law === law));
  const ofRows = (law: Law) => spread(rows, ({ file, row }) => (law in row ? rowCases([{ ...file, constructions: [row] }], tables).find((found) => found.law === law) : undefined));
  const MAKERS: Record<Law, (law: Law) => LawCase[]> = {
    names: ofRules((one) => namesCases(said(one), tables)),
    order: ofRules((one, next) => pairCases([...said(one), ...said(next)], tables)),
    more: ofRules((one, next) => pairCases([...said(one), ...said(next, OTHERS)], tables)),
    same: ofRows,
    differ: ofRows,
    clashes: ofRules((one) => clashCases(said(one), tables)),
  };
  for (const law of LAWS) {
    it(law, async () => {
      // Every question of a `differ` case may be the one that tells the two apart.
      const cases = MAKERS[law](law).map((one) => (law === "differ" ? one : { ...one, asks: one.asks.slice(0, 1) }));
      const { breaks } = await runLaws(cases, askSolver(tables));
      assert.deepEqual(againstLists(breaks, LAW_EXCEPTIONS, KNOWN_BREAKS, tables).fresh, []);
    });
  }
});
