/** Tests for the bulk move of a page's agent summaries (src/grammar/own-summaries.ts, write-own-text.ts) and its coverage pairs. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageSections } from "../lint/learning-order.js";
import { ownTextChanges, pairSentences, planOwnText, sentencesByHeading } from "./own-summaries.js";
import { placeBlocks } from "./render.js";
import { ownedSentences, renderedSummaries, summaryTextProblems } from "./summary-text.js";
import type { GrammarFile } from "./types.js";
import { writeOwnText } from "./write-own-text.js";

const PAGE = [
  "# Fixture",
  "",
  "## Ends {#ends}",
  "<!-- Agent summary: A period ends a sentence. Both `-l`{data-form=e.l} and `-m` close a word. Noun `zohel` = a door. Read the table. -->",
  "",
  "Every sentence ends in a period. The word closes on `-l`.",
  "",
  "## Other {#other}",
  "<!-- Agent summary: Only here. -->",
  "",
  "Nothing.",
].join("\n");

const SOURCE = `export const grammar = {
  file: "src/grammar/a.ts",
  constructions: [
    {
      id: "end",
      shape: "word",
      cite: [
        { anchor: "fixture.md#ends", quote: "A period ends a sentence." },
        { anchor: "elsewhere.md#x", quote: "Elsewhere." },
        // The prose states it.
        { anchor: "fixture.md#ends", quote: "Every sentence ends in a period." },
      ],
      status: "allowed",
      accept: [],
      reject: [],
    },
    { id: "close", shape: "word", cite: [{ anchor: "fixture.md#ends", quote: "Both \`-l\` and" }], accept: [], reject: [] },
    { id: "close", shape: "word", cite: [{ anchor: "fixture.md#ends", quote: "The word closes on \`-l\`." }, { anchor: "fixture.md#ends", quote: "Both \`-l\` and \`-m\` close a word." }], accept: [], reject: [] },
    { id: "last", shape: "word", cite: [{ anchor: "fixture.md#ends", quote: "\`-m\` close a word." }, { anchor: "fixture.md#other", quote: "Only here." }], accept: [], reject: [] },
  ],
  summaries: {
    judged: ["fixture.md", "elsewhere.md"],
    noise: [
      { anchor: "fixture.md#ends", quote: "Noun \`zohel\` = a door. Read the table.", why: "a gloss" },
      { anchor: "elsewhere.md#x", quote: "Kept.", why: "another page" },
    ],
    pending: [
      { anchor: "fixture.md#ends", quote: "a sentence", why: "a row owns it" },
    ],
  },
} satisfies GrammarFile;
`;

const load = (source: string): GrammarFile => new Function(`return ${source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1)};`)() as GrammarFile;
const sections = { ...pageSections("fixture.md", PAGE), markdown: PAGE };
const planOf = (file: GrammarFile) => planOwnText("fixture.md", sections, [file], file.file);

describe("planOwnText", () => {
  const plan = planOf(load(SOURCE));

  it("gives each sentence to the first row that quotes the whole of it, else to the entry that quotes it, tags kept", () => {
    assert.deepEqual(
      plan.sections.map((s) => s.sentences.map((x) => [x.owner, x.at, x.name, x.says])),
      [
        [
          ["end", "constructions[0]", undefined, "A period ends a sentence."],
          ["close", "constructions[2]", undefined, "Both `-l`{data-form=e.l} and `-m` close a word."],
          ["noise", undefined, "noun-door", "Noun `zohel` = a door."],
          ["noise", undefined, "read-table", "Read the table."],
        ],
        [["last", "constructions[3]", undefined, "Only here."]],
      ],
    );
    // The other row of the owner's own name is not told apart by a `saidBy`, so only `last` names the sentence.
    assert.deepEqual(plan.sections[0]!.sentences[1]!.sharedBy, [{ file: "src/grammar/a.ts", at: "constructions[3]" }]);
    assert.deepEqual(plan.unowned, []);
    assert.deepEqual(plan.droppedEntries.map((e) => e.why), ["a row owns it"]);
    assert.deepEqual(plan.sections[0]!.sentences.map((s) => s.pending), ["a row owns it", undefined, undefined, undefined]);
  });

  it("drops a summary quote where the row quotes the section's prose too, and lists the rest to rehome", () => {
    assert.deepEqual(plan.cites, [
      { file: "src/grammar/a.ts", at: "constructions[0]", drop: [0], first: 2 },
      { file: "src/grammar/a.ts", at: "constructions[2]", drop: [1] },
    ]);
    assert.deepEqual(plan.rehome.map((r) => [r.owner, r.quote]), [["close", "Both `-l` and"], ["last", "`-m` close a word."], ["last", "Only here."]]);
  });

  it("names a sentence no row and no entry quotes", () => {
    const file = load(SOURCE);
    assert.deepEqual(planOf({ ...file, summaries: { judged: ["fixture.md"], noise: [], pending: [] } }).unowned.map((u) => u.text), ["Noun `zohel` = a door.", "Read the table."]);
  });

  it("gives a sentence to the family or the folded group that covers the other rows that quote it", () => {
    const cite = [{ anchor: "fixture.md#other", quote: "Only here." }];
    const row = { shape: "word", accept: [], reject: [] };
    const file = (over: object) => ({ file: "f.ts", ...over }) as unknown as GrammarFile;
    const owner = (f: GrammarFile) => planOf(f).sections[1]!.sentences.map((s) => [s.owner, s.sharedBy.map((b) => b.at)]);
    const reads = { class: "frame:hinge", family: "hinge" };
    assert.deepEqual(owner(file({ constructions: [{ id: "a", ...row, reads, cite }, { id: "b", ...row, reads, cite }], families: [{ family: "hinge", anchor: "fixture.md#other", orderCite: cite[0] }] })), [["family hinge", ["constructions[0]", "constructions[1]"]]]);
    assert.deepEqual(owner(file({ constructions: [{ id: "g", ...row, memberId: "g.{member}", members: { one: { cite } }, cite }] })), [["g", ["constructions[0].one"]]]);
  });
});

describe("writeOwnText", () => {
  const file = load(SOURCE);
  const written = writeOwnText(file, SOURCE, ownTextChanges([planOf(file)]).get(file.file)!);
  const after = load(written);

  it("writes the owned text, the order lists and the page's move, and the page renders unchanged from them", () => {
    assert.deepEqual(summaryTextProblems([after]), []);
    assert.deepEqual(after.summaries?.judged, ["elsewhere.md"]);
    assert.deepEqual(after.summaries?.rendered, ["fixture.md"]);
    assert.deepEqual(after.summaries?.order?.map((o) => o.order), [["end", "close", "noise#noun-door", "noise#read-table"], ["last"]]);
    assert.deepEqual(after.summaries?.pending, []);
    assert.deepEqual(after.summaries?.noise.at(-1), { anchor: "elsewhere.md#x", quote: "Kept.", why: "another page" });
    assert.deepEqual(ownedSentences([after]).filter((s) => s.kind === "noise").map((s) => s.why), ["a gloss", "a gloss"]);
    assert.equal(placeBlocks(PAGE, [], renderedSummaries("fixture.md", [after])).markdown, PAGE);
  });

  it("keeps a row where it sits when its first cite goes, and touches no other text", () => {
    assert.ok(
      written.includes(`      cite: [
        { anchor: "fixture.md#ends", quote: "Every sentence ends in a period." },
        { anchor: "elsewhere.md#x", quote: "Elsewhere." },
      ],
      agentText: [
        { anchor: "fixture.md#ends", says: "A period ends a sentence.", pending: "a row owns it" },
      ],
      status: "allowed",`),
      written,
    );
    assert.ok(written.includes(`cite: [{ anchor: "fixture.md#ends", quote: "The word closes on \`-l\`." }], agentText: [{ anchor: "fixture.md#ends", says: `), written);
    assert.ok(written.includes(`agentText: [{ anchor: "fixture.md#ends", saidBy: "close" }, { anchor: "fixture.md#other", says: "Only here." }], accept`), written);
  });

  it("joins the drops of one row over two pages, and appends to the lists a file already has", () => {
    const plan = planOf(file);
    const drop = (indexes: number[]) => ({ ...plan, page: "next.md", sections: [], droppedEntries: [], cites: [{ file: file.file, at: "constructions[0]", drop: indexes }] });
    assert.deepEqual(ownTextChanges([plan, drop([1])]).get(file.file)!.cites[0], { file: file.file, at: "constructions[0]", drop: [0, 1], first: 2 });
    const twice = load(writeOwnText(after, written, ownTextChanges([{ ...drop([]), cites: [] }]).get(file.file)!));
    assert.deepEqual(twice.summaries?.rendered, ["fixture.md", "next.md"]);
  });

  it("throws where the source has no literal for an owner", () => {
    const change = { ...ownTextChanges([planOf(file)]).get(file.file)!, texts: new Map([["constructions[9]", []]]) };
    assert.throws(() => writeOwnText(file, SOURCE, change), /no literal in the source for constructions\[9\]/);
  });
});

describe("pairSentences", () => {
  it("pairs equal sentences apart from whitespace, then the likeliest that share half their words, and leaves the rest alone", () => {
    assert.deepEqual(pairSentences(["One  two.", "The hinge comes after the verb.", "Gone for good."], ["The hinge comes right after its verb.", "One two.", "Brand new text."]), [
      { kind: "same", base: "One  two.", now: "One two." },
      { kind: "reworded", base: "The hinge comes after the verb.", now: "The hinge comes right after its verb." },
      { kind: "lost", base: "Gone for good." },
      { kind: "new", now: "Brand new text." },
    ]);
  });

  it("reads a page's sentences by heading, tags kept", () => {
    assert.deepEqual(sentencesByHeading(PAGE).get("ends")?.[1], "Both `-l`{data-form=e.l} and `-m` close a word.");
    assert.deepEqual([...sentencesByHeading(PAGE).keys()], ["ends", "other"]);
  });
});
