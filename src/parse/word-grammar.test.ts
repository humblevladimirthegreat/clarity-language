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
import { ROLE } from "../grammar/jobs.generated.js";
import { spellingMoves } from "../forms/spelling.js";

const base = defaultFormInventory();
const traded = (set: string, a: string, b: string) => movedFormInventory(base, set, spellingMoves([[a, b], [b, a]]), `${set} traded`);

/** A parsed word's parts, without its surface. */
const parts = ({ pos, family, ending }: ReturnType<typeof parseWord>) => ({ pos, family, ending });

describe("word grammar in memory", () => {
  it("keeps the generated parser for an inventory whose words are the default's", () => {
    assert.equal(wordParserFor(base), DEFAULT_WORD_PARSER);
    assert.equal(wordParserFor(traded("closed.turn", "yel", "yal")), DEFAULT_WORD_PARSER);
  });

  it("gives a hook word its members under a trade of a hook set alone, with no classify", () => {
    // Two named hooks trade: no block spells a hook on -n, so the blocks stay the default's and only the members move.
    const inventory = traded("parser.HOOK_EXTRA_NOUN", "an", "en");
    const parser = wordParserFor(inventory);
    assert.equal(parser.grammar, DEFAULT_WORD_PARSER.grammar, "the two inventories share a word grammar");
    assert.notEqual(parser, DEFAULT_WORD_PARSER, "but no parsed hook word");
    // Read under the default first, so a shared memo would answer with the default's members.
    const member = (text: string, from = DEFAULT_WORD_PARSER) => {
      const { family } = parseWord(text, from);
      return family.kind === "hook" ? family.members.extraNoun : undefined;
    };
    assert.deepEqual([member("an"), member("en")], ["inNamed", "atNamed"]);
    assert.deepEqual([member("an", parser), member("en", parser)], ["atNamed", "inNamed"]);
    assert.deepEqual([member("an"), member("en")], ["inNamed", "atNamed"], "the default parser still reads its own");
    assert.equal(wordParserFor(traded("parser.HOOK_EXTRA_NOUN", "an", "en")), parser, "inventories that spell the hooks alike share a parser");
    assert.equal(createClassifyTablesFromRows([], [], [], inventory).wordParser, parser, "the tables take it when given none");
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
