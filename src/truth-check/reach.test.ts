// The reach table (docs/meta/truth-check.md#truth-pairs): each line quotes whole sentences of its page, and each kind of word is told
// from the words of a rule.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GRAMMAR_SOURCES } from "../grammar/index.js";
import { quoteProblem } from "../lint/claim-sentences.js";
import { grammarFile } from "../repo-paths.js";
import { rowsInTextOrder } from "./pairs.js";
import { LINES, REACH_CITES, wordOf, type WordKind } from "./reach.js";
import { truthRules } from "./rules.js";
import { ab } from "../ageben-marks.js";

test("each line of the table quotes whole sentences of its page", () => {
  assert.deepEqual(REACH_CITES.flatMap((cite) => quoteProblem(cite, (page) => readFileSync(grammarFile(page), "utf8")) ?? []), []);
  assert.ok(Object.values(LINES).every(({ cites }) => cites.length));
});

test("a rule's words give its kind of word", () => {
  const rules = truthRules(GRAMMAR_SOURCES);
  const inTextOrder = rowsInTextOrder(GRAMMAR_SOURCES);
  const kind = (says: string, words: string, sort: "person" | "act") => wordOf(rules.find(({ rule }) => rule.says === says)!, words, sort, inTextOrder).kind;
  const acts: Record<string, WordKind> = { [ab("thebam")]: "stance", [ab("thelom")]: "stance", [ab("thul")]: "stance", [ab("uom thagom")]: "remark", [ab("hal")]: "clauseAdverb", [ab("wrawul har")]: "clauseAdverb", [ab("hual thawethom")]: "clauseAdverb", [ab("han")]: "adverb", [ab("hruwul")]: "adverb", [ab("hrawul")]: "adverb", [ab("hramol")]: "times", [ab("val")]: "list", [ab("vul")]: "denial" };
  assert.deepEqual(Object.fromEntries(Object.keys(acts).map((word) => [word, kind(`{A} {P} ${word}.`, `{P} ${word}`, "act")])), acts);
  const people: Record<string, WordKind> = { [ab("zual")]: "every", [ab("{A} zual")]: "every", [ab("zul {K}")]: "every", "{K:z}": "every", [ab("zual ul {A}")]: "every", [ab("zal")]: "list", [ab("{A} zuel")]: "list", [ab("{A} zul")]: "denial", [ab("{A} el {B}")]: "instead", [ab("{A} abam {B}")]: "sameRole", [ab("{A} gan")]: "onNoun", [ab("zayam")]: "onNoun" };
  assert.deepEqual(Object.fromEntries(Object.keys(people).map((words) => [words, kind(`${words} {P}.`, words, "person")])), people);
});
