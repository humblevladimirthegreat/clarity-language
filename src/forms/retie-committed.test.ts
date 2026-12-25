// test-process: own
/**
 * The closed-form retie on a trade of `concrete` and `named` committed to the tree, as `retie-docs -- --forms` runs: the
 * form table is traded before anything reads it, so the default inventory is the traded one, while the pages, the data
 * files and the literals still hold the old spellings (retie.test.ts runs the same maps on the tree untraded). Each
 * shape the traded word grammar reads no more, or reads as another word, is respelled by its parts. The file runs in a
 * process of its own, since the trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { WORD_ENDING_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-ending-constructions.js";

const members: { job: string; form?: string }[] = WORD_ENDING_CONSTRUCTIONS_FORMS.members;
const concrete = members.find((member) => member.job === "concrete")!;
const named = members.find((member) => member.job === "named")!;
/** The two endings as the tree spells them, before the test trades them. */
const [CONCRETE, NAMED] = [concrete.form!, named.form!];
[concrete.form, named.form] = [NAMED, CONCRETE];

const { defaultFormInventory, formOfJob } = await import("./inventory.js");
const { formsMap, readSpellingInventory, spellingInventory } = await import("./map.js");
const { partIndex } = await import("./drill-sets.js");
const { FORM_TABLES } = await import("./tables.js");
const { builtWordParser } = await import("./word-grammar.js");
const { formsRetieContext, mapProblems, nameMoves, respellMarkdownForms, respellWords } = await import("./retie.js");
const { respellSourceForms } = await import("./retie-source.js");
const { respellCompoundsCsv } = await import("./retie-data.js");
const { tryParseWord } = await import("../parse/try-parse.js");
const { readData } = await import("../repo-paths.js");
const { written } = await import("./test-spelling.js");

/** A text as it reads after the trade. */
const traded = (text: string): string => written(text, ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"]);

const CORPUS = ["zazozon dezahol vowurol.", "yel zalazun vehohel.", "zazozon vowurol ul blohahal.", "zual hwuval zexual dazozoln."].map((text) => written(text));
const from = readSpellingInventory();
const to = spellingInventory(FORM_TABLES, readData("closed-words.csv"), readData("lexicon-overlays.csv"));
const map = formsMap("HEAD", "0".repeat(40), from, to, (parser) => partIndex(CORPUS, parser));
const tree = builtWordParser(defaultFormInventory()); // default inventory: the trade is committed, so the default is the traded one
const ctx = formsRetieContext(map, new Set(["the", "run"]), tree);

/** Each old spelling of a shape, and its spelling by its parts under the trade. */
const SHAPES: readonly [shape: string, words: readonly [old: string, next: string][]][] = [
  ["a say word", [["hwuval", "hwuvan"], ["hwuvol", "hwuvon"], ["dwudel", "dwuden"]]],
  ["a hooked join", [["zexual", "zexuan"], ["zemxual", "zemxuan"], ["huxal", "huxan"]]],
  ["a name instance", [["dazozoln", "dazozonl"], ["xazozoln", "xazozonl"], ["zuweln", "zuwenl"]]],
  ["a tag pointer", [["zwuzel", "zwuzen"], ["zwal", "zwan"]]],
  ["a hook compound", [["owurolul", "owuronun"], ["vowurolul", "vowuronun"], ["vowuroluel", "vowuronuen"], ["guoxowurolul", "guoxowuronun"]]],
];

describe("the closed-form retie of a trade committed to the tree", () => {
  it("moves the endings and the hooks made of them, and reads no old word it cannot", () => {
    assert.equal(formOfJob(ctx.source.inventory, "parser.WORD_ENDING_CONSTRUCTIONS", "concrete"), CONCRETE);
    assert.equal(formOfJob(ctx.source.inventory, "parser.HOOK_EXTRA_NOUN", "from"), written("ul"));
    assert.deepEqual(mapProblems(map, ctx), []);
  });

  for (const [shape, words] of SHAPES) {
    it(`respells ${shape} on a page, in an agent summary, in a fixture's line and in a source literal`, () => {
      for (const [old, next] of words.map(([before, after]) => [written(before), traded(after)] as const)) {
        assert.equal(tryParseWord(next, tree)?.raw, next, `the traded grammar reads ${next}`);
        const page = (word: string) => [`In prose, \`${word}\`.`, "", `<!-- Agent summary: \`${word}\` is a word. -->`, "", "```ageben", word, "```", ""].join("\n");
        const respelled = respellMarkdownForms(page(old), ctx);
        assert.deepEqual([respelled.text, respelled.lines], [page(next), []]);
        const literal = (word: string, name: string) => `const a = "${name} ${word}.";\n`;
        const source = respellSourceForms(literal(old, written("zazozon")), "x.ts", ctx);
        assert.deepEqual([source.text, source.lines], [literal(next, traded("zazozol")), []]);
      }
    });
  }

  it("moves a name's English with the word that spells it, a name instance too", () => {
    const { changes } = respellMarkdownForms(written("`dazozoln` `zahelan` `zwuzel`"), ctx);
    assert.deepEqual([...nameMoves(changes, ctx)], [["Azozon", "Azozol"], ["Ahelan", "Ahelal"]].map(([before, after]) => [written(before!), traded(after!)]));
  });

  it("respells a hook compound's row by its parts, the stem as the parts join", () => {
    const text = readData("lexicon-compounds.csv");
    const result = respellCompoundsCsv(text, ctx);
    assert.deepEqual(result.lines, []);
    const stems = new Map(result.changes.filter((change) => change.column === "stem").map((change) => [change.from, change.to]));
    assert.deepEqual(["owurolal", "owurolel", "owurolul", "owurolol", "owuroluel"].map((stem) => stems.get(written(stem))), ["owuronan", "owuronen", "owuronun", "owuronon", "owuronuen"].map(traded));
  });

  it("spells a resume on the stem of the word before it, and an old word's ending where the traded grammar reads another", () => {
    assert.equal(respellWords(written("zazozon vowurolul. zazozor vowurol dawul."), ctx), traded("zazozol vowuronun. zazozor vowuron dawun."));
  });

  it("lists a word neither grammar reads that holds a moved spelling, and no other", () => {
    const result = respellMarkdownForms(`\`${written("zazozon")} zw${CONCRETE} ${written("vowurol")} zzam.\``, ctx);
    assert.equal(result.text, `\`${traded("zazozol")} zw${CONCRETE} ${traded("vowuron")} zzam.\``);
    assert.deepEqual(result.lines.map(({ level, text: word }) => [level, word]), [["review", `zw${CONCRETE}`]]);
    assert.match(result.lines[0]!.detail, new RegExp(`^no word before the move or after it, and it holds a moved spelling \\(parser\\.WORD_ENDING_CONSTRUCTIONS\\.concrete ${CONCRETE} → ${NAMED}`));
  });
});
