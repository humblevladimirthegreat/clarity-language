/** Tests for src/lint/grammar-absolutes.ts on a fixture page and fixture rows. */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BADGE_END, BADGE_START } from "../grammar/trait-badge.ts";
import type { ConstructionRow, GrammarFile } from "../grammar/types.ts";
import { loadDefaultTables } from "../parse/default-tables.js";
import { acceptedWith, formTriggers, grammarAbsolutes, hasVerdict, judgedPages, onPage, proseVerdicts, rowCites, verdictProblems } from "./grammar-absolutes.ts";
import { splitSentences } from "./prose-sentences.ts";
import { ab } from "../ageben-marks.js";

const PAGE = [
  "---",
  "band: intermediate",
  "---",
  "",
  "# Fixture {#fixture}",
  "",
  "### Ends {#ends}",
  "<!-- Agent summary: a sentence never ends in a comma. -->",
  "A sentence always ends in a period. It never ends in `x. no` a comma.",
  "Every clause has a verb.",
  BADGE_START,
  "*Reach: the word after it · Order: takes no part · Yours, every time*",
  BADGE_END,
  "",
  ab("> `zalazun vezuvel.` is always fine."),
  "",
  "| never | in a table |",
  "",
  "```",
  "never in a fence",
  "```",
  "",
  "### Uncited {#uncited}",
  "",
  "A word is never empty.",
].join("\n");

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "r", shape: "word", status: "allowed", accept: [], reject: [], ...over });

const FILES: GrammarFile[] = [
  {
    file: "src/grammar/fixture.ts",
    constructions: [
      row({ id: "ends", accept: [ab("zalazun vezuvel.")], cite: { anchor: "fixture.md#ends", quote: "always ends in a period" } }),
      row({ id: "bare", cite: { anchor: "fixture.md#ends", quote: "It never ends in" } }),
    ],
  },
];

describe("grammar-absolutes", () => {
  const all = grammarAbsolutes("fixture.md", PAGE, rowCites(FILES));
  const found = all.filter((f) => f.cited);

  it("reads prose sentences only, in cited sections only", () => {
    assert.deepEqual(
      found.map((f) => f.sentence),
      ["A sentence always ends in a period.", "It never ends in `x. no` a comma.", "Every clause has a verb."],
    );
  });

  it("reads the sections no row cites too, marked uncited", () => {
    assert.deepEqual(all.filter((f) => !f.cited).map((f) => [f.section, f.sentence]), [["uncited", "A word is never empty."]]);
  });

  it("finds absolutes outside inline code", () => {
    assert.deepEqual(found.map((f) => f.words), [["always"], ["never"], ["every"]]);
  });

  it("reads a link's visible text, not its target", () => {
    const page = ["# Fixture {#fixture}", "", "### Links {#links}", "See [the rule](restrictors.md#always-hual) here.", "See [always the rule](restrictors.md#rule) here."].join("\n");
    const words = grammarAbsolutes("fixture.md", page, []).map((f) => [f.sentence, f.words]);
    assert.deepEqual(words, [["See [always the rule](restrictors.md#rule) here.", ["always"]]]);
  });

  it("never ends a sentence inside italics, though it does after bold", () => {
    const texts = (raw: string) => splitSentences(raw).map((s) => s.text);
    assert.deepEqual(texts(ab("`yrumowul` *A trace remains!* (micro-residue). Rank: x.")), [ab("`yrumowul` *A trace remains!* (micro-residue)."), "Rank: x."]);
    assert.deepEqual(texts("**Rule.** Next one."), ["**Rule.**", "Next one."]);
  });

  it("tells a backed sentence from one only a row with nothing to run quotes, and an unquoted one", () => {
    assert.deepEqual(found.map((f) => f.verdict), ["backed", "quotedOnly", "unquoted"]);
    assert.deepEqual(found[0]!.rows, ["ends (witness)"]);
    assert.equal(found[0]!.line, 9);
  });

  it("gives a rejection row and a closed row their backing", () => {
    const cites = rowCites([{ file: "f.ts", constructions: [row({ id: "no", rejection: "holderTwice", status: "closed", decision: "x", cite: { anchor: "fixture.md#ends" } } as Partial<ConstructionRow>)] }]);
    assert.deepEqual(cites[0]!.backing, ["rejection", "closed"]);
  });

  it("takes a noise or pending entry as a verdict, after a backing row", () => {
    const files: GrammarFile[] = [
      ...FILES,
      {
        file: "src/grammar/judge.ts",
        prose: {
          judged: ["fixture.md"],
          noise: [{ anchor: "fixture.md#ends", quote: "Every clause has a verb.", why: "a gloss, no rule" }],
          pending: [{ anchor: "fixture.md#uncited", quote: "never empty", why: "no field states it" }],
        },
      },
    ];
    const verdicts = proseVerdicts(files);
    const got = grammarAbsolutes("fixture.md", PAGE, rowCites(files), { verdicts });
    assert.deepEqual(got.map((f) => f.verdict), ["backed", "quotedOnly", "noise", "pending"]);
    assert.deepEqual(got.filter((f) => !hasVerdict(f)).map((f) => f.line), [9]);
    assert.deepEqual([...judgedPages(files)], [["fixture.md", ["src/grammar/judge.ts"]]]);
  });

  it("checks each entry's quote like a cite, and each judged page", () => {
    const files: GrammarFile[] = [
      {
        file: "src/grammar/judge.ts",
        prose: {
          judged: ["fixture.md", "gone.md"],
          noise: [
            { anchor: "fixture.md#ends", quote: "A sentence always ends in a period.", why: "x" },
            { anchor: "fixture.md#ends", quote: "always ends in a period", why: "x" },
            { anchor: "fixture.md#ends", quote: "always ends in a comma", why: "x" },
            { anchor: "fixture.md#nowhere", quote: "x", why: "x" },
            { anchor: "ends", quote: "x", why: "x" },
          ],
          pending: [],
        },
      },
    ];
    const problems = verdictProblems(files, (page) => (page === "fixture.md" ? PAGE : undefined));
    assert.deepEqual(problems.map((p) => `${p.entry}: ${p.message}`), [
      "judged gone.md: no page gone.md",
      'noise fixture.md#ends: fixture.md#ends: "always ends in a period" is no whole sentence, table row or list item of the section: quote "A sentence always ends in a period."',
      'noise fixture.md#ends: fixture.md#ends: the section no longer holds "always ends in a comma"',
      "noise fixture.md#nowhere: fixture.md#nowhere: no such anchor on fixture.md",
      "noise ends: ends: names no page; write page.md#ends",
    ]);
  });

  it("reads the form-trigger sentences: a backticked form and a word of order or requirement, outside code", () => {
    const page = [
      "# Fixture {#fixture}",
      "",
      "### Order {#order}",
      ab("`vezuvel` must come before the object. The object comes after the verb. Use `ga`, e.g. `ga vel`, instead."),
      ab("`before` alone is no trigger. By default `zalazun` leads."),
    ].join("\n");
    const cites = rowCites([{ file: "f.ts", constructions: [row({ id: "o", accept: [ab("zalazun vezuvel.")], cite: { anchor: "fixture.md#order", quote: "must come before" } })] }]);
    const got = formTriggers("fixture.md", page, cites).map((f) => [f.sentence, f.words, f.verdict]);
    assert.deepEqual(got, [
      [ab("`vezuvel` must come before the object."), ["must", "before"], "backed"],
      ["Use `ga`, e.g. `ga vel`, instead.", ["instead"], "unquoted"],
      [ab("By default `zalazun` leads."), ["default"], "unquoted"],
    ]);
  });

  it("gives a page's cites and entries in list order, as a filter by page does", () => {
    const cites = rowCites([
      { file: "f.ts", constructions: [row({ id: "a", cite: { anchor: "one.md#x", quote: "q" } }), row({ id: "b", cite: { anchor: "two.md#y", quote: "q" } }), row({ id: "c", cite: { anchor: "one.md#z", quote: "q" } })] },
    ]);
    const verdicts = (["two.md#y", "one.md#x", "two.md#z"] as const).map((anchor, i) => ({ anchor, quote: `q${i}`, why: "w", file: "f.ts", kind: "noise" as const }));
    for (const page of ["one.md", "two.md", "three.md"]) {
      const got = onPage(page, cites, { verdicts });
      assert.deepEqual(got.cites, cites.filter((c) => c.anchor.startsWith(`${page}#`)));
      assert.deepEqual(got.entries, verdicts.filter((v) => v.anchor.startsWith(`${page}#`)));
    }
    assert.deepEqual(onPage("one.md", cites, {}).cites.map((c) => c.row), ["a", "c"]);
  });

  it("does not count a form that parses only as an unlisted compound as accepted", () => {
    const accepted = acceptedWith(loadDefaultTables());
    assert.equal(accepted(ab("zalazun theguyomazozon vudurul.")), false);
    assert.equal(accepted(ab("zalazun vudurul.")), true);
    const cites = rowCites([{ file: "f.ts", constructions: [row({ id: "ends", reject: [ab("zalazun theguyomazozon vudurul.")], cite: { anchor: "fixture.md#ends", quote: "always ends in a period" } })] }]);
    assert.equal(grammarAbsolutes("fixture.md", PAGE, cites, { accepted })[0]!.verdict, "backed");
    const accepting = rowCites([{ file: "f.ts", constructions: [row({ id: "ends", reject: [ab("zalazun vudurul.")], cite: { anchor: "fixture.md#ends", quote: "always ends in a period" } })] }]);
    const [first] = grammarAbsolutes("fixture.md", PAGE, accepting, { accepted });
    assert.deepEqual([first!.verdict, first!.rows], ["accepted", [ab("ends: `zalazun vudurul.` is accepted")]]);
  });
});

describe("a fragment tag", () => {
  it("is no part of a sentence's text", () => {
    assert.deepEqual(splitSentences("The `-m`{data-form=a.after} word. Next.").map((s) => s.text), [ab("The `-m` word.", "-m"), "Next."]);
  });
});
