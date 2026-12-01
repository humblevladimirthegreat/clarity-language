/**
 * The realizer tables (entries.ts, gloss-leaf-entry.ts): the generated lists hold exactly the entry constants the
 * family files export, each table builds without a clash, and a clash names both files.
 */
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

// The consumers load first, as in production, so a family file reaches its consumer through the cycle the same way.
import { detailRealizers } from "./details.js";
import { frameRealizers } from "./frames.js";
import { leafFamilies } from "../parse/gloss-leaf.js";
import { isEntry, tableOf, type Entry, type EntryTable, type Sourced } from "./entries.js";
import { isLeafEntry, tableOf as leafTableOf, leafEntry, ofCore, type SourcedLeaf } from "../parse/gloss-leaf-entry.js";
import { DETAIL_ENTRIES, FRAME_ENTRIES, LINK_ENTRIES, PIECE_ENTRIES, TERM_ENTRIES } from "./tables.generated.js";
import { LEAF_ENTRIES } from "../parse/gloss-leaf-tables.generated.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The non-test, non-generated modules of a directory whose file names pass `keep`, as repo-relative paths. */
function modules(dir: string, keep: (name: string) => boolean): string[] {
  return readdirSync(join(ROOT, dir))
    .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts") && !name.endsWith(".generated.ts") && keep(name))
    .sort()
    .map((name) => `${dir}/${name}`);
}

type Found = { file: string; name: string; value: unknown };

/** Every export of the modules that `is` accepts, with its file and name. */
async function exportsWhere(files: readonly string[], is: (value: unknown) => boolean): Promise<Found[]> {
  const found: Found[] = [];
  for (const file of files) {
    const mod = (await import(pathToFileURL(join(ROOT, file)).href)) as Record<string, unknown>;
    for (const [name, value] of Object.entries(mod)) if (is(value)) found.push({ file, name, value });
  }
  return found;
}

const key = (item: { file: string; name: string }): string => `${item.file} ${item.name}`;

/** The generated list against the exports found: the same file and name set, each with the identical value. */
function assertListed(listed: readonly { file: string; name: string; entry: unknown }[], found: readonly Found[]): void {
  assert.deepEqual(listed.map(key).sort(), found.map(key).sort());
  const byKey = new Map(found.map((item) => [key(item), item.value]));
  for (const item of listed) assert.equal(item.entry, byKey.get(key(item)), `${key(item)}: the listed entry is not the exported value`);
}

const realizeFiles = modules("src/realize", () => true);
const leafFiles = modules("src/parse", (name) => name.startsWith("gloss-leaf"));
const entries = await exportsWhere(realizeFiles, isEntry);
const leaves = await exportsWhere(leafFiles, isLeafEntry);

describe("generated realizer tables", () => {
  it("loads every realizer and leaf module", () => {
    assert.ok(realizeFiles.includes("src/realize/frames.ts"));
    assert.ok(leafFiles.includes("src/parse/gloss-leaf.ts"));
  });

  for (const [table, listed] of [
    ["frame", FRAME_ENTRIES],
    ["detail", DETAIL_ENTRIES],
    ["term", TERM_ENTRIES],
    ["piece", PIECE_ENTRIES],
    ["link", LINK_ENTRIES],
  ] as const) {
    it(`lists exactly the ${table} entries`, () => {
      assertListed(listed, entries.filter((item) => (item.value as Entry<EntryTable, string, unknown>).entry === table));
    });
  }

  it("lists exactly the leaf entries", () => {
    assertListed(LEAF_ENTRIES, leaves);
  });

  it("builds every table without a clash", () => {
    assert.ok(Object.keys(frameRealizers()).length > 0);
    assert.ok(Object.keys(detailRealizers()).length > 0);
    assert.equal(leafFamilies().length, LEAF_ENTRIES.length);
    tableOf(TERM_ENTRIES);
    tableOf(PIECE_ENTRIES);
    assert.ok(Object.keys(tableOf(LINK_ENTRIES)).length > 0);
  });
});

describe("tableOf", () => {
  const realize = (): boolean => true;
  const sourced = (file: string, name: string, keys: string[]): Sourced<Entry<"detail", string, typeof realize>> => ({
    file,
    name,
    entry: { entry: "detail", keys, value: realize },
  });

  it("maps each key to its entry's value", () => {
    const table = tableOf([sourced("src/realize/a.ts", "A", ["a", "b"]), sourced("src/realize/c.ts", "C", ["c"])]);
    assert.deepEqual(Object.keys(table).sort(), ["a", "b", "c"]);
  });

  it("throws on a key two entries claim, naming both files", () => {
    assert.throws(
      () => tableOf([sourced("src/realize/a.ts", "A", ["a", "b"]), sourced("src/realize/b.ts", "B", ["b"])]),
      (error: Error) => error.message.includes("src/realize/a.ts (A)") && error.message.includes("src/realize/b.ts (B)") && error.message.includes('"b"'),
    );
  });

  it("orders leaf families and throws on a shared order, naming both files", () => {
    const family = ofCore(() => []);
    const leaf = (file: string, name: string, order: number): SourcedLeaf => ({ file, name, entry: leafEntry(order, family) });
    assert.equal(leafTableOf([leaf("src/parse/gloss-leaf-b.ts", "B", 20), leaf("src/parse/gloss-leaf-a.ts", "A", 10)]).length, 2);
    assert.throws(
      () => leafTableOf([leaf("src/parse/gloss-leaf-a.ts", "A", 10), leaf("src/parse/gloss-leaf-b.ts", "B", 10)]),
      (error: Error) => error.message.includes("src/parse/gloss-leaf-a.ts (A)") && error.message.includes("src/parse/gloss-leaf-b.ts (B)"),
    );
  });
});
