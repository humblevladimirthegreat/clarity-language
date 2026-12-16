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
  it("lists exactly the entries of each table", () => {
    for (const [table, listed] of [
      ["frame", FRAME_ENTRIES],
      ["detail", DETAIL_ENTRIES],
      ["term", TERM_ENTRIES],
      ["piece", PIECE_ENTRIES],
      ["link", LINK_ENTRIES],
    ] as const) {
      assertListed(listed, entries.filter((item) => (item.value as Entry<EntryTable, string, unknown>).entry === table));
    }
    assertListed(LEAF_ENTRIES, leaves);
  });

  it("builds every table without a clash", () => {
    frameRealizers();
    detailRealizers();
    assert.equal(leafFamilies().length, LEAF_ENTRIES.length);
    tableOf(TERM_ENTRIES);
    tableOf(PIECE_ENTRIES);
    tableOf(LINK_ENTRIES);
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
    assert.deepEqual(tableOf([sourced("src/realize/a.ts", "A", ["a", "b"]), sourced("src/realize/c.ts", "C", ["c"])]), { a: realize, b: realize, c: realize });
  });

  it("throws on a key two entries claim, naming both files", () => {
    assert.throws(() => tableOf([sourced("src/realize/a.ts", "A", ["a", "b"]), sourced("src/realize/b.ts", "B", ["b"])]), {
      message: 'realizer tables: detail key "b" is claimed by src/realize/a.ts (A) and src/realize/b.ts (B)',
    });
  });

  it("orders leaf families and throws on a shared order, naming both files", () => {
    const [first, second] = [ofCore(() => []), ofCore(() => [])];
    const leaf = (file: string, name: string, order: number, family = first): SourcedLeaf => ({ file, name, entry: leafEntry(order, family) });
    assert.deepEqual(leafTableOf([leaf("src/parse/gloss-leaf-b.ts", "B", 20, second), leaf("src/parse/gloss-leaf-a.ts", "A", 10)]), [first, second]);
    assert.throws(() => leafTableOf([leaf("src/parse/gloss-leaf-a.ts", "A", 10), leaf("src/parse/gloss-leaf-b.ts", "B", 10)]), {
      message: "realizer tables: leaf order 10 is claimed by src/parse/gloss-leaf-a.ts (A) and src/parse/gloss-leaf-b.ts (B)",
    });
  });
});
