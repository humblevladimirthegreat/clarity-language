/** The word test's walk, its two lists and their quotes (docs/meta/solver.md#word-test). The full run is the build job `word test`. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { grammarFile } from "../repo-paths.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { HookJob } from "../parse/hook-jobs.js";
import { checkSlot } from "../parse/slot-match.js";
import { type HarmlessWord, type KnownWord, runWordTest, wordTestProblems } from "./word-test.js";
import { HARMLESS_WORDS, KNOWN_WORDS } from "./word-test-lists.js";
import { quoteProblems } from "./word-test-quotes.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const run = (...texts: string[]) => runWordTest(texts.map((text) => ({ file: "fixture.md", text })), tables).unnoticed;
const swaps = (text: string) => run(text).filter((u) => u.change === "swap").map((u) => `${u.word.raw} > ${u.to?.raw}`);

const DENIED = ab("zazozon zalazun zul vowurol.");
/** Covers every word of any sentence, so a test of one list is not failed by the other. */
const anyWord = { slot: {}, change: "both" } as const;
const quotes: HarmlessWord["quotes"] = [{ anchor: "joins.md#joins", quote: "A quote." }];

describe("word test: what goes unnoticed (docs/meta/solver.md#word-test)", () => {
  it(ab("catches zum for zul, and not zar for zam", "zum", "zul", "zar", "zam"), () => {
    assert.deepEqual(swaps(DENIED), [ab("zul > zum")]);
    assert.deepEqual(swaps(ab("zazozon zalazun zam vowurol.")), []);
    assert.deepEqual(wordTestProblems(run(DENIED), [], [], tables), [ab(`fixture.md: ${DENIED}: the solver does not notice zul swapped for zum (zazozon zalazun zum vowurol.)`, "zul", "zum", "zazozon zalazun zum vowurol")]);
  });

  it("covers a word only before the one its entry names", () => {
    const before = (root: string): HarmlessWord => ({ slot: { set: "parser.JOIN_SERIES", root: "and" }, change: "both", next: { set: "parser.JOIN_SERIES", root }, why: "denied whole", quotes });
    const found = run(ab("vowurol veruvol val vul.")).filter((u) => u.word.raw === ab("val"));
    assert.ok(found.length);
    assert.deepEqual(wordTestProblems(found, [before("not")], [], tables), []);
    assert.equal(wordTestProblems(found, [before("and")], [], tables).length, found.length + 1);
  });

  it("notices a word that changes the program, and leaves out a sentence not taken whole", () => {
    assert.deepEqual(run(ab("zazozon vowurol.")).filter((u) => u.change === "removal"), []);
    assert.equal(runWordTest([{ file: "fixture.md", text: ab("zazozon zalazun zoel gamahum thul.") }], tables).sentences, 0);
  });

  it("notices a word the translation reports dropped, and still tries the sentence's other words", () => {
    // `gaham blazahol` on a name is in no line of the program; another ending on MAY goes unnoticed as it does without it.
    const found = run(ab("zalazun gaham blazahol thomam vowurol."));
    assert.deepEqual(found.filter((u) => u.word.raw === ab("blazahol") || u.word.raw === ab("gaham")), []);
    assert.ok(found.some((u) => u.word.raw === ab("thomam")));
  });

  it("notices a word of an item that a whole-list denial holds by its slot alone", () => {
    assert.deepEqual(run(ab("zalazun vazuvol voguvol val vul.")).filter((u) => u.change === "removal"), []);
  });
});

describe("word test: the lists", () => {
  const found = run(DENIED);

  it("fails on a harmless entry that covers nothing", () => {
    const idle: HarmlessWord = { slot: { roles: ["verb"], set: "overlay.want" }, change: "both", why: "idle", quotes };
    assert.deepEqual(wordTestProblems(found, [{ ...anyWord, why: "all", quotes }, idle], [], tables), [`harmless entry covers nothing: ${JSON.stringify(idle.slot)} (idle)`]);
  });

  it("fails on a known mark whose line came right, and asks the known marks before the harmless list", () => {
    const known: KnownWord = { ...anyWord, statement: DENIED };
    assert.deepEqual(wordTestProblems([], [], [known], tables), [`known line came right, take its mark off: ${DENIED}`]);
    assert.deepEqual(wordTestProblems(found, [{ ...anyWord, why: "all", quotes }], [known], tables), ["harmless entry covers nothing: {} (all)"]);
  });

  it("fails on a quote the page no longer holds, and on a part of a sentence", () => {
    const page = "# Page\n\n## Kinds\n<a id=\"kinds\"></a>\n\nA name *keeps* its ending. The rest follows.\n";
    const problems = (quote: string) => quoteProblems([{ quotes: [{ anchor: "page.md#kinds", quote }] }], (name) => (name === "page.md" ? page : undefined));
    assert.deepEqual(problems("A name keeps its ending."), []);
    assert.deepEqual(problems("A name keeps its ending. The rest follows."), []);
    assert.deepEqual(problems("A name loses its ending."), ['page.md#kinds: the section no longer holds "A name loses its ending."']);
    assert.deepEqual(problems("keeps its ending."), ['page.md#kinds: "keeps its ending." is no whole sentence, table row or list item of the section: quote "A name *keeps* its ending."']);
  });

  it("reads a hook's job in an entry's slot", () => {
    const hook = run(ab("zazozon varuyol xam al zalazun vehohel.")).filter((u) => u.word.family.kind === "hook");
    const covered = (job: HookJob) => wordTestProblems(hook, [], [{ slot: { kind: "hook", job: [job] }, change: "both", statement: DENIED }], tables);
    assert.deepEqual(covered("discourse"), []);
    assert.equal(covered("extraNoun").length, hook.length + 1);
  });

  it("names only slots the parser can read", () => {
    for (const { slot, to } of [...HARMLESS_WORDS, ...KNOWN_WORDS]) for (const one of to ? [slot, to] : [slot]) checkSlot("word test", one);
  });

  it("holds every quote of the harmless list to its page", () => {
    assert.deepEqual(quoteProblems(HARMLESS_WORDS, (page) => readFileSync(grammarFile(page), "utf8")), []);
  });
});
