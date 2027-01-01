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
const { loadDefaultTables } = await import("../parse/default-tables.js");
const { compoundStem, parseCompoundCsv, validateCompoundRows } = await import("../lexicon-compounds.js");
const { tryParseWord } = await import("../parse/try-parse.js");
const { readData } = await import("../repo-paths.js");
const { twoWayCompounds, written } = await import("./test-spelling.js");
const { stemMoves } = await import("./moved-stems.js");

/** A text as it reads after the trade. */
const traded = (text: string): string => written(text, ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"]);

/**
 * A wrong form of `numeric.rootFirst` that no trade of `concrete` and `named` keeps wrong: with `n` in place of its `l` its
 * letters spell a root. It is written by its letters, since it is about those and not about what an ending is spelled as.
 */
const ROOT_FIRST = "zolamalrawal";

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
  ["a dictionary compound", [["zerulalogobal", "zerulanogoban"], ["ganalayebel", "gananayeben"], ["zoheleboraxanal", "zoheneboraxanan"], ["zanamurewel", "zanamurewen"]]],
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
    const stems = new Map(result.changes.filter((change) => change.column === "stem").map((change) => [change.from, change.to]));
    assert.deepEqual(["owurolal", "owurolel", "owurolul", "owurolol", "owuroluel"].map((stem) => stems.get(written(stem))), ["owuronan", "owuronen", "owuronun", "owuronon", "owuronuen"].map(traded));
  });

  it("respells each dictionary compound's stem at its join, on the row and where a text cites the stem bare", () => {
    const published = new Set(loadDefaultTables().published.keys());
    const listed = readData("lexicon-compounds.csv");
    const twoWay = twoWayCompounds(CONCRETE, NAMED).find(({ stem }) => !listed.includes(`\n${stem},`));
    assert.ok(twoWay);
    // The context as a dictionary that lists the row gives it: the respeller takes the stems that move from the tree's rows.
    const stems = new Map([...ctx.inventory.stems!, ...stemMoves(ctx.inventory.slots.ending, ctx.source.inventory, [twoWay])]);
    const { text, lines } = respellCompoundsCsv(`${listed.trimEnd()}\n${twoWay.stem},${twoWay.left},concrete,${twoWay.right},two-way,,note,\n`, { ...ctx, inventory: { ...ctx.inventory, stems } });
    const rows = parseCompoundCsv(text);
    assert.deepEqual(rows.filter((row) => row.stem !== compoundStem(row)), []);
    assert.ok(rows.some((row) => row.stem === `erula${NAMED}ogoba`));
    // The stems that split a second way after the trade are the ones the build's own check then stops on.
    const stopped = validateCompoundRows(rows, published);
    assert.ok(stopped.length > 0 && stopped.every(({ reason }) => reason.startsWith("ambiguous factorization")), JSON.stringify(stopped));
    assert.ok(stopped.some(({ row }) => row === rows.length + 1), "the two-way compound, the last row, is stopped");
    assert.deepEqual(lines.map(({ level, line }) => [level, line]), stopped.map(({ row }) => ["warning", row]));
    const bare = (stem: string) => [`The stem \`${stem}\`.`, `const stems = ["${stem}"];\n`] as const;
    const [before, after] = [bare(`erula${CONCRETE}ogoba`), bare(`erula${NAMED}ogoba`)];
    assert.equal(respellMarkdownForms(before[0], ctx).text, after[0]);
    assert.equal(respellSourceForms(before[1], "x.ts", ctx).text, after[1]);
  });

  it("names a stem that another word's split takes after the trade, and one that spells another word", () => {
    const header = "stem,left,join,right,concrete,abstract,mnemonic,core";
    const csv = (...rows: string[]) => [header, ...rows, ""].join("\n");
    // A tail of the kind consonant that now spells the concrete ending: its word is a hook compound on that ending too.
    const suffix = respellCompoundsCsv(csv(`ahuya${NAMED}o,ahuya,,${NAMED}o,hugger,,note,`), ctx);
    assert.deepEqual(suffix.lines.map(({ level, line, text }) => [level, line, text]), [["warning", 2, `ahuya${NAMED}o`]]);
    assert.match(suffix.lines[0]!.detail, new RegExp(`also splits as the hook compound ahuya${NAMED}o${NAMED}, `));
    const raincoat = `erula${CONCRETE}ogoba,erula,concrete,ogoba,raincoat,,note,`;
    const twins = respellCompoundsCsv(csv(raincoat, raincoat), ctx);
    assert.deepEqual(twins.lines.map(({ level, line, detail }) => [level, line, detail]), [["blocking", 3, `is spelled erula${NAMED}ogoba after the move, as the row on line 2 is`]]);
  });

  it("respells an elided word as the words it ends, and a hook compound's formula by its words", () => {
    const page = (thal: string, ul: string, sum: readonly string[]) => [`Drop \`…${thal}\` / \`…${ul}\`; \`…oze\` stays.`, "", "```ageben", `${sum[0]} + ${sum[1]} → ${sum[2]}`, "```", ""].join("\n");
    const result = respellMarkdownForms(page(written("guwathal").slice(4), written("zul").slice(1), ["owurol", "ul", "owurolul"].map((word) => written(word))), ctx);
    assert.equal(result.text, page(traded("guwathan").slice(4), traded("zun").slice(1), ["owuron", "un", "owuronun"].map(traded)));
    assert.deepEqual(result.lines, []);
  });

  it("respells a capitalized sentence on a page, its capital kept", () => {
    const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
    const { text, lines } = respellMarkdownForms(`\`${capital(written("zazozon vowurol."))}\``, ctx);
    assert.deepEqual([text, lines], [`\`${capital(traded("zazozol vowuron."))}\``, []]);
  });

  it("respells a reject witness by the shape of its fault, and names the row of one that would show another", () => {
    const row = (id: string, witness: string) => `const row = { id: "${id}", reject: ["${witness}"] };\n`;
    const moves: readonly [id: string, before: string, after: string][] = [
      ["reserved.sayN", "zazozon vowurol hwuvan.", "zazozol vowuron hwuval."],
      // A name on a host's `-n`: respelled at its last letter alone it would be a name on a host.
      ["word.xFamily.holder", "zalazun theyonazozon vudurul.", "zalazul theyolazozol vudurun."],
      ["reserved.hookedJoin.nEnding", "zoxuan blohahal vezuvel.", "zoxual blohahan vezuven."],
      ["reserved.hookedJoin.nEnding", "zonxual blohahal vezuvel.", "zolxuan blohahan vezuven."],
      ["reserved.hookedJoin.lx", "zolxual blohahal vezuvel.", "zonxuan blohahan vezuven."],
      ["reserved.hookPrefix.named", "zazozon guenxavuvul.", "zazozol guelxavuvun."],
      ["reserved.hookPrefix.lx", "zazozon guelxavuvul.", "zazozol guenxavuvun."],
      ["reserved.hookCompound.threeLetterRoot", "zazozon vanalul.", "zazozol vananun."],
    ];
    for (const [id, before, after] of moves) {
      const { text, lines } = respellSourceForms(row(id, written(before)), "src/grammar/x.ts", ctx);
      assert.deepEqual([text, lines], [row(id, traded(after)), []]);
    }
    // Its shape's new spelling is a root with a cluster, so it stays as it is.
    const kept = respellSourceForms(row("numeric.rootFirst", ROOT_FIRST), "src/grammar/x.ts", ctx);
    assert.equal(kept.text, row("numeric.rootFirst", ROOT_FIRST));
    assert.match(kept.lines[0]!.detail, /^a reject witness of numeric\.rootFirst/);
  });

  it("respells a wrong form that a test marks as its row's witness or by a row's shape, and lists one that it leaves", () => {
    const [say, order] = [written("hwuvan"), ROOT_FIRST];
    const moved = traded("hwuval");
    const fixture = (word: string, other: string) => `const row = { id: "reserved.sayN", reject: [{ text: ab("${other} ${word}.") }] };`;
    const uses = (word: string, other: string) => [
      `assert.deepEqual(found, [ab("sayN reject: \`${other} ${word}.\`: its word \`${word}\` matches no shape", "${other} ${word}.", "${word}")]);`,
      `takenBy([file], ab("${word}"));`,
      `assert.match(said, ab(/^no word ${word} here/, "${word}"));`,
    ];
    const [before, after] = [written("zazozon"), traded("zazozol")];
    // A wrong form by the shape a row states, when no witness has moved.
    const own = respellSourceForms([fixture(say, before), ...uses(say, before)].join("\n"), "src/grammar/x.test.ts", ctx);
    assert.deepEqual([own.text.split("\n"), own.lines], [[fixture(moved, after), ...uses(moved, after)], []]);
    // The witness of a row file, whose moves the walk hands on; only a test repeats one.
    const { witnesses } = respellSourceForms(fixture(say, before).replace(/ab\((.*?)\)/, "$1"), "src/grammar/x.ts", ctx);
    const quotes = { page: () => undefined, witnesses };
    assert.equal(respellSourceForms(uses(say, before).join("\n"), "scripts/x.test.ts", ctx, new Map(), quotes).text, uses(moved, after).join("\n"));
    assert.equal(respellSourceForms(`const a = "${say}";`, "scripts/x.ts", ctx, new Map(), quotes).text, `const a = "${say}";`);
    // One left as written, since its shape's new spelling is a root: each literal that repeats it is listed.
    const row = `const row = { id: "numeric.rootFirst", reject: [ab("${order}")] };`;
    const left = respellSourceForms([row, ...uses(order, before)].join("\n"), "src/grammar/x.test.ts", ctx);
    assert.deepEqual(left.text.split("\n"), [row, ...uses(order, after)]);
    assert.deepEqual(left.lines.map(({ level, text }) => [level, text]), Array.from({ length: 5 }, () => ["review", order]));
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
