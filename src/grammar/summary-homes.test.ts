/** Tests for src/grammar/summary-homes.ts and the summary lines rendered from a data home: each home's words, its place in an order list, and a home that waits for the review. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "./jobs.generated.js";
import { registryOf } from "./registry.js";
import { adviceText, nearText } from "./summary-homes.js";
import { ownedSentences, renderedSummaries, summaryTextProblems } from "./summary-text.js";
import { templateProblem, templateSay } from "./summary-templates.js";
import type { ConstructionRow, GrammarFile } from "./types.js";
import type { SummaryTexts, UnbackedText } from "./claim-types.js";
import { ab } from "../ageben-marks.js";

const FILE = "src/grammar/a.ts";
const AT = "fixture.md#ends";
const STAGE = new Set(["fixture.md"]);

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "end", shape: "word", status: "allowed", cite: { anchor: AT, quote: "q" }, accept: [], reject: [], ...over });
const ADVICE = ab("Write `-l`.", "-l");
const HOMES: ConstructionRow[] = [
  row({ summary: "an end", reader: { prompt: "`END` closes.", says: [{ anchor: AT, says: "It closes the claim." }] } }),
  row({ id: "pick", choose: [{ anchor: AT, picks: [{ form: ab("`-l`", "-l"), when: "it is settled" }, { form: "`-m`", when: "it may change" }], unsure: "`-m`" }] }),
  row({ id: "bad", status: "closed", rejection: "bad" as never, advice: ADVICE }),
];
const files = (summaries: SummaryTexts): GrammarFile[] => [{ file: FILE, constructions: HOMES, summaries }];
const owned = (home: string): UnbackedText => ({ anchor: AT, says: "By hand.", kind: "noise", about: "reading", why: "a reading", home });
const say = templateSay([], {});
const problems = (summaries: SummaryTexts) => summaryTextProblems(files(summaries), templateProblem, STAGE).map((p) => p.message);

describe("the words of a home", () => {
  it("name each form after what picks it, then what to do when unsure", () => {
    assert.equal(adviceText(HOMES[1]!.choose![0]!), ab("It is settled → `-l`; it may change → `-m`; unsure → `-m`.", "-l", "-m"));
    assert.equal(adviceText({ anchor: AT, picks: [{ form: ab("`hual`"), when: "*always*" }] }), ab("*Always* → `hual`."));
  });

  it("give a rejection row's advice as a near miss, and throw on a row with none", () => {
    assert.equal(nearText("bad", files({ texts: [], order: [] })), `Near miss: ${ADVICE}`);
    assert.throws(() => nearText("end", files({ texts: [], order: [] })), /no one rejection row with an `advice`/);
  });
});

describe("a section rendered from homes", () => {
  it("takes each by its name in the order list", () => {
    const order = ["reader end", "near bad", "choose pick"];
    assert.deepEqual(problems({ texts: [], order: [{ anchor: AT, order }] }), []);
    assert.equal(
      renderedSummaries("fixture.md", files({ texts: [], order: [{ anchor: AT, order }] }), say, STAGE)!.get("ends"),
      ab(`<!-- Agent summary: It closes the claim. Near miss: ${ADVICE} It is settled → \`${onEnding("-", ENDING.concrete)}\`; it may change → \`-m\`; unsure → \`-m\`. -->`, "-m"),
    );
  });

  it("lets a home wait while the owned sentence it is to replace still renders", () => {
    const summaries = (home: string): SummaryTexts => ({ texts: [owned(home)], order: [{ anchor: AT, order: ["noise", "choose pick"] }] });
    assert.deepEqual(problems(summaries("reader end")), []);
    assert.match(renderedSummaries("fixture.md", files(summaries("reader end")), say, STAGE)!.get("ends")!, /By hand\. It is settled/);
    assert.deepEqual(problems(summaries("near end")), [
      "noise names the home near end: end is no one rejection row with an `advice`",
      "leaves out reader end, which owns a sentence there",
    ]);
  });

  it("fails an order list that names a home no row has", () => {
    const got = problems({ texts: [], order: [{ anchor: AT, order: ["reader end", "choose pick", "near end"] }] });
    assert.deepEqual(got, ["names near end: end is no one rejection row with an `advice`"]);
  });
});

describe("a reader note", () => {
  it("gives the translation prompt its prompt alone", () => {
    assert.equal(registryOf(files({ texts: [], order: [] })).constructions.get("end")?.reader, "`END` closes.");
    assert.deepEqual(ownedSentences(files({ texts: [], order: [] })).map((s) => s.owner), ["reader end", "choose pick"]);
  });
});
