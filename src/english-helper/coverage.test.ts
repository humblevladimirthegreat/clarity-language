import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { parseWithTables } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { loadPromptContext } from "../parse/llm-examples.js";
import { parseWord } from "../forms/word.js";
import { analyzeEnglish } from "./analyze.js";
import { coverWord, parseAnswers, promptShows, treeWords, type TreeWord } from "./coverage.js";
import { buildHelperPrompt } from "./llm-prompt.js";
import { endsOn, onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { loadHelperData } from "./load.js";

// test-shard-group: english-helper-data

const tables = loadDefaultTables();
const data = loadHelperData();
const context = loadPromptContext(tables);

const english = "A very angry Alazun finds money.";
const analysis = analyzeEnglish(data, english);
const prompt = buildHelperPrompt([{ english, analysis }], data, context);
const shows = promptShows(prompt, [analysis]);
const spelled = analysis.clauses.flatMap((c) => c.slots.flatMap((s) => s.suggestions)).flatMap((s) => (s.kind === "lexicon" && s.word ? [s.word] : []));
const ordinary = (raw: string): TreeWord => ({ ...parseWord(raw), reading: "ordinary" });

describe("prompt coverage", () => {
  it("finds the words the analysis spells", () => {
    assert.ok(spelled.length >= 4);
    // English order puts the adjective first, which a plain /ɡ/ word may not take (predicateBeforeNoun), so the noun leads.
    const order = [...spelled.filter((w) => w.startsWith("z")), ...spelled.filter((w) => !w.startsWith("z"))];
    const words = treeWords(parseWithTables(`${order.join(" ")}.`, tables));
    assert.deepEqual(
      words.map((w) => w.raw),
      order,
    );
    for (const word of words) assert.equal(coverWord(word, shows), "word", word.raw);
  });

  it("builds a shown root on the other ending, but not a closed row", () => {
    const concrete = spelled.find((w) => endsOn(w, [ENDING.concrete]) && !w.startsWith("w"))!;
    const abstract = concrete.slice(0, -1) + "m";
    assert.ok(!shows.words.has(abstract));
    assert.equal(coverWord(ordinary(abstract), shows), "pattern");
    // The listener row, not the speaker's: the section rules show `zuwen` (how-you-feel.md#feeling-label), so the speaker row is shown.
    const listener = `b${onEnding(CLOSED.headphones, ENDING.named)}`;
    assert.ok(!shows.words.has(listener) && !shows.roots.has(CLOSED.headphones));
    assert.equal(coverWord(ordinary(listener), shows), "missing");
  });
});

describe("parseAnswers", () => {
  it("lists an answer the parser rejects, with its message, and parses the rest", () => {
    const out = parseAnswers(["xqq", "zazozon geyel."], tables);
    assert.deepEqual(
      [out.parsed.map((p) => p.answer), out.rejected.map((r) => [r.answer, r.error.length > 0])],
      [["zazozon geyel."], [["xqq", true]]],
    );
  });

  it("throws a TypeError from the parser instead of listing the answer as rejected", () => {
    const broken = new Proxy(tables, { get: () => { throw new TypeError("stub parser bug"); } });
    assert.throws(() => parseAnswers(["zazozon geyel."], broken), TypeError);
  });
});
