/** Tests for src/grammar/summary-homes.ts and the summary lines rendered from a data home: each home's words, its place in an order list, and a home that waits for the review. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { registryOf } from "./registry.js";
import { adviceText, cueText, memberCue, nearText } from "./summary-homes.js";
import { ownedSentences, renderedSummaries, summaryTextProblems } from "./summary-text.js";
import type { ConstructionRow, FormTable, GrammarFile, SummaryTexts, UnbackedText } from "./types.js";

const FILE = "src/grammar/a.ts";
const AT = "fixture.md#ends";
const STAGE = new Set(["fixture.md"]);

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "end", shape: "word", status: "allowed", cite: { anchor: AT, quote: "q" }, accept: [], reject: [], ...over });
const HOMES: ConstructionRow[] = [
  row({ summary: "an end", reader: { prompt: "`END` closes.", says: [{ anchor: AT, says: "It closes the claim." }] } }),
  row({ id: "pick", choose: [{ anchor: AT, picks: [{ form: "`-l`", when: "it is settled" }, { form: "`-m`", when: "it may change" }], unsure: "`-m`" }] }),
  row({ id: "bad", status: "closed", rejection: "bad" as never, advice: "Write `-l`." }),
];
const files = (summaries: SummaryTexts): GrammarFile[] => [{ file: FILE, constructions: HOMES, summaries }];
const owned = (home: string): UnbackedText => ({ anchor: AT, says: "By hand.", kind: "noise", about: "reading", why: "a reading", home });
const problems = (summaries: SummaryTexts) => summaryTextProblems(files(summaries), STAGE).map((p) => p.message);

describe("the words of a home", () => {
  it("name each form after what picks it, then what to do when unsure", () => {
    assert.equal(adviceText(HOMES[1]!.choose![0]!), "It is settled → `-l`; it may change → `-m`; unsure → `-m`.");
    assert.equal(adviceText({ anchor: AT, picks: [{ form: "`hual`", when: "*always*" }] }), "*Always* → `hual`.");
  });

  it("give a table member's cue, and throw on a member with none", () => {
    const tables: FormTable[] = [{ name: "form.vowelSeries", members: [{ job: "open", same: "form.letter.openVowel", cue: "add" }, { job: "front", same: "form.letter.frontVowel" }] }];
    assert.deepEqual(memberCue("form.vowelSeries.open", tables, {}), { form: "a", cue: "add", inTable: true });
    assert.throws(() => memberCue("form.vowelSeries.front", tables, {}), /has no cue of its own$/);
    assert.throws(() => memberCue("closed.pronoun.speaker", tables, {}), /data-cues\.generated\.ts/);
  });

  it("give a data member's cue from its row", () => {
    assert.match(cueText("closed.pronoun.speaker"), /^Cue: `uwen` = .+\.$/);
    assert.match(cueText("overlay.pairing.respectively"), /^Cue: `wubam` = /, "every row is on /w/, so the word has its letter");
    assert.match(cueText("overlay.exchange.inExchangeFor"), /^Cue: `eham` = /, "the rows are on /h/ and /g/, so the word stands bare");
  });

  it("give a rejection row's advice as a near miss, and throw on a row with none", () => {
    assert.equal(nearText("bad", files({ texts: [], order: [] })), "Near miss: Write `-l`.");
    assert.throws(() => nearText("end", files({ texts: [], order: [] })), /no one rejection row with an `advice`/);
  });
});

describe("a section rendered from homes", () => {
  it("takes each by its name in the order list", () => {
    const order = ["reader end", "near bad", "choose pick"];
    assert.deepEqual(problems({ texts: [], order: [{ anchor: AT, order }] }), []);
    assert.equal(
      renderedSummaries("fixture.md", files({ texts: [], order: [{ anchor: AT, order }] }), STAGE)!.get("ends"),
      "<!-- Agent summary: It closes the claim. Near miss: Write `-l`. It is settled → `-l`; it may change → `-m`; unsure → `-m`. -->",
    );
  });

  it("lets a home wait while the owned sentence it is to replace still renders", () => {
    const summaries = (home: string): SummaryTexts => ({ texts: [owned(home)], order: [{ anchor: AT, order: ["noise", "choose pick"] }] });
    assert.deepEqual(problems(summaries("reader end")), []);
    assert.match(renderedSummaries("fixture.md", files(summaries("reader end")), STAGE)!.get("ends")!, /By hand\. It is settled/);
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
