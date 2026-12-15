/** Tests for scripts/realizer-tables.ts: the generated lists from a fixture tree built at run time. */

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { findEntries, renderTables, syncTables } from "./realizer-tables.ts";

let root: string;

function write(path: string, text: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

// Registered inside the describe, never at the top level: `npm test` runs a shard's files in one process
// (--test-isolation=none), where a top-level hook runs around every test of every file.
function makeRoot(): void {
  root = mkdtempSync(join(tmpdir(), "realizer-tables-"));
  write("src/realize/frames-b.ts", 'export const B_FRAMES = frameEntry(["b"], bFrame);\nexport const A_FRAMES = frameEntry(["a"], aFrame);\n');
  write("src/realize/frames-a.ts", 'export const Z_FRAMES = frameEntry(["z"], zFrame);\nexport const TIME = detailEntry(["time"], timeDetail);\n');
  write("src/realize/terms-pronoun.ts", 'export const PRONOUN_TERMS = termEntry(["pronoun"], pronounWord);\n');
  write("src/realize/claim-x.ts", 'export const X_PIECES = pieceEntry("x", xPieces);\n');
  write("src/realize/link-y.ts", 'export const Y_LINKS = linkEntry(["y"], yLink);\n');
  // Not entries: a test file, a generated file, a non-exported or differently built constant.
  write("src/realize/frames-a.test.ts", 'export const T_FRAMES = frameEntry(["t"], tFrame);\n');
  write("src/realize/old.generated.ts", 'export const G_FRAMES = frameEntry(["g"], gFrame);\n');
  write("src/realize/other.ts", 'const HIDDEN = frameEntry(["h"], hFrame);\nexport const PLAIN = { entry: "frame" };\n');
  write("src/parse/gloss-leaf-sake.ts", "export const SAKE_LEAVES = leafEntry(110, ofCore(sakeCandidates));\n");
  write("src/parse/gloss-numbers.ts", "export const NUMBER_LEAVES = leafEntry(40, ofCore(numberCandidates));\n");
}

describe("realizer-tables", () => {
  beforeEach(makeRoot);
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("finds entries by their helper call, sorted by file then name, skipping tests, generated files and other files", () => {
    assert.deepEqual(
      findEntries(root).map(({ file, name, table }) => `${file} ${name} ${table}`),
      [
        "src/realize/claim-x.ts X_PIECES piece",
        "src/realize/frames-a.ts TIME detail",
        "src/realize/frames-a.ts Z_FRAMES frame",
        "src/realize/frames-b.ts A_FRAMES frame",
        "src/realize/frames-b.ts B_FRAMES frame",
        "src/realize/link-y.ts Y_LINKS link",
        "src/realize/terms-pronoun.ts PRONOUN_TERMS term",
        "src/parse/gloss-leaf-sake.ts SAKE_LEAVES leaf",
      ].sort((a, b) => (a < b ? -1 : 1)),
    );
  });

  it("writes one file per package, with an import per entry and the lists by table", () => {
    // Each file's path and its code lines, without the header and the doc comments.
    const code = (text: string) => text.split("\n").filter((line) => line && !line.startsWith("//") && !line.startsWith("/**"));
    const entry = (file: string, name: string) => `  { file: "src/${file}.ts", name: "${name}", get entry() { return ${file.split("/")[1]!.replaceAll("-", "_")}_${name}; } },`;
    assert.deepEqual(
      renderTables(root).map(({ path, text }) => [path, code(text)]),
      [
        [
          "src/realize/tables.generated.ts",
          [
            'import type { DetailEntry, FrameEntry, LinkEntry, PieceEntry, Sourced, TermEntry } from "./entries.js";',
            'import { X_PIECES as claim_x_X_PIECES } from "./claim-x.js";',
            'import { TIME as frames_a_TIME } from "./frames-a.js";',
            'import { Z_FRAMES as frames_a_Z_FRAMES } from "./frames-a.js";',
            'import { A_FRAMES as frames_b_A_FRAMES } from "./frames-b.js";',
            'import { B_FRAMES as frames_b_B_FRAMES } from "./frames-b.js";',
            'import { Y_LINKS as link_y_Y_LINKS } from "./link-y.js";',
            'import { PRONOUN_TERMS as terms_pronoun_PRONOUN_TERMS } from "./terms-pronoun.js";',
            "export const FRAME_ENTRIES: readonly Sourced<FrameEntry>[] = [",
            entry("realize/frames-a", "Z_FRAMES"),
            entry("realize/frames-b", "A_FRAMES"),
            entry("realize/frames-b", "B_FRAMES"),
            "];",
            "export const DETAIL_ENTRIES: readonly Sourced<DetailEntry>[] = [",
            entry("realize/frames-a", "TIME"),
            "];",
            "export const TERM_ENTRIES: readonly Sourced<TermEntry>[] = [",
            entry("realize/terms-pronoun", "PRONOUN_TERMS"),
            "];",
            "export const PIECE_ENTRIES: readonly Sourced<PieceEntry>[] = [",
            entry("realize/claim-x", "X_PIECES"),
            "];",
            "export const LINK_ENTRIES: readonly Sourced<LinkEntry>[] = [",
            entry("realize/link-y", "Y_LINKS"),
            "];",
          ],
        ],
        [
          "src/parse/gloss-leaf-tables.generated.ts",
          [
            'import type { SourcedLeaf } from "./gloss-leaf-entry.js";',
            'import { SAKE_LEAVES as gloss_leaf_sake_SAKE_LEAVES } from "./gloss-leaf-sake.js";',
            "export const LEAF_ENTRIES: readonly SourcedLeaf[] = [",
            entry("parse/gloss-leaf-sake", "SAKE_LEAVES"),
            "];",
          ],
        ],
      ],
    );
  });

  it("checks without writing, then writes, then finds nothing stale", () => {
    const stale = syncTables(root, false);
    assert.deepEqual(stale, ["src/realize/tables.generated.ts: missing", "src/parse/gloss-leaf-tables.generated.ts: missing"]);
    assert.deepEqual(syncTables(root, true), stale);
    assert.deepEqual(syncTables(root, false), []);
    write("src/realize/frames-c.ts", 'export const C_FRAMES = frameEntry(["c"], cFrame);\n');
    assert.deepEqual(syncTables(root, false), ["src/realize/tables.generated.ts: +2 -0 lines"]);
    assert.doesNotMatch(readFileSync(join(root, "src/realize/tables.generated.ts"), "utf8"), /C_FRAMES/);
  });
});
