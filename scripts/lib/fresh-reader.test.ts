import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { sectionRules } from "../../src/lint/section-rules.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import type { CompleteResult } from "./models/provider.ts";
import {
  askSection,
  buildPrompt,
  changedRefs,
  parseReply,
  parseRef,
  readingContext,
  recordedCaller,
  refusal,
  reportLines,
  scorePrediction,
  sectionText,
  type CallRecord,
  type Caller,
} from "./fresh-reader.ts";
import { ab } from "../../src/ageben-marks.js";

const tables = loadDefaultTables();

/** A recorded reply, as a provider returns one with a schema. */
const reply = (predictions: object[], cost = 0.01): CompleteResult => ({ text: "", structured: { predictions }, model: "model-a", cost, tokens: { input: 1, cacheRead: 0, cacheWrite: 0, output: 1 } });

/** A caller that answers from recorded replies in order, and keeps each prompt it was given; one call too many throws. */
function replay(replies: CompleteResult[]): Caller & { prompts: string[] } {
  const prompts: string[] = [];
  const call: Caller = async (_system, prompt) => {
    prompts.push(prompt);
    const next = replies.shift();
    if (!next) throw new Error("no recorded reply left");
    return next;
  };
  return Object.assign(call, { prompts });
}

const ACCEPT = { sentence: ab("zodozel welazem gonumul vowurol."), verdict: "accept", rests_on: "put a word marked with `/w/` immediately before the adjective", english: "A very angry dog walks." };
const REJECT = { sentence: ab("zodozel gonumul welazem vowurol."), verdict: "reject", rests_on: "Keep the `/w/` word in front." };
const WRONG = { sentence: ab("zodozel vowurol."), verdict: "reject", rests_on: "a verb takes no `/w/` word" };
const UNKNOWN = { sentence: ab("zobabal vowurol."), verdict: "accept", rests_on: "the dog walks", english: "Something walks." };

describe("fresh-reader", () => {
  it("refuses inside a run and under verify, and runs anywhere else", () => {
    assert.match(refusal({ RUN_QUEUE_CHILD: "1" }) ?? "", /inside a run/);
    assert.match(refusal({ PHASE_OWNER_CONTEXT: "200000" }) ?? "", /inside a run/);
    assert.match(refusal({ VERIFY_JOB: "1" }) ?? "", /npm run verify/);
    assert.equal(refusal({}), undefined);
  });

  it("is called by no other npm script, so neither the build nor npm test runs it", () => {
    const scripts = (JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as { scripts: Record<string, string> }).scripts;
    const callers = Object.entries(scripts).filter(([name, command]) => name !== "fresh-reader" && /fresh-reader/.test(command));
    assert.deepEqual(callers, []);
  });

  it("finds a section by PAGE#ID, a file name or a path, and names a bad one", () => {
    assert.deepEqual(parseRef("clause.md#adjective-detail-w"), { page: "docs/grammar/beginner/clause.md", id: "adjective-detail-w" });
    assert.deepEqual(parseRef("docs/grammar/beginner/clause.md#x"), { page: "docs/grammar/beginner/clause.md", id: "x" });
    assert.throws(() => parseRef("clause.md"), /wants PAGE#ID/);
    assert.throws(() => parseRef("no-such-page.md#x"), /no page/);
    assert.deepEqual(changedRefs([{ page: "p.md", id: "(lead)" }, { page: "p.md", id: "a" }]), [{ page: "p.md", id: "a" }]);
  });

  it("shows the section without its summary, row block, anchors or heading id", () => {
    const md = [
      "# Page",
      "## First {#first}",
      "<!-- Agent summary: the first rule. -->",
      "Prose one.",
      "### Second {#second}",
      "<!-- Agent summary: the second rule. -->",
      '<a id="second-alias"></a>',
      ab("Prose two, with `zodozel vowurol.`"),
      "<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)",
      "form x",
      "-->",
      "| a | b |",
      "## Third {#third}",
    ].join("\n");
    const second = sectionText(md, { page: "p.md", id: "second" });
    assert.equal(second.line, 4);
    assert.equal(second.text, ab("### Second\n\nProse two, with `zodozel vowurol.`\n\n| a | b |"));
    assert.equal(sectionText(md, { page: "p.md", id: "second-alias" }).line, 4);
    assert.throws(() => sectionText(md, { page: "p.md", id: "none" }), /p\.md#none: no H2 or H3 section/);
  });

  it("gives the summaries up to the section, never its own summary or row block", () => {
    const ref = parseRef("clause.md#adjective-detail-w");
    const markdown = readFileSync(join(REPO_ROOT, ref.page), "utf8");
    const rules = sectionRules(markdown);
    const own = rules.find((r) => r.ids.includes(ref.id));
    const earlier = rules.find((r) => r.heading.line < own!.heading.line);
    const section = sectionText(markdown, ref);
    const context = readingContext(ref, markdown, section.line);
    assert.ok(context.includes(earlier!.summary), "an earlier section's summary is shown");
    assert.ok(!context.includes(own!.summary), "the section's own summary is not");
    for (const line of own!.blockLines) assert.ok(!context.includes(line) || rules.some((r) => r !== own && r.blockLines.includes(line)), `own row line ${line}`);
    const prompt = buildPrompt(context, section.text, { count: 2, avoid: [ab("zobabal")] });
    assert.ok(!prompt.includes(own!.summary) && !prompt.includes("grammar-rows"));
    assert.match(prompt, /write 2 Ageben sentence\(s\)/);
    assert.match(prompt, ab(/no word `zobabal`/));
    assert.throws(() => readingContext({ page: "docs/grammar/say-tense.md", id: "x" }, "", 0), /off the reading path/);
  });

  it("parses a reply as predictions, and names the section when it is malformed", () => {
    assert.deepEqual(parseReply("p.md#a", reply([ACCEPT, REJECT])), [
      { sentence: ACCEPT.sentence, verdict: "accept", restsOn: ACCEPT.rests_on, english: ACCEPT.english },
      { sentence: REJECT.sentence, verdict: "reject", restsOn: REJECT.rests_on },
    ]);
    assert.equal(parseReply("p.md#a", { text: `Here: ${JSON.stringify({ predictions: [REJECT] })}`, structured: undefined }).length, 1);
    const malformed: [object | undefined, string, RegExp][] = [
      [undefined, "no json here", /p\.md#a: malformed reply: no JSON object/],
      [{ items: [] }, "", /no `predictions` array/],
      [{ predictions: [{ ...REJECT, verdict: "maybe" }] }, "", /prediction 1: verdict is "maybe"/],
      [{ predictions: [{ ...ACCEPT, english: "" }] }, "", /accept with no expected English/],
      [{ predictions: [{ ...REJECT, rests_on: " " }] }, "", /names no section sentence/],
    ];
    for (const [structured, text, error] of malformed) assert.throws(() => parseReply("p.md#a", { text, structured }), error);
  });

  it("scores each prediction by the parser, and sets a lexicon miss apart", () => {
    const [accept, reject, wrong, unknown] = parseReply("p.md#a", reply([ACCEPT, REJECT, WRONG, UNKNOWN])).map((p) => scorePrediction(p, tables));
    assert.deepEqual([accept!.outcome, accept!.reading], ["match", "[z-dog | [w-very | g-angry]] | v-walk"]);
    assert.deepEqual([reject!.outcome, reject!.accepted], ["match", false]);
    assert.match(reject!.error ?? "", /adjective-detail-w/);
    assert.deepEqual([wrong!.outcome, wrong!.accepted, wrong!.reading], ["mismatch", true, "z-dog | v-walk"]);
    assert.deepEqual([unknown!.outcome, unknown!.unknown], ["lexicon", [ab("zobabal")]]);
  });

  it("asks again for a prediction dropped for a lexicon word, up to the limit, and reports it", async () => {
    const call = replay([reply([ACCEPT, UNKNOWN, REJECT, WRONG]), reply([{ ...ACCEPT, english: "The very angry dog walks." }])]);
    const result = await askSection("clause.md#adjective-detail-w", "summaries", "section", call, tables, { count: 2, retries: 2 });
    assert.equal(result.rounds, 2);
    assert.match(call.prompts[1]!, ab(/write 1 Ageben sentence\(s\)[\s\S]*no word `zobabal`/));
    assert.deepEqual(result.scored.map((s) => s.outcome), ["match", "match", "mismatch", "match"]);
    assert.equal(result.dropped.length, 1);

    const capped = await askSection("p.md#a", "s", "t", replay([reply([UNKNOWN])]), tables, { count: 1, retries: 0 });
    assert.deepEqual([capped.rounds, capped.scored.length, capped.dropped.length], [1, 0, 1]);

    const report = reportLines([result], [{ cost: 0.02, cached: false }, { cost: 0.01, cached: true }], "model-a").join("\n");
    assert.match(report, ab(/- `zodozel vowurol\.`: predicted reject, the parser accepts it, reading `z-dog \| v-walk`\n {2}- rests on: a verb takes no `\/w\/` word/));
    assert.match(report, ab(/`zodozel welazem gonumul vowurol\.`: expected "A very angry dog walks\."; reads `\[z-dog/, "zodozel welazem gonumul vowurol"));
    assert.match(report, ab(/`zobabal vowurol\.`: not in the lexicon: zobabal/, "zobabal"));
    assert.match(report, /2 call\(s\), 1 answered from recorded replies\. Cost \$0\.03, of which \$0\.02 this run\./);
  });

  it("records each reply and answers a rerun of the same prompt from the recording, with no call", async () => {
    const dir = mkdtempSync(join(tmpdir(), "fresh-reader-"));
    try {
      const file = join(dir, "replies.jsonl");
      const first: CallRecord[] = [];
      const live = recordedCaller(replay([reply([REJECT], 0.05)]), "model-a", file, first);
      await live("system", "prompt", {});
      const again: CallRecord[] = [];
      const recorded = recordedCaller(replay([]), "model-a", file, again);
      assert.deepEqual(parseReply("p.md#a", await recorded("system", "prompt", {})).map((p) => p.sentence), [REJECT.sentence]);
      assert.deepEqual([first, again], [[{ cost: 0.05, cached: false }], [{ cost: 0.05, cached: true }]]);
      await assert.rejects(recordedCaller(replay([]), "model-b", file, [])("system", "prompt", {}), /no recorded reply left/);
      await assert.rejects(recordedCaller(replay([]), "model-a", file, [], true)("system", "prompt", {}), /no recorded reply left/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
