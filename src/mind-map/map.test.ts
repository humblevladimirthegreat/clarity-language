import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { parseWithTables } from "../parse/parse-core.js";
import { buildLog } from "../interpret/log.js";
import { mindMap, turnMap, type MapNode } from "./map.js";
import { ab } from "../ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** The tree as an outline: kind, role, label, and each cross-link's target label. */
function outline(node: MapNode, indent = ""): string[] {
  const role = node.role ? `${node.role} ` : "";
  const links = node.crossLinks.map((l) => ` -> ${l.label}`).join("");
  return [`${indent}${node.kind} ${role}${node.label}${links}`, ...node.children.flatMap((c) => outline(c, `${indent}  `))];
}

/** Tables whose every read throws a `TypeError`: a parse that fails through a bug, not a rejection. */
const brokenTables = new Proxy(tables, {
  get() {
    throw new TypeError("broken tables");
  },
});

describe("mindMap", () => {
  it("maps a passage under its topic, with a pronoun worded as its antecedent in an earlier sentence", () => {
    const text = ab("xodozel zalen vowurol. zodozel zwal dugedel dwol vayebel. zwar vowurol.");
    const map = mindMap(text, parseWithTables(text, tables), { tables });
    assert.deepEqual(outline(map), [
      ab("topic xodozel", "xodozel"),
      ab("  clause vowurol", "vowurol"),
      ab("    role z xodozel -> xodozel", "xodozel"),
      ab("  clause vayebel", "vayebel"),
      ab("    role z zodozel", "zodozel"),
      ab("    role d dugedel", "dugedel"),
      ab("  clause vowurol", "vowurol"),
      ab("    role z zodozel -> zodozel", "zodozel"),
    ]);
    assert.deepEqual([map.gloss, map.count], ["dog", 7]);
    const antecedent = map.children[1]!.children[0]!;
    assert.deepEqual(map.children[2]!.children[0]!.crossLinks[0]!.path, [map.id, map.children[1]!.id, antecedent.id]);
    assert.deepEqual(mindMap(text, undefined, { tables }), map);
  });

  it("maps a sentence that does not parse as a leaf in its place, and keeps the links across it", () => {
    const text = ab("zodozel zwal vowurol. zodozel zodozel zodozel. zwar vehohel.");
    const map = mindMap(text, undefined, { tables });
    assert.deepEqual(outline(map), [
      "root passage",
      ab("  clause vowurol", "vowurol"),
      ab("    role z zodozel", "zodozel"),
      ab("  unparsed zodozel zodozel zodozel.", "zodozel zodozel zodozel"),
      ab("  clause vehohel", "vehohel"),
      ab("    role z zodozel -> zodozel", "zodozel"),
    ]);
    assert.equal(map.children[1]!.gloss, "doesn't parse");
  });

  it("throws when the parse fails through a bug, never mapping the passage as unparsed", () => {
    assert.throws(() => mindMap(ab("zodozel zwal vowurol."), undefined, { tables: brokenTables }), TypeError);
  });

  it("maps each sentence as an unparsed leaf when it has no tables to parse with", () => {
    const map = mindMap(ab("zodozel zwal vowurol. zwar vehohel."), undefined);
    assert.deepEqual(outline(map), ["root passage", ab("  unparsed zodozel zwal vowurol.", "zodozel zwal vowurol"), ab("  unparsed zwar vehohel.", "zwar vehohel")]);
  });
});

describe("turnMap", () => {
  const log = buildLog([{ speaker: "A", at: 0, text: ab("zohol galayom.") }, { speaker: "B", at: 1, text: ab("yaol.") }], tables, { participants: ["A", "B"] });

  it("draws a turn that parses alone as a passage of its own", () => {
    assert.deepEqual(turnMap(ab("zohol galayom."), log.entries[0], tables), mindMap(ab("zohol galayom."), undefined, { tables }));
  });

  it("draws a reply that needs the turn before it from the log's readings, its words counted in the turn", () => {
    const [reply, ...more] = turnMap(ab("yaol."), log.entries[1], tables).children;
    assert.deepEqual([reply!.kind, reply!.label, reply!.part, more], ["clause", ab("yaol"), [0], []]);
  });

  it("draws a turn that does not parse, which the log does not hold, as such", () => {
    assert.equal(turnMap(ab("vowurol zzz.", "vowurol"), undefined, tables).children[0]!.kind, "unparsed");
  });
});
