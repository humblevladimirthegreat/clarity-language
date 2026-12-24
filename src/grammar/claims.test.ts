import assert from "node:assert/strict";
import { test } from "node:test";
import { quoteProblem } from "../lint/claim-sentences.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { kindsFor, namedRoots } from "./claim-words.js";
import { parserOutcome, runProblem, sentenceProblems, tryClaim, type TriedClaim } from "./claims.js";
import { GRAMMAR_FILES } from "./index.js";
import type { Claim, WordSlot } from "./types.js";

const tables = loadDefaultTables();
const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
const engine = { parse: parserOutcome(tables) };
const cite = (quote: string) => ({ anchor: "topic.md#topic", quote });
const run = (claim: TriedClaim) => tryClaim(claim, options, engine);

test("the claim types refuse what no claim can mean", () => {
  const good: Claim[] = [
    { cite: cite("A."), works: "zazozon … vowurol.", fill: [{ roles: ["adjective"], endings: ["concrete"] }, [{ kind: "hook" }, { roles: ["extraNoun"], bl: true }]] },
    { cite: cite("A."), refused: "zazozon vowurol. … zalazun vezuyol.", by: "choiceJoinOpens", fill: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne"], roles: ["joiner"] }] },
    { cite: cite("A."), given: "zazozon … vowurol.", follows: "zazozon vowurol.", fill: [{ roles: ["adjective"] }] },
    { cite: cite("A."), untestable: "The sentence is about what a listener feels." },
  ];
  const bad: Claim[] = [
    // @ts-expect-error a fill is a slot, never a loose string
    { cite: cite("A."), works: "zazozon … vowurol.", fill: ["any hook"] },
    // @ts-expect-error a role is one of the jobs
    { cite: cite("A."), works: "zazozon … vowurol.", fill: [{ roles: ["adjectve"] }] },
    // @ts-expect-error a frame has a gap
    { cite: cite("A."), works: "zazozon vowurol.", fill: [{ roles: ["adjective"] }] },
    // @ts-expect-error the set has no such job
    { cite: cite("A."), works: "zazozon … vowurol.", fill: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyTwo"] }] },
    // @ts-expect-error no such rejection id
    { cite: cite("A."), refused: "zazozon … vowurol.", by: "noSuchRejection", fill: [{ roles: ["adjective"] }] },
  ];
  assert.equal(good.length + bad.length, 9);
});

test("a claim holds, or names the words that break it", () => {
  const topic = (fill: TriedClaim["fill"]): TriedClaim => ({ cite: cite("A topic word takes the same hooks as any noun."), worksIn: "zodozel … vezuvel.", soWorksIn: "xodozel … zalen vezuvel.", fill });
  const adjectives = run(topic([{ roles: ["adjective"], endings: ["concrete"], reading: ["ordinary"] }]));
  assert.ok(adjectives.broken.length > 0);
  assert.match(runProblem(topic([]), adjectives)!, /break it: `xodozel g\S+ zalen vezuvel\.`/);
  const joins: TriedClaim = { cite: cite("A."), refused: "zazozon vowurol. … zalazun vezuyol.", by: "choiceJoinOpens", fill: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne"], roles: ["joiner"], endings: ["concrete", "abstract", "named", "resume"], plural: false }] };
  const refused = run(joins);
  assert.ok(refused.tried >= 4, `${refused.tried} tried`);
  assert.deepEqual(refused.broken, []);
  // The page's advice for the same words: one sentence with the join in it, which one of them does not take.
  const advice = run({ cite: joins.cite, works: "zazozon vowurol … zalazun vezuyol.", fill: joins.fill });
  assert.ok(advice.broken.some((b) => b.text === "zazozon vowurol xer zalazun vezuyol."));
});

test("a claim fails when its fill finds no word to try", () => {
  const none: TriedClaim = { cite: cite("A."), works: "zazozon … vowurol.", fill: [{ kind: "hook", roles: ["adjective"] }] };
  assert.match(runProblem(none, run(none))!, /tries nothing/);
  const refusedFirst: TriedClaim = { cite: cite("A."), worksIn: "zazozon … … vowurol.", soWorksIn: "zazozon … vowurol.", fill: [{ kind: "hook", endings: ["named"] }] };
  assert.match(runProblem(refusedFirst, run(refusedFirst))!, /the first frame accepts/);
});

test("a pending claim fails once it holds", () => {
  const claim: TriedClaim = { cite: cite("A."), works: "zazozon … vowurol.", fill: [{ roles: ["adverb"] }], pending: "the user's" };
  assert.equal(runProblem(claim, { tried: 3, broken: [{ fill: "a", text: "b", why: "c" }], empty: [] }), undefined);
  assert.match(runProblem(claim, { tried: 3, broken: [], empty: [] })!, /take its `pending` off/);
});

test("a sentence's forms are tried or in a frame, and a sentence about a group tries a group", () => {
  const one = (quote: string, fill: TriedClaim["fill"]): string[] => sentenceProblems([{ cite: cite(quote), works: "zazozon … vowurol.", fill }], options);
  const hook: TriedClaim["fill"] = [{ kind: "hook" }];
  assert.deepEqual(one("`zazozon` takes `al` and `el`.", hook), []);
  assert.match(one("`zalazun` takes `al`.", hook)[0]!, /names `zalazun`/);
  const root: TriedClaim["fill"] = [{ roles: ["adjective"], root: "azozo" }];
  assert.match(one("It takes *any* adjective.", root)[0]!, /whole group/);
  assert.match(one("It takes the same adjectives as a noun.", root)[0]!, /whole group/);
  assert.deepEqual(one("It takes any adjective.", [{ roles: ["adjective"] }]), []);
  // A written number is the number of the spoken word tried, and `K` any exponent.
  const zero: TriedClaim["fill"] = [{ roles: ["adverb"], family: ["number"], body: { markers: ["ru"], digits: { min: 0 } } }];
  assert.deepEqual(one("`-0e` and `±0eK` go there.", zero), []);
  assert.match(one("`+0e` goes there.", zero)[0]!, /names `\+0e`/);
});

test("a claim quotes whole sentences of its section", () => {
  const page = (sentence: string) => `# Topic\n\n## Topic word\n<a id="topic"></a>\n\nOne thing first. ${sentence} And one after.\n`;
  const problem = (quote: string, sentence = "A topic word takes a hook.") => quoteProblem({ cite: cite(quote), untestable: "x" }, () => page(sentence));
  assert.equal(problem("A topic word takes a hook."), undefined);
  assert.equal(problem("A topic word takes a hook. And one after."), undefined);
  assert.match(problem("A topic word takes a")!, /whole sentences/);
  assert.match(problem("A topic word takes a hook.", "A topic word takes a hook, unless it is a name.")!, /whole sentences/);
});

test("the words tried are those the sentence speaks of", () => {
  const texts = (slot: WordSlot, claimRoots = new Set<string>()) => new Set([...kindsFor(slot, { ...options, claimRoots }).values()].flat().map((w) => w.text));
  // A root the slot names is tried, whether or not it is one of the dictionary's first.
  const named: TriedClaim = { cite: cite("A."), works: "zazozon ….", fill: [{ roles: ["adjective"], roots: ["evemu", "ehamu"], endings: ["concrete"], plural: false, notGl: true }] };
  assert.equal(run(named).tried, 2);
  // A word with no role letter, by an empty list of roles.
  const citations = texts({ roles: [], family: ["content"] });
  assert.ok(citations.has("ageben") && ![...citations].some((text) => text.startsWith("z")));
  // A retired root in its old role is no word; a hooked join is tried only where the slot asks for one.
  assert.ok(!texts({ roles: ["adverb"], family: ["content"] }).has("helom"));
  const joins: WordSlot = { set: "parser.JOIN_SERIES", root: "and", roles: ["subject"], endings: ["resume"], plural: false };
  assert.deepEqual([...texts(joins)], ["zar"]);
  assert.ok(texts({ ...joins, vowels: ["open"] }).has("zaxar"));
  // A field no site reads on a word is refused, not passed over.
  assert.throws(() => texts({ kind: "act" }), /reads only the hook, stand-in and linker kinds/);
});
