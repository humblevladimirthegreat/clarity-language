/** Tests for the rows only an agent summary backs (src/grammar/summary-only.ts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageSections } from "../lint/learning-order.js";
import { holdsForm, offers, summaryOnlyPairs } from "./summary-only.js";
import type { ConstructionRow, GrammarFile } from "./types.js";

const PAGE = [
  "# Fixture",
  "",
  "## Ends {#ends}",
  "<!-- Agent summary: The mark is `gan`. Then `zohel` too. The percent closer comes last. -->",
  "",
  "Put `gan` at the end. A word like `ganel` is another. Use it often.",
  "",
  "> `zazozon vowurol.`",
  "",
  "| Form | Job |",
  "|------|-----|",
  "| `zohel` | a door |",
  "",
  "## Other {#other}",
  "",
  "Put `gan` here too.",
].join("\n");

const sectionsOf = (page: string) => (page === "fixture.md" ? { ...pageSections(page, PAGE), markdown: PAGE } : undefined);
const cite = (quote: string) => ({ anchor: "fixture.md#ends", quote });
const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "r", shape: "word", status: "allowed", accept: [], reject: [], ...over });
const pairs = (rows: ConstructionRow[]) => summaryOnlyPairs([{ file: "f.ts", constructions: rows } as GrammarFile], {}, sectionsOf);

describe("summaryOnlyPairs", () => {
  it("lists a row's section whose every quote only the summary holds, with the prose of the section that holds a form of the row", () => {
    const [pair, ...rest] = pairs([row({ slots: [{ root: "gan" }], cite: [cite("The mark is `gan`.")] }), row({ id: "both", cite: [cite("The mark is `gan`."), cite("Put `gan` at the end.")] })]);
    assert.deepEqual(rest, []);
    assert.deepEqual([pair!.owner, pair!.forms, pair!.fromQuotes, pair!.prose, pair!.table], ["r", ["gan"], false, ["Put `gan` at the end."], []]);
    assert.equal(offers(pair!), "prose");
  });

  it("takes the forms from the row's quotes where its slots name none the section writes, and finds table rows and witnesses", () => {
    const [table, example, nothing] = pairs([
      row({ slots: [{ root: "percent" }], cite: [cite("Then `zohel` too.")] }),
      row({ id: "e", cite: [cite("The percent closer comes last.")], accept: ["zazozon vowurol.", "zalazun vowurol."] }),
      row({ id: "n", cite: [cite("The percent closer comes last.")] }),
    ]);
    assert.deepEqual([table!.forms, table!.fromQuotes, table!.table, offers(table!)], [["zohel"], true, ["| `zohel` | a door |"], "table"]);
    assert.deepEqual([example!.examples, offers(example!)], [["zazozon vowurol."], "example"]);
    assert.equal(offers(nothing!), "nothing");
  });

  it("counts a folded group's quotes for its member, and lists the member only where it quotes the section itself", () => {
    const group = (own: string, member?: string) => row({ slots: [{ set: "overlay.clauseHinge" }], memberId: "r.{member}", cite: [cite(own)], members: { if: member ? { cite: [cite(member)] } : {} } });
    assert.deepEqual(pairs([group("Put `gan` at the end.", "The mark is `gan`.")]), []);
    assert.deepEqual(pairs([group("The mark is `gan`.")]).map((p) => p.owner), ["r"]);
  });
});

describe("holdsForm", () => {
  it("finds a form in inline code only, with no letter against it", () => {
    assert.deepEqual(["`gan`", "`zohel gan.`", "gan", "`ganel`", "`o-gan`"].map((t) => holdsForm(t, "gan")), [true, true, false, false, true]);
    assert.equal(holdsForm("`thohem?`", "?"), true);
  });
});
