import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { placeBlocks, renderBlocks, type Block } from "./render.js";
import { blockWithStamp, pageBlocksOf, parseStamp, proseHash, rowsHash, stampBlocks, stampLine, stampReport, staleStamps, type Stamp } from "./stamp.js";
import type { ConstructionRow, GrammarFile } from "./types.js";
import { ab } from "../ageben-marks.js";

const row: ConstructionRow = {
  id: "placement.fixture",
  shape: "placement",
  placement: { scope: "clause", positions: [{ name: "host", slot: { roles: ["adverb"] }, min: 1, max: 1 }, { name: "body", rest: true, min: 0 }] },
  dependsOn: "clause",
  reads: { class: "detail:relation", edge: "edge:hook" },
  status: "allowed",
  cite: { anchor: "fixture.md#ends", quote: "A hook opens the clause." },
  note: "a fixture",
  accept: [ab("hazozon vowurol.")],
  reject: [ab("vowurol hazozon.")],
};
const fileWith = (r: ConstructionRow): GrammarFile => ({ file: "src/grammar/fixture.ts", constructions: [r] });
const blockOf = (r: ConstructionRow): Block => renderBlocks(fileWith(r), {})[0]!;
const hashOf = (r: ConstructionRow) => rowsHash(blockOf(r).content);

const page = ["# Page", "", "## Ends {#ends}", "<!-- Agent summary: a hook opens the clause. -->", "", "A hook opens the clause.", "", "## Other {#other}", "", "More."].join("\n");
const ctx = { by: "agent", date: "2026-12-12" } as const;

describe("rowsDump", () => {
  it("leaves out what is only words about a row: a cite, a note, a teaching mark", () => {
    const base = hashOf(row);
    assert.equal(hashOf({ ...row, accept: [{ text: ab("hazozon vowurol."), teach: true }] }), base);
    assert.equal(hashOf({ ...row, cite: { anchor: "fixture.md#elsewhere", quote: "Another sentence." } }), base);
    assert.equal(hashOf({ ...row, note: "other words" }), base);
  });

  it("reads the rows, never the block's lines, so a change to the format changes no hash", () => {
    const block = blockOf(row);
    const reformatted: Block = { ...block, lines: block.lines.map((l) => l.replace("template: ", "TEMPLATE = ")) };
    assert.equal(rowsHash(reformatted.content), rowsHash(block.content));
  });

  it("changes with a template, a dependsOn, a reading or a witness", () => {
    const base = hashOf(row);
    const changed: ConstructionRow[] = [
      { ...row, placement: { ...row.placement!, scope: "sentence" } },
      { ...row, dependsOn: "fence" },
      { ...row, reads: { ...row.reads!, edge: "edge:link" } },
      { ...row, accept: [...row.accept, ab("hazozon vowurol vowurol.")] },
      { ...row, reject: [] },
    ];
    for (const r of changed) assert.notEqual(hashOf(r), base);
  });
});

describe("the stamp line", () => {
  it("parses what it writes, a first stamp and a confirm", () => {
    const stamps: Stamp[] = [
      { id: "ends", rows: "0123456789ab", prose: "ba9876543210", kind: "first", by: "user", date: "2026-12-12" },
      { id: "ends", rows: "0123456789ab", prose: "ba9876543210", kind: "proseUnchanged", by: "agent", date: "2026-12-13" },
      { id: "ends", rows: "0123456789ab", prose: "ba9876543210", kind: "proseChanged", by: "agent", date: "2026-12-13" },
    ];
    for (const s of stamps) assert.deepEqual(parseStamp(stampLine(s)), s);
    assert.equal(parseStamp("stamp: something by hand"), undefined);
  });
});

describe("a section's stamp, from a row's change to its confirm", () => {
  /** The page as `--render --write` leaves it, with the page's own stamps kept. */
  const write = (markdown: string, r: ConstructionRow, confirm = false) => placeBlocks(markdown, stampBlocks(markdown, [blockOf(r)], ctx, () => confirm)).markdown;

  it("fails a changed template, names the field, then clears once the section is confirmed", () => {
    const first = write(page, row);
    assert.match(pageBlocksOf(first)[0]!.stampLine!, /^stamp: #ends \| rows [0-9a-f]{12} \| prose [0-9a-f]{12} \| first stamp by agent 2026-12-12$/);
    assert.deepEqual(staleStamps(first, [blockOf(row)]), [], "a first stamp matches its rows");

    // The template changes; `--render --write` rewrites the block and keeps the stamp as it found it.
    const edited: ConstructionRow = { ...row, placement: { ...row.placement!, positions: [row.placement!.positions[1]!, row.placement!.positions[0]!] } };
    const rewritten = write(first, edited);
    assert.equal(pageBlocksOf(rewritten)[0]!.stampLine, pageBlocksOf(first)[0]!.stampLine);
    assert.notEqual(rewritten, first, "the rest of the block is rewritten");

    const stale = staleStamps(rewritten, [blockOf(edited)]);
    assert.equal(stale.length, 1);
    const old = blockWithStamp(first, stale[0]!.stampLine);
    assert.deepEqual(stampReport("docs/grammar/fixture.md", rewritten, stale[0]!, old), [
      "docs/grammar/fixture.md#ends (src/grammar/fixture.ts): the rows changed since the stamp (first stamp by agent 2026-12-12)",
      "  changed row placement.fixture: template",
      " sentences those rows quote:",
      '  placement.fixture: "A hook opens the clause." (#ends)',
      " agent summary:",
      "  <!-- Agent summary: a hook opens the clause. -->",
    ]);

    // The confirm, with the prose read and left as it is.
    const confirmed = write(rewritten, edited, true);
    assert.deepEqual(staleStamps(confirmed, [blockOf(edited)]), []);
    assert.equal(pageBlocksOf(confirmed)[0]!.stamp!.kind, "proseUnchanged");

    // A later confirm after the summary is edited says the prose changed.
    const reworded = confirmed.replace("a hook opens the clause. -->", "a hook opens the clause, first. -->");
    assert.equal(pageBlocksOf(write(reworded, edited, true))[0]!.stamp!.kind, "proseChanged");
  });

  it("says when the rows only changed their order, and when a field the block leaves out changed", () => {
    const other: ConstructionRow = { ...row, id: "placement.other" };
    const blockOfRows = (...rows: ConstructionRow[]): Block => renderBlocks({ file: "src/grammar/fixture.ts", constructions: rows }, {})[0]!;
    const first = placeBlocks(page, stampBlocks(page, [blockOfRows(row, other)], ctx)).markdown;
    /** The report's line on what differs, for the block the rows render now. */
    const reported = (now: Block): string => {
      const [stale] = staleStamps(first, [now]);
      return stampReport("docs/grammar/fixture.md", first, stale!, blockWithStamp(first, stale!.stampLine))[1]!;
    };
    assert.equal(reported(blockOfRows(other, row)), "  the same rows in another order: a fold or a move changed their place");
    const witness: ConstructionRow = { ...row, accept: [...row.accept!, ab("hazozon veruvol.")] };
    assert.match(reported(blockOfRows(witness, other)), /^ {2}no field the block shows differs: a field it leaves out changed/);
  });

  it("hashes a section's prose with its blocks left out, so a block's change is no prose change", () => {
    const first = write(page, row);
    assert.equal(proseHash(first, "ends"), proseHash(page, "ends"));
    assert.notEqual(proseHash(page, "ends"), proseHash(page, "other"));
  });
});

describe("a fragment tag", () => {
  it("leaves a section's prose hash as the untagged page's", () => {
    const plain = page.replace("A hook opens", ab("A `-r` hook opens", "-r"));
    assert.equal(proseHash(plain.replace("`-r`", "`-r`{data-form=a.b}"), "ends"), proseHash(plain, "ends"));
  });
});
