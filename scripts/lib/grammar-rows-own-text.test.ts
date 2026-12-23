/** Tests for the by-section list of the rows only an agent summary backs (scripts/lib/grammar-rows-own-text.ts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { summaryOnlyPairs } from "../../src/grammar/summary-only.js";
import type { ConstructionRow, GrammarFile } from "../../src/grammar/types.js";
import { pageSections } from "../../src/lint/learning-order.js";
import { sectionLines } from "./grammar-rows-own-text.ts";

const PAGE = [
  "# Fixture",
  "",
  "## Ends {#ends}",
  "<!-- Agent summary: The mark is `gan`. -->",
  "",
  "Put `gan`{data-form=form.x} at the end.",
  "",
  "| `gan`{data-form=form.x} | a mark |",
  "",
  "### Inner {#inner}",
  "<!-- Agent summary: Then `zohel` too. -->",
  "",
  "Say `zohel` next.",
].join("\n");

const sectionsOf = (page: string) => (page === "fixture.md" ? { ...pageSections(page, PAGE), markdown: PAGE } : undefined);
const row = (id: string, anchor: string, quote: string, over: Partial<ConstructionRow> = {}): ConstructionRow => ({ id, shape: "word", status: "allowed", accept: [], reject: [], cite: [{ anchor: `fixture.md#${anchor}`, quote }], ...over });

describe("grammar-rows --summary-only --by-section", () => {
  it("lays each section's pairs out with what the row says, then the section's prose once", () => {
    const files = [
      {
        file: "f.ts",
        constructions: [
          row("a", "ends", "The mark is `gan`.", { summary: "an end mark", slots: [{ root: "gan" }] }),
          row("b", "inner", "Then `zohel` too."),
          row("g", "ends", "The mark is `gan`.", { memberId: "g.{member}", slots: [{ set: "overlay.clauseHinge" }], members: { if: { summary: "a member", cite: [{ anchor: "fixture.md#ends", quote: "The mark is `gan`." }] } } }),
        ],
      } as GrammarFile,
    ];
    const lines = sectionLines(summaryOnlyPairs(files, {}, sectionsOf), files, sectionsOf);
    const out = lines.join("\n");
    assert.match(out, /^## fixture\.md#ends: 3 pair\(s\)$/m);
    assert.match(out, /^### a \(f\.ts\)\n- row: an end mark \| allowed \| slots: root gan\n- quote: The mark is `gan`\.\n- prose: Put `gan` at the end\.\n- table row: \| `gan` \| a mark \|$/m);
    assert.match(out, /^### g\.if \(f\.ts\)\n- row: a member \| allowed \| slots: \{overlay\.clauseHinge\}$/m);
    assert.match(out, /^### b \(f\.ts\)\n- row: no summary \| allowed \| slots: none$/m);
    assert.equal(lines.filter((l) => l.includes("Say `zohel` next.") && !l.startsWith("- ")).length, 1);
    assert.match(out, /^Prose: under fixture\.md#ends$/m);
  });
});
