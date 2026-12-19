/** Tests for src/lint/summary-verdicts.ts: the split of a summary into sentences, and one judged fixture page. */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../grammar/types.ts";
import { hasVerdict, judgedPages, proseVerdicts, rowCites, verdictProblems } from "./grammar-absolutes.ts";
import { summarySentences, summaryVerdicts } from "./summary-verdicts.ts";

const PAGE = [
  "# Fixture {#fixture}",
  "",
  "### Order {#order}",
  "<!-- Agent summary: `zalazun` comes first → the subject. Default `vezuvel`; never `x. Y` alone. See the clause page. A role letter ≈ a case. -->",
  "A sentence of prose.",
  "",
  "### Again {#again}",
  "",
  "<!-- Agent summary: Repeat with `hual`, e.g. `hual vezuvel`. -->",
].join("\n");

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "r", shape: "word", status: "allowed", accept: [], reject: [], ...over });

const FILES: GrammarFile[] = [
  {
    file: "src/grammar/fixture.ts",
    constructions: [
      row({ id: "first", accept: ["zalazun vezuvel."], cite: { anchor: "fixture.md#order", quote: "comes first → the subject" } }),
      row({ id: "again", reject: ["bad"], cite: { anchor: "fixture.md#again", quote: "Repeat with `hual`" } }),
    ],
    summaries: {
      judged: ["fixture.md"],
      noise: [{ anchor: "fixture.md#order", quote: "See the clause page.", why: "a pointer" }],
      pending: [
        { anchor: "fixture.md#order", quote: "A role letter ≈ a case.", why: "no field states it" },
        { anchor: "fixture.md#order", quote: "Default `vezuvel`; always `x. Y` alone.", why: "the engine reads it another way" },
      ],
    },
  },
];

describe("summary-verdicts", () => {
  it("splits a summary at a sentence end outside code spans, never at →, ≈, a semicolon or e.g.", () => {
    assert.deepEqual(summarySentences("`a` → `b`. Default `c`; `d`; or `e. F` alone. `g` ≈ `h`! Use `i`, e.g. `j k`."), [
      "`a` → `b`.",
      "Default `c`; `d`; or `e. F` alone.",
      "`g` ≈ `h`!",
      "Use `i`, e.g. `j k`.",
    ]);
  });

  const cites = rowCites(FILES);
  const verdicts = proseVerdicts(FILES, "summaries");
  const got = summaryVerdicts("fixture.md", PAGE, cites, { verdicts, accepted: (t) => t === "bad" });

  it("judges each sentence of a judged page: backed, noise, pending, and a reworded one with none", () => {
    assert.deepEqual(
      got.map((f) => [f.section, f.line, f.verdict]),
      [
        ["order", 4, "backed"],
        ["order", 4, "unquoted"],
        ["order", 4, "noise"],
        ["order", 4, "pending"],
        ["again", 9, "accepted"],
      ],
    );
    assert.deepEqual(got.filter((f) => !hasVerdict(f)).map((f) => f.sentence), ["Default `vezuvel`; never `x. Y` alone.", "Repeat with `hual`, e.g. `hual vezuvel`."]);
    assert.deepEqual([...judgedPages(FILES, "summaries")], [["fixture.md", ["src/grammar/fixture.ts"]]]);
    assert.deepEqual([...judgedPages(FILES)], []);
  });

  it("backs a sentence only while the engine rejects each reject witness of the row", () => {
    const [again] = summaryVerdicts("fixture.md", PAGE, cites, { verdicts, accepted: () => false }).filter((f) => f.section === "again");
    assert.equal(again!.verdict, "backed");
    assert.deepEqual(got[4]!.rows, ["again: `bad` is accepted"]);
  });

  it("fails an entry whose quote the section's summary no longer holds, even where the prose holds it", () => {
    const page = PAGE.replace("A sentence of prose.", "See the clause page.");
    const files: GrammarFile[] = [{ ...FILES[0]!, summaries: { judged: ["fixture.md"], noise: [{ anchor: "fixture.md#again", quote: "See the clause page.", why: "x" }], pending: FILES[0]!.summaries!.pending } }];
    assert.deepEqual(verdictProblems(files, (p) => (p === "fixture.md" ? page : undefined), "summaries").map((p) => `${p.entry}: ${p.message}`), [
      'noise fixture.md#again: fixture.md#again: the summary no longer holds "See the clause page."',
      'pending fixture.md#order: fixture.md#order: the summary no longer holds "Default `vezuvel`; always `x. Y` alone."',
    ]);
    assert.deepEqual(verdictProblems(files, () => page), [], "the prose check reads no summary entry");
  });
});

describe("a fragment tag in a summary", () => {
  it("is no part of a summary sentence", () => {
    assert.deepEqual(summarySentences("Use `-r`{data-form=a.only} here. Next."), summarySentences("Use `-r` here. Next."));
  });
});
