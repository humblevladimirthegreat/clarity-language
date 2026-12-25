/**
 * The word grammar of another inventory, generated in memory (docs/meta/form-tables.md#word-grammar): an inventory
 * that spells words as the default does keeps the generated parser, one that spells a part otherwise gets its own,
 * which reads its spelling as the default's code, and the tables refuse such an inventory with no parser.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, formOfJob, movedFormInventory } from "./inventory.js";
import { createClassifyTablesFromRows } from "../parse/classify.js";
import { wordParserFor } from "./word-grammar.js";
import { DEFAULT_WORD_PARSER, parseWord } from "./word.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { memberText, type JobSet, type MemberJob } from "./set-jobs.js";
import { spellingMoves } from "./spelling.js";
import { written, type JobTrade } from "./test-spelling.js";

const base = defaultFormInventory();
/** The default inventory with two members of one set traded, by job, and no word made of them (`movedFormInventory`). */
function traded<S extends JobSet>(set: S, a: MemberJob<S>, b: MemberJob<S>) {
  const [one, other] = [formOfJob(base, set, a), formOfJob(base, set, b)];
  return movedFormInventory(base, set, spellingMoves([[one, other], [other, one]]), `${set} traded`);
}

/** A trade of the subject's and the object's role letters: a word as it reads after it is `written(word, ROLES)`. */
const ROLES = ["form.roleLetter", "subject", "object"] as const satisfies JobTrade;

/** A parsed word's parts, without its surface. */
const parts = ({ pos, family, ending }: ReturnType<typeof parseWord>) => ({ pos, family, ending });

describe("word grammar in memory", () => {
  it("keeps the generated parser for an inventory whose words are the default's", () => {
    assert.equal(wordParserFor(base), DEFAULT_WORD_PARSER);
    assert.equal(wordParserFor(traded("closed.turn", "question", "statement")), DEFAULT_WORD_PARSER);
  });

  it("gives a hook word its members under a trade of a hook set alone, with no classify", () => {
    // Two named hooks trade: no block spells a hook on the named ending, so the blocks stay the default's and only the members move.
    const inventory = traded("parser.HOOK_EXTRA_NOUN", "inNamed", "atNamed");
    const parser = wordParserFor(inventory);
    assert.equal(parser.grammar, DEFAULT_WORD_PARSER.grammar, "the two inventories share a word grammar");
    assert.notEqual(parser, DEFAULT_WORD_PARSER, "but no parsed hook word");
    // Read under the default first, so a shared memo would answer with the default's members.
    const member = (text: string, from = DEFAULT_WORD_PARSER) => {
      const { family } = parseWord(text, from);
      return family.kind === "hook" ? family.members.extraNoun : undefined;
    };
    const [inNamed, atNamed] = [memberText("parser.HOOK_EXTRA_NOUN", "inNamed"), memberText("parser.HOOK_EXTRA_NOUN", "atNamed")];
    assert.deepEqual([member(inNamed), member(atNamed)], ["inNamed", "atNamed"]);
    assert.deepEqual([member(inNamed, parser), member(atNamed, parser)], ["atNamed", "inNamed"]);
    assert.deepEqual([member(inNamed), member(atNamed)], ["inNamed", "atNamed"], "the default parser still reads its own");
    assert.equal(wordParserFor(traded("parser.HOOK_EXTRA_NOUN", "inNamed", "atNamed")), parser, "inventories that spell the hooks alike share a parser");
    assert.equal(createClassifyTablesFromRows([], [], [], inventory).wordParser, parser, "the tables take it when given none");
  });

  it("reads a traded part of a word as the default's code", () => {
    const parser = wordParserFor(traded(...ROLES));
    assert.notEqual(parser, DEFAULT_WORD_PARSER);
    assert.deepEqual(parts(parseWord(written("dazozon", ROLES), parser)), parts(parseWord(written("zazozon"))));
    assert.equal(parseWord(written("zazozon", ROLES), parser).pos, ROLE.object);
    assert.equal(wordParserFor(traded(...ROLES)), parser, "one parser per word grammar");
  });

  it("reads a traded part of a word the shape rows generate as the default's code", () => {
    const parser = wordParserFor(traded(...ROLES));
    assert.deepEqual(parts(parseWord(written("dwuder", ROLES), parser)), parts(parseWord(written("zwuzer"))));
    assert.deepEqual(parts(parseWord(written("dwaduduyel", ROLES), parser)), parts(parseWord(written("zwazuduyel"))));
  });

  it("refuses tables for such an inventory with no parser", () => {
    const inventory = traded(...ROLES);
    assert.throws(() => createClassifyTablesFromRows([], [], [], inventory), /pass its word parser/);
    assert.equal(createClassifyTablesFromRows([], [], [], inventory, wordParserFor(inventory)).wordParser, wordParserFor(inventory));
  });
});
