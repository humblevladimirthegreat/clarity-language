/**
 * The word grammar of another inventory, generated in memory (docs/meta/grammar-tables.md#word-grammar): an inventory
 * that spells words as the default does keeps the generated parser, one that spells a part otherwise gets its own,
 * which reads its spelling as the default's code, and the tables refuse such an inventory with no parser.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "../forms/inventory.js";
import { createClassifyTablesFromRows } from "./classify.js";
import { wordParserFor } from "./word-grammar.js";
import { DEFAULT_WORD_PARSER, parseWord } from "./word.js";
import { ROLE } from "./role-jobs.js";

const base = defaultFormInventory();
const traded = (set: string, a: string, b: string) => movedFormInventory(base, set, new Map([[a, b], [b, a]]), `${set} traded`);

/** A parsed word's parts, without its surface. */
const parts = ({ pos, family, ending }: ReturnType<typeof parseWord>) => ({ pos, family, ending });

describe("word grammar in memory", () => {
  it("keeps the generated parser for an inventory whose words are the default's", () => {
    assert.equal(wordParserFor(base), DEFAULT_WORD_PARSER);
    assert.equal(wordParserFor(traded("closed.turn", "yel", "yal")), DEFAULT_WORD_PARSER);
  });

  it("reads a traded part of a word as the default's code", () => {
    const parser = wordParserFor(traded("form.roleLetter", "z", "d"));
    assert.notEqual(parser, DEFAULT_WORD_PARSER);
    assert.deepEqual(parts(parseWord("dazozon", parser)), parts(parseWord("zazozon")));
    assert.equal(parseWord("zazozon", parser).pos, ROLE.object);
    assert.equal(wordParserFor(traded("form.roleLetter", "z", "d")), parser, "one parser per word grammar");
  });

  it("reads a traded part of a word the shape rows generate as the default's code", () => {
    const parser = wordParserFor(traded("form.roleLetter", "z", "d"));
    assert.deepEqual(parts(parseWord("dwuder", parser)), parts(parseWord("zwuzer")));
    assert.deepEqual(parts(parseWord("dwaduduyel", parser)), parts(parseWord("zwazuduyel")));
  });

  it("refuses tables for such an inventory with no parser", () => {
    const inventory = traded("form.roleLetter", "z", "d");
    assert.throws(() => createClassifyTablesFromRows([], [], [], inventory), /pass its word parser/);
    assert.equal(createClassifyTablesFromRows([], [], [], inventory, wordParserFor(inventory)).wordParser, wordParserFor(inventory));
  });
});
