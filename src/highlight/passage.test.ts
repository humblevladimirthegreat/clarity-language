import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { fragmentContext } from "../lint/template-trace.js";
import { createClassifyTables } from "../parse/classify.js";
import { clipAnnotations, highlight, markupText, passageMarks, textMarks, tokenMarks, type Annotation, type MarkElement } from "./index.js";
import { ab } from "../ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

const ids = (): (() => string) => {
  let n = 0;
  return () => `p${++n}`;
};

/** Each element as its classes, the text it covers in quotes, and its data. */
function show(text: string, marks: MarkElement[]): string[] {
  return marks.map((m) => `${m.className} "${text.slice(m.range.start, m.range.end)}" ${JSON.stringify(m.data ?? {})}`);
}

/** The text of HTML with its tags taken out and its entities read back. */
function textContent(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&#123;/g, "{")
    .replace(/&#125;/g, "}")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

describe("structure highlighting markup", () => {
  it("keeps the text as it is, nests marks, and splits a mark that crosses another", () => {
    const text = ab("d<a{b}> zazozon zalazun zal");
    const marks: MarkElement[] = [
      { range: { start: 8, end: 27 }, className: "ab-fence", data: { series: "a" } },
      { range: { start: 16, end: 27 }, className: "inner" },
      { range: { start: 0, end: 15 }, className: "cross" },
    ];
    const html = markupText(text, marks);
    assert.equal(textContent(html), text);
    assert.equal(
      html,
      ab('<span class="cross">d&lt;a&#123;b&#125;&gt; <span class="ab-fence" data-series="a">zazozon</span></span>', "zazozon") +
        ab('<span class="ab-fence" data-series="a"> <span class="inner">zalazun zal</span></span>'),
    );
    assert.throws(() => markupText(ab("zal"), [{ range: { start: 0, end: 4 }, className: "x" }]), /not inside/);
  });
});

describe("a passage of several spans", () => {
  it("reads the spans as one text, so a pronoun in one span points to its antecedent in another", () => {
    const spans = [ab("zazozon zalazun zal vowurol."), ab("zwuzer vehohel.")];
    const marks = passageMarks(spans, (text) => highlight(text, tables), ids());
    assert.deepEqual(
      marks.map((m, i) => show(spans[i]!, m)),
      [
        [ab('ab-fence "zazozon zalazun zal" {"list":"role","series":"a","line":"closed","depth":"0"}', "zazozon zalazun zal"), ab('ab-antecedent "zazozon zalazun zal" {"ab-id":"p1"}', "zazozon zalazun zal")],
        [ab('ab-pronoun "zwuzer" {"sort":"plain","to":"p1"}', "zwuzer")],
      ],
    );
  });

  it("reads each span alone when the whole reads to nothing", () => {
    const fence: Annotation = { mark: "fence", list: "role", words: [0, 1], range: { start: 0, end: 3 }, join: 1, series: "o", open: true, depth: 0 };
    const read = (text: string): Annotation[] => (text === "abc" ? [fence] : []);
    assert.deepEqual(
      passageMarks(["abc", "de"], read, ids()).map((m) => m.map((e) => e.className)),
      [["ab-fence"], []],
    );
  });

  it("reads a text's sentences alone when the whole reads to nothing, so one that does not parse loses only its own marks", () => {
    const text = ab("zazozon zalazun zal vowurol. zal zal. zwuzer vehohel.");
    const ends = [...text.matchAll(/\./g)].map((m) => m.index + 1);
    const whole = highlight(text, tables);
    assert.deepEqual(whole, []);
    const marks = textMarks(text, whole, ends, (sentence) => highlight(sentence, tables), ids());
    assert.deepEqual(show(text, marks), [
      ab('ab-fence "zazozon zalazun zal" {"list":"role","series":"a","line":"closed","depth":"0"}', "zazozon zalazun zal"),
    ]);
    const parsed = ab("zazozon zalazun zal vowurol. zwuzer vehohel.");
    assert.deepEqual(
      textMarks(parsed, highlight(parsed, tables), [], () => assert.fail("the whole read"), ids()).map((m) => m.className),
      ["ab-fence", "ab-antecedent", "ab-pronoun"],
    );
  });

  it("gives each token its share of a text's marks, and a topic's sentence rule to its first token only", () => {
    const marks: MarkElement[] = [
      { range: { start: 0, end: 11 }, className: "ab-fence" },
      { range: { start: 0, end: 16 }, className: "ab-topic-line" },
    ];
    const tokens = [{ start: 0, end: 3 }, { start: 4, end: 11 }, { start: 12, end: 15 }, { start: 15, end: 16 }];
    assert.deepEqual(
      tokenMarks(marks, tokens).map((own) => own.map((m) => `${m.className} ${m.range.start}-${m.range.end}`)),
      [["ab-fence 0-3", "ab-topic-line 0-3"], ["ab-fence 0-7"], [], []],
    );
  });

  it("draws a fragment's own marks and never its context", () => {
    const context = fragmentContext(ab("zalazun zal"), tables);
    assert.ok(context);
    const own = { start: context.start, end: context.start + ab("zalazun zal").length };
    assert.equal(context.text.slice(own.start, own.end), ab("zalazun zal"));
    const topic: Annotation = { mark: "topic", words: [0, 0], range: { start: 0, end: 3 }, opening: "introduce", sentences: [] };
    const pronoun = (to: number): Annotation => ({ mark: "pronoun", words: [3, 3], range: { start: 12, end: 15 }, sort: "plain", to: [{ words: [0, 0], range: { start: to, end: to + 2 } }] });
    const fence: Annotation = { mark: "fence", list: "role", words: [1, 2], range: { start: 4, end: 11 }, join: 2, series: "a", open: false, depth: 0 };
    assert.deepEqual(
      clipAnnotations([topic, fence, pronoun(0), pronoun(5)], { start: 4, end: 16 }).map((a) => [a.mark, a.range]),
      [
        ["fence", { start: 0, end: 7 }],
        ["pronoun", { start: 8, end: 11 }],
      ],
    );
  });
});
