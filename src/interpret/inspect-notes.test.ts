import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { headingSlug, headingText } from "../lint/grammar-anchors.js";
import { inspectText } from "../parse/inspect.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { FAMILY_TERMS, inspectNotes, notesForToken } from "./inspect-notes.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

function notes(text: string) {
  const result = inspectText(text, tables);
  assert.ok(result.parsed, `${text} parses`);
  return inspectNotes(result.parsed, result.tokens, { tables });
}

describe("inspectNotes", () => {
  it("every family term is a heading on terminology.md", () => {
    const page = readFileSync("docs/grammar/terminology.md", "utf8");
    const slugs = new Set(
      [...page.matchAll(/^#{2,3} (.+?)(?: \{#([\w-]+)\})?$/gm)].map((m) => m[2] ?? headingSlug(headingText(m[1]!))),
    );
    for (const [family, { anchor }] of Object.entries(FAMILY_TERMS)) {
      const [file, slug] = anchor!.split("#");
      assert.equal(file, "terminology.md", family);
      assert.ok(slugs.has(slug!), `${family}: terminology.md#${slug}`);
    }
  });

  it("inspectText returns no parse when the text does not parse", () => {
    assert.equal(inspectText("zzz", tables).parsed, undefined);
  });

  it("knowing.md#may: one whole-clause frame gets a hover note and no sentence list", () => {
    assert.deepEqual(notes(ab("thomam zazozon vowurol.")), {
      frames: [
        {
          tokenIndex: 0,
          tokenIndices: [0],
          family: "stance",
          term: "Stance",
          termAnchor: "terminology.md#stance",
          anchor: "knowing.md#may",
          reach: "clause",
          reachLine: "the whole clause",
          covers: [],
          coveredBy: [],
          reading: "t:0.0",
        },
      ],
      sentences: [],
    });
  });

  it("mood-on-one-adjective.md#mood-on-one-adjective: an adjective-reach frame reaches only its adjective", () => {
    const n = notes(ab("zazozon womam gerulol vowurol."));
    assert.deepEqual(
      [notesForToken(n, 1).map((f) => [f.anchor, f.reach, f.reachLine]), n.sentences],
      [[["mood-on-one-adjective.md#mood-on-one-adjective", "adjective", "only the adjective right after it"]], []],
    );
  });

  it("two whole-clause frames: the list says what covers what, copied from the reading's order", () => {
    const n = notes(ab("thomam thalom zodozel gerulol."));
    assert.deepEqual(
      n.frames.map((f) => [f.tokenIndex, f.family, f.covers, f.coveredBy]),
      [
        [0, "stance", [1, 2], []],
        [1, "intention", [2], [0]],
        [2, "binder", [], [0, 1]],
      ],
    );
    assert.deepEqual(
      n.sentences.map((s) => [s.frames, s.covers.map((c) => [c.over, c.under]), s.unsettled, s.carried]),
      [
        [
          [0, 1, 2],
          [
            [0, 1],
            [0, 2],
            [1, 2],
          ],
          [],
          [],
        ],
      ],
    );
  });

  it("evidentiality.md#carry-forward: a carried channel is listed on the later sentence", () => {
    const n = notes(ab("thugem zodozel gerulol. zodozel gerulol."));
    assert.deepEqual(n.sentences.find((s) => s.reading === "t:0.1")?.carried, [
      {
        tokenIndex: 0,
        tokenIndices: [0],
        family: "stance",
        term: "Stance",
        termAnchor: "terminology.md#stance",
        anchor: "evidentiality.md#carry-forward",
        from: "t:0.0",
        coveredBy: [],
      },
    ]);
  });

  it("an unsettled pair is listed as not settled and never ordered", () => {
    const result = inspectText(ab("thomam thalom zodozel gerulol."), tables);
    // No pair is unsettled in the pair table today, so the order is moved to `unordered` by hand, as equal.test.ts does.
    const parsed = result.parsed!;
    const order = parsed.resolve!.scope!;
    for (const clause of order) {
      clause.unordered = clause.order.map((o) => ({ frames: [o.under, o.over], anchors: o.anchors }));
      clause.order = [];
    }
    const n = inspectNotes(parsed, result.tokens, { tables });
    const s = n.sentences[0]!;
    assert.deepEqual(s.covers, []);
    assert.deepEqual(s.unsettled, [
      [1, 0],
      [2, 0],
      [2, 1],
    ]);
    assert.deepEqual(notesForToken(n, 0)[0]!.covers, []);
  });
});
