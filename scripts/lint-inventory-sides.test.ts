import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { inventorySides, inventorySidesOutput, INVENTORY_MODULE, SPELLING_MODULE } from "./lint-inventory-sides.ts";

const made: string[] = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});

const TSCONFIG = {
  compilerOptions: { target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2022"], types: [], noEmit: true, strict: true, allowImportingTsExtensions: true },
  include: ["src/**/*.ts", "scripts/**/*.ts"],
};
const SPELLING = `declare const SIDE: unique symbol;
export type Spelling = string & { readonly [SIDE]: "spelling" };
export type Code = string & { readonly [SIDE]: "code" };
export const asSpelling = (text: string): Spelling => text as Spelling;
export function codeNamed<T>(built: T): T {
  return built;
}
`;
const INVENTORY = `import { codeNamed, type Spelling } from "./spelling.ts";
export type FormInventory = { readonly name: string; readonly sets: Readonly<Record<string, Spelling>> };
export function defaultFormInventory(): FormInventory {
  return codeNamed({ name: "default", sets: {} });
}
export const codes = defaultFormInventory();
`;

/** The findings of a temp project's files (path → lines), as `file:line rule`. */
function lint(files: Record<string, string[]>): string[] {
  const root = mkdtempSync(join(tmpdir(), "lint-inventory-sides-"));
  made.push(root);
  const texts = Object.fromEntries(Object.entries(files).map(([path, lines]) => [path, `${lines.join("\n")}\n`]));
  for (const [path, text] of Object.entries({ "tsconfig.json": JSON.stringify(TSCONFIG), [SPELLING_MODULE]: SPELLING, [INVENTORY_MODULE]: INVENTORY, ...texts })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return inventorySides(root).map((f) => `${f.file}:${f.line} ${f.rule}`);
}

const READS = 'import { defaultFormInventory } from "./forms/inventory.ts";';
const TYPES = 'import { asSpelling, type Code, type Spelling } from "./forms/spelling.ts";';

describe("lint-inventory-sides: reads of the default inventory", () => {
  it("fails an unmarked call, a bare marker and a hidden call, and passes a marker on the line or the line above", () => {
    const found = lint({
      "src/reads.ts": [
        READS,
        "export const unmarked = defaultFormInventory();",
        "export const onLine = defaultFormInventory(); // default inventory: the card shows it",
        "// default inventory: the card shows it",
        "export const above = defaultFormInventory();",
        "",
        "export const bare = defaultFormInventory(); // default inventory:",
        'export const quoted = [defaultFormInventory(), "// default inventory: no comment"];',
        "export const passed = [1].map(defaultFormInventory);",
      ],
      "src/renamed.ts": ['import { defaultFormInventory as base } from "./forms/inventory.ts";', "export const hidden = base();"],
      "src/all.ts": ['import * as inventory from "./forms/inventory.ts";', "export const named = inventory.defaultFormInventory();"],
    });
    assert.deepEqual(found, ["src/all.ts:2 unmarked", "src/reads.ts:2 unmarked", "src/reads.ts:7 unmarked", "src/reads.ts:7 bare-marker", "src/reads.ts:8 unmarked", "src/reads.ts:9 uncalled", "src/renamed.ts:1 uncalled"]);
  });

  it("leaves out the inventory module, the tests and scripts/", () => {
    assert.deepEqual(lint({ "src/a.test.ts": [READS, "defaultFormInventory();"], "scripts/a.ts": ['import { defaultFormInventory } from "../src/forms/inventory.ts";', "defaultFormInventory();"] }), []);
  });
});

describe("lint-inventory-sides: casts", () => {
  it("fails a cast of text to either type, by its name, an alias, a container or a field, in a test too", () => {
    const found = lint({
      "src/casts.ts": [
        TYPES,
        "type Word = { raw: Spelling; roots: string[] };",
        "type Held = { form: Code } & { set: string };",
        "type Alias = Spelling | undefined;",
        "export const f = (text: string, code: Code, any: unknown) => [",
        "  text as Spelling,",
        "  code as string as Spelling,",
        "  code as unknown as Spelling,",
        "  text as Alias,",
        "  <Code>text,",
        "  [text] as Spelling[],",
        "  new Map([[text, 1]]) as Map<Spelling, number>,",
        "  { a: text } as Record<string, Code>,",
        "  { raw: text } as Word,",
        '  { form: text, set: "s" } as Held,',
        "  any as { form: Spelling },",
        "];",
        "export const isCode = (text: string): text is Code => text !== '';",
      ],
      "src/casts.test.ts": [TYPES, 'export const spelled = asSpelling("l");', 'export const code = "l" as Code;'],
    });
    assert.deepEqual(found, ["src/casts.test.ts:3 cast", ...[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18].map((line) => `src/casts.ts:${line} cast`)]);
  });

  it("passes narrowing a value typed already, a parsed structure and `as const`", () => {
    const found = lint({
      "src/narrow.ts": [
        TYPES,
        "type Word = { kind: 'word'; raw: Spelling } | { kind: 'hook'; raw: Spelling; code: Code };",
        "export const f = (word: Word, given: Spelling | undefined, any: unknown) => [",
        "  given as Spelling,",
        "  word as Extract<Word, { kind: 'hook' }>,",
        "  any as Word,",
        "  { raw: asSpelling('l') } as Word,",
        "  ['l'] as const,",
        "  given as string,",
        "];",
        "export const isWord = (value: object): value is Word => 'raw' in value;",
        "export const typed = (given: Spelling | undefined): given is Spelling => given !== undefined;",
      ],
    });
    assert.deepEqual(found, []);
  });

  it("fails an import of `codeNamed` outside the inventory module", () => {
    assert.deepEqual(lint({ "src/a.ts": ['import { codeNamed as codes } from "./forms/spelling.ts";', "export const all = codes([]);"] }), ["src/a.ts:1 code-maker"]);
  });
});

describe("lint-inventory-sides: the report", () => {
  it("prints a line per finding and exits 1, or says all is well", () => {
    assert.deepEqual(inventorySidesOutput([]).code, 0);
    const { lines, code } = inventorySidesOutput([{ file: "src/a.ts", line: 3, rule: "cast", message: "a cast" }]);
    assert.deepEqual([lines, code], [["src/a.ts:3: cast: a cast", "1 finding (docs/meta/grammar-tables.md#code-table)"], 1]);
  });
});
